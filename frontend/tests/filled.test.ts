import { describe, expect, it } from 'vitest'
import { RRandom } from '../src/core/rng.ts'
import { dataComputes, type DataAnalysisId } from '../src/stats/compute.ts'
import type { Filled } from '../src/stats/filled.ts'
import { joint, merged } from '../src/stats/imputation.ts'

const rng = new RRandom(5)
const z = () => Math.sqrt(-2 * Math.log(rng.uniform())) * Math.cos(2 * Math.PI * rng.uniform())
const people = Array.from({ length: 240 }, () => {
  const x = z(); const g = x + z() > 0.8 ? 2 : z() > 0 ? 1 : 0; const c = x + z() > 0 ? 1 : 0
  const y = 1 + 0.5 * x + [0, 0.3, 0.9][g] + 0.2 * c + z()
  const y2 = 0.3 + 0.7 * y + 0.6 * z(); const y3 = 0.5 + 0.6 * y2 + 0.4 * c + 0.7 * z()
  const gone = (k: number) => rng.uniform() < 1 / (1 + Math.exp(k - 1.2 * x))
  const p = { y: gone(1.8) ? null : y, y2: gone(2) ? null : y2, y3: gone(2.2) ? null : y3, x, g: gone(2.4) ? null : g, c: gone(2.6) ? null : c }
  return { ...p, k: p.g === null ? null : p.g === 2 ? 1 : 0 }
})
type Name = keyof (typeof people)[number]
const levels: Partial<Record<Name, string[]>> = { g: ['g0', 'g1', 'g2'], c: ['c0', 'c1'], k: ['k0', 'k1'] }
interface Runner { total(o: unknown): number; chunk(s: null, d: unknown, o: unknown, a: number, b: number): Float64Array; finish(s: null, d: unknown, o: unknown, r: Float64Array): { filled?: Filled } }
const run = (id: DataAnalysisId, roles: Record<string, Name[]>, more: object = {}, rows = people) => {
  const variables = Object.entries(roles).flatMap(([role, v]) => v.map((name) => ({ name, role, ...(levels[name] ? { levels: levels[name] } : {}) })))
  const data = variables.map((v) => rows.map((p) => p[v.name]))
  const o = { roles, seed: 1, blanks: 'multiple', variables, ...more }
  const f = dataComputes[id] as unknown as Runner
  return f.finish(null, data, o, f.chunk(null, data, o, 1, f.total(o)))
}
const find = (r: { filled?: Filled }, block: string, ...of: string[]) => r.filled!.rows.find((x) => x.block === block && x.of.join() === of.join())!

