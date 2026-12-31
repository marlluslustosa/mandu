import { logGamma } from '../core/distributions.ts'

/** P(X = k), com X binomial. */
export const binomialMass = (k: number, n: number, p: number): number => (k < 0 || k > n ? 0 : Math.exp(logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log1p(-p)))
/** P(X ≤ k), com X binomial. Soma os termos: exata também nas caudas. */
export function binomialTail(k: number, n: number, p = 0.5): number {
  if (k >= n) return 1
  if (p <= 0) return 1
  if (p >= 1) return 0
  let sum = 0
  for (let i = 0; i <= k; i++) sum += Math.exp(logGamma(n + 1) - logGamma(i + 1) - logGamma(n - i + 1) + i * Math.log(p) + (n - i) * Math.log1p(-p))
  return Math.min(1, sum)
}
/** Intervalo exato de Clopper-Pearson, de 95%. */
export function interval(x: number, n: number): [number, number] {
  const find = (f: (p: number) => number) => {
    let [lo, hi] = [0, 1]
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m }
    return (lo + hi) / 2
  }
  return [x === 0 ? 0 : find((p) => 1 - binomialTail(x - 1, n, p) - 0.025), x === n ? 1 : find((p) => 0.025 - binomialTail(x, n, p))]
}
