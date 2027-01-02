import type { EngineData } from '../contract/engine.ts'
import { chiSquareUpper, fUpperTail } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import { classicAnova, dummies, moments, welchAnova, welchOf, type CompareOptions } from './compare.ts'
import { imputeModel, type Target } from './compatible.ts'
import { reliability } from './factor.ts'
import { inference, leastSquares } from './fit.ts'
import { COPIES, TURNS, impute, joint, merged, pool } from './imputation.ts'
import { process, type ProcessOptions } from './process.ts'
import { holm } from './ranks.ts'
import { pearsonChi, relate, type RelateOptions } from './relate.ts'
import { complete, shownAs, trimmed, type Asked, type DataCompute, type DataOptions } from './types.ts'

/**
 * Preenchimento múltiplo das respostas em branco para análises que não são a regressão.
 * Cada uma diz quais números quer de uma planilha completa; aqui eles são tirados de
 * várias cópias preenchidas e reunidos, ao lado dos de quem respondeu a tudo.
 */
type Kind = 'groups' | 'pairs' | 'terms' | 'links' | 'counts' | 'table' | 'odds' | 'alpha' | 'omega' | 'items' | 'coefs' | 'direct' | 'total' | 'routes' | 'index' | 'indirect'
interface Label {
  block: Kind
  /** Nomes das colunas ou dos grupos de que o número fala. */
  of: string[]
  level?: string
  /** O resultado, quando a análise tem mais de um. */
  outcome?: string
  /** Posição do valor do moderador. */
  probe?: number
}
/** `back` devolve à escala de leitura um número reunido em outra, em que ele se distribui melhor. */
type Back = 'tanh' | 'exp' | 'alpha'
type Number1 = { b: number; /** Variância; sem ela, só a média entre as cópias. */ v?: number; df?: number; back?: Back }
type Question = Label & (Number1 | { all: number[]; V: number[]; df: number; /** Ajuste do F. */ scale: number } | { chi: number; df: number } | { b: number; draws: number[] })

export interface FilledRow extends Label {
  value: number
  low?: number
  high?: number
  p?: number
  /** Ajustado por Holm, quando há vários pares. */
  holm?: number
  /** Parte da informação que se perdeu com os brancos. */
  lost?: number
  /** Graus de liberdade dos testes F. */
  f?: [number, number]
  /** O mesmo número só com quem respondeu. */
  alone?: { value: number; p?: number; holm?: number; low?: number; high?: number }
}
export interface Filled {
  copies: number
  failed: number
  turns: number
  seed: number
  n: number
  blanks: { variable: string; count: number }[]
  /** Colunas que só ajudaram a preencher. */
  helpers: string[]
  /** Os valores foram sorteados de acordo com o modelo da análise, que tem moderação. */
  compatible?: boolean
  rows: FilledRow[]
  /** Subamostras das faixas dos efeitos indiretos, somadas as cópias. */
  draws?: number
}
export type WithFilled<R> = R & { filled?: Filled }

const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length
const back = (x: number, how?: Back) => (how === 'tanh' ? Math.tanh(x) : how === 'exp' ? Math.exp(x) : how === 'alpha' ? 1 - Math.exp(x) : x)
const of = (o: Asked<DataOptions>, role: string) => o.variables.flatMap((v, i) => (v.role === role ? [i] : []))
function factorOf(data: EngineData, rows: number[], o: Asked<DataOptions>, i: number) {
  const seen = [...new Set(rows.map((r) => data[i][r]!))].sort((a, b) => a - b)
  return { names: seen.map((v) => shownAs(o.variables[i], v)), codes: rows.map((r) => seen.indexOf(data[i][r]!)) }
}

// ------------------------------------------------------------------ o que cada análise quer saber
type Ask<O extends DataOptions> = (data: EngineData, o: Asked<O>, rows?: Float64Array) => Question[]

