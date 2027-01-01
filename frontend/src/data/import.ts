import Papa from 'papaparse'
import type { T } from '../i18n.ts'
import type { Column } from '../model/types.ts'
import { counting, frameOf, headless, lying, type Cut } from './frame.ts'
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
  /** Como estava um texto com os acentos trocados, e como ficou. */
  mended?: [string, string]
  /** Há letras que já chegaram perdidas. */
  lost?: string
  /** Linhas do arquivo de texto com células a mais ou a menos. */
  uneven?: number[]
  /** Células com erro de fórmula, como #DIV/0!, que ficaram em branco. */
  broken?: { count: number; kinds: string[] }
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
  /** Total, média, nota ou outra tabela no fim. */
  below?: string[]
  /** Nomes repetidos, subtotais e exemplos entre as respostas. */
  between?: string[]
  /** Colunas soltas ao lado da tabela. */
  beside?: string[]
  /** O nome da coluna juntou duas linhas de cabeçalho. */
  joined?: true
  /** A planilha estava deitada, com uma pessoa por coluna, e foi virada. */
  turned?: true
}

export const EMPTY = new Set(['', 'na', 'n/a', 'nan', 'null', '.', '-', '--', '—', '–'])
/** Erros que o Excel e o LibreOffice escrevem na célula, em português e em inglês. */
const BROKEN = /^(?:#(?:div\/0!?|n\/d|n\/a|ref!?|valor!?|value!?|nome\?|name\?|n[úu]m!?|nulo!?|null!?|despejar!?|spill!?|calc!?)|#{3,}|err:\d{3})$/i
const INVISIBLE = /[\u200b\u2060\ufeff]/g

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
  let s = raw.trim().replace(/^'(?=[-\d])/, '').replace(/^[−–]/, '-')
  // “1 234,50” e “1'234.50” também são milhares.
  if (/^[-+]?\d{1,3}([ \u00a0\u202f'’])\d{3}(?:\1\d{3})*(?:[.,]\d+)?$/.test(s)) s = s.replace(/[ \u00a0\u202f'’]/g, '')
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

/** `whole` lê todas as linhas, sem deixar nada de lado. */
/** “SÃ£o” volta a ser “São”: o texto em UTF-8 foi lido como se fosse do Windows. */
export function unmangle(s: string): string {
  if (!/[ÃÂâ][\u0080-\uffff]/.test(s)) return s
  const bytes: number[] = []
  for (const x of s) { const code = x.charCodeAt(0); const b = code < 256 ? code : WINDOWS.indexOf(x) + 128; if (b < 128 && code >= 256) return s; bytes.push(b) }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)) } catch { return s }
}
const WINDOWS = new TextDecoder('windows-1252').decode(Uint8Array.from({ length: 128 }, (_, i) => i + 128))

