import { studentCritical } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { describeColumns, type Part } from './describe.ts'
import { leastSquares } from './fit.ts'
import { shownAs, type Asked, type DataCompute, type DataOptions } from './types.ts'
import { average, total, varianceOf, weighing } from './weights.ts'

export type ChartKind = 'hist' | 'rain' | 'bars' | 'means' | 'scatter' | 'line'
export type Palette = 'mandu' | 'vivid' | 'safe' | 'gray'
export interface ChartOptions extends DataOptions {
  type: 'auto' | ChartKind
  /** Reta de tendência na dispersão. */
  trend: 'line' | 'none'
  palette: Palette
  /** Cor do primeiro grupo, ou de tudo quando não há grupos. Vazia usa a da paleta. */
  color: string
}
export interface Spot { mean: number; low: number; high: number; n: number }
export interface Chart {
  type: ChartKind
  x: string; y?: string; group?: string
  n: number; excluded: number
  colors: string[]
  /** Histograma, raincloud e barras de respostas: uma parte por grupo. */
  shape?: { as: 'category' | 'scale' | 'number'; rows: { name: string; part: Part }[]; levels?: string[]; bins?: { from: number; width: number } }
  /** Médias de y em cada resposta de x, uma série por grupo. */
  means?: { levels: string[]; /** Posição de cada resposta, quando x é um número. */ at?: number[]; series: { name: string; spots: (Spot | null)[] }[] }
  /** Um ponto por caso; com muitos, uma parte bem espalhada deles. */
  cloud?: { shown: number; series: { name: string; points: [number, number][]; fit?: { from: [number, number]; to: [number, number]; r: number; n: number } }[] }
}

/**
 * Conferidas para daltonismo entre vizinhas. O marcador e o traço também mudam
 * de um grupo para o outro: a cor nunca é a única pista.
 */
export const PALETTES: Record<Palette, string[]> = {
  mandu: ['#007c9e', '#dd7a1f', '#6a4c93', '#5f9e3a', '#c23b52', '#3f7fc4'],
  vivid: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'],
  safe: ['#0072b2', '#e69f00', '#009e73', '#cc79a7', '#d55e00', '#56b4e9'],
  gray: ['#2b2b2b', '#8c8c8c', '#5a5a5a', '#b5b5b5', '#737373', '#a0a0a0'],
}
export const MOST_COLORS = 6
export const colorsOf = (o: Pick<ChartOptions, 'palette' | 'color'>): string[] => {
  const base = PALETTES[o.palette] ?? PALETTES.mandu
  return /^#[0-9a-f]{6}$/i.test(o.color) ? [o.color, ...base.filter((c) => c.toLowerCase() !== o.color.toLowerCase())].slice(0, MOST_COLORS) : base
}
const MOST_POINTS = 1500
const MOST_LEVELS = 30

/** O que cabe desenhar com estas colunas, a melhor escolha primeiro. `few`: x tem poucas respostas ou é categoria. */
export function kindsFor(x: { words: boolean; few: boolean }, y?: boolean): ChartKind[] {
  if (!y) return x.words ? ['bars'] : x.few ? ['bars', 'hist', 'rain'] : ['hist', 'rain']
  return x.words ? ['means', 'rain', 'line'] : x.few ? ['means', 'line', 'rain', 'scatter'] : ['scatter']
}

