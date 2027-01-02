import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { arrows, type ArrowsOptions } from '../src/stats/arrows.ts'
import { mapping, type MappingOptions } from '../src/stats/mapping.ts'
import type { Asked, Variable } from '../src/stats/types.ts'

const { bayes: b, maps: m } = JSON.parse(readFileSync(new URL('./golden/_metodos.json', import.meta.url), 'utf8'))
type Rows = Record<string, number>[]
const columns = (rows: Rows) => Object.keys(rows[0]).map((k) => rows.map((r) => r[k]))
const near = (a: number, c: number, what = '', d = 1e-6) => expect(Math.abs(a - c), `${what}: ${a} contra ${c}`).toBeLessThan(d * (1 + Math.abs(c)))

describe('rede de setas, contra o bnlearn', () => {
  const run = (rows: Rows, samples: number, levels: boolean, roles: Record<string, string> = {}) => {
    const data = columns(rows)
    const variables: Variable[] = Object.keys(rows[0]).map((name, i) => ({ name, role: roles[name] ?? 'items', ...(levels ? { levels: [...new Set(data[i])].sort().map((v) => 'abcdef'[v]) } : {}) }))
    const o: Asked<ArrowsOptions> = { roles: {}, samples, seed: 3, variables }
    return arrows.finish(null as never, data, o, arrows.chunk(null as never, data, o, 1, samples))
  }
  const links = (r: ReturnType<typeof run>, sure = false) => r.arcs.filter((a) => !sure || a.sure).map((a) => [r.names[a.from], r.names[a.to]].join('>')).sort()
  const same = (a: string[][]) => a.map((v) => v.join('>')).sort()
  const loose = (v: string[]) => v.map((x) => x.split('>').sort().join('-')).sort()
  it.each([['categorias', 'lt', 'score1', 'arcs1', 'sure1', 'boot1', true], ['números', 'gt', 'score2', 'arcs2', 'sure2', 'boot2', false]] as const)('%s', (_, d, score, arcs, sure, boot, levels) => {
    const r = run(b[d], 100, levels)
    near(r.score, b[score], 'nota')
    expect(loose(links(r))).toEqual(loose(same(b[arcs])))
    expect(links(r, true)).toEqual(same(b[sure]))
    for (const a of r.arcs) { const e = b[boot].find((x: { from: string; to: string }) => x.from === r.names[a.from] && x.to === r.names[a.to]); expect(Math.abs(a.strength - e.strength)).toBeLessThan(0.12); expect(Math.abs(a.direction - e.direction)).toBeLessThan(0.15) }
  })
  it('respeita o que vem antes', () => { const r = run(b.lt, 0, true, { E: 'first' }); near(r.score, b.score3, 'nota'); expect(r.arcs.every((a) => r.names[a.to] !== 'E')).toBe(true) })
})
describe('mapas', () => {
  const run = (rows: Rows, map: MappingOptions['map'], distance: MappingOptions['distance'], variables: Variable[]) => mapping.finish(null as never, columns(rows), { roles: {}, map, distance, variables } as Asked<MappingOptions>)
  /** O sinal de cada dimensão é livre. */
  const plane = (got: number[][], want: number[][], d = 1e-6) => {
    expect(got.length).toBe(want.length)
    for (const z of [0, 1]) { const s = Math.sign(got.reduce((a, v, i) => a + v[z] * want[i][z], 0)); got.forEach((v, i) => near(v[z], s * want[i][z], `dimensão ${z + 1}, ponto ${i + 1}`, d)) } }
  const tea = (names: string[]): [Rows, Variable[]] => [m.tea.map((r: Record<string, number>) => Object.fromEntries(names.map((k) => [k, r[k]]))), names.map((name) => ({ name, role: 'items', levels: m.levels[name] }))]
  it('duas perguntas, contra o FactoMineR', () => {
    const [rows, v] = tea(['SPC', 'price'])
    const r = run(rows, 'pair', 'euclid', v)
    r.roots.forEach((x, i) => near(x.value, m.ca.eig[i], 'variação'))
    const A = r.spots.filter((x) => x.group === 'SPC')
    plane(A.map((x) => x.at), m.ca.rows); plane(r.spots.filter((x) => x.group === 'price').map((x) => x.at), m.ca.cols)
    A.forEach((x, i) => { near(x.shown!, m.ca.cos2[i], 'mostrado'); near(x.share![0], m.ca.contrib[i][0], 'parte'); near(x.share![1], m.ca.contrib[i][1], 'parte') })
    near(r.test!.stat, m.ca.chi)
  })
  it('várias perguntas, contra o FactoMineR', () => {
    const [rows, v] = tea(['How', 'how', 'where', 'price', 'SPC'])
    const r = run(rows, 'many', 'euclid', v)
    r.roots.forEach((x, i) => { near(x.value, m.mca.eig[i], 'variação'); near(x.share, m.mca.share[i], 'parte corrigida') })
    plane(r.spots.map((x) => x.at), m.mca.xy)
    r.spots.forEach((x, i) => { near(x.shown!, m.mca.cos2[i], 'mostrado'); near(x.share![0], m.mca.contrib[i][0], 'parte') })
  })
  it('casos pelas distâncias, contra o cmdscale', () => {
    const cars: Rows = m.cars.map(({ _row, ...x }: Record<string, number>) => (void _row, x))
    const v = Object.keys(cars[0]).map((name) => ({ name, role: 'items' }))
    const r = run(cars, 'cases', 'euclid', v)
    plane(r.spots.map((x) => x.at), m.mds); plane(run(cars, 'cases', 'city', v).spots.map((x) => x.at), m.city)
    r.roots.slice(0, 5).forEach((x, i) => near(x.value, m.eig[i], 'variação'))
    const cities = m.euro[0].map((_: number, i: number) => `c${i}`)
    const e = run(m.euro.map((x: number[]) => Object.fromEntries(x.map((d, i) => [cities[i], d]))), 'cases', 'ready', cities.map((name: string) => ({ name, role: 'items' })))
    plane(e.spots.map((x) => x.at), m.europe, 1e-5)
    expect(e.stress).toBeLessThan(0.2)
  })
})
