import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { mixture, synthetic, type Synthetic } from '../src/stats/synthetic.ts'

const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/examples/${f}.json`, import.meta.url), 'utf8')).columns as { name: string; text?: string[]; values?: (number | null)[]; numbers?: (number | null)[] }[]
function run(file: string, unit: string, outcome: string, covariates: string[], place: string, since: string, apart: string[] = [], change?: (rows: (string | number | null)[][]) => void): Synthetic {
  const all = read(file)
  const own = (name: string) => { const c = all.find((x) => x.name === name)!; return [...(c.text ?? Object.entries(c).find(([k, v]) => k !== 'name' && Array.isArray(v))![1] as (number | null)[])] }
  const names = [outcome, unit, 'year', ...covariates]
  const cols = names.map(own)
  change?.(cols)
  const levels = [...new Set(cols[1] as string[])].sort((a, b) => a.localeCompare(b))
  const variables = names.map((name, i) => ({ name, role: ['outcome', 'unit', 'time'][i] ?? 'covariates', ...(i === 1 ? { levels } : {}) }))
  const data = cols.map((c, i) => (i === 1 ? c.map((x) => levels.indexOf(x as string)) : c))
  const ask = [null, data, { roles: {}, variables, place, since, apart }] as never as [never, never, never]
  return synthetic.finish(...ask, synthetic.chunk(...ask, 1, 24))
}
const weights = (r: Synthetic) => Object.fromEntries(r.donors.filter((d) => d.weight > 0.001).map((d) => [d.name, d.weight]))

it('o caso da Califórnia dá os mesmos números do pacote Synth do R', () => {
  // Synth::synth com custom.v = variância de cada ano; erro quadrático 2,7439 e efeito -19,513 no R.
  const r = run('smoking', 'state', 'packs', [], 'California', '1989')
  expect(r.error.before ** 2).toBeCloseTo(2.744, 1)
  expect(r.effect.mean).toBeCloseTo(-19.51, 1)
  const w = weights(r)
  for (const [k, v] of Object.entries({ Utah: 0.394, Montana: 0.232, Nevada: 0.205, Connecticut: 0.109, 'New Hampshire': 0.045, Colorado: 0.015 })) expect(w[k], k).toBeCloseTo(v, 2)
  expect(r.rank).toBe(3); expect(r.p).toBeCloseTo(3 / 39, 10)
  expect(r.placebos).toHaveLength(38)
  expect(r.without).toHaveLength(Object.keys(w).length)
  expect(r.early!.since).toBeLessThan(1989)
})
it('o caso do País Basco é parecido com o publicado: Madri e Catalunha ou ilhas, com perda perto de 10%', () => {
  const r = run('basque', 'region', 'gdp', [], 'País Vasco', '1970')
  expect(r.effect.share!).toBeGreaterThan(-0.13); expect(r.effect.share!).toBeLessThan(-0.08)
  expect(weights(r).Madrid).toBeCloseTo(0.483, 2)
})
it('lugar tirado da comparação e lugar sem um ano ficam de fora, e a conta muda', () => {
  const r = run('smoking', 'state', 'packs', [], 'California', '1989', ['Utah'], (c) => { const i = c[1].findIndex((s, j) => s === 'Nevada' && c[2][j] === 1980); c[0][i] = null })
  expect(r.donors.map((d) => d.name)).not.toContain('Utah'); expect(r.donors.map((d) => d.name)).not.toContain('Nevada')
  expect(r.left.partial).toBe(1); expect(r.left.apart).toEqual(['Utah'])
  expect(r.donors).toHaveLength(36)
})
it('um efeito posto de propósito é encontrado, e a escala do resultado não muda os pesos', () => {
  const base = run('smoking', 'state', 'packs', [], 'Ohio', '1989')
  const plus = run('smoking', 'state', 'packs', [], 'Ohio', '1989', [], (c) => c[1].forEach((s, i) => { if (s === 'Ohio' && Number(c[2][i]) >= 1989) c[0][i] = Number(c[0][i]) + 50 }))
  expect(plus.effect.mean - base.effect.mean).toBeCloseTo(50, 6)
  expect(plus.p).toBeLessThan(0.06)
  const scaled = run('smoking', 'state', 'packs', [], 'Ohio', '1989', [], (c) => c[0].forEach((v, i) => { c[0][i] = Number(v) * 1000 }))
  expect(scaled.effect.mean / 1000).toBeCloseTo(base.effect.mean, 4)
  expect(scaled.p).toBe(base.p)
})
it('os pesos são positivos, somam um, e chegam ao ponto mais perto', () => {
  let seed = 7
  const u = () => (seed = (seed * 48271) % 2147483647) / 2147483647 - 0.5
  for (let round = 0; round < 40; round++) {
    const points = Array.from({ length: 2 + (round % 9) }, () => Float64Array.from({ length: 4 }, () => u() + (round % 2) * 0.4))
    const w = [...mixture(points)]
    expect(w.every((x) => x >= 0)).toBe(true)
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10)
    const at = Array.from(points[0], (_, j) => points.reduce((s, p, i) => s + w[i] * p[j], 0))
    const own = at.reduce((s, v) => s + v * v, 0)
    // No ponto de menor norma, nenhum canto fica do lado de cá.
    for (const p of points) expect(p.reduce((s, v, j) => s + v * at[j], 0)).toBeGreaterThan(own - 1e-9)
  }
})
it('sem lugar, sem passado ou sem vizinhos, diz o motivo', () => {
  expect(() => run('smoking', 'state', 'packs', [], 'Lisboa', '1989')).toThrow()
  expect(() => run('smoking', 'state', 'packs', [], 'California', '1971')).toThrow()
})
