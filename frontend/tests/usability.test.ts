import { beforeEach, describe, expect, it } from 'vitest'
import { searchAnalyses } from '../src/chat/vocabulary.ts'
import { allTopics, describe as about } from '../src/dialogs/topics.ts'
import { translator } from '../src/i18n.ts'
import type { DataRun } from '../src/stats/compute.ts'
import { perUnits, share } from '../src/stats/text.ts'
import { newProject, redo, undo, useProject } from '../src/state/project.ts'

const t = translator('pt')

describe('busca pelos nomes técnicos', () => {
  const entries = allTopics(t).flatMap((g) => g.keys.map((key) => { const d = about(key, t); return { key, text: `${g.title} ${d.question} ${d.lead} ${d.name}` } }))
  it.each([
    ['Kaplan-Meier', 'data:survival'], ['sobrevivência', 'data:survival'], ['kaplam', 'data:survival'], ['Cronbach', 'data:reliability'], ['alfa de Cronbach', 'data:reliability'], ['qui-quadrado', 'data:crosstab'], ['Mann-Whitney', 'data:compare'],
    ['regressão logística', 'data:regression'], ['logistica', 'data:regression'], ['teste t', 'data:compare'], ['ANOVA', 'data:compare'], ['Tukey', 'data:compare'], ['Wilcoxon', 'data:repeated'], ['Pearson', 'data:relate'], ['Spearman', 'data:relate'],
    ['análise fatorial', 'data:factor'], ['KMO', 'data:factor'], ['kappa', 'data:agreement'], ['McNemar', 'data:change'], ['ARIMA', 'data:series'], ['k-means', 'data:clusters'], ['ROC', 'data:roc'], ['TRI', 'data:items'], ['meta-análise', 'data:meta'],
    ['CFA', 'model:cbsem'], ['HTMT', 'model:pls'], ['bootstrap', 'model:bootstrap'], ['mediação', 'data:process'], ['frequência', 'data:describe'], ['Shapiro', 'data:inspect'], ['chi-square', 'data:crosstab'],
  ])('%s', (word, key) => expect(searchAnalyses(word, entries)[0]?.key).toBe(key))
  it('não inventa', () => expect(searchAnalyses('xyzw', entries)).toEqual([]))
})

describe('efeito por unidades', () => {
  it('conta por 100 quando um ponto é pouco', () => {
    expect(share(perUnits(Math.log(0.65) / 100, 900), t)).toBe('cerca de 35% a cada 100 unidades')
    expect(share(perUnits(Math.log(1.2), 5), t)).toBe('20% a cada unidade')
  })
  it('não passa da distância entre o menor e o maior valor', () => {
    expect(perUnits(-0.001, 40).k).toBe(10)
    expect(share(perUnits(0.001, 3), t)).toBe('menos de 1% a cada unidade')
  })
})

describe('desfazer a exclusão de uma análise', () => {
  const run = (uid: string) => ({ uid, id: 'describe', key: uid, options: { roles: {} }, value: {} }) as unknown as DataRun
  const uids = () => useProject.getState().project!.dataRuns?.map((r) => r.uid)
  beforeEach(() => {
    const p = useProject.getState()
    p.open(newProject('Teste', 'M1'))
    for (const x of ['a', 'b', 'c']) p.saveDataRun(run(x))
  })
  it('volta ao mesmo lugar e pode ser refeita', () => {
    const p = useProject.getState()
    p.removeDataRun('b')
    p.saveDataRun(run('d'))
    undo()
    expect(uids()).toEqual(['a', 'b', 'c', 'd'])
    redo()
    expect(uids()).toEqual(['a', 'c', 'd'])
    undo()
    expect(uids()).toEqual(['a', 'b', 'c', 'd'])
  })
  it('fazer uma análise não vira passo, e desfazer o desenho não mexe nas análises', () => {
    const p = useProject.getState()
    expect(useProject.temporal.getState().pastStates).toHaveLength(0)
    p.addConstruct({ name: 'X', x: 0, y: 0 })
    p.saveDataRun(run('d'))
    undo()
    expect(uids()).toEqual(['a', 'b', 'c', 'd'])
    expect(useProject.getState().project!.models[0].constructs).toHaveLength(0)
  })
  it('quem já voltou pelo aviso não gasta um Ctrl+Z', () => {
    const p = useProject.getState()
    p.addConstruct({ name: 'X', x: 0, y: 0 })
    p.removeDataRun('c')
    p.saveDataRun(run('c'))
    undo()
    expect(useProject.getState().project!.models[0].constructs).toHaveLength(0)
    expect(uids()).toEqual(['a', 'b', 'c'])
  })
})
