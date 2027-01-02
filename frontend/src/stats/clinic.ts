import { chiSquareUpper, normalCdf } from '../core/distributions.ts'
import { inverse } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { fineGray, gray, incidence, proportional, type Share } from './competing.ts'
import { decision, type Decision } from './decision.ts'
import { durations, type Duration } from './duration.ts'
import { ranks } from './ranks.ts'
import { complete, shownAs, type Asked, type DataCompute, type DataOptions } from './types.ts'

const Z = 1.959963984540054
// ------------------------------------------------------------------ curva ROC
export interface RocCurve {
  name: string; auc: number; se: number; low: number; high: number; p: number
  /** Valor baixo é que aponta o caso. */
  inverted: boolean
  points: [fpr: number, tpr: number][]
  /** Corte que soma mais acertos nos dois grupos (Youden). */
  cut: { value: number; sensitivity: number; specificity: number; ppv: number; npv: number }
}
export interface Roc { /** O que se ganha agindo conforme cada medida. */ decision: Decision | null; outcome: string; positive: string; negative: string; sizes: [positive: number, negative: number]; excluded: number; curves: RocCurve[]; /** Diferença entre as duas primeiras curvas (DeLong). */ difference?: { value: number; p: number } }
export const roc = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<TwoOptions>): Roc {
    const at = o.variables.findIndex((v) => v.role === 'outcome')
    const tests = o.variables.flatMap((v, i) => (v.role === 'tests' ? [i] : []))
    if (at < 0 || !tests.length) throw new ModelError('variables', 'faltam variáveis')
    const rows = complete(data)
    const seen = [...new Set(rows.map((r) => data[at][r]!))].sort((a, b) => a - b)
    if (seen.length !== 2) throw new ModelError('levels', o.variables[at].name)
    if (o.target === 'first') seen.reverse()
    const [neg, pos] = seen.map((v) => rows.filter((r) => data[at][r] === v))
    const [m, n] = [pos.length, neg.length]
    if (m < 2 || n < 2) throw new ModelError('smallGroup', o.variables[at].name)
    const parts: { V10: number[]; V01: number[] }[] = []
    const curves = tests.map((c): RocCurve => {
      const [raw1, raw0] = [pos.map((r) => data[c][r]!), neg.map((r) => data[c][r]!)]
      const both = ranks([...raw1, ...raw0]).r
      const inverted = (raw1.reduce((s, _, i) => s + both[i], 0) - (m * (m + 1)) / 2) / (m * n) < 0.5
      const [x, y] = inverted ? [raw1.map((v) => -v), raw0.map((v) => -v)] : [raw1, raw0]
      const [all, rx, ry] = [ranks([...x, ...y]).r, ranks(x).r, ranks(y).r]
      const V10 = x.map((_, i) => (all[i] - rx[i]) / n)
      const V01 = y.map((_, i) => 1 - (all[m + i] - ry[i]) / m)
      parts.push({ V10, V01 })
      const auc = V10.reduce((a, b) => a + b, 0) / m
      const se = Math.sqrt(covary(V10, V10) / m + covary(V01, V01) / n)
      const values = [...new Set([...x, ...y])].sort((a, b) => b - a)
      const points: [number, number][] = [[0, 0], ...values.map((v): [number, number] => [y.filter((q) => q >= v).length / n, x.filter((q) => q >= v).length / m])]
      let best = 1
      for (let i = 1; i < points.length; i++) if (points[i][1] - points[i][0] > points[best][1] - points[best][0] + 1e-12) best = i
      const [fpr, tpr] = points[best]
      const value = (values[best - 1] + (values[best] ?? values[best - 1])) / 2
      const [tp, fp] = [tpr * m, fpr * n]
      return { name: o.variables[c].name, auc, se, low: Math.max(0, auc - Z * se), high: Math.min(1, auc + Z * se), p: se ? 2 * normalCdf(-Math.abs(auc - 0.5) / se) : 0, inverted, points, cut: { value: inverted ? -value : value, sensitivity: tpr, specificity: 1 - fpr, ppv: tp / (tp + fp), npv: (n - fp) / (n - fp + m - tp || 1) } }
    })
    const label = (v: number) => shownAs(o.variables[at], v)
    const out: Roc = { outcome: o.variables[at].name, positive: label(seen[1]), negative: label(seen[0]), sizes: [m, n], excluded: data[0].length - rows.length, curves, decision: decision(tests.map((c) => ({ name: o.variables[c].name, x: Float64Array.from(rows, (r) => data[c][r]!) })), Float64Array.from(rows, (r) => (data[at][r] === seen[1] ? 1 : 0))) }
    // O DeLong só compara curvas lidas no mesmo sentido.
    if (curves.length === 2 && curves[0].inverted === curves[1].inverted) {
      const d = curves[0].auc - curves[1].auc
      const [a, b] = parts
      const v = curves[0].se ** 2 + curves[1].se ** 2 - 2 * (covary(a.V10, b.V10) / m + covary(a.V01, b.V01) / n)
      out.difference = { value: d, p: v > 0 ? 2 * normalCdf(-Math.abs(d) / Math.sqrt(v)) : 1 }
    }
    return out
  },
} satisfies DataCompute<TwoOptions, Roc>
function covary(a: number[], b: number[]): number {
  const n = a.length
  const [x, y] = [a.reduce((s, v) => s + v, 0) / n, b.reduce((s, v) => s + v, 0) / n]
  return a.reduce((s, v, i) => s + (v - x) * (b[i] - y), 0) / (n - 1)
}

