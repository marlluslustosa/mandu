import type { Lang, T } from '../i18n.ts'
import type { Column } from '../model/types.ts'
import { answersOf } from '../stats/columns.ts'

/**
 * Contas entre colunas, escritas como numa planilha: `saida - entrada`,
 * `LN(renda)`, `SE(nota >= 7; 1; 0)`. As funções têm nome em português e em
 * inglês, e nada aqui executa código: a fórmula é lida e calculada termo a termo.
 */
export class FormulaError extends Error {
  readonly pt: string
  readonly en: string
  constructor(pt: string, en: string) { super(pt); this.pt = pt; this.en = en }
  say(t: T) { return t(this.pt, this.en) }
}
const fail = (pt: string, en: string): never => { throw new FormulaError(pt, en) }

type Kind = 'number' | 'date' | 'text'
/** Uma coluna de valores já calculada. Data é o número de dias desde 1970. */
interface Vector { kind: Kind; v: (number | string | null)[]; /** Uma resposta escrita entre aspas ou um número solto. */ fixed?: boolean; answers?: Record<string, string>; from?: string }
export interface Result { values: (number | string | null)[]; /** Contas sem resposta, como dividir por zero ou o logaritmo de um número negativo. */ lost: number; /** Células de uma coluna de datas que não são datas. */ unread: number; /** Colunas usadas. */ from: string[] }

// ------------------------------------------------------------------ datas
const DAY = 86400000
const real = (y: number, m: number, d: number): number | null => {
  const date = new Date(0)
  date.setUTCFullYear(y, m - 1, d)
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? Math.round(date.getTime() / DAY) : null
}
const TIME = String.raw`(?:[ T]+\d{1,2}[:h]\d{2}.*)?`
const ISO = new RegExp(String.raw`^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})${TIME}$`)
const LOCAL = new RegExp(String.raw`^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})${TIME}$`)
/** Lê as datas de uma coluna. Se o dia ou o mês vem primeiro, quem decide são os próprios valores; no empate, o idioma. */
export function readDates(values: (number | string | null)[], lang: Lang): (number | null)[] | null {
  const texts = values.filter((v): v is string => typeof v === 'string')
  if (!texts.length) return null
  const local = texts.flatMap((s) => { const m = LOCAL.exec(s.trim()); return m ? [[Number(m[1]), Number(m[2])]] : [] })
  const [a, b] = [local.some((x) => x[0] > 12), local.some((x) => x[1] > 12)]
  const dayFirst = a === b ? lang === 'pt' : a
  let read = 0
  const out = values.map((v) => {
    if (typeof v !== 'string') return null
    const s = v.trim()
    let d: number | null = null
    let m = ISO.exec(s)
    if (m) d = real(Number(m[1]), Number(m[2]), Number(m[3]))
    else if ((m = LOCAL.exec(s))) {
      const y = Number(m[3]) + (m[3].length > 2 ? 0 : Number(m[3]) < 50 ? 2000 : 1900)
      d = dayFirst ? real(y, Number(m[2]), Number(m[1])) : real(y, Number(m[1]), Number(m[2]))
    }
    if (d !== null) read++
    return d
  })
  // Uma palavra solta, como “em curso”, não impede a leitura das outras.
  return read * 2 > texts.length ? out : null
}
const iso = (days: number) => new Date(days * DAY).toISOString().slice(0, 10)
const parts = (days: number) => { const d = new Date(days * DAY); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()] }
/** Meses completos de uma data a outra. */
function months(a: number, b: number): number {
  if (b < a) return -months(b, a)
  const [[y, m, d], [z, n, e]] = [parts(a), parts(b)]
  return (z - y) * 12 + n - m - (e < d ? 1 : 0)
}

