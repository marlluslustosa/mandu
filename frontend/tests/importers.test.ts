import { readFileSync } from 'node:fs'
import { strToU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { RRandom } from '../src/core/rng.ts'
import { readFile, toTable } from '../src/data/import.ts'
import type { Column } from '../src/model/types.ts'

const bytes = (n: string) => readFileSync(new URL(`./files/${n}`, import.meta.url))
const expected = JSON.parse(bytes('esperado.json').toString()) as Record<string, (string | number | null)[]>
const load = async (n: string) => {
  const r = await readFile(new File([bytes(n)], n))
  return 'sheets' in r ? { columns: toTable(r.sheets[0].rows, { encoding: '', delimiter: '' }).columns, absent: [], sheets: r.sheets } : { columns: r.table.columns, absent: r.table.absent ?? [], sheets: [] }
}
const same = (columns: Column[], names: string[], change: (n: string, v: string | number | null) => string | number | null = (_n, v) => v) => {
  expect(columns.map((c) => c.name)).toEqual(names)
  for (const c of columns)
    c.values.forEach((v, i) => {
      const e = change(c.name, expected[c.name][i])
      const at = `${c.name}, linha ${i + 1}`
      if (typeof e === 'number') expect(v as number, at).toBeCloseTo(e, 9)
      else expect(v, at).toBe(typeof e === 'string' ? e.trimEnd() : e)
    })
}

describe('arquivos de outros programas, gravados pelo haven e pelo LibreOffice', () => {
  const all = Object.keys(expected)
  it.each(['b.sav', 'n.sav', 'z.zsav'])('SPSS: %s', async (f) => {
    const { columns, absent } = await load(f)
    // O intervalo de −3 a 0 foi declarado ausente no arquivo.
    same(columns, all, (n, v) => (n.startsWith('um_nome') && (v as number) <= 0 ? null : n === 'item_1' && v === 99 ? null : v))
    expect(absent.find((x) => x.column === 'item_1')?.codes).toMatch(/^99/)
  })
  it.each(['v8.dta', 'v12.dta', 'v13.dta', 'v14.dta', 'v15.dta'])('Stata: %s', async (f) => {
    const { columns } = await load(f)
    same(columns.map((c) => (c.kind === 'text' ? { ...c, values: c.values.map((v) => v?.trimEnd() ?? null) } : c)), /v8|v12/.test(f) ? all.filter((n) => n !== 'longo') : all)
  })
  it('SPSS: o código de ausente vale só na coluna que o declara, e os nomes das respostas vêm junto', async () => {
    const r = await readFile(new File([bytes('rotulos.sav')], 'rotulos.sav'))
    if (!('table' in r)) throw new Error('tabela')
    const c = Object.fromEntries(r.table.columns.map((x) => [x.name, x]))
    expect(c.renda.values).toEqual([1, 2, null, 3, null, 1, 2, 3, 1, 2, 3, 1])
    // O 9 é resposta de verdade em filhos.
    expect(c.filhos.values.filter((v) => v === 9)).toHaveLength(3)
    expect(c.nota.values).toEqual([null, 10, 20, null, 30, 40, 50, 60, 70, 80, 97, null])
    expect(c.uf.values.filter((v) => v === null)).toHaveLength(2)
    expect(c.sexo).toMatchObject({ label: 'Sexo da pessoa', answers: { 1: 'Masculino', 2: 'Feminino' } })
    expect(c.renda).toMatchObject({ label: 'Renda da família em salários', answers: { 1: 'Até 1', 2: 'De 1 a 3', 3: 'Mais de 3' } })
    expect(c.renda.answers).not.toHaveProperty('9')
    expect(c.uf.answers).toEqual({ CE: 'Ceará', PI: 'Piauí' })
    expect(c.filhos).not.toHaveProperty('label')
    expect(r.table.absent).toEqual([{ column: 'renda', codes: '9 (Não respondeu)', count: 2 }, { column: 'nota', codes: '-5, -1, 98', count: 3 }, { column: 'uf', codes: 'XX', count: 2 }])
    expect(r.table.weight).toBe('peso')
  })
  it.each([8, 12, 13, 15])('Stata %i: nomes das respostas e texto das perguntas', async (v) => {
    const { columns } = await load(`rotulos-v${v}.dta`)
    const c = Object.fromEntries(columns.map((x) => [x.name, x]))
    expect(c.sexo).toMatchObject({ label: 'Sexo da pessoa', answers: { 1: 'Masculino', 2: 'Feminino' } })
    expect(c.renda.answers).toEqual({ 1: 'Até 1', 2: 'De 1 a 3', 3: 'Mais de 3', 9: 'Não respondeu' })
    expect(c.filhos).not.toHaveProperty('answers')
  })
  it.each(['p.xls', 'p.ods'])('planilha: %s', async (f) => {
    const { columns, sheets } = await load(f)
    expect(sheets.map((s) => s.name)).toEqual(['Dados', 'Outra'])
    same(columns, all)
  })
  it('arquivo que não é do formato dá erro, sem travar', async () => {
    for (const n of ['a.sav', 'a.dta', 'a.ods']) await expect(readFile(new File([new Uint8Array(900).fill(7)], n))).rejects.toThrow()
  })
  // Cada byte trocado ou cortado precisa virar leitura ou erro, sem gastar a memória do navegador nem ficar em laço.
  it.each(['b.sav', 'n.sav', 'z.zsav', 'rotulos.sav', 'v8.dta', 'v12.dta', 'v15.dta', 'rotulos-v8.dta', 'rotulos-v15.dta', 'p.xls', 'p.ods'])('%s danificado não trava', async (n) => {
    const [good, draw] = [bytes(n), new RRandom(7)]
    const u = () => draw.uniform()
    for (let k = 0; k < 60; k++) {
      const b = new Uint8Array(good)
      const head = k % 3 === 0 ? b.length : Math.min(b.length, 600)
      for (let j = 0; j <= k % 5; j++) b[Math.floor(u() * head)] = [0, 255, 127, 1, Math.floor(u() * 256)][Math.floor(u() * 5)]
      const start = performance.now()
      await readFile(new File([k % 4 === 0 ? b.slice(0, Math.floor(u() * b.length)) : b], n)).catch((e: unknown) => expect(e).toBeInstanceOf(Error))
      expect(performance.now() - start).toBeLessThan(3000)
    }
  })
})

describe('o nome do arquivo nem sempre diz o formato', () => {
  const sheet = (rows: string) => zipSync({
    '[Content_Types].xml': strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>'),
    '_rels/.rels': strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    'xl/workbook.xml': strToU8('<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Dados" sheetId="1" r:id="r1"/></sheets></workbook>'),
    'xl/_rels/workbook.xml.rels': strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'),
    'xl/worksheets/sheet1.xml': strToU8(`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`),
  })
  const rows = '<row r="1"><c r="A1" t="inlineStr"><is><t>a</t></is></c></row><row r="2"><c r="A2"><v>1</v></c></row>'
  const read = async (b: Uint8Array<ArrayBuffer>, n: string) => {
    const r = await readFile(new File([b], n))
    return 'sheets' in r ? r.sheets[0].rows : r.table.columns
  }
  it('planilha antiga chamada de .xlsx e texto chamado de .xlsx ou .xls', async () => {
    expect(await read(new Uint8Array(bytes('p.xls')), 'p.xlsx')).toEqual(await read(new Uint8Array(bytes('p.xls')), 'p.xls'))
    for (const n of ['a.xlsx', 'a.xls']) expect(await read(new Uint8Array(strToU8('a;b\n1,5;2\n')), n)).toMatchObject([{ name: 'a', values: [1.5] }, { name: 'b', values: [2] }])
  })
  it('uma célula perdida no canto da planilha explica o que fazer, em vez de travar', async () => {
    const start = performance.now()
    await expect(read(new Uint8Array(sheet(`${rows}<row r="1048576"><c r="XFD1048576"><v>1</v></c></row>`)), 'a.xlsx')).rejects.toThrow('far')
    expect(performance.now() - start).toBeLessThan(3000)
  })
})
