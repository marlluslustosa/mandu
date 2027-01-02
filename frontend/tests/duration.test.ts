import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { durations, shapes } from '../src/stats/duration.ts'

const g = JSON.parse(readFileSync('tests/golden/_duracao.json', 'utf8'))
test('curvas com forma conhecida: os mesmos números do survreg', () => {
  const d = g.data as { time: number; status: number; age: number; sex: number; 'ph.ecog': number }[]
  const col = [{ name: 'age', x: d.map((r) => r.age) }, { name: 'sex', level: '2', reference: '1', x: d.map((r) => +(r.sex === 2)) }, { name: 'ecog', x: d.map((r) => r['ph.ecog']) }]
  for (const s of shapes) {
    const r = durations(s, col, d.map((r) => r.time), d.map((r) => +(r.status === 2)), 't')
    expect(r.models.find((m) => m.shape === s)!.logLik).toBeCloseTo(g[s].ll, 4)
    ;[r.constant, ...r.terms].forEach((x, i) => { expect(x.b).toBeCloseTo(g[s].b[i], 3); expect(x.se).toBeCloseTo(g[s].se[i], 3) })
    if (r.extra !== null) expect(r.extra).toBeCloseTo(g[s].s, 4)
  }
  expect(durations('auto', col, d.map((r) => r.time), d.map((r) => +(r.status === 2)), 't').shape).toBe('weibull')
})
