import { describe, expect, it } from 'vitest'
import { translator } from '../src/i18n.ts'
import type { Dataset } from '../src/model/types.ts'
import { freeSvg } from '../src/report/FreeChart.tsx'
import { shapeFigures } from '../src/report/ShapeChart.tsx'
import { chart, colorsOf, kindsFor, PALETTES, type ChartOptions } from '../src/stats/chart.ts'
import { chartSection } from '../src/stats/chart.report.ts'
import { gather } from '../src/stats/columns.ts'
import { runScript } from '../src/stats/index.ts'

const t = translator('pt')
const N = 60
const x = Array.from({ length: N }, (_, i) => (i === 7 ? null : (i * 37) % 61))
const y = Array.from({ length: N }, (_, i) => ((i * 37) % 61) * 2 + ((i * 13) % 7))
const d: Dataset = {
  revision: 'r', name: 'd', rows: N, missingCodes: [],
  columns: [
    { name: 'x', kind: 'number', values: x }, { name: 'y', kind: 'number', values: y }, { name: 'few', kind: 'number', values: y.map((_, i) => 1 + (i % 4)) },
    { name: 'g', kind: 'text', values: y.map((_, i) => ['a', 'b', 'c'][i % 3]) }, { name: 'w', kind: 'number', values: y.map((_, i) => 1 + (i % 3)) },
  ],
}
const make = (o: Partial<ChartOptions>) => {
  const full = { type: 'auto', trend: 'line', palette: 'mandu', color: '', ...o, roles: { x: [], y: [], group: [], ...o.roles } } as ChartOptions
  const { variables, data, more } = gather(d, full)
  return { o: full, r: chart.finish(null as never, data, { ...full, ...more, variables }) }
}
describe('montar um gráfico', () => {
  it('escolhe o tipo pelas colunas', () => {
    expect(make({ roles: { x: ['x'] } }).r.type).toBe('hist')
    expect(make({ roles: { x: ['g'] } }).r.type).toBe('bars')
    expect(make({ roles: { x: ['x'], y: ['y'] } }).r.type).toBe('scatter')
    expect(make({ roles: { x: ['g'], y: ['y'] } }).r.type).toBe('means')
    // Um tipo que não cabe nas colunas dá lugar ao recomendado.
    expect(make({ type: 'scatter', roles: { x: ['g'], y: ['y'] } }).r.type).toBe('means')
    expect(kindsFor({ words: true, few: true }, true)).not.toContain('scatter')
  })
  it('a reta e as médias são as dos dados', () => {
    const { r } = make({ roles: { x: ['x'], y: ['y'] } })
    expect([r.n, r.excluded, r.cloud!.shown]).toEqual([59, 1, 59])
    const rows = x.flatMap((v, i) => (v === null ? [] : [[v, y[i]]]))
    const [mx, my] = [0, 1].map((k) => rows.reduce((s, q) => s + q[k], 0) / rows.length)
    const [sxy, sxx, syy] = rows.reduce(([a, b, c], [p, q]) => [a + (p - mx) * (q - my), b + (p - mx) ** 2, c + (q - my) ** 2], [0, 0, 0])
    const fit = r.cloud!.series[0].fit!
    expect((fit.to[1] - fit.from[1]) / (fit.to[0] - fit.from[0])).toBeCloseTo(sxy / sxx, 10)
    expect(fit.r).toBeCloseTo(sxy / Math.sqrt(sxx * syy), 10)
    const own = y.filter((_, i) => i % 3 === 1)
    expect(make({ roles: { x: ['g'], y: ['y'] } }).r.means!.series[0].spots[1]!.mean).toBeCloseTo(own.reduce((a, b) => a + b, 0) / own.length, 10)
    expect(make({ trend: 'none', roles: { x: ['x'], y: ['y'] } }).r.cloud!.series[0].fit).toBeUndefined()
  })
  it('o peso vale na média', () => {
    const { r } = make({ roles: { x: ['g'], y: ['y'] }, weight: { column: 'w', kind: 'count' } })
    const at = y.flatMap((v, i) => (i % 3 === 2 ? Array<number>(1 + (i % 3)).fill(v) : []))
    expect(r.means!.series[0].spots[2]).toMatchObject({ n: at.length, mean: expect.closeTo(at.reduce((a, b) => a + b, 0) / at.length, 10) })
  })
  it('a cor escolhida vem primeiro, e a paleta completa os grupos', () => {
    expect(colorsOf({ palette: 'gray', color: '' })).toEqual(PALETTES.gray)
    expect(colorsOf({ palette: 'mandu', color: '#ff0000' })).toEqual(['#ff0000', ...PALETTES.mandu.slice(0, 5)])
    expect(colorsOf({ palette: 'mandu', color: 'red' })).toEqual(PALETTES.mandu)
  })
  it.each<Record<string, string[]>>([
    { x: ['x'] }, { x: ['x'], group: ['g'] }, { x: ['g'] }, { x: ['g'], group: ['few'] }, { x: ['g'], y: ['y'] }, { x: ['few'], y: ['y'], group: ['g'] }, { x: ['x'], y: ['y'], group: ['g'] },
  ])('todo tipo que cabe sai desenhado, com a cor e sem número quebrado: %o', (roles) => {
    const words = roles.x[0] === 'g'
    for (const type of kindsFor({ words, few: roles.x[0] !== 'x' }, 'y' in roles)) {
      const { r, o } = make({ type, color: '#aa1177', roles })
      expect(r.type).toBe(type)
      const s = chartSection(r, t)
      const all = [...shapeFigures(s, 'pt'), ...(s.charts ?? []).map((k) => freeSvg(k, 'pt'))]
      expect(all).toHaveLength(1)
      expect(all[0].svg).toContain('#aa1177')
      expect(all[0].svg).not.toMatch(/NaN|Infinity|undefined/)
      expect(runScript('chart', r, o, d, t)).toContain('ggplot(d, aes(')
    }
  })
})
