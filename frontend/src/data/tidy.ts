import { brief } from '../report/brief.ts'
import { uid, type Column, type Prepared } from '../model/types.ts'
import { parseNumber } from './import.ts'
import { BLANK, plain, tally, typoOf, wordScales, type Doubt } from './scales.ts'

/** Respostas com ordem. Cada lugar de `slots` é um ponto da escala, do menor para o maior. */
export interface ScaleFinding {
  kind: 'scale'
  id: string
  columns: string[]
  counts: Record<string, number>
  slots: string[][]
  /** Número do primeiro ponto. */
  start: number
  blank: string[]
  /** Ainda sem decisão. Em palavras, ficam em branco; em números, ficam como estão. */
  open: Doubt[]
  /** `words` deixa como categoria. */
  as: 'numbers' | 'words'
  /** As respostas já vieram em números. */
  numeric?: true
  /** A ordem é palpite ou escolha da pessoa, e pode ser trocada. */
  loose?: true
  /** O número veio escrito na resposta. */
  given?: true
  /** Quantas respostas ficaram em branco porque a pessoa tirou um ponto. */
  removed: string[]
  /** Como a ferramenta leu, para voltar atrás. */
  first?: ScaleFinding
}
/** Números escritos com palavras em volta, ou misturados com texto. */
export interface NumberFinding { kind: 'number'; id: string; columns: string[]; counts: Record<string, number>; map: Record<string, number | null>; open: Doubt[]; sample: [string, number] | null; on: boolean }
export interface ThousandFinding { kind: 'thousand'; id: string; columns: string[]; sample: number; on: boolean | null }
export interface CategoryFinding { kind: 'category'; id: string; columns: string[]; counts: Record<string, number>; /** Grafias da mesma resposta. */ map: Record<string, string>; open: Doubt[] }
export interface ManyFinding { kind: 'many'; id: string; columns: string[]; options: [string, number][]; separator: string; on: boolean }
export type Why = 'email' | 'phone' | 'document' | 'name' | 'stamp' | 'ip'
export interface OutFinding { kind: 'out'; id: string; columns: string[]; why: Partial<Record<string, Why>>; keep: string[] }
export interface RepeatedFinding { kind: 'repeated'; id: string; columns: string[]; rows: number[]; by: 'email' | 'row'; on: boolean | null }
/** Números que quase não cabem na coluna: idade 450, ou 75 entre notas de 0 a 10. `map` guarda o que foi decidido. */
export interface OddFinding { kind: 'odd'; id: string; columns: string[]; counts: Record<string, number>; map: Record<string, number | null>; open: Doubt[]; why: 'age' | 'far'; /** Menor e maior dos outros. */ range: [number, number] }
/** Células mescladas: o nome do grupo só veio na primeira linha dele. */
export interface MergedFinding { kind: 'merged'; id: string; columns: string[]; sample: string; blanks: number; on: boolean | null }
/** Números que são só nomes: 1 é Masculino, 2 é Feminino. */
export interface CodesFinding { kind: 'codes'; id: string; columns: string[]; counts: Record<string, number>; names: Record<string, string>; /** `false`: são números de verdade. */ on: boolean | null }
export interface PlainFinding { kind: 'metric' | 'text' | 'constant'; id: string; columns: string[] }
export type Finding = ScaleFinding | NumberFinding | ThousandFinding | CategoryFinding | ManyFinding | OutFinding | RepeatedFinding | OddFinding | MergedFinding | CodesFinding | PlainFinding

/** Falta uma decisão da pessoa. */
export const asks = (f: Finding): boolean =>
  f.kind === 'scale' || f.kind === 'category' || f.kind === 'odd' ? f.open.length > 0 : f.kind === 'number' ? f.on && f.open.length > 0 : (f.kind === 'codes' && f.on !== false && Object.keys(f.counts).some((a) => !f.names[a])) || (f.kind === 'thousand' || f.kind === 'repeated' || f.kind === 'merged') && f.on === null
export const answersIn = (counts: Record<string, number>, of: string[]): number => of.reduce((n, a) => n + (counts[a] ?? 0), 0)

// ------------------------------------------------------------------ reconhecer
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const STAMP = /carimbo de data|^(?:timestamp|start time|completion time|submit date|submitted|submitted at|submission date|start date|end date|recorded ?date|data de envio|hora d[eao] (?:inicio|conclusao|envio))/
function personal(c: Column, times: Map<string, number>): Why | null {
  const head = plain(c.name)
  const answers = [...times.keys()]
  const most = (is: (s: string) => boolean) => answers.length > 0 && answers.filter(is).length >= answers.length * 0.6
  if (c.kind === 'text' && most((s) => EMAIL.test(s))) return 'email'
  if (most((s) => /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(s)) || (/^(?:(?:seu|numero do|n do) )?(?:cpf|rg)$/.test(head) && most((s) => s.replace(/\D/g, '').length > 6))) return 'document'
  if (/\b(?:telefone|celular|whatsapp|phone|mobile)\b/.test(head) && most((s) => s.replace(/\D/g, '').length >= 8)) return 'phone'
  if (/^(?:ip|ip address|endereco ip|ipaddress)$/.test(head)) return 'ip'
  if (c.kind === 'text' && STAMP.test(head) && most((s) => /\d/.test(s))) return 'stamp'
  if (c.kind === 'text' && /^(?:(?:digite |informe |qual (?:e )?(?:o )?)?(?:o )?(?:seu )?nome(?: completo)?(?: do (?:participante|respondente|aluno))?|(?:your |full |first |last )?name)$/.test(head) && answers.length >= c.values.filter((v) => v !== null).length * 0.8 && answers.length > 5) return 'name'
  return null
}

