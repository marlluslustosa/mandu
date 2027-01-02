import type { EngineData } from '../contract/engine.ts'
import { chiSquareUpper, fUpperTail } from '../core/distributions.ts'
import { vifs } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { shapiroWilk } from '../core/normality.ts'
import { RRandom } from '../core/rng.ts'
import { bayesR2 } from './bayes.ts'
import { ranks } from './ranks.ts'
import { COPIES, impute, joint, pool, TURNS } from './imputation.ts'
import { dominance } from './importance.ts'
import { dot, fit, inference, leastSquares, without, type Family } from './fit.ts'
import { averageEffects, type Line } from './special.ts'
import { complete, shownAs, trimmed, type Asked, type DataCompute, type DataOptions } from './types.ts'
import { average, total as sum, weighing } from './weights.ts'

export interface RegressionOptions extends DataOptions {
  /** `auto` decide pelo resultado: números, duas categorias ou várias. */
  type: 'auto' | 'ordinal' | 'multinomial' | 'count'
  /** O que fazer com quem deixou resposta em branco. */
  blanks?: 'drop' | 'multiple'
  /** Na linear: `auto` passa aos robustos (HC3) quando a variação é desigual; `hc1` é a conta de outros programas. */
  errors?: 'auto' | 'usual' | 'hc1'
  /** 0 usa só as fórmulas. */
  samples: number
  seed: number
}
interface Interval {
  se: number
  stat: number
  p: number
  low: number
  high: number
}
export interface Term extends Interval {
  /** Ausente na constante. */
  variable?: string
  /** Categoria que a linha representa, e com qual ela é comparada. */
  level?: string
  reference?: string
  /** Do menor ao maior valor, quando a variável é um número. */
  span?: number
  b: number
  beta?: number
  vif?: number | null
  /** Erro-padrão robusto (HC3, ou HC1 quando pedido), só na linear. */
  robust?: Interval
  boot?: { low: number; high: number }
  /** Na imputação múltipla: parte da informação que se perdeu. */
  lost?: number
}
export interface Regression {
  family: Family
  outcome: string
  levels?: string[]
  /** Quantos casos em cada categoria do resultado. */
  sizes?: number[]
  n: number
  excluded: number
  /** Quem escolheu os erros-padrão foi a pessoa, e não o teste. */
  errors?: 'usual' | 'hc1'
  /** Na logística: efeito médio de cada variável na probabilidade, de 0 a 1. */
  margins?: Line[]
  controls: string[]
  predictors: string[]
  /** Uma equação; na multinomial, uma por categoria. */
  equations: { level?: string; terms: Term[] }[]
  /** Cortes entre as categorias em ordem. */
  cuts?: Term[]
  fit: {
    r2?: number; adjusted?: number; sigma?: number
    stat: number; df1: number; df2?: number; p: number
    nagelkerke?: number; aic: number; bic: number; logLik: number; theta?: number
  }
  /** O que os preditores acrescentam aos controles. */
  added?: { before: number; after: number; stat: number; df1: number; df2?: number; p: number }
  /** Parte do R² de cada variável, na média de todas as ordens de entrada. */
  importance?: { variable: string; share: number }[]
  /** Fator de Bayes do conjunto, só com números. */
  bayes?: number
  checks: {
    /** Breusch-Pagan na versão de Koenker. */
    spread?: { stat: number; df: number; p: number }
    normal?: { w: number; p: number }
    durbinWatson?: number
    cook?: { max: number; row: number }
    /** Acertos com corte em 0,5. */
    hits?: { counts: number[][]; auc: number }
    /** Dispersão de Pearson das contagens. */
    dispersion?: { ratio: number; p: number }
  }
  bootstrap?: { samples: number; failed: number; seed: number }
  /** O mesmo modelo com todos os casos, com as respostas em branco preenchidas várias vezes. O resto do resultado usa só quem respondeu tudo. */
  imputed?: { copies: number; failed: number; turns: number; seed: number; n: number; blanks: { variable: string; count: number }[]; /** Colunas que só ajudaram a preencher. */ helpers?: string[]; robust: boolean; equations: { level?: string; terms: Term[] }[]; r2: number; test?: { stat: number; df1: number; df2: number; p: number }; /** O que os preditores acrescentam aos controles. */ gain?: { stat: number; df1: number; df2: number; p: number } }
}