const askCompare: Ask<CompareOptions> = (data, o) => {
  const rows = complete(data)
  const [[g], [h], cov] = [of(o, 'group'), of(o, 'second'), of(o, 'covariates')]
  const G = factorOf(data, rows, o, g)
  const k = G.names.length
  if (k < 2) throw new ModelError('zeroVariance', o.variables[g].name)
  return of(o, 'outcomes').flatMap((i): Question[] => {
    const outcome = o.variables[i].name
    const y = Float64Array.from(rows, (r) => data[i][r]!)
    const groups = G.names.map((_, j) => moments(y.filter((_v, r) => G.codes[r] === j)))
    if (groups.some((x) => x.n < 2)) throw new ModelError('smallGroup', o.variables[g].name)
    const pairs = (one: (a: number, b: number) => Number1) => G.names.flatMap((a, i) => G.names.slice(0, i).map((b, j): Question => ({ block: 'pairs', outcome, of: [a, b], ...one(i, j) })))
    if (h === undefined && !cov.length) {
      const c = classicAnova(groups)
      if (!(c.within > 0)) throw new ModelError('zeroVariance', outcome)
      const same = o.test === 'classic'
      const common = c.within / c.df2
      const w = k > 2 && !same && groups.every((x) => x.v > 0) ? welchAnova(groups) : null
      const spread = groups.map((x) => (same || (k > 2 && !w) ? common : x.v) / x.n)
      const all = groups.slice(1).map((x) => x.mean - groups[0].mean)
      const V = all.flatMap((_, a) => all.map((_x, b) => spread[0] + (a === b ? spread[a + 1] : 0)))
      // A mesma correção que o Welch faz no F com três grupos ou mais.
      const W = spread.reduce((s, v) => s + 1 / v, 0)
      const wide = w ? 1 / (1 + 2 * (k - 2) * (groups.reduce((s, x, j) => s + (1 - 1 / spread[j] / W) ** 2 / (x.n - 1), 0) / (k * k - 1))) : 1
      return [
        ...groups.map((x, j): Question => ({ block: 'groups', outcome, of: [G.names[j]], b: x.mean, v: x.v / x.n, df: x.n - 1 })),
        ...(k > 2 ? [{ block: 'terms', outcome, of: [o.variables[g].name], all, V, df: w?.df2 ?? c.df2, scale: wide } as Question] : []),
        ...pairs((a, b) => { const x = welchOf(groups[a], groups[b]); return { b: x.diff, v: same ? common * (1 / groups[a].n + 1 / groups[b].n) : groups[a].v / groups[a].n + groups[b].v / groups[b].n, df: same ? c.df2 : x.df } }),
      ]
    }
    const H = h === undefined ? null : factorOf(data, rows, o, h)
    const parts = [{ of: [o.variables[g].name], X: dummies(G.codes, k) }]
    if (H) parts.push({ of: [o.variables[h].name], X: dummies(H.codes, H.names.length) })
    for (const c of cov) { const F = o.variables[c].levels ? factorOf(data, rows, o, c) : null; parts.push({ of: [o.variables[c].name], X: F ? dummies(F.codes, F.names.length) : [Float64Array.from(rows, (r) => data[c][r]!)] }) }
    const one = new Float64Array(y.length).fill(1)
    const cross = H ? { of: [o.variables[g].name, o.variables[h].name], X: parts[0].X.flatMap((a) => parts[1].X.map((b) => a.map((v, r) => v * b[r]))) } : null
    const fitted = (x: typeof parts) => leastSquares([one, ...x.flatMap((p) => p.X)], y)
    const [base, full] = [fitted(parts), fitted(cross ? [...parts, cross] : parts)]
    if (!base || !full || !(full.rss > 0)) throw new ModelError('singular', '')
    const df = y.length - full.b.length
    const s2 = full.rss / df
    const test = (f: NonNullable<typeof base>, from: number, X: Float64Array[], names: string[]): Question => {
      const at = X.map((_, i) => from + i)
      return { block: 'terms', outcome, of: names, all: at.map((i) => f.b[i]), V: at.flatMap((i) => at.map((j) => s2 * f.XX[i * f.b.length + j])), df, scale: 1 }
    }
    let from = 1
    const terms = parts.map((p) => { const q = test(base, from, p.X, p.of); from += p.X.length; return q })
    if (cross) terms.push(test(full, from, cross.X, cross.of))
    // Médias com o resto no valor médio, como na análise sem preencher.
    const q = base.b.length
    const rest = parts.slice(1).flatMap((p) => p.X.map((x) => moments(x).mean))
    const at = (j: number) => [1, ...G.names.slice(1).map((_, i) => (i + 1 === j ? 1 : 0)), ...rest]
    const read = (L: number[]): Number1 => ({ b: L.reduce((s, v, i) => s + v * base.b[i], 0), v: s2 * L.reduce((s, v, i) => s + v * L.reduce((z, w, j) => z + w * base.XX[i * q + j], 0), 0), df })
    return [...G.names.map((name, j): Question => ({ block: 'groups', outcome, of: [name], ...read(at(j)) })), ...terms, ...pairs((a, b) => { const [x, z] = [at(a), at(b)]; return read(x.map((v, i) => v - z[i])) })]
  })
}

