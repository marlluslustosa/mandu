import { describe, expect, it } from 'vitest'
import { commandOf, complete, parse, Refusal, type Plan } from '../src/commandline/parse.ts'
import { linesOf } from '../src/commandline/run.ts'
import { windows, words } from '../src/commandline/words.ts'
import { translator } from '../src/i18n.ts'
import { datasetSchema, type Dataset } from '../src/model/types.ts'
import { dataDefinition } from '../src/stats/index.ts'

const t = translator('pt')
const n = 24
const num = (name: string, f: (i: number) => number, answers?: Record<string, string>) => ({ name, kind: 'number' as const, values: Array.from({ length: n }, (_, i) => f(i)), ...(answers ? { answers } : {}) })
const d: Dataset = datasetSchema.parse({
  name: 'x', revision: 'r', rows: n, missingCodes: [], columns: [
    num('nota', (i) => (i * 7) % 23), num('idade', (i) => 20 + i), num('sexo', (i) => i % 2, { 0: 'Homem', 1: 'Mulher' }), num('grupo', (i) => i % 3), num('turma', (i) => i % 6), num('passou', (i) => +(i % 5 > 2)),
    num('q1', (i) => i % 5), num('q2', (i) => (i * 2) % 5), num('q3', (i) => (i * 3) % 5), num('Renda familiar', (i) => i * 100),
    { name: 'região', kind: 'text', values: Array.from({ length: n }, (_, i) => 'NSE'[i % 3]) },
  ],
})
type Run = Extract<Plan, { do: 'run' }>
const run = (s: string) => parse(s, d, t, { time: 'idade', event: 'passou' }) as Run
const refuse = (s: string, clock: null | undefined = null) => { try { parse(s, d, t, clock) } catch (e) { return (e as Refusal).code } return 0 }