const UNIT = '%|anos?(?: de idade)?|years?(?: old)?|meses|mes|months?|semanas?|weeks?|dias?|days?|horas?|hrs?|h|hours?|minutos?|min|minutes?|kgs?|g|cm|m|km|reais|pontos?|points?|filhos?|pessoas?|vezes'
const MONEY = /^(-?)\s*(?:r\$|us\$|\$|€|£)\s*(-?[\d.,]+)$/i
const WITH_UNIT = new RegExp(`^([-+−]?[\\d.,]+)\\s*(${UNIT})\\.?$`, 'i')
const SPELLED = ['zero', 'um', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove']
const SPELLED_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
const TENS_EN = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const thousand = (s: string) => (/^-?[1-9]\d{0,2}[.,]\d{3}$/.test(s) ? Number(s.replace(/[.,]/, '')) : parseNumber(s))
function measure(raw: string): { value: number; unit: string } | null {
  const s = raw.trim()
  const alone = parseNumber(s)
  if (alone !== null) return { value: alone, unit: '' }
  const money = MONEY.exec(s)
  if (money) { const v = thousand(money[2]); return v === null ? null : { value: money[1] ? -v : v, unit: '$' } }
  const x = WITH_UNIT.exec(s)
  const v = x && (/reais/i.test(x[2]) ? thousand(x[1]) : parseNumber(x[1]))
  return x && typeof v === 'number' ? { value: v, unit: plain(x[2]).replace(/ (?:de idade|old)$/, '').replace(/^meses$/, 'mes').replace(/^(hrs?|h|hours?)$/, 'hora').replace(/^(minutos?|minutes?)$/, 'min').replace(/s$/, '') || '%' } : null
}
/** Número perdido em uma resposta escrita: “cinco”, “uns 30”. */
function guess(s: string): number | null {
  const typed = s.trim()
  // No Excel em formato de contabilidade, (1.250,00) é negativo.
  const owed = /^\(\s*(?:r\$\s*)?([\d.,]+)\s*\)$/i.exec(typed)
  if (owed) { const v = thousand(owed[1]); return v === null ? null : -v }
  // “3O” com a letra O, “7,,5” com a vírgula repetida.
  if (/^[\doil.,]+$/i.test(typed) && /\d/.test(typed)) { const v = parseNumber(typed.replace(/o/gi, '0').replace(/[il]/gi, '1').replace(/([.,])\1+/g, '$1')); if (v !== null) return v }
  const x = plain(s).replace(/ (?:anos|years)$/, '')
  const small = (w: string) => Math.max(SPELLED.indexOf(w), SPELLED_EN.indexOf(w), w === 'uma' ? 1 : -1, w === 'duas' ? 2 : -1, w === 'catorze' ? 14 : -1)
  const [tens, unit, ...more] = x.replace(' e ', ' ').split(' ')
  const ten = Math.max(TENS.indexOf(tens), TENS_EN.indexOf(tens))
  if (!more.length && ten >= 0 && (unit === undefined || (small(unit) > 0 && small(unit) < 10))) return (ten + 2) * 10 + (unit === undefined ? 0 : small(unit))
  if (small(x) >= 0) return small(x)
  const all = s.match(/\d+(?:[.,]\d+)?/g)
  return all?.length === 1 && !/\d\s*(?:a|-|ou)\s*\d|mais|menos|acima|abaixo|ate|over|under/i.test(x) ? parseNumber(all[0]) : null
}
function numbersIn(c: Column, times: Map<string, number>): Omit<NumberFinding, 'id'> | null {
  if (c.kind !== 'text') return null
  const read = [...times].map(([answer, count]) => ({ answer, count, m: measure(answer) }))
  const total = read.reduce((n, x) => n + x.count, 0)
  const units = new Map<string, number>()
  for (const x of read) if (x.m?.unit) units.set(x.m.unit, (units.get(x.m.unit) ?? 0) + x.count)
  const [unit] = [...units].sort((a, b) => b[1] - a[1])[0] ?? ['']
  // “6 meses” entre idades em anos não pode virar 6.
  const good = read.filter((x) => x.m && (x.m.unit === '' || x.m.unit === unit))
  const bad = read.filter((x) => !good.includes(x))
  const kept = good.reduce((n, x) => n + x.count, 0)
  if (!good.length || kept < total * 0.8 || bad.length > 12 || (!unit && !bad.length)) return null
  // Poucos números diferentes e muito texto é código ou categoria.
  if (new Set(good.map((x) => x.m!.value)).size < 3 && !unit) return null
  const map: Record<string, number | null> = Object.fromEntries(good.map((x) => [x.answer, x.m!.value]))
  const open: Doubt[] = []
  for (const x of bad) {
    // “?”, “*” e “x” no meio de números também dizem que não há resposta.
    if (BLANK.test(plain(x.answer)) || /^(?:[^\p{L}\p{N}]+|x+|none)$/iu.test(x.answer.trim())) { map[x.answer] = null; continue }
    const g = guess(x.answer)
    open.push({ answer: x.answer, count: x.count, ...(g === null ? {} : { like: String(g) }) })
  }
  const shown = good.find((x) => x.m!.unit)
  return { kind: 'number', columns: [c.name], counts: Object.fromEntries(times), map, open, sample: shown ? [shown.answer, shown.m!.value] : null, on: true }
}

/** Respostas de marcar várias, separadas por vírgula, como as do Google Forms. */
function several(c: Column, times: Map<string, number>): Omit<ManyFinding, 'id'> | null {
  if (c.kind !== 'text') return null
  for (const separator of [';', ',']) {
    const cells = c.values.flatMap((v) => (v === null ? [] : [[...new Set(String(v).split(separator).map((x) => x.trim()).filter(Boolean))]]))
    const sizes = new Set(cells.map((x) => x.length))
    if (cells.length < 5 || sizes.size < 2 || cells.filter((x) => x.length > 1).length < cells.length * 0.15) continue
    const options = new Map<string, number>()
    for (const x of cells.flat()) options.set(x, (options.get(x) ?? 0) + 1)
    const common = [...options].filter(([o, n]) => n > 1 && o.length <= 60)
    // As mesmas opções voltam em muitas respostas; em um texto livre, não.
    if (common.length < 2 || common.length > 25 || options.size > common.length * 2 + 3 || times.size < common.length || (times.size === common.length && times.size < 4)) continue
    if (common.reduce((n, [, x]) => n + x, 0) < cells.flat().length * 0.85) continue
    return { kind: 'many', columns: [c.name], options: common.sort((a, b) => b[1] - a[1]), separator, on: true }
  }
  return null
}

const SCHOOL = [
  'sem (?:instrucao|escolaridade|estudo)|analfabet[oa]|nenhuma?|nao alfabetizad[oa]|none|no (?:formal )?(?:education|schooling)',
  '(?:ensino )?fundamental incompleto|primario incompleto|less than high school|some primary', '(?:ensino )?fundamental(?: completo)?|primario(?: completo)?|primary(?: school| education)?|elementary(?: school)?',
  '(?:ensino )?medio incompleto|some high school', '(?:ensino )?medio(?: completo)?|segundo grau(?: completo)?|high school(?: graduate| diploma)?|secondary(?: school| education)?',
  '(?:ensino |curso )?tecnico(?: completo)?|tecnologo|technical(?: school| degree)?|vocational', '(?:ensino )?superior (?:incompleto|em andamento|cursando)|graduacao (?:incompleta|em andamento)|some college',
  '(?:ensino )?superior(?: completo)?|graduacao(?: completa)?|graduad[oa]|bacharelado|bachelor(?: s)?(?: degree)?|undergraduate(?: degree)?|college(?: degree| graduate)?',
  'pos graduacao(?: completa| lato sensu)?|pos graduad[oa]|especializacao|especialista|mba|graduate(?: degree)?|postgraduate(?: degree)?', 'mestrado|mestre|master(?: s)?(?: degree)?', 'doutorado|doutor|doutora|phd|doctorate|doctoral(?: degree)?', 'pos doutorado|postdoc(?:toral)?',
].map((s) => new RegExp(`^(?:${s})$`))
/** Faixas de idade ou renda, e escolaridade, da menor para a maior. */
export function inOrder(answers: string[]): string[] | null {
  const school = answers.map((a) => SCHOOL.findIndex((s) => s.test(plain(a))))
  if (answers.length > 2 && !school.includes(-1) && new Set(school).size === answers.length) return answers.map((a, i) => ({ a, at: school[i] })).sort((x, y) => x.at - y.at).map((x) => x.a)
  const at = answers.map((a): number | null => {
    const x = plain(a)
    const n = a.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:,\d+)?/g)?.map((v) => Number(v.replace(',', '.')))
    if (!n?.length) return null
    const low = /^(?:ate|menos (?:de|que)|abaixo de|menor(?:es)? (?:de|que)|inferior a|under|below|less than|up to)(?: |$)|(?: ou menos| or less| or under)$/.test(x)
    const high = /^(?:mais (?:de|que)|acima de|maior(?:es)? (?:de|que)|superior a|a partir de|over|above|more than)(?: |$)|(?: ou mais| or more| or older| and over| and above)$/.test(x) || /\d\s*\+$/.test(a.trim())
    if (n.length === 1 && !low && !high) return null
    return low && n.length === 1 ? n[0] - 0.5 - 1e6 : high ? n[0] + 0.5 : n[0]
  })
  if (answers.length < 3 || at.includes(null) || new Set(at).size !== answers.length) return null
  return answers.map((a, i) => ({ a, v: at[i]! })).sort((x, y) => x.v - y.v).map((x) => x.a)
}

