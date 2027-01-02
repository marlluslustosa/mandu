import { normalCdf } from '../core/distributions.ts'
import { inverse } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { fit, leastSquares } from './fit.ts'
import { ones } from './likelihood.ts'

const Z = 1.959963984540054
export interface Lift { b: number; se: number; p: number; low: number; high: number }
export interface Weighted {
  effect: Lift
  /** Médias esperadas se todos participassem e se ninguém participasse. */
  means: [treated: number, control: number]
  score: Float64Array
  weights: Float64Array
}
const lift = (b: number, se: number): Lift => ({ b, se, p: 2 * normalCdf(-Math.abs(b) / se), low: b - Z * se, high: b + Z * se })
/**
 * Efeito médio em todos, pelo peso do inverso da chance (`ipw`) ou também com um modelo do
 * resultado (`both`). O erro-padrão vem das equações empilhadas, que contam com a incerteza dos pesos.
 */
export function weighted(how: 'ipw' | 'both', X: Float64Array[], d: Float64Array, y: Float64Array): Weighted {
  const n = y.length
  const full = [ones(n), ...X]
  const q = full.length
  const s = fit('logistic', full, d)
  if (!s) throw new ModelError('separation', '')
  const score = Float64Array.from(d, (_, r) => 1 / (1 + Math.exp(-full.reduce((a, x, i) => a + x[r] * s.b[i], 0))))
  const w = score.map((p, r) => (d[r] ? 1 / p : 1 / (1 - p)))
  // Influência de cada caso sobre os coeficientes da chance.
  const pull = (A: Float64Array, e: (r: number) => number) => (r: number) => full.map((_, i) => { let v = 0; for (let j = 0; j < q; j++) v += A[i * q + j] * full[j][r]; return v * e(r) })
  const gamma = pull(s.V, (r) => d[r] - score[r])
  const sides = [1, 0].map((who) => {
    const use = d.map((v) => (v === who ? 1 : 0))
    /** Derivada do peso em relação à previsão da chance. */
    const slope = (r: number) => (use[r] ? (who ? -(1 - score[r]) / score[r] : score[r] / (1 - score[r])) : 0)
    if (how === 'ipw') {
      const W = w.reduce((a, v, r) => a + v * use[r], 0)
      const m = w.reduce((a, v, r) => a + v * use[r] * y[r], 0) / W
      const D = full.map((x) => { let a = 0; for (let r = 0; r < n; r++) a += slope(r) * x[r] * (y[r] - m); return a / W })
      return { m, IF: Float64Array.from(y, (v, r) => (w[r] * use[r] * (v - m)) / W + gamma(r).reduce((a, g, i) => a + g * D[i], 0)) }
    }
    const at = Array.from(use, (_, r) => r).filter((r) => use[r])
    const f = leastSquares(full.map((x) => Float64Array.from(at, (r) => x[r])), Float64Array.from(at, (r) => y[r]))
    if (!f) throw new ModelError('singular', '')
    const mu = Float64Array.from(y, (_, r) => full.reduce((a, x, i) => a + x[r] * f.b[i], 0))
    const XX = inverse(Float64Array.from({ length: q * q }, (_, k) => { let a = 0; for (const r of at) a += full[Math.floor(k / q)][r] * full[k % q][r]; return a }), q)
    if (!XX) throw new ModelError('singular', '')
    const beta = pull(XX, (r) => use[r] * (y[r] - mu[r]))
    const psi = y.map((v, r) => mu[r] + w[r] * use[r] * (v - mu[r]))
    const m = psi.reduce((a, v) => a + v, 0) / n
    const [Dg, Db] = [full.map((x) => { let a = 0; for (let r = 0; r < n; r++) a += slope(r) * x[r] * (y[r] - mu[r]); return a / n }), full.map((x) => { let a = 0; for (let r = 0; r < n; r++) a += x[r] * (1 - w[r] * use[r]); return a / n })]
    return { m, IF: Float64Array.from(psi, (v, r) => { const [g, b] = [gamma(r), beta(r)]; let a = (v - m) / n; for (let i = 0; i < q; i++) a += g[i] * Dg[i] + b[i] * Db[i]; return a }) }
  })
  const IF = sides[0].IF.map((v, r) => v - sides[1].IF[r])
  return { effect: lift(sides[0].m - sides[1].m, Math.sqrt(IF.reduce((a, v) => a + v * v, 0))), means: [sides[0].m, sides[1].m], score, weights: w }
}
