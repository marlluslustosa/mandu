import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { describeColumns, MOST_DOTS, type Part } from '../src/stats/describe.ts'

const g = JSON.parse(readFileSync(new URL('./golden/_descritivas.json', import.meta.url), 'utf8'))
const run = (names: string[], group: boolean) => describeColumns.finish(undefined as never, [...names.map((k) => g.dados[k]), ...(group ? [g.dados.grupo] : [])], {
  roles: {}, variables: [...names.map((name) => ({ name, role: 'columns' })), ...(group ? [{ name: 'grupo', role: 'group' }] : [])],
} as never)
const same = (p: Part, r: Record<string, never>) => {
  const s = p.summary!
  const near = (a: number[], b: number[]) => a.forEach((v, i) => expect(Math.abs(v - b[i])).toBeLessThan(1e-6 * Math.max(1, Math.abs(b[i]))))
  near([p.n, s.mean, s.sd, s.low, s.high], [r.n, r.media, r.dp, ...(r.ic as number[])])
  near([s.min, s.q1, s.median, s.q3, s.max, s.skewness, s.kurtosis], [...(r.quartis as number[]), r.assimetria, r.curtose])
  near(p.shape!.density.map((q) => q[1]), r.densidade)
  near([...p.shape!.whisker, p.shape!.beyond], [...(r.traco as number[]), r.alem])
}
it('medidas, densidade e caixa iguais às do R, no conjunto e por grupo', () => {
  const [torta, escala] = run(['torta', 'escala'], true).columns
  same(torta.whole, g.torta)
  same(escala.whole, g.escala)
  torta.parts.forEach((p, i) => same(p, g.por_grupo[i]))
  expect(torta.missing).toBe(2)
  expect(escala).toMatchObject({ as: 'scale', levels: ['1', '2', '3', '4', '5', '6', '7'] })
  expect(escala.whole.answers).toEqual(g.respostas)
})
it('faixas do histograma contam todos os casos, como hist() do R', () => {
  const [c] = run(['torta'], false).columns
  const { counts } = c.whole.shape!
  expect(counts.reduce((a, b) => a + b)).toBe(c.whole.n)
  const times = c.bins!.width / 5
  expect(Number.isInteger(times) && c.bins!.from === 0).toBe(true)
  expect(counts).toEqual(counts.map((_, i) => g.faixas_5.slice(i * times, (i + 1) * times).reduce((a: number, b: number) => a + b, 0)))
  expect(c.whole.shape!.dots).toHaveLength(MOST_DOTS)
  expect(c.whole.shape!.dots.at(-1)).toBe(c.whole.summary!.max)
})
it('coluna constante ou grupo pequeno não inventa medidas', () => {
  const r = describeColumns.finish(undefined as never, [[2, 2, 2, 2, 5], [0, 0, 0, 0, 1]], { roles: {}, variables: [{ name: 'x', role: 'columns' }, { name: 'g', role: 'group' }] } as never)
  expect(r.columns[0].parts.map((p) => p.summary)).toEqual([undefined, undefined])
  expect(r.columns[0].parts.map((p) => p.answers)).toEqual([[4, 0, 0, 0], [0, 0, 0, 1]])
})
