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
    expect(run('regress nota idade, vce(robust)').options.errors).toBe('hc1')
    expect(run('regress nota idade').options.errors).toBe('usual')
    expect(run('logit passou idade, vce(cluster turma)')).toMatchObject({ id: 'special', notes: [], options: { method: 'cluster', roles: { group: ['turma'] } } })
    expect(refuse('regress nota idade, vce(bootstrap)')).toBe(198)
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
  it('as regressões para dados especiais têm o comando do Stata, e o histórico o devolve', () => {
    for (const [line, options, back] of [
      ['zinb q1 idade nota, inflate(nota idade)', { method: 'zeros', counts: 'negbin', roles: { predictors: ['idade', 'nota'], always: [] } }, 'zinb q1 idade nota, inflate(idade nota)'],
      ['zip q1 idade, inflate(nota)', { method: 'zeros', counts: 'poisson', roles: { always: ['nota'] } }, 'zip q1 idade, inflate(nota)'],
      ['clogit passou idade i.sexo, group(turma) or', { method: 'matched', roles: { predictors: ['idade', 'sexo'], group: ['turma'] } }, 'clogit passou idade i.sexo, group(turma) or'],
      ['melogit passou idade || turma:, intpoints(15)', { method: 'mixed', roles: { group: ['turma'] } }, 'melogit passou idade || turma:, intpoints(15)'],
      ['fracreg logit nota idade', { method: 'share' }, 'fracreg logit nota idade'],
      ['glm nota idade, family(gamma) link(log)', { method: 'positive' }, 'glm nota idade, family(gamma) link(log)'],
      ['rdrobust nota "Renda familiar", c(900) fuzzy(passou)', { method: 'cutoff', cut: 900, roles: { running: ['Renda familiar'], treated: ['passou'] } }, 'rdrobust nota "Renda familiar", c(900) fuzzy(passou)'],
    ] as const) { const r = run(line); expect(r.options, line).toMatchObject(options); expect(commandOf('special', r.options, d)).toBe(back) }
    const panel = (s: string) => (parse(s, d, t, null, { group: 'turma', time: 'grupo' }) as Run).options
    expect(panel('xtabond nota idade, lags(1) twostep')).toMatchObject({ method: 'dynamic', roles: { group: ['turma'], moment: ['grupo'] } })
    expect(panel('xtlogit passou idade, fe').method).toBe('matched')
    expect(panel('xtlogit passou idade, re').method).toBe('mixed')
    expect(refuse('xtabond nota idade')).toBe(459)
    expect(refuse('glm nota idade, family(binomial)')).toBe(198)
    expect(refuse('mepoisson passou idade || turma:')).toBe(198)
    expect(refuse('rdrobust nota idade, bwselect(cerrd)')).toBe(198)
  })
  it('séries e curvas do tempo têm o comando do Stata', () => {
    for (const [line, options, back] of [
      ['arima nota, arima(1,1,1) sarima(0,1,1,12)', { model: 'arima', order: 'own', p: 1, Q: 1, period: 12 }, 'arima nota, arima(1,1,1) sarima(0,1,1,12)'],
      ['arch nota, arch(1) garch(1)', { model: 'garch', change: 'no' }, 'arch nota, arch(1) garch(1)'],
      ['vec nota idade, lags(2) rank(1)', { model: 'vec', lags: 2, rank: 1, drift: 'yes' }, 'vec nota idade, lags(2) rank(1)'],
      ['vecrank nota idade, trend(rconstant) lags(3)', { model: 'vec', lags: 3, rank: 0, drift: 'no' }, 'vecrank nota idade, trend(rconstant) lags(3)'],
      ['var nota idade, lags(1/2)', { model: 'var', lags: 2, roles: { others: ['idade'] } }, 'var nota idade, lags(1/2)'],
    ] as const) { const r = run(line); expect(r.options, line).toMatchObject(options); expect(commandOf('series', r.options, d)).toBe(back) }
    const timed = parse('streg nota, dist(weibull)', d, t, { time: 'idade', event: 'passou' }) as Run
    expect(timed.options).toMatchObject({ form: 'weibull', roles: { covariates: ['nota'] } })
    expect(timed.notes).toHaveLength(1)
    expect(commandOf('survival', timed.options, d)).toBe('streg nota, dist(weibull) time')
    expect(refuse('streg nota, dist(gamma)')).toBe(198)
    expect(refuse('var nota idade, lags(3)')).toBe(198)
    expect(refuse('vargranger')).toBe(199)
  })
  it('svy pede o svyset, que guarda o plano da amostra', () => {
    expect(refuse('svy: mean nota')).toBe(119)
    expect(parse('svyset turma [pweight=idade], strata(grupo)', d, t)).toEqual({ do: 'design', design: { weight: 'idade', strata: 'grupo', cluster: 'turma' } })
    expect(parse('svyset _n [pw=idade]', d, t)).toEqual({ do: 'design', design: { weight: 'idade' } })
    const plan = { weight: 'idade', cluster: 'turma' }
    for (const [line, options] of [
      ['svy: mean nota, over(sexo)', { ask: 'mean', roles: { outcome: ['nota'], group: ['sexo'], weight: ['idade'], cluster: ['turma'] } }],
      ['svy: regress nota q1 i.sexo', { ask: 'model', roles: { outcome: ['nota'], predictors: ['q1', 'sexo'] } }],
      ['svy: tabulate sexo passou', { ask: 'mean', roles: { outcome: ['passou'], group: ['sexo'] } }],
      ['svy: logit passou nota', { ask: 'model' }],
    ] as const) { const r = parse(line, d, t, null, null, plan) as Run; expect(r.options, line).toMatchObject(options); expect(commandOf('survey', r.options, d)).toBe(line) }
  })
  it('risco, efeito de participar, escolha de variáveis, floresta e mapas têm o comando do Stata', () => {
    for (const [line, id, options] of [
      ['cs passou sexo, by(grupo)', 'risk', { target: 'last', side: 'last', roles: { event: ['passou'], exposure: ['sexo'], strata: ['grupo'] } }],
      ['ir passou sexo idade', 'risk', { roles: { time: ['idade'] } }],
      ['teffects ipw (nota) (sexo idade q1)', 'causal', { how: 'ipw', roles: { outcome: ['nota'], treatment: ['sexo'], covariates: ['idade', 'q1'] } }],
      ['teffects aipw (nota idade) (sexo idade)', 'causal', { how: 'both' }],
      ['csdid nota, ivar(turma) time(grupo) gvar(q1) notyet', 'waves', { against: 'later', roles: { outcome: ['nota'], unit: ['turma'], time: ['grupo'], start: ['q1'] } }],
      ['lasso linear nota q1 q2 i.grupo, selection(cv, serule) folds(10) rseed(7)', 'lasso', { mix: '1', size: 'lean', seed: 7, categorical: ['grupo'] }],
      ['elasticnet logit passou q1 q2, selection(cv) folds(5) rseed(1)', 'lasso', { mix: '0.5', size: 'best', folds: 5 }],
      ['rforest passou q1 idade, type(class) iterations(200) lsize(5) seed(3)', 'forest', { trees: 200, least: 5, seed: 3 }],
      ['ca grupo região', 'mapping', { map: 'pair', roles: { pair: ['grupo', 'região'] } }],
      ['mca sexo grupo região', 'mapping', { map: 'many' }],
      ['mds q1 q2 nota, id(região) std measure(L1)', 'mapping', { map: 'cases', distance: 'city', roles: { label: ['região'] } }],
    ] as const) { const r = run(line); expect(r.id, line).toBe(id); expect(r.options, line).toMatchObject(options); expect(r.notes, line).toEqual([]); expect(commandOf(id, { ...dataDefinition(id, t).defaults, ...r.options }, d)).toBe(line) }
    expect(run('teffects psmatch (nota) (sexo idade)')).toMatchObject({ id: 'causal', options: { how: 'pairs' }, notes: [expect.stringContaining('par só')] })
    expect(run('dca passou nota idade')).toMatchObject({ id: 'roc', options: { roles: { tests: ['nota', 'idade'] } } })
    for (const s of ['lasso logit nota q1', 'lasso linear nota q1, selection(bic)', 'teffects ra (nota) (sexo)', 'teffects ipw (nota) (sexo)', 'cs passou']) expect(refuse(s), s).toBe(198)
    for (const s of ['stepwise', 'prtest']) expect(refuse(s), s).toBe(199)
  })
  it('synth lê o lugar e a data, e volta igual', () => {
    const ask = (s: string) => parse(s, d, t, null, { group: 'região', time: 'grupo' }) as Run
    const line = 'synth nota idade q1, trunit(N) trperiod(2)'
    expect(ask(line)).toMatchObject({ id: 'synthetic', notes: [], options: { place: 'N', since: '2', roles: { outcome: ['nota'], unit: ['região'], time: ['grupo'], covariates: ['idade', 'q1'] } } })
    expect(commandOf('synthetic', { ...dataDefinition('synthetic', t).defaults, ...ask(line).options }, d)).toBe(line)
    expect(ask('synth nota idade(1970(1)1980) nota(1975), trunit(N) trperiod(2)')).toMatchObject({ options: { roles: { covariates: ['idade'] } }, notes: [expect.stringContaining('média')] })
    expect(refuse('synth nota, trunit(N) trperiod(2)')).toBe(459)
    expect(() => ask('synth nota, trunit(Norte) trperiod(2)')).toThrow(); expect(() => ask('synth nota')).toThrow()
  })
  it('xtreg pede o xtset, e o momento tem lugar próprio', () => {
    expect(refuse('xtreg nota idade, fe')).toBe(459)
    expect(parse('xtset turma grupo', d, t)).toEqual({ do: 'panel', panel: { group: 'turma', time: 'grupo' } })
    const r = parse('xtreg nota idade i.grupo i.sexo, fe vce(robust)', d, t, null, { group: 'turma', time: 'grupo' }) as Run
    expect(r.options).toMatchObject({ method: 'panel', effects: 'fixed', errors: 'cluster', roles: { predictors: ['idade', 'sexo'], time: ['grupo'], group: ['turma'] }, categorical: ['sexo'] })
    expect(commandOf('special', r.options, d)).toBe('xtreg nota idade i.sexo i.grupo, fe vce(robust)')
    expect((parse('xtreg nota idade i.grupo', d, t, null, { group: 'turma' }) as Run).options).toMatchObject({ effects: 'random', errors: 'usual', roles: { predictors: ['idade', 'grupo'], time: [] } })
  })
  it('limites, quantis e seleção que o cálculo daqui não faz são recusados', () => {
    expect(run('tobit nota idade, ll(0)').options).toMatchObject({ method: 'limit', side: 'low' })
    expect(refuse('tobit nota idade, ll(3)')).toBe(198)
    expect(refuse('tobit nota idade')).toBe(198)
    expect(run('qreg nota idade, q(25)').options.tau).toBe('0.25')
    expect(refuse('qreg nota idade, quantile(.33)')).toBe(198)
    expect(run('heckman nota idade, select(passou = q1 idade)').options.roles).toMatchObject({ predictors: ['idade'], select: ['q1'] })
    expect(refuse('heckman nota idade, select(idade)')).toBe(198)
    expect(run('ivregress 2sls nota idade (q1 = q2 i.grupo)').options).toMatchObject({ categorical: ['grupo'], roles: { endogenous: ['q1'], instruments: ['q2', 'grupo'], controls: ['idade'] } })
    expect(refuse('ivregress gmm nota (q1 = q2)')).toBe(198)
    expect(run('pca q1 q2 q3').options).toMatchObject({ extraction: 'pca', rotation: 'none' })
    for (const s of ['margins', 'hausman']) expect(refuse(s), s).toBe(199)
  })
  it('nomes com parênteses, entre aspas, não atrapalham', () => {
    const d2 = { ...d, columns: d.columns.map((c) => (c.name === 'Renda familiar' ? { ...c, name: 'Renda (mil)' } : c)) }
    const r = (s: string) => parse(s, d2, t) as Run
    expect(r('ivregress 2sls "Renda (mil)" idade (q1 = q2 q3)').options.roles).toMatchObject({ outcome: ['Renda (mil)'], controls: ['idade'], endogenous: ['q1'] })
    expect(r('ivregress 2sls nota (q1 = "Renda (mil)")').options.roles.instruments).toEqual(['Renda (mil)'])
    expect(r('heckman nota idade, select("Renda (mil)" q1)').options.roles.select).toEqual(['Renda (mil)', 'q1'])
    expect(r('canon (q1 "Renda (mil)") (q3 nota)').options.roles.first).toEqual(['q1', 'Renda (mil)'])
    expect(parse('plssem (A > "Renda (mil)" q2) (B > q3 nota), structural(B A)', d2, t)).toMatchObject({ text: expect.stringContaining('"A" =~ "Renda (mil)" + "q2"') })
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
    'regress nota idade, vce(robust)', 'regress nota idade i.grupo, vce(cluster turma)', 'logit passou idade, vce(cluster turma)', 'probit passou idade i.grupo', 'tobit nota idade, ll ul', 'qreg nota idade, quantile(.75)', 'heckman nota idade, select(q1 i.grupo idade)', 'ivregress 2sls nota idade (q1 = q2 q3), small', 'pca q1 q2 q3, components(2)', 'factor q1 q2 q3, factors(1)',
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