const askRepeated: Ask<DataOptions> = (data, o) => {
  const rows = complete(data)
  const cols = of(o, 'measures')
  const [g] = of(o, 'group')
  const G = g === undefined ? { names: [''], codes: rows.map(() => 0) } : factorOf(data, rows, o, g)
  const [k, q, n] = [cols.length, G.names.length, rows.length]
  const size = G.names.map((_, j) => G.codes.filter((c) => c === j).length)
  if (size.some((x) => x < 2)) throw new ModelError('smallGroup', '')
  const Y = cols.map((c) => Float64Array.from(rows, (r) => data[c][r]!))
  const names = cols.map((c) => o.variables[c].name)
  const gap = (a: number, b: number) => Y[a].map((v, r) => v - Y[b][r])
  const out: Question[] = Y.map((y, i) => { const m = moments(y); return { block: 'groups', of: [names[i]], b: m.mean, v: m.v / n, df: n - 1 } })
  const Z = names.slice(1).map((_, i) => gap(i + 1, 0))
  const own = (x: Float64Array) => G.names.map((_, j) => moments(x.filter((_v, r) => G.codes[r] === j)).mean)
  const centres = Z.map(own)
  const nu = n - q
  // Mudanças de cada um desde o primeiro momento, com a covariância de dentro dos grupos: não supõe esfericidade.
  const E = Z.flatMap((a, i) => Z.map((b, j) => a.reduce((s, v, r) => s + (v - centres[i][G.codes[r]]) * (b[r] - centres[j][G.codes[r]]), 0) / nu))
  const p = k - 1
  const scale = (nu - p + 1) / nu
  if (k > 2 || q > 1) out.push({ block: 'terms', of: ['time'], all: Z.map((z) => moments(z).mean), V: E.map((v) => v / n), df: nu - p + 1, scale })
  if (q > 1) {
    const others = G.names.slice(1).map((_, j) => j + 1)
    const at = others.flatMap((j) => Z.map((_, i) => ({ i, j })))
    out.push({ block: 'terms', of: ['interaction'], all: at.map(({ i, j }) => centres[i][j] - centres[i][0]), V: at.flatMap((a) => at.map((b) => E[a.i * p + b.i] * (1 / size[0] + (a.j === b.j ? 1 / size[a.j] : 0)))), df: nu - p + 1, scale })
    const person = Float64Array.from(rows, (_, r) => mean(Y.map((y) => y[r])))
    const each = own(person)
    const s2 = person.reduce((s, v, r) => s + (v - each[G.codes[r]]) ** 2, 0) / nu
    out.push({ block: 'terms', of: ['between'], all: others.map((j) => each[j] - each[0]), V: others.flatMap((a) => others.map((b) => s2 * (1 / size[0] + (a === b ? 1 / size[a] : 0)))), df: nu, scale: 1 })
  }
  for (let a = 0; a < k; a++) for (let b = 0; b < a; b++) { const m = moments(gap(a, b)); out.push({ block: 'pairs', of: [names[a], names[b]], b: m.mean, v: m.v / n, df: n - 1 }) }
  return out
}

