import { chiSquareUpper, fUpperTail, normalCdf } from '../core/distributions.ts'
import { inverse, solve } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import type { EngineData } from '../contract/engine.ts'
import { dot, inference } from './fit.ts'
import type { Asked } from './types.ts'

export interface Line { variable?: string; level?: string; reference?: string; b: number; se: number; stat: number; p: number; low: number; high: number }
export interface Test { stat: number; df1: number; df2?: number; p: number }
export type Name = Pick<Line, 'variable' | 'level' | 'reference'>
export interface Block { X: Float64Array[]; names: Name[] }
export const ones = (n: number) => new Float64Array(n).fill(1)
export const mean = (x: ArrayLike<number>) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i]; return s / x.length }
export const PHI = Math.sqrt(2 * Math.PI)
export const density = (z: number) => Math.exp(-z * z / 2) / PHI
/** Logaritmo da normal acumulada, também longe na cauda. */
export const logCdf = (z: number): number => {
  if (z > -8) return Math.log(normalCdf(z))
  const q = 1 / (z * z)
  return -z * z / 2 - Math.log(-z * PHI) + Math.log(1 - q * (1 - 3 * q * (1 - 5 * q * (1 - 7 * q))))
}
export const mills = (z: number) => Math.exp(-z * z / 2 - Math.log(PHI) - logCdf(z))

/** Colunas de um papel, com as categorias abertas; a constante não entra. */
export function block(data: EngineData, o: Asked, roles: string[], rows: number[]): Block {
  const out: Block = { X: [], names: [] }
  o.variables.forEach((v, i) => {
    if (!roles.includes(v.role)) return
    const x = Float64Array.from(rows, (r) => data[i][r]!)
    const seen = [...new Set(x)].sort((a, b) => a - b)
    if (seen.length < 2) throw new ModelError('zeroVariance', v.name)
    if (!v.levels) { out.X.push(x); out.names.push({ variable: v.name }); return }
    for (const c of seen.slice(1)) { out.X.push(x.map((k) => (k === c ? 1 : 0))); out.names.push({ variable: v.name, level: v.levels[c], reference: v.levels[seen[0]] }) }
  })
  return out
}
/** Quais colunas não repetem as anteriores. */
export function independent(X: Float64Array[]): number[] {
  const basis: Float64Array[] = []
  return X.flatMap((x, i) => {
    const size = Math.sqrt(dot(x, x))
    let e = Float64Array.from(x)
    for (let k = 0; k < 2; k++) for (const b of basis) { const c = dot(e, b); e = e.map((v, r) => v - c * b[r]) }
    const left = Math.sqrt(dot(e, e))
    if (!(left > 1e-8 * size)) return []
    basis.push(e.map((v) => v / left))
    return [i]
  })
}
/** Mínimos quadrados sem nada implícito: a constante só entra se estiver nas colunas. */
export function plain(X: Float64Array[], y: Float64Array) {
  const q = X.length
  const size = X.map((x) => Math.sqrt(dot(x, x)))
  const A = new Float64Array(q * q)
  X.forEach((a, i) => X.forEach((b, j) => { A[i * q + j] = dot(a, b) / (size[i] * size[j]) }))
  const inv = inverse(A, q)
  if (!inv || inv.some((v) => !Number.isFinite(v))) throw new ModelError('singular', 'sem solução')
  const c = X.map((x, i) => dot(x, y) / size[i])
  const b = Float64Array.from(size, (s, i) => c.reduce((z, v, j) => z + inv[i * q + j] * v, 0) / s)
  const e = y.map((v, r) => v - X.reduce((z, x, i) => z + x[r] * b[i], 0))
  return { b, e, rss: dot(e, e), XX: inv.map((v, k) => v / (size[Math.floor(k / q)] * size[k % q])) }
}
/** Variância com os resíduos somados por grupo, antes da correção de amostra pequena. */
export function grouped(X: Float64Array[], e: Float64Array, XX: Float64Array, g: Int32Array, G: number): Float64Array {
  const q = X.length
  const S = Array.from({ length: q }, () => new Float64Array(G))
  X.forEach((x, i) => x.forEach((v, r) => { S[i][g[r]] += v * e[r] }))
  return spread(XX, Float64Array.from({ length: q * q }, (_, k) => dot(S[Math.floor(k / q)], S[k % q])), q)
}
/** A M Aᵀ, com matrizes quadradas. */
export function spread(A: Float64Array, M: Float64Array, q: number): Float64Array {
  const half = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let k = 0; k < q; k++) { const a = A[i * q + k]; if (a) for (let j = 0; j < q; j++) half[i * q + j] += a * M[k * q + j] }
  const out = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let k = 0; k < q; k++) { const h = half[i * q + k]; if (h) for (let j = 0; j < q; j++) out[i * q + j] += h * A[j * q + k] }
  return out
}
export const lines = (names: Name[], b: ArrayLike<number>, V: Float64Array, df: number, from = 0, q = Math.sqrt(V.length)): Line[] =>
  names.map((x, i) => ({ ...x, b: b[from + i], ...inference(b[from + i], Math.sqrt(V[(from + i) * (q + 1)]), df) }))