/** Categorias: as grafias iguais se juntam; as parecidas viram pergunta. */
function category(times: Map<string, number>): Pick<CategoryFinding, 'map' | 'open'> {
  const key = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
  const best = new Map<string, string>()
  const byCount = [...times].sort((a, b) => b[1] - a[1])
  const map: Record<string, string> = {}
  for (const [a] of byCount) { const k = key(a); if (best.has(k)) map[a] = best.get(k)!; else best.set(k, a) }
  const total = byCount.reduce((n, [, x]) => n + x, 0)
  const main = [...best.values()]
  const count = (a: string) => byCount.reduce((n, [b, x]) => n + (b === a || map[b] === a ? x : 0), 0)
  const open: Doubt[] = []
  for (const a of main) {
    const n = count(a)
    // “F” ao lado de “Feminino”.
    const long = plain(a).length <= 2 && /^\p{L}+$/u.test(plain(a)) ? main.filter((b) => b !== a && plain(b).length > 3 && plain(b).startsWith(plain(a)) && !BLANK.test(plain(b))) : []
    if (long.length === 1) { open.push({ answer: a, count: n, like: long[0] }); continue }
    if (n > Math.max(2, total * 0.03) || total < 15) continue
    // Um número sozinho entre nomes.
    if (parseNumber(a) !== null && main.every((b) => b === a || parseNumber(b) === null)) { open.push({ answer: a, count: n }); continue }
    const like = typoOf(a, main.filter((b) => b !== a && count(b) >= n * 4))
    if (like && a.length > 4) open.push({ answer: a, count: n, like })
  }
  return { map, open }
}

