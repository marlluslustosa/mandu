import { studentCritical } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { shownAs, type DataCompute, type DataOptions } from './types.ts'
import { average, ordered, placed, quantileOf, total, weighing, type Weights } from './weights.ts'

export type DescribeOptions = DataOptions
export interface Summary {
  n: number
  mean: number
  sd: number
  /** Intervalo de confiança de 95% da média. */
  low: number
  high: number
  min: number
  q1: number
  median: number
  q3: number
  max: number
  skewness: number
  /** Em excesso: na curva normal, zero. */
  kurtosis: number
}
/** Desenho de uma distribuição, já resumido: o projeto não guarda uma cópia dos dados. */
export interface Shape {
  density: [number, number][]
  /** Extremos do traço da caixa: o caso mais distante a até 1,5 vez a distância entre os quartis. */
  whisker: [number, number]
  /** Casos além do traço. */
  beyond: number
  /** Amostra ordenada e bem espalhada dos casos, para a nuvem de pontos. */
  dots: number[]
  counts: number[]
}
export interface Part {
  n: number
  /** Ausente quando os valores são iguais ou a parte tem menos de três casos. */
  summary?: Summary
  shape?: Shape
  /** Quantos deram cada resposta, na ordem de `levels` da coluna. */
  answers?: number[]
}
export interface Described {
  name: string
  /** Categoria, escala de poucas respostas inteiras ou número. */
  as: 'category' | 'scale' | 'number'
  missing: number
  whole: Part
  /** Uma parte por grupo. */
  parts: Part[]
  levels?: string[]
  bins?: { from: number; width: number }
}
export interface Describe {
  n: number
  group?: { name: string; levels: string[]; sizes: number[] }
  columns: Described[]
}

export const MOST_DOTS = 250
const POINTS = 101

function summaryOf(v: number[], w?: Weights): Summary | undefined {
  const n = total(w, v.length)
  if (v.length < 3 || n <= 1 || v[0] === v.at(-1)) return undefined
  const mean = average(v, w)
  const m = (k: number) => average(v.map((x) => (x - mean) ** k), w)
  const m2 = m(2)
  const sd = Math.sqrt((m2 * n) / (n - 1))
  const half = (studentCritical(0.05, n - 1) * sd) / Math.sqrt(n)
  const q = (p: number) => quantileOf(v, p, w)
  return { n, mean, sd, low: mean - half, high: mean + half, min: v[0], q1: q(0.25), median: q(0.5), q3: q(0.75), max: v.at(-1)!, skewness: m(3) / m2 ** 1.5, kurtosis: m(4) / m2 ** 2 - 3 }
}

function shapeOf(v: number[], s: Summary, bins: { from: number; width: number }, count: number, w?: Weights): Shape {
  const n = total(w, v.length)
  const each = (i: number) => (w ? w[i] : 1)
  const iqr = s.q3 - s.q1
  // Largura de Silverman, a mesma de `bw.nrd0` no R.
  const h = 0.9 * (Math.min(s.sd, iqr / 1.34) || s.sd) * n ** -0.2
  const density = Array.from({ length: POINTS }, (_, i): [number, number] => {
    const x = s.min + ((s.max - s.min) * i) / (POINTS - 1)
    let y = 0
    for (let i = 0; i < v.length; i++) y += each(i) * Math.exp(-0.5 * ((x - v[i]) / h) ** 2)
    return [x, y / (n * h * Math.sqrt(2 * Math.PI))]
  })
  const inside = (x: number) => x >= s.q1 - 1.5 * iqr && x <= s.q3 + 1.5 * iqr
  const near = v.filter(inside)
  const pick = placed(v, w)
  const counts = Array<number>(count).fill(0)
  v.forEach((x, i) => { counts[Math.min(count - 1, Math.floor((x - bins.from) / bins.width + 1e-9))] += each(i) })
  return {
    density, whisker: [near[0], near.at(-1)!], beyond: v.reduce((a, x, i) => a + (inside(x) ? 0 : each(i)), 0), counts,
    dots: !w && n <= MOST_DOTS ? v : Array.from({ length: MOST_DOTS }, (_, i) => pick(Math.round((i * (n - 1)) / (MOST_DOTS - 1)))).slice(0, Math.max(3, Math.ceil(n))),
  }
}

