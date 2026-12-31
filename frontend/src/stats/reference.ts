import { chiSquareUpper, studentCritical, studentTwoTailed } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { bayesT } from './bayes.ts'
import { binomialMass, binomialTail, interval } from './binomial.ts'
import { signedRank } from './ranks.ts'
import { shownAs, type Asked, type DataCompute, type DataOptions } from './types.ts'
import { average, ordered, quantileOf, total, varianceOf, weighing } from './weights.ts'

export interface ReferenceOptions extends DataOptions {
  measure: 'mean' | 'share'
  /** Na proporção, em porcentagem. */
  value: number
  target?: 'last' | 'first'
}
export interface OneMean { name: string; n: number; excluded: number; mean: number; sd: number; median: number; diff: number; low: number; high: number; stat: number; df: number; p: number; effect: number; bayes: number; ranks: { stat: number; p: number } }
export interface OneShare { name: string; n: number; excluded: number; level: string; count: number; share: number; low: number; high: number; p: number; z: number; pz: number; effect: number }
/** Uma média, ou uma proporção, contra um valor que já se conhecia. */
export interface Reference { value: number; means?: OneMean[]; shares?: OneShare[] }

/** Teste binomial exato: soma as contagens tão raras quanto a observada, ou mais. */
export function exactBinomial(x: number, n: number, p: number): number {
  if (p <= 0 || p >= 1) return (p <= 0 ? x === 0 : x === n) ? 1 : 0
  const mode = Math.floor((n + 1) * p)
  const chance = (k: number) => binomialMass(k, n, p)
  const at = chance(x) * (1 + 1e-7)
  if (x === n * p) return 1
  // As chances caem dos dois lados da mais provável: basta achar onde a outra ponta começa.
  let [a, b] = x < mode ? [mode, n + 1] : [-1, mode]
  if (x < mode) {
    while (a < b) { const m = (a + b) >> 1; if (chance(m) <= at) b = m; else a = m + 1 }
    return Math.min(1, binomialTail(x, n, p) + (a > n ? 0 : binomialTail(n - a, n, 1 - p)))
  }
  while (a < b) { const m = Math.ceil((a + b) / 2); if (chance(m) <= at) a = m; else b = m - 1 }
  return Math.min(1, binomialTail(n - x, n, 1 - p) + (a < 0 ? 0 : binomialTail(a, n, p)))
}

export const reference = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<ReferenceOptions>): Reference {
    if (!o.variables.length) throw new ModelError('variables', 'faltam variáveis')
    const value = Number(o.value)
    const given = (i: number) => { const at = data[i].flatMap((x, r) => (x === null ? [] : [r])); return { x: at.map((r) => data[i][r]!), w: weighing(o, at) } }
    if (o.measure === 'share') {
      const p0 = value / 100
      return { value, shares: o.variables.map((v, i): OneShare => {
        const { x, w } = given(i)
        const seen = [...new Set(x)].sort((a, b) => a - b)
        if (seen.length < 2) throw new ModelError('zeroVariance', v.name)
        const wanted = o.target === 'first' ? seen[0] : seen.at(-1)!
        const n = total(w, x.length)
        const count = x.reduce((s, k, r) => s + (k === wanted ? (w ? w[r] : 1) : 0), 0)
        const share = count / n
        // O teste exato conta pessoas inteiras.
        const [some, of] = [Math.round(count), Math.round(n)]
        const [low, high] = interval(some, of)
        const z = (share - p0) / Math.sqrt((p0 * (1 - p0)) / n)
        return { name: v.name, n, excluded: data[i].length - x.length, level: shownAs(v, wanted), count, share, low, high, p: exactBinomial(some, of, p0), z, pz: chiSquareUpper(z * z, 1), effect: 2 * Math.asin(Math.sqrt(share)) - 2 * Math.asin(Math.sqrt(p0)) }
      }) }
    }
    return { value, means: o.variables.map((v, i): OneMean => {
      const { x, w } = given(i)
      const n = total(w, x.length)
      const mean = average(x, w)
      const sd = Math.sqrt(varianceOf(x, w, mean))
      const sorted = ordered(x, w)
      if (x.length < 2 || n <= 1 || x.every((k) => k === x[0])) throw new ModelError('zeroVariance', v.name)
      const [diff, se, df] = [mean - value, sd / Math.sqrt(n), n - 1]
      const e = studentCritical(0.05, df) * se
      const r = signedRank(x.map((k) => k - value), w)
      return { name: v.name, n, excluded: data[i].length - x.length, mean, sd, median: quantileOf(sorted.v, 0.5, sorted.w), diff, low: diff - e, high: diff + e, stat: diff / se, df, p: studentTwoTailed(diff / se, df), effect: diff / sd, bayes: bayesT(diff / se, n, df), ranks: { stat: r.stat, p: r.p } }
    }) }
  },
} satisfies DataCompute<ReferenceOptions, Reference>
