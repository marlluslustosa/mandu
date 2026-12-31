import { describe, expect, it } from 'vitest'
import { calculate, FormulaError, asName, readDates } from '../src/data/formula.ts'
import { prepareData } from '../src/data/prepare.ts'
import type { Column, Dataset } from '../src/model/types.ts'

const columns: Column[] = [
  { name: 'q1', kind: 'number', values: [1, 4, null, 9] }, { name: 'q2', kind: 'number', values: [2, 0, 3, null] }, { name: 'Nota final', kind: 'number', values: [7, 5.5, 8, 10] },
  { name: 'x-y', kind: 'number', values: [1, 2, 3, 4] }, { name: 'e', kind: 'number', values: [1, 1, 0, 0] },
  { name: 'sexo', kind: 'number', values: [1, 2, 2, null], answers: { 1: 'Masculino', 2: 'Feminino' } }, { name: 'cidade', kind: 'text', values: ['Rio', 'Picos', null, 'Rio'] },
  { name: 'entrada', kind: 'text', values: ['2020-01-31', '2020-03-01', '2021-12-31', '2024-02-29'] }, { name: 'saida', kind: 'text', values: ['29/02/2020', '01/03/2023', '15/01/2022', 'em curso'] },
]
const go = (text: string, lang: 'pt' | 'en' = 'pt') => calculate(text, columns, (c) => c.values, 4, lang)
const bad = (text: string, lang: 'pt' | 'en' = 'pt') => { try { go(text, lang) } catch (e) { if (e instanceof FormulaError) return e.pt; throw e } return 'sem erro' }

