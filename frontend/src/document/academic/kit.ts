import type { T } from '../../i18n.ts'
import { formatNumber, type Lang } from '../../i18n.ts'
import { formal } from './labels.ts'
import { sectionFigures } from '../../report/figure.tsx'
import { inSentence, type RefKey, type Via } from '../../report/references.ts'
import type { Cell, Section, Table } from '../../report/types.ts'
import { listing, marked, plain, type Block, type Rich } from '../blocks.ts'
import { cited, concepts, type ConceptId } from '../concepts.ts'
import { coef } from '../../stats/text.ts'
import type { writer } from '../build.ts'

// Marcas que nenhum nome de coluna usa: viram chamadas e números de tabela no fim.
const [OPEN, SHUT] = ['\u0001', '\u0002']
/** Valor de uma célula: número, texto, valor-p ou uma célula pronta. */
export type Value = number | string | null | { p: number | null } | Cell
export type Line = [head: string, ...cells: Value[]]

/**
 * O que os escritores do relatório usam para compor o texto. As chamadas de
 * fontes e de tabelas entram como marcas e são resolvidas no fim, quando a
 * numeração já é conhecida.
 */
export function makeKit(w: ReturnType<typeof writer>, lang: Lang, t: T) {
  const { n, and, used } = w
  const body: Block[] = []
  const labels = new Map<string, string>()
  const placed: [key: string, block: Block][] = []
  const pending: { block: { text: Rich }; raw: string }[] = []
  const f = (v: number | null | undefined, d?: number) => (v === undefined || v === null || Number.isNaN(v) ? '–' : v === Infinity ? '∞' : formatNumber(v, lang, d ?? coef(v).digits ?? 3))

  const ref = (key: RefKey, page?: string, via?: Via) => `${OPEN}ref|${key}|${page ?? ''}|${via ? `${via.names.join('+')}+${via.year}` : ''}${SHUT}`
  const inline = (key: RefKey, page?: string) => `${OPEN}inline|${key}|${page ?? ''}${SHUT}`
  /** "Tabela 3 e Quadro 1"; começando por "@", "na Tabela 3 e no Quadro 1". */
  const see = (...keys: string[]) => `${OPEN}see|${keys.join('|')}${SHUT}`
  /** "Os resultados constam na Tabela 3 e no Quadro 1." */
  const where = (lead: string, ...keys: string[]) => `${lead} ${see('@', ...keys)}.`
  const paragraph = (raw: string) => {
    const block = { kind: 'p' as const, text: [] as Rich }
    pending.push({ block, raw })
    body.push(block)
    return block
  }
  /** Um parágrafo. Sem nenhuma parte, não escreve nada. */
  const say = (...parts: (string | false | null | undefined)[]) => {
    const raw = parts.filter(Boolean).join(' ')
    return raw ? paragraph(raw) : null
  }
  const told = new Set<ConceptId>()
  const quoteFrom = (text: string) => cited(text, inline, ref)
  /** Explica cada conceito uma só vez no documento inteiro. */
  const explain = (...ids: ConceptId[]): string => ids.filter((id) => !told.has(id) && told.add(id)).map((id) => quoteFrom(t(...concepts[id]))).join(' ')

  let [chapter, part] = [0, 0]
  const h1 = (id: string, text: string) => { part = 0; body.push({ kind: 'heading', level: 1, number: String(++chapter), text, id: chapter === 1 ? 'introducao' : id }) }
  const h2 = (id: string, text: string) => body.push({ kind: 'heading', level: 2, number: `${chapter}.${++part}`, text, id })

  /** Todos os itens, sempre. Com vírgula dentro de um nome, separa por ponto e vírgula. */
  const list = (v: string[]) => (v.some((x) => x.replace(/\([^)]*\)|\[[^\]]*\]/g, '').includes(',')) && v.length > 1 ? `${v.slice(0, -1).join('; ')}; ${and} ${v.at(-1)}` : listing(v, and))
  const s = (k: number, one: string, many: string) => (k === 1 ? one : many)
  const count = (k: number, one: string, many: string) => `${n(k)} ${s(k, one, many)}`
  const pct = (share: number | null | undefined, d = 1) => (share === null || share === undefined ? '–' : `${f(100 * share, d)}%`)
  /** Um valor que o arredondamento faria parecer igual ao corte ganha mais casas. */
  const near = (v: number | null | undefined, cut: number, d = 3): string => {
    if (v === null || v === undefined) return '–'
    let k = d
    while (k < 6 && v !== cut && f(v, k) === f(cut, k)) k++
    return f(v, k)
  }
  /** "0,81 a 0,92", ou só o valor quando não há intervalo. */
  const span = (v: (number | null | undefined)[], d = 3): string => {
    const k = v.filter((x): x is number => typeof x === 'number').sort((x, y) => x - y)
    return !k.length ? '–' : f(k[0], d) === f(k.at(-1)!, d) ? f(k[0], d) : t(`${f(k[0], d)} a ${f(k.at(-1)!, d)}`, `${f(k[0], d)} to ${f(k.at(-1)!, d)}`)
  }
  /** "variaram de 0,81 a 0,92" ou "foi de 0,81"; no singular, "variou" e "foi". */
  const ranged = (v: (number | null | undefined)[], d = 3, single = false): string => {
    const text = span(v, d)
    const many = v.length > 1 && !single
    return / (a|to) /.test(text) ? t(`${many ? 'variaram' : 'variou'} de ${text}`, `ranged from ${text}`) : t(`${many ? 'foram iguais a' : 'foi de'} ${text}`, `${many ? 'were equal to' : 'was'} ${text}`)
  }
  /** Um valor-p que arredondaria para 0,050 ganha mais casas, para não contradizer a decisão. */
  const pv = (v: number | null | undefined) => (v === null || v === undefined || Number.isNaN(v) ? t('p não calculado', 'p not calculated') : v < 0.001 ? t('p < 0,001', 'p < .001') : t(`p = ${near(v, 0.05)}`, `p = ${near(v, 0.05).replace(/^0/, '')}`))
  const deg = (v: number) => (Math.abs(v - Math.round(v)) < 1e-6 ? n(Math.round(v)) : f(v, 1))
  const semi = t('; ', ', ')
  const stat = {
    t: (v: number, df: number, p: number | null) => `t(${deg(df)}) = ${f(v, 2)}; ${pv(p)}`,
    F: (v: number, a: number, b: number, p: number | null) => `F(${deg(a)}${semi}${deg(b)}) = ${f(v, 2)}; ${pv(p)}`,
    chi: (v: number, df: number, p: number | null) => `χ²(${deg(df)}) = ${f(v, 2)}; ${pv(p)}`,
    z: (v: number, p: number | null) => `z = ${f(v, 2)}; ${pv(p)}`,
  }
  const ci = (low: number, high: number, d?: number, level = 95) => t(`IC ${level}% [${f(low, d)}; ${f(high, d)}]`, `${level}% CI [${f(low, d)}, ${f(high, d)}]`)
  const upper = (v: string) => v.charAt(0).toUpperCase() + v.slice(1)

  const show = (key: string, tb: Table, title: string) => {
    const g = w.reportTable(tb, title)
    labels.set(key, g[0].label)
    placed.push([key, g[0]])
    body.push(...g)
  }
  const cell = (v: Value): Cell => (typeof v === 'number' ? coef(v) : v === null || typeof v !== 'object' ? { v } : 'v' in v ? v : { v: v.p, p: true })
  /** Tabela montada pelo próprio escritor. Colunas com `false` ficam de fora. */
  const tab = (key: string, title: string, corner: string, columns: string[], rows: Line[], note?: string) =>
    show(key, { corner, columns, rows: rows.map(([head, ...c]) => ({ head, cells: c.map(cell) })), note }, title)
  const draw = (key: string, title: string, fig: { svg: string; width: number; height: number }) => {
    const g = w.figure(title, { ...fig, svg: fig.svg.replace(/(<text[^>]*>)([^<]+)/g, (_, tag: string, text: string) => tag + formal(text, lang)) })
    if (g.kind === 'figure') { labels.set(key, g.label); placed.push([key, g]) }
    body.push(g)
  }
  /** As figuras de uma seção da tela, com a legenda dada; sem legenda, a da própria figura. `words` troca os rótulos da tela pelos termos técnicos. */
  const figs = (x: Section | Pick<Section, 'plots' | 'graphs' | 'trees' | 'bars' | 'scatters' | 'shapes' | 'charts' | 'stacks'>, key: string, title?: (i: number, own: string) => string | null, words: Record<string, string> = {}) => {
    const reword = (v: unknown): unknown => (typeof v === 'string' ? (Object.hasOwn(words, v) ? words[v] : formal(v, lang)) : Array.isArray(v) ? v.map(reword) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, z]) => [a, reword(z)])) : v)
    const { plots, graphs, trees, bars, scatters, shapes, charts, stacks } = x
    const signs: [string, string] = [t('associação positiva', 'positive association'), t('associação negativa', 'negative association')]
    const own = reword({ plots, graphs: graphs?.map((g) => ({ ...g, signs })), trees, bars, scatters, shapes, charts, stacks }) as Section
    sectionFigures(own, lang).forEach((g, i) => { const name = title ? title(i, g.title) : g.title; if (name) draw(`${key}!${i}`, name, g) })
  }

  const resolve = (raw: string): Rich => raw.split(OPEN).flatMap((piece, i): Rich => {
    if (!i) return plain(piece)
    const [mark, rest] = piece.split(SHUT)
    const [kind, ...args] = mark.split('|')
    if (kind === 'inline') { used.add(args[0] as RefKey); return [...marked(inSentence(args[0] as RefKey, lang, args[1] || undefined)), ...plain(rest)] }
    if (kind === 'ref') {
      const via = args[2] ? { names: args[2].split('+').slice(0, -1), year: Number(args[2].split('+').at(-1)) } : undefined
      return [...w.cite([args[0] as RefKey, args[1] || undefined, via]), ...plain(rest)]
    }
    const inside = args[0] === '@'
    const found = args.flatMap((k) => labels.get(k) ?? [])
    return plain(`${found.length ? (inside ? w.where(found) : w.naming(found)) : t('no texto', 'in the text')}${rest}`)
  }).filter((x) => x.text)
  /** Nenhuma tabela ou figura fica sem chamada: a que o texto não citou é citada no parágrafo que a antecede. */
  const finish = () => {
    const cited = new Set(pending.flatMap(({ raw }) => raw.split(OPEN).slice(1).flatMap((x) => { const [kind, ...args] = x.split(SHUT)[0].split('|'); return kind === 'see' ? args : [] })))
    const loose = new Map<(typeof pending)[number], string[]>()
    for (const [key, block] of placed) {
      if (cited.has(key)) continue
      const before = body.slice(0, body.indexOf(block)).findLast((x) => x.kind === 'heading' || x.kind === 'p')
      const p = pending.find((x) => x.block === before)
      if (p) loose.set(p, [...(loose.get(p) ?? []), key])
    }
    for (const [p, keys] of loose) {
      const [figures, tables] = [keys.filter((x) => x.includes('!')), keys.filter((x) => !x.includes('!'))]
      if (tables.length) p.raw += ` ${where(t('Os valores completos constam', 'The complete values are'), ...tables)}`
      if (figures.length) p.raw += ` ${where(t('Os resultados estão representados graficamente', 'The results are represented graphically'), ...figures)}`
    }
    for (const { block, raw } of pending) block.text = resolve(raw)
  }

  return { w, lang, t, n, f, and, body, ref, inline, see, where, say, explain, told, quoteFrom, h1, h2, list, s, count, pct, near, span, ranged, pv, deg, stat, ci, upper, show, tab, draw, figs, finish }
}
export type Kit = ReturnType<typeof makeKit>
