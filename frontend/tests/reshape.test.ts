import { describe, expect, it } from 'vitest'
import { appendData, joinData, keys, matching, seriesIn, toLong, toWide, type Shaped } from '../src/data/reshape.ts'
import { prepareData } from '../src/data/prepare.ts'
import type { Column, Dataset } from '../src/model/types.ts'

const n = (name: string, values: (number | null)[]): Column => ({ name, kind: 'number', values })
const s = (name: string, values: (string | null)[]): Column => ({ name, kind: 'text', values })
const base = (columns: Column[]): Dataset => ({ revision: 'r', name: 'a', rows: columns[0].values.length, columns, missingCodes: [] })
const table = (x: unknown) => Object.fromEntries((x as Shaped).dataset.columns.map((c) => [c.name, c.values]))

describe('juntar arquivos', () => {
  const d = base([s('matrícula', ['001', '002', '003', '004', null]), n('nota', [5, 6, 7, 8, 9])])
  const b = { name: 'renda', rows: 4, columns: [n('MATRICULA', [3, 1, 2, 9]), n('nota', [30, 10, 20, 90]), s('uf', ['PI', 'CE', 'MA', 'BA'])] }
  const on: [string, string] = ['matrícula', 'MATRICULA']
  it('acha a identificação e conta quem está em cada arquivo', () => {
    expect(keys(d, b)[0]).toEqual(on)
    expect(matching(d, b, on)).toEqual({ both: 3, onlyFirst: 1, onlySecond: 1, repeatedFirst: 0, repeatedSecond: 0 })
  })
  it('traz as colunas pela identificação, sem se perder na ordem nem nos zeros à esquerda', () => {
    expect(table(joinData(d, b, on, 'first'))).toEqual({ matrícula: ['001', '002', '003', '004', null], nota: [5, 6, 7, 8, 9], nota_2: [10, 20, 30, null, null], uf: ['CE', 'MA', 'PI', null, null] })
    expect(table(joinData(d, b, on, 'both')).nota).toEqual([5, 6, 7])
    expect(table(joinData(d, b, on, 'all'))['matrícula']).toEqual(['001', '002', '003', '004', null, '9'])
    expect(joinData(d, { ...b, columns: [n('MATRICULA', [70, 71, 72, 73]), b.columns[2]] }, on, 'first')).toBe('none')
  })
  it('repete a linha de quem aparece mais vezes no segundo arquivo, e para quando os dois repetem', () => {
    const many = { name: 'x', rows: 3, columns: [n('id', [1, 1, 2]), n('v', [1, 2, 3])] }
    expect(table(joinData(d, many, ['matrícula', 'id'], 'both'))).toMatchObject({ nota: [5, 5, 6], v: [1, 2, 3] })
    expect(joinData(base([n('id', [1, 1, 3]), n('w', [1, 2, 3])]), many, ['id', 'id'], 'first')).toBe('repeated')
  })
  it('quem estava fora do cálculo continua fora', () => {
    const cut = prepareData(d, { kind: 'drop', cases: [2] })
    const out = joinData((cut as Shaped).dataset, b, on, 'first') as Shaped
    expect(out.dataset.excluded?.cases).toEqual([1])
    expect(out.dataset.rows).toBe(4)
    expect(table(out).uf).toEqual(['CE', 'PI', null, null])
  })
  it('põe mais casos embaixo, com vazio no que falta', () => {
    expect(table(appendData(d, { name: 'c', rows: 1, columns: [n('Nota', [1]), n('x', [2])] }))).toEqual({ matrícula: ['001', '002', '003', '004', null, null], nota: [5, 6, 7, 8, 9, 1], x: [null, null, null, null, null, 2] })
  })
})

describe('formato da tabela', () => {
  const d = base([s('aluno', ['a', 'b', 'c']), s('sexo', ['f', 'm', 'f']), n('nota_1', [1, 2, 3]), n('nota_2', [4, null, 6]), n('humor_1', [7, 8, 9]), n('humor_2', [1, 2, 3])])
  const words = { value: 'valor', moment: 'momento', id: 'caso' }
  it('reconhece as colunas da mesma pergunta', () => {
    expect(seriesIn(['nota_1', 'nota_2', 'humor_1', 'humor_2'])?.series).toEqual([{ name: 'nota', columns: ['nota_1', 'nota_2'] }, { name: 'humor', columns: ['humor_1', 'humor_2'] }])
    expect(seriesIn(['x10', 'x2'])?.moments).toEqual(['2', '10'])
    expect(seriesIn(['nota_1', 'nota_2', 'humor_1'])).toBeNull()
    expect(seriesIn(['pré', 'pós'])).toBeNull()
  })
  it('vai e volta sem perder nada', () => {
    const long = toLong(d, ['nota_1', 'nota_2', 'humor_1', 'humor_2'], words) as Shaped
    expect(table(long)).toEqual({ aluno: ['a', 'a', 'b', 'b', 'c', 'c'], sexo: ['f', 'f', 'm', 'm', 'f', 'f'], momento: [1, 2, 1, 2, 1, 2], nota: [1, 4, 2, null, 3, 6], humor: [7, 1, 8, 2, 9, 3] })
    expect(table(toWide(long.dataset, 'aluno', 'momento'))).toEqual(Object.fromEntries(d.columns.map((c) => [c.name, c.values])))
  })
  it('sem número no nome, o nome da coluna diz o momento; sem identificação, cria uma', () => {
    const x = toLong(base([n('antes', [1, 2, 3]), n('depois', [4, 5, 6])]), ['antes', 'depois'], words)
    expect(table(x)).toEqual({ caso: [1, 1, 2, 2, 3, 3], momento: ['antes', 'depois', 'antes', 'depois', 'antes', 'depois'], valor: [1, 4, 2, 5, 3, 6] })
  })
  it('avisa quando a mesma pessoa se repete no mesmo momento', () => {
    expect(toWide(base([s('id', ['a', 'a', 'b']), n('m', [1, 1, 1]), n('v', [1, 2, 3])]), 'id', 'm')).toEqual({ repeated: 1 })
    expect(table(toWide(base([s('id', ['a', 'a', 'b']), n('v', [1, 2, 3])]), 'id'))).toEqual({ id: ['a', 'b'], v_1: [1, 3], v_2: [2, null] })
  })
})
