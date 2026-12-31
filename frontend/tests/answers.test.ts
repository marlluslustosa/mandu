import { describe, expect, it } from 'vitest'
import { groupings, membership } from '../src/analyses/groupings.ts'
import { prepareData } from '../src/data/prepare.ts'
import { tidy } from '../src/data/tidy.ts'
import { translator } from '../src/i18n.ts'
import type { Column, Dataset } from '../src/model/types.ts'
import { dataKey, gather, shownLevels } from '../src/stats/columns.ts'
import { anyCompute, type DataAnalysisId } from '../src/stats/compute.ts'
import { dataDefinition, runScript } from '../src/stats/index.ts'
import type { DataOptions } from '../src/stats/types.ts'

const t = translator('pt')
const n = 120
const make = (f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i))
const number = (name: string, values: number[], answers?: Record<string, string>): Column => ({ name, kind: 'number', values, ...(answers ? { answers } : {}) })
// O nome vem fora da ordem alfabética de propósito: a ordem é a dos códigos.
const level = { 1: 'Pouco', 2: 'Médio', 3: 'Bastante' }
const d: Dataset = {
  revision: 'r', name: 'd', rows: n, missingCodes: [], columns: [
    number('sexo', make((i) => 1 + (i % 2)), { 1: 'Masculino', 2: 'Feminino' }),
    number('evadiu', make((i) => ((i * 5) % 7 < 3 ? 1 : 0)), { 0: 'Não', 1: 'Sim' }),
    number('nivel', make((i) => 1 + (i % 3)), level),
    number('juiz1', make((i) => 1 + (i % 3)), level),
    number('juiz2', make((i) => 1 + ((i % 7 ? i : i + 1) % 3)), level),
    number('tempo', make((i) => 1 + ((i * 7) % 23))),
    number('nota', make((i) => ((i * 13) % 37) + (i % 3) * 4)),
  ],
}
const run = (id: DataAnalysisId, roles: DataOptions['roles'], more: Record<string, unknown> = {}, base = d) => {
  const def = dataDefinition(id, t)
  const options = { ...def.defaults, ...more, roles } as DataOptions
  const { variables, data } = gather(base, options)
  const c = anyCompute(id), o = { ...options, variables } as never
  const value = c.finish(null as never, data, o, c.chunk(null as never, data, o, 1, c.total(o)))
  return { value: value as never as Record<string, never>, text: JSON.stringify(def.sections(value as never)), script: runScript(id, value, options, base, t), options }
}
const bare: Dataset = { ...d, columns: d.columns.map(({ answers: _, ...c }) => c as Column) }