const askRelate: Ask<RelateOptions> = (data, o) =>
  relate.finish(null as never, data, o).links.map((l): Question => {
    const r = Math.max(-1 + 1e-12, Math.min(1 - 1e-12, l.r))
    return { block: 'links', of: [l.a, l.b], b: Math.atanh(r), v: (o.method === 'spearman' ? 1 + (r * r) / 2 : 1) / (l.n - 3 - of(o, 'controls').length), back: 'tanh' }
  })

const askCrosstab: Ask<DataOptions> = (data, o) => {
  const rows = complete(data)
  const [A, B] = [0, 1].map((i) => factorOf(data, rows, o, i))
  const [k, m, n] = [A.names.length, B.names.length, rows.length]
  if (k < 2 || m < 2) throw new ModelError('zeroVariance', '')
  const N = A.names.map((_, i) => B.names.map((_x, j) => A.codes.filter((c, r) => c === i && B.codes[r] === j).length))
  const chi = pearsonChi(N, N.map((x) => x.reduce((s, v) => s + v, 0)), B.names.map((_, j) => N.reduce((s, x) => s + x[j], 0)), n)
  const out: Question[] = [
    { block: 'table', of: [], chi, df: (k - 1) * (m - 1) },
    { block: 'table', of: ['v'], b: Math.sqrt(chi / (n * (Math.min(k, m) - 1))) },
    ...N.flatMap((x, i) => x.map((b, j): Question => ({ block: 'counts', of: [A.names[i], B.names[j]], b }))),
  ]
  if (k === 2 && m === 2) {
    const h = N.flat().some((v) => !v) ? 0.5 : 0
    const [a, b, c, d] = N.flat().map((v) => v + h)
    out.push({ block: 'odds', of: [], b: Math.log((a * d) / (b * c)), v: 1 / a + 1 / b + 1 / c + 1 / d, back: 'exp' })
  }
  return out
}

const askReliability: Ask<DataOptions> = (data, o) => {
  const r = reliability.finish(null as never, data, o)
  const k = r.items.length
  if (!(r.alpha < 1)) throw new ModelError('singular', '')
  return [
    // Variância do alfa em logaritmo, de Bonett (2002).
    { block: 'alpha', of: [], b: Math.log(1 - r.alpha), v: (2 * k) / ((k - 1) * (r.n - 2)), back: 'alpha' },
    // O modelo de um fator nem sempre tem solução; a falta do ômega em uma cópia não a invalida.
    ...(k > 2 ? [{ block: 'omega', of: [], b: r.omega ?? NaN } as Question] : []),
    ...r.each.flatMap((x): Question[] => [{ block: 'items', of: [x.name], level: 'mean', b: x.mean }, { block: 'items', of: [x.name], level: 'rest', b: x.rest }, ...(x.dropped === undefined ? [] : [{ block: 'items', of: [x.name], level: 'dropped', b: x.dropped } as Question])]),
  ]
}

