import { chiSquareUpper, fUpperTail } from '../core/distributions.ts'
import { fCritical } from './relate.ts'

const Z = 1.959963984540054
export interface Range { value: number; low: number; high: number }
/** Uma tabela 2 × 2: quem foi exposto e teve o acontecimento, e assim por diante. */
export type Cells = [a: number, b: number, c: number, d: number]
export interface Risks {
  /** Risco em quem foi exposto e em quem não foi. */
  risks: [exposed: number, other: number]
  ratio: Range
  /** Diferença entre os riscos. */
  gap: Range
  /** De quem foi exposto e teve o acontecimento, a parte que se deve à exposição; e o mesmo na população. */
  due?: Range; population?: number
  /** Um caso a mais, ou a menos, a cada tantas pessoas. */
  needed: number
}
const ranged = (value: number, se: number, back: (v: number) => number = (v) => v): Range => ({ value: back(value), low: back(value - Z * se), high: back(value + Z * se) })
export function risksOf([a, b, c, d]: Cells): Risks | null {
  const [n1, n0] = [a + b, c + d]
  if (!n1 || !n0 || !a || !c) return null
  const [p1, p0] = [a / n1, c / n0]
  const ratio = ranged(Math.log(p1 / p0), Math.sqrt(1 / a - 1 / n1 + 1 / c - 1 / n0), Math.exp)
  const gap = ranged(p1 - p0, Math.sqrt((p1 * (1 - p1)) / n1 + (p0 * (1 - p0)) / n0))
  const all = (a + c) / (n1 + n0)
  return {
    risks: [p1, p0], ratio, gap, needed: 1 / Math.abs(p1 - p0),
    ...(p1 > p0 ? { due: { value: 1 - 1 / ratio.value, low: 1 - 1 / ratio.low, high: 1 - 1 / ratio.high }, population: (all - p0) / all } : {}),
  }
}
/** Acontecimentos por tempo de acompanhamento. */
export interface Rates { events: [number, number]; time: [number, number]; rates: [number, number]; ratio: Range; p: number }
export function ratesOf(events: [number, number], time: [number, number]): Rates | null {
  if (!events[0] || !events[1] || !(time[0] > 0) || !(time[1] > 0)) return null
  const rates: [number, number] = [events[0] / time[0], events[1] / time[1]]
  const [x, z] = events
  const scale = time[1] / time[0]
  // Faixa e teste exatos: dado o total, os acontecimentos se repartem como um sorteio binomial.
  const low = (x / ((z + 1) * fCritical(0.025, 2 * (z + 1), 2 * x))) * scale
  const high = (((x + 1) * fCritical(0.025, 2 * (x + 1), 2 * z)) / z) * scale
  const odds = time[0] / time[1]
  const more = fUpperTail(((z + 1) / x) * odds, 2 * x, 2 * (z + 1))
  const less = fUpperTail(((x + 1) / z) / odds, 2 * z, 2 * (x + 1))
  return { events, time, rates, ratio: { value: rates[0] / rates[1], low, high }, p: Math.min(1, 2 * Math.min(1 - more, 1 - less)) }
}
/** A mesma comparação dentro de cada estrato, reunida por Mantel e Haenszel. */
export interface Strata {
  name: string
  each: { level: string; cells: Cells; odds: number; ratio: number | null }[]
  /** Sem separar, e juntando os estratos. */
  crude: { odds: number; ratio: number }
  odds: Range; ratio: Range
  test: { stat: number; p: number }
  /** A razão de chances é a mesma em todos os estratos? */
  same: { stat: number; df: number; p: number } | null
}
export function strataOf(name: string, all: { level: string; cells: Cells }[]): Strata | null {
  const use = all.filter(({ cells: [a, b, c, d] }) => a + b && c + d && a + c && b + d)
  const sum = (f: (x: Cells, n: number) => number) => use.reduce((s, { cells }) => s + f(cells, cells[0] + cells[1] + cells[2] + cells[3]), 0)
  const [R, S] = [sum(([a, , , d], n) => (a * d) / n), sum(([, b, c], n) => (b * c) / n)]
  const [F, G] = [sum(([a, , c, d], n) => (a * (c + d)) / n), sum(([a, b, c], n) => (c * (a + b)) / n)]
  if (!use.length || !R || !S) return null
  // Variância de Robins, Breslow e Greenland (1986) para as chances; de Greenland e Robins (1985) para os riscos.
  const PR = sum(([a, , , d], n) => ((a + d) / n) * ((a * d) / n))
  const PS = sum(([a, b, c, d], n) => ((a + d) / n) * ((b * c) / n) + ((b + c) / n) * ((a * d) / n))
  const QS = sum(([, b, c], n) => ((b + c) / n) * ((b * c) / n))
  const seO = Math.sqrt(PR / (2 * R * R) + PS / (2 * R * S) + QS / (2 * S * S))
  const seR = Math.sqrt(sum(([a, b, c, d], n) => ((a + b) * (c + d) * (a + c) - a * c * n) / (n * n)) / (F * G))
  const odds = R / S
  const expected = sum(([a, b, c], n) => ((a + b) * (a + c)) / n)
  const variance = sum(([a, b, c, d], n) => ((a + b) * (c + d) * (a + c) * (b + d)) / (n * n * (n - 1)))
  const stat = (sum(([a]) => a) - expected) ** 2 / variance
  // Breslow e Day, com a correção de Tarone.
  let [bd, off, spread] = [0, 0, 0]
  for (const { cells: [a, b, c, d] } of use) {
    const [n1, n0, m1] = [a + b, c + d, a + c]
    const q = 1 - odds
    const k = n0 - m1 + odds * (n1 + m1)
    const fit = Math.abs(q) < 1e-9 ? (n1 * m1) / (n1 + n0) : (Math.sqrt(k * k + 4 * q * odds * n1 * m1) - k) / (2 * q)
    const v = 1 / (1 / fit + 1 / (n1 - fit) + 1 / (m1 - fit) + 1 / (n0 - m1 + fit))
    bd += (a - fit) ** 2 / v
    off += a - fit
    spread += v
  }
  bd -= (off * off) / spread
  const [A, B, C, D] = [0, 1, 2, 3].map((i) => use.reduce((s, x) => s + x.cells[i], 0))
  return {
    name, each: use.map(({ level, cells: [a, b, c, d] }) => ({ level, cells: [a, b, c, d], odds: (a * d) / (b * c), ratio: c ? (a / (a + b)) / (c / (c + d)) : null })),
    crude: { odds: (A * D) / (B * C), ratio: (A / (A + B)) / (C / (C + D)) },
    odds: ranged(Math.log(odds), seO, Math.exp), ratio: ranged(Math.log(F / G), seR, Math.exp),
    test: { stat, p: chiSquareUpper(stat, 1) },
    same: use.length > 1 ? { stat: bd, df: use.length - 1, p: chiSquareUpper(bd, use.length - 1) } : null,
  }
}
/** VanderWeele e Ding (2017): força mínima, em razão de riscos, de algo que não se mediu para explicar tudo. */
export const eValue = (rr: number): number => { const r = rr < 1 ? 1 / rr : rr; return r + Math.sqrt(r * (r - 1)) }