/** Colunas com o mesmo começo, como sat_1 e sat_2, respondem à mesma escala. */
const prefix = (name: string) => name.replace(/[\d_.\s-]+$/, '').toLowerCase()
function numericScales(columns: Column[], codes: number[]): ScaleFinding[] {
  const blocks = new Map<string, { c: Column; times: Map<string, number>; odd: string[]; low: number; high: number }[]>()
  for (const c of columns) {
    if (c.kind !== 'number') continue
    const times = tally(c.values.filter((v) => v !== null && !codes.includes(v)), 40)
    if (!times) continue
    const total = [...times.values()].reduce((a, b) => a + b, 0)
    const rare = (a: string) => total >= 20 && times.get(a)! <= Math.max(1, total * 0.02)
    const inside = (a: string) => Number.isInteger(Number(a)) && Number(a) >= 0 && Number(a) <= 10
    const odd = [...times.keys()].filter((a) => !inside(a))
    const good = [...times.keys()].filter(inside).map(Number)
    const pair = (a: string) => /^\d\.\d$/.test(a) && good.includes(Number(a[0])) && good.includes(Number(a[2])) && times.get(a)! <= Math.max(1, total * 0.1)
    if (good.length < 3 || !odd.every((a) => rare(a) || pair(a)) || odd.length > 4 || Math.max(...good) < 3) continue
    // “3,4” pode ser 3 e 4 na mesma célula; outros decimais são médias, e não escala.
    if (odd.some((a) => !Number.isInteger(Number(a)) && !pair(a))) continue
    const top = Math.max(...good)
    if (times.has('0') && rare('0') && (top === 5 || top === 7 || top === 10) && good.length > 3) { odd.push('0'); good.splice(good.indexOf(0), 1) }
    const k = prefix(c.name)
    blocks.set(k, [...(blocks.get(k) ?? []), { c, times, odd, low: Math.min(...good), high: top }])
  }
  const scales = new Map<string, ScaleFinding>()
  for (const list of blocks.values()) {
    // Um 6 ou um 9 perdido em perguntas de 1 a 5.
    const sum = new Map<number, number>()
    for (const x of list) for (const [a, n] of x.times) if (!x.odd.includes(a)) sum.set(Number(a), (sum.get(Number(a)) ?? 0) + n)
    const total = [...sum.values()].reduce((a, b) => a + b, 0)
    // O zero de uma pergunta só, quando as irmãs começam em 1.
    const zero = list.filter((x) => x.times.has('0') && !x.odd.includes('0'))
    if (zero.length && [...(list.length > 1 ? [4] : []), 5, 7, 10].includes(Math.max(...sum.keys())) && sum.get(0)! <= Math.max(1, total * 0.02)) for (const x of zero) { x.odd.push('0'); x.low = 1 }
    const [top, next] = [...sum.keys()].sort((a, b) => b - a)
    if (total >= 20 && [5, 7].includes(next) && sum.size > 4 && sum.get(top)! <= Math.max(1, total * (top - next > 1 ? 0.05 : 0.01))) for (const x of list) if (x.high === top) {
      x.odd.push(String(top))
      x.high = Math.max(...[...x.times.keys()].filter((a) => !x.odd.includes(a)).map(Number))
    }
    const start = list.some((x) => x.low === 0) ? 0 : 1
    const end = Math.max(...list.map((x) => x.high))
    const k = `${start}-${end}`
    const f: ScaleFinding = scales.get(k) ?? { kind: 'scale', id: uid('f'), columns: [], counts: {}, slots: Array.from({ length: end - start + 1 }, (_, i) => [String(start + i)]), start, blank: [], open: [], as: 'numbers', numeric: true, removed: [] }
    for (const x of list) {
      f.columns.push(x.c.name)
      for (const [a, n] of x.times) f.counts[a] = (f.counts[a] ?? 0) + n
      // O zero que é estranho aqui pode ser um ponto de verdade em outra pergunta do mesmo começo.
      for (const a of x.odd) if (!f.slots.some((s) => s.includes(a))) f.open = [...f.open.filter((d) => d.answer !== a), { answer: a, count: x.times.get(a)! + (f.open.find((d) => d.answer === a)?.count ?? 0) }]
    }
    scales.set(k, f)
  }
  return [...scales.values()]
}