// ------------------------------------------------------------------ funções
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length
type Id = 'ln' | 'log10' | 'exp' | 'sqrt' | 'abs' | 'round' | 'int' | 'mod' | 'mean' | 'sum' | 'min' | 'max' | 'z' | 'if' | 'blank' | 'not' | 'year' | 'month' | 'day' | 'days' | 'weeks' | 'months' | 'terms' | 'years'
export interface Known { id: Id; names: [string, string]; /** Outros nomes aceitos, sem acento. */ also?: string[]; args: [number, number]; sample: [string, string]; does: [string, string] }
const LOTS = 200
export const functions: Known[] = [
  { id: 'days', names: ['DIAS', 'DAYS'], args: [2, 2], sample: ['DIAS(início; fim)', 'DAYS(start; end)'], does: ['dias de uma data a outra', 'days from one date to another'] },
  { id: 'weeks', names: ['SEMANAS', 'WEEKS'], args: [2, 2], sample: ['SEMANAS(início; fim)', 'WEEKS(start; end)'], does: ['semanas completas', 'complete weeks'] },
  { id: 'months', names: ['MESES', 'MONTHS'], args: [2, 2], sample: ['MESES(início; fim)', 'MONTHS(start; end)'], does: ['meses completos', 'complete months'] },
  { id: 'terms', names: ['SEMESTRES', 'SEMESTERS'], args: [2, 2], sample: ['SEMESTRES(início; fim)', 'SEMESTERS(start; end)'], does: ['semestres completos', 'complete half-years'] },
  { id: 'years', names: ['ANOS', 'YEARS'], args: [2, 2], sample: ['ANOS(início; fim)', 'YEARS(start; end)'], does: ['anos completos, como a idade', 'complete years, such as age'] },
  { id: 'year', names: ['ANO', 'YEAR'], args: [1, 1], sample: ['ANO(data)', 'YEAR(date)'], does: ['o ano de uma data', 'the year of a date'] },
  { id: 'month', names: ['MÊS', 'MONTH'], args: [1, 1], sample: ['MÊS(data)', 'MONTH(date)'], does: ['o mês, de 1 a 12', 'the month, from 1 to 12'] },
  { id: 'day', names: ['DIA', 'DAY'], args: [1, 1], sample: ['DIA(data)', 'DAY(date)'], does: ['o dia do mês', 'the day of the month'] },
  { id: 'if', names: ['SE', 'IF'], args: [3, 3], sample: ['SE(nota >= 7; 1; 0)', 'IF(grade >= 7; 1; 0)'], does: ['um valor se for verdade, outro se não for', 'one value if true, another if not'] },
  { id: 'blank', names: ['VAZIO', 'BLANK'], also: ['MISSING', 'ISBLANK'], args: [1, 1], sample: ['VAZIO(nota)', 'BLANK(grade)'], does: ['1 para resposta em branco', '1 for a blank answer'] },
  { id: 'not', names: ['NÃO', 'NOT'], args: [1, 1], sample: ['NÃO(nota >= 7)', 'NOT(grade >= 7)'], does: ['o contrário', 'the opposite'] },
  { id: 'mean', names: ['MÉDIA', 'MEAN'], also: ['AVERAGE'], args: [1, LOTS], sample: ['MÉDIA(q1; q2; q3)', 'MEAN(q1; q2; q3)'], does: ['média de cada pessoa, com até metade em branco', 'mean of each person, with up to half blank'] },
  { id: 'sum', names: ['SOMA', 'SUM'], args: [1, LOTS], sample: ['SOMA(q1; q2; q3)', 'SUM(q1; q2; q3)'], does: ['soma de cada pessoa, sem nenhuma em branco', 'sum of each person, with none blank'] },
  { id: 'min', names: ['MÍNIMO', 'MIN'], args: [1, LOTS], sample: ['MÍNIMO(q1; q2)', 'MIN(q1; q2)'], does: ['o menor', 'the smallest'] },
  { id: 'max', names: ['MÁXIMO', 'MAX'], args: [1, LOTS], sample: ['MÁXIMO(q1; q2)', 'MAX(q1; q2)'], does: ['o maior', 'the largest'] },
  { id: 'z', names: ['Z', 'Z'], args: [1, 1], sample: ['Z(nota)', 'Z(grade)'], does: ['escore z: distância da média, em desvios-padrão', 'z score: distance from the mean, in standard deviations'] },
  { id: 'ln', names: ['LN', 'LN'], args: [1, 1], sample: ['LN(renda)', 'LN(income)'], does: ['logaritmo natural', 'natural logarithm'] },
  { id: 'log10', names: ['LOG10', 'LOG10'], also: ['LG10', 'LOG'], args: [1, 1], sample: ['LOG10(renda)', 'LOG10(income)'], does: ['logaritmo na base 10', 'base 10 logarithm'] },
  { id: 'exp', names: ['EXP', 'EXP'], args: [1, 1], sample: ['EXP(x)', 'EXP(x)'], does: ['o inverso de LN', 'the inverse of LN'] },
  { id: 'sqrt', names: ['RAIZ', 'SQRT'], args: [1, 1], sample: ['RAIZ(x)', 'SQRT(x)'], does: ['raiz quadrada', 'square root'] },
  { id: 'abs', names: ['ABS', 'ABS'], args: [1, 1], sample: ['ABS(x)', 'ABS(x)'], does: ['o número sem o sinal', 'the number without its sign'] },
  { id: 'round', names: ['ARRED', 'ROUND'], also: ['RND'], args: [1, 2], sample: ['ARRED(x; 2)', 'ROUND(x; 2)'], does: ['arredonda, com o número de casas pedido', 'rounds, with the number of decimals asked'] },
  { id: 'int', names: ['INTEIRO', 'INT'], also: ['TRUNC'], args: [1, 1], sample: ['INTEIRO(x)', 'INT(x)'], does: ['só a parte inteira', 'only the whole part'] },
  { id: 'mod', names: ['RESTO', 'MOD'], args: [2, 2], sample: ['RESTO(x; 2)', 'MOD(x; 2)'], does: ['o resto da divisão', 'the remainder of the division'] },
]
const byName = new Map(functions.flatMap((f) => [...f.names, ...(f.also ?? [])].map((n) => [plain(n), f] as const)))

