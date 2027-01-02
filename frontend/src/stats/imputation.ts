import type { EngineData } from '../contract/engine.ts'
import { fUpperTail, normalQuantile } from '../core/distributions.ts'
import { inverse } from '../core/linalg.ts'
import type { RRandom } from '../core/rng.ts'
import { fit, independent, inference, leastSquares } from './fit.ts'
import type { Variable } from './types.ts'

/**
 * Imputação múltipla por equações encadeadas, como no pacote mice do R: cada coluna é
 * prevista pelas outras, várias vezes, com a incerteza da previsão. Números recebem o valor
 * de alguém parecido (predictive mean matching); categorias, uma categoria sorteada pela chance.
 */
export const COPIES = 20
export const TURNS = 10
const DONORS = 5

export const normal = (r: RRandom) => normalQuantile(Math.min(1 - 1e-12, Math.max(1e-12, r.uniform())))
/** Triangular inferior de V; nulo quando a matriz não tem raiz. */
function root(V: Float64Array, q: number): Float64Array | null {
  const L = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j <= i; j++) {
    let s = V[i * q + j]
    for (let k = 0; k < j; k++) s -= L[i * q + k] * L[j * q + k]
    if (i === j) { if (!(s > 0)) return null; L[i * q + i] = Math.sqrt(s) } else L[i * q + j] = s / L[j * q + j]
  }
  return L
}
/** Um sorteio de coeficientes em volta da estimativa. */
export const around = (b: Float64Array, V: Float64Array, r: RRandom, scale = 1): Float64Array => {
  const L = root(V, b.length)
  if (!L) return b
  const z = Array.from(b, () => normal(r))
  return b.map((v, i) => { let s = v; for (let k = 0; k <= i; k++) s += scale * L[i * b.length + k] * z[k]; return s })
}
const line = (X: Float64Array[], b: Float64Array, r: number, from = 0) => { let s = 0; for (let i = 0; i < X.length; i++) s += X[i][r] * b[from + i]; return s }

