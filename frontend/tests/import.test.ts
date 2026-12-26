import { strToU8, zipSync } from 'fflate'
import { describe as group, expect, it } from 'vitest'
import { dataSheet, decode, describe, guessMissingCodes, isoDay, parseCodes, parseCsv, parseNumber, toTable } from '../src/data/import.ts'
import { readOds } from '../src/data/sheets.ts'

const bytes = (s: string) => new TextEncoder().encode(s)

group('leitura de números', () => {
  it.each([
    ['1,5', 1.5], ['1.5', 1.5], ['1.234,56', 1234.56], ['1,234.56', 1234.56], ['-99', -99], ['−3', -3], ['1e-3', 0.001], ['.5', 0.5],
    ['12a', null], ['', null], ['1,2,3', null], ['Infinity', null], ['2024-01-01', null],
    ['1.234.567', 1234567], ['1,234,567', 1234567], ['1.23.456', null], ['1e999', null],
  ])('%s', (text, value) => expect(parseNumber(text)).toBe(value))
})

group('CSV', () => {
  it('separa por ponto e vírgula, com vírgula decimal, BOM e célula vazia', () => {
    const t = parseCsv(bytes('\uFEFFa;b;c\r\n1,5;x;2\r\n;y;3\r\n'))
    expect(t).toMatchObject({ rows: 2, delimiter: ';', decimalComma: true, encoding: 'UTF-8', generatedHeader: false })
    expect(t.columns).toEqual([
      { name: 'a', kind: 'number', values: [1.5, null] }, { name: 'b', kind: 'text', values: ['x', 'y'] }, { name: 'c', kind: 'number', values: [2, 3] },
    ])
  })
  it('reconhece Windows-1252', () => {
    const t = parseCsv(Uint8Array.from([0x72, 0x65, 0x67, 0x69, 0xe3, 0x6f, 0x2c, 0x78, 0x0a, 0x31, 0x2c, 0x32, 0x0a]))
    expect(t.encoding).toBe('Windows-1252')
    expect(t.columns.map((c) => c.name)).toEqual(['região', 'x'])
  })
  it('lê a instrução sep= do Excel e campos com quebra de linha', () => {
    const t = parseCsv(bytes('sep=,\n"a, b",c\n"1","2\n3"\n'))
    expect(t.columns.map((c) => c.name)).toEqual(['a, b', 'c'])
    expect(t.columns[1].values).toEqual(['2\n3'])
  })
  it('sem cabeçalho, cria V1, V2; nomes repetidos ganham sufixo', () => {
    expect(parseCsv(bytes('1,2\n3,4\n')).columns.map((c) => c.name)).toEqual(['V1', 'V2'])
    const t = parseCsv(bytes('q,q,q_2\n1,2,3\n'))
    expect(t.columns.map((c) => c.name)).toEqual(['q', 'q_2', 'q_2_2'])
    expect(t.renamed).toHaveLength(2)
  })
  it('arquivo vazio ou só com cabeçalho é erro', () => {
    expect(() => parseCsv(bytes(''))).toThrow()
    expect(() => parseCsv(bytes('a,b\n'))).toThrow()
  })
  it('uma coluna só, sem separador', () => {
    const t = parseCsv(bytes('nota\n1\n2\n'))
    expect(t.columns).toEqual([{ name: 'nota', kind: 'number', values: [1, 2] }])
  })
  it('uma coluna só, com vírgula decimal, não vira duas', () => {
    expect(parseCsv(bytes('nota\n1,5\n2,25\n3,75\n')).columns).toEqual([{ name: 'nota', kind: 'number', values: [1.5, 2.25, 3.75] }])
  })
  it('uma aspa sem par não engole as linhas seguintes', () => {
    const t = parseCsv(bytes('nome;nota;obs\nAna;1;"boa\nBia;2;ruim\nCaio;3;"ótima"\n'))
    expect(t.columns.map((c) => c.values)).toEqual([['Ana', 'Bia', 'Caio'], [1, 2, 3], ['"boa', 'ruim', 'ótima']])
  })
  it('texto UTF-16 sem marca no começo', () => {
    const le = new Uint8Array([...'nome;nota\nJoão;1,5\nÂngela;2\n'].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8]))
    expect(decode(le).encoding).toBe('UTF-16')
    expect(parseCsv(le).columns[0].values).toEqual(['João', 'Ângela'])
  })
  it('foto ou outro arquivo binário é recusado', () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...Array.from({ length: 900 }, (_, i) => (i * 37) % 256)])
    expect(() => parseCsv(png)).toThrow('format')
  })
  it('mais linhas do que cabem em uma chamada de função', () => {
    expect(parseCsv(bytes(`a;b\n${'1;2\n'.repeat(150000)}`)).rows).toBe(150000)
  })
})

