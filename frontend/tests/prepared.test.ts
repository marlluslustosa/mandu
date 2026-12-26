import { expect, it } from 'vitest'
import { diffProject } from '../src/audit/diff.ts'
import { describeEntry } from '../src/audit/phrases.ts'
import type { Entry } from '../src/audit/log.ts'
import { prepareData, preparedText, type Recipe } from '../src/data/prepare.ts'
import { toNumbers, wordScales, wordsReplaced } from '../src/data/scales.ts'
import { buildAnalysis } from '../src/document/analysis.ts'
import { flat } from '../src/document/blocks.ts'
import { translator, type Lang } from '../src/i18n.ts'
import type { Column, Dataset } from '../src/model/types.ts'
import type { Results } from '../src/state/analysis.ts'
import { newProject, type Project } from '../src/state/project.ts'
import { dataKey, gather } from '../src/stats/columns.ts'
import { anyCompute, type DataAnalysisId, type DataRun } from '../src/stats/compute.ts'
import { asksReader, casual, citations } from './report.ts'

const scale = ['Discordo', 'Neutro', 'Concordo']
const words = (name: string, k: number): Column => ({ name, kind: 'text', values: Array.from({ length: 60 }, (_, i) => (i === 7 * k ? 'Não sei' : scale[(i * k + (i >> 2)) % 3])) })
const raw: Column[] = [words('A1', 1), words('A2', 2), words('A3', 5), { name: 'idade', kind: 'number', values: Array.from({ length: 60 }, (_, i) => 18 + ((i * 7) % 40)) }, { name: 'sexo', kind: 'text', values: Array.from({ length: 60 }, (_, i) => (i % 2 ? 'f' : 'm')) }]
const [found] = wordScales(raw)
const imported: Dataset = { revision: 'd1', name: 'pesquisa', rows: 60, missingCodes: [], columns: toNumbers(raw, [found]), prepared: [wordsReplaced(raw, found)] }
const after = (d: Dataset, ...steps: Recipe[]) => steps.reduce((x, r) => { const out = prepareData(x, r); if (typeof out === 'string') throw new Error(out); return out.dataset }, d)
const described = (dataset: Dataset, columns: string[], id: DataAnalysisId = 'describe'): Project => {
  const options = { roles: { columns } }
  const c = anyCompute(id), { variables, data } = gather(dataset, options), o = { ...options, variables } as never
  const run: DataRun = { uid: 'u1', id, options, key: dataKey(dataset, id, options), value: c.finish(null as never, data, o, c.chunk(null as never, data, o, 0, 1)) as object }
  return { ...newProject('p', 'm'), dataset, dataRuns: [run] }
}
const cover = { title: 'T', author: 'A', institution: '', program: '', city: '', year: '2026' }
const written = (project: Project, lang: Lang, results = {} as Results) => {
  const doc = buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) })
  const text = doc.body.flatMap((b) => (b.kind === 'p' ? [flat(b.text)] : [])).join('\n')
  expect(citations(doc)).toEqual([])
  const from = text.search(/A base de dados “|The data set “/)
  return { doc, text, sample: text.slice(from, from + 1400) }
}