describe('nomes das respostas nas análises', () => {
  it('a ordem dos nomes é a dos códigos', () => {
    expect(shownLevels(d, d.columns[2])).toEqual(['Pouco', 'Médio', 'Bastante'])
  })
  it('sobrevivência: grupos e acontecimento pelo nome, com o mesmo resultado', () => {
    const roles = { time: ['tempo'], event: ['evadiu'], group: ['sexo'], covariates: ['nivel'] }
    const [a, b] = [run('survival', roles, { categorical: ['nivel'] }), run('survival', roles, { categorical: ['nivel'] }, bare)]
    for (const x of ['Masculino', 'Feminino', 'Sim', 'Médio']) expect(a.text).toContain(x)
    const numbers = (v: unknown): number[] => (typeof v === 'number' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(numbers) : [])
    expect(numbers(a.value)).toEqual(numbers(b.value))
    expect(a.script).toContain('nomeados[["evadiu"]] <- factor(nomeados[["evadiu"]], levels = c(0, 1), labels = c("Não", "Sim"))')
    expect(a.script).toContain('== "Sim"')
    expect(a.script).not.toContain('nomeados[["tempo"]]')
    expect(b.script).not.toContain('nomeados')
  })
  it('comparação, tabela cruzada, descritivas e regressão', () => {
    expect(run('compare', { outcomes: ['nota'], group: ['nivel'] }).text).toContain('Bastante')
    expect(run('crosstab', { row: ['sexo'], column: ['evadiu'] }).text).toContain('Feminino')
    expect(run('describe', { columns: ['nivel', 'nota'], group: ['sexo'] }).text).toContain('Pouco')
    const r = run('regression', { outcome: ['evadiu'], predictors: ['nivel'], controls: [] }, { categorical: ['nivel'] })
    expect(r.value.levels).toEqual(['Não', 'Sim'])
    expect(r.script).toContain('relevel(factor(d[["nivel"]]), ref = "Pouco")')
    // Resultado numérico continua número no R.
    expect(run('regression', { outcome: ['nota'], predictors: ['nivel'], controls: [] }).script).not.toContain('nomeados')
  })
  it('concordância em ordem usa a ordem dos códigos, e não a alfabética', () => {
    const roles = { raters: ['juiz1', 'juiz2'] }
    const [a, b] = [run('agreement', roles, { scale: 'order' }), run('agreement', roles, { scale: 'order' }, bare)]
    const kappa = (x: typeof a) => (x.value.kappa as { levels: string[]; value: number })
    expect(kappa(a).value).toBe(kappa(b).value)
    expect(kappa(a).levels).toEqual(['Pouco', 'Médio', 'Bastante'])
    expect(a.script).toContain('levels = c("Pouco", "Médio", "Bastante")')
  })
  it('mudança de resposta: compara pelo código e mostra o nome', () => {
    const [a, b] = [run('change', { before: ['juiz1'], after: ['juiz2'] }), run('change', { before: ['juiz1'], after: ['juiz2'] }, bare)]
    expect(a.value.levels).toEqual(['Pouco', 'Médio', 'Bastante'])
    expect(a.value.counts).toEqual(b.value.counts)
    // Só uma das colunas tem nomes: as duas usam os mesmos.
    const half: Dataset = { ...d, columns: d.columns.map((c) => (c.name === 'juiz2' ? { ...c, answers: undefined } : c)) }
    const h = run('change', { before: ['juiz1'], after: ['juiz2'] }, {}, half)
    expect(h.value.counts).toEqual(b.value.counts)
    expect(h.value.levels).toEqual(['Pouco', 'Médio', 'Bastante'])
    expect(h.script).toContain('nomeados[["juiz2"]] <- factor(')
  })
  it('dois códigos com o mesmo nome continuam separados', () => {
    expect(shownLevels(d, number('x', [1, 2, 3], { 1: 'Outro', 2: 'Outro', 3: 'Sim' }))).toEqual(['Outro (1)', 'Outro (2)', 'Sim'])
  })
  it('grupos do modelo pelo nome; o projeto antigo, escolhido pelo código, continua valendo sem nomes', () => {
    expect(groupings(d, new Set()).find((g) => g.column === 'sexo')!.groups.map((g) => g.name)).toEqual(['Masculino', 'Feminino'])
    expect(membership(d, { column: 'sexo', a: 'Masculino', b: 'Feminino' } as never).slice(0, 2)).toEqual([1, 2])
    expect(membership(bare, { column: 'sexo', a: '1', b: '2' } as never).slice(0, 2)).toEqual([1, 2])
  })
  it('a chave dos resultados antigos não muda, e trocar um nome pede novo cálculo', () => {
    const o = { roles: { group: ['sexo'] } }
    expect(dataKey(bare, 'compare', o)).toBe(JSON.stringify(['r', [], 'compare', o]))
    expect(dataKey(d, 'compare', o)).not.toBe(dataKey(bare, 'compare', o))
  })
  it('inverter leva os nomes junto, e trocar os valores os retira', () => {
    const r = prepareData(d, { kind: 'reverse', columns: ['nivel'], min: 1, max: 3 })
    if (typeof r === 'string') throw new Error(r)
    expect(r.dataset.columns.at(-1)!.answers).toEqual({ 1: 'Bastante', 2: 'Médio', 3: 'Pouco' })
    expect(tidy(d.columns, []).columns[0].answers).toEqual({ 1: 'Masculino', 2: 'Feminino' })
  })
})
