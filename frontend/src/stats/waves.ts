import { chiSquareUpper, normalCdf } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { wald } from './likelihood.ts'
import { complete, type Asked, type DataCompute, type DataOptions } from './types.ts'

const Z = 1.959963984540054
export interface Step { b: number; se: number; p: number; low: number; high: number }
const step = (b: number, IF: Float64Array): Step => { const se = Math.sqrt(IF.reduce((s, v) => s + v * v, 0)) / IF.length; return { b, se, p: se > 0 ? 2 * normalCdf(-Math.abs(b) / se) : b ? 0 : 1, low: b - Z * se, high: b + Z * se } }

/** Entrada em datas diferentes (Callaway e Sant’Anna, 2021). */
export interface Waves {
  unit: string; time: string; start: string; outcome: string; excluded: number
  n: number; moments: number[]; /** Quem nunca entrou. */ never: number
  /** Unidades sem todos os momentos, e as que já tinham entrado no primeiro. */
  partial: number; early: number
  /** Entraram sozinhas em uma data: com uma unidade só, não há como medir a incerteza. */
  alone: number
  against: 'never' | 'later'
  cohorts: ({ start: number; n: number } & Step)[]
  /** Efeito de cada grupo em cada momento. */
  cells: ({ start: number; time: number } & Step)[]
  /** Pelo tempo desde a entrada; negativo é antes. */
  path: ({ at: number } & Step)[]
  overall: Step
  /** Todos os momentos antes da entrada são zero? */
  parallel: { stat: number; df: number; p: number } | null
  /** A conta comum, com um efeito só para todos. */
  plain: Step
}
export interface WavesInput { unit: number[]; time: number[]; /** Ausente ou zero: nunca entrou. */ start: (number | null)[]; y: number[] }
export function waves(d: WavesInput, against: 'never' | 'later' | 'auto'): Omit<Waves, 'unit' | 'time' | 'start' | 'outcome' | 'excluded'> {
  const moments = [...new Set(d.time)].sort((a, b) => a - b)
  const T = moments.length
  if (T < 3) throw new ModelError('fewWaves', '')
  const at = new Map(moments.map((v, i) => [v, i]))
  const people = new Map<number, { y: Float64Array; seen: number; g: number }>()
  const last = moments[T - 1]
  d.unit.forEach((u, r) => {
    const s = d.start[r]
    const g = !s || s > last ? 0 : s
    const p = people.get(u) ?? { y: new Float64Array(T).fill(NaN), seen: 0, g }
    if (p.g !== g) throw new ModelError('startChanges', '')
    const k = at.get(d.time[r])!
    if (!Number.isNaN(p.y[k])) throw new ModelError('repeatedMoment', '')
    p.y[k] = d.y[r]; p.seen++
    people.set(u, p)
  })
  const full = [...people.values()].filter((p) => p.seen === T)
  const late = full.filter((p) => !p.g || p.g > moments[0])
  const size = new Map<number, number>()
  for (const p of late) size.set(p.g, (size.get(p.g) ?? 0) + 1)
  const use = late.filter((p) => !p.g || size.get(p.g)! > 1)
  const starts = [...new Set(use.map((p) => p.g))].filter(Boolean).sort((a, b) => a - b)
  const never = use.filter((p) => !p.g).length
  const way = against === 'auto' ? (never >= 5 ? 'never' : 'later') : against
  if (!starts.length) throw new ModelError('noEntry', '')
  if (way === 'never' ? never < 2 : starts.length < 2 && never < 2) throw new ModelError('noneLeft', '')
  const n = use.length
  const inf: Float64Array[] = []
  const cells: Waves['cells'] = []
  for (const g of starts) for (let t = 1; t < T; t++) {
    const now = moments[t]
    // Antes da entrada, compara com o momento anterior; depois, com o último antes dela.
    const base = now < g ? t - 1 : moments.findLastIndex((m) => m < g)
    const change = use.map((p) => p.y[t] - p.y[base])
    const treated = use.map((p) => p.g === g)
    const control = use.map((p) => !p.g || (way === 'later' && p.g > now && p.g !== g))
    const [n1, n0] = [treated, control].map((v) => v.filter(Boolean).length)
    if (n1 < 2 || n0 < 2) continue
    const [m1, m0] = [treated, control].map((v, i) => change.reduce((s, c, r) => s + (v[r] ? c : 0), 0) / [n1, n0][i])
    const IF = Float64Array.from(change, (c, r) => (treated[r] ? (n / n1) * (c - m1) : control[r] ? (-n / n0) * (c - m0) : 0))
    cells.push({ start: g, time: now, ...step(m1 - m0, IF) })
    inf.push(IF)
  }
  const share = new Map(starts.map((g) => [g, use.filter((p) => p.g === g).length / n]))
  /** Média dos efeitos de `keep`, pesando pelo tamanho dos grupos, que também são estimados. */
  const gather = (keep: number[], b: (k: number) => number, IF: (k: number) => Float64Array, g: (k: number) => number): { b: number; IF: Float64Array } => {
    const pg = keep.map((k) => share.get(g(k))!)
    const all = pg.reduce((s, v) => s + v, 0)
    const value = keep.reduce((s, k, i) => s + (pg[i] / all) * b(k), 0)
    const out = new Float64Array(n)
    for (let r = 0; r < n; r++) {
      const own = keep.map((k, i) => (use[r].g === g(k) ? 1 : 0) - pg[i])
      const sum = own.reduce((s, v) => s + v, 0)
      keep.forEach((k, i) => { out[r] += (pg[i] / all) * IF(k)[r] + (own[i] / all - (sum * pg[i]) / (all * all)) * b(k) })
    }
    return { b: value, IF: out }
  }
  const since = (k: number) => at.get(cells[k].time)! - moments.findIndex((m) => m >= cells[k].start)
  const path = [...new Set(cells.map((_, k) => since(k)))].sort((a, b) => a - b).map((e) => {
    const r = gather(cells.flatMap((_, k) => (since(k) === e ? [k] : [])), (k) => cells[k].b, (k) => inf[k], (k) => cells[k].start)
    return { at: e, ...step(r.b, r.IF) }
  })
  const groups = starts.flatMap((g) => {
    const own = cells.flatMap((c, k) => (c.start === g && c.time >= g ? [k] : []))
    if (!own.length) return []
    const IF = new Float64Array(n)
    for (const k of own) for (let r = 0; r < n; r++) IF[r] += inf[k][r] / own.length
    return [{ g, b: own.reduce((s, k) => s + cells[k].b, 0) / own.length, IF }]
  })
  if (!groups.length) throw new ModelError('noneLeft', '')
  const whole = gather(groups.map((_, i) => i), (i) => groups[i].b, (i) => groups[i].IF, (i) => groups[i].g)
  const pre = cells.flatMap((c, k) => (c.time < c.start ? [k] : []))
  let parallel: Waves['parallel'] = null
  // Com poucas unidades para tantos momentos, a conta conjunta inventaria diferenças.
  if (pre.length && pre.length <= n / 10) {
    const V = Float64Array.from({ length: pre.length ** 2 }, (_, m) => { const [a, b] = [inf[pre[Math.floor(m / pre.length)]], inf[pre[m % pre.length]]]; let s = 0; for (let r = 0; r < n; r++) s += a[r] * b[r]; return s / (n * n) })
    const w = wald(pre.map((k) => cells[k].b), V, pre.map((_, i) => i))
    if (w && Number.isFinite(w.stat) && w.stat >= 0) parallel = { stat: w.stat, df: w.df1, p: chiSquareUpper(w.stat, w.df1) }
  }
  return {
    n, moments, never, partial: people.size - full.length, early: full.length - late.length, alone: late.length - use.length, against: way,
    cohorts: groups.map(({ g, b, IF }) => ({ start: g, n: use.filter((p) => p.g === g).length, ...step(b, IF) })),
    cells, path, overall: step(whole.b, whole.IF), parallel, plain: twoWay(use, moments),
  }
}
/** Regressão com efeitos fixos de unidade e de momento, com erros por unidade. */
function twoWay(use: { y: Float64Array; g: number }[], moments: number[]): Step {
  const [n, T] = [use.length, moments.length]
  const centered = (X: Float64Array[]) => {
    const row = X.map((x) => x.reduce((s, v) => s + v, 0) / T)
    const col = moments.map((_, t) => X.reduce((s, x) => s + x[t], 0) / n)
    const all = row.reduce((s, v) => s + v, 0) / n
    return X.map((x, i) => x.map((v, t) => v - row[i] - col[t] + all))
  }
  const D = centered(use.map((p) => Float64Array.from(moments, (m) => (p.g && m >= p.g ? 1 : 0))))
  const Y = centered(use.map((p) => p.y))
  let [dd, dy] = [0, 0]
  D.forEach((x, i) => x.forEach((v, t) => { dd += v * v; dy += v * Y[i][t] }))
  const b = dy / dd
  return step(b, Float64Array.from(use, (_, i) => { let s = 0; for (let t = 0; t < T; t++) s += D[i][t] * (Y[i][t] - b * D[i][t]); return (n * s) / dd }))
}

/** `auto`: compara com quem nunca entrou, se houver ao menos cinco; senão, com quem ainda não entrou. */
export interface WavesOptions extends DataOptions { against: 'auto' | 'never' | 'later' }
export const staggered = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<WavesOptions>): Waves {
    const [u, t, s, y] = ['unit', 'time', 'start', 'outcome'].map((r) => o.variables.findIndex((v) => v.role === r))
    // A célula vazia na data de entrada diz que a unidade nunca entrou.
    const rows = complete(data, [u, t, y])
    const col = (i: number) => rows.map((r) => data[i][r]!)
    return { unit: o.variables[u].name, time: o.variables[t].name, start: o.variables[s].name, outcome: o.variables[y].name, excluded: data[0].length - rows.length, ...waves({ unit: col(u), time: col(t), start: rows.map((r) => data[s][r]), y: col(y) }, o.against) }
  },
} satisfies DataCompute<WavesOptions, Waves>