export const chart = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(spec, data, o: Asked<ChartOptions>): Chart {
    const find = (role: string) => o.variables.findIndex((v) => v.role === role)
    const [x, y, g] = [find('x'), find('y'), find('group')]
    if (x < 0) throw new ModelError('variables', 'faltam variáveis')
    const [vx, vy, vg] = [o.variables[x], o.variables[y], o.variables[g]]
    const used = data[x].flatMap((_, r) => ([x, y, g].every((c) => c < 0 || data[c][r] !== null) ? [r] : []))
    if (used.length < 3) throw new ModelError('tooFewRows', '')
    const distinct = (c: number) => [...new Set(used.map((r) => data[c][r]!))].sort((a, b) => a - b)
    const seen = distinct(x)
    const kinds = kindsFor({ words: !!vx.levels, few: seen.length <= 12 }, y >= 0)
    const type = o.type !== 'auto' && kinds.includes(o.type) ? o.type : kinds[0]
    const groups = g < 0 ? [] : distinct(g)
    if (groups.length > MOST_COLORS) throw new ModelError('levels', vg.name)
    const w = weighing(o, used)
    const base = { type, x: vx.name, ...(vy ? { y: vy.name } : {}), ...(vg ? { group: vg.name } : {}), n: total(w, used.length), excluded: data[x].length - used.length, colors: colorsOf(o) }

    if (type === 'hist' || type === 'rain' || type === 'bars') {
      // Com y, a distribuição é a de y em cada resposta de x.
      const [own, by] = y >= 0 ? [y, x] : [x, g]
      if (y >= 0 && seen.length > 12) throw new ModelError('levels', vx.name)
      const columns = by < 0 ? [own] : [own, by]
      const r = describeColumns.finish(spec, columns.map((c) => used.map((i) => data[c][i])), {
        roles: {}, variables: columns.map((c, i) => ({ ...o.variables[c], role: i ? 'group' : 'columns' })), ...(o.w ? { w: used.map((i) => o.w![i]), weight: o.weight } : {}),
      })
      const [c] = r.columns
      if (type !== 'bars' && !c.whole.shape) throw new ModelError('zeroVariance', c.name)
      return { ...base, shape: { as: type === 'bars' ? c.as : 'number', rows: r.group ? r.group.levels.map((name, i) => ({ name, part: c.parts[i] })) : [{ name: '', part: c.whole }], ...(c.levels ? { levels: c.levels } : {}), ...(c.bins ? { bins: c.bins } : {}) } }
    }
    const series = (groups.length ? groups : [null]).map((v) => ({ name: v === null ? '' : shownAs(vg, v), at: used.flatMap((r, i) => (v === null || data[g][r] === v ? [i] : [])) }))
    const Y = Float64Array.from(used, (r) => data[y][r]!)
    if (type === 'scatter') {
      const step = Math.max(1, used.length / MOST_POINTS)
      let shown = 0
      return {
        ...base, cloud: {
          series: series.map(({ name, at }) => {
            // Espalha a escolha pela base: a mesma em todo lugar, sem sorteio.
            const pick = step === 1 ? at : Array.from({ length: Math.ceil(at.length / step) }, (_, k) => at[Math.floor(k * step)])
            shown += pick.length
            const X = Float64Array.from(at, (i) => data[x][used[i]]!)
            const own = Float64Array.from(at, (i) => Y[i])
            const by = w && Float64Array.from(at, (i) => w[i])
            const f = o.trend === 'none' || at.length < 3 ? null : leastSquares([new Float64Array(at.length).fill(1), X], own, by)
            const whole = total(by, at.length)
            const [a, b] = [Math.min(...X), Math.max(...X)]
            const spread = varianceOf(own, by) * (whole - 1)
            return {
              name, points: pick.map((i): [number, number] => [data[x][used[i]]!, Y[i]]),
              ...(f ? { fit: { from: [a, f.b[0] + f.b[1] * a] as [number, number], to: [b, f.b[0] + f.b[1] * b] as [number, number], r: spread ? Math.sign(f.b[1]) * Math.sqrt(Math.max(0, 1 - f.rss / spread)) : 0, n: whole } } : {}),
            }
          }),
          shown,
        },
      }
    }
    if (seen.length > MOST_LEVELS) throw new ModelError('levels', vx.name)
    return {
      ...base, means: {
        levels: seen.map((v) => shownAs(vx, v)), ...(vx.levels ? {} : { at: seen }),
        series: series.map(({ name, at }) => ({
          name, spots: seen.map((v): Spot | null => {
            const own = at.filter((i) => data[x][used[i]] === v)
            const by = w && own.map((i) => w[i])
            const n = total(by, own.length)
            if (!own.length) return null
            const values = own.map((i) => Y[i])
            const mean = average(values, by)
            const half = own.length > 1 && n > 1 ? studentCritical(0.05, n - 1) * Math.sqrt(varianceOf(values, by, mean) / n) : 0
            return { mean, low: mean - half, high: mean + half, n }
          }),
        })),
      },
    }
  },
} satisfies DataCompute<ChartOptions, Chart>
