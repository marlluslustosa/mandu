import { describe, expect, it } from 'vitest'
import { RRandom } from '../src/core/rng.ts'
import { impute, joint, pool } from '../src/stats/imputation.ts'
import { regression, type RegressionOptions } from '../src/stats/regression.ts'

const rng = new RRandom(5)
const z = () => Math.sqrt(-2 * Math.log(rng.uniform())) * Math.cos(2 * Math.PI * rng.uniform())
/** Quem tem x alto responde menos ao resto: tirar os casos distorce a conta. */
const people = Array.from({ length: 500 }, () => {
  const x = z()
  const w = 0.6 * x + 0.8 * z()
  const g = x + z() > 0.8 ? 2 : z() > 0 ? 1 : 0
  const y = 1 + 0.5 * x + 0.4 * w + [0, 0.5, 1][g] + z()
  const c = y + z() > 1.5 ? 1 : 0
  const gone = (k: number) => rng.uniform() < 1 / (1 + Math.exp(k - 1.2 * x))
  return { y: gone(1.6) ? null : y, x, w: gone(1.8) ? null : w, g: gone(2.4) ? null : g, c }
})
const names = ['y', 'x', 'w', 'g', 'c'] as const
const col = Object.fromEntries(names.map((k) => [k, people.map((p) => p[k])])) as Record<(typeof names)[number], (number | null)[]>
const levels = ['g0', 'g1', 'g2']
const ask = (outcome: 'y' | 'c', seed: number, more: Partial<RegressionOptions> = {}) => {
  const v = [{ name: outcome, role: 'outcome', ...(outcome === 'c' ? { levels: ['não', 'sim'] } : {}) }, { name: 'x', role: 'predictors' }, { name: 'w', role: 'predictors' }, { name: 'g', role: 'predictors', levels }]
  const data = v.map((k) => col[k.name as 'y'])
  const o = { roles: {}, type: 'auto', samples: 0, seed, blanks: 'multiple', variables: v, ...more } as never
  return regression.finish(null as never, data, o, regression.chunk(null as never, data, o, 1, regression.total(o)))
}
describe('imputação múltipla', () => {
  it('só troca o que estava em branco, por valores que existem', () => {
    const v = [{ name: 'y', role: 'a' }, { name: 'x', role: 'a' }, { name: 'g', role: 'a', levels }]
    const data = [col.y, col.x, col.g]
    const full = impute(data, v, new RRandom(1))!
    full.forEach((c, i) => { const own = new Set(data[i]); c.forEach((x, r) => { if (data[i][r] !== null) expect(x).toBe(data[i][r]); else expect(own.has(x)).toBe(true) }) })
    expect(impute(data, v, new RRandom(1))).toEqual(full)
  })
  it('junta as cópias pelas regras de Rubin, com os graus de liberdade do mice', () => {
    // Referência: mice::pool.scalar(b, v, n = 60, k = 4).
    const [b, v] = [[0.5, 0.62, 0.41, 0.55, 0.48, 0.7], [0.01, 0.012, 0.011, 0.009, 0.013, 0.01]]
    const p = pool(b, v, 56)
    expect(p.b).toBeCloseTo(0.5433333333, 9)
    expect(p.se ** 2).toBeCloseTo(0.0234644444, 9)
    expect(p.df).toBeCloseTo(10.2051244482, 8)
    expect(p.lost).toBeCloseTo(0.6082346552, 8)
    // Estatística D1 de Li, Raghunathan e Rubin, pela fórmula, no R.
    const other = [0.1, 0.3, 0.2, 0.15, 0.05, 0.25]
    expect(joint(b.map((x, i) => [x, other[i]]), v.map((x) => Float64Array.from([x, 0.003, 0.003, 0.02])))!.stat).toBeCloseTo(7.67738335206, 8)
  })
  it('chega perto do mice, e longe de quem só tira os casos', () => {
    // Referência: mice com 100 cópias e os mesmos dados; cada linha traz o coeficiente e o erro-padrão.
    const close = (r: ReturnType<typeof ask>, want: [number, number][]) => r.imputed!.equations[0].terms.forEach((x, i) => {
      expect(Math.abs(x.b - want[i][0])).toBeLessThan(0.35 * want[i][1])
      expect(Math.abs(x.se / want[i][1] - 1)).toBeLessThan(0.2)
    })
    const r = ask('y', 1)
    close(r, [[1.0403, 0.0805], [0.5285, 0.0708], [0.4663, 0.061], [0.529, 0.1101], [0.9021, 0.1433]])
    close(ask('c', 1), [[-0.5952, 0.1956], [1.0104, 0.1824], [0.502, 0.149], [0.3065, 0.2739], [1.0665, 0.323]])
    expect(r.imputed).toMatchObject({ n: 500, copies: 20, failed: 0, blanks: [{ variable: 'y' }, { variable: 'w' }, { variable: 'g' }] })
    expect(Math.abs(r.imputed!.r2 - 0.595)).toBeLessThan(0.03)
    expect(r.equations[0].terms[1].b).toBeCloseTo(0.396, 3)
  })
  it('sem nada em branco, é a regressão de sempre', () => {
    const v = [{ name: 'c', role: 'outcome', levels: ['não', 'sim'] }, { name: 'x', role: 'predictors' }]
    const data = [col.c, col.x]
    const o = { roles: {}, type: 'auto', samples: 0, seed: 1, blanks: 'multiple', variables: v } as never
    expect(regression.finish(null as never, data, o, regression.chunk(null as never, data, o, 1, 20)).imputed).toBeUndefined()
  })
})
