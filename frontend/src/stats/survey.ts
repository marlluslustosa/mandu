import { fUpperTail, studentCritical } from '../core/distributions.ts'
import { inverse, solve } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { dot, fit, leastSquares } from './fit.ts'
import { block, independent, lines, ones, spread, wald, type Line, type Test } from './likelihood.ts'
import type { Asked, DataCompute, DataOptions } from './types.ts'

export interface SurveyOptions extends DataOptions { ask: 'mean' | 'model' }
/** Uma média ou uma proporção, com a incerteza do plano. */
export interface Estimate {
  group?: string; level?: string
  n: number; value: number; se: number; low: number; high: number
  /** Quantas vezes a variância é a de um sorteio simples do mesmo tamanho. */
  deff: number | null
  /** Na população, pela soma dos pesos. */
  total: number; totalSe: number
  /** Cada linha contando uma vez, como se fosse um sorteio simples. */
  naive: { value: number; se: number }
}
export interface Survey {
  ask: 'mean' | 'model'; outcome: string; group?: string; predictors: string[]
  design: { n: number; excluded: number; strata: number; units: number; df: number; people: number; alone: number; weight?: string; stratum?: string; cluster?: string; population?: string }
  /** Média de um número, ou proporção de cada resposta. */
  kind: 'mean' | 'share'
  rows: Estimate[]
  test?: Test & { kind: 'means' | 'table' }
  model?: { family: 'linear' | 'logistic'; yes?: string; lines: Line[]; naive: { b: number; se: number }[]; all: Test | null; r2?: number; df: number }
}

/** O plano: a que estrato e a que unidade sorteada cada linha pertence. */
export interface Design {
  rows: number[]; w: Float64Array
  unit: Int32Array; units: number
  /** Estrato de cada unidade. */
  home: Int32Array; strata: number
  /** Parte que ainda falta sortear em cada estrato. */
  rest: Float64Array
  df: number; alone: number
}
export function designOf(w: Float64Array, stratum: (number | null)[] | undefined, cluster: (number | null)[] | undefined, population: (number | null)[] | undefined, rows: number[]): Design {
  const [strata, units] = [new Map<number, number>(), new Map<string, number>()]
  const unit = new Int32Array(rows.length)
  const home: number[] = []
  const size: number[] = []
  rows.forEach((r, i) => {
    const s = stratum ? stratum[r]! : 0
    if (!strata.has(s)) { strata.set(s, strata.size); size.push(population ? population[r]! : Infinity) }
    const h = strata.get(s)!
    // O mesmo número de conglomerado em dois estratos são duas unidades.
    const key = `${h} ${cluster ? cluster[r]! : `l${i}`}`
    if (!units.has(key)) { units.set(key, units.size); home.push(h) }
    unit[i] = units.get(key)!
  })
  const count = new Int32Array(strata.size)
  home.forEach((h) => { count[h]++ })
  const rest = Float64Array.from(count, (n, h) => (size[h] === Infinity ? 1 : 1 - n / size[h]))
  if (rest.some((v) => v < 0)) throw new ModelError('population', '')
  return { rows, w, unit, units: units.size, home: Int32Array.from(home), strata: strata.size, rest, df: units.size - strata.size, alone: count.filter((n) => n === 1).length }
}
/** Covariância dos totais de cada coluna de influências (linearização de Taylor). */
export function spreadOf(d: Design, U: Float64Array[]): Float64Array {
  const q = U.length
  const T = U.map((u) => { const t = new Float64Array(d.units); u.forEach((v, i) => { t[d.unit[i]] += v }); return t })
  const count = new Int32Array(d.strata)
  d.home.forEach((h) => { count[h]++ })
  const means = T.map((t) => { const m = new Float64Array(d.strata); t.forEach((v, k) => { m[d.home[k]] += v }); return m.map((v, h) => v / count[h]) })
  const overall = T.map((t) => t.reduce((a, v) => a + v, 0) / d.units)
  const V = new Float64Array(q * q)
  for (let k = 0; k < d.units; k++) {
    const h = d.home[k]
    // Sozinha no estrato, a unidade se compara com a média de todas.
    const c = d.rest[h] * (count[h] > 1 ? count[h] / (count[h] - 1) : 1)
    const e = T.map((t, j) => t[k] - (count[h] > 1 ? means[j][h] : overall[j]))
    for (let i = 0; i < q; i++) for (let j = 0; j <= i; j++) V[i * q + j] += c * e[i] * e[j]
  }
  for (let i = 0; i < q; i++) for (let j = 0; j < i; j++) V[j * q + i] = V[i * q + j]
  return V
}

