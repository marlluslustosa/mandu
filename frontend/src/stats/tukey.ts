import { logGamma, normalCdf } from '../core/distributions.ts'

/** Nós e pesos de Gauss-Legendre em [-1, 1]. */
function legendre(n: number): { x: number; w: number }[] {
  return Array.from({ length: n }, (_, i) => {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    for (;;) {
      let [p, q] = [1, 0]
      for (let j = 0; j < n; j++) [p, q] = [((2 * j + 1) * x * p - j * q) / (j + 1), p]
      const slope = (n * (x * p - q)) / (x * x - 1)
      const step = p / slope
      x -= step
      if (Math.abs(step) < 1e-15) return { x, w: 2 / ((1 - x * x) * slope * slope) }
    }
  })
}
const NODES = legendre(16)
/** Integral por partes iguais, com 16 pontos em cada. */
function integrate(f: (x: number) => number, a: number, b: number, parts: number): number {
  const h = (b - a) / parts / 2
  let s = 0
  for (let i = 0; i < parts; i++) for (const { x, w } of NODES) s += w * f(a + h * (2 * i + 1 + x))
  return s * h
}

const STEP = 0.04
const WIDEST = 18
const tables = new Map<number, Float64Array>()
/** Chance de a distância entre a maior e a menor de k normais passar de w, em uma tabela por k. */
function rangeTail(k: number): Float64Array {
  const before = tables.get(k)
  if (before) return before
  const made = Float64Array.from({ length: Math.round(WIDEST / STEP) + 3 }, (_, i) => {
    const w = i * STEP
    return i ? 1 - k * integrate((z) => (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * (normalCdf(z) - normalCdf(z - w)) ** (k - 1), -8, 8, 8) : 1
  })
  tables.set(k, made)
  return made
}
/** P(Q > q) da amplitude studentizada, com k médias e v graus de liberdade. */
export function tukeyTail(q: number, k: number, v: number): number {
  if (!(q > 0)) return 1
  if (q === Infinity) return 0
  const table = rangeTail(k)
  const tail = (w: number) => {
    const at = w / STEP
    const i = Math.floor(at)
    if (i + 2 >= table.length) return 0
    // Interpolação cúbica; antes de zero, a curva é espelhada.
    const [a, b, c, d] = [i ? table[i - 1] : 2 - table[1], table[i], table[i + 1], table[i + 2]]
    const x = at - i
    return b + (x * (c - a + x * (2 * a - 5 * b + 4 * c - d + x * (3 * (b - c) + d - a)))) / 2
  }
  if (v > 25000) return Math.min(1, Math.max(0, tail(q)))
  const scale = Math.log(2) + (v / 2) * Math.log(v / 2) - logGamma(v / 2)
  const density = (s: number) => Math.exp(scale + (v - 1) * Math.log(s) - (v * s * s) / 2)
  const [low, high] = [Math.max(0, 1 - 8.5 / Math.sqrt(v)), 1 + 8.5 / Math.sqrt(v)]
  return Math.min(1, Math.max(0, integrate((s) => density(s) * tail(q * s), low, high, 24)))
}
/** O valor de q que só uma fração `alpha` passa. */
export function tukeyCritical(alpha: number, k: number, v: number): number {
  let [low, high] = [0, 8]
  while (tukeyTail(high, k, v) > alpha && high < 1e4) high *= 2
  for (let i = 0; i < 60 && high - low > 1e-10 * high; i++) {
    const middle = (low + high) / 2
    if (tukeyTail(middle, k, v) > alpha) low = middle
    else high = middle
  }
  return (low + high) / 2
}
