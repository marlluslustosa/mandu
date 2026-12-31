/**
 * Peso de cada caso. O total dos pesos faz o papel do número de casos em todas
 * as contas: pesos inteiros dão exatamente o que daria repetir as linhas.
 */
export type Weights = ArrayLike<number> | undefined

/** `count`: quantas pessoas a linha representa. `repeat`: o mesmo, com as linhas repetidas antes da conta. `sample`: corrige a amostra; `none`: há peso nos dados, mas esta análise não o usa. */
export interface WeightOption { column: string; kind: 'count' | 'sample' | 'repeat' | 'none' }
/** O que a conta recebe: o peso de cada linha e o que ele quer dizer. */
export interface Weighing { w?: number[]; weight?: WeightOption }

/**
 * Os pesos das linhas usadas. No peso amostral, o total vira o tamanho efetivo
 * de Kish, (Σw)²/Σw²: pesos muito diferentes entre si custam precisão.
 */
export function weighing(o: Weighing, rows: number[]): Float64Array | undefined {
  if (!o.w) return undefined
  const w = Float64Array.from(rows, (r) => o.w![r])
  if (o.weight?.kind !== 'sample') return w
  let [a, b] = [0, 0]
  for (const v of w) { a += v; b += v * v }
  return w.map((v) => (v * a) / b)
}
export const total = (w: Weights, n: number): number => { if (!w) return n; let s = 0; for (let i = 0; i < w.length; i++) s += w[i]; return s }
export function average(v: ArrayLike<number>, w?: Weights): number {
  let s = 0
  for (let i = 0; i < v.length; i++) s += w ? w[i] * v[i] : v[i]
  return s / total(w, v.length)
}
/** Zero exato quando todos deram a mesma resposta: a média de vários 0,1 não dá exatamente 0,1. */
export function varianceOf(v: ArrayLike<number>, w?: Weights, m = average(v, w)): number {
  const n = total(w, v.length)
  if (v.length > 1 && Array.prototype.every.call(v, (x: number) => x === v[0])) return 0
  let s = 0
  for (let i = 0; i < v.length; i++) s += (w ? w[i] : 1) * (v[i] - m) ** 2
  return s / (n - 1)
}
/** O valor na posição pedida da lista em ordem, contada de zero, como se cada caso se repetisse o tanto do peso. */
export function placed(sorted: ArrayLike<number>, w: Weights): (at: number) => number {
  if (!w) return (at) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(at)))]
  const upTo = new Float64Array(sorted.length)
  let s = 0
  for (let i = 0; i < sorted.length; i++) upTo[i] = s += w[i]
  return (at) => {
    let [a, b] = [0, sorted.length - 1]
    while (a < b) { const m = (a + b) >> 1; if (upTo[m] > at + 1e-9 * s) b = m; else a = m + 1 }
    return sorted[a]
  }
}
/** Quantil com interpolação, como o do R; aceita pesos. */
export function quantileOf(sorted: ArrayLike<number>, p: number, w?: Weights): number {
  const h = Math.max(0, total(w, sorted.length) - 1) * p
  const pick = placed(sorted, w)
  const k = Math.floor(h + 1e-9)
  const a = pick(k)
  return h - k > 1e-9 ? a + (h - k) * (pick(k + 1) - a) : a
}
/** Valores em ordem, com o peso de cada um. */
export function ordered(v: ArrayLike<number>, w?: Weights): { v: number[]; w?: number[] } {
  if (!w) return { v: Array.from(v).sort((a, b) => a - b) }
  const at = Array.from({ length: v.length }, (_, i) => i).sort((a, b) => v[a] - v[b])
  return { v: at.map((i) => v[i]), w: at.map((i) => w[i]) }
}

const COUNTS = new Set(['n', 'sizes', 'counts', 'answers', 'beyond'])
/** Contagens com pesos quebrados aparecem inteiras, como em outras ferramentas; as contas já foram feitas com o valor exato. */
export function wholeCounts<V>(v: V, count = false): V {
  if (typeof v === 'number') return (count ? Math.round(v) : v) as V
  if (Array.isArray(v)) return v.map((x) => wholeCounts(x, count)) as V
  if (!v || typeof v !== 'object') return v
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, wholeCounts(x, COUNTS.has(k))])) as V
}