/** A leitura usa os erros-padrão robustos? */
export const robustly = (r: Regression): boolean => (r.errors ? r.errors === 'hc1' : !!r.checks.spread && r.checks.spread.p < 0.05)

interface Design {
  family: Family
  X: Float64Array[]
  y: Float64Array
  terms: Pick<Term, 'variable' | 'level' | 'reference' | 'span'>[]
  /** Quantas colunas são da constante e dos controles. */
  base: number
  k: number
  rows: number[]
  levels?: string[]
  w?: Float64Array
}

export function familyOf(type: RegressionOptions['type'], levels: string[] | undefined, distinct: number): Family {
  if (type === 'count' && !levels) return 'poisson'
  if (distinct === 2) return 'logistic'
  if (type === 'ordinal') return 'ordinal'
  if (type === 'multinomial' || levels) return 'multinomial'
  return 'linear'
}
/** Acima disso, o resultado não é uma escala de poucas categorias. */
export const MAX_LEVELS = 12

function design(data: EngineData, o: Asked<RegressionOptions>): Design {
  const at = o.variables.findIndex((v) => v.role === 'outcome')
  const order = [...o.variables.keys()].filter((i) => i !== at).sort((a, b) => (o.variables[a].role === 'controls' ? 0 : 1) - (o.variables[b].role === 'controls' ? 0 : 1))
  if (at < 0 || !order.length) throw new ModelError('variables', 'faltam variáveis')
  const rows = complete(data)
  const raw = Float64Array.from(rows, (r) => data[at][r]!)
  const distinct = [...new Set(raw)].sort((a, b) => a - b)
  if (distinct.length < 2) throw new ModelError('zeroVariance', o.variables[at].name)
  const family = familyOf(o.type, o.variables[at].levels, distinct.length)
  let levels: string[] | undefined
  let y = raw
  if (family === 'logistic' || family === 'ordinal' || family === 'multinomial') {
    if (distinct.length > MAX_LEVELS) throw new ModelError('levels', o.variables[at].name)
    levels = distinct.map((v) => shownAs(o.variables[at], v))
    y = raw.map((v) => distinct.indexOf(v))
  } else if (family === 'poisson' && raw.some((v) => v < 0 || !Number.isInteger(v))) throw new ModelError('counts', o.variables[at].name)
  const X = [new Float64Array(rows.length).fill(1)]
  const terms: Design['terms'] = [{}]
  let base = 1
  for (const i of order) {
    const v = o.variables[i]
    const x = Float64Array.from(rows, (r) => data[i][r]!)
    const seen = [...new Set(x)].sort((a, b) => a - b)
    if (seen.length < 2) throw new ModelError('zeroVariance', v.name)
    if (v.levels) for (const c of seen.slice(1)) {
      X.push(x.map((k) => (k === c ? 1 : 0)))
      terms.push({ variable: v.name, level: v.levels[c], reference: v.levels[seen[0]] })
    } else {
      X.push(x)
      terms.push({ variable: v.name, span: seen.at(-1)! - seen[0] })
    }
    if (v.role === 'controls') base = X.length
  }
  if (rows.length <= X.length + 1) throw new ModelError('tooFewRows', 'poucos casos')
  const w = weighing(o, rows)
  if (w && sum(w, 0) <= X.length + 1) throw new ModelError('tooFewRows', 'poucos casos')
  return { family, X, y, terms, base, k: levels?.length ?? 2, rows, levels, w }
}