const CODE = new RegExp(`^(?:(?:qual (?:e )?)?(?:(?:o|a) )?(?:(?:seu|sua|your) )?)(?:sexo|genero|raca|cor|etnia|estado civil|regiao|estado|uf|cidade|municipio|bairro|curso|profissao|ocupacao|setor|departamento|religiao|turma|escola|turno|grupo|tipo|categoria|id|codigo|sex|gender|race|ethnicity|marital status|region|state|city|course|major|occupation|industry|sector|department|religion|class|school|shift|group|type|category|code)(?: \\d+| (?:do|da|of) .+)?$`)
/** O nome da coluna diz que os números dela são rótulos, e não quantidades. */
export const isCode = (name: string): boolean => CODE.test(plain(name))
function codesIn(c: Column, t: Map<string, number>): Omit<CodesFinding, 'id'> | null {
  if (c.kind !== 'number' || c.answers || t.size < 2 || t.size > 12 || !isCode(c.name) || /^(?:id|codigo|code)\b/.test(plain(c.name))) return null
  return [...t.keys()].every((a) => /^\d{1,3}$/.test(a)) ? { kind: 'codes', columns: [c.name], counts: Object.fromEntries([...t].sort(([a], [b]) => Number(a) - Number(b))), names: {}, on: null } : null
}
const AGE = /^(?:(?:qual (?:e )?)?(?:a )?(?:sua )?)?(?:idade|age)(?: (?:em )?(?:anos|years)| (?:do|da|of) .+)?$/
/** Números impossíveis ou muito longe dos outros, quase sempre erro de digitação. */
function oddNumbers(c: Column, codes: number[]): Omit<OddFinding, 'id'> | null {
  const all = c.values.filter((v): v is number => typeof v === 'number' && !codes.includes(v)).sort((a, b) => a - b)
  if (all.length < 10) return null
  const years = AGE.test(plain(c.name)) && all[all.length >> 1] >= 1 && all[all.length >> 1] <= 110
  const most = Math.max(1, Math.floor(all.length * (years ? 0.1 : 0.02)))
  let odd: number[] = []
  if (years) odd = all.filter((v) => v < 0 || v > 120)
  else if (all.length >= 20 && all[0] >= 0) for (let k = 1; k <= most; k++) {
    const rest = all.slice(0, -k)
    if (new Set(rest).size >= 8 && all[all.length - k] > rest.at(-1)! * 5) { odd = all.slice(-k); break }
  }
  if (!odd.length || odd.length > most + 1) return null
  const rest = all.filter((v) => !odd.includes(v))
  const range: [number, number] = [rest[0], rest.at(-1)!]
  const counts: Record<string, number> = {}
  for (const v of odd) counts[v] = (counts[v] ?? 0) + 1
  // 75 entre notas até 10 deve ser 7,5; 450 entre idades, 45.
  const like = (v: number) => (v > 0 ? [v / 10, v / 100] : [-v]).find((x) => x >= range[0] && x <= range[1] && !(years && (!Number.isInteger(x) || v >= 1000)))
  return { kind: 'odd', columns: [c.name], counts, map: {}, open: Object.entries(counts).map(([answer, count]) => { const x = like(Number(answer)); return { answer, count, ...(x === undefined ? {} : { like: String(x) }) } }), why: years ? 'age' : 'far', range }
}
/** O grupo escrito só na primeira linha, como ficam as células mescladas do Excel. */
function mergedCells(columns: Column[]): Omit<MergedFinding, 'id'> | null {
  const found: string[] = []
  let [sample, blanks] = ['', 0]
  for (const c of columns.slice(0, 8)) {
    const v = c.values as (string | number | null)[]
    if (v.length < 6 || v[0] === null || /coment|observ|outr|qual|sugest|motivo|porque|comment|other|reason|note/.test(plain(c.name))) continue
    const filled = v.filter((x) => x !== null)
    const different = new Set(filled).size
    if (different < 2 || different > 30 || filled.length > v.length / 2 || filled.some((x, i) => i > 0 && x === filled[i - 1]) || filled.some((x) => String(x).length > 40)) continue
    if (different < filled.length && !found.length) continue
    // Número só se for o de um grupo: 1, 2, 3…
    if (c.kind === 'number' && filled.some((x, i) => i > 0 && Number(x) !== Number(filled[i - 1]) + 1)) continue
    if (!found.length) { sample = String(v[0]); blanks = 0 }
    found.push(c.name)
    blanks += v.length - filled.length
  }
  // Se as outras colunas também estão quase vazias, a falta é de respostas.
  const others = columns.filter((c) => !found.includes(c.name))
  const full = others.filter((c) => c.values.filter((v) => v !== null).length > c.values.length * 0.7)
  return found.length && full.length >= others.length / 2 && full.length ? { kind: 'merged', columns: found, sample, blanks, on: null } : null
}
/** “4” e “Concordo” na mesma coluna: se as palavras formam a escala inteira, o número é o lugar nela. */
function numbersAmongWords(columns: Column[]): { columns: Column[]; loose: Map<string, string[]> } {
  const loose = new Map<string, string[]>()
  return { loose, columns: columns.map((c) => {
    if (c.kind !== 'text') return c
    const digits = [...new Set(c.values.filter((v): v is string => v !== null && /^\d{1,2}$/.test(v)))]
    if (!digits.length || digits.length > 11) return c
    const words: Column = { ...c, values: c.values.map((v) => (v !== null && digits.includes(v) ? null : v)) }
    const [scale] = wordScales([words])
    const at = scale?.levels.flatMap(([, v]) => (v === null ? [] : [v])) ?? []
    if (new Set(at).size < 3 || digits.some((d) => Number(d) < Math.min(...at) || Number(d) > Math.max(...at))) return c
    loose.set(c.name, digits)
    return words
  }) }
}