// ------------------------------------------------------------------ tempo até um acontecimento
export interface Curve { name: string; n: number; events: number; median: number | null; low: number | null; high: number | null; /** Área sob a curva, até o último tempo observado. */ mean?: { value: number; low: number; high: number; until: number | null }; steps: { time: number; risk: number; events: number; s: number; low: number; high: number }[] }
/** Qual das duas respostas é o caso procurado: a última em ordem, ou a primeira. */
export interface TwoOptions extends DataOptions { target: 'last' | 'first' }
/** Como a regressão de Cox trata os empates no tempo. Ausente em projetos antigos: Efron. */
export interface SurvivalOptions extends TwoOptions {
  ties?: 'efron' | 'breslow'
  /** `cox`, `auto` ou uma das curvas com forma conhecida. */
  form?: string
  /** Com três respostas ou mais: a que é o acontecimento, e a de quem ainda não chegou a nada (`-` quando não há). Vazias, valem as mais prováveis. */
  level?: string
  none?: string
}
const WAITING = /^(0|n[ãa]o|no|nenhum[a]?|none)$|cursando|matriculad|em andamento|em curso|ativ[oa]|em observa|ainda|censur|cens(or)?|vivo|viva|alive|active|enrolled|ongoing|still|sem evento|no event/i
/** Que resposta é o acontecimento, qual é a de quem ainda está em observação e quais o impedem. */
export function endings(levels: string[], o: { level?: string; none?: string }): { event: string; none: string | null; others: string[] } {
  const guess = levels.find((l) => l !== o.level && WAITING.test(l.trim())) ?? levels.find((l) => l !== o.level)!
  const none = o.none === '-' ? null : o.none && o.none !== o.level && levels.includes(o.none) ? o.none : guess
  const event = o.level && levels.includes(o.level) ? o.level : levels.find((l) => l !== none)!
  return { event, none, others: levels.filter((l) => l !== event && l !== none) }
}
export interface Hazard { name: string; level?: string; reference?: string; b: number; se: number; ratio: number; low: number; high: number; p: number; /** Do menor ao maior valor da variável, quando ela é um número. */ span?: number }
export interface Survival {
  time: string; event: string; eventLevel: string; group?: string; n: number; excluded: number; events: number
  curves: Curve[]
  /** Curva com forma conhecida, no lugar da regressão de Cox. */
  duration?: Duration
  /** Outros acontecimentos que impedem este. */
  competing?: { others: { name: string; n: number }[]; none: string | null; curves: { name: string; n: number; events: number; steps: Share[] }[]; gray?: { stat: number; df: number; p: number }; model?: { terms: Hazard[]; stat: number; df: number; p: number } }
  logrank?: { stat: number; df: number; p: number }
  /** Os mesmos grupos, com mais peso para os primeiros tempos, como no SPSS. */
  early?: { name: 'breslow' | 'tarone'; stat: number; df: number; p: number }[]
  cox?: { terms: Hazard[]; stat: number; df: number; p: number; concordance: number; /** A razão de risco muda com o tempo? */ steady?: { each: { name: string; stat: number; df: number; p: number }[]; all: { stat: number; df: number; p: number } }; /** Só nos cálculos feitos depois que a escolha passou a existir. */ ties?: 'efron' | 'breslow'; /** −2 log da verossimilhança. */ deviance?: number }
}
function kaplan(name: string, t: number[], d: number[]): Curve {
  const steps: Curve['steps'] = []
  let [s, v] = [1, 0]
  for (const time of [...new Set(t)].sort((a, b) => a - b)) {
    const risk = t.filter((x) => x >= time).length
    const events = t.filter((x, i) => x === time && d[i]).length
    s *= 1 - events / risk
    if (events && risk > events) v += events / (risk * (risk - events))
    // Intervalo na escala do logaritmo, como o padrão do pacote survival.
    const e = Z * Math.sqrt(v)
    steps.push({ time, risk, events, s, low: s ? s * Math.exp(-e) : NaN, high: s ? Math.min(1, s * Math.exp(e)) : NaN })
  }
  const cross = (f: (x: Curve['steps'][number]) => number) => {
    const i = steps.findIndex((x) => f(x) <= 0.5 + 1e-12)
    if (i < 0) return null
    // Quando a curva para bem em 50%, vale o meio do patamar.
    return Math.abs(f(steps[i]) - 0.5) < 1e-12 && steps[i + 1] ? (steps[i].time + (steps.slice(i + 1).find((x) => x.events)?.time ?? steps[i].time)) / 2 : steps[i].time
  }
  let [area, spread] = [0, 0]
  for (let i = steps.length - 1; i >= 0; i--) {
    const x = steps[i]
    if (x.events && x.risk > x.events) spread += (area * area * x.events) / (x.risk * (x.risk - x.events))
    area += (i ? steps[i - 1].s : 1) * (x.time - (i ? steps[i - 1].time : 0))
  }
  const e = Z * Math.sqrt(spread)
  const mean = { value: area, low: area - e, high: area + e, until: steps.at(-1)!.s > 0 ? steps.at(-1)!.time : null }
  return { name, n: t.length, events: d.reduce((a, b) => a + b, 0), mean, median: cross((x) => x.s), low: cross((x) => x.low), high: cross((x) => x.high), steps: steps.map((x) => ({ ...x, low: x.low || 0, high: x.high || 0 })) }
}
/** Regressão de Cox. Nos empates, Efron desconta aos poucos quem passou pelo acontecimento; Breslow, o método do SPSS, não desconta. */
export function cox(X: number[][], t: number[], d: number[], ties: 'efron' | 'breslow' = 'efron'): { b: number[]; V: Float64Array; logLik: number; none: number } | null {
  const q = X[0].length
  const mean = X[0].map((_, j) => X.reduce((s, x) => s + x[j], 0) / X.length)
  // Em desvios-padrão: colunas em bilhões e em milésimos andam no mesmo passo.
  const unit = mean.map((m, j) => Math.sqrt(X.reduce((s, x) => s + (x[j] - m) ** 2, 0) / X.length))
  if (unit.some((v) => !(v > 0))) return null
  const C = X.map((x) => x.map((v, j) => (v - mean[j]) / unit[j]))
  // Uma categoria já está na unidade em que o coeficiente se lê.
  const read = unit.map((v, j) => (X.every((x) => x[j] === 0 || x[j] === 1) ? 1 / v : 1))
  const times = [...new Set(t.filter((_, i) => d[i]))].sort((a, b) => a - b)
  const look = (b: number[]) => {
    const e = C.map((x) => Math.exp(x.reduce((s, v, j) => s + v * b[j], 0)))
    let l = 0
    const g = new Float64Array(q)
    const H = new Float64Array(q * q)
    for (const time of times) {
      const dead = t.flatMap((x, i) => (x === time && d[i] ? [i] : []))
      const sums = (own: number[]) => { let s0 = 0; const s1 = new Float64Array(q); const s2 = new Float64Array(q * q); for (const i of own) { s0 += e[i]; for (let a = 0; a < q; a++) { s1[a] += e[i] * C[i][a]; for (let c = 0; c < q; c++) s2[a * q + c] += e[i] * C[i][a] * C[i][c] } } return { s0, s1, s2 } }
      const all = sums(t.flatMap((x, i) => (x >= time ? [i] : [])))
      const own = sums(dead)
      for (const i of dead) { l += Math.log(e[i]); for (let a = 0; a < q; a++) g[a] += C[i][a] }
      for (let k = 0; k < dead.length; k++) {
        const f = ties === 'breslow' ? 0 : k / dead.length
        const s0 = all.s0 - f * own.s0
        l -= Math.log(s0)
        for (let a = 0; a < q; a++) {
          const x = (all.s1[a] - f * own.s1[a]) / s0
          g[a] -= x
          for (let c = 0; c < q; c++) H[a * q + c] += (all.s2[a * q + c] - f * own.s2[a * q + c]) / s0 - x * ((all.s1[c] - f * own.s1[c]) / s0)
        }
      }
    }
    return { l, g, H }
  }
  let b = new Array<number>(q).fill(0)
  let now = look(b)
  const none = now.l
  for (let i = 0; i < 60; i++) {
    const V = inverse(now.H, q)
    if (!V || !Number.isFinite(now.l)) return null
    const step = b.map((_, a) => now.g.reduce((s, v, c) => s + V[a * q + c] * v, 0))
    let k = 1
    let next = look(b.map((v, a) => v + step[a]))
    while (!(next.l >= now.l - 1e-10) && k > 1e-6) { k /= 2; next = look(b.map((v, a) => v + k * step[a])) }
    b = b.map((v, a) => v + k * step[a])
    const change = Math.max(...step.map(Math.abs))
    now = next
    if (change < 1e-10) {
      const W = inverse(now.H, q)
      if (!W || !b.every((v, a) => Math.abs(v * read[a]) < 15 || W[a * q + a] * read[a] ** 2 < 1e4)) return null
      return { b: b.map((v, a) => v / unit[a]), V: W.map((v, i) => v / (unit[Math.floor(i / q)] * unit[i % q])), logLik: now.l, none }
    }
  }
  return null
}
export const survival = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<SurvivalOptions>): Survival {
    const at = (role: string) => o.variables.flatMap((v, i) => (v.role === role ? [i] : []))
    const [[ti], [ev], [gr], cov] = [at('time'), at('event'), at('group'), at('covariates')]
    if (ti === undefined || ev === undefined) throw new ModelError('variables', 'faltam variáveis')
    const rows = complete(data).filter((r) => data[ti][r]! >= 0)
    if (rows.length < 5) throw new ModelError('tooFewRows', '')
    const seen = [...new Set(rows.map((r) => data[ev][r]!))].sort((a, b) => a - b)
    if (seen.length < 2 || seen.length > 12) throw new ModelError('levels', o.variables[ev].name)
    const ends = seen.length > 2 ? endings(seen.map((v) => shownAs(o.variables[ev], v)), o) : null
    if (o.target === 'first') seen.reverse()
    const t = rows.map((r) => data[ti][r]!)
    const label = (i: number, v: number) => shownAs(o.variables[i], v)
    const eventLevel = ends?.event ?? label(ev, seen[1])
    const end = rows.map((r) => { const l = label(ev, data[ev][r]!); return l === eventLevel ? 1 : ends?.others.includes(l) ? 2 : 0 })
    const d = end.map((v) => (v === 1 ? 1 : 0))
    if (!d.some((v) => v)) throw new ModelError('levels', o.variables[ev].name)
    const levels = (i: number) => [...new Set(rows.map((r) => data[i][r]!))].sort((a, b) => a - b)
    const out: Survival = { time: o.variables[ti].name, event: o.variables[ev].name, eventLevel, n: rows.length, excluded: data[0].length - rows.length, events: d.reduce<number>((a, b) => a + b, 0), curves: [] }
    const columns: { name: string; level?: string; reference?: string; x: number[] }[] = []
    if (gr === undefined) out.curves = [kaplan('', t, d)]
    else {
      const own = levels(gr)
      if (own.length < 2) throw new ModelError('zeroVariance', o.variables[gr].name)
      const code = rows.map((r) => own.indexOf(data[gr][r]!))
      out.group = o.variables[gr].name
      out.curves = own.map((v, j) => kaplan(label(gr, v), t.filter((_, i) => code[i] === j), d.filter((_, i) => code[i] === j)))
      // Log-rank: esperado contra observado em cada instante.
      const k = own.length
      const [O, E] = [new Float64Array(k), new Float64Array(k)]
      const V = new Float64Array((k - 1) ** 2)
      // Breslow e Tarone-Ware: o mesmo teste, com peso pelo número de pessoas em cada tempo.
      const early = ([['breslow', (n: number) => n], ['tarone', Math.sqrt]] as const).map(([name, weight]) => ({ name, weight, U: new Float64Array(k - 1), V: new Float64Array((k - 1) ** 2) }))
      for (const time of [...new Set(t.filter((_, i) => d[i]))]) {
        const N = own.map((_, j) => t.filter((x, i) => x >= time && code[i] === j).length)
        const D = own.map((_, j) => t.filter((x, i) => x === time && d[i] && code[i] === j).length)
        const [nn, dd] = [N.reduce((a, b) => a + b, 0), D.reduce((a, b) => a + b, 0)]
        for (let a = 0; a < k; a++) {
          O[a] += D[a]; E[a] += (dd * N[a]) / nn
          if (a === k - 1) continue
          for (const x of early) x.U[a] += x.weight(nn) * (D[a] - (dd * N[a]) / nn)
          if (nn > 1) for (let b = 0; b < k - 1; b++) {
            const v = ((dd * (nn - dd)) / (nn - 1)) * (N[a] / nn) * ((a === b ? 1 : 0) - N[b] / nn)
            V[a * (k - 1) + b] += v
            for (const x of early) x.V[a * (k - 1) + b] += x.weight(nn) ** 2 * v
          }
        }
      }
      const W = inverse(V, k - 1)
      if (W) {
        let stat = 0
        for (let a = 0; a < k - 1; a++) for (let b = 0; b < k - 1; b++) stat += (O[a] - E[a]) * W[a * (k - 1) + b] * (O[b] - E[b])
        out.logrank = { stat, df: k - 1, p: chiSquareUpper(stat, k - 1) }
        out.early = early.flatMap((x) => {
          const M = inverse(x.V, k - 1)
          if (!M) return []
          const own = x.U.reduce((sum, u, a) => sum + x.U.reduce((z, v, b) => z + u * M[a * (k - 1) + b] * v, 0), 0)
          return [{ name: x.name, stat: own, df: k - 1, p: chiSquareUpper(own, k - 1) }]
        })
      }
      own.slice(1).forEach((v, j) => columns.push({ name: o.variables[gr].name, level: label(gr, v), reference: label(gr, own[0]), x: code.map((c) => (c === j + 1 ? 1 : 0)) }))
    }
    if (ends) {
      const own: (number | null)[] = gr === undefined ? [null] : levels(gr)
      const parts = own.map((v) => rows.flatMap((r, i) => (v === null || data[gr][r] === v ? [i] : [])))
      const g = rows.map((r) => (gr === undefined ? 0 : own.indexOf(data[gr][r]!)))
      const test = own.length > 1 ? gray(t, end, g, own.length) : null
      out.competing = {
        others: ends.others.map((name) => ({ name, n: rows.filter((r) => label(ev, data[ev][r]!) === name).length })), none: ends.none,
        curves: parts.map((at, j) => ({ name: own[j] === null ? '' : label(gr, own[j]), n: at.length, events: at.filter((i) => d[i]).length, steps: incidence(at.map((i) => t[i]), at.map((i) => end[i])) })),
        ...(test ? { gray: test } : {}),
      }
    }
    for (const c of cov) {
      const own = levels(c)
      if (own.length < 2) throw new ModelError('zeroVariance', o.variables[c].name)
      if (o.variables[c].levels) own.slice(1).forEach((v) => columns.push({ name: o.variables[c].name, level: label(c, v), reference: label(c, own[0]), x: rows.map((r) => (data[c][r] === v ? 1 : 0)) }))
      else columns.push({ name: o.variables[c].name, x: rows.map((r) => data[c][r]!) })
    }
    if (!ends && o.form && o.form !== 'cox') out.duration = durations(o.form, columns, t, d, o.variables[ti].name)
    else if (columns.length) {
      const X = rows.map((_, i) => columns.map((c) => c.x[i]))
      const ties = o.ties === 'breslow' ? 'breslow' : 'efron'
      const m = cox(X, t, d, ties)
      if (!m) throw new ModelError('separation', '')
      const q = columns.length
      const line = X.map((x) => x.reduce((s, v, j) => s + v * m.b[j], 0))
      let [good, pairs] = [0, 0]
      for (let i = 0; i < t.length; i++) if (d[i]) for (let j = 0; j < t.length; j++) if (t[j] > t[i] || (t[j] === t[i] && !d[j])) { pairs++; good += line[i] > line[j] + 1e-12 ? 1 : Math.abs(line[i] - line[j]) <= 1e-12 ? 0.5 : 0 }
      const list = (m: { b: number[]; V: Float64Array }) => columns.map((c, j) => { const [b, se] = [m.b[j], Math.sqrt(m.V[j * q + j])]; return { name: c.name, ...(c.level ? { level: c.level, reference: c.reference } : { span: Math.max(...c.x) - Math.min(...c.x) }), b, se, ratio: Math.exp(b), low: Math.exp(b - Z * se), high: Math.exp(b + Z * se), p: 2 * normalCdf(-Math.abs(b / se)) } })
      const names = [...new Set(columns.map((c) => c.name))]
      const steady = proportional(X, t, d, m.b, ties, columns.map((c) => names.indexOf(c.name)))
      const stat = 2 * (m.logLik - m.none)
      out.cox = {
        terms: list(m),
        stat, df: q, p: chiSquareUpper(stat, q), concordance: good / pairs, ties, deviance: -2 * m.logLik,
        ...(steady ? { steady: { each: steady.each.map((x, i) => ({ name: names[i], ...x })), all: steady.all } } : {}),
      }
      const f = out.competing && fineGray(X, t, end)
      if (f) {
        // Teste de Wald do modelo inteiro: a verossimilhança com pesos não segue o qui-quadrado.
        const W = inverse(f.V, q)
        const own = W ? f.b.reduce((sum, u, a) => sum + f.b.reduce((z, v, c) => z + u * W[a * q + c] * v, 0), 0) : NaN
        out.competing!.model = { terms: list(f), stat: own, df: q, p: chiSquareUpper(own, q) }
      }
    }
    return out
  },
} satisfies DataCompute<SurvivalOptions, Survival>
