import { chiSquareUpper, normalCdf } from '../core/distributions.ts'
import { total as sum, type Weights } from './weights.ts'

/** Postos médios e a soma de t³ − t dos empates. */
export function ranks(v: ArrayLike<number>, w?: Weights): { r: Float64Array; ties: number; groups: number[] } {
  const order = Array.from({ length: v.length }, (_, i) => i).sort((a, b) => v[a] - v[b])
  const r = new Float64Array(v.length)
  const groups: number[] = []
  let [ties, before] = [0, 0]
  for (let i = 0; i < order.length;) {
    let j = i
    while (j + 1 < order.length && v[order[j + 1]] === v[order[i]]) j++
    let t = j - i + 1
    if (w) { t = 0; for (let k = i; k <= j; k++) t += w[order[k]] }
    for (let k = i; k <= j; k++) r[order[k]] = before + (t + 1) / 2
    before += t
    groups.push(t)
    ties += t ** 3 - t
    i = j + 1
  }
  return { r, ties, groups }
}
const twoSided = (z: number) => Math.min(1, 2 * normalCdf(-Math.abs(z)))

/** Mann-Whitney com correção de empates e de continuidade, como `wilcox.test(exact = FALSE)`. */
export function mannWhitney(a: number[], b: number[], wa?: number[], wb?: number[]): { stat: number; p: number; /** Correlação bisserial de postos. */ effect: number } {
  const { r, ties } = ranks([...a, ...b], wa && wb && [...wa, ...wb])
  const [m, n] = [sum(wa, a.length), sum(wb, b.length)]
  const N = m + n
  const stat = a.reduce((s, _, i) => s + (wa ? wa[i] : 1) * r[i], 0) - (m * (m + 1)) / 2
  const z = stat - (m * n) / 2
  const sd = Math.sqrt(((m * n) / 12) * (N + 1 - ties / (N * (N - 1))))
  return { stat, p: sd ? twoSided((z - Math.sign(z) * 0.5) / sd) : 1, effect: (2 * stat) / (m * n) - 1 }
}
/** Wilcoxon pareado, sem os pares iguais. */
export function signedRank(d: number[], w?: Weights): { stat: number; p: number; effect: number; used: number } {
  // 0,3 − 0,1 e 0,4 − 0,2 são a mesma mudança: o arredondamento da conta não pode desfazer o empate.
  const unit = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0) * 1e-10
  const all = d.map((v) => (unit ? Math.round(v / unit) : 0))
  const own = w && Array.from(w).filter((_, i) => all[i] !== 0)
  const x = all.filter((v) => v !== 0)
  const n = sum(own, x.length)
  if (!x.length) return { stat: 0, p: 1, effect: 0, used: 0 }
  const { r, ties } = ranks(x.map(Math.abs), own)
  const stat = x.reduce((s, v, i) => s + (v > 0 ? (own ? own[i] : 1) * r[i] : 0), 0)
  const total = (n * (n + 1)) / 2
  const z = stat - total / 2
  const sd = Math.sqrt((n * (n + 1) * (2 * n + 1)) / 24 - ties / 48)
  return { stat, p: twoSided((z - Math.sign(z) * 0.5) / sd), effect: (2 * stat) / total - 1, used: n }
}
export function kruskal(groups: number[][], w?: number[][]): { stat: number; df: number; p: number; effect: number } {
  const { r, ties } = ranks(groups.flat(), w?.flat())
  const N = sum(w?.flat(), r.length)
  let [i, s] = [0, 0]
  groups.forEach((g, j) => { let t = 0; for (let k = 0; k < g.length; k++) t += (w ? w[j][k] : 1) * r[i++]; s += (t * t) / sum(w?.[j], g.length) })
  const stat = ((12 * s) / (N * (N + 1)) - 3 * (N + 1)) / (1 - ties / (N ** 3 - N))
  const df = groups.length - 1
  return { stat, df, p: chiSquareUpper(stat, df), effect: stat / (N - 1) }
}
/** `rows`: um caso por linha, uma medida por coluna. */
export function friedman(rows: number[][]): { stat: number; df: number; p: number; effect: number } {
  const [n, k] = [rows.length, rows[0].length]
  const sum = new Float64Array(k)
  let ties = 0
  for (const x of rows) { const q = ranks(x); ties += q.ties; q.r.forEach((v, j) => { sum[j] += v }) }
  const stat = (12 * sum.reduce((s, v) => s + (v - (n * (k + 1)) / 2) ** 2, 0)) / (n * k * (k + 1) - ties / (k - 1))
  return { stat, df: k - 1, p: chiSquareUpper(stat, k - 1), effect: stat / (n * (k - 1)) }
}
/** Tau-b de Kendall, com o teste normal que corrige empates, como `cor.test(exact = FALSE)`. */
export function kendall(x: ArrayLike<number>, y: ArrayLike<number>, w?: Weights): { tau: number; p: number } {
  const n = sum(w, x.length)
  let s = 0
  for (let i = 0; i < x.length; i++) for (let j = 0; j < i; j++) s += (w ? w[i] * w[j] : 1) * Math.sign(x[i] - x[j]) * Math.sign(y[i] - y[j])
  const [a, b] = [ranks(x, w).groups, ranks(y, w).groups]
  const add = (g: number[], f: (t: number) => number) => g.reduce((q, t) => q + f(t), 0)
  const [T0, T1, T2] = [(n * (n - 1)) / 2, add(a, (t) => (t * (t - 1)) / 2), add(b, (t) => (t * (t - 1)) / 2)]
  const [v0, vt, vu] = [n * (n - 1) * (2 * n + 5), add(a, (t) => t * (t - 1) * (2 * t + 5)), add(b, (t) => t * (t - 1) * (2 * t + 5))]
  const v1 = add(a, (t) => t * (t - 1)) * add(b, (t) => t * (t - 1))
  const v2 = add(a, (t) => t * (t - 1) * (t - 2)) * add(b, (t) => t * (t - 1) * (t - 2))
  const sd = Math.sqrt((v0 - vt - vu) / 18 + v1 / (2 * n * (n - 1)) + v2 / (9 * n * (n - 1) * (n - 2)))
  return { tau: s / Math.sqrt((T0 - T1) * (T0 - T2)), p: twoSided(s / sd) }
}
/** Correção de Holm. */
export function holm(p: number[]): number[] {
  // Uma comparação sem valor-p não conta entre as testadas, como no `p.adjust` do R.
  const order = p.map((_, i) => i).filter((i) => !Number.isNaN(p[i])).sort((a, b) => p[a] - p[b])
  const out = [...p]
  let top = 0
  order.forEach((i, k) => { top = Math.max(top, Math.min(1, p[i] * (order.length - k))); out[i] = top })
  return out
}