/** Preenche uma vez todas as colunas. */
export function impute(data: EngineData, variables: Variable[], rng: RRandom): number[][] | null {
  const n = data[0].length
  const blank = data.map((c) => c.flatMap((v, r) => (v === null ? [r] : [])))
  const seen = data.map((c) => c.flatMap((v, r) => (v === null ? [] : [r])))
  if (seen.some((s) => s.length < 3)) return null
  const now = data.map((c, j) => Float64Array.from(c, (v) => v ?? c[seen[j][rng.index(seen[j].length)]]!))
  const kinds = data.map((c, j) => (variables[j].levels ? [...new Set(seen[j].map((r) => c[r]!))].sort((a, b) => a - b) : null))
  const columns = (j: number) => (kinds[j] ? kinds[j].slice(1).map((k) => now[j].map((v) => (v === k ? 1 : 0))) : [now[j]])
  const turns = blank.filter((b) => b.length).length > 1 ? TURNS : 1
  for (let turn = 0; turn < turns; turn++) for (let j = 0; j < data.length; j++) {
    if (!blank[j].length) continue
    const all = [new Float64Array(n).fill(1), ...data.flatMap((_, i) => (i === j ? [] : columns(i)))]
    const cut = (x: Float64Array) => Float64Array.from(seen[j], (r) => x[r])
    let X = all.map(cut)
    const kept = independent(X)
    X = kept.map((i) => X[i])
    const whole = kept.map((i) => all[i])
    const own = cut(now[j])
    const levels = kinds[j]
    if (levels && levels.length > 1) {
      const y = own.map((v) => levels.indexOf(v))
      const f = fit(levels.length === 2 ? 'logistic' : 'multinomial', X, y, levels.length)
      if (f && Math.max(...f.b.map(Math.abs)) < 50) {
        const b = around(f.b, f.V, rng)
        for (const r of blank[j]) {
          const e = [0, ...levels.slice(1).map((_, c) => line(whole, b, r, c * X.length))]
          const top = Math.max(...e)
          const p = e.map((v) => Math.exp(v - top))
          let u = rng.uniform() * p.reduce((a, v) => a + v, 0)
          let c = 0
          while (c < p.length - 1 && (u -= p[c]) > 0) c++
          now[j][r] = levels[c]
        }
        continue
      }
    }
    // Uma equação para cada número; em categorias separadas por completo, uma para cada resposta.
    const targets = levels && levels.length > 2 ? levels.slice(1).map((k) => own.map((v) => (v === k ? 1 : 0))) : [own]
    const plans = targets.map((y) => {
      const f = leastSquares(X, y)
      if (!f) return null
      const df = y.length - X.length
      let chi = 0
      for (let i = 0; i < df; i++) chi += normal(rng) ** 2
      return { fixed: f.b, drawn: around(f.b, f.XX, rng, Math.sqrt(f.rss / chi)) }
    })
    if (plans.some((p) => !p)) return null
    const near = seen[j].map((r) => plans.map((p) => line(whole, p!.fixed, r)))
    if (plans.length === 1) {
      const order = near.map((v, i) => [v[0], rng.uniform(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const next = blank[j].map((r) => {
        const x = line(whole, plans[0]!.drawn, r)
        let [lo, hi] = [0, order.length]
        while (lo < hi) { const m = (lo + hi) >> 1; if (order[m][0] < x) lo = m + 1; else hi = m }
        let [a, b] = [lo - 1, lo]
        const donors: number[] = []
        while (donors.length < DONORS && (a >= 0 || b < order.length)) donors.push(b >= order.length || (a >= 0 && x - order[a][0] <= order[b][0] - x) ? order[a--][2] : order[b++][2])
        return own[donors[rng.index(donors.length)]]
      })
      blank[j].forEach((r, i) => { now[j][r] = next[i] })
    } else {
      const next = blank[j].map((r) => {
        const x = plans.map((p) => line(whole, p!.drawn, r))
        const donors = near.map((v, i) => ({ i, d: v.reduce((s, a, k) => s + (a - x[k]) ** 2, 0) })).sort((p, q) => p.d - q.d).slice(0, DONORS)
        return own[donors[rng.index(donors.length)].i]
      })
      blank[j].forEach((r, i) => { now[j][r] = next[i] })
    }
  }
  return now.map((c) => [...c])
}

export interface Pooled { b: number; se: number; stat: number; p: number; low: number; high: number; df: number; /** Parte da informação que se perdeu com as respostas em branco. */ lost: number }
/** Regras de Rubin, com os graus de liberdade de Barnard e Rubin. */
export function pool(b: number[], v: number[], complete = Infinity): Pooled {
  const m = b.length
  const mean = b.reduce((s, x) => s + x, 0) / m
  const inside = v.reduce((s, x) => s + x, 0) / m
  const between = b.reduce((s, x) => s + (x - mean) ** 2, 0) / (m - 1)
  const extra = (1 + 1 / m) * between
  const total = inside + extra
  const lambda = extra / total
  const old = lambda > 1e-10 ? (m - 1) / lambda ** 2 : Infinity
  const seen = Number.isFinite(complete) ? ((complete + 1) / (complete + 3)) * complete * (1 - lambda) : Infinity
  const df = !Number.isFinite(old) ? seen : !Number.isFinite(seen) ? old : (old * seen) / (old + seen)
  const riv = extra / inside
  return { b: mean, ...inference(mean, Math.sqrt(total), df), df, lost: Number.isFinite(df) ? (riv + 2 / (df + 3)) / (riv + 1) : lambda }
}
/** Todos os coeficientes pedidos são zero? Teste D1, de Li, Raghunathan e Rubin; com `complete`, os graus de liberdade de Reiter (2007). */
export function joint(b: number[][], V: ArrayLike<number>[], complete = Infinity): { stat: number; df1: number; df2: number; p: number } | null {
  const [m, k] = [b.length, b[0].length]
  const mean = b[0].map((_, i) => b.reduce((s, x) => s + x[i], 0) / m)
  const U = Float64Array.from({ length: k * k }, (_, i) => V.reduce((s, x) => s + x[i], 0) / m)
  const W = inverse(U, k)
  if (!W) return null
  let spread = 0
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) spread += (W[i * k + j] * b.reduce((s, x) => s + (x[i] - mean[i]) * (x[j] - mean[j]), 0)) / (m - 1)
  const r = ((1 + 1 / m) * spread) / k
  const stat = mean.reduce((s, x, i) => s + mean.reduce((z, y, j) => z + x * W[i * k + j] * y, 0), 0) / (k * (1 + r))
  const a = k * (m - 1)
  const df2 = Number.isFinite(complete) && a > 4 ? reiter(r, a, complete) : r < 1e-10 ? 1e6 : a > 4 ? 4 + (a - 4) * (1 + (1 - 2 / a) / r) ** 2 : (a * (1 + 1 / k) * (1 + 1 / r) ** 2) / 2
  return { stat, df1: k, df2, p: fUpperTail(stat, k, df2) }
}
function reiter(r: number, t: number, complete: number): number {
  const a = (r * t) / (t - 2)
  const own = ((complete + 1) / (complete + 3)) * complete
  const [c0, c1, c2] = [1 / (t - 4), own - 2 * (1 + a), own - 4 * (1 + a)]
  // Amostra pequena e muita perda: a aproximação deixa de existir, e vale a mais cautelosa.
  if (!(c2 > 0)) return Math.max(1, own / (1 + a))
  const z = 1 / c2 + c0 * ((a * a * c1) / ((1 + a) ** 2 * c2)) + c0 * ((8 * a * a * c1) / ((1 + a) * c2 * c2) + (4 * a * a) / ((1 + a) * c2)) + c0 * ((4 * a * a) / (c2 * c1) + (16 * a * a * c1) / c2 ** 3) + c0 * ((8 * a * a) / (c2 * c2))
  return 4 + 1 / z
}
/** Junta qui-quadrados de cada cópia: regra D2, de Li, Meng, Raghunathan e Rubin. */
export function merged(chi: number[], k: number): { stat: number; df1: number; df2: number; p: number } {
  const m = chi.length
  const roots = chi.map(Math.sqrt)
  const mean = roots.reduce((s, x) => s + x, 0) / m
  const r = (1 + 1 / m) * (roots.reduce((s, x) => s + (x - mean) ** 2, 0) / (m - 1))
  const stat = Math.max(0, (chi.reduce((s, x) => s + x, 0) / m / k - ((m + 1) / (m - 1)) * r) / (1 + r))
  const df2 = r < 1e-10 ? 1e6 : k ** (-3 / m) * (m - 1) * (1 + 1 / r) ** 2
  return { stat, df1: k, df2, p: fUpperTail(stat, k, df2) }
}