/** Lê as colunas e diz o que cada uma parece ser e o que falta decidir. */
export function inspect(columns: Column[], codes: number[] = [], thousands: string[] = []): Finding[] {
  const out: Finding[] = []
  const left = new Set(columns.map((c) => c.name))
  const take = (names: string[]) => names.forEach((n) => left.delete(n))
  const times = new Map(columns.map((c) => [c.name, tally(c.values)!]))
  const rows = columns[0]?.values.length ?? 0

  const why: OutFinding['why'] = {}
  for (const c of columns) { const w = personal(c, times.get(c.name)!); if (w) why[c.name] = w }
  if (Object.keys(why).length) { out.push({ kind: 'out', id: uid('f'), columns: Object.keys(why), why, keep: [] }); take(Object.keys(why)) }

  const free = () => columns.filter((c) => left.has(c.name))
  const merged = mergedCells(free())
  if (merged) { out.push({ ...merged, id: uid('f') }); take(merged.columns) }
  for (const c of free()) { const found = codesIn(c, tally(c.values.filter((v) => typeof v !== 'number' || !codes.includes(v)))!); if (found) { out.push({ ...found, id: uid('f') }); take([c.name]) } }
  const mixed = numbersAmongWords(free())
  for (const s of wordScales(mixed.columns)) {
    for (const n of s.columns) for (const d of mixed.loose.get(n) ?? []) if (!s.levels.some(([a]) => a === d)) s.levels.push([d, Number(d)])
    const counts: Record<string, number> = {}
    for (const n of s.columns) for (const [a, x] of times.get(n)!) counts[a] = (counts[a] ?? 0) + x
    const values = s.levels.flatMap(([, v]) => (v === null ? [] : [v]))
    const [low, high] = [Math.min(...values), Math.max(...values)]
    if (high - low > 10) continue
    out.push({
      kind: 'scale', id: uid('f'), columns: s.columns, counts, start: low, removed: [], as: 'numbers', ...(s.given ? { given: true as const } : {}),
      slots: Array.from({ length: high - low + 1 }, (_, i) => s.levels.filter(([, v]) => v === low + i).map(([a]) => a)),
      blank: s.levels.filter(([, v]) => v === null).map(([a]) => a), open: s.doubts ?? [],
    })
    take(s.columns)
  }
  const slow = thousands.filter((n) => left.has(n))
  if (slow.length) {
    const sample = columns.find((c) => c.name === slow[0])!.values.find((v) => typeof v === 'number' && !Number.isInteger(v)) as number
    out.push({ kind: 'thousand', id: uid('f'), columns: slow, sample, on: null })
    take(slow)
  }
  for (const f of numericScales(free(), codes)) { out.push(f); take(f.columns) }

  const same = new Map<string, CategoryFinding | ScaleFinding>()
  const rest: Record<PlainFinding['kind'], string[]> = { metric: [], text: [], constant: [] }
  for (const c of free()) {
    const t = times.get(c.name)!
    if (t.size < 2) { rest.constant.push(c.name); continue }
    if (c.kind === 'number') { const odd = oddNumbers(c, codes); if (odd) out.push({ ...odd, id: uid('f') }); else rest.metric.push(c.name); continue }
    const found = numbersIn(c, t) ?? several(c, t)
    if (found) { out.push({ ...found, id: uid('f') }); continue }
    const total = [...t.values()].reduce((a, b) => a + b, 0)
    if (t.size > 30 || (t.size > 12 && t.size > total * 0.2) || (total >= 15 && t.size > total * 0.6)) { rest.text.push(c.name); continue }
    // Números e palavras em quantidade: as palavras esperam um lugar na escala dos números.
    const digits = [...t.keys()].filter((a) => /^\d{1,2}$/.test(a)).map(Number).sort((a, b) => a - b)
    const words = [...t.keys()].filter((a) => !/^\d{1,2}$/.test(a))
    if (digits.length > 2 && words.length > 1 && digits.at(-1)! - digits[0] < 11 && digits.at(-1)! <= 10) {
      const blank = words.filter((a) => BLANK.test(plain(a)))
      const start = Math.min(1, digits[0])
      out.push({ kind: 'scale', id: uid('f'), columns: [c.name], counts: Object.fromEntries(t), slots: Array.from({ length: digits.at(-1)! - start + 1 }, (_, i) => (digits.includes(start + i) ? [String(start + i)] : [])), start, blank, open: words.filter((a) => !blank.includes(a)).map((answer) => ({ answer, count: t.get(answer)! })), as: 'numbers', removed: [] })
      continue
    }
    const { map, open } = category(t)
    const main = [...t.keys()].filter((a) => !(a in map))
    // “Não sei” não tem lugar na ordem.
    const blank = main.filter((a) => BLANK.test(plain(a)))
    const ordered = inOrder(main.filter((a) => !blank.includes(a)))
    const k = [...(ordered ?? main.sort())].join('\n')
    const before = same.get(k)
    if (before) { before.columns.push(c.name); for (const [a, n] of t) before.counts[a] = (before.counts[a] ?? 0) + n; if (before.kind === 'category') Object.assign(before.map, map); continue }
    const f: CategoryFinding | ScaleFinding = ordered
      ? { kind: 'scale', id: uid('f'), columns: [c.name], counts: Object.fromEntries(t), slots: ordered.map((a) => [a, ...Object.keys(map).filter((x) => map[x] === a)]), start: 1, blank: [...blank, ...Object.keys(map).filter((x) => blank.includes(map[x]))], open: [], as: 'words', loose: true, removed: [] }
      : { kind: 'category', id: uid('f'), columns: [c.name], counts: Object.fromEntries(t), map, open }
    same.set(k, f)
    out.push(f)
  }
  for (const kind of ['metric', 'text', 'constant'] as const) if (rest[kind].length) out.push({ kind, id: uid('f'), columns: rest[kind] })

  const again = repeats(columns, why, rows)
  if (again) out.push(again)
  return out.map((f) => (f.kind === 'scale' ? { ...f, first: f } : f)).sort((a, b) => Number(asks(b)) - Number(asks(a)))
}

