import { chiSquareUpper, fUpperTail, normalCdf } from '../core/distributions.ts'
import { inverse } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { minimize } from '../core/minimize.ts'
import { RRandom } from '../core/rng.ts'
import { leastSquares } from './fit.ts'
import { mean, ones } from './likelihood.ts'

const Z = 1.959963984540054
// ------------------------------------------------------------------ peças
/** Desce até o mínimo, com o gradiente por diferenças. */
export function descend(f: (x: Float64Array) => number, start: number[], quick = false): { x: Float64Array; f: number } | null {
  const m = minimize(start, (x) => {
    const value = f(x)
    if (!Number.isFinite(value)) return null
    const g = x.map((v, i) => { const h = 1e-5 * Math.max(1, Math.abs(v)); const [a, b] = [Float64Array.from(x), Float64Array.from(x)]; a[i] += h; b[i] -= h; return (f(a) - f(b)) / (2 * h) })
    return g.every(Number.isFinite) ? { value, g } : null
  }, quick ? 40 : 300, quick ? 1e-3 : 1e-6)
  return m && { x: m.x, f: m.value }
}
/** Curvatura numérica, para os erros-padrão. */
function curvature(f: (x: number[]) => number, x: number[]): Float64Array {
  const q = x.length
  const h = x.map((v) => 1e-4 * Math.max(1, Math.abs(v)))
  const at = (i: number, a: number, j: number, b: number) => { const v = [...x]; v[i] += a * h[i]; v[j] += b * h[j]; return f(v) }
  const H = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j <= i; j++) H[i * q + j] = H[j * q + i] = (at(i, 1, j, 1) - at(i, 1, j, -1) - at(i, -1, j, 1) + at(i, -1, j, -1)) / (4 * h[i] * h[j])
  return H
}
const between = (x: number[], y: number[], v: number): number => {
  const own = x.map((a, i) => [a, y[i]]).sort((a, b) => a[0] - b[0])
  if (v <= own[0][0]) return own[0][1]
  for (let i = 1; i < own.length; i++) if (v <= own[i][0]) return own[i - 1][1] + ((v - own[i - 1][0]) / (own[i][0] - own[i - 1][0])) * (own[i][1] - own[i - 1][1])
  return own.at(-1)![1]
}
export interface Rooted { stat: number; lags: number; p: number; /** O valor-p está no limite da tabela. */ edge?: 'low' | 'high' }
const DF = [[4.38, 4.15, 4.04, 3.99, 3.98, 3.96], [3.95, 3.8, 3.73, 3.69, 3.68, 3.66], [3.6, 3.5, 3.45, 3.43, 3.42, 3.41], [3.24, 3.18, 3.15, 3.13, 3.13, 3.12], [1.14, 1.19, 1.22, 1.23, 1.24, 1.25], [0.8, 0.87, 0.9, 0.92, 0.93, 0.94], [0.5, 0.58, 0.62, 0.64, 0.65, 0.66], [0.15, 0.24, 0.28, 0.31, 0.32, 0.33]]
/** Dickey-Fuller aumentado, com constante e tendência. Valor-p baixo: a série volta ao seu caminho. */
export function dickeyFuller(x: number[]): Rooted | null {
  const k = Math.trunc(Math.cbrt(x.length - 1)) + 1
  const y = x.slice(1).map((v, i) => v - x[i])
  const n = y.length
  const rows = Array.from({ length: n - k + 1 }, (_, i) => i + k - 1)
  const X = [ones(rows.length), Float64Array.from(rows, (i) => x[i]), Float64Array.from(rows, (i) => i + 1), ...Array.from({ length: k - 1 }, (_, l) => Float64Array.from(rows, (i) => y[i - l - 1]))]
  const m = rows.length > X.length + 1 ? leastSquares(X, Float64Array.from(rows, (i) => y[i])) : null
  if (!m) return null
  const stat = m.b[1] / Math.sqrt(m.V[X.length + 1])
  const limits = DF.map((c) => -between([25, 50, 100, 250, 500, 1e5], c, n))
  return { stat, lags: k - 1, p: between(limits, [0.01, 0.025, 0.05, 0.1, 0.9, 0.95, 0.975, 0.99], stat), ...(stat < limits[0] ? { edge: 'low' as const } : stat > limits[7] ? { edge: 'high' as const } : {}) }
}
/** KPSS: valor-p baixo indica que a série muda de nível. */
export function kpss(x: number[], l = Math.trunc((3 * Math.sqrt(x.length)) / 13)): Rooted {
  const n = x.length
  const m = mean(x)
  const e = x.map((v) => v - m)
  let s2 = e.reduce((s, v) => s + v * v, 0) / n
  for (let k = 1; k <= l; k++) { let s = 0; for (let i = k; i < n; i++) s += e[i] * e[i - k]; s2 += ((2 / n) * s * (1 - k / (l + 1))) }
  let [sum, eta] = [0, 0]
  for (const v of e) { sum += v; eta += sum * sum }
  const stat = eta / (n * n) / s2
  return { stat, lags: l, p: between([0.347, 0.463, 0.574, 0.739], [0.1, 0.05, 0.025, 0.01], stat), ...(stat > 0.739 ? { edge: 'low' as const } : stat < 0.347 ? { edge: 'high' as const } : {}) }
}
export const acfOf = (x: number[], most: number): number[] => { const m = mean(x); const v = x.reduce((s, a) => s + (a - m) ** 2, 0); return Array.from({ length: most }, (_, l) => { let s = 0; for (let i = l + 1; i < x.length; i++) s += (x[i] - m) * (x[i - l - 1] - m); return s / v }) }
/** Autocorrelação parcial, por Durbin-Levinson. */
export function partial(r: number[]): number[] {
  const out: number[] = []
  let phi: number[] = []
  let v = 1
  for (let k = 0; k < r.length; k++) {
    const a = (r[k] - phi.reduce((s, p, j) => s + p * r[k - 1 - j], 0)) / v
    phi = [...phi.map((p, j) => p - a * phi[k - 1 - j]), a]
    v *= 1 - a * a
    out.push(a)
  }
  return out
}
export const diff = (x: number[], lag = 1) => x.slice(lag).map((v, i) => v - x[i])
export const ljung = (e: number[], lag: number, used: number) => { const r = acfOf(e, lag); const stat = e.length * (e.length + 2) * r.reduce((s, a, i) => s + (a * a) / (e.length - i - 1), 0); const df = Math.max(1, lag - used); return { stat, df, p: chiSquareUpper(stat, df) } }

