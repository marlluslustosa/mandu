import Papa from 'papaparse'
import type { T } from '../i18n.ts'
import type { Column } from '../model/types.ts'
import type { Absent } from './stat.ts'

export interface Table {
  columns: Column[]
  rows: number
  /** Como o arquivo foi interpretado, para o usuário conferir. */
  encoding: string
  delimiter: string
  decimalComma: boolean
  generatedHeader: boolean
  renamed: string[]
  /** O que foi deixado de lado em volta da tabela; cada parte pode voltar. */
  frame?: Frame
  /** Colunas com “1.200”, que pode ser mil e duzentos ou um vírgula dois. */
  thousands?: string[]
  /** O que o SPSS declara como ausente, já em branco em cada coluna. */
  absent?: Absent[]
  /** Coluna que pondera os casos no SPSS. */
  weight?: string
  /** As linhas como vieram, para ler de novo com outra moldura. */
  source?: { raw: Cell[][]; meta: { encoding: string; delimiter: string } }
}
/** Linhas do arquivo que não são respostas. */
export interface Frame {
  /** Título ou aviso acima do nome das colunas. */
  above?: string[]
  /** Linha com o texto das perguntas, logo abaixo do nome das colunas. */
  labels?: true
  /** Linhas de total ou média no fim. */
  below?: string[]
}

const EMPTY = new Set(['', 'na', 'n/a', '#n/a', 'nan', 'null', '.', '-', '#null!'])

/** UTF-8, UTF-16 com BOM ou, se os bytes não forem UTF-8 válido, Windows-1252 (Excel antigo). */
export function decode(bytes: Uint8Array): { text: string; encoding: string } {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder('utf-16le').decode(bytes), encoding: 'UTF-16' }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder('utf-16be').decode(bytes), encoding: 'UTF-16' }
  // Sem a marca inicial, o UTF-16 se entrega pelo zero ao lado de cada letra.
  if (bytes[0] && !bytes[1] && bytes[2] && bytes[3] === 0) return { text: new TextDecoder('utf-16le').decode(bytes), encoding: 'UTF-16' }
  if (bytes[0] === 0 && bytes[1] && bytes[2] === 0 && bytes[3]) return { text: new TextDecoder('utf-16be').decode(bytes), encoding: 'UTF-16' }
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), encoding: 'UTF-8' }
  } catch {
    return { text: new TextDecoder('windows-1252').decode(bytes), encoding: 'Windows-1252' }
  }
}