it('respostas em palavras viram números, e a troca fica escrita na tela, no registro e no relatório', () => {
  expect(found.columns).toEqual(['A1', 'A2', 'A3'])
  const [done] = imported.prepared!
  expect(done).toMatchObject({ kind: 'numbers', made: [], count: 180, from: ['A1', 'A2', 'A3'], how: 'Discordo → 1; Neutro → 2; Concordo → 3; Não sei → ' })
  expect(preparedText(done, translator('pt'))).toBe('Respostas em palavras trocadas por números em A1, A2, A3 (Discordo → 1; Neutro → 2; Concordo → 3; Não sei → em branco)')
  expect(preparedText(done, translator('en'))).toBe('Answers in words changed to numbers in A1, A2, A3 (Discordo → 1; Neutro → 2; Concordo → 3; Não sei → blank)')
  const project = described(imported, ['A1', 'A2'])
  const actions = diffProject({ ...project, dataset: null }, project).filter((a) => a.kind === 'data' || a.kind === 'prepare')
  expect(actions.map((a) => a.kind)).toEqual(['data', 'prepare'])
  for (const lang of ['pt', 'en'] as const) expect(describeEntry({ ...actions[1], at: 0, id: 'x' } as unknown as Entry, lang)).toContain('Discordo → 1')
  expect(written(project, 'pt').sample).toContain('As respostas de A1, A2 e A3, registradas em palavras, foram convertidas em números (Discordo = 1; Neutro = 2; Concordo = 3; “Não sei” como valor ausente).')
  expect(written(project, 'en').sample).toContain('The answers to A1, A2 and A3, recorded in words, were converted into numbers (Discordo = 1; Neutro = 2; Concordo = 3; “Não sei” as a missing value).')
})
it('o relatório conta cada preparo que chegou aos resultados, e só esses', () => {
  const d = after(imported,
    { kind: 'fill', columns: ['A1', 'A2', 'A3'], how: 'em' }, { kind: 'reverse', columns: ['A3'], min: 1, max: 3 },
    { kind: 'combine', columns: ['A1', 'A2', 'A3_inv'], how: 'mean', name: 'Média A' }, { kind: 'combine', columns: ['A1', 'A2'], how: 'sum', name: 'Soma' },
    { kind: 'recode', column: 'sexo', name: 'gênero', map: [['f', 'mulher'], ['m', 'homem']] }, { kind: 'cut', column: 'idade', name: 'faixa', limits: [30, 45] },
    { kind: 'keep', column: 'idade', range: [20, null] }, { kind: 'drop', cases: [3, 8] })
  const pt = written(described(d, ['Média A']), 'pt'), en = written(described(d, ['Média A']), 'en')
  expect(pt.sample).toMatch(/Antes da análise, \d+ casos foram excluídos \(permanência dos casos com idade a partir de 20; linhas 3 e 8 da base\)\./)
  expect(pt.sample).toContain('A escala de A3, de 1 a 3, foi invertida e originou A3_inv.')
  expect(pt.sample).toContain('A variável Média A corresponde à média de A1, A2 e A3_inv, calculada para os casos com ao menos metade das respostas.')
  expect(pt.sample).toMatch(/\d valores ausentes em A1, A2 e A3 foram substituídos pelo valor esperado segundo as demais respostas do mesmo caso \(algoritmo EM\)\. Esse procedimento trata os valores imputados como se tivessem sido observados, o que tende a subestimar a incerteza das estimativas \(Schafer; Graham, 2002\)\./i)
  // Criadas e não usadas.
  expect(pt.sample).not.toMatch(/Soma|gênero|faixa/)
  expect(en.sample).toMatch(/Before the analysis, \d+ cases were excluded \(retention of the cases with idade of at least 20; rows 3 and 8 of the data set\)\./)
  expect(en.sample).toContain('The variable Média A is the mean of A1, A2 and A3_inv')
  const other = written(described(d, ['gênero', 'faixa']), 'pt')
  expect(other.sample).toContain('A variável gênero resulta da recodificação de sexo (f = mulher; m = homem).')
  expect(other.sample).toContain('A variável faixa resulta da divisão de idade em faixas, com limites em 30 e 45.')
  expect(other.sample).not.toMatch(/Média A|invertida|ausentes em/)
  for (const x of [pt, en, other]) { expect(asksReader(x.sample)).toEqual([]); expect(casual(x.sample)).toEqual([]) }
  // O que se preencheu depois da média não entrou nela.
  const late = after(imported, { kind: 'combine', columns: ['A1', 'A2'], how: 'mean', name: 'Média A' }, { kind: 'fill', columns: ['A1', 'A2'], how: 'mean' })
  expect(written(described(late, ['Média A']), 'pt').sample).not.toMatch(/ausentes em/)
  expect(written(described(late, ['A1']), 'pt').sample).toMatch(/valores ausentes em A1 e A2 foram substituídos pela média da variável|valor ausente em A1 e A2 foi substituído/)
  // Casos trazidos de volta não foram excluídos.
  expect(written(described(after(d, { kind: 'restore' }), ['Média A']), 'pt').sample).not.toMatch(/excluído/)
})
