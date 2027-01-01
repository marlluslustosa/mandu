import { strToU8, zipSync } from 'fflate'
import { dataSheet, guessMissingCodes, readFile, toTable, type Table } from '../src/data/import.ts'
import { inspect } from '../src/data/tidy.ts'
import { Dice } from './fuzz.ts'

export type Cell = string | number | null
export type Grid = Cell[][]
/** A planilha certa: a primeira linha tem os nomes. Os números são números. */
export function goodSheet(d: Dice): Grid {
  const rows = d.int(24, 90)
  const cities = d.shuffle(['Fortaleza', 'Recife', 'Natal', 'Salvador', 'Belém'])
  const hole = d.one([0, 0, 0.03])
  const head = ['sexo', 'cidade', 'idade', 'renda', 'nota', 'sat1', 'sat2', 'sat3', 'leal1', 'leal2', 'leal3']
  const body = Array.from({ length: rows }, () => {
    const f = d.z()
    const likert = () => Math.min(5, Math.max(1, Math.round(3 + f * 0.9 + d.z() * 0.7)))
    return [d.yes(0.5) ? 'Feminino' : 'Masculino', cities[d.int(0, 2)], d.int(18, 79), Math.round((1200 + Math.abs(d.z()) * 2500) * 100) / 100, Math.round(d.u() * 99 + 1) / 10, likert(), likert(), likert(), likert(), likert(), likert()].map((v) => (d.yes(hole) ? null : v))
  })
  return [head, ...body]
}
/** O que a planilha estragada ainda permite saber. Sem `truth`, vale a original. */
export interface Bad {
  grid: Grid
  truth?: Grid
  /** Texto pronto, quando o defeito está no arquivo e não nas células. */
  text?: string
  bytes?: Uint8Array
  file?: string
}
const copy = (g: Grid): Grid => g.map((r) => [...r])
const col = (g: Grid, name: string) => g[0].indexOf(name)
const each = (g: Grid, name: string, to: (v: Cell, i: number) => Cell): Grid => { const j = col(g, name); return g.map((r, i) => (i ? r.map((v, k) => (k === j ? to(v, i) : v)) : [...r])) }
const some = (d: Dice, g: Grid, n: number) => d.shuffle(Array.from({ length: g.length - 1 }, (_, i) => i + 1)).slice(0, n)
const put = (g: Grid, at: number[], name: string, v: Cell) => each(g, name, (x, i) => (at.includes(i) ? v : x))
const blankOut = (g: Grid, at: number[], name: string) => put(g, at, name, null)
const br = (v: number, k = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: k, maximumFractionDigits: k })
const mean = (g: Grid, j: number, rows = g.slice(1)) => { const v = rows.map((r) => r[j]).filter((x): x is number => typeof x === 'number'); return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null }
const LIKERT = ['Discordo totalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo totalmente']

