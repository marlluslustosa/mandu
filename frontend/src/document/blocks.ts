/**
 * O documento como lista de blocos. O PDF e o ODT são dois desenhos desta mesma
 * lista, por isso têm sempre o mesmo conteúdo.
 */
export interface Inline {
  text: string
  italic?: boolean
  bold?: boolean
  /** Endereço aberto ao clicar. */
  link?: string
}
export type Rich = Inline[]

export type Block =
  | { kind: 'heading'; level: 1 | 2; number?: string; text: string; id: string; newPage?: boolean }
  | { kind: 'p'; text: Rich }
  /** Alíneas: a) b) c). */
  | { kind: 'items'; items: Rich[] }
  | Grid
  | Figure
  | { kind: 'code'; text: string }
  /** Referência: alinhada à esquerda, espaço simples. */
  | { kind: 'ref'; text: Rich }

export interface Figure {
  kind: 'figure'
  id: string
  label: string
  caption: string
  svg: string
  width: number
  height: number
  source: string
}

export interface Grid {
  kind: 'grid'
  id: string
  /** "Tabela 3" ou "Quadro 2". Quadro tem as laterais fechadas. */
  label: string
  closed: boolean
  caption: string
  head: string[]
  rows: string[][]
  /** Colunas alinhadas à esquerda; as demais, à direita. */
  left: boolean[]
  /** Células em negrito, como "linha,coluna". */
  strong?: Set<string>
  note?: string
  source: string
}

export interface Doc {
  lang: 'pt' | 'en'
  institution: string
  program: string
  author: string
  title: string
  subtitle: string
  city: string
  year: string
  /** Natureza do documento, na folha de rosto. */
  nature: string
  abstract: Rich
  keywords: string[]
  acronyms: [string, string][]
  body: Block[]
}

type Value = string | number | Rich
/** Texto e marcas, alternados. Sem a expressão que olha para trás: o Safari anterior ao 16.4 não a entende. */
const marks = (s: string) => {
  const out = ['']
  s.split(/(\*\*|_)/).forEach((x, k, all) => {
    const inWord = x === '_' && /[\p{L}\p{N}]$/u.test(all[k - 1]) && /^[\p{L}\p{N}]/u.test(all[k + 1])
    if (k % 2 && !inWord) out.push(x, '')
    else out[out.length - 1] += x
  })
  return out
}
/** `_itálico_` e `**negrito**` valem só no texto fixo: um indicador chamado `comp_1` entra como está. Dentro de uma palavra, como em um DOI, o sublinhado é só um sublinhado. */
export function rich(fixed: TemplateStringsArray | string[], ...values: Value[]): Rich {
  const out: Rich = []
  let [italic, bold] = [false, false]
  const add = (text: string) => {
    if (text) out.push({ text, ...(italic ? { italic } : {}), ...(bold ? { bold } : {}) })
  }
  fixed.forEach((s, i) => {
    for (const part of marks(s)) {
      if (part === '_') italic = !italic
      else if (part === '**') bold = !bold
      else add(part)
    }
    const v = values[i]
    if (Array.isArray(v)) out.push(...v)
    else if (v !== undefined) add(String(v))
  })
  return out
}
/** Texto pronto, sem nenhuma marcação. */
export const plain = (text: string): Rich => [{ text }]
/** Texto fixo, com marcação e sem valores do usuário. */
export const marked = (text: string): Rich => rich([text])
export const join = (parts: Rich[], sep = ' '): Rich => parts.filter((p) => p.length).flatMap((p, i) => (i ? [{ text: sep }, ...p] : p))
export const flat = (r: Rich): string => r.map((x) => x.text).join('')

/** "a, b e c". */
export function listing(items: string[], and: string): string {
  return items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`
}

/** Alínea: a, b, …, z, aa, ab. */
export const letter = (i: number): string => (i < 26 ? '' : letter(Math.floor(i / 26) - 1)) + String.fromCharCode(97 + (i % 26))

/** Larguras da Times por letra, em milésimos do corpo. */
const TIMES = new Map<string, number>()
for (const [w, chars] of [
  [250, ' .,'], [278, 'ijlt/:;'], [333, 'frI()-“”'], [389, 'sJ'], [444, 'acez'], [500, 'bdghknopquvxy0123456789–_'], [556, 'FPS'], [564, '+−<>=~×'], [611, 'ELTZ'], [667, 'BCR'],
  [722, 'wADGHKNOQUVXY'], [778, 'm'], [833, '%'], [889, 'M'], [944, 'W'], [1000, '→'],
] as const) for (const c of chars) TIMES.set(c, w)
/** Largura de um texto em pontos, com corpo 1. */
const measure = (s: string) => [...s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((w, c) => w + (TIMES.get(c) ?? 540), 0) / 1000
/** O espaço que não quebra faz parte da palavra; depois do hífen, a linha pode mudar. */
const longest = (s: string) => Math.max(0, ...s.replace(/(\p{L}-)(?=\p{L}{4})/gu, '$1\n').split(/[ \n]+/).map(measure))
const BOLD = 1.08

/**
 * Corpo e larguras das colunas, em pontos, para uma tabela caber na página. A
 * maior palavra de cada coluna cabe sem quebrar; a sobra vai para quem tem mais texto.
 */
export function fit(g: Pick<Grid, 'head' | 'rows' | 'strong'>, page: number, pad: (size: number) => number): { size: number; widths: number[] } {
  const cells = (i: number, size: (s: string) => number) =>
    Math.max(size(g.head[i]) * BOLD, ...g.rows.map((r, k) => size(r[i] ?? '') * (g.strong?.has(`${k},${i}`) ? BOLD : 1)))
  const need = (size: number) => g.head.map((_, i) => Math.min(page * 0.4, cells(i, longest) * size + 2 * pad(size) + 1.5))
  const sum = (v: number[]) => v.reduce((a, b) => a + b, 0)
  // O cabeçalho pode ocupar mais de uma linha; quem pede largura é o texto das linhas.
  const body = g.head.map((_, i) => Math.max(0, ...g.rows.map((r, k) => measure(r[i] ?? '') * (g.strong?.has(`${k},${i}`) ? BOLD : 1))))
  const share = (size: number) => {
    const least = need(size)
    const want = g.head.map((h, i) => Math.max(least[i], Math.min(page * 0.55, Math.max((measure(h) * BOLD) / 2, body[i]) * size + 2 * pad(size) + 1.5)))
    const [low, high] = [sum(least), sum(want)]
    // Cabe tudo em uma linha: a folga se divide por igual. Não cabe: cada coluna cede na mesma proporção.
    return high <= page
      ? want.map((w) => w + (page - high) / want.length)
      : least.map((w, i) => (low >= page ? (w * page) / low : w + ((want[i] - w) * (page - low)) / (high - low)))
  }
  const fits = [10, 9, 8, 7].filter((k) => sum(need(k)) <= page)
  // Coluna de texto espremida entre números: antes de passar de três linhas, a letra diminui.
  const lines = (size: number, w: number[]) => Math.max(...w.map((x, i) => (body[i] * size) / (x - 2 * pad(size))))
  const size = fits.find((k) => k >= 8 && lines(k, share(k)) <= 2.6) ?? (fits.includes(8) ? (lines(8, share(8)) < 0.8 * lines(fits[0], share(fits[0])) ? 8 : fits[0]) : fits[0] ?? 7)
  const widths = share(size)
  return { size, widths }
}