group('planilha', () => {
  it('aceita células numéricas, datas e colunas vazias', () => {
    const t = toTable([['a', null, 'd'], [1, null, new Date('2026-01-02T00:00:00Z')], [2.5, null, null]], { encoding: 'XLSX', delimiter: '' })
    expect(t.columns).toEqual([{ name: 'a', kind: 'number', values: [1, 2.5] }, { name: 'd', kind: 'text', values: ['2026-01-02', null] }])
  })
})

group('ausentes e descritivas', () => {
  it('data que não existe vira ausente, e não erro', () => {
    expect(isoDay(Date.UTC(2024, 1, 29))).toBe('2024-02-29')
    for (const ms of [NaN, Infinity, 1e17, -1e17]) expect(isoDay(ms)).toBeNull()
  })
  it('coluna em que todos responderam o mesmo não tem curtose nem assimetria', () => {
    const d = describe({ name: 'a', kind: 'number', values: Array<number>(30).fill(0.1) }, [])
    expect([d.sd, d.skewness, d.kurtosis].map((x) => x || null)).toEqual([null, null, null])
  })
  it('campo de códigos vazio não apaga os zeros dos dados', () => {
    expect(parseCodes('')).toEqual([])
    expect(parseCodes('  ')).toEqual([])
    expect(parseCodes('-99; 0 -99 x -1,5')).toEqual([-99, 0, -1.5])
  })
  it('sugere −99, mas não um −9 plausível', () => {
    expect(guessMissingCodes([{ name: 'a', kind: 'number', values: [1, 7, -99] }, { name: 'b', kind: 'number', values: [-9, -3, 4] }])).toEqual([-99])
  })
  it.each([
    [[1, 2, 7, null], 'ordinal'], [[0, 1, 1], 'binary'], [[1.5, 2, 3], 'metric'], [[18, 45, 70], 'metric'],
  ])('deduz a escala de %j', (values, scale) => expect(describe({ name: 'a', kind: 'number', values }, []).scale).toBe(scale))
  it('ignora ausentes e usa curtose em excesso', () => {
    const d = describe({ name: 'a', kind: 'number', values: [1, 2, 3, 4, 5, -99, null] }, [-99])
    expect(d).toMatchObject({ valid: 5, missing: 2, mean: 3, median: 3, min: 1, max: 5, skewness: 0 })
    expect(d.sd).toBeCloseTo(Math.sqrt(2.5), 12)
    expect(d.kurtosis).toBeCloseTo(1.7 - 3, 12)
  })
})

group('planilha com aba de capa', () => {
  const base = [['q1', 'q2'], ...Array.from({ length: 8 }, (_, i) => [i % 5, i % 3])]
  it('abre na aba dos dados, e a capa continua disponível', () => {
    expect(dataSheet([{ name: 'Capa', rows: [['Pesquisa 2024']] }, { name: 'Dados', rows: base }])).toBe(1)
    expect(dataSheet([{ name: 'Leia', rows: Array.from({ length: 12 }, () => ['instrução']) }, { name: 'Dados', rows: base }])).toBe(1)
    expect(dataSheet([{ name: 'Dados', rows: base }, { name: 'Outra', rows: base }])).toBe(0)
    expect(dataSheet([{ name: 'Vazia', rows: [] }, { name: 'Pouco', rows: [['a'], [1], [2]] }])).toBe(1)
    expect(dataSheet([{ name: 'Vazia', rows: [] }])).toBe(0)
  })
  it('um “>” na fórmula do ODS não apaga a célula', () => {
    const xml = '<table:table table:name="D"><table:table-row><table:table-cell table:formula="of:=IF([.B2]>3;1;2)" office:value-type="string"><text:p>alto</text:p></table:table-cell></table:table-row></table:table>'
    expect(readOds(zipSync({ 'content.xml': strToU8(xml) }))[0].rows).toEqual([['alto']])
  })
})