/** Excesso de zeros e de variação é comum: a Poisson cede lugar à binomial negativa quando a dispersão é alta. */
function settle(d: Design): { family: Family; dispersion?: { ratio: number; p: number } } {
  if (d.family !== 'poisson') return { family: d.family }
  const f = fit('poisson', d.X, d.y, 2, d.w)
  if (!f) throw new ModelError('singular', 'sem solução')
  const df = sum(d.w, d.y.length) - d.X.length
  const chi2 = d.y.reduce((s, v, r) => {
    const m = Math.exp(d.X.reduce((a, x, i) => a + x[r] * f.b[i], 0))
    return s + ((d.w ? d.w[r] : 1) * (v - m) ** 2) / m
  }, 0)
  const dispersion = { ratio: chi2 / df, p: chiSquareUpper(chi2, df) }
  return { family: dispersion.ratio > 1 && dispersion.p < 0.05 && fit('negbin', d.X, d.y, 2, d.w) ? 'negbin' : 'poisson', dispersion }
}

/** Variância HC3 dos coeficientes: cada resíduo é ampliado pela influência do próprio caso. */
function sandwich(X: Float64Array[], f: { e: Float64Array; XX: Float64Array }, hc1 = false): { hat: Float64Array; push: Float64Array; V: Float64Array } {
  const [q, n] = [X.length, f.e.length]
  const hat = Float64Array.from({ length: n }, (_, r) => {
    let h = 0
    for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) h += X[i][r] * f.XX[i * q + j] * X[j][r]
    return h
  })
  // O único caso de uma categoria é reproduzido com exatidão e nada diz sobre o erro.
  const push = Float64Array.from(f.e, (v, r) => (1 - hat[r] > 1e-10 ? (v / (1 - hat[r])) ** 2 : 0))
  const meat = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) for (let r = 0; r < n; r++) meat[i * q + j] += X[i][r] * X[j][r] * (hc1 ? (f.e[r] ** 2 * n) / (n - q) : push[r])
  const V = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) V[i * q + j] += f.XX[i * q + a] * meat[a * q + b] * f.XX[b * q + j]
  return { hat, push, V }
}
/** Breusch-Pagan na versão de Koenker. */
function breusch(X: Float64Array[], e: Float64Array): { stat: number; df: number; p: number } | undefined {
  const squares = e.map((v) => v * v)
  const aux = leastSquares(X, squares)
  if (!aux) return undefined
  const m = average(squares)
  const stat = e.length * (1 - aux.rss / squares.reduce((s, v) => s + (v - m) ** 2, 0))
  return { stat, df: X.length - 1, p: chiSquareUpper(stat, X.length - 1) }
}
/** Com pesos ou sem nada em branco, não há o que preencher. */
const several = (o: Asked<RegressionOptions>) => o.blanks === 'multiple' && !o.w
/** A regressão com os casos todos, antes de preencher: os nomes dos coeficientes e o tipo. */
function plan(data: EngineData, o: Asked<RegressionOptions>) {
  const first = data.map((c) => { const v = c.find((x) => x !== null) ?? 0; return c.map((x) => x ?? v) })
  const d = design(first, { ...o, at: undefined })
  const own = design(data, o)
  const { family } = settle(own)
  const f = family === 'linear' ? leastSquares(own.X, own.y) : null
  const spread = f ? breusch(own.X, f.e) : undefined
  return { d, family, robust: !!f && (o.errors === 'hc1' || (o.errors !== 'usual' && !!spread && spread.p < 0.05)), size: family === 'ordinal' ? d.X.length - 1 + d.k - 1 : family === 'multinomial' ? d.X.length * (d.k - 1) : d.X.length }
}
/** Cada linha: coeficientes, covariância, padronizados e R². */
function copies(whole: EngineData, asked: Asked<RegressionOptions>, from: number, to: number): Float64Array {
  const { data, o } = trimmed(whole, asked)
  const p = plan(data, o)
  const { size, family } = p
  const width = size * (size + 2) + 1
  const out = new Float64Array((to - from + 1) * width).fill(NaN)
  for (let s = from; s <= to; s++) {
    const all = impute(whole, asked.variables, new RRandom(o.seed + s))
    if (!all) continue
    const d = design(trimmed(all, asked).data, { ...o, at: undefined })
    if (d.X.length !== p.d.X.length || d.k !== p.d.k) continue
    const f = fit(family, d.X, d.y, d.k)
    if (!f) continue
    const at = (s - from) * width
    out.set(f.b, at)
    out.set(p.robust ? sandwich(d.X, f as NonNullable<ReturnType<typeof leastSquares>>, o.errors === 'hc1').V : f.V, at + size)
    const n = d.y.length
    const spread = (x: Float64Array) => { const m = average(x); return x.reduce((z, v) => z + (v - m) ** 2, 0) }
    if (family === 'linear') {
      const all = spread(d.y)
      for (let i = 1; i < size; i++) out[at + size + size * size + i] = f.b[i] * Math.sqrt(spread(d.X[i]) / all)
      out[at + width - 1] = 1 - f.rss! / all
    } else {
      const sizes = Array.from({ length: d.k }, (_, c) => d.y.reduce((z, v) => z + (v === c ? 1 : 0), 0))
      const none = family === 'poisson' || family === 'negbin' ? fit(family, d.X.slice(0, 1), d.y, 2)?.logLik ?? NaN : sizes.reduce((z, v) => z + (v ? v * Math.log(v / n) : 0), 0)
      out[at + width - 1] = (1 - Math.exp((2 / n) * (none - f.logLik))) / (1 - Math.exp((2 / n) * none))
    }
  }
  return out
}
function gathered(whole: EngineData, asked: Asked<RegressionOptions>, rows: Float64Array): Regression['imputed'] {
  const { data, o } = trimmed(whole, asked)
  const blanks = whole.flatMap((c, i) => { const count = c.filter((v) => v === null).length; return count ? [{ variable: asked.variables[i].name, count }] : [] })
  if (!data.some((c) => c.includes(null))) return undefined
  const helpers = asked.variables.filter((v) => v.role === 'helpers').map((v) => v.name)
  const { d, family, size, robust } = plan(data, o)
  const width = size * (size + 2) + 1
  const good = Array.from({ length: COPIES }, (_, s) => rows.subarray(s * width, (s + 1) * width)).filter((v) => Number.isFinite(v[0]))
  if (good.length < 5) throw new ModelError('singular', 'imputação sem solução')
  const n = d.y.length
  const q = d.X.length
  const one = (i: number, name: Design['terms'][number]): Term => {
    const { lost, se, stat, p, low, high, b } = pool(good.map((v) => v[i]), good.map((v) => v[size + i * (size + 1)]), family === 'linear' ? n - q : Infinity)
    const fit = { se, stat, p, low, high }
    return { ...name, b, ...fit, lost, ...(family === 'linear' && name.variable ? { beta: good.reduce((s, v) => s + v[size + size * size + i], 0) / good.length } : {}), ...(robust ? { robust: fit } : {}) }
  }
  const slopes = d.terms.slice(1)
  const at = family === 'ordinal' ? slopes.map((_, i) => i) : family === 'multinomial' ? d.levels!.slice(1).flatMap((_, c) => slopes.map((_, i) => c * q + i + 1)) : slopes.map((_, i) => i + 1)
  const block = (at: number[]) => joint(good.map((v) => at.map((i) => v[i])), good.map((v) => Float64Array.from(at.flatMap((i) => at.map((j) => v[size + i * size + j])))))
  const test = block(at)
  // Os controles vêm antes: o que passa de `base` são os preditores.
  const gain = d.base > 1 && d.base < q ? block(at.filter((_, i) => i % slopes.length >= d.base - 1)) : null
  const r2 = good.map((v) => v[width - 1])
  // A média do R² é tirada na escala de Fisher, em que ele se distribui melhor.
  const mean = family === 'linear' ? Math.tanh(r2.reduce((s, v) => s + Math.atanh(Math.sqrt(Math.min(1 - 1e-12, v))), 0) / r2.length) ** 2 : r2.reduce((s, v) => s + v, 0) / r2.length
  return {
    copies: good.length, failed: COPIES - good.length, turns: blanks.length > 1 ? TURNS : 1, seed: o.seed, n, blanks, ...(helpers.length ? { helpers } : {}), robust, r2: mean, ...(test ? { test } : {}), ...(gain ? { gain } : {}),
    equations: family === 'multinomial' ? d.levels!.slice(1).map((level, c) => ({ level, terms: d.terms.map((x, i) => one(c * q + i, x)) })) : [{ terms: family === 'ordinal' ? slopes.map((x, i) => one(i, x)) : d.terms.map((x, i) => one(i, x)) }],
  }
}