describe('respostas em branco preenchidas, fora da regressão', () => {
  // As mesmas 20 cópias foram gravadas e reunidas no R: mice::pool.scalar, mitml::testModels e as fórmulas D1 e D2 do mitml.
  it('comparação de médias, como no R', () => {
    const w = find(run('compare', { outcomes: ['y'], group: ['g'], helpers: ['x'] }, { test: 'welch' }), 'pairs', 'g2', 'g1')
    ;[w.value, w.low!, w.high!, w.lost!].forEach((v, i) => expect(v).toBeCloseTo([1.189115, 0.7268346, 1.6513955, 0.3342919][i], 6))
    const r = run('compare', { outcomes: ['y'], group: ['g'], helpers: ['x'] }, { test: 'classic' })
    const f = find(r, 'terms', 'g')
    expect(f.value).toBeCloseTo(31.9706997, 5)
    expect(f.f![1]).toBeCloseTo(156.4294779, 4)
    expect(find(r, 'pairs', 'g2', 'g0').value).toBeCloseTo(1.6250359, 6)
    expect(r.filled).toMatchObject({ n: 240, copies: 20, failed: 0, helpers: ['x'], turns: 10 })
  })
  it('sem preencher, o valor ao lado é o da própria análise', () => {
    for (const [group, test] of [['g', 'welch'], ['g', 'classic'], ['c', 'welch'], ['c', 'classic']] as const) {
      const r = run('compare', { outcomes: ['y'], group: [group] }, { test }) as unknown as { filled: Filled; outcomes: { main: { stat: number; p: number }; pairs: { diff: number; low: number; p: number; holm: number }[] }[] }
      const pairs = r.filled.rows.filter((x) => x.block === 'pairs')
      if (group === 'g') expect(find(r, 'terms', 'g').alone!.p).toBeCloseTo(r.outcomes[0].main.p, 8)
      pairs.forEach((x, i) => expect(x.alone!.value).toBeCloseTo(r.outcomes[0].pairs[i].diff, 10))
      if (group === 'c' || test === 'welch') pairs.forEach((x, i) => expect(x.alone!.holm ?? x.alone!.p).toBeCloseTo(r.outcomes[0].pairs[i].holm, 8))
    }
  })
  it('medidas repetidas, correlação, tabela cruzada, alfa e mediação, como no R', () => {
    const a = run('repeated', { measures: ['y', 'y2', 'y3'], group: ['g'], helpers: ['x'] })
    expect(find(a, 'terms', 'time').value).toBeCloseTo(9.520963, 5)
    expect(find(a, 'terms', 'interaction').value).toBeCloseTo(6.8776542, 5)
    const b = find(run('relate', { columns: ['y', 'y2', 'y3'], controls: ['x'] }, { method: 'pearson' }), 'links', 'y', 'y3')
    expect([b.value, b.low!].map((v) => v.toFixed(6))).toEqual(['0.410561', '0.272869'])
    expect(find(run('crosstab', { row: ['g'], column: ['c'], helpers: ['x'] }), 'table').value).toBeCloseTo(9.4005236, 5)
    const o = find(run('crosstab', { row: ['c'], column: ['k'], helpers: ['x'] }), 'odds')
    expect(o.value).toBeCloseTo(4.59034, 4)
    expect(o.high).toBeCloseTo(9.6143, 3)
    const d = find(run('reliability', { items: ['y', 'y2', 'y3'], helpers: ['x'] }), 'alpha')
    ;[d.value, d.low!, d.high!].forEach((v, i) => expect(v).toBeCloseTo([0.8526308, 0.8088985, 0.8863553][i], 6))
    const p = run('process', { outcome: ['y3'], predictor: ['y'], mediators: ['y2'], controls: ['x'] }, { order: 'parallel', where: 'first', samples: 2000 })
    const e = find(p, 'direct', 'y', 'y3')
    ;[e.value, e.low!, e.p!].forEach((v, i) => expect(v).toBeCloseTo([-0.0819993, -0.269101, 0.383716][i], 5))
    expect(find(p, 'total', 'y', 'y3').value).toBeCloseTo(0.371611, 6)
    const way = find(p, 'routes', 'y', 'y2', 'y3')
    expect(way.value).toBeCloseTo(0.4536103, 6)
    // A faixa do R, com outro sorteio: 0,317 a 0,594.
    expect(Math.abs(way.low! - 0.317)).toBeLessThan(0.02)
    expect(Math.abs(way.high! - 0.594)).toBeLessThan(0.02)
  })
  it('D1 com amostra pequena e D2, como no mitml', () => {
    const b = [0.5, 0.62, 0.41, 0.55, 0.48, 0.7], other = [0.1, 0.3, 0.2, 0.15, 0.05, 0.25], v = [0.01, 0.012, 0.011, 0.009, 0.013, 0.01]
    const j = joint(b.map((x, i) => [x, other[i]]), v.map((x) => [x, 0.003, 0.003, 0.02]), 40)!
    expect(j.stat).toBeCloseTo(7.67738335206, 8)
    expect(j.df2).toBeCloseTo(12.4589844642, 6)
    const m = merged([5.1, 7.2, 6.3, 4.4, 8.8], 2)
    expect([m.stat, m.df2]).toEqual([expect.closeTo(2.5999756222, 8), expect.closeTo(171.8071391749, 6)])
  })
  it('preencher não apaga uma moderação que existe', () => {
    const r = new RRandom(8), n = () => Math.sqrt(-2 * Math.log(1 - r.uniform())) * Math.cos(2 * Math.PI * r.uniform())
    const rows = Array.from({ length: 900 }, () => { const x = n(), w = n(), y = 0.3 * x + 0.3 * w + 0.4 * x * w + n(); const gone = () => r.uniform() < 1 / (1 + Math.exp(1 - 0.8 * w)); return { ...people[0], x: w, y: gone() ? null : x, y2: gone() ? null : y } })
    const f = run('process', { outcome: ['y2'], predictor: ['y'], mediators: [], moderator: ['x'] }, { order: 'parallel', where: 'direct', samples: 100 }, rows)
    const product = find(f, 'coefs', 'y', 'x')
    expect(product.value).toBeGreaterThan(0.33)
    expect(product.low! < 0.4 && product.high! > 0.4).toBe(true)
    expect(f.filled!.compatible).toBe(true)
  })
  it('sem nada em branco, ou com Kendall, é a análise de sempre', () => {
    const whole = people.filter((p) => Object.values(p).every((v) => v !== null))
    expect(run('compare', { outcomes: ['y'], group: ['g'] }, {}, whole).filled).toBeUndefined()
    expect(run('relate', { columns: ['y', 'y2'] }, { method: 'kendall' }).filled).toBeUndefined()
    // As colunas de ajuda não tiram ninguém da conta quando não se preenche.
    const plain = run('compare', { outcomes: ['y'], group: ['c'] }, { blanks: 'drop' })
    expect(run('compare', { outcomes: ['y'], group: ['c'], helpers: ['y3'] }, { blanks: 'drop' })).toEqual(plain)
  })
  it('as subamostras da mediação sem preencher são as mesmas de quem não pediu o preenchimento', () => {
    const roles = { outcome: ['y3'], predictor: ['y'], mediators: ['y2'] } as Record<string, Name[]>
    const { filled, ...own } = run('process', roles, { order: 'parallel', where: 'first', samples: 130 })
    expect(filled!.draws).toBe(140)
    expect(own).toEqual(run('process', roles, { order: 'parallel', where: 'first', samples: 130, blanks: 'drop' }))
  })
})