/** Cada cópia sorteia a sua parte das subamostras; as faixas saem de todas juntas. */
const askProcess: Ask<ProcessOptions> = (data, o, given) => {
  const rows = given ?? process.chunk(null as never, data, o, 1, process.total(o))
  const r = process.finish(null as never, data, o, rows)
  const size = r.samples ? rows.length / r.samples : 0
  const draws = (i: number) => Array.from({ length: r.samples }, (_, k) => rows[k * size + i])
  const coef = (label: Label, x: { b: number; se: number }, df: number): Question => ({ ...label, b: x.b, v: x.se ** 2, df })
  const last = r.equations.at(-1)!
  const out: Question[] = r.equations.flatMap((e) => e.terms.map((x) => coef({ block: 'coefs', outcome: e.target, of: x.of, ...(x.level ? { level: x.level } : {}) }, x, r.n - e.terms.length)))
  r.direct.forEach((x, i) => out.push(coef({ block: 'direct', of: [r.predictor, r.outcome], ...(r.direct.length > 1 ? { probe: i } : {}) }, x, r.n - last.terms.length)))
  if (r.total) out.push(coef({ block: 'total', of: [r.predictor, r.outcome] }, r.total, r.n - last.terms.length + r.mediators.length))
  // A ordem é a de `indirects`, em process.ts: as rotas, cada uma com o índice, e depois as somas.
  const moves = !!r.where && r.where !== 'direct'
  const width = moves ? r.probes.length : 1
  let at = 0
  for (const route of r.routes) {
    const path = [r.predictor, ...route.via, r.outcome]
    for (let i = 0; i < width; i++) { const d = draws(at++); if (route.effects[i]) out.push({ block: 'routes', of: path, ...(route.effects.length > 1 ? { probe: i } : {}), b: route.effects[i].value, draws: d }) }
    if (moves) { const d = draws(at++); if (route.index) out.push({ block: 'index', of: path, b: route.index.value, draws: d }) }
  }
  r.indirect?.forEach((e, i) => out.push({ block: 'indirect', of: [], ...(moves ? { probe: i } : {}), b: e.value, draws: draws(at++) }))
  return out
}

// ------------------------------------------------------------------ tirar e reunir
/** Com moderação, as equações que o preenchimento precisa respeitar; sem ela, nada. */
function moderated(o: Asked<DataOptions>): Target[] {
  const [[w], [x], ys, ms] = [of(o, 'moderator'), of(o, 'predictor'), of(o, 'outcome'), of(o, 'mediators')]
  if (w !== undefined) {
    const where = ms.length ? o.where : 'direct'
    return [...ms.map((at): Target => ({ at, products: where === 'first' ? [[x, w]] : [] })), ...ys.map((at): Target => ({ at, products: where === 'direct' ? [[x, w]] : where === 'second' ? ms.map((m): [number, number] => [m, w]) : [] }))]
  }
  const [[g], [h]] = [of(o, 'group'), of(o, 'second')]
  return h === undefined ? [] : of(o, 'outcomes').map((at) => ({ at, products: [[g, h]] }))
}
const numbers = (q: Question): number[] =>
  'all' in q ? [...q.all, ...q.V, q.df, q.scale] : 'chi' in q ? [q.chi] : 'draws' in q ? [q.b, ...q.draws] : [q.b, q.v ?? 0, q.df ?? 0]
const shape = (qs: Question[]) => JSON.stringify(qs.map((q) => [q.block, q.of, q.level, q.outcome, q.probe, numbers(q).length]))
const quantile = (v: number[], p: number) => { const h = (v.length - 1) * p; const k = Math.floor(h); return v[k] + (h - k) * ((v[k + 1] ?? v[k]) - v[k]) }
const label = ({ block, of, level, outcome, probe }: Question): Label => ({ block, of, ...(level === undefined ? {} : { level }), ...(outcome === undefined ? {} : { outcome }), ...(probe === undefined ? {} : { probe }) })
/** Quem não tem teste: uma média ou o alfa não se comparam com zero. */
const untested: Kind[] = ['groups', 'alpha']

