import { fit } from './fit.ts'
import { ones } from './likelihood.ts'

/** Curva de decisão (Vickers e Elkin, 2006): o que se ganha agindo conforme cada exame. */
export interface Decision {
  /** Chance a partir da qual se age. */
  cuts: number[]
  prevalence: number
  /** Agir com todo mundo. Agir com ninguém vale sempre zero. */
  all: number[]
  curves: { name: string; /** Todos os exames juntos. */ joint?: boolean; net: number[] }[]
}
export const CUTS = Array.from({ length: 99 }, (_, i) => (i + 1) / 100)
export function netBenefit(p: ArrayLike<number>, y: Float64Array, cuts = CUTS): number[] {
  return cuts.map((c) => {
    let [hit, miss] = [0, 0]
    for (let r = 0; r < y.length; r++) if (p[r] >= c) { if (y[r]) hit++; else miss++ }
    return (hit - (miss * c) / (1 - c)) / y.length
  })
}
export function decision(X: { name: string; x: Float64Array }[], y: Float64Array): Decision | null {
  const chance = (cols: Float64Array[]) => {
    const Z = [ones(y.length), ...cols]
    const f = fit('logistic', Z, y)
    return f && Float64Array.from(y, (_, r) => 1 / (1 + Math.exp(-Z.reduce((s, z, i) => s + z[r] * f.b[i], 0))))
  }
  const curves: Decision['curves'] = []
  for (const { name, x } of X) { const p = chance([x]); if (p) curves.push({ name, net: netBenefit(p, y) }) }
  if (X.length > 1) { const p = chance(X.map((v) => v.x)); if (p) curves.push({ name: '', joint: true, net: netBenefit(p, y) }) }
  if (!curves.length) return null
  return { cuts: CUTS, prevalence: y.reduce((a, b) => a + b, 0) / y.length, all: netBenefit(ones(y.length), y), curves }
}