/** Número com ponto ou vírgula decimal; separador de milhar só quando os dois aparecem ou quando um deles se repete. */
export function parseNumber(raw: string): number | null {
  let s = raw.trim().replace(/^[−–]/, '-')
  const comma = s.lastIndexOf(',')
  const dot = s.lastIndexOf('.')
  if (comma >= 0 && dot >= 0) s = comma > dot ? s.replaceAll('.', '').replace(',', '.') : s.replaceAll(',', '')
  else if ((comma !== s.indexOf(',') || dot !== s.indexOf('.')) && /^[-+]?\d{1,3}(([.,])\d{3})(\2\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '')
  else if (comma >= 0) s = s.replace(',', '.')
  const n = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? Number(s) : NaN
  return Number.isFinite(n) ? n : null
}
/** Dia do calendário em AAAA-MM-DD; nulo quando o número não é uma data entre os anos 1 e 9999. */
export const isoDay = (ms: number): string | null => (ms >= -62135596800000 && ms < 253402300800000 ? new Date(ms).toISOString().slice(0, 10) : null)

type Cell = string | number | boolean | Date | null | undefined

const SUMMARY = /^(?:totais|total(?: geral)?|m[ée]dias?|somas?|desvio[ -]?padr[ãa]o|mean|average|sum|grand total|totals)\s*:?$/i
/** Acha o título em cima, o texto das perguntas abaixo do cabeçalho e os totais no fim. */
function frameOf(rows: string[][], width: number): { head: number; frame: Frame; labels?: string[]; body: string[][] } {
  const frame: Frame = {}
  const filled = (r: string[]) => r.filter((v) => v !== '').length
  let head = 0
  if (width > 2) {
    const sparse = (r: string[]) => filled(r) <= Math.max(1, width * 0.4)
    const at = rows.findIndex((r) => !sparse(r))
    // Só há título se, depois dele, vier uma linha inteira de nomes diferentes.
    if (at > 0 && at <= 15 && at < rows.length - 1 && filled(rows[at]) >= width * 0.8 && new Set(rows[at].filter(Boolean)).size === filled(rows[at]) && rows[at].every((v) => parseNumber(v) === null)) {
      frame.above = rows.slice(0, at).map((r) => r.filter(Boolean).join(' '))
      head = at
    }
  }
  let body = rows.slice(head + 1)
  let labels: string[] | undefined
  const imports = body.findIndex((r) => r.some((v) => /^\{"ImportId"/.test(v)))
  if (imports >= 0 && imports <= 1) {
    if (imports) labels = body[0]
    body = body.slice(imports + 1)
  } else if (body.length > 3 && width > 2) {
    // Tudo é número, menos a primeira linha: ela explica as colunas.
    const columns = Array.from({ length: width }, (_, j) => j).filter((j) => body.some((r) => (r[j] ?? '') !== ''))
    const told = columns.filter((j) => body[0][j] && !EMPTY.has(body[0][j].toLowerCase()) && parseNumber(body[0][j]) === null && body.slice(1).every((r) => EMPTY.has((r[j] ?? '').toLowerCase()) || parseNumber(r[j]) !== null) && body.slice(1).some((r) => parseNumber(r[j] ?? '') !== null))
    if (told.length > 2 && told.length >= columns.length * 0.8 && told.some((j) => body[0][j].length > 12)) { labels = body[0]; body = body.slice(1) }
  }
  if (labels || imports === 0) frame.labels = true
  let end = body.length
  const lead = (r: string[]) => r.find((v) => v !== '') ?? ''
  // Em uma matriz de correlações, as linhas de média e desvio-padrão fazem parte dela.
  const matrix = body.filter((r) => r[0] && rows[head].includes(r[0])).length > 1
  while (!matrix && end > 3 && SUMMARY.test(lead(body[end - 1])) && body[end - 1].filter(Boolean).slice(1).every((v) => parseNumber(v) !== null)) end--
  if (end < body.length) { frame.below = body.slice(end).map((r) => r.filter(Boolean).join(' ')); body = body.slice(0, end) }
  return { head, frame, ...(labels ? { labels } : {}), body }
}

/** `whole` lê todas as linhas, sem deixar nada de lado. */
export function toTable(raw: Cell[][], meta: { encoding: string; delimiter: string }, whole = false): Table {
  const text = (v: Cell) => (v === null || v === undefined ? '' : v instanceof Date ? (isoDay(v.getTime()) ?? '') : String(v).trim())
  const rows = raw.map((r) => Array.from(r, text)).filter((r) => r.some((v) => v !== ''))
  if (!rows.length) throw new Error('empty')
  const width = rows.reduce((w, r) => Math.max(w, r.length), 0)
  const cut = whole ? { head: 0, frame: {} as Frame, labels: undefined, body: rows.slice(1) } : frameOf(rows, width)
  const first = Array.from({ length: width }, (_, j) => rows[cut.head][j] ?? '')
  // Uma primeira linha toda numérica é dado, não cabeçalho.
  const generatedHeader = first.every((v) => v === '' || parseNumber(v) !== null)
  const body = generatedHeader ? rows : cut.body
  const frame = generatedHeader ? {} : cut.frame
  if (!body.length) throw new Error('empty')
  const renamed: string[] = []
  const used = new Set<string>()
  const keep = Array.from({ length: width }, (_, j) => j).filter((j) => (!generatedHeader && first[j] !== '') || body.some((r) => (r[j] ?? '') !== ''))
  let decimalComma = false
  const thousands: string[] = []
  const columns = keep.map((j): Column => {
    const base = generatedHeader || !first[j] ? `V${j + 1}` : first[j]
    let name = base
    for (let k = 2; used.has(name); k++) name = `${base}_${k}`
    if (name !== base) renamed.push(name)
    used.add(name)
    const cells = body.map((r) => r[j] ?? '')
    const label = generatedHeader ? undefined : cut.labels?.[j]
    const told = label && label !== name ? { label } : {}
    const filled = cells.filter((v) => !EMPTY.has(v.toLowerCase()))
    if (filled.length && filled.every((v) => parseNumber(v) !== null)) {
      if (filled.some((v) => /^[-−–]?\d*,\d+$/.test(v))) decimalComma = true
      if (filled.some((v) => /^[-−–]?[1-9]\d{0,2}[.,]\d{3}$/.test(v)) && filled.every((v) => /^[-−–]?(?:[1-9]\d{0,2}[.,]\d{3}|\d{1,3})$/.test(v))) thousands.push(name)
      return { name, kind: 'number', values: cells.map((v) => (EMPTY.has(v.toLowerCase()) ? null : parseNumber(v))), ...told }
    }
    return { name, kind: 'text', values: cells.map((v) => v || null), ...told }
  })
  return { columns, rows: body.length, ...meta, decimalComma, generatedHeader, renamed, source: { raw, meta }, ...(Object.keys(frame).length ? { frame } : {}), ...(thousands.length ? { thousands } : {}) }
}

/** Uma coluna de texto em que só restaram números passa a ser numérica. */
export function retype(c: Column): Column {
  if (c.kind === 'number') return c
  const filled = c.values.filter((v): v is string => v !== null && !EMPTY.has(v.toLowerCase()))
  if (!filled.length || filled.some((v) => parseNumber(v) === null)) return c
  return { ...c, kind: 'number', values: c.values.map((v) => (v === null ? null : parseNumber(v))) }
}

/** O que foi digitado em uma célula: número, texto, vazio (ausente) ou `undefined` se não couber na coluna. */
export function parseCell(kind: Column['kind'], raw: string): number | string | null | undefined {
  const s = raw.trim()
  if (EMPTY.has(s.toLowerCase())) return null
  return kind === 'text' ? s : (parseNumber(s) ?? undefined)
}

export function parseCsv(bytes: Uint8Array): Table {
  const { text, encoding } = decode(bytes)
  // Foto, PDF ou outro arquivo que não é texto.
  // eslint-disable-next-line no-control-regex
  if ((text.match(/[\0-\x08\x0e-\x1f]/g)?.length ?? 0) > 3 + text.length / 100) throw new Error('format')
  const clean = text.replace(/^\uFEFF/, '').replaceAll('\0', '')
  // "sep=;" é uma instrução do Excel, não uma linha de dados.
  const sep = /^sep=(.)\r?\n/i.exec(clean)
  const read = (delimiter: string, quoteChar = '"') => Papa.parse<string[]>(sep ? clean.slice(sep[0].length) : clean, { skipEmptyLines: 'greedy', delimiter, quoteChar, delimitersToGuess: [';', '\t', ',', '|'] })
  let r = read(sep?.[1] ?? '')
  // Uma aspa sem par engole o resto do arquivo em uma célula: vale a leitura sem aspas, se as linhas ficarem iguais.
  if (r.errors.some((e) => e.type === 'Quotes')) {
    const plain = read(r.meta.delimiter, '\0')
    if (plain.data.length >= r.data.length && plain.data.every((x) => x.length === plain.data[0].length)) r = { ...plain, data: plain.data.map((x) => x.map((c) => c.replace(/^"(.*)"$/, '$1'))) }
  }
  // Um só nome no cabeçalho é uma só coluna: a vírgula dos valores é decimal, e não separador.
  if (!sep && r.meta.delimiter === ',' && r.data[0]?.length === 1 && r.data.some((x) => x.length > 1)) r = read(';')
  return toTable(r.data, { encoding, delimiter: r.meta.delimiter })
}

export interface Sheet {
  name: string
  rows: Cell[][]
}
/** A primeira aba com cara de base: a capa e as instruções têm poucas linhas ou uma coluna só. */
export const dataSheet = (sheets: Sheet[]): number => {
  const full = (s: Sheet, columns: number) => s.rows.filter((r) => r.filter((v) => v !== null && v !== '').length >= columns).length
  const at = sheets.findIndex((s) => full(s, 2) > 5)
  return Math.max(0, at < 0 ? sheets.findIndex((s) => full(s, 1) > 1) : at)
}

/** Muitos sistemas exportam uma página com tabela e a chamam de planilha. */
const htmlTables = (html: string): Sheet[] =>
  [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('table')].filter((x) => !x.querySelector('table')).map((x, i) => ({
    name: x.caption?.textContent?.trim() || String(i + 1),
    rows: [...x.rows].map((r) => [...r.cells].flatMap((c) => [c.textContent ?? '', ...Array<string>(Math.min(c.colSpan, 100) - 1).fill('')])),
  }))

export async function readFile(file: File): Promise<{ sheets: Sheet[] } | { table: Table }> {
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (/\.(sav|zsav|dta)$/i.test(file.name)) {
    const { readSav, readDta } = await import('./stat.ts')
    const f = (/\.dta$/i.test(file.name) ? readDta : readSav)(bytes)
    if (!f.rows || !f.columns.length) throw new Error('empty')
    return { table: { ...f, delimiter: '', decimalComma: false, generatedHeader: false, renamed: [] } }
  }
  // O nome nem sempre diz o formato: há XLSX chamados de .xls, planilhas antigas chamadas de .xlsx e texto com os dois.
  if (/\.(xls[xm]?|ods)$/i.test(file.name)) {
    const { checkSize, readOds, readXls } = await import('./sheets.ts')
    if (bytes[0] === 0xd0) return { sheets: readXls(bytes) }
    if (bytes[0] === 0x50) {
      if (/\.ods$/i.test(file.name)) return { sheets: readOds(bytes) }
      checkSize(bytes)
      const { default: read } = await import('read-excel-file/browser')
      return { sheets: (await read(new Blob([bytes]))).map((s) => ({ name: s.sheet, rows: s.data as Cell[][] })) }
    }
    const { text } = decode(bytes)
    if (/^\s*<[!?a-z]/i.test(text)) {
      const sheets = htmlTables(text)
      if (!sheets.length) throw new Error('format')
      return { sheets }
    }
  }
  return { table: parseCsv(bytes) }
}

/** Códigos digitados. O campo vazio não é o código zero. */
export const parseCodes = (s: string): number[] =>
  [...new Set(s.split(/[;\s]+/).filter(Boolean).map((v) => Number(v.replace(',', '.'))).filter(Number.isFinite))]

/** O zero está marcado como ausente, e há zeros nos dados. */
export const zeroLost = (d: { missingCodes: number[]; columns: Column[] }): boolean =>
  d.missingCodes.includes(0) && d.columns.some((c) => c.kind === 'number' && c.values.includes(0))
export const zeroNotice = (t: T): string => t('O zero está marcado como resposta em branco, e há zeros nos seus dados. Se zero é uma resposta de verdade, apague o 0 em Códigos de ausente, na tela Dados, e calcule de novo.', 'Zero is marked as a blank answer, and there are zeros in your data. If zero is a real answer, delete the 0 in Missing value codes, on the Data screen, and calculate again.')

/** Códigos de ausente prováveis: negativos conhecidos em colunas sem outros negativos. */
export function guessMissingCodes(columns: Column[]): number[] {
  const codes = [-99, -999, -9, -9999, 999, 9999]
  const found = new Set<number>()
  for (const c of columns) {
    if (c.kind !== 'number') continue
    const v = c.values.filter((x): x is number => x !== null)
    for (const code of codes) {
      if (!v.includes(code)) continue
      const rest = v.filter((x) => x !== code)
      const far = code < 0 ? rest.every((x) => x >= 0) : rest.every((x) => x < code / 5)
      if (rest.length && far) found.add(code)
    }
  }
  return [...found]
}

export type Scale = 'text' | 'binary' | 'ordinal' | 'metric'
export interface Describe {
  name: string
  kind: Column['kind']
  valid: number
  missing: number
  scale: Scale
  /** Quantos valores diferentes aparecem. */
  distinct: number
  mean: number | null
  median: number | null
  min: number | null
  max: number | null
  sd: number | null
  /** Curtose em excesso (normal = 0). */
  kurtosis: number | null
  skewness: number | null
}

export function describe(c: Column, codes: number[]): Describe {
  const none = { mean: null, median: null, min: null, max: null, sd: null, kurtosis: null, skewness: null }
  if (c.kind === 'text') {
    const valid = c.values.filter((v) => v !== null).length
    return { name: c.name, kind: c.kind, valid, missing: c.values.length - valid, scale: 'text', distinct: new Set(c.values.filter((v) => v !== null)).size, ...none }
  }
  const v = c.values.filter((x): x is number => x !== null && !codes.includes(x)).sort((a, b) => a - b)
  const n = v.length
  const distinct = new Set(v).size
  // Até 11 pontos inteiros cobre as escalas de 0 a 10 usadas em questionários.
  const scale: Scale = distinct <= 2 ? 'binary' : v.every(Number.isInteger) && v[n - 1] - v[0] <= 10 ? 'ordinal' : 'metric'
  const base = { name: c.name, kind: c.kind, valid: n, missing: c.values.length - n, scale, distinct }
  if (!n) return { ...base, ...none }
  const mean = v.reduce((a, b) => a + b, 0) / n
  const m = (k: number) => v.reduce((a, x) => a + (x - mean) ** k, 0) / n
  // Coluna de um só valor não tem variação nem forma; o arredondamento inventaria as duas.
  const m2 = distinct > 1 ? m(2) : 0
  return {
    ...base, mean, min: v[0], max: v[n - 1],
    median: n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2,
    sd: n > 1 ? Math.sqrt((m2 * n) / (n - 1)) : null,
    kurtosis: m2 ? m(4) / m2 ** 2 - 3 : null,
    skewness: m2 ? m(3) / m2 ** 1.5 : null,
  }
}