/** A mesma pessoa duas vezes: o mesmo e-mail ou, em uma pesquisa comprida, todas as respostas iguais. */
function repeats(columns: Column[], why: OutFinding['why'], rows: number): RepeatedFinding | null {
  const email = columns.find((c) => why[c.name] === 'email')
  const others = columns.filter((c) => !why[c.name] || why[c.name] !== 'stamp')
  const key = (i: number): string | null => {
    if (email) return email.values[i] === null ? null : String(email.values[i]).toLowerCase()
    const row = others.map((c) => c.values[i])
    // Quem marca quase tudo igual coincide com outros por acaso.
    return new Set(row).size < 4 ? null : JSON.stringify(row)
  }
  if (!email && others.length < 10) return null
  const seen = new Set<string>()
  const found: number[] = []
  for (let i = 0; i < rows; i++) { const k = key(i); if (k === null) continue; if (seen.has(k)) found.push(i); seen.add(k) }
  return found.length && found.length < rows / 2 ? { kind: 'repeated', id: uid('f'), columns: [], rows: found, by: email ? 'email' : 'row', on: email ? null : false } : null
}

// ------------------------------------------------------------------ mudar a escala
const without = (f: ScaleFinding, answer: string): ScaleFinding => ({ ...f, slots: f.slots.map((s) => s.filter((a) => a !== answer)), blank: f.blank.filter((a) => a !== answer), removed: f.removed.filter((a) => a !== answer), open: f.open.filter((d) => d.answer !== answer) })
/** Leva a resposta a um ponto da escala, ou deixa em branco com `null`. */
export function moveAnswer(f: ScaleFinding, answer: string, to: number | null): ScaleFinding {
  const g = without(f, answer)
  return to === null ? { ...g, blank: [...g.blank, answer] } : { ...g, slots: g.slots.map((s, i) => (i === to ? [...s, answer] : s)) }
}
/** A resposta fica como veio. Só em escalas que já eram números. */
export const keepAnswer = (f: ScaleFinding, answer: string): ScaleFinding => without(f, answer)
/** Tira um ponto: os outros se numeram de novo, e as respostas dele ficam em branco. */
export const removePoint = (f: ScaleFinding, at: number): ScaleFinding =>
  ({ ...f, slots: f.slots.filter((_, i) => i !== at), blank: [...f.blank, ...f.slots[at]], removed: [...f.removed, ...f.slots[at].filter((a) => f.counts[a])] })
/** Abre lugar para um ponto que ninguém marcou. */
export const addPoint = (f: ScaleFinding, at: number): ScaleFinding => ({ ...f, slots: [...f.slots.slice(0, at), [], ...f.slots.slice(at)] })
export function shiftPoint(f: ScaleFinding, at: number, by: -1 | 1): ScaleFinding {
  const slots = [...f.slots]
  ;[slots[at], slots[at + by]] = [slots[at + by], slots[at]]
  return { ...f, slots }
}
/** Categorias que têm ordem viram escala, para a pessoa arrumar. */
export function toScale(f: CategoryFinding): ScaleFinding {
  const main = Object.keys(f.counts).filter((a) => !(a in f.map))
  const alike = (a: string) => [a, ...Object.keys(f.map).filter((x) => f.map[x] === a)]
  const blank = main.filter((a) => BLANK.test(plain(a)))
  const slots = main.filter((a) => !blank.includes(a)).map(alike)
  const g: ScaleFinding = { kind: 'scale', id: f.id, columns: f.columns, counts: f.counts, slots, start: 1, blank: blank.flatMap(alike), open: [], as: 'numbers', loose: true, removed: [] }
  return { ...g, first: g }
}
/** Trata uma das colunas à parte. */
export function detach(all: Finding[], f: ScaleFinding, column: string, columns: Column[]): Finding[] {
  const count = (names: string[]) => { const r: Record<string, number> = {}; for (const c of columns) if (names.includes(c.name)) for (const [a, n] of tally(c.values)!) r[a] = (r[a] ?? 0) + n; return r }
  const part = (names: string[], id: string): ScaleFinding => {
    const counts = count(names)
    const g = { ...f, id, columns: names, counts, open: f.open.flatMap((d) => (counts[d.answer] ? [{ ...d, count: counts[d.answer] }] : [])) }
    return { ...g, first: { ...g, ...(f.first ? { slots: f.first.slots, blank: f.first.blank, as: f.first.as, removed: [], open: f.first.open.flatMap((d) => (counts[d.answer] ? [{ ...d, count: counts[d.answer] }] : [])) } : {}) } }
  }
  return all.flatMap((x) => (x === f ? [part(f.columns.filter((c) => c !== column), f.id), part([column], uid('f'))] : [x]))
}

