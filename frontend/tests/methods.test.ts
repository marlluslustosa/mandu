import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { decision } from '../src/stats/decision.ts'
import { crossValidated } from '../src/stats/lasso.ts'
import { eValue, ratesOf, risksOf, strataOf, type Cells } from '../src/stats/risk.ts'
import { waves } from '../src/stats/waves.ts'
import { weighted } from '../src/stats/weighted.ts'

const g = JSON.parse(readFileSync(new URL('./golden/_metodos.json', import.meta.url), 'utf8'))
const near = (a: number, b: number, what = '', d = 1e-6) => expect(Math.abs(a - b), `${what}: ${a} contra ${b}`).toBeLessThan(d * (1 + Math.abs(b)))
const all = (a: ArrayLike<number>, b: ArrayLike<number>, what = '', d = 1e-6) => { expect(a.length, what).toBe(b.length); Array.from(a).forEach((v, i) => near(v, b[i], `${what} ${i}`, d)) }
const F = (v: number[]) => Float64Array.from(v)

describe('risco, contra o epiR', () => {
  it('razão, diferença e fração atribuível', () => {
    const r = risksOf(g.risk.cells[0])!
    all([r.ratio.value, r.ratio.low, r.ratio.high], g.risk.rr, 'rr')
    all([r.gap.value, r.gap.low, r.gap.high], g.risk.rd, 'rd')
    all([r.due!.value, r.due!.low, r.due!.high], g.risk.af, 'af')
    near(r.population!, g.risk.paf)
  })
  it('Mantel-Haenszel e Breslow-Day', () => {
    const s = strataOf('classe', g.risk.cells.map((cells: Cells, i: number) => ({ level: String(i), cells })))!
    all([s.odds.value, s.odds.low, s.odds.high], g.risk.mhor, 'or'); all([s.ratio.value, s.ratio.low, s.ratio.high], g.risk.mhrr, 'rr')
    near(s.test.stat, g.risk.cmh, 'cmh'); near(s.same!.stat, g.risk.bd, 'bd'); all([s.crude.odds, s.crude.ratio], g.risk.crude, 'sem separar')
  })
  it('acontecimentos por tempo, com faixa exata; e o valor E do artigo', () => {
    const r = ratesOf([41, 15], [28010, 19017])!
    all([r.ratio.value, r.ratio.low, r.ratio.high], g.risk.irr, 'irr', 1e-5)
    expect(r.p).toBeGreaterThan(0.03); expect(r.p).toBeLessThan(0.05)
    near(eValue(3.9), 7.26, 'E', 1e-3); near(eValue(1 / 3.9), 7.26, 'E', 1e-3); near(eValue(1.8), 3, 'E', 1e-3)
  })
})
describe('entrada em datas diferentes, contra o pacote did', () => {
  const d = { unit: g.did.data.map((r: never) => r['countyreal']), time: g.did.data.map((r: never) => r['year']), start: g.did.data.map((r: never) => r['first.treat']), y: g.did.data.map((r: never) => r['lemp']) }
  it('quem nunca entrou como comparação', () => {
    const r = waves(d, 'auto')
    expect(r.against).toBe('never')
    all(r.cells.map((x) => x.b), g.did.att, 'att'); all(r.cells.map((x) => x.se), g.did.se, 'ep')
    near(r.parallel!.stat, g.did.W[0][0] ?? g.did.W, 'W'); near(r.parallel!.p, g.did.p[0][0] ?? g.did.p, 'p', 1e-4)
    all(r.path.map((x) => x.b), g.did.dyn.att, 'tempo'); all(r.path.map((x) => x.se), g.did.dyn.s, 'ep do tempo')
    all(r.cohorts.map((x) => x.b), g.did.group.att, 'grupos'); all(r.cohorts.map((x) => x.se), g.did.group.s, 'ep dos grupos')
    near(r.overall.b, g.did.group.b); near(r.overall.se, g.did.group.se, 'ep geral'); near(r.plain.b, g.did.plain, 'comum')
  })
  it('quem ainda não entrou como comparação', () => {
    const r = waves(d, 'later')
    all(r.cells.map((x) => x.b), g.did.later.att, 'att'); all(r.cells.map((x) => x.se), g.did.later.se, 'ep')
    near(r.overall.b, g.did.later.group.b); near(r.overall.se, g.did.later.group.se)
  })
})
describe('lasso e rede elástica, contra o glmnet', () => {
  const X = g.lasso.x[0].map((_: number, j: number) => F(g.lasso.x.map((r: number[]) => r[j])))
  const part = g.lasso.part.map((v: number) => v - 1)
  it.each([['num', 'y', false, 1], ['half', 'y', false, 0.5], ['bin', 'z', true, 1]] as const)('%s', (key, y, binary, alpha) => {
    const [r, w] = [crossValidated(X, F(g.lasso[y]), binary, alpha, part, 10), g.lasso[key]]
    all(r.path.lambda, w.lambda, 'λ'); all(r.error, w.cvm, 'erro', 1e-5); all(r.spread, w.cvsd, 'ep', 1e-5)
    expect([r.best + 1, r.lean + 1]).toEqual(w.k)
    all(r.path.b[r.best], w.b.map((v: number[]) => v[0]), 'b', 1e-5); all(r.path.b[r.lean], w.b.map((v: number[]) => v[1]), 'b enxuto', 1e-5)
  })
})
describe('peso do inverso da chance e curva de decisão', () => {
  it('efeito e erro-padrão das equações empilhadas', () => {
    const X = [F(g.ipw.c1), F(g.ipw.c2)]
    for (const how of ['ipw', 'both'] as const) {
      const r = weighted(how, X, F(g.ipw.d), F(g.ipw.y))
      all([...r.means, r.effect.se], g.ipw[how], how)
    }
  })
  it('benefício líquido, pela definição', () => {
    const r = decision([{ name: 'mpg', x: F(g.dca.mpg) }, { name: 'hp', x: F(g.dca.hp) }], F(g.dca.am))!
    all(g.dca.cut.map((c: number) => r.curves[0].net[Math.round(100 * c) - 1]), g.dca.net)
    near(r.all[0], (13 - 19 / 99) / 32)
    expect(r.curves).toHaveLength(3)
  })
})