/** Média ponderada de `y` nas linhas de `inside`, com a influência de cada linha. */
function meanOf(d: Design, y: Float64Array, inside: Uint8Array, critical: number, share: boolean): Omit<Estimate, 'group' | 'level'> & { u: Float64Array } {
  let [W, S, n, plain] = [0, 0, 0, 0]
  for (let i = 0; i < y.length; i++) if (inside[i]) { W += d.w[i]; S += d.w[i] * y[i]; n++; plain += y[i] }
  const value = S / W
  const u = y.map((v, i) => (inside[i] ? (d.w[i] * (v - value)) / W : 0))
  const [vm, , , vt] = spreadOf(d, [u, y.map((v, i) => (inside[i] ? d.w[i] * v : 0))])
  const se = Math.sqrt(vm)
  let [srs, flat] = [0, 0]
  for (let i = 0; i < y.length; i++) if (inside[i]) { srs += (d.w[i] * (y[i] - value) ** 2) / W; flat += (y[i] - plain / n) ** 2 }
  const simple = srs / (n - 1)
  // Proporções: a faixa é feita na escala logit, para não passar de 0 nem de 100%.
  const odd = share && value > 0 && value < 1
  const wide = critical * (odd ? se / (value * (1 - value)) : se)
  const back = (z: number) => 1 / (1 + Math.exp(-z))
  const logit = odd ? Math.log(value / (1 - value)) : 0
  return { n, value, se, low: odd ? back(logit - wide) : value - wide, high: odd ? back(logit + wide) : value + wide, deff: simple > 0 ? vm / simple : null, total: S, totalSe: Math.sqrt(vt), naive: { value: plain / n, se: Math.sqrt(flat / (n - 1) / n) }, u }
}

/** Qui-quadrado com a correção de segunda ordem de Rao e Scott, em forma de F. */
export function raoScott(d: Design, row: Int32Array, column: Int32Array, R: number, C: number): Test | null {
  const cells = R * C
  const n = d.w.reduce((a, v) => a + (v > 0 ? 1 : 0), 0)
  let W = 0
  const p = new Float64Array(cells)
  const at = Int32Array.from(row, (r, i) => r + R * column[i])
  at.forEach((c, i) => { p[c] += d.w[i]; W += d.w[i] })
  for (let c = 0; c < cells; c++) p[c] /= W
  const U = Array.from({ length: cells }, (_, c) => Float64Array.from(at, (k, i) => (d.w[i] * ((k === c ? 1 : 0) - p[c])) / W))
  const V = spreadOf(d, U)
  const pr = Float64Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => p[r + R * c]).reduce((a, v) => a + v, 0))
  const pc = Float64Array.from({ length: C }, (_, c) => Array.from({ length: R }, (_, r) => p[r + R * c]).reduce((a, v) => a + v, 0))
  let chi = 0
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const e = pr[r] * pc[c]; chi += (n * (p[r + R * c] - e) ** 2) / e }
  // Contrastes da interação, sem o que as margens já explicam.
  const main: Float64Array[] = [ones(cells)]
  for (let r = 1; r < R; r++) main.push(Float64Array.from({ length: cells }, (_, k) => (k % R === r ? 1 : 0)))
  for (let c = 1; c < C; c++) main.push(Float64Array.from({ length: cells }, (_, k) => (Math.floor(k / R) === c ? 1 : 0)))
  const K: Float64Array[] = []
  for (let c = 1; c < C; c++) for (let r = 1; r < R; r++) {
    const x = Float64Array.from({ length: cells }, (_, k) => (k === r + R * c ? 1 : 0))
    const A = Float64Array.from({ length: main.length ** 2 }, (_, k) => dot(main[Math.floor(k / main.length)], main[k % main.length]))
    const b = solve(A, main.map((m) => dot(m, x)), main.length)
    if (!b) return null
    K.push(x.map((v, k) => v - main.reduce((s, m, j) => s + m[k] * b[j], 0)))
  }
  const q = K.length
  const D = K.map((k) => k.map((v, i) => (p[i] > 0 ? v / p[i] : 0)))
  const denom = new Float64Array(q * q)
  const numer = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) {
    denom[i * q + j] = dot(K[i], D[j]) / n
    let s = 0
    for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) s += D[i][a] * V[a * cells + b] * D[j][b]
    numer[i * q + j] = s
  }
  const inv = inverse(denom, q)
  if (!inv) return null
  const delta = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) for (let k = 0; k < q; k++) delta[i * q + j] += inv[i * q + k] * numer[k * q + j]
  let [trace, square] = [0, 0]
  for (let i = 0; i < q; i++) { trace += delta[i * (q + 1)]; for (let k = 0; k < q; k++) square += delta[i * q + k] * delta[k * q + i] }
  if (!(trace > 0)) return null
  const df1 = (trace * trace) / square
  return { stat: chi / trace, df1, df2: df1 * d.df, p: fUpperTail(chi / trace, df1, df1 * d.df) }
}