function gatherRows(q: Question, all: number[][]): FilledRow {
  const col = (i: number) => all.map((x) => x[i])
  if ('all' in q) {
    const k = q.all.length
    const [df, scale] = [mean(col(k + k * k)), mean(col(k + k * k + 1))]
    const t = joint(all.map((x) => x.slice(0, k)), all.map((x) => x.slice(k, k + k * k)), df)
    if (!t) return { ...label(q), value: NaN }
    return { ...label(q), value: t.stat * scale, f: [t.df1, t.df2], p: fUpperTail(t.stat * scale, t.df1, t.df2) }
  }
  if ('chi' in q) { const t = merged(col(0), q.df); return { ...label(q), value: t.stat, f: [t.df1, t.df2], p: t.p } }
  if ('draws' in q) {
    const d = all.flatMap((x) => x.slice(1)).filter(Number.isFinite).sort((a, b) => a - b)
    return { ...label(q), value: mean(col(0)), low: quantile(d, 0.025), high: quantile(d, 0.975) }
  }
  if (q.v === undefined) { const seen = col(0).filter(Number.isFinite); return { ...label(q), value: seen.length * 2 > all.length ? mean(seen) : NaN } }
  const x = pool(col(0), col(1), q.df === undefined ? Infinity : mean(col(2)))
  const [low, high] = [back(x.low, q.back), back(x.high, q.back)]
  return { ...label(q), value: back(x.b, q.back), low: Math.min(low, high), high: Math.max(low, high), lost: x.lost, ...(untested.includes(q.block) ? {} : { p: x.p }) }
}
/** Os mesmos números, de uma planilha só. */
function single(q: Question): NonNullable<FilledRow['alone']> {
  if ('all' in q) {
    const k = q.all.length
    const t = joint([q.all, q.all], [q.V, q.V])
    return t ? { value: t.stat * q.scale, p: fUpperTail(t.stat * q.scale, k, q.df) } : { value: NaN }
  }
  if ('chi' in q) return { value: q.chi / q.df, p: chiSquareUpper(q.chi, q.df) }
  if ('draws' in q) { const d = q.draws.filter(Number.isFinite).sort((a, b) => a - b); return { value: q.b, low: quantile(d, 0.025), high: quantile(d, 0.975) } }
  if (q.v === undefined) return { value: q.b }
  const x = inference(q.b, Math.sqrt(q.v), q.df)
  const [low, high] = [back(x.low, q.back), back(x.high, q.back)]
  return { value: back(q.b, q.back), low: Math.min(low, high), high: Math.max(low, high), ...(untested.includes(q.block) ? {} : { p: x.p }) }
}

