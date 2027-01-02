import { ModelError } from '../core/model.ts'
import { applied, climb, even, line, logCdf, mean, mills, spread, type Name, type Line, lines, ones } from './likelihood.ts'
import { dot } from './fit.ts'

/** Formas conhecidas para a curva do tempo. As quatro primeiras esticam ou encolhem o tempo; a de Gompertz mexe no risco. */
export const shapes = ['exponential', 'weibull', 'lognormal', 'loglogistic', 'gompertz'] as const
export type Shape = (typeof shapes)[number]
export interface Duration {
  shape: Shape
  /** Foi escolhida pelos dados. */
  auto: boolean
  models: { shape: Shape; aic: number; logLik: number }[]
  /** Os coeficientes, na escala do logaritmo do tempo (ou do risco, na de Gompertz). */
  constant: Line; terms: Line[]
  /** σ das formas que esticam o tempo, ou γ na de Gompertz. */
  extra: number | null
  /** Parte que segue sem o acontecimento, na amostra inteira. */
  curve: [number, number][]
  /** A curva de Kaplan-Meier, para comparar. */
  seen: [number, number][]
  ahead: { time: number; s: number; beyond: boolean }[]
  last: number
}
interface Fit { b: Float64Array; V: Float64Array; value: number; extra: number | null }
const soft = (z: number) => (z > 30 ? z : Math.log1p(Math.exp(z)))
/** log f e log S da forma padronizada, com as derivadas. */
const form: Record<'weibull' | 'lognormal' | 'loglogistic', (z: number, event: number) => [number, number]> = {
  weibull: (z, e) => { const x = Math.exp(z); return [e ? z - x : -x, e ? 1 - x : -x] },
  lognormal: (z, e) => (e ? [-z * z / 2 - 0.9189385332046727, -z] : [logCdf(-z), -mills(-z)]),
  loglogistic: (z, e) => { const p = 1 / (1 + Math.exp(-z)); return e ? [z - 2 * soft(z), 1 - 2 * p] : [-soft(z), -p] },
}
/** (e^{γt} − 1)/γ e a derivada em γ, sem perder casas perto de zero. */
const grown = (g: number, t: number): [number, number] => {
  const x = g * t
  if (Math.abs(x) < 1e-4) return [t * (1 + x / 2 + x * x / 6), t * t * (0.5 + x / 3 + x * x / 8)]
  const e = Math.expm1(x)
  return [e / g, (t * (e + 1)) / g - e / (g * g)]
}
export function fitShape(shape: Shape, X: Float64Array[], t: Float64Array, d: number[]): Fit {
  const { Z, A, q } = even(X)
  const own = shape === 'exponential' ? 0 : 1
  const size = q + own
  const b0 = new Float64Array(size)
  const events = d.reduce((a, b) => a + b, 0)
  let r
  if (shape === 'gompertz') {
    // O tempo entra em unidades da média, para γ ter um tamanho razoável.
    const unit = mean(t)
    const u = t.map((v) => v / unit)
    b0[0] = Math.log(events / u.reduce((a, b) => a + b, 0))
    r = climb(b0, (b) => {
      const eta = line(Z, b.subarray(0, q))
      const e = new Float64Array(t.length)
      let [value, g1] = [0, 0]
      for (let i = 0; i < t.length; i++) {
        const [G, dG] = grown(b[q], u[i])
        const h = Math.exp(eta[i])
        value += d[i] * (eta[i] + b[q] * u[i] - Math.log(unit)) - h * G
        e[i] = d[i] - h * G
        g1 += d[i] * u[i] - h * dG
      }
      return { value, g: Float64Array.from({ length: size }, (_, j) => (j < q ? dot(Z[j], e) : g1)) }
    })
    r = { ...r, b: r.b.map((v, j) => (j === q ? v / unit : j ? v : v - Math.log(unit))), V: r.V.map((v, k) => v / ((Math.floor(k / size) === q ? unit : 1) * (k % size === q ? unit : 1))) }
  } else {
    const f = form[shape === 'exponential' ? 'weibull' : shape]
    const y = t.map(Math.log)
    b0[0] = mean(y) + 0.5
    r = climb(b0, (b) => {
      const s = own ? Math.exp(b[q]) : 1
      const eta = line(Z, b.subarray(0, q))
      const e = new Float64Array(t.length)
      let [value, g1] = [0, 0]
      for (let i = 0; i < t.length; i++) {
        const z = (y[i] - eta[i]) / s
        const [l, dz] = f(z, d[i])
        value += l - d[i] * (Math.log(s) + y[i])
        e[i] = -dz / s
        g1 -= z * dz + d[i]
      }
      return { value, g: Float64Array.from({ length: size }, (_, j) => (j < q ? dot(Z[j], e) : g1)) }
    })
  }
  const T = new Float64Array(size * size)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) T[i * size + j] = A[i * q + j]
  if (own) T[size * size - 1] = 1
  return { b: applied(T, r.b), V: spread(T, r.V, size), value: r.value, extra: own ? (shape === 'gompertz' ? r.b[q] : Math.exp(r.b[q])) : null }
}
const upper: Record<Exclude<Shape, 'gompertz' | 'exponential'>, (z: number) => number> = { weibull: (z) => Math.exp(-Math.exp(z)), lognormal: (z) => Math.exp(logCdf(-z)), loglogistic: (z) => 1 / (1 + Math.exp(z)) }
/** Parte que segue sem o acontecimento no tempo `t`. */
const staying = (shape: Shape, eta: number, extra: number | null, t: number) =>
  t <= 0 ? 1 : shape === 'gompertz' ? Math.exp(-Math.exp(eta) * grown(extra!, t)[0]) : upper[shape === 'exponential' ? 'weibull' : shape]((Math.log(t) - eta) / (extra ?? 1))