// ------------------------------------------------------------------ leitura
type Token = { at: number } & ({ is: 'number'; v: number } | { is: 'text'; v: string } | { is: 'column'; name: string } | { is: 'call'; f: Known } | { is: 'sign'; v: string })
/** Um nome que a fórmula entende sem colchetes. */
const bare = /^[\p{L}_][\p{L}\p{N}_.]*(?: [\p{L}\p{N}_.]+)*$/u
export const asName = (name: string) => (bare.test(name) && !['E', 'OU', 'AND', 'OR'].includes(plain(name)) ? name : `[${name}]`)

function read(text: string, lang: Lang, names: string[]): Token[] {
  const out: Token[] = []
  const known = names.filter((n) => bare.test(n)).sort((a, b) => b.length - a.length)
  const number = lang === 'pt' ? /^\d+(?:[.,]\d+)?(?:e[+-]?\d+)?(?![\p{L}\p{N}_])/iu : /^\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![\p{L}\p{N}_])/iu
  /** Depois de um valor só pode vir uma operação: é o que separa o “e” de duas condições de uma coluna chamada “e”. */
  const valued = () => { const x = out.at(-1); return !!x && (x.is === 'number' || x.is === 'text' || x.is === 'column' || (x.is === 'sign' && x.v === ')')) }
  for (let at = 0; at < text.length;) {
    const rest = text.slice(at)
    const space = /^\s+/.exec(rest)
    if (space) { at += space[0].length; continue }
    const add = (x: object, size: number) => { out.push({ at, ...x } as Token); at += size }
    if (rest[0] === '[') {
      const name = names.filter((n) => rest.startsWith(`[${n}]`)).sort((a, b) => b.length - a.length)[0]
      if (name === undefined) fail(`Não há uma coluna chamada ${rest.slice(1).split(']')[0] || '[ ]'}.`, `There is no column called ${rest.slice(1).split(']')[0] || '[ ]'}.`)
      add({ is: 'column', name }, name.length + 2)
      continue
    }
    const quote = /^(["'“”])([^"'“”]*)["'“”]/.exec(rest)
    if (quote) { add({ is: 'text', v: quote[2].trim() }, quote[0].length); continue }
    if (valued()) {
      const join = /^(e|ou|and|or)(?![\p{L}\p{N}_])/iu.exec(rest)
      if (join) { add({ is: 'sign', v: ['E', 'AND'].includes(plain(join[1])) ? '&' : '|' }, join[1].length); continue }
    }
    const n = number.exec(rest)
    if (n) { add({ is: 'number', v: Number(n[0].replace(',', '.')) }, n[0].length); continue }
    const word = /^[\p{L}\p{N}_][\p{L}\p{N}_.]*/u.exec(rest)
    if (word) {
      const f = byName.get(plain(word[0]))
      if (f && /^\s*\(/.test(rest.slice(word[0].length))) { add({ is: 'call', f }, word[0].length); continue }
      const ends = (name: string) => !/^[\p{L}\p{N}_]/u.test(rest.slice(name.length))
      const name = known.find((x) => rest.startsWith(x) && ends(x)) ?? known.find((x) => rest.toLowerCase().startsWith(x.toLowerCase()) && ends(x))
      if (name) { add({ is: 'column', name }, name.length); continue }
      if (/^\s*\(/.test(rest.slice(word[0].length))) fail(`Não conheço a função ${word[0]}. Veja a lista de funções.`, `I do not know the function ${word[0]}. See the list of functions.`)
      fail(`Não há uma coluna chamada ${word[0]}. Para comparar com um texto, escreva-o entre aspas.`, `There is no column called ${word[0]}. To compare with a text, write it in quotes.`)
    }
    const sign = /^(<=|>=|<>|!=|==|[-+*/^()=<>;,×÷−≤≥≠])/.exec(rest)
    if (!sign) fail(`Não entendi “${rest[0]}”.`, `I did not understand “${rest[0]}”.`)
    const same: Record<string, string> = { '==': '=', '!=': '<>', '≠': '<>', '≤': '<=', '≥': '>=', '×': '*', '÷': '/', '−': '-', ',': ';' }
    add({ is: 'sign', v: same[sign![1]] ?? sign![1] }, sign![1].length)
  }
  return out
}

// ------------------------------------------------------------------ cálculo
export function calculate(text: string, columns: Column[], valuesOf: (c: Column) => (number | string | null)[], rows: number, lang: Lang, /** Casos fora do cálculo: ganham valor, mas não entram na média nem no desvio-padrão. */ out: ReadonlySet<number> = new Set()): Result {
  const tokens = read(text, lang, columns.map((c) => c.name))
  if (!tokens.length) fail('Escreva a conta.', 'Write the calculation.')
  let [at, unread] = [0, 0]
  const lost = new Set<number>()
  const from = new Set<string>()
  const cache = new Map<string, Vector>()
  const peek = () => tokens[at]
  const next = (v: string) => { const x = peek(); if (x?.is === 'sign' && x.v === v) { at++; return true } return false }
  const all = <X>(f: (r: number) => X) => Array.from({ length: rows }, (_, r) => f(r))

  const column = (name: string): Vector => {
    from.add(name)
    const before = cache.get(name)
    if (before) return before
    const c = columns.find((x) => x.name === name)!
    const v = valuesOf(c)
    const dates = c.kind === 'text' ? readDates(v, lang) : null
    if (dates) unread += v.filter((x, r) => x !== null && dates[r] === null).length
    const made: Vector = dates ? { kind: 'date', v: dates, from: name } : { kind: c.kind, v, from: name, ...(answersOf(c) ? { answers: c.answers } : {}) }
    cache.set(name, made)
    return made
  }
  const says = (x: Vector) => (x.from ? x.from : x.kind === 'text' ? 'texto' : 'data')
  const need = (x: Vector): (number | null)[] => {
    if (x.kind === 'text') return fail(`${says(x)} tem texto, e esta conta pede número${x.from ? '. Troque as palavras por números em Arrumar os dados' : ''}.`, `${x.from ?? 'This'} has text, and this calculation needs a number${x.from ? '. Change the words to numbers in Tidy the data' : ''}.`)
    if (x.kind === 'date') return fail(`${x.from ?? 'O resultado'} é data. Use uma diferença, como ${lang === 'pt' ? 'DIAS(início; fim)' : 'DAYS(start; end)'}.`, `${x.from ?? 'The result'} is a date. Use a difference, such as DAYS(start; end).`)
    return x.v as (number | null)[]
  }
  /** Data de verdade, ou um texto entre aspas que é uma data. */
  const dated = (x: Vector): (number | null)[] => {
    if (x.kind === 'date') return x.v as (number | null)[]
    const read = x.kind === 'text' ? readDates(x.v, lang) : null
    return read ?? fail(`${x.from ?? 'Um dos valores'} não tem datas que eu consiga ler. São aceitas datas como 31/12/2026 e 2026-12-31.`, `${x.from ?? 'One of the values'} has no dates I can read. Dates such as 12/31/2026 and 2026-12-31 are accepted.`)
  }
  const numbers = (v: (number | null)[]): Vector => ({ kind: 'number', v })
  /** Sem resposta quando falta uma parte; perdido quando a conta não existe. */
  const each = (list: (number | null)[][], f: (...x: number[]) => number): Vector => numbers(all((r) => {
    const x = list.map((v) => v[r])
    if (x.some((v) => v === null)) return null
    const y = f(...(x as number[]))
    if (Number.isFinite(y)) return y
    lost.add(r)
    return null
  }))

  const compare = (a: Vector, b: Vector, sign: string): Vector => {
    const test = (d: number) => ({ '=': d === 0, '<>': d !== 0, '<': d < 0, '>': d > 0, '<=': d <= 0, '>=': d >= 0 })[sign]! ? 1 : 0
    if (a.kind === 'date' || b.kind === 'date') return each([dated(a), dated(b)], (x, y) => test(x - y))
    if (a.kind === 'text' || b.kind === 'text') {
      if (sign !== '=' && sign !== '<>') fail('Textos só podem ser comparados com = ou <>.', 'Texts can only be compared with = or <>.')
      // Uma coluna de códigos pode ser comparada com o nome da resposta.
      const word = (x: Vector) => (x.kind === 'number' && x.answers ? x.v.map((v) => (v === null ? null : (x.answers![String(v)] ?? String(v)))) : x.v.map((v) => (v === null ? null : String(v))))
      const [x, y] = [word(a), word(b)]
      if ((a.fixed && a.v[0] === null) || (b.fixed && b.v[0] === null)) fail('Para achar respostas em branco, use VAZIO(coluna).', 'To find blank answers, use BLANK(column).')
      const [coded, asked] = a.fixed ? [b, a] : [a, b]
      if (asked.fixed && !(coded.answers ? word(coded) : coded.v.map((v) => (v === null ? null : String(v)))).some((v) => v === String(asked.v[0]))) fail(`Ninguém tem a resposta “${asked.v[0]}”${coded.from ? ` em ${coded.from}` : ''}. Escreva igual ao que está nos dados.`, `Nobody has the answer “${asked.v[0]}”${coded.from ? ` in ${coded.from}` : ''}. Write it exactly as in the data.`)
      return numbers(all((r) => (x[r] === null || y[r] === null ? null : test(x[r] === y[r] ? 0 : 1))))
    }
    return each([need(a), need(b)], (x, y) => test(x - y))
  }

  const call = (f: Known, args: Vector[]): Vector => {
    const [a, b] = args
    const one = (g: (x: number) => number) => each([need(a)], g)
    const gap = (g: (x: number, y: number) => number) => each([dated(a), dated(b)], g)
    const row = (g: (v: number[], asked: number) => number | null): Vector => { const v = args.map(need); return numbers(all((r) => g(v.flatMap((x) => (x[r] === null ? [] : [x[r]!])), v.length))) }
    switch (f.id) {
      case 'ln': return one((x) => (x > 0 ? Math.log(x) : NaN))
      case 'log10': return one((x) => (x > 0 ? Math.log10(x) : NaN))
      case 'exp': return one(Math.exp)
      case 'sqrt': return one(Math.sqrt)
      case 'abs': return one(Math.abs)
      case 'int': return one(Math.trunc)
      case 'round': return each([need(a), b ? need(b) : all(() => 0)], (x, d) => { const k = 10 ** Math.min(12, Math.max(0, Math.round(d))); const y = Math.abs(x) * k; return (Math.sign(x) * Math.round(y + y * 1e-15)) / k })
      case 'mod': return each([need(a), need(b)], (x, y) => x - y * Math.floor(x / y))
      case 'mean': return row((v, n) => (v.length && v.length * 2 >= n ? mean(v) : null))
      case 'sum': return row((v, n) => (v.length === n ? v.reduce((s, x) => s + x, 0) : null))
      case 'min': return row((v) => (v.length ? Math.min(...v) : null))
      case 'max': return row((v) => (v.length ? Math.max(...v) : null))
      case 'z': {
        const v = need(a)
        const inside = v.filter((x, r): x is number => x !== null && !out.has(r))
        const m = mean(inside)
        const sd = Math.sqrt(inside.reduce((s, x) => s + (x - m) ** 2, 0) / (inside.length - 1))
        if (!(sd > 1e-12 * Math.abs(m)) || inside.every((x) => x === inside[0])) fail('Todos têm o mesmo valor: não há escore z.', 'Everyone has the same value: there is no z score.')
        return one((x) => (x - m) / sd)
      }
      case 'if': {
        const test = need(a)
        const [, yes, no] = args
        if (yes.kind !== no.kind) fail('As duas respostas do SE precisam ser do mesmo tipo: dois números ou dois textos.', 'The two answers of IF must be of the same type: two numbers or two texts.')
        return { kind: yes.kind, v: all((r) => (test[r] === null ? null : test[r] ? yes.v[r] : no.v[r])) }
      }
      case 'blank': return numbers(a.v.map((x) => (x === null ? 1 : 0)))
      case 'not': return one((x) => (x ? 0 : 1))
      case 'year': case 'month': case 'day': { const k = { year: 0, month: 1, day: 2 }[f.id]; return each([dated(a)], (x) => parts(x)[k]) }
      case 'days': return gap((x, y) => y - x)
      case 'weeks': return gap((x, y) => Math.trunc((y - x) / 7))
      case 'months': return gap(months)
      case 'terms': return gap((x, y) => Math.trunc(months(x, y) / 6))
      case 'years': return gap((x, y) => Math.trunc(months(x, y) / 12))
    }
  }

  const single = (): Vector => {
    const x = peek()
    if (!x) return fail('A conta terminou antes da hora: falta um valor no fim.', 'The calculation ended too early: a value is missing at the end.')
    at++
    if (x.is === 'number') return { kind: 'number', v: all(() => x.v), fixed: true }
    if (x.is === 'text') return { kind: 'text', v: all(() => x.v || null), fixed: true }
    if (x.is === 'column') return column(x.name)
    if (x.is === 'call') {
      next('(')
      const args: Vector[] = []
      if (!next(')')) {
        do args.push(either()); while (next(';'))
        if (!next(')')) fail(`Falta fechar o parêntese de ${x.f.names[0]}.`, `The parenthesis of ${x.f.names[1]} is not closed.`)
      }
      const [least, most] = x.f.args
      if (args.length < least || args.length > most) fail(`${x.f.names[0]} pede ${least === most ? least : `de ${least} a ${most}`} ${most === 1 ? 'parte' : 'partes'}, separadas por ponto e vírgula. Exemplo: ${x.f.sample[0]}.`, `${x.f.names[1]} takes ${least === most ? least : `${least} to ${most}`} ${most === 1 ? 'part' : 'parts'}, separated by a semicolon. Example: ${x.f.sample[1]}.`)
      return call(x.f, args)
    }
    if (x.v === '(') { const inside = either(); if (!next(')')) fail('Falta fechar um parêntese.', 'A parenthesis is not closed.'); return inside }
    return fail(`Falta um valor antes de “${x.v}”.`, `A value is missing before “${x.v}”.`)
  }
  // Como nas planilhas e no R: −2^2 é −4, e 2^3^2 é 2^9.
  const power = (): Vector => { const a = single(); return next('^') ? each([need(a), need(signed())], (x, y) => x ** y) : a }
  const signed = (): Vector => (next('-') ? each([need(signed())], (x) => -x) : next('+') ? signed() : power())
  const times = (): Vector => {
    let a = signed()
    for (;;) {
      if (next('*')) a = each([need(a), need(signed())], (x, y) => x * y)
      else if (next('/')) a = each([need(a), need(signed())], (x, y) => x / y)
      else return a
    }
  }
  const plus = (): Vector => {
    let a = times()
    for (;;) {
      const minus = next('-')
      if (!minus && !next('+')) return a
      const b = times()
      // Data menos data são dias; data mais dias é outra data.
      if (minus && a.kind === 'date' && b.kind !== 'number') a = each([dated(a), dated(b)], (x, y) => x - y)
      else if (a.kind === 'date' && b.kind === 'number') a = { ...each([a.v as (number | null)[], need(b)], (x, y) => (minus ? x - y : x + y)), kind: 'date' }
      else a = each([need(a), need(b)], (x, y) => (minus ? x - y : x + y))
    }
  }
  const test = (): Vector => {
    const a = plus()
    for (const sign of ['<=', '>=', '<>', '=', '<', '>']) if (next(sign)) return compare(a, plus(), sign)
    return a
  }
  const both = (): Vector => { let a = test(); while (next('&')) a = each([need(a), need(test())], (x, y) => (x && y ? 1 : 0)); return a }
  function either(): Vector { let a = both(); while (next('|')) a = each([need(a), need(both())], (x, y) => (x || y ? 1 : 0)); return a }

  const made = either()
  if (peek()) {
    const x = peek()
    fail(x.is === 'sign' ? (x.v === ')' ? 'Há um parêntese fechado a mais.' : `Não entendi “${x.v}” neste lugar.`) : 'Falta uma operação entre dois valores, como + ou *.', x.is === 'sign' ? (x.v === ')' ? 'There is one closing parenthesis too many.' : `I did not understand “${x.v}” here.`) : 'An operation is missing between two values, such as + or *.')
  }
  if (!from.size) fail('A conta precisa usar ao menos uma coluna.', 'The calculation must use at least one column.')
  const values = made.kind === 'date' ? made.v.map((v) => { const y = v as number | null; return y === null || y < -719162 || y > 2932896 ? null : iso(y) }) : made.v
  if (values.every((v) => v === null)) fail('A conta não deu resultado para ninguém. Confira as colunas.', 'The calculation gave no result for anyone. Check the columns.')
  return { values, lost: lost.size, unread, from: [...from] }
}