type Make = (g: Grid, d: Dice) => Bad
export const defects: Record<string, Make> = {
  // ---- em volta da tabela
  'nenhum defeito': (g) => ({ grid: g }),
  'título em cima': (g, d) => ({ grid: [['Pesquisa de satisfação 2025'], ...(d.yes(0.5) ? [[]] : []), ...(d.yes(0.5) ? [['Coordenação: Prof. Silva']] : []), ...g] }),
  'nota de rodapé': (g, d) => ({ grid: [...g, ...(d.yes(0.5) ? [[]] : []), [d.one(['Fonte: dados da pesquisa (2025)', 'Obs.: coleta em março', 'Elaborado pelo autor', '* p < 0,05'])]] }),
  'linha de total': (g) => ({ grid: [...g, ['Total', null, ...g[0].slice(2).map((_, j) => g.slice(1).reduce((s, r) => s + Number(r[j + 2] ?? 0), 0))]] }),
  'linha de média sem nome': (g) => ({ grid: [...g, [null, null, ...g[0].slice(2).map((_, j) => mean(g, j + 2))]] }),
  'linha de média e desvio com nome na segunda coluna': (g) => ({ grid: [...g, [null, 'Média', ...g[0].slice(2).map((_, j) => mean(g, j + 2))], [null, 'DP', ...g[0].slice(2).map(() => 1.23)]] }),
  'linha de n no fim': (g) => ({ grid: [...g, [`N = ${g.length - 1}`]] }),
  'subtotais no meio': (g) => { const k = Math.floor(g.length / 2); const sum = (rows: Grid, name: string): Cell[] => [name, null, ...g[0].slice(2).map((_, j) => rows.reduce((s, r) => s + Number(r[j + 2] ?? 0), 0))]; return { grid: [...g.slice(0, k), sum(g.slice(1, k), 'Subtotal'), ...g.slice(k), sum(g.slice(k), 'Subtotal'), sum(g.slice(1), 'Total geral')] } },
  'linhas em branco no meio': (g, d) => { const x = copy(g); for (let i = 0; i < 4; i++) x.splice(d.int(2, x.length - 1), 0, []); return { grid: x } },
  'coluna em branco no meio': (g, d) => { const at = d.int(1, 9); return { grid: g.map((r) => [...r.slice(0, at), null, ...r.slice(at)]) } },
  'tabela começa na célula C4': (g) => ({ grid: [[], [], [], ...g.map((r) => [null, null, ...r])] }),
  'cabeçalho repetido no meio': (g, d) => { const x = copy(g); for (let i = 0; i < d.int(1, 2); i++) x.splice(d.int(5, x.length - 1), 0, [...g[0]]); return { grid: x } },
  'cabeçalho duplo com grupos': (g) => ({ grid: [[null, null, 'Perfil', null, null, 'Satisfação', null, null, 'Lealdade', null, null], ...g] }),
  'cabeçalho duplo com grupos em todas': (g) => ({ grid: [['Perfil', null, null, null, null, 'Satisfação', null, null, 'Lealdade', null, null], ...g] }),
  'grupos em cima e nomes que se repetem embaixo': (g) => { const t = copy(g); t[0].splice(5, 6, 'Antes sat1', 'Antes sat2', 'Antes sat3', 'Depois sat1', 'Depois sat2', 'Depois sat3'); return { grid: [['sexo', 'cidade', 'idade', 'renda', 'nota', 'Antes', null, null, 'Depois', null, null], [null, null, null, null, null, 'sat1', 'sat2', 'sat3', 'sat1', 'sat2', 'sat3'], ...g.slice(1)], truth: t } },
  'nomes na vertical e na horizontal': (g) => ({ grid: [['sexo', 'cidade', 'idade', 'renda', 'nota', 'Satisfação', null, null, 'Lealdade', null, null], [null, null, null, null, null, ...g[0].slice(5)], ...g.slice(1)] }),
  'duas tabelas lado a lado': (g) => ({ grid: g.map((r, i) => [...r, null, ...(i === 0 ? ['cidade', 'quantidade'] : i < 4 ? [['Fortaleza', 'Recife', 'Natal'][i - 1], 10 * i] : [null, null])]) }),
  'outra tabela embaixo': (g) => ({ grid: [...g, [], ['cidade', 'quantidade'], ['Fortaleza', 10], ['Recife', 20], ['Natal', 5]] }),
  'sem cabeçalho': (g) => ({ grid: g.slice(1) }),
  'sem cabeçalho, só números': (g) => ({ grid: g.slice(1).map((r) => r.slice(5)), truth: [[1, 2, 3, 4, 5, 6].map((i) => `V${i}`), ...g.slice(1).map((r) => r.slice(5))] }),
  'nomes de colunas são anos': (g) => { const n = [2018, 2019, 2020, 2021, 2022, 2023]; const b = g.slice(1).map((r) => r.slice(5)); return { grid: [n, ...b], truth: [n.map(String), ...b] } },
  'nomes de colunas repetidos': (g) => { const x = copy(g); x[0][6] = 'sat1'; x[0][7] = 'sat1'; const t = copy(g); t[0][6] = 'sat1_2'; t[0][7] = 'sat1_3'; return { grid: x, truth: t } },
  'nome de coluna vazio': (g) => { const x = copy(g); x[0][6] = null; const t = copy(g); t[0][6] = 'V7'; return { grid: x, truth: t } },
  'nomes com espaços e quebras de linha': (g) => { const x = copy(g); x[0] = x[0].map((v) => ` ${v} `); x[0][3] = 'renda\nmensal  (R$)'; const t = copy(g); t[0][3] = 'renda mensal (R$)'; return { grid: x, truth: t } },
  'nomes iguais fora o espaço': (g) => { const x = copy(g); x[0][6] = 'sat1 '; const t = copy(g); t[0][6] = 'sat1_2'; return { grid: x, truth: t } },
  'tabela deitada': (g) => ({ grid: g[0].map((_, j) => g.map((r, i) => (i ? r[j] : r[j]))) }),
  'uma linha explica as perguntas': (g) => ({ grid: [g[0], ['Qual o seu sexo?', 'Em que cidade você mora?', 'Qual a sua idade em anos?', 'Qual a sua renda mensal?', 'Que nota você dá?', ...g[0].slice(5).map((_, i) => `Estou satisfeito com o item ${i + 1}`)], ...g.slice(1)] }),
  'coluna de numeração sem nome': (g) => ({ grid: g.map((r, i) => [i ? i : null, ...r]) }),
  'coluna de total à direita': (g) => ({ grid: g.map((r, i) => [...r, i ? r.slice(5).reduce((s: number, v) => s + Number(v ?? 0), 0) : 'Total']) }),
  'linha de exemplo no começo': (g) => ({ grid: [g[0], ['ex.: Feminino', 'ex.: Recife', 'ex.: 30', 'ex.: 1500', 'ex.: 7', ...Array<string>(6).fill('1 a 5')], ...g.slice(1)] }),
  // ---- células mescladas
  'grupo mesclado: só a primeira linha tem o valor': (g) => { const s = [g[0], ...g.slice(1).sort((a, b) => String(a[1]).localeCompare(String(b[1])))].map((r, i) => (i ? [r[0], r[1] ?? 'Recife', ...r.slice(2)] : r)); let last: Cell = null; return { grid: s.map((r, i) => { if (!i) return r; const v = r[1] === last ? null : r[1]; last = r[1]; return [r[0], v, ...r.slice(2)] }), truth: s } },
  // ---- números
  'vírgula decimal em texto': (g) => ({ grid: each(each(g, 'renda', (v) => (v === null ? v : String(v).replace('.', ','))), 'nota', (v) => (v === null ? v : String(v).replace('.', ','))) }),
  'milhar com ponto e vírgula decimal': (g) => ({ grid: each(g, 'renda', (v) => (v === null ? v : br(Number(v)))) }),
  'ponto e vírgula decimal misturados': (g, d) => ({ grid: each(g, 'nota', (v) => (v === null ? v : d.yes(0.5) ? String(v).replace('.', ',') : String(v))) }),
  'milhar com espaço': (g) => ({ grid: each(g, 'renda', (v) => (v === null ? v : br(Number(v)).replace('.', d0()))) }),
  'milhar com apóstrofo': (g) => ({ grid: each(g, 'renda', (v) => (v === null ? v : br(Number(v)).replace('.', '’').replace(',', '.'))) }),
  'R$ na frente': (g, d) => ({ grid: each(g, 'renda', (v) => (v === null ? v : `R$${d.one([' ', '\u00a0', ''])}${br(Number(v))}`)) }),
  'anos depois da idade': (g, d) => ({ grid: each(g, 'idade', (v, i) => (v === null ? v : i % 2 ? `${v} ${d.one(['anos', 'Anos', 'anos.'])}` : v)) }),
  'idade por extenso em algumas': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'idade', 'vinte e cinco'), truth: put(g, at, 'idade', 25) } },
  'porcentagem com %': (g) => ({ grid: each(g, 'nota', (v) => (v === null ? v : `${String(v).replace('.', ',')}%`)) }),
  'número com apóstrofo do Excel': (g) => ({ grid: each(g, 'idade', (v) => (v === null ? v : `'${v}`)) }),
  'letra O no lugar do zero': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'idade', '3O'), truth: blankOut(g, at, 'idade') } },
  'ponto a mais no fim': (g, d) => ({ grid: each(g, 'sat1', (v) => (v !== null && d.yes(0.2) ? `${v}.` : v)) }),
  'vírgula dupla': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'nota', '7,,5'), truth: blankOut(g, at, 'nota') } },
  'negativo entre parênteses': (g, d) => { const at = some(d, g, 3); return { grid: put(g, at, 'renda', '(1.250,00)'), truth: put(g, at, 'renda', -1250) } },
  'sinal de mais ou til': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'idade', d.one(['~30', '+/- 30', '30 (?)', 'uns 30'])), truth: put(g, at, 'idade', 30) } },
  'intervalo no lugar do número': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'idade', d.one(['20 a 25', '20-25', '30/40'])), truth: blankOut(g, at, 'idade') } },
  'duas respostas na mesma célula': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'sat2', d.one(['3 e 4', '3;4', '3/4', '3 ou 4', '3,4'])), truth: blankOut(g, at, 'sat2') } },
  'número invisível de espaços': (g, d) => ({ grid: each(g, 'sat1', (v) => (v === null ? v : `${d.one([' ', '\u00a0', '\t', '\u200b', ''])}${v}${d.one([' ', '\u00a0', '\u200b', ''])}`)) }),
  'algarismos de outra escrita': (g) => ({ grid: each(g, 'sat1', (v) => (v === null ? v : String.fromCharCode(0xff10 + Number(v)))) }),
  'número com nome: 4 - Concordo': (g) => ({ grid: each(g, 'sat1', (v) => (v === null ? v : `${v} - ${LIKERT[Number(v) - 1]}`)) }),
  'resposta em palavras': (g) => ({ grid: each(g, 'sat1', (v) => (v === null ? v : LIKERT[Number(v) - 1])) }),
  'palavras e números na mesma coluna': (g, d) => ({ grid: each(g, 'sat1', (v) => (v === null ? v : d.yes(0.3) ? LIKERT[Number(v) - 1] : v)) }),
  // ---- erros de digitação
  'tecla repetida: 55': (g, d) => { const at = some(d, g, 1); return { grid: put(g, at, 'sat1', 55) } },
  'número fora da escala: 6': (g, d) => { const at = some(d, g, 1); return { grid: put(g, at, 'sat1', 6) } },
  'zero no lugar de vazio': (g, d) => { const at = some(d, g, 1); return { grid: put(g, at, 'sat1', 0) } },
  'idade impossível': (g, d) => { const at = some(d, g, 1); return { grid: put(g, at, 'idade', d.one([450, 233, -5])) } },
  'ano de nascimento na idade': (g, d) => { const at = some(d, g, 2); return { grid: put(g, at, 'idade', 1987) } },
  'vírgula esquecida na nota': (g, d) => { const at = some(d, g, 1); return { grid: put(g, at, 'nota', 75) } },
  'um número onde era texto': (g, d) => { const at = some(d, g, 1); return { grid: put(g, at, 'cidade', 3) } },
  'grafias diferentes da categoria': (g, d) => ({ grid: each(g, 'sexo', (v) => (v === null ? v : d.one([String(v), String(v).toLowerCase(), ` ${v}`, String(v).toUpperCase()]))) }),
  'categoria abreviada': (g, d) => ({ grid: each(g, 'sexo', (v) => (v === null ? v : d.yes(0.2) ? String(v)[0] : v)) }),
  // ---- sem resposta
  'códigos 99 e 999': (g, d) => { const at = some(d, g, 3); const c = d.one([99, 999]); return { grid: put(g, at, 'sat1', c), truth: blankOut(g, at, 'sat1') } },
  'código 9 na escala': (g, d) => { const at = some(d, g, 3); return { grid: put(g, at, 'sat1', 9), truth: blankOut(g, at, 'sat1') } },
  'palavras de sem resposta': (g, d) => { const at = some(d, g, 3); return { grid: put(g, at, 'sat1', d.one(['NA', 'N/A', 'não se aplica', 'NS/NR', 'não respondeu', 'sem resposta', 's/r', '-', '--', '—', '?', 'x', '*', 'null', 'None', 'missing', 'vazio', 'em branco', 'não sei'])), truth: blankOut(g, at, 'sat1') } },
  'erros do Excel': (g, d) => { const at = some(d, g, 3); return { grid: put(g, at, 'nota', d.one(['#DIV/0!', '#N/D', '#REF!', '#VALOR!', '#VALUE!', '#NOME?', '#NAME?', '#NÚM!', '#NUM!', '#NULO!', '####'])), truth: blankOut(g, at, 'nota') } },
  'coluna toda vazia': (g) => ({ grid: each(g, 'nota', () => null) }),
  'coluna toda igual': (g) => ({ grid: each(g, 'nota', () => 5) }),
  'metade das respostas em branco': (g, d) => ({ grid: g.map((r, i) => (i ? r.map((v) => (d.yes(0.5) ? null : v)) : r)) }),
  // ---- o Excel mudou o valor
  'escala virou data': (g, d) => { const at = some(d, g, 3); return { grid: put(g, at, 'nota', d.one(['5/mar', '05/mar', '2025-03-05', '7-abr', '5-Mar', '01/05/2025'])), truth: blankOut(g, at, 'nota') } },
  'notação científica': (g) => ({ grid: each(g, 'renda', (v) => (v === null ? v : Number(v).toExponential(4).replace('.', ','))), truth: each(g, 'renda', (v) => (v === null ? v : Number(Number(v).toExponential(4)))) }),
  'código com zero à esquerda': (g) => ({ grid: each(g, 'cidade', (_, i) => `00${1 + (i % 3)}`) }),
  'datas em formatos misturados': (g, d) => ({ grid: each(g, 'cidade', (_, i) => d.one([`${10 + (i % 18)}/03/2025`, `2025-03-${10 + (i % 18)}`, `${10 + (i % 18)} de março`])) }),
  'verdadeiro e falso': (g) => ({ grid: each(g, 'sexo', (v) => (v === null ? v : v === 'Feminino' ? 'VERDADEIRO' : 'FALSO')) }),
  // ---- linhas
  'respondente repetido': (g, d) => ({ grid: [...g, ...some(d, g, 3).map((i) => [...g[i]])] }),
  'linhas com células a mais': (g, d) => { const at = some(d, g, 2); return { grid: g.map((r, i) => (at.includes(i) ? [...r, null, 'ok'] : r)) } },
  'comentário ao lado de uma linha': (g, d) => { const at = some(d, g, 1); return { grid: g.map((r, i) => (at.includes(i) ? [...r, null, null, 'conferir esta pessoa'] : r)) } },
  'médias por grupo entre as linhas': (g) => { const s = [g[0], ...g.slice(1).filter((r) => r[1] !== null).sort((a, b) => String(a[1]).localeCompare(String(b[1])))]; const out: Grid = [s[0]]; for (let i = 1; i < s.length; i++) { out.push(s[i]); if (i === s.length - 1 || s[i + 1][1] !== s[i][1]) out.push([null, `Média ${s[i][1]}`, ...g[0].slice(2).map((_, j) => mean(g, j + 2, s.filter((r) => r[1] === s[i][1])))]) } return { grid: out, truth: s } },
  'só três respondentes': (g) => ({ grid: g.slice(0, 4) }),
  'um respondente': (g) => ({ grid: g.slice(0, 2) }),
  'só o cabeçalho': (g) => ({ grid: g.slice(0, 1) }),
}
function d0() { return '\u00a0' }