export function durations(asked: string, columns: { name: string; level?: string; reference?: string; x: number[] }[], time: number[], d: number[], name: string): Duration {
  if (time.some((v) => !(v > 0))) throw new ModelError('positiveTime', name)
  const t = Float64Array.from(time)
  const X = [ones(t.length), ...columns.map((c) => Float64Array.from(c.x))]
  const names: Name[] = [{}, ...columns.map((c) => ({ variable: c.name, ...(c.level ? { level: c.level, reference: c.reference } : {}) }))]
  const tries = shapes.flatMap((shape) => { try { return [{ shape, f: fitShape(shape, X, t, d) }] } catch { return [] } })
  const aic = (x: (typeof tries)[number]) => 2 * x.f.b.length - 2 * x.f.value
  const auto = !(shapes as readonly string[]).includes(asked)
  const best = auto ? [...tries].sort((a, b) => aic(a) - aic(b))[0] : tries.find((x) => x.shape === asked)
  if (!best) throw new ModelError('unsettled', '')
  const { shape, f } = best
  const all = lines(names, f.b, f.V, Infinity)
  const eta = line(X, f.b.subarray(0, X.length))
  const last = Math.max(...time)
  const at = (v: number) => mean(eta.map((e) => staying(shape, e, f.extra, v)))
  let s = 1
  const seen: [number, number][] = [[0, 1]]
  for (const v of [...new Set(time)].sort((a, b) => a - b)) {
    const before = s
    s *= 1 - time.filter((x, i) => x === v && d[i]).length / time.filter((x) => x >= v).length
    seen.push([v, before], [v, s])
  }
  return {
    shape, auto, seen, models: tries.map((x) => ({ shape: x.shape, aic: aic(x), logLik: x.f.value })), constant: all[0], terms: all.slice(1), extra: f.extra, last,
    curve: Array.from({ length: 61 }, (_, i): [number, number] => [(last * i) / 60, at((last * i) / 60)]),
    ahead: [0.5, 1, 1.5, 2].map((k) => ({ time: last * k, s: at(last * k), beyond: k > 1 })),
  }
}
