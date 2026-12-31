import { describe, expect, it } from 'vitest'
import { translator } from '../src/i18n.ts'
import type { Dataset } from '../src/model/types.ts'
import { survival, type Survival } from '../src/stats/clinic.ts'
import { survivalScript, survivalSection } from '../src/stats/clinic.report.ts'
import { gather } from '../src/stats/columns.ts'
import { spssNotes } from '../src/stats/spss.ts'

const t = translator('pt')
const make = (f: (i: number) => number) => Array.from({ length: 60 }, (_, i) => f(i))
const d: Dataset = { revision: 'r', name: 'd', rows: 60, missingCodes: [], columns: [
  { name: 't', kind: 'number', values: make((i) => 1 + ((i * 7) % 6)) }, { name: 'ev', kind: 'number', values: make((i) => ((i * 5) % 7 < 3 ? 1 : 0)) },
  { name: 'x', kind: 'number', values: make((i) => (i * 13) % 11) }, { name: 'g', kind: 'number', values: make((i) => i % 2) },
] }
const run = (ties?: string): Survival => {
  const o = { roles: { time: ['t'], event: ['ev'], group: ['g'], covariates: ['x'] }, target: 'last', ...(ties ? { ties } : {}) }
  const { variables, data } = gather(d, o)
  return survival.finish(null as never, data, { ...o, variables } as never)
}
const numbers = (r: Survival) => [...r.cox!.terms.map((x) => x.b), ...r.cox!.terms.map((x) => x.se), r.cox!.deviance!, r.cox!.stat]

describe('comparar com o SPSS', () => {
  // Referência: survival::coxph do R, com muitos empates no tempo.
  it.each([
    ['breslow', [-0.5909901340539, 0.0202550774315, 0.4378005347466, 0.0617572522564, 177.19647196742, 1.9743573276755]],
    ['efron', [-0.6189585984988, 0.0203553106345, 0.4360497404821, 0.0615721589326, 173.5019609184924, 2.1799566096483]],
  ])('Cox com %s dá o mesmo que o R', (ties, want) => {
    numbers(run(ties)).forEach((v, i) => expect(v).toBeCloseTo(want[i], 7))
  })
  it('projeto antigo, sem a escolha, continua em Efron', () => {
    expect(numbers(run())).toEqual(numbers(run('efron')))
    const { ties: _t, deviance: _d, ...cox } = run().cox!
    expect(JSON.stringify(survivalSection({ ...run(), cox }, t))).not.toMatch(/undefined|NaN/)
  })
  it('tabela com B, erro-padrão e Wald, e o método no código R', () => {
    const r = run('breslow')
    const table = survivalSection(r, t).tables.find((x) => x.title === 'Coeficientes da regressão de Cox')!
    expect(table.columns).toEqual(['B', 'Erro-padrão', 'Wald', 'Graus de liberdade', 'Valor-p', 'Exp(B)'])
    expect(table.rows[0].cells[2].v).toBeCloseTo((0.5909901 / 0.4378005) ** 2, 5)
    expect(survivalScript(r, t, 'todos')).toContain('ties = "breslow"')
    expect(survivalScript(run('efron'), t, 'todos')).not.toContain('ties')
  })
  it('o aviso acompanha a escolha', () => {
    expect(spssNotes('survival', run('efron'), t)[0]).toContain('escolha Breslow')
    expect(spssNotes('survival', run('breslow'), t)[0]).toContain('o método do SPSS')
    expect(spssNotes('crosstab', {}, t)).toEqual([])
  })
})