describe('linha de comando', () => {
  it('lê regressões, com abreviações, categorias e faixas de colunas', () => {
    expect(run('reg nota idade i.grupo')).toMatchObject({ id: 'regression', options: { type: 'auto', roles: { outcome: ['nota'], predictors: ['idade', 'grupo'] }, categorical: ['grupo'] }, notes: [] })
    expect(run('. regress nota q1-q3 "Renda familiar"').options.roles.predictors).toEqual(['q1', 'q2', 'q3', 'Renda familiar'])
    expect(run('logistic passou q*, or').options.roles.predictors).toEqual(['q1', 'q2', 'q3'])
    expect(run('ologit q1 idade').options.type).toBe('ordinal')
    expect(run('mlogit região idade').options.type).toBe('multinomial')
    expect(run('regress nota idade, vce(robust)').notes[0]).toContain('HC3')
  })
  it('o teste t é o do Stata: variâncias iguais, a não ser que se peça o contrário', () => {
    expect(run('ttest nota, by(sexo)').options).toMatchObject({ test: 'classic', roles: { outcomes: ['nota'], group: ['sexo'] } })
    expect(run('ttest nota, by(sexo) welch').options.test).toBe('welch')
    expect(run('ttest q1 == q2')).toMatchObject({ id: 'repeated', options: { roles: { measures: ['q1', 'q2'] } } })
    expect(run('ttest nota == 5')).toMatchObject({ id: 'reference', options: { value: 5 } })
    expect(refuse('ttest nota, by(grupo)')).toBe(420)
  })
  it('entende if, by e o modelo multinível', () => {
    expect(run('summarize nota if sexo == 1').options.only).toEqual({ column: 'sexo', value: '1', label: 'Mulher' })
    expect(run('tab sexo grupo if região == "N"').options.only?.value).toBe('N')
    expect(run('bysort grupo: reg nota idade').by).toBe('grupo')
    expect(run('by sexo, sort: sum nota').options.roles.group).toEqual(['sexo'])
    expect(run('mixed nota idade if sexo == 0 || turma: idade, reml')).toMatchObject({ id: 'multilevel', notes: [], options: { only: { value: '0' }, roles: { group: ['turma'], slopes: ['idade'] } } })
    expect(run('anova nota sexo##grupo c.idade').options.roles).toMatchObject({ group: ['sexo'], second: ['grupo'], covariates: ['idade'] })
  })
  it('Cox usa Breslow, como no Stata, e pede o stset antes', () => {
    expect(run('stcox nota').options).toMatchObject({ ties: 'breslow', roles: { time: ['idade'], event: ['passou'] } })
    expect(refuse('stcox nota')).toBe(119)
    expect(parse('stset idade, failure(passou==1)', d, t)).toEqual({ do: 'clock', clock: { time: 'idade', event: 'passou' } })
  })
  it('plssem vira o desenho', () => {
    expect(parse('plssem (A > q1 q2) (B < q3 nota), structural(B A)', d, t)).toEqual({ do: 'model', text: '"A" =~ "q1" + "q2"\n"B" <~ "q3" + "nota"\n"B" ~ "A"' })
  })
  it('recusa com o motivo, em vez de fazer outro cálculo', () => {
    expect(refuse('regress passou idade')).toBe(198)
    expect(refuse('regress nota x9')).toBe(111)
    expect(refuse('regress nota q')).toBe(111)
    expect(refuse('xyz a b')).toBe(199)
    expect(refuse('reg nota idade if idade > 30')).toBe(198)
    expect(refuse('reg nota idade [pw=q1]')).toBe(101)
    expect(refuse('reg nota c.idade#c.q1')).toBe(198)
    for (const w of words.filter((x) => !['summarize', 'inspect', 'sts'].includes(x.name))) expect(refuse(w.name), w.name).toBeGreaterThan(0)
  })
  it('abre as telas pelos nomes do Stata', () => {
    expect(parse('br', d, t)).toEqual({ do: 'open', id: 'viewRows' })
    expect(parse('gen x = 1', d, t)).toEqual({ do: 'open', id: 'formula' })
    expect(Object.keys(windows).filter((w) => words.some((x) => x.name === w))).toEqual([])
  })
  it.each([
    'bysort sexo: summarize nota idade', 'tabulate sexo grupo if passou == 1, chi2', 'ttest nota, by(sexo)', 'ttest nota, by(sexo) welch', 'ttest q1 == q2', 'ttest nota == 5', 'oneway nota grupo, bonferroni', 'anova nota sexo##grupo c.idade',
    'pwcorr nota idade, sig', 'spearman nota idade', 'regress nota idade i.grupo "Renda familiar"', 'logit passou idade', 'ologit q1 idade', 'poisson nota idade', 'mixed nota idade || turma: idade, reml', 'stcox nota', 'sts test sexo', 'alpha q1 q2 q3',
    'kap q1 q2', 'roctab passou nota', 'mcc sexo passou', 'canon (q1 q2) (q3 nota)', 'discrim lda q1 q2, group(grupo)', 'cluster wardslinkage q1 q2, k(3)', 'histogram nota', 'scatter nota idade', 'graph bar nota, over(grupo)', 'bysort região: summarize nota',
  ])('o histórico escreve de volta o mesmo comando: %s', (s) => {
    const p = run(s)
    expect(commandOf(p.id, { ...dataDefinition(p.id, t).defaults, ...p.options }, d)).toBe(s)
  })
  it('completa comandos e colunas', () => {
    expect(complete('regr', d, ['regress', 'replace'])).toEqual({ from: 0, list: ['regress'] })
    expect(complete('regress nota ren', d, [])).toEqual({ from: 13, list: ['"Renda familiar"'] })
    expect(complete('regress nota i.gr', d, []).list).toEqual(['i.grupo'])
    expect(complete('ttest nota, by(se', d, []).list).toEqual(['sexo'])
    expect(complete('regress nota ', d, []).list).toEqual([])
  })
  it('lê um do-file colado', () => {
    expect(linesOf('* nota\nreg a b ///\n  c // fim\n\n/* x\n y */ sum a\r\n')).toEqual(['reg a b    c', 'sum a'])
  })
})