/** Faixas de largura redonda, perto do número indicado por Freedman e Diaconis. */
function binsOf(v: number[], s: Summary): { from: number; width: number; count: number } {
  const span = s.max - s.min
  const wanted = Math.min(40, Math.max(6, Math.ceil(span / ((2 * (s.q3 - s.q1)) / Math.cbrt(s.n) || span / 10))))
  const unit = 10 ** Math.floor(Math.log10(span / wanted))
  let width = [1, 2, 5, 10].map((k) => k * unit).find((k) => k >= (span / wanted) * 0.999)!
  if (v.every(Number.isInteger)) width = Math.max(1, Math.round(width))
  const from = Math.floor(s.min / width + 1e-9) * width
  return { from, width, count: Math.max(1, Math.floor((s.max - from) / width + 1e-9) + 1) }
}

export const describeColumns = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o): Describe {
    const at = o.variables.findIndex((v) => v.role === 'group')
    const n = data[0]?.length ?? 0
    const w = weighing(o, Array.from({ length: n }, (_, r) => r))
    const own = o.variables.flatMap((v, i) => (v.role === 'columns' ? [{ v, x: data[i] }] : []))
    if (!own.length) throw new ModelError('variables', 'faltam variáveis')
    const g = at < 0 ? null : data[at]
    const values = g ? [...new Set(g.filter((x): x is number => x !== null))].sort((a, b) => a - b) : []
    const levels = values.map((v) => shownAs(o.variables[at], v))
    const rows = values.map((v) => g!.flatMap((x, r) => (x === v ? [r] : [])))
    const columns = own.map(({ v, x }): Described => {
      const own = w && o.weight?.kind === 'sample' ? weighing(o, x.flatMap((a, r) => (a === null ? [] : [r]))) : undefined
      // No peso amostral, a precisão é a de quem respondeu a esta coluna.
      const scale = own ? total(own, 0) / x.reduce((s: number, a, r) => s + (a === null ? 0 : o.w![r]), 0) : 1
      const take = (list?: number[]) => { const at = (list ?? x.map((_, r) => r)).filter((r) => x[r] !== null); return ordered(at.map((r) => x[r]!), w && at.map((r) => o.w![r] * scale)) }
      const every = take()
      const all = every.v
      if (!all.length) throw new ModelError('tooFewRows', v.name)
      const seen = [...new Set(all)]
      const as = v.levels ? 'category' : all.every(Number.isInteger) && all.at(-1)! - all[0] <= 10 ? 'scale' : 'number'
      // Uma escala mostra também a resposta que ninguém deu, entre a menor e a maior.
      const answers = as === 'category' ? seen : as === 'scale' ? Array.from({ length: all.at(-1)! - all[0] + 1 }, (_, i) => all[0] + i) : undefined
      const whole = as === 'category' ? undefined : summaryOf(all, every.w)
      const bins = whole ? binsOf(all, whole) : undefined
      const part = ({ v: list, w: by }: { v: number[]; w?: number[] }): Part => {
        const s = as === 'category' ? undefined : summaryOf(list, by)
        return { n: total(by, list.length), ...(s ? { summary: s, shape: shapeOf(list, s, bins!, bins!.count, by) } : {}), ...(answers ? { answers: answers.map((a) => list.reduce((s, b, i) => s + (b === a ? (by ? by[i] : 1) : 0), 0)) } : {}) }
      }
      return {
        name: v.name, as, missing: n - all.length, whole: part(every), parts: rows.map((r) => part(take(r))),
        ...(answers ? { levels: answers.map((a) => shownAs(v, a)) } : {}), ...(bins ? { bins: { from: bins.from, width: bins.width } } : {}),
      }
    })
    return { n: total(w, n), ...(g ? { group: { name: o.variables[at].name, levels, sizes: rows.map((r) => (w ? r.reduce((s, i) => s + w[i], 0) : r.length)) } } : {}), columns }
  },
} satisfies DataCompute<DescribeOptions, Describe>