export const regression = {
  total: (o) => (o.w ? 0 : several(o) ? COPIES : o.samples),
  chunk(_spec, whole, asked, from, to) {
    if (several(asked)) return copies(whole, asked, from, to)
    const { data, o } = trimmed(whole, asked)
    const d = design(data, o)
    const { family } = settle(d)
    const size = fit(family, d.X, d.y, d.k)?.b.length
    if (!size) throw new ModelError('singular', 'sem solução')
    const out = new Float64Array((to - from + 1) * size).fill(NaN)
    const n = d.y.length
    for (let s = from; s <= to; s++) {
      const rng = new RRandom(o.seed + s)
      const pick = Array.from({ length: n }, () => rng.index(n))
      const y = Float64Array.from(pick, (r) => d.y[r])
      if (d.levels && new Set(y).size < d.k) continue
      const X = d.X.map((x) => Float64Array.from(pick, (r) => x[r]))
      const b = fit(family, X, y, d.k)?.b
      if (b) { out.set(b, (s - from) * size); continue }
      const less = without(X, (own) => fit(family, own.map((i) => X[i]), y, d.k)?.b)
      if (!less) continue
      const { kept, found: part } = less
      // A ordinal não tem constante: os cortes vêm depois dos coeficientes.
      const skip = family === 'ordinal' ? 1 : 0
      const own = kept.slice(skip)
      const width = X.length - skip
      for (let c = 0; c < (family === 'multinomial' ? d.k - 1 : 1); c++) own.forEach((i, j) => { out[(s - from) * size + c * width + i - skip] = part[c * own.length + j] })
      if (skip) out.set(part.subarray(own.length), (s - from) * size + width)
    }
    return out
  },
  finish(_spec, whole, asked, rows): Regression {
    const { data, o } = trimmed(whole, asked)
    const d = design(data, o)
    const { family, dispersion } = settle(d)
    const { w } = d
    // Com pesos, `n` é o total deles; as contas por caso usam o número de linhas.
    const [q, lines, n] = [d.X.length, d.y.length, sum(w, d.y.length)]
    const each = (r: number) => (w ? w[r] : 1)
    const samples = w || several(o) ? 0 : o.samples
    const full = fit(family, d.X, d.y, d.k, w)
    if (!full) throw new ModelError(family === 'logistic' || family === 'multinomial' || family === 'ordinal' ? 'separation' : 'singular', 'sem solução')
    const size = full.b.length
    const linear = family === 'linear' ? leastSquares(d.X, d.y, w)! : null
    const df = linear ? n - q : Infinity
    const boot = (i: number) => {
      const v = Array.from({ length: samples }, (_, s) => rows[s * size + i]).filter(Number.isFinite).sort((a, b) => a - b)
      const at = (p: number) => { const h = (v.length - 1) * p; const k = Math.floor(h); return v[k] + (h - k) * ((v[k + 1] ?? v[k]) - v[k]) }
      return samples && v.length > 1 ? { boot: { low: at(0.025), high: at(0.975) } } : {}
    }
    const term = (i: number, name: Design['terms'][number]): Term => ({ ...name, b: full.b[i], ...inference(full.b[i], Math.sqrt(full.V[i * (size + 1)]), df), ...boot(i) })

    const spread = (x: Float64Array) => { const m = average(x, w); return Math.sqrt(x.reduce((s, v, r) => s + each(r) * (v - m) ** 2, 0)) }
    const Z = d.X.slice(1).map((x) => { const [m, s] = [average(x, w), spread(x)]; return x.map((v, r) => (Math.sqrt(each(r)) * (v - m)) / s) })
    const R = new Float64Array((q - 1) ** 2)
    Z.forEach((a, i) => Z.forEach((b, j) => (R[i * (q - 1) + j] = dot(a, b))))
    const vif = q > 2 ? vifs(R, q - 1) : []

    const slopes = d.terms.slice(1)
    const equations: Regression['equations'] =
      family === 'multinomial'
        ? d.levels!.slice(1).map((level, c) => ({ level, terms: d.terms.map((x, i) => term(c * q + i, x)) }))
        : [{ terms: family === 'ordinal' ? slopes.map((x, i) => term(i, x)) : d.terms.map((x, i) => term(i, x)) }]
    for (const e of equations) for (const x of e.terms) {
      const at = slopes.findIndex((k) => k.variable === x.variable && k.level === x.level)
      if (at >= 0 && vif.length) x.vif = vif[at]
    }

    const checks: Regression['checks'] = { ...(dispersion ? { dispersion } : {}) }
    if (linear) equations[0].terms.forEach((x, i) => { if (i) x.beta = (x.b * spread(d.X[i])) / spread(d.y) })
    // Estas conferências olham caso a caso, e com pesos um caso não é uma pessoa.
    if (linear && !w) {
      const { e } = linear
      const { hat, push, V } = sandwich(d.X, linear, o.errors === 'hc1')
      equations[0].terms.forEach((x, i) => { x.robust = inference(x.b, Math.sqrt(V[i * (q + 1)]), df) })
      checks.spread = breusch(d.X, e)
      const s2 = linear.rss / (n - q)
      const cook = push.map((v, r) => (v * hat[r]) / (q * s2))
      const worst = cook.reduce((a, v, r) => (v > cook[a] ? r : a), 0)
      checks.cook = { max: cook[worst], row: o.at?.[d.rows[worst]] ?? d.rows[worst] + 1 }
      checks.normal = shapiroWilk(e) ?? undefined
      checks.durbinWatson = e.reduce((s, v, r) => s + (r ? (v - e[r - 1]) ** 2 : 0), 0) / linear.rss
    }
    if (family === 'logistic') {
      const eta = d.y.map((_, r) => d.X.reduce((s, x, i) => s + x[r] * full.b[i], 0))
      const counts = [[0, 0], [0, 0]]
      d.y.forEach((v, r) => { counts[v][eta[r] > 0 ? 1 : 0] += each(r) })
      // Área sob a curva ROC pelos postos, com empates valendo meio.
      const r = ranks(eta, w).r
      const above = d.y.reduce((s, v, i) => s + (v ? each(i) * r[i] : 0), 0)
      const ones = counts[1][0] + counts[1][1]
      checks.hits = { counts, auc: (above - (ones * (ones + 1)) / 2) / (ones * (n - ones)) }
    }

    /** Verossimilhança, ou soma dos quadrados, só com as primeiras colunas. */
    const nested = (columns: number): number | null => {
      if (family === 'linear') return leastSquares(d.X.slice(0, columns), d.y, w)?.rss ?? null
      if (columns > 1) return fit(family, d.X.slice(0, columns), d.y, d.k, w)?.logLik ?? null
      if (family === 'poisson' || family === 'negbin') return fit(family, d.X.slice(0, 1), d.y, d.k, w)?.logLik ?? null
      const sizes = Array.from({ length: d.k }, (_, c) => d.y.reduce((s, v, r) => s + (v === c ? each(r) : 0), 0))
      return sizes.reduce((s, v) => s + v * Math.log(v / n), 0)
    }
    const parameters = size + (family === 'linear' || family === 'negbin' ? 1 : 0)
    const aic = 2 * parameters - 2 * full.logLik
    const bic = Math.log(n) * parameters - 2 * full.logLik
    const nagelkerke = (l0: number, l1: number) => (1 - Math.exp((2 / n) * (l0 - l1))) / (1 - Math.exp((2 / n) * l0))
    const none = nested(1)
    if (none === null) throw new ModelError('singular', 'sem solução')
    const equationsCount = family === 'multinomial' ? d.k - 1 : 1
    let result: Regression['fit']
    if (linear) {
      const stat = (none - linear.rss) / (q - 1) / (linear.rss / (n - q))
      const r2 = 1 - linear.rss / none
      result = { r2, adjusted: 1 - ((1 - r2) * (n - 1)) / (n - q), sigma: Math.sqrt(linear.rss / (n - q)), stat, df1: q - 1, df2: n - q, p: fUpperTail(stat, q - 1, n - q), aic, bic, logLik: full.logLik }
    } else {
      const stat = 2 * (full.logLik - none)
      result = { stat, df1: (q - 1) * equationsCount, p: chiSquareUpper(stat, (q - 1) * equationsCount), nagelkerke: nagelkerke(none, full.logLik), aic, bic, logLik: full.logLik, theta: full.theta }
    }
    let added: Regression['added']
    if (d.base > 1 && d.base < q) {
      const first = nested(d.base)
      if (first !== null) {
        const extra = (q - d.base) * equationsCount
        if (linear) {
          const stat = (first - linear.rss) / extra / (linear.rss / (n - q))
          added = { before: 1 - first / none, after: result.r2!, stat, df1: extra, df2: n - q, p: fUpperTail(stat, extra, n - q) }
        } else {
          const stat = 2 * (full.logLik - first)
          added = { before: nagelkerke(none, first), after: result.nagelkerke!, stat, df1: extra, p: chiSquareUpper(stat, extra) }
        }
      }
    }
    const own = [...new Set(slopes.map((x) => x.variable!))]
    const margins = family === 'logistic' && !several(o) ? averageEffects(d.X, d.terms, full.b, full.V, 'logit', w) : undefined
    const imputed = several(o) ? gathered(whole, asked, rows) : undefined
    const shares = linear && !w && !imputed && own.length > 1 && own.length <= 10 ? dominance(d.X.slice(1), d.y, own.map((v) => slopes.flatMap((x, i) => (x.variable === v ? [i] : [])))) : null
    const names = (role: string) => o.variables.filter((v) => v.role === role).map((v) => v.name)
    return {
      family, outcome: names('outcome')[0], levels: d.levels, ...(d.levels ? { sizes: d.levels.map((_, c) => d.y.reduce((s, v, r) => s + (v === c ? each(r) : 0), 0)) } : {}),
      n, excluded: data[0].length - lines, controls: names('controls'), predictors: names('predictors'), equations,
      ...(family === 'ordinal' ? { cuts: d.levels!.slice(1).map((level, c) => term(q - 1 + c, { level, reference: d.levels![c] })) } : {}),
      ...(linear && !w && o.errors && o.errors !== 'auto' ? { errors: o.errors } : {}), ...(margins ? { margins } : {}),
      fit: result, ...(imputed ? {} : { added }), checks, ...(imputed ? { imputed } : {}),
      ...(shares ? { importance: own.map((variable, i) => ({ variable, share: shares[i] })) } : {}),
      ...(linear && !imputed && slopes.every((x) => !x.level) && result.r2! < 1 ? { bayes: bayesR2(result.r2!, n, q - 1) } : {}),
      ...(samples ? { bootstrap: { samples, seed: o.seed, failed: Array.from({ length: samples }, (_, s) => rows.subarray(s * size, (s + 1) * size)).filter((v) => !v.some(Number.isFinite)).length } } : {}),
    }
  },
} satisfies DataCompute<RegressionOptions, Regression>
