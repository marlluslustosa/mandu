import { describe, expect, it } from 'vitest'
import { special, type Method, type Special } from '../src/stats/special.ts'
import type { Variable } from '../src/stats/types.ts'
import golden from './golden/_especiais.json'

type Row = Record<string, number | string | null>
const { traffic, mroz, grun, ref } = golden as unknown as { traffic: Row[]; mroz: Row[]; grun: Row[]; ref: Record<string, Record<string, number[] & number>> }
function ask(rows: Row[], method: Method, roles: Record<string, string[]>, more = {}): Special {
  const variables: Variable[] = []
  const data = Object.entries(roles).flatMap(([role, names]) => names.map((name) => {
    const v = rows.map((r) => r[name] ?? null)
    if (!v.some((x) => typeof x === 'string')) { variables.push({ name, role }); return v as (number | null)[] }
    const levels = [...new Set(v)].sort() as string[]
    variables.push({ name, role, levels })
    return v.map((x) => levels.indexOf(x as string))
  }))
  return special.finish(null as never, data, { roles, method, errors: 'usual', link: 'probit', side: 'low', tau: '0.5', ...more, variables } as never)
}
/** Diferença relativa até `d` casas. */
const near = (a: number[], b: number[], tol = 1e-6) => { expect(a).toHaveLength(b.length); a.forEach((v, i) => expect(Math.abs(v - b[i]) / Math.max(1e-8, Math.abs(b[i])), `${i}: ${v} × ${b[i]}`).toBeLessThan(tol)) }
const b = (x: { b: number }[]) => x.map((v) => v.b)
const se = (x: { se: number }[]) => x.map((v) => v.se)
const xs = ['beertax', 'unemp', 'income']
const road = { outcome: ['deaths'], predictors: xs, group: ['state'] }

describe('regressões especiais, iguais às do R', () => {
  it('painel equilibrado: efeitos fixos, aleatórios, erros por grupo e Hausman (plm)', () => {
    const r = ask(traffic, 'panel', road).panel!
    near(b(r.fixed), ref.b.fe); near(se(r.fixed), ref.b.fse); near(b(r.random), ref.b.re); near(se(r.random), ref.b.rse)
    near(se(ask(traffic, 'panel', road, { errors: 'cluster' }).panel!.fixed), ref.b.fcl)
    near([r.hausman!.stat, r.same.stat, r.within, r.rho], [ref.b.h, ref.b.f, ref.b.r2, ref.b.rho], 2e-3)
  })
  it('painel com anos faltando: os efeitos fixos batem', () => {
    const r = ask(traffic.filter((_, i) => ![2, 19, 20].includes(i)), 'panel', road).panel!
    near(b(r.fixed), ref.u.fe); near(se(r.fixed), ref.u.fse); near(b(r.random), ref.u.re, 3e-2)
    expect([r.least, r.most]).toEqual([5, 7])
  })
  it('o ano como controle e o que não muda no grupo', () => {
    const r = ask(traffic, 'panel', { ...road, time: ['year'] }).panel!
    near(b(r.fixed), ref.t.fe); near(se(r.fixed), ref.t.fse)
    expect(r.years!.df1).toBe(6)
    const fixed = traffic.map((x) => ({ ...x, size: Number(x.state) % 4 }))
    const z = ask(fixed, 'panel', { ...road, predictors: ['beertax', 'size'] }).panel!
    expect(z.dropped).toEqual(['size'])
    expect(z.random.map((x) => x.variable)).toEqual([undefined, 'beertax', 'size'])
  })
  it('Grunfeld, o exemplo dos manuais: 0,110 e 0,308', () => {
    const r = ask(grun, 'panel', { outcome: ['inv'], predictors: ['value', 'capital'], group: ['firm'] }).panel!
    near(b(r.random), ref.g.re); near(se(r.random), ref.g.rse)
    expect(r.random[1].b).toBeCloseTo(0.1098, 4)
  })
  it('variável instrumental, com os três testes (AER)', () => {
    const r = ask(mroz.filter((x) => x.works), 'instrument', { outcome: ['lwage'], predictors: ['experience'], endogenous: ['education'], instruments: ['meducation', 'feducation'] })
    near(b(r.terms), ref.iv.b); near(se(r.terms), ref.iv.se)
    near([r.instrument!.first[0].stat, r.instrument!.wu.stat, r.instrument!.sargan!.stat], ref.iv.d); near([r.instrument!.wu.p, r.instrument!.sargan!.p], ref.iv.dp.slice(1))
  })
  it('probit e o efeito médio em pontos percentuais', () => {
    const r = ask(mroz, 'binary', { outcome: ['works'], predictors: ['education', 'experience', 'age', 'city'] })
    near(b(r.terms), ref.probit.b); near(se(r.terms), ref.probit.se); near(b(r.margins!), ref.probit.ame); near(se(r.margins!), ref.probit.ase, 1e-5); near([r.logLik!], [ref.probit.v])
  })
  it('tobit (survreg)', () => {
    const r = ask(mroz, 'limit', { outcome: ['hours'], predictors: ['education', 'experience', 'age', 'city'] })
    near(b(r.terms), ref.tobit.b); near(se(r.terms), ref.tobit.se, 1e-5); near([r.limit!.sigma, r.logLik!], [ref.tobit.s, ref.tobit.v])
    expect(r.limit).toMatchObject({ low: 0, below: 325, above: 0 })
  })
  it.each(['0.1', '0.5', '0.75'])('quantil %s (quantreg, nid)', (tau) => {
    const r = ask(traffic, 'quantile', { outcome: ['deaths'], predictors: xs }, { tau })
    const want = ref[`q${tau.slice(1)}`] ?? ref[`q${Number(tau)}`]
    near(b(r.terms), want.b); near(se(r.terms), want.se, 1e-5)
  })
  it('quantil com muitas respostas repetidas chega à menor perda', () => {
    const r = ask(mroz, 'quantile', { outcome: ['education'], predictors: ['age', 'youngkids'] })
    const [c, x, z] = b(r.terms)
    near([mroz.reduce((s, v) => s + Math.abs(Number(v.education) - c - x * Number(v.age) - z * Number(v.youngkids)), 0)], [ref.qt.loss]); near(se(r.terms), ref.qt.se, 1e-4)
  })
  it('erros por grupo, na linear e na logística (sandwich)', () => {
    const r = ask(traffic, 'cluster', road)
    near(b(r.terms), ref.cl.b); near(se(r.terms), ref.cl.se)
    const l = ask(mroz, 'cluster', { outcome: ['works'], predictors: ['education', 'age'], group: ['oldkids'] })
    near(b(l.terms), ref.cll.b); near(se(l.terms), ref.cll.se, 1e-5)
  })
  it('seleção de Heckman, por máxima verossimilhança', () => {
    const r = ask(mroz, 'selection', { outcome: ['lwage'], predictors: ['education', 'experience'], select: ['age', 'youngkids'] })
    near([...b(r.selection!.equation), ...b(r.terms)], ref.heck.b.slice(0, 8), 6e-3); near([...se(r.selection!.equation), ...se(r.terms)], ref.heck.se.slice(0, 8), 2e-2); near([r.logLik!], [ref.heck.v])
    // O R para um pouco antes do topo.
    expect(r.logLik!).toBeGreaterThanOrEqual(ref.heck.v - 1e-7)
    expect(r.selection).toMatchObject({ seen: 428, extra: ['age', 'youngkids'] })
  })
})