export function toTable(raw: Cell[][], meta: { encoding: string; delimiter: string }, whole = false): Table {
  const broken = { count: 0, kinds: new Set<string>() }
  const text = (v: Cell) => {
    if (v === null || v === undefined) return ''
    if (v instanceof Date) return isoDay(v.getTime()) ?? ''
    const s = String(v).replace(INVISIBLE, '').replace(/[\uff10-\uff19]/g, (x) => String.fromCharCode(x.charCodeAt(0) - 0xfee0)).trim()
    if (s[0] === '#' || /^err:/i.test(s)) if (BROKEN.test(s)) { broken.count++; broken.kinds.add(s); return '' }
    return s
  }
  let mended: [string, string] | undefined
  let lost: string | undefined
  const clear = (v: Cell) => {
    const s = text(v)
    if (s.includes('\ufffd')) lost ??= s
    const x = unmangle(s)
    if (x !== s) mended ??= [s, x]
    return x
  }
  const gaps = new Set<string[]>()
  let rows: string[][] = []
  let gap = false
  for (const r of raw) {
    const x = Array.from(r, clear)
    if (x.some((v) => v !== '')) { rows.push(x); if (gap && rows.length > 1) gaps.add(x); gap = false } else gap = true
  }
  if (!rows.length) throw new Error('empty')
  let width = rows.reduce((w, r) => Math.max(w, r.length), 0)
  const turned = !whole && lying(rows, width)
  if (turned) {
    const old = rows
    rows = Array.from({ length: width }, (_, j) => old.map((r) => r[j] ?? '')).filter((r) => r.some((v) => v !== ''))
    width = old.length
    gaps.clear()
  }
  const cut: Cut = whole ? { head: 0, frame: {}, body: rows.slice(1), skip: new Set() } : frameOf(rows, width, gaps)
  const first = Array.from({ length: width }, (_, j) => ((cut.names ?? rows[cut.head])[j] ?? '').replace(/\s+/g, ' '))
  // Uma primeira linha só de números, ou igual às de baixo, é dado, não cabeçalho.
  const generatedHeader = first.every((v) => v === '' || parseNumber(v) !== null) ? whole || !counting(first, cut.body) : !whole && !cut.head && !cut.frame.between && headless(first, cut.body)
  const body = generatedHeader ? [rows[cut.head], ...cut.body] : cut.body
  const frame: Frame = { ...cut.frame, ...(turned ? { turned: true as const } : {}) }
  if (!body.length) throw new Error(rows.length === 1 ? 'header' : 'empty')
  const renamed: string[] = []
  const used = new Set<string>()
  const keep = Array.from({ length: width }, (_, j) => j).filter((j) => !cut.skip.has(j)).filter((j) => (!generatedHeader && first[j] !== '') || body.some((r) => (r[j] ?? '') !== ''))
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
    return { name, kind: 'text', values: cells.map((v) => (EMPTY.has(v.toLowerCase()) ? null : v)), ...told }
  })
  return { columns, rows: body.length, ...meta, decimalComma, generatedHeader, renamed, source: { raw, meta }, ...(Object.keys(frame).length ? { frame } : {}), ...(mended ? { mended } : {}), ...(lost ? { lost } : {}), ...(broken.count ? { broken: { count: broken.count, kinds: [...broken.kinds] } } : {}), ...(thousands.length ? { thousands } : {}) }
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

/** O separador que divide mais linhas no mesmo número de colunas. Títulos e notas, em uma célula só, não atrapalham. */
function delimiterOf(text: string): string {
  const part = text.slice(0, 200_000)
  let best = { delimiter: ';', score: 0 }
  for (const delimiter of [';', '\t', ',', '|']) {
    const rows = Papa.parse<string[]>(part, { delimiter, preview: 200 }).data.filter((x) => x.some((c) => c.trim() !== ''))
    const sizes = new Map<number, number>()
    for (const x of rows) if (x.length > 1) sizes.set(x.length, (sizes.get(x.length) ?? 0) + 1)
    const [size, times] = [...sizes].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] ?? [1, 0]
    // Um só nome e “7,5” embaixo: a vírgula é decimal.
    if (delimiter === ',' && size === 2 && rows[0]?.length === 1 && rows.every((x) => x.length === 1 || /^-?\d+$/.test(x[0].trim()) && /^\d+$/.test(x[1].trim()))) continue
    const score = (times / Math.max(1, rows.length)) * (1 + Math.log(size) / 4)
    if (score > best.score + 1e-9) best = { delimiter, score }
  }
  return best.delimiter
}