/** Há pedido de preencher e a análise aceita. Kendall não tem como ser reunido, e os pesos ficam fora. */
export const fills = (o: DataOptions): boolean => o.blanks === 'multiple' && o.method !== 'kendall' && !(o as { w?: unknown }).w
export function withCopies<O extends DataOptions, R extends object>(base: DataCompute<O, R>, ask: Ask<O>): DataCompute<O, WithFilled<R>> {
  const own = (o: Asked<O>) => base.total(o)
  const part = (o: Asked<O>) => Math.ceil(own(o) / COPIES)
  /** Com subamostras, as da análise sem preencher vão em linhas à parte, depois das cópias. */
  const resamples = (o: Asked<O>) => own(o) > 1
  const light = (o: Asked<O>, s = 0) => (resamples(o) ? { ...o, samples: part(o), seed: Number(o.seed) + s * part(o) } : o)
  const filledOnce = (data: EngineData, o: Asked<O>, s: number): EngineData | null => {
    const [targets, rng] = [moderated(o), new RRandom(Number(o.seed ?? 123) + s)]
    const all = targets.length ? imputeModel(data, o.variables, rng, targets) : impute(data, o.variables, rng)
    return all && trimmed(all, o).data
  }
  /** Os nomes e o tamanho de cada linha, com os brancos trocados ao acaso por respostas que existem. */
  const plan = (data: EngineData, o: Asked<O>): Question[] => {
    const cut = trimmed(data, o)
    const seen = cut.data.map((c) => c.filter((v) => v !== null))
    let failure: unknown
    for (let turn = 1; turn <= 20; turn++) {
      const rng = new RRandom(turn)
      try { return ask(cut.data.map((c, j) => c.map((v) => v ?? seen[j][rng.index(seen[j].length)])), light(cut.o)) } catch (e) { failure = e }
    }
    throw failure
  }
  return {
    total: (o) => (fills(o) ? (resamples(o) ? 2 * COPIES : COPIES) : own(o)),
    chunk(spec, data, o, from, to) {
      const cut = trimmed(data, o)
      if (!fills(o)) return base.chunk(spec, cut.data, cut.o, from, to)
      const model = plan(data, o)
      const same = shape(model)
      const width = model.reduce((s, q) => s + numbers(q).length, 0)
      const out = new Float64Array((to - from + 1) * width).fill(NaN)
      for (let s = from; s <= to; s++) {
        const at = (s - from) * width
        if (s > COPIES) {
          const first = (s - COPIES - 1) * part(o) + 1
          if (first <= own(o)) out.set(base.chunk(spec, cut.data, cut.o, first, Math.min(own(o), first + part(o) - 1)), at)
          continue
        }
        const full = filledOnce(data, o, s)
        if (!full) continue
        try {
          const found = ask(full, light(cut.o, s))
          if (shape(found) === same) out.set(found.flatMap(numbers), at)
        } catch (e) { if (!(e instanceof ModelError)) throw e }
      }
      return out
    },
    finish(spec, data, o, rows) {
      const cut = trimmed(data, o)
      if (!fills(o)) return base.finish(spec, cut.data, cut.o, rows)
      const model = plan(data, o)
      const sizes = model.map((q) => numbers(q).length)
      const width = sizes.reduce((s, v) => s + v, 0)
      let plain = rows
      if (resamples(o)) {
        // Toda linha de `base.chunk` tem o mesmo tamanho: o de uma basta para emendar.
        const size = base.chunk(spec, cut.data, cut.o, 1, 1).length
        plain = Float64Array.from({ length: own(o) * size }, (_, i) => { const s = Math.floor(i / (size * part(o))); return rows[(COPIES + s) * width + i - s * size * part(o)] })
      }
      const result = base.finish(spec, cut.data, cut.o, plain)
      const blanks = data.flatMap((c, i) => { const count = c.filter((v) => v === null).length; return count ? [{ variable: o.variables[i].name, count }] : [] })
      if (!cut.data.some((c) => c.includes(null))) return result
      const good = Array.from({ length: COPIES }, (_, s) => rows.subarray(s * width, (s + 1) * width)).filter((v) => Number.isFinite(v[0]))
      if (good.length < 5) throw new ModelError('singular', 'imputação sem solução')
      const key = (q: Label) => JSON.stringify([q.block, q.of, q.level, q.outcome, q.probe])
      // Cada par de colunas usa quem respondeu às duas, e por isso a conta é a da própria análise.
      const alone = new Map(ask(cut.data, cut.o, resamples(o) ? plain : undefined).map((q) => [key(q), single(q)]))
      let at = 0
      const out = model.map((q, i): FilledRow => {
        const row = gatherRows(q, good.map((v) => [...v.subarray(at, at + sizes[i])]))
        at += sizes[i]
        const before = alone.get(key(q))
        return before && Number.isFinite(before.value) ? { ...row, alone: before } : row
      }).filter((x) => Number.isFinite(x.value))
      // Vários pares do mesmo resultado dividem o ajuste de Holm, dos dois lados.
      for (const outcome of new Set(out.map((x) => x.outcome))) {
        const group = out.filter((x) => (x.block === 'pairs' || x.block === 'links') && x.outcome === outcome)
        if (group.length < 2) continue
        const [now, before] = [holm(group.map((x) => x.p!)), group.every((x) => x.alone?.p !== undefined) ? holm(group.map((x) => x.alone!.p!)) : null]
        group.forEach((x, i) => { x.holm = now[i]; if (before) x.alone!.holm = before[i] })
      }
      const filled: Filled = {
        copies: good.length, failed: COPIES - good.length, turns: blanks.length > 1 || moderated(o).length ? TURNS : 1, ...(moderated(o).length ? { compatible: true } : {}), seed: Number(o.seed ?? 123), n: data[0].length, blanks,
        helpers: o.variables.filter((v) => v.role === 'helpers').map((v) => v.name), rows: out, ...(resamples(o) ? { draws: good.length * part(o) } : {}),
      }
      return { ...result, filled }
    },
  }
}
export const asks = { compare: askCompare, repeated: askRepeated, relate: askRelate, crosstab: askCrosstab, reliability: askReliability, process: askProcess }
export type FillId = keyof typeof asks
export const fillIds = Object.keys(asks) as FillId[]