// ------------------------------------------------------------------ ARIMA
export interface Order { p: number; d: number; q: number; P: number; D: number; Q: number }
interface Arma { ll: number; s2: number; c: number | null; seC: number; e: number[]; f: number[]; ahead: number[] }
const times = (a: number[], b: number[]) => { const out = new Array<number>(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y })); return out }
/** φ e θ por extenso, com a parte da estação multiplicada. */
function expand(x: number[], o: Order, s: number): { ar: number[]; ma: number[] } {
  const far = (c: number[], sign: number) => { const v = new Array<number>(c.length * s + 1).fill(0); v[0] = 1; c.forEach((a, i) => { v[(i + 1) * s] = sign * a }); return v }
  const [a, b, c, d] = [x.slice(0, o.p), x.slice(o.p, o.p + o.q), x.slice(o.p + o.q, o.p + o.q + o.P), x.slice(o.p + o.q + o.P)]
  return { ar: times([1, ...a.map((v) => -v)], far(c, -1)).slice(1).map((v) => -v), ma: times([1, ...b], far(d, 1)).slice(1) }
}
/** Verossimilhança exata pelo filtro de Kalman; a média sai por mínimos quadrados generalizados, no mesmo passo. */
function exact(w: number[], ar: number[], ma: number[], constant: boolean, ahead = 0): Arma {
  const r = Math.max(ar.length, ma.length + 1)
  const n = w.length
  const phi = Float64Array.from({ length: r }, (_, i) => ar[i] ?? 0)
  const R = Float64Array.from({ length: r }, (_, i) => (i ? (ma[i - 1] ?? 0) : 1))
  // Covariância de partida: P = T P Tᵀ + R Rᵀ, dobrando o passo.
  let P: Float64Array = Float64Array.from({ length: r * r }, (_, k) => R[Math.floor(k / r)] * R[k % r])
  if (ar.length) {
    let A = new Float64Array(r * r)
    for (let i = 0; i < r; i++) { A[i * r] = phi[i]; if (i < r - 1) A[i * r + i + 1] = 1 }
    const mul = (a: Float64Array, b: Float64Array, flip = false) => { const o = new Float64Array(r * r); for (let i = 0; i < r; i++) for (let k = 0; k < r; k++) { const v = a[i * r + k]; if (v) for (let j = 0; j < r; j++) o[i * r + j] += v * (flip ? b[j * r + k] : b[k * r + j]) } return o }
    for (let it = 0; it < 60; it++) {
      const more = mul(mul(A, P), A, true)
      let top = 0
      for (let i = 0; i < r * r; i++) { P[i] += more[i]; top = Math.max(top, Math.abs(more[i])) }
      if (!(top < 1e12)) return { ll: -Infinity, s2: NaN, c: null, seC: NaN, e: [], f: [], ahead: [] }
      if (top < 1e-14 * P[0]) break
      A = mul(A, A)
    }
  } else {
    P = new Float64Array(r * r)
    for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) { let s = 0; for (let k = 0; k + Math.max(i, j) < r; k++) s += R[i + k] * R[j + k]; P[i * r + j] = s }
  }
  let [a, b] = [new Float64Array(r), new Float64Array(r)]
  const [v, u, F] = [new Float64Array(n), new Float64Array(n), new Float64Array(n)]
  const M = Float64Array.from(phi, (x, i) => x + (R[i + 1] ?? 0))
  const pass = (x: Float64Array, gain: number) => Float64Array.from(x, (_, i) => phi[i] * x[0] + (x[i + 1] ?? 0) + M[i] * gain)
  let still = false
  for (let t = 0; t < n; t++) {
    const f = still ? 1 : P[0]
    v[t] = w[t] - a[0]; u[t] = constant ? 1 - b[0] : 0; F[t] = f
    if (!still) for (let i = 0; i < r; i++) M[i] = phi[i] * P[0] + (i < r - 1 ? P[(i + 1) * r] : 0)
    a = pass(a, v[t] / f)
    if (constant) b = pass(b, u[t] / f)
    if (still) continue
    const next = new Float64Array(r * r)
    for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) next[i * r + j] = phi[i] * phi[j] * P[0] + (j < r - 1 ? phi[i] * P[j + 1] : 0) + (i < r - 1 ? phi[j] * P[(i + 1) * r] : 0) + (i < r - 1 && j < r - 1 ? P[(i + 1) * r + j + 1] : 0) + R[i] * R[j] - (M[i] * M[j]) / f
    P = next
    still = P.every((x, k) => Math.abs(x - R[Math.floor(k / r)] * R[k % r]) < 1e-10)
    if (still) for (let i = 0; i < r; i++) M[i] = phi[i] + (R[i + 1] ?? 0)
  }
  let [uv, uu, logF] = [0, 0, 0]
  for (let t = 0; t < n; t++) { uv += (u[t] * v[t]) / F[t]; uu += (u[t] * u[t]) / F[t]; logF += Math.log(F[t]) }
  const c = constant ? uv / uu : 0
  const e = Array.from(v, (x, t) => x - c * u[t])
  const s2 = e.reduce((s, x, t) => s + (x * x) / F[t], 0) / n
  const out: number[] = []
  M.fill(0)
  for (let h = 0; h < ahead; h++) { out.push(a[0] - c * b[0] + c); a = pass(a, 0); b = pass(b, 0) }
  return { ll: -0.5 * (n * (Math.log(2 * Math.PI * s2) + 1) + logF), s2, c: constant ? c : null, seC: constant ? Math.sqrt(s2 / uu) : NaN, e, f: Array.from(F), ahead: out }
}
/** Soma dos quadrados condicional: rápida, serve para escolher entre muitos modelos. */
function rough(w: number[], ar: number[], ma: number[], constant: boolean): number {
  const m = constant ? mean(w) : 0
  const e = new Float64Array(w.length)
  const from = ar.length
  let s = 0
  for (let t = from; t < w.length; t++) {
    let v = w[t] - m
    for (let i = 0; i < ar.length; i++) if (ar[i]) v -= ar[i] * (w[t - i - 1] - m)
    for (let i = 0; i < ma.length && i < t; i++) if (ma[i]) v -= ma[i] * e[t - i - 1]
    e[t] = v
    s += v * v
  }
  return ((w.length) * Math.log(s / (w.length - from))) / 2
}
/** Dos reais para coeficientes de uma parte estável: a parte autorregressiva não explode, e a de médias móveis é invertível. */
function steady(x: ArrayLike<number>, o: Order): number[] {
  let at = 0
  const part = (k: number, sign: number) => {
    let phi: number[] = []
    for (let i = 0; i < k; i++) { const a = Math.tanh(x[at++]); phi = [...phi.map((p, j) => p - a * phi[i - 1 - j]), a] }
    return phi.map((v) => sign * v)
  }
  return [part(o.p, 1), part(o.q, -1), part(o.P, 1), part(o.Q, -1)].flat()
}
const named = (o: Order): { id: 'ar' | 'ma' | 'sar' | 'sma'; lag: number }[] => [...Array.from({ length: o.p }, (_, i) => ({ id: 'ar' as const, lag: i + 1 })), ...Array.from({ length: o.q }, (_, i) => ({ id: 'ma' as const, lag: i + 1 })), ...Array.from({ length: o.P }, (_, i) => ({ id: 'sar' as const, lag: i + 1 })), ...Array.from({ length: o.Q }, (_, i) => ({ id: 'sma' as const, lag: i + 1 }))]
export interface Coef { id: 'ar' | 'ma' | 'sar' | 'sma' | 'mean' | 'drift'; lag: number; b: number; se: number | null; p: number | null }
export interface ArimaFit { order: Order; constant: boolean; /** Os parâmetros livres da busca. */ z: number[]; x: number[]; model: Arma; aicc: number; aic: number; k: number }
/** Ajusta um modelo por máxima verossimilhança. */
export function fitArima(w: number[], o: Order, s: number, constant: boolean, start?: number[], quick = false): ArimaFit | null {
  const size = o.p + o.q + o.P + o.Q
  const f = (z: ArrayLike<number>) => { const { ar, ma } = expand(steady(z, o), o, s); return exact(w, ar, ma, constant) }
  const go = size ? descend((z) => -f(z).ll, start ?? new Array<number>(size).fill(0.1), quick) : { x: new Float64Array(0), f: 0 }
  if (!go) return null
  const x = steady(go.x, o)
  const model = f(go.x)
  if (!Number.isFinite(model.ll)) return null
  const k = size + +constant + 1
  const n = w.length
  return { order: o, constant, x, z: [...go.x], model, k, aic: 2 * k - 2 * model.ll, aicc: n - k - 1 > 0 ? 2 * k - 2 * model.ll + (2 * k * (k + 1)) / (n - k - 1) : Infinity }
}
/** Erros-padrão pela curvatura, nos próprios coeficientes. */
export function arimaTerms(w: number[], m: ArimaFit, s: number): Coef[] {
  const q = m.x.length
  const V = q ? inverse(curvature((z) => { const { ar, ma } = expand(z, m.order, s); return -exact(w, ar, ma, m.constant).ll }, m.x), q) : null
  const line = (id: Coef['id'], lag: number, b: number, se: number): Coef => ({ id, lag, b, ...(se > 0 ? { se, p: 2 * normalCdf(-Math.abs(b / se)) } : { se: null, p: null }) })
  const d = m.order.d + m.order.D
  return [
    ...named(m.order).map((x, i) => line(x.id, x.lag, m.x[i], V ? Math.sqrt(V[i * (q + 1)]) : NaN)),
    ...(m.constant ? [line(d ? 'drift' : 'mean', 0, m.model.c! / (m.order.D ? s : 1), m.model.seC / (m.order.D ? s : 1))] : []),
  ]
}
/** Quanto da oscilação vem da época, de 0 a 1. */
function seasonal(x: number[], s: number): number {
  const half = Math.floor(s / 2)
  const trend = x.map((_, i) => { if (i < half || i > x.length - 1 - half) return NaN; let v = 0; for (let k = -half; k <= half; k++) v += x[i + k] * (s % 2 === 0 && Math.abs(k) === half ? 0.5 : 1); return v / s })
  const own = Array.from({ length: s }, () => [] as number[])
  trend.forEach((v, i) => { if (!Number.isNaN(v)) own[i % s].push(x[i] - v) })
  const means = own.map((v) => (v.length ? mean(v) : 0))
  const both = trend.flatMap((v, i) => (Number.isNaN(v) ? [] : [[x[i] - v, x[i] - v - means[i % s]]]))
  const spread = (v: number[]) => { const m = mean(v); return mean(v.map((a) => (a - m) ** 2)) }
  return Math.max(0, 1 - spread(both.map((v) => v[1])) / spread(both.map((v) => v[0])))
}
export function differences(y: number[], o: Pick<Order, 'd' | 'D'>, s: number): number[] { let w = y; for (let i = 0; i < o.D; i++) w = diff(w, s); for (let i = 0; i < o.d; i++) w = diff(w); return w }
/** Quantas vezes trocar os valores pelas mudanças, até a série parar de mudar de nível. */
export function needed(y: number[], s: number): { d: number; D: number } {
  const D = s > 1 && y.length >= 3 * s && seasonal(y, s) > 0.64 ? 1 : 0
  let [d, w] = [0, differences(y, { d: 0, D }, s)]
  while (d < 2 && w.length > 10 && w.some((v) => v !== w[0]) && kpss(w).p < 0.05) { w = diff(w); d++ }
  return { d, D }
}
/** Escolhe a ordem: uma conta rápida separa as melhores, e a exata decide. */
export function chooseArima(y: number[], s: number): { best: ArimaFit; others: ArimaFit[] } {
  const { d, D } = needed(y, s)
  const w = differences(y, { d, D }, s)
  const far = s > 1 && s <= 24 && w.length > 4 * s
  const most = w.length < 30 ? 2 : 3
  const list: { o: Order; c: boolean; x: number[]; v: number }[] = []
  for (let p = 0; p <= most; p++) for (let q = 0; q <= most; q++) for (let P = 0; P <= +far; P++) for (let Q = 0; Q <= +far; Q++) for (const c of d + D ? (d + D === 1 ? [false, true] : [false]) : [true]) {
    const o: Order = { p, d, q, P, D, Q }
    const k = p + q + P + Q
    if (k > 5) continue
    const f = (z: ArrayLike<number>) => { const { ar, ma } = expand(steady(z, o), o, s); return rough(w, ar, ma, c) }
    const go = k ? descend(f, new Array<number>(k).fill(0.1), true) : { x: new Float64Array(0), f: f([]) }
    if (go && Number.isFinite(go.f)) list.push({ o, c, x: [...go.x], v: 2 * go.f + 2 * (k + +c + 1) })
  }
  list.sort((a, b) => a.v - b.v)
  const fits: ArimaFit[] = []
  const seen = new Set<string>()
  const visit = (m: (typeof list)[number]) => {
    const key = JSON.stringify([m.o, m.c])
    if (seen.has(key)) return
    seen.add(key)
    const f = fitArima(w, m.o, s, m.c, m.x.map((v) => Math.max(-1, Math.min(1, v))), true)
    // Uma raiz na fronteira indica um modelo que se desfaz: fica de fora.
    if (f && Number.isFinite(f.aicc) && f.z.every((v) => Math.abs(Math.tanh(v)) < 0.99)) fits.push(f)
  }
  list.slice(0, 5).forEach(visit)
  // Em volta do melhor, um passo de cada vez, até nenhum vizinho ganhar.
  for (let round = 0; round < 6; round++) {
    fits.sort((a, b) => a.aicc - b.aicc)
    const top = fits[0]
    const near = list.filter(({ o, c }) => !top || (+(c !== top.constant) + Math.abs(o.p - top.order.p) + Math.abs(o.q - top.order.q) + +(o.P !== top.order.P || o.Q !== top.order.Q) === 1))
    near.slice(0, top ? 9 : 20).forEach(visit)
    if (top && Math.min(...fits.map((f) => f.aicc)) >= top.aicc) break
  }
  fits.sort((a, b) => a.aicc - b.aicc)
  if (!fits.length) throw new ModelError('unsettled', '')
  const best = fitArima(w, fits[0].order, s, fits[0].constant, fits[0].z) ?? fits[0]
  return { best, others: fits.slice(1, 4) }
}
export interface Arima {
  kind: 'arima'; name: string; n: number; period: number; values: number[]; log: boolean
  /** A ordem foi escolhida pelos dados. */
  auto: boolean
  order: Order; terms: Coef[]; ll: number; aic: number; aicc: number; sigma: number
  others: { order: Order; constant: boolean; aicc: number }[]
  before: { df: Rooted | null; kpss: Rooted }
  after: { df: Rooted | null; kpss: Rooted }
  acf: number[]; pacf: number[]
  error: { mae: number; mape?: number; naive: number }
  left: { stat: number; df: number; p: number }
  forecast: { value: number; low: number; high: number }[]
}
export function arima(name: string, raw: number[], s: number, ahead: number, o: { order?: Order; log: boolean }): Arima {
  if (o.log && raw.some((v) => v <= 0)) throw new ModelError('logSeries', name)
  const y = o.log ? raw.map(Math.log) : raw
  const auto = !o.order
  const season = s > 1 ? s : 1
  if (o.order && season === 1) o.order = { ...o.order, P: 0, D: 0, Q: 0 }
  const order0 = o.order
  const choice = order0 ? null : chooseArima(y, season)
  const given = () => { const w = differences(y, order0!, season); if (w.length < 8) throw new ModelError('tooFewRows', ''); const f = fitArima(w, order0!, season, order0!.d + order0!.D <= 1); if (!f) throw new ModelError('unsettled', ''); return f }
  const m = choice?.best ?? given()
  const w = differences(y, m.order, season)
  if (w.length < 8 || w.every((v) => v === w[0])) throw new ModelError('zeroVariance', name)
  const { ar, ma } = expand(m.x, m.order, season)
  const run = exact(w, ar, ma, m.constant, ahead)
  // Volta das mudanças aos valores.
  const back = [...Array.from({ length: m.order.d }, () => [1, -1]), ...Array.from({ length: m.order.D }, () => [1, ...new Array<number>(season - 1).fill(0), -1])].reduce((a, b) => times(a, b), [1])
  const path = [...y]
  for (const v of run.ahead) path.push(v - back.slice(1).reduce((sum, b, i) => sum + b * path[path.length - 1 - i], 0))
  const full = times([1, ...ar.map((v) => -v)], back).slice(1).map((v) => -v)
  const psi = [1]
  for (let j = 1; j < ahead; j++) psi.push((ma[j - 1] ?? 0) + full.reduce((sum, a, i) => sum + (j - 1 - i >= 0 ? a * psi[j - 1 - i] : 0), 0))
  let grow = 0
  const un = (v: number) => (o.log ? Math.exp(v) : v)
  const forecast = psi.map((p, h) => { grow += p * p; const e = Z * Math.sqrt(run.s2 * grow); const v = path[y.length + h]; return { value: un(v), low: un(v - e), high: un(v + e) } })
  const from = y.length - w.length
  const miss = run.e.map((e, i) => raw[from + i] - un(y[from + i] - e))
  const lag = Math.max(named(m.order).length + 2, Math.min(s > 1 ? 2 * s : 10, Math.floor(y.length / 5)))
  const [r, step] = [acfOf(w, Math.min(s > 1 ? 2 * s : 10, Math.floor(w.length / 3))), s > 1 ? s : 1]
  const stable = (x: number[]) => ({ df: dickeyFuller(x), kpss: kpss(x) })
  return {
    kind: 'arima', name, n: y.length, period: s > 1 ? s : 0, values: raw, log: o.log, auto, order: m.order, terms: arimaTerms(w, m, season), ll: m.model.ll, aic: m.aic, aicc: m.aicc, sigma: Math.sqrt(m.model.s2),
    others: (choice?.others ?? []).map((x) => ({ order: x.order, constant: x.constant, aicc: x.aicc })), before: stable(y), after: stable(w), acf: r, pacf: partial(r),
    error: { mae: mean(miss.map(Math.abs)), ...(raw.every((v) => v > 0) ? { mape: mean(miss.map((v, i) => Math.abs(v) / raw[from + i])) } : {}), naive: mean(raw.slice(step).map((v, i) => Math.abs(v - raw[i]))) },
    left: ljung(run.e.map((e, i) => e / Math.sqrt(run.f[i])), lag, named(m.order).length), forecast,
  }
}