export function parseCsv(bytes: Uint8Array): Table {
  const { text, encoding } = decode(bytes)
  // Foto, PDF ou outro arquivo que não é texto.
  // eslint-disable-next-line no-control-regex
  if ((text.match(/[\0-\x08\x0e-\x1f]/g)?.length ?? 0) > 3 + text.length / 100) throw new Error('format')
  const clean = text.replace(/^\uFEFF/, '').replaceAll('\0', '')
  // "sep=;" é uma instrução do Excel, não uma linha de dados.
  const sep = /^sep=(.)\r?\n/i.exec(clean)
  const body = sep ? clean.slice(sep[0].length) : clean
  const read = (delimiter: string, quoteChar = '"') => {
    const r = Papa.parse<string[]>(body, { delimiter, quoteChar, delimitersToGuess: [';', '\t', ',', '|'] })
    return { ...r, full: r.data.filter((x) => x.some((c) => c.trim() !== '')) }
  }
  let r = read(sep?.[1] ?? delimiterOf(body))
  // Uma aspa sem par engole o resto do arquivo em uma célula: vale a leitura sem aspas, se as linhas ficarem iguais.
  if (r.errors.some((e) => e.type === 'Quotes')) {
    const plain = read(r.meta.delimiter, '\0')
    if (plain.full.length >= r.full.length && plain.full.every((x) => x.length === plain.full[0].length)) r = { ...plain, data: plain.data.map((x) => x.map((c) => c.replace(/^"(.*)"$/, '$1'))) }
  }
  // O número de células do cabeçalho vale para todas as linhas; um separador dentro da resposta empurra o resto.
  const sizes = r.data.map((x) => { let n = x.length; while (n && !x[n - 1].trim()) n--; return [x.length, n] })
  const times = new Map<number, number>()
  for (const [all, n] of sizes) if (n > 1) times.set(all, (times.get(all) ?? 0) + 1)
  const [usual] = [...times].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] ?? [0]
  const head = r.data.find((x) => x.filter((c) => c.trim()).length > 1)
  // “1,5,2,5”: a vírgula separa as colunas e também os decimais.
  if (r.meta.delimiter === ',' && head && head.every((c) => c.trim() && parseNumber(c) === null) && sizes.filter(([, n]) => n > head.length).length > r.full.length / 2) throw new Error('comma')
  const full = head ? head.reduce((n, c, i) => (c.trim() ? i + 1 : n), 0) : 0
  const uneven = sizes.flatMap(([all, n], i) => (full > 2 && n > 1 && (n > full || all > usual || (all < full && all > full / 2)) ? [i + 1 + (sep ? 1 : 0)] : []))
  return { ...toTable(r.data, { encoding, delimiter: r.meta.delimiter }), ...(uneven.length && uneven.length < r.full.length / 2 ? { uneven } : {}) }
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
  if (!bytes.length) throw new Error('blank')
  const starts = (x: string) => [...x].every((c, i) => bytes[i] === c.charCodeAt(0))
  if (starts('%PDF')) throw new Error('pdf')
  if (starts('\x89PNG') || starts('\xff\xd8\xff') || starts('GIF8')) throw new Error('image')
  // O nome nem sempre diz o formato: há XLSX chamados de .xls ou .csv, planilhas antigas chamadas de .xlsx e texto com os dois.
  const { checkSize, readOds, readXls } = await import('./sheets.ts')
  if (starts('\xd0\xcf\x11\xe0')) return { sheets: readXls(bytes) }
  if (starts('PK')) {
    const inside = new TextDecoder('latin1').decode(bytes)
    if (inside.includes('word/document.xml')) throw new Error('word')
    if (/\.ods$/i.test(file.name) || inside.includes('opendocument.spreadsheet')) return { sheets: readOds(bytes) }
    if (!inside.includes('xl/') && !/\.xls[xm]?$/i.test(file.name)) throw new Error('zip')
    checkSize(bytes)
    const { default: read } = await import('read-excel-file/browser')
    return { sheets: (await read(new Blob([bytes]))).map((s) => ({ name: s.sheet, rows: s.data as Cell[][] })) }
  }
  const { text } = decode(bytes)
  if (/^\s*<[!?a-z]/i.test(text)) {
    const sheets = htmlTables(text)
    if (!sheets.length) throw new Error('page')
    return { sheets }
  }
  if (/^\s*(?:\{|\[\s*[{[])/.test(text)) throw new Error('format')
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
  // 99 e 88 também são idades: só valem se em toda coluna onde aparecem estão muito longe do resto.
  const shy = new Set([99, 88])
  const refused = new Set<number>()
  const found = new Set<number>()
  for (const c of columns) {
    if (c.kind !== 'number') continue
    const v = c.values.filter((x): x is number => x !== null)
    for (const code of [...codes, ...shy]) {
      if (!v.includes(code)) continue
      const rest = v.filter((x) => x !== code)
      const far = code < 0 ? rest.every((x) => x >= 0) : rest.every((x) => x < code / 5)
      if (rest.length && far) found.add(code)
      else if (shy.has(code)) refused.add(code)
    }
  }
  return [...found].filter((x) => !refused.has(x))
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
