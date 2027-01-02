import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { survey, type SurveyOptions } from '../src/stats/survey.ts'
import type { Asked } from '../src/stats/types.ts'

const g = JSON.parse(readFileSync(new URL('./golden/_planos.json', import.meta.url), 'utf8'))
const near = (a: number, b: number, what = '', d = 1e-6) => expect(Math.abs(a - b), `${what}: ${a} contra ${b}`).toBeLessThan(d * (1 + Math.abs(b)))
const ask = (rows: Record<string, number | null>[], roles: Record<string, string[]>, how: 'mean' | 'model' = 'mean', levels: Record<string, string[]> = {}) => {
  const variables = Object.entries(roles).flatMap(([role, names]) => names.map((name) => ({ name, role, ...(levels[name] ? { levels: levels[name] } : {}) })))
  const data = variables.map((v) => rows.map((r) => (r[v.name] === null || r[v.name] === undefined ? null : levels[v.name] ? r[v.name]! - 1 : r[v.name]!)))
  return survey.finish({} as never, data, { ask: how, roles, variables } as Asked<SurveyOptions>)
}
const school = { weight: ['pw'], strata: ['stype'], population: ['fpc'] }
const people = { weight: ['w'], strata: ['str'], cluster: ['psu'] }

describe('pesquisas com plano amostral, contra o pacote survey', () => {
  it('média, total e efeito do plano, com estratos e população finita', () => {
    const r = ask(g.st, { outcome: ['api00'], ...school })
    const e = r.rows[0]
    near(e.value, g.mean.b); near(e.se, g.mean.se); near(e.deff!, g.mean.deff); near(e.total, g.mean.total.b); near(e.totalSe, g.mean.total.se)
    expect(r.design.df).toBe(g.mean.df)
  })
  it('média por grupo e comparação', () => {
    const r = ask(g.st, { outcome: ['api00'], group: ['stype'], ...school })
    r.rows.forEach((e, i) => { near(e.value, g.by.b[i]); near(e.se, g.by.se[i]) })
    near(r.test!.stat, g.by.F, 'F')
  })
  it('proporção com conglomerados, com respostas em branco e com unidade sozinha', () => {
    const r = ask(g.nh, { outcome: ['chol'], ...people })
    const e = r.rows[0]
    near(e.value, g.chol.b); near(e.se, g.chol.se); near(e.low, g.chol.ci[0], 'li', 1e-5); near(e.high, g.chol.ci[1], 'ls', 1e-5)
    expect(r.design.df).toBe(g.chol.df)
    const l = ask(g.lone, { outcome: ['chol'], ...people })
    near(l.rows[0].value, g.lonely.b); near(l.rows[0].se, g.lonely.se, 'sozinha')
    expect(l.design.alone).toBe(1)
    const c = ask(g.nh, { outcome: ['race'], ...people }, 'mean', { race: ['a', 'b', 'c', 'd'] })
    c.rows.forEach((x, i) => { near(x.value, g.race.b[i]); near(x.se, g.race.se[i]) })
  })
  it('qui-quadrado de Rao e Scott', () => {
    const a = ask(g.nh, { outcome: ['chol'], group: ['race'], ...people }).test!
    near(a.stat, g.chisq.F, 'F'); near(a.df1, g.chisq.df[0]); near(a.df2!, g.chisq.df[1]); near(a.p, g.chisq.p, 'p')
    const b = ask(g.st, { outcome: ['wide'], group: ['stype'], ...school }).test!
    near(b.stat, g.chisq2.F, 'F2'); near(b.p, g.chisq2.p, 'p2')
  })
  it('regressões linear e logística', () => {
    const r = ask(g.st, { outcome: ['api00'], predictors: ['ell', 'meals'], ...school }, 'model').model!
    r.lines.forEach((x, i) => { near(x.b, g.lin.b[i]); near(x.se, g.lin.se[i]); near(x.p, g.lin.p[i]) })
    near(r.all!.stat, g.lin.F, 'F'); expect(r.df).toBe(g.lin.df)
    const l = ask(g.nh, { outcome: ['chol'], predictors: ['age', 'sex'], ...people }, 'model').model!
    l.lines.forEach((x, i) => { near(x.b, g.logit.b[i], 'b', 1e-5); near(x.se, g.logit.se[i], 'ep', 1e-5); near(x.p, g.logit.p[i], 'p', 1e-5) })
  })
})