/** Número de cada resposta; o que falta decidir não está aqui. */
export function valuesIn(f: ScaleFinding): Map<string, number | null> {
  return new Map<string, number | null>([...f.slots.flatMap((s, i) => s.map((a) => [a, f.start + i] as const)), ...f.blank.map((a) => [a, null] as const)])
}
/** O meio de uma escala com número ímpar de pontos. */
export const middleOf = (f: ScaleFinding): number | null => (f.slots.length > 2 && f.slots.length % 2 ? (f.slots.length - 1) / 2 : null)

// ------------------------------------------------------------------ aplicar
export interface Tidied { columns: Column[]; prepared: Prepared[]; /** Linhas que saem do cálculo e podem voltar. */ away: number[] }
const arrow = (pairs: [string, string | number | null][]) => pairs.map(([a, b]) => `${a.replaceAll('; ', ', ')} → ${b ?? ''}`).join('; ')

/** Faz o que foi combinado em cada achado, sem tocar no resto. */
export function tidy(columns: Column[], findings: Finding[]): Tidied {
  const prepared: Prepared[] = []
  const note = (kind: string, count: number, from: string[], how?: string, made: string[] = []) => { if (count) prepared.push({ id: uid('p'), kind, made, count, from, ...(how ? { how } : {}) }) }
  const next = new Map(columns.map((c) => [c.name, c]))
  const extra: Column[] = []
  let away: number[] = []
  const swap = (names: string[], to: (v: string | number) => string | number | null, kind: Column['kind']): number => {
    let n = 0
    for (const name of names) {
      const c = next.get(name)!
      const values = (c.values as (string | number | null)[]).map((v) => { if (v === null) return null; const x = to(v); if (x !== v) n++; return x })
      // Com os valores trocados, os nomes das respostas não valem mais.
      const { answers: _old, ...rest } = c
      next.set(name, { ...rest, kind, values } as Column)
    }
    return n
  }
  for (const f of findings) {
    switch (f.kind) {
      case 'scale': {
        if (f.as === 'words') break
        const map = valuesIn(f)
        if (f.numeric) {
          const n = swap(f.columns, (v) => { const x = map.get(String(v)); return x === undefined ? v : x }, 'number')
          note('rescale', n, f.columns, arrow([...map].filter(([a, v]) => f.counts[a] && a !== String(v))))
        } else note('numbers', swap(f.columns, (v) => map.get(String(v)) ?? null, 'number'), f.columns, arrow([...map, ...f.open.map((d): [string, null] => [d.answer, null])].filter(([a]) => f.counts[a])))
        break
      }
      case 'number': {
        if (!f.on) break
        const n = swap(f.columns, (v) => f.map[String(v)] ?? null, 'number')
        // Dos que só perderam a unidade basta um exemplo; os decididos à mão aparecem todos.
        const own = Object.entries(f.map).filter(([a, v]) => measure(a)?.value !== v)
        note('units', n, f.columns, arrow([...(f.sample ? [f.sample] : []), ...own, ...f.open.map((d): [string, null] => [d.answer, null])]))
        break
      }
      case 'odd': note('fix', swap(f.columns, (v) => (String(v) in f.map ? f.map[String(v)] : v), 'number'), f.columns, arrow(Object.entries(f.map).filter(([a, v]) => a !== String(v)))); break
      case 'codes': {
        const answers = Object.fromEntries(Object.entries(f.names).map(([a, x]) => [a, x.trim()]).filter(([, x]) => x))
        if (f.on === false || !Object.keys(answers).length) break
        for (const name of f.columns) next.set(name, { ...next.get(name)!, answers })
        note('named', Object.keys(answers).length, f.columns, Object.entries(answers).map(([a, x]) => `${a} = ${x}`).join('; '))
        break
      }
      case 'merged': {
        if (!f.on) break
        for (const name of f.columns) {
          const c = next.get(name)!
          let last: string | number | null = null
          next.set(name, { ...c, values: (c.values as (string | number | null)[]).map((v) => (last = v ?? last)) } as Column)
        }
        note('merged', f.blanks, f.columns)
        break
      }
      case 'thousand': if (f.on) note('thousands', swap(f.columns, (v) => (Number.isInteger(v) ? v : Math.round((v as number) * 1000)), 'number'), f.columns); break
      case 'category': note('fix', swap(f.columns, (v) => f.map[v] ?? v, 'text'), f.columns, arrow(Object.entries(f.map).filter(([a, b]) => a !== b))); break
      case 'many': {
        if (!f.on) break
        const [name] = f.columns
        const c = next.get(name)!
        const used = new Set([...next.keys(), ...extra.map((x) => x.name)])
        const made = f.options.map(([option]): Column => {
          let own = `${brief(name, 40)}: ${option}`
          for (let i = 2; used.has(own); i++) own = `${brief(name, 40)}: ${option}_${i}`
          used.add(own)
          return { name: own, kind: 'number', values: c.values.map((v) => (v === null ? null : Number(String(v).split(f.separator).some((x) => x.trim() === option)))) }
        })
        extra.push(...made)
        note('split', c.values.filter((v) => v !== null).length, [name], undefined, made.map((x) => x.name))
        break
      }
      case 'out': { const gone = f.columns.filter((c) => !f.keep.includes(c)); gone.forEach((c) => next.delete(c)); note('left', gone.length, gone); break }
      case 'repeated': if (f.on) { away = f.rows; note('drop', f.rows.length, [], f.rows.map((i) => i + 1).join(', ')) }
    }
  }
  return { columns: [...next.values(), ...extra], prepared, away }
}