// ------------------------------------------------------------------ escrever o arquivo
export type Format = 'csv;' | 'csv,' | 'tsv' | 'xlsx'
const csv = (g: Grid, sep: string, comma: boolean) => g.map((r) => r.map((v) => { const s = v === null || v === undefined ? '' : typeof v === 'number' && comma ? String(v).replace('.', ',') : String(v); return s.includes(sep) || /["\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }).join(sep)).join('\r\n')
const letter = (n: number): string => (n > 25 ? letter(Math.floor(n / 26) - 1) : '') + String.fromCharCode(65 + (n % 26))
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function xlsx(g: Grid): Uint8Array {
  const rows = g.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => (v === null || v === undefined ? '' : typeof v === 'number' ? `<c r="${letter(j)}${i + 1}"><v>${v}</v></c>` : `<c r="${letter(j)}${i + 1}" t="inlineStr"><is><t xml:space="preserve">${safe(v)}</t></is></c>`)).join('')}</row>`).join('')
  const x = '<?xml version="1.0" encoding="UTF-8"?>'
  return zipSync({
    '[Content_Types].xml': strToU8(`${x}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`),
    '_rels/.rels': strToU8(`${x}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    'xl/_rels/workbook.xml.rels': strToU8(`${x}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`),
    'xl/workbook.xml': strToU8(`${x}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Plan1" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    'xl/worksheets/sheet1.xml': strToU8(`${x}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`),
  }, { level: 1 })
}
export function toFile(b: Bad, f: Format): File {
  if (b.bytes) return new File([b.bytes as Uint8Array<ArrayBuffer>], b.file ?? 'x.csv')
  if (b.text !== undefined) return new File([b.text], b.file ?? 'x.csv')
  return f === 'xlsx' ? new File([xlsx(b.grid) as Uint8Array<ArrayBuffer>], 'x.xlsx') : new File([csv(b.grid, f === 'tsv' ? '\t' : f[3], f !== 'csv,')], f === 'tsv' ? 'x.tsv' : 'x.csv')
}

// Nestes, a planilha estragada é a própria verdade: o que chegou deve ficar como está.
for (const k of ['coluna toda vazia', 'coluna toda igual', 'código com zero à esquerda', 'datas em formatos misturados', 'verdadeiro e falso', 'respondente repetido', 'só três respondentes', 'um respondente', 'metade das respostas em branco', 'coluna de total à direita']) {
  const make = defects[k]
  defects[k] = (g, d) => { const b = make(g, d); return { ...b, truth: b.grid.filter((r) => r.some((v) => v !== null)) } }
}
const utf8 = (s: string) => new TextEncoder().encode(s)
/** Defeitos do arquivo inteiro. `fails` é o código do erro que a pessoa deve ver explicado. */
export const files: Record<string, (g: Grid) => { file: File; truth?: Grid; fails?: string; told?: 'mended' | 'uneven' | 'lost' }> = {
  'arquivo de 0 bytes': () => ({ file: new File([], 'x.csv'), fails: 'blank' }),
  'só linhas vazias': () => ({ file: new File([';;;\n;;;\n'], 'x.csv'), fails: 'empty' }),
  'PDF chamado de csv': () => ({ file: new File(['%PDF-1.7\n...'], 'x.csv'), fails: 'pdf' }),
  'foto chamada de xlsx': () => ({ file: new File([new Uint8Array([0x89, 80, 78, 71, 13, 10, 26, 10])], 'x.xlsx'), fails: 'image' }),
  'Word chamado de xlsx': () => ({ file: new File([zipSync({ 'word/document.xml': utf8('<w/>') }) as Uint8Array<ArrayBuffer>], 'x.xlsx'), fails: 'word' }),
  'zip comum': () => ({ file: new File([zipSync({ 'dados.csv': utf8('a;b') }) as Uint8Array<ArrayBuffer>], 'x.zip'), fails: 'zip' }),
  'JSON': () => ({ file: new File(['[{"a":1},{"a":2}]'], 'x.txt'), fails: 'format' }),
  'vírgula separa colunas e decimais': (g) => ({ file: new File([g.map((r) => r.map((v) => String(v ?? '').replace('.', ',')).join(',')).join('\n')], 'x.csv'), fails: 'comma' }),
  'planilha cortada no meio': (g) => { const b = xlsx(g); return { file: new File([b.slice(0, b.length / 2) as Uint8Array<ArrayBuffer>], 'x.xlsx'), fails: '*' } },
  'xlsx chamado de csv': (g) => ({ file: new File([xlsx(g) as Uint8Array<ArrayBuffer>], 'x.csv'), truth: g }),
  'csv chamado de xlsx': (g) => ({ file: new File([csv(g, ';', true)], 'x.xlsx'), truth: g }),
  'Windows-1252': (g) => ({ file: new File([Uint8Array.from(csv(g, ';', true), (c) => c.charCodeAt(0))], 'x.csv'), truth: g }),
  'acentos trocados': (g) => { const x = g.map((r) => r.map((v) => (v === 'Recife' ? 'São Luís' : v))); x[1][1] = 'São Luís'; return { file: new File([new TextDecoder('windows-1252').decode(utf8(csv(x, ';', true)))], 'x.csv'), truth: x, told: 'mended' } },
  'acentos perdidos': (g) => { const x = g.map((r) => r.map((v) => v)); x[1][1] = 'S\ufffdo Lu\ufffds'; return { file: new File([csv(x, ';', true)], 'x.csv'), truth: x, told: 'lost' } },
  'separador dentro da resposta': (g) => { const t = g.map((r) => [...r]); const x = csv(g, ';', true).split('\r\n'); x[4] = 'a;' + x[4]; return { file: new File([x.join('\n')], 'x.csv'), truth: t, told: 'uneven' } },
  'última linha cortada': (g) => { const x = csv(g, ';', true).split('\r\n'); x.push('Feminino;Recife;30;1500;5;3;4'); return { file: new File([x.join('\n')], 'x.csv'), truth: [...g, ['Feminino', 'Recife', 30, 1500, 5, 3, 4, null, null, null, null]], told: 'uneven' } },
  'quebra de linha só com CR': (g) => ({ file: new File([csv(g, ';', true).replaceAll('\r\n', '\r')], 'x.csv'), truth: g }),
  'barra vertical': (g) => ({ file: new File([csv(g, '|', false)], 'x.txt'), truth: g }),
  'ponto e vírgula sobrando no fim': (g) => ({ file: new File([csv(g, ';', true).replaceAll('\r\n', ';;\r\n')], 'x.csv'), truth: g }),
  'sep= na primeira linha': (g) => ({ file: new File(['sep=;\r\n' + csv(g, ';', true)], 'x.csv'), truth: g }),
  'comentários com #': (g) => ({ file: new File(['# gerado pelo sistema em 01/02/2025\n# versão 2\n' + csv(g, ';', true)], 'x.csv'), truth: g }),
  'UTF-16': (g) => { const t = '\ufeff' + csv(g, '\t', true); const b = new Uint8Array(t.length * 2); for (let i = 0; i < t.length; i++) { b[2 * i] = t.charCodeAt(i) & 255; b[2 * i + 1] = t.charCodeAt(i) >> 8 } return { file: new File([b], 'x.txt'), truth: g } },
}

/** O caminho da janela Importar, sem a janela. */
export const open = async (f: File): Promise<Table> => {
  const x = await readFile(f)
  return 'sheets' in x ? toTable(x.sheets[dataSheet(x.sheets)].rows, { encoding: 'XLSX', delimiter: '' }) : x.table
}
export const look = (tb: Table) => { const codes = guessMissingCodes(tb.columns); return { codes, findings: inspect(tb.columns, codes, tb.thousands) } }
