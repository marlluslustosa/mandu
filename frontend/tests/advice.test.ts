import { expect, it } from 'vitest'
import type { Column, Dataset } from '../src/model/types.ts'
import { advise } from '../src/stats/advice.ts'
import { dataDefinition } from '../src/stats/index.ts'

const t = (pt: string) => pt
const cycle = (...v: (string | number)[]) => Array.from({ length: 40 }, (_, i) => v[(i * 3 + Math.floor(i / 7)) % v.length])
const columns = [
  { name: 'sat', kind: 'number', values: cycle(1, 2, 3, 4, 5) }, { name: 'idade', kind: 'number', values: Array.from({ length: 40 }, (_, i) => 20 + i) },
  { name: 'Região', kind: 'number', values: cycle(1, 2, 3, 4) }, { name: 'curso', kind: 'text', values: cycle('Direito', 'Letras') },
] as Column[]
const d: Dataset = { revision: 'd', name: 'x', rows: 40, columns, missingCodes: [] }
const told = (id: 'relate' | 'compare', roles: Record<string, string[]>, more = {}) => advise(id, dataDefinition(id, t).roles, { ...dataDefinition(id, t).defaults, roles, ...more } as never, d, t).map((a) => a.id)

it('avisa sobre palavras, códigos de categoria e respostas ordinais, e só quando cabe', () => {
  expect(told('relate', { columns: ['sat', 'idade'] })).toEqual(['words', 'order'])
  expect(told('relate', { columns: ['sat', 'idade'] }, { method: 'spearman' })).toEqual(['words'])
  expect(told('relate', { columns: ['idade', 'Região'] })).toEqual(['words', 'codes'])
  expect(told('compare', { outcomes: ['idade'], group: ['curso'] })).toEqual([])
  expect(told('compare', { outcomes: ['sat'], group: ['curso'] })).toEqual(['order'])
})