// ------------------------------------------------------------------ volatilidade
export interface Garch {
  kind: 'garch'; name: string; n: number; /** Entrou a mudança em %, e não a coluna. */ change: boolean
  /** A variação lembra a anterior? (Engle) */
  effect: { stat: number; df: number; p: number }; left: { stat: number; df: number; p: number }
  terms: { id: 'mean' | 'omega' | 'alpha' | 'beta'; b: number; se: number | null; p: number | null }[]
  ll: number; memory: number; /** Desvio-padrão em que a volatilidade se acomoda. */ calm: number | null; half: number | null
  values: number[]; sigma: number[]; ahead: number[]
}
const arch = (e: number[], lag: number) => {
  const s = e.map((v) => v * v)
  const y = Float64Array.from(s.slice(lag))
  const X = [ones(y.length), ...Array.from({ length: lag }, (_, l) => Float64Array.from(y, (_, i) => s[i + lag - l - 1]))]
  const m = leastSquares(X, y)
  const my = mean(y)
  const stat = m ? y.length * (1 - m.rss / y.reduce((a, v) => a + (v - my) ** 2, 0)) : NaN
  return { stat, df: lag, p: chiSquareUpper(stat, lag) }
}
export function garch(name: string, raw: number[], ahead: number, change: boolean): Garch {
  if (change && raw.some((v) => v <= 0)) throw new ModelError('logSeries', name)
  const x = change ? raw.slice(1).map((v, i) => 100 * Math.log(v / raw[i])) : raw
  const n = x.length
  if (n < 100) throw new ModelError('fewMoments', '')
  const m = mean(x)
  const unit = Math.sqrt(mean(x.map((v) => (v - m) ** 2)))
  const path = (p: ArrayLike<number>) => {
    const e = x.map((v) => v - p[0])
    const h = new Float64Array(n)
    h[0] = mean(e.map((v) => v * v))
    for (let t = 1; t < n; t++) h[t] = p[1] + p[2] * e[t - 1] ** 2 + p[3] * h[t - 1]
    return { e, h }
  }
  const cost = (p: ArrayLike<number>) => { const { e, h } = path(p); let s = 0; for (let t = 0; t < n; t++) { if (!(h[t] > 0)) return Infinity; s += Math.log(2 * Math.PI * h[t]) + (e[t] * e[t]) / h[t] } return s / 2 }
  const open = (z: ArrayLike<number>) => { const all = 1 / (1 + Math.exp(-z[2])); const share = 1 / (1 + Math.exp(-z[3])); return [m + z[0] * unit, Math.exp(z[1]) * unit * unit, all * share, all * (1 - share)] }
  let best: { x: Float64Array; f: number } | null = null
  for (const [all, share] of [[0.95, 0.1], [0.7, 0.4], [0.99, 0.05]]) { const r = descend((z) => cost(open(z)), [0, Math.log(1 - all), Math.log(all / (1 - all)), Math.log(share / (1 - share))]); if (r && (!best || r.f < best.f)) best = r }
  if (!best) throw new ModelError('unsettled', '')
  const p = open(best.x)
  // A curvatura se mede com cada coeficiente no seu próprio tamanho.
  const size = [unit, Math.max(p[1], 1e-3 * unit * unit), 1, 1]
  const H = curvature((z) => cost(z.map((v, i) => v * size[i])), p.map((v, i) => v / size[i]))
  const V = inverse(H, 4)
  const { e, h } = path(p)
  const memory = p[2] + p[3]
  let next = p[1] + p[2] * e[n - 1] ** 2 + p[3] * h[n - 1]
  const out: number[] = []
  for (let k = 0; k < ahead; k++) { out.push(Math.sqrt(next)); next = p[1] + memory * next }
  const lag = 5
  return {
    kind: 'garch', name, n, change, effect: arch(x.map((v) => v - m), lag), left: arch(e.map((v, t) => v / Math.sqrt(h[t])), lag),
    terms: (['mean', 'omega', 'alpha', 'beta'] as const).map((id, i) => { const se = V && V[i * 5] > 0 ? Math.sqrt(V[i * 5]) * size[i] : null; return { id, b: p[i], se, p: se === null ? null : 2 * normalCdf(-Math.abs(p[i] / se)) } }),
    ll: -best.f, memory, calm: memory < 0.9999 ? Math.sqrt(p[1] / (1 - memory)) : null, half: memory < 0.9999 && memory > 0 ? Math.log(0.5) / Math.log(memory) : null, values: x, sigma: Array.from(h, Math.sqrt), ahead: out,
  }
}