/** Os coeficientes de `at` são todos zero? */
export function wald(b: ArrayLike<number>, V: Float64Array, at: number[], df2?: number): Test | null {
  const q = Math.sqrt(V.length)
  const k = at.length
  const x = solve(Float64Array.from({ length: k * k }, (_, m) => V[at[Math.floor(m / k)] * q + at[m % k]]), at.map((i) => b[i]), k)
  if (!x) return null
  const chi = at.reduce((s, i, j) => s + b[i] * x[j], 0)
  return df2 === undefined ? { stat: chi, df1: k, p: chiSquareUpper(chi, k) } : { stat: chi / k, df1: k, df2, p: fUpperTail(chi / k, k, df2) }
}

// ------------------------------------------------------------------ máxima verossimilhança
export interface Slope { value: number; g: Float64Array }
/** Sobe até o máximo por Newton, com a curvatura tirada do gradiente. Devolve também a covariância. */
export function climb(b: Float64Array, f: (b: Float64Array) => Slope): { b: Float64Array; V: Float64Array; value: number } {
  const q = b.length
  const bend = (at: Float64Array) => {
    const H = new Float64Array(q * q)
    for (let j = 0; j < q; j++) {
      const h = 1e-5 * Math.max(1, Math.abs(at[j]))
      const [up, down] = [Float64Array.from(at), Float64Array.from(at)]
      up[j] += h; down[j] -= h
      const [a, c] = [f(up).g, f(down).g]
      for (let i = 0; i < q; i++) H[i * q + j] = (c[i] - a[i]) / (2 * h)
    }
    for (let i = 0; i < q; i++) for (let j = 0; j < i; j++) H[i * q + j] = H[j * q + i] = (H[i * q + j] + H[j * q + i]) / 2
    return H
  }
  let now = f(b)
  for (let k = 0; k < 200; k++) {
    const H = bend(b)
    let [step, gain, lift]: [Float64Array | null, number, number] = [null, 0, 0]
    for (let tries = 0; tries < 14; tries++) {
      const A = Float64Array.from(H, (v, i) => (i % (q + 1) ? v : v + lift * Math.max(1, Math.abs(v))))
      step = solve(A, now.g, q)
      gain = step ? dot(step, now.g) : -1
      if (step && gain >= 0) break
      lift = lift ? lift * 4 : 1e-3
    }
    if (!step || !Number.isFinite(gain)) break
    if (gain < 1e-13 * (1 + Math.abs(now.value)) && !lift) {
      const V = inverse(H, q)
      if (!V || Array.from({ length: q }, (_, i) => V[i * (q + 1)]).some((v) => !(v > 0 && v < 1e8))) break
      return { b, V, value: now.value }
    }
    let size = 1
    for (;;) {
      const next = Float64Array.from(b, (v, i) => v + size * step![i])
      const r = f(next)
      if (Number.isFinite(r.value) && r.value >= now.value - 1e-13 * Math.abs(now.value)) { b = next; now = r; break }
      size /= 2
      if (size < 1e-9) throw new ModelError('unsettled', 'sem solução')
    }
  }
  throw new ModelError('unsettled', 'sem solução')
}
/** Colunas em torno da média e com desvio 1, para a subida não perder casas; `back` desfaz. */
export function even(X: Float64Array[]): { Z: Float64Array[]; A: Float64Array; q: number } {
  const q = X.length
  const A = new Float64Array(q * q)
  const Z = X.map((x, i) => {
    if (!i) { A[0] = 1; return x }
    const m = mean(x)
    const s = Math.sqrt(mean(x.map((v) => (v - m) ** 2)))
    A[i * (q + 1)] = 1 / s
    A[i] = -m / s
    return x.map((v) => (v - m) / s)
  })
  return { Z, A, q }
}
export const line = (Z: Float64Array[], b: Float64Array, from = 0) => { const out = new Float64Array(Z[0].length); Z.forEach((z, i) => { const c = b[from + i]; for (let r = 0; r < out.length; r++) out[r] += c * z[r] }); return out }
export const applied = (A: Float64Array, b: Float64Array) => { const q = b.length; return Float64Array.from(b, (_, i) => { let s = 0; for (let j = 0; j < q; j++) s += A[i * q + j] * b[j]; return s }) }