describe('fórmulas entre colunas', () => {
  it.each<[string, (number | string | null)[]]>([
    ['q1 + q2 * 2', [5, 4, null, null]], ['(q1 + q2) * 2', [6, 8, null, null]], ['Nota final - q1', [6, 1.5, null, 1]], ['[x-y] ^ 2', [1, 4, 9, 16]], ['-[x-y]^2', [-1, -4, -9, -16]], ['2^[x-y]^2', [2, 16, 512, 65536]],
    ['q1 / q2', [0.5, null, null, null]], ['q1 * 0,5', [0.5, 2, null, 4.5]], ['RAIZ(q1)', [1, 2, null, 3]], ['raiz(q1)', [1, 2, null, 3]], ['LN(EXP(q1))', [1, 4, null, 9]], ['LOG10(q2 - 2)', [null, null, 0, null]],
    ['MÉDIA(q1; q2)', [1.5, 2, 3, 9]], ['media(q1; q2)', [1.5, 2, 3, 9]], ['SOMA(q1; q2)', [3, 4, null, null]], ['MÁXIMO(q1; q2)', [2, 4, 3, 9]], ['ARRED(q1 / 3; 2)', [0.33, 1.33, null, 3]], ['RESTO([x-y]; 2)', [1, 0, 1, 0]],
    ['SE(Nota final >= 7; 1; 0)', [1, 0, 1, 1]], ['SE(Nota final >= 7 e q1 > 1; "sim"; "não")', ['não', 'não', null, 'sim']], ['SE(e = 1 e e = 1; 1; 0)', [1, 1, 0, 0]], ['q1 > 3 ou q2 = 2', [1, 1, null, null]], ['NÃO(e)', [0, 0, 1, 1]], ['VAZIO(q1)', [0, 0, 1, 0]],
    ['sexo = "Feminino"', [0, 1, 1, null]], ['cidade = "Rio"', [1, 0, null, 1]], ['cidade <> “Rio”', [0, 1, null, 0]],
    ['saida - entrada', [29, 1095, 15, null]], ['DIAS(entrada; saida)', [29, 1095, 15, null]], ['MESES(entrada; saida)', [0, 36, 0, null]], ['ANOS(entrada; saida)', [0, 3, 0, null]], ['SEMESTRES(entrada; saida)', [0, 6, 0, null]], ['SEMANAS(entrada; saida)', [4, 156, 2, null]],
    ['ANOS(entrada; "31/01/2030")', [10, 9, 8, 5]], ['ANO(entrada)', [2020, 2020, 2021, 2024]], ['MÊS(saida)', [2, 3, 1, null]], ['entrada + 1', ['2020-02-01', '2020-03-02', '2022-01-01', '2024-03-01']], ['entrada >= "01/01/2021"', [0, 0, 1, 1]],
  ])('%s', (text, want) => { const v = go(text).values; want.forEach((w, i) => (typeof w === 'number' ? expect(v[i]).toBeCloseTo(w, 12) : expect(v[i]).toBe(w))) })

  it('em inglês, a vírgula separa e o ponto é decimal', () => {
    expect(go('IF(q1>3,1,0)', 'en').values).toEqual([0, 1, null, 1])
    expect(go('ROUND(q1 * 0.55, 1)', 'en').values).toEqual([0.6, 2.2, null, 5])
  })
  it('o escore z usa a média e o desvio-padrão de quem está no cálculo', () => {
    const z = go('Z([x-y])').values as number[]
    expect(z.reduce((a, b) => a + b)).toBeCloseTo(0, 12)
    expect(z[3]).toBeCloseTo(1.5 / Math.sqrt(5 / 3), 12)
    expect(calculate('Z([x-y])', columns, (c) => c.values, 4, 'pt', new Set([3])).values).toEqual([-1, 0, 1, 2])
  })
  it('conta o que ficou sem resposta e as células que não são datas', () => {
    expect(go('q1 / q2').lost).toBe(1)
    expect(go('saida - entrada').unread).toBe(1)
  })
  it.each([
    ['', /Escreva/], ['q1 +', /falta um valor/i], ['q9 + 1', /coluna chamada q9/], ['FOO(q1)', /função FOO/], ['(q1', /parêntese/], ['q1)', /a mais/], ['q1 q2', /operação/], ['cidade + 1', /texto/], ['entrada * 2', /data/], ['LN(entrada)', /data/], ['SE(q1; 1)', /pede 3 partes/],
    ['SE(q1 > 3; 1; "a")', /mesmo tipo/], ['SE(q1>3,1,0)', /pede 3 partes/], ['cidade > "a"', /só podem/], ['sexo = "feminino"', /Ninguém/], ['1 + 1', /ao menos uma coluna/], ['DIAS(cidade; entrada)', /datas/], ['q1 $ 2', /Não entendi/], ['q1 = ""', /VAZIO/], ['LN(0 - [x-y])', /para ninguém/], ['* q1', /Falta um valor/],
  ])('explica o erro em %s', (text, want) => expect(bad(text)).toMatch(want))

  it('decide se o dia ou o mês vem primeiro pelos valores', () => {
    expect(readDates(['03/04/2020', '25/12/2020'], 'en')).toEqual(readDates(['2020-04-03', '2020-12-25'], 'pt'))
    expect(readDates(['03/04/2020', '12/25/2020'], 'pt')).toEqual(readDates(['2020-03-04', '2020-12-25'], 'pt'))
    expect(readDates(['03/04/2020'], 'pt')).toEqual(readDates(['2020-04-03'], 'pt'))
    expect(readDates(['03/04/2020'], 'en')).toEqual(readDates(['2020-03-04'], 'pt'))
    expect(readDates(['31/02/2020', '01/02/2020 10:35', '5/1/99'], 'pt')).toEqual([null, 18293, 10596])
    expect(readDates(['1.5', 'a'], 'pt')).toBeNull()
  })
  it('todo nome de coluna pode ser citado', () => {
    for (const name of ['q1', 'Nota final', 'x-y', 'e', '2ª prova', 'renda (R$)', 'a]b', 'SE', 'média']) expect(calculate(`${asName(name)} + 1`, [{ name, kind: 'number', values: [1, 2] }], (c) => c.values, 2, 'pt').values).toEqual([2, 3])
  })
  it('vira uma coluna nova, registrada, sem mudar a revisão dos dados, também para quem está de fora', () => {
    const d = { name: 'a', revision: 'r', rows: 4, missingCodes: [], columns } as unknown as Dataset
    const less = prepareData(d, { kind: 'drop', cases: [1] })
    if (typeof less === 'string') throw new Error(less)
    const out = prepareData(less.dataset, { kind: 'formula', text: 'Nota final * 2', name: 'dobro', lang: 'pt' })
    if (typeof out === 'string') throw new Error(out)
    expect(out.dataset.columns.at(-1)!.values).toEqual([11, 16, 20])
    expect(out.dataset.excluded!.columns.at(-1)!.values).toEqual([14])
    expect(out.dataset.revision).toBe(less.dataset.revision)
    expect(out.dataset.prepared!.at(-1)).toMatchObject({ kind: 'formula', from: ['Nota final'], how: 'Nota final * 2', made: ['dobro'] })
    expect(prepareData(d, { kind: 'formula', text: 'zz', name: 'x', lang: 'pt' })).toBe('formula')
  })
})