// ------------------------------------------------------------------ séries que se influenciam
export interface Var {
  kind: 'var'; names: string[]; n: number; /** Entraram as mudanças de um momento ao outro. */ change: boolean; auto: boolean; lags: number
  levels: { name: string; kpss: Rooted }[]
  choice: { lags: number; aic: number }[]
  causes: { from: string; to: string; F: number; df1: number; df2: number; p: number }[]
  equations: { name: string; r2: number; terms: { name: string; lag: number; b: number; se: number; p: number }[] }[]
  left: { name: string; stat: number; df: number; p: number }[]
  /** Resposta de cada série a um choque de um desvio-padrão em outra, com a faixa das reamostras. */
  waves: { from: string; to: string; values: { v: number; low: number; high: number }[] }[]
  forecast: { name: string; values: { value: number; low: number; high: number }[] }[]
  stable: boolean
}
export function solveVar(Y: number[][], p: number, skip = p) {
  const [k, n] = [Y.length, Y[0].length]
  const at = Array.from({ length: n - skip }, (_, i) => i + skip)
  const X = [ones(at.length), ...Array.from({ length: p }, (_, l) => Y.map((y) => Float64Array.from(at, (t) => y[t - l - 1]))).flat()]
  const own = Y.map((y) => leastSquares(X, Float64Array.from(at, (t) => y[t])))
  if (own.some((m) => !m)) throw new ModelError('singular', '')
  const m = own.map((v) => v!)
  const df = at.length - X.length
  const S = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => m[i].e.reduce((s, v, t) => s + v * m[j].e[t], 0)))
  return { X, m, df, S, T: at.length, at }
}
export const chol = (S: number[][]): number[][] => { const k = S.length; const L = S.map(() => new Array<number>(k).fill(0)); for (let i = 0; i < k; i++) for (let j = 0; j <= i; j++) { let s = S[i][j]; for (let q = 0; q < j; q++) s -= L[i][q] * L[j][q]; L[i][j] = i === j ? Math.sqrt(Math.max(s, 0)) : L[j][j] ? s / L[j][j] : 0 } return L }
/** Matrizes de médias móveis: o que um choque de hoje deixa em cada momento seguinte. */
export function echoes(B: number[][], k: number, p: number, h: number): number[][][] {
  const out: number[][][] = [Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => +(i === j)))]
  for (let t = 1; t <= h; t++) out.push(Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => { let s = 0; for (let l = 1; l <= Math.min(p, t); l++) for (let q = 0; q < k; q++) s += B[i][1 + (l - 1) * k + q] * out[t - l][q][j]; return s })))
  return out
}
export function vector(names: string[], raw: number[][], ahead: number, o: { change: 'auto' | 'yes' | 'no'; lags: number; seed: number }): Var {
  const k = raw.length
  const levels = names.map((name, i) => ({ name, kpss: kpss(raw[i]) }))
  const change = o.change === 'yes' || (o.change === 'auto' && levels.some((x) => x.kpss.p < 0.05))
  const Y = change ? raw.map((y) => diff(y)) : raw
  const n = Y[0].length
  const most = Math.min(8, Math.floor((n - 5) / (2 * k)) - 1)
  if (most < 1) throw new ModelError('tooFewRows', '')
  const det = (S: number[][]) => chol(S).reduce((s, r, i) => s * r[i] ** 2, 1)
  const choice = Array.from({ length: most }, (_, i) => i + 1).flatMap((p) => { try { const v = solveVar(Y, p, most); return [{ lags: p, aic: Math.log(det(v.S.map((r) => r.map((x) => x / v.T)))) + (2 * k * (1 + k * p)) / v.T }] } catch { return [] } })
  const auto = !(o.lags >= 1 && o.lags <= most)
  const lags = auto ? [...choice].sort((a, b) => a.aic - b.aic)[0]?.lags : o.lags
  if (!lags) throw new ModelError('singular', '')
  const f = solveVar(Y, lags)
  const B = f.m.map((m) => [...m.b])
  const sigma = f.S.map((r) => r.map((x) => x / f.df))
  const q = f.X.length
  const causes = names.flatMap((to, i) => names.flatMap((from, j) => {
    if (i === j) return []
    const less = leastSquares(f.X.filter((_, c) => !c || (c - 1) % k !== j), Float64Array.from(f.at, (t) => Y[i][t]))!
    const F = (less.rss - f.m[i].rss) / lags / (f.m[i].rss / f.df)
    return [{ from, to, F, df1: lags, df2: f.df, p: fUpperTail(F, lags, f.df) }]
  }))
  const far = Math.max(8, Math.min(12, ahead))
  const wave = (B: number[][], S: number[][]) => { const E = echoes(B, k, lags, far); const L = chol(S); return E.map((m) => m.map((r) => L[0].map((_, j) => r.reduce((s, v, c) => s + v * L[c][j], 0)))) }
  const own = wave(B, sigma)
  // A faixa vem de séries refeitas com os resíduos sorteados.
  const rng = new RRandom(o.seed)
  const again: number[][][][] = []
  const noise = f.m.map((m) => { const c = mean(m.e); return Array.from(m.e, (v) => v - c) })
  for (let b = 0; b < 300; b++) {
    const y = Y.map((v) => v.slice(0, lags))
    for (let t = lags; t < n; t++) { const pick = rng.index(f.T); const row = names.map((_, i) => { let s = B[i][0]; for (let l = 1; l <= lags; l++) for (let c = 0; c < k; c++) s += B[i][1 + (l - 1) * k + c] * y[c][t - l]; return s + noise[i][pick] }); row.forEach((v, i) => y[i].push(v)) }
    try { const g = solveVar(y, lags); again.push(wave(g.m.map((m) => [...m.b]), g.S.map((r) => r.map((x) => x / g.df)))) } catch { /* reamostra sem solução */ }
  }
  const edge = (v: number[], p: number) => { const s = v.sort((a, b) => a - b); const at = (s.length - 1) * p; return s[Math.floor(at)] + (at % 1) * ((s[Math.ceil(at)] ?? 0) - s[Math.floor(at)]) }
  const path = Y.map((v) => [...v])
  const E = echoes(B, k, lags, ahead)
  const grow = names.map(() => 0)
  const forecast = names.map((name) => ({ name, values: [] as Var['forecast'][number]['values'] }))
  for (let h = 0; h < ahead; h++) {
    const row = names.map((_, i) => { let s = B[i][0]; for (let l = 1; l <= lags; l++) for (let c = 0; c < k; c++) s += B[i][1 + (l - 1) * k + c] * path[c][n + h - l]; return s })
    row.forEach((v, i) => {
      path[i].push(v)
      // Nas mudanças, o valor é a soma delas, e a incerteza soma os ecos.
      if (!change) grow[i] += sum2(E[h][i], sigma)
      else { const acc = names.map((_, c) => { let s = 0; for (let u = 0; u <= h; u++) s += E[u][i][c]; return s }); grow[i] += sum2(acc, sigma) }
      const value = change ? (forecast[i].values.at(-1)?.value ?? raw[i].at(-1)!) + v : v
      const e = Z * Math.sqrt(grow[i])
      forecast[i].values.push({ value, low: value - e, high: value + e })
    })
  }
  const big = echoes(B, k, lags, 200).at(-1)!
  return {
    kind: 'var', names, n, change, auto, lags, levels, choice, causes,
    equations: names.map((name, i) => { const y = Float64Array.from(f.at, (t) => Y[i][t]); const my = mean(y); return { name, r2: 1 - f.m[i].rss / y.reduce((s, v) => s + (v - my) ** 2, 0), terms: f.X.map((_, c) => { const se = Math.sqrt(f.m[i].V[c * (q + 1)]); const b = f.m[i].b[c]; return { name: c ? names[(c - 1) % k] : '', lag: c ? Math.floor((c - 1) / k) + 1 : 0, b, se, p: fUpperTail((b / se) ** 2, 1, f.df) } }) } }),
    left: names.map((name, i) => ({ name, ...ljung(Array.from(f.m[i].e), Math.max(lags + 2, Math.min(10, Math.floor(f.T / 5))), lags) })),
    waves: names.flatMap((to, i) => names.map((from, j) => ({ from, to, values: own.map((m, h) => ({ v: m[i][j], low: edge(again.map((a) => a[h][i][j]), 0.025), high: edge(again.map((a) => a[h][i][j]), 0.975) })) }))),
    forecast, stable: big.every((r) => r.every((v) => Math.abs(v) < 0.5)),
  }
}
export const sum2 = (a: number[], S: number[][]) => a.reduce((s, x, i) => s + a.reduce((z, y, j) => z + x * y * S[i][j], 0), 0)