export const survey = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<SurveyOptions>): Survey {
    const index = (role: string) => o.variables.findIndex((v) => v.role === role)
    const [y0, w0, s0, c0, f0, g0] = ['outcome', 'weight', 'strata', 'cluster', 'population', 'group'].map(index)
    if (y0 < 0) throw new ModelError('variables', '')
    const column = (at: number) => (at < 0 ? undefined : data[at])
    const all = Array.from(data[y0], (_, r) => r)
    const inDesign = all.filter((r) => [s0, c0, f0].every((c) => c < 0 || data[c][r] !== null) && (w0 < 0 || (data[w0][r] !== null && data[w0][r]! > 0)))
    if (inDesign.length < 3) throw new ModelError('tooFewRows', '')
    const w = Float64Array.from(inDesign, (r) => (w0 < 0 ? 1 : data[w0][r]!))
    const d = designOf(w, column(s0), column(c0), column(f0), inDesign)
    if (d.df < 1) throw new ModelError('fewUnits', '')
    const names = (role: string) => o.variables.filter((v) => v.role === role).map((v) => v.name)
    const name = (at: number) => (at < 0 ? undefined : o.variables[at].name)
    const modelled = o.ask === 'model'
    const need = [y0, ...(modelled ? o.variables.flatMap((v, i) => (v.role === 'predictors' ? [i] : [])) : g0 >= 0 ? [g0] : [])]
    // Quem não respondeu continua no plano, com influência zero.
    const inside = Uint8Array.from(inDesign, (r) => (need.every((c) => data[c][r] !== null) ? 1 : 0))
    const n = inside.reduce((a, v) => a + v, 0)
    if (n < 3) throw new ModelError('tooFewRows', '')
    const y = Float64Array.from(inDesign, (r) => data[y0][r] ?? 0)
    const seen = [...new Set(y.filter((_, i) => inside[i]))].sort((a, b) => a - b)
    if (seen.length < 2) throw new ModelError('zeroVariance', o.variables[y0].name)
    const v = o.variables[y0]
    const label = (x: number) => v.levels?.[x] ?? v.names?.[String(x)] ?? String(x)
    const share = !!v.levels || seen.length === 2
    const critical = studentCritical(0.05, d.df)
    const base = {
      ask: o.ask, outcome: v.name, predictors: modelled ? names('predictors') : [], kind: share ? 'share' as const : 'mean' as const,
      design: { n, excluded: data[0].length - n, strata: d.strata, units: d.units, df: d.df, people: w.reduce((a, x, i) => a + (inside[i] ? x : 0), 0), alone: d.alone, weight: name(w0), stratum: name(s0), cluster: name(c0), population: name(f0) },
    }
    if (modelled) {
      const rows = inDesign.filter((_, i) => inside[i])
      const X0 = block(data, o, ['predictors'], rows)
      const X = [ones(n), ...X0.X]
      if (n <= X.length + 1) throw new ModelError('tooFewRows', '')
      if (independent(X).length < X.length) throw new ModelError('singular', '')
      if (v.levels && v.levels.length > 2 && seen.length > 2) throw new ModelError('twoAnswers', v.name)
      const family = seen.length === 2 ? 'logistic' as const : 'linear' as const
      const q = X.length
      const yy = Float64Array.from(rows, (r) => (family === 'logistic' ? (data[y0][r] === seen[1] ? 1 : 0) : data[y0][r]!))
      const ww = w.filter((_, i) => inside[i])
      const scale = ww.reduce((a, x) => a + x, 0) / n
      const even = ww.map((x) => x / scale)
      const f = family === 'linear' ? leastSquares(X, yy, even) : fit('logistic', X, yy, 2, even)
      const flat = family === 'linear' ? leastSquares(X, yy) : fit('logistic', X, yy)
      if (!f || !flat) throw new ModelError(family === 'logistic' ? 'separation' : 'singular', '')
      const eta = yy.map((_, r) => X.reduce((s, x, i) => s + x[r] * f.b[i], 0))
      const mu = family === 'linear' ? eta : eta.map((z) => 1 / (1 + Math.exp(-z)))
      const A = Float64Array.from({ length: q * q }, (_, k) => { const [a, b] = [X[Math.floor(k / q)], X[k % q]]; let s = 0; for (let r = 0; r < n; r++) s += even[r] * (family === 'linear' ? 1 : mu[r] * (1 - mu[r])) * a[r] * b[r]; return s })
      const bread = inverse(A, q)
      if (!bread) throw new ModelError('singular', '')
      const U = X.map((x) => { const u = new Float64Array(inDesign.length); let k = 0; inside.forEach((z, i) => { if (z) { u[i] = even[k] * x[k] * (yy[k] - mu[k]); k++ } }); return u })
      const V = spread(bread, spreadOf(d, U), q)
      const df = d.df + 1 - q
      if (df < 1) throw new ModelError('fewUnits', '')
      const my = dot(even, yy) / n
      const r2 = family === 'linear' ? 1 - yy.reduce((s, x, r) => s + even[r] * (x - mu[r]) ** 2, 0) / yy.reduce((s, x, r) => s + even[r] * (x - my) ** 2, 0) : undefined
      return { ...base, rows: [], model: { family, ...(family === 'logistic' ? { yes: label(seen[1]) } : {}), lines: lines([{}, ...X0.names], f.b, V, df), naive: Array.from(flat.b, (b, i) => ({ b, se: Math.sqrt(flat.V[i * (q + 1)]) })), all: wald(f.b, V, Array.from({ length: q - 1 }, (_, i) => i + 1), df), ...(r2 === undefined ? {} : { r2 }), df } }
    }
    const groups = g0 < 0 ? [null] : [...new Set(inDesign.flatMap((r, i) => (inside[i] ? [data[g0][r]!] : [])))].sort((a, b) => a - b)
    const shownGroup = (x: number) => { const g = o.variables[g0]; return g.levels?.[x] ?? g.names?.[String(x)] ?? String(x) }
    const rows: Estimate[] = []
    const influence: Float64Array[] = []
    for (const g of groups) {
      const own = g === null ? inside : Uint8Array.from(inside, (v1, i) => (v1 && data[g0][inDesign[i]] === g ? 1 : 0))
      if (own.reduce((a, x) => a + x, 0) < 2) throw new ModelError('smallGroup', shownGroup(g!))
      // De duas respostas, basta uma: a segunda, que costuma ser o sim.
      for (const level of share ? (seen.length === 2 ? [seen[1]] : seen) : [null]) {
        const { u, ...e } = meanOf(d, level === null ? y : y.map((x) => (x === level ? 1 : 0)), own, critical, level !== null)
        rows.push({ ...(g === null ? {} : { group: shownGroup(g) }), ...(level === null ? {} : { level: label(level) }), ...e })
        influence.push(u)
      }
    }
    let test: Survey['test']
    if (groups.length > 1) {
      if (share) {
        // As linhas fora da conta seguem no plano com peso zero.
        const t = raoScott({ ...d, w: d.w.map((x, i) => (inside[i] ? x : 0)) }, Int32Array.from(inDesign, (r, i) => (inside[i] ? (groups as number[]).indexOf(data[g0][r]!) : 0)), Int32Array.from(y, (x, i) => (inside[i] ? seen.indexOf(x) : 0)), groups.length, seen.length)
        if (t) test = { ...t, kind: 'table' }
      } else {
        const V = spreadOf(d, influence)
        const k = groups.length
        const L = Float64Array.from({ length: (k - 1) ** 2 }, (_, m) => { const [i, j] = [Math.floor(m / (k - 1)) + 1, (m % (k - 1)) + 1]; return V[i * k + j] - V[i * k] - V[j] + V[0] })
        const df2 = d.df + 1 - k
        if (df2 > 0) { const t = wald(rows.slice(1).map((r) => r.value - rows[0].value), L, Array.from({ length: k - 1 }, (_, i) => i), df2); if (t) test = { ...t, kind: 'means' } }
      }
    }
    return { ...base, ...(g0 < 0 ? {} : { group: o.variables[g0].name }), rows, ...(test ? { test } : {}) }
  },
} satisfies DataCompute<SurveyOptions, Survey>
