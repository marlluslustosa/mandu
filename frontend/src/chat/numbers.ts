import type { Lang } from '../i18n.ts'
import { cellText } from '../report/render.ts'
import type { Dataset } from '../model/types.ts'
import type { Cell, Missing, Section, Status, Table } from '../report/types.ts'

/**
 * O que o chat sabe do projeto aberto. Os números vêm prontos do relatório:
 * nenhum valor, sinal ou limite é recalculado aqui.
 */
export interface Facts {
  open: boolean
  data: boolean
  constructs: number
  /** O modelo já foi calculado, e o resultado vale para o desenho atual. */
  calculated: boolean
  /** O que impede o cálculo, como na tela. */
  issues: string[]
  sections: Section[]
  missing: Missing[]
  /** Análises só com os dados já feitas, da mais antiga para a mais nova. */
  runs: { analysis: string; section: string }[]
  /** Os dados abertos, para não perguntar o que as colunas já dizem. */
  dataset?: Dataset | null
}
export interface Line { head: string; values: string[]; status?: Status; /** A posição do valor que recebeu o sinal. */ at?: number }
export interface Mine { section: string; title: string; columns: string[]; lines: Line[]; /** Linhas que ficaram de fora. */ more: number; judged: { ok: number; warn: Line[]; bad: Line[] } | null; /** Do bootstrapping: o que o relatório chamou de não significativo. */ weak: { total: number; lines: Line[] } | null; top: Line | null; named: boolean }

/** De que tabela e colunas sai cada assunto; sem entrada, vale a primeira tabela da parte. */
interface Where { section: string; table?: number; cols?: number[]; matrix?: true; rows?: (head: string, cells: Cell[]) => boolean }
const boot = (cols: number[]): Where[] => [{ section: 'boot-paths', cols }]
const places: Record<string, Where[]> = {
  ave: [{ section: 'reliability', cols: [3] }], convergente: [{ section: 'reliability', cols: [3] }],
  alfa: [{ section: 'reliability', cols: [0] }], rhoa: [{ section: 'reliability', cols: [1] }], rhoc: [{ section: 'reliability', cols: [2] }],
  reflexivo: [{ section: 'reliability', cols: [0, 2, 3] }],
  carga: [{ section: 'loadings', cols: [2, 0] }],
  peso: [{ section: 'weights', cols: [2, 0] }],
  formativo: [{ section: 'weights', cols: [2, 0], rows: (_, c) => /^Format/.test(String(c[1]?.v)) }],
  htmt: [{ section: 'discriminant', matrix: true }], discriminante: [{ section: 'discriminant', matrix: true }],
  fornell: [{ section: 'discriminant', table: 1, matrix: true }],
  vif: [{ section: 'vif', cols: [0] }],
  caminho: [...boot([0, 4, 7]), { section: 'paths', matrix: true }], hipotese: boot([0, 4, 7]), valorp: boot([4, 7, 0]), valort: boot([3, 4]), ic: boot([5, 6, 0]), bootstrap: boot([0, 4, 7]),
  r2: [{ section: 'r2', cols: [0, 2] }], r2aj: [{ section: 'r2', cols: [1] }], f2: [{ section: 'f2', cols: [0, 1] }],
  q2: [{ section: 'r2', table: 1, cols: [0] }], q2predict: [{ section: 'predict-items', cols: [2] }], plspredict: [{ section: 'predict-items', cols: [1, 0] }], cvpat: [{ section: 'predict-items', table: 1, cols: [6] }],
  srmr: [{ section: 'fit', cols: [0, 1] }], nfi: [{ section: 'fit', table: 1, cols: [0, 1], rows: (h) => /NFI/.test(h) }],
  indireto: [{ section: 'boot-indirect', cols: [0, 4, 7] }, { section: 'indirect', cols: [0] }],
  total: [{ section: 'boot-totals', cols: [0, 4, 7] }, { section: 'totals', matrix: true }],
  mediacao: [{ section: 'mediation', cols: [5, 0, 1] }], moderacao: [{ section: 'moderation', cols: [0, 5, 3] }],
  vies: [{ section: 'bias', cols: [0] }], ipma: [{ section: 'ipma', cols: [2, 0, 1] }], amostra: [{ section: 'sample', cols: [0, 1] }],
  relatorio: [{ section: 'summary', table: 1, cols: [3] }], pls: [{ section: 'summary', table: 1, cols: [3] }], sem: [{ section: 'summary', table: 1, cols: [3] }],
}
const superlative: Record<Lang, RegExp> = {
  pt: /\b(maior(es)?|mais (forte|alt[oa]|pesa|influencia|importante|afeta)|melhor|pesa mais|influencia mais|menor(es)?|mais (frac[oa]|baix[oa])|pior)\b/,
  en: /\b(highest|largest|biggest|strongest|best|most|lowest|smallest|weakest|worst)\b/,
}
const lowest = /\b(menor(es)?|mais (frac[oa]|baix[oa])|pior|lowest|smallest|weakest|worst)\b/

/** As partes do relatório em que o assunto aparece, da mais completa para a mais simples. */
export function placesOf(topic: string, card: { section?: string; run?: string }, facts: Facts): Where[] {
  if (places[topic]) return places[topic]
  if (card.section) return [{ section: card.section }]
  const id = card.run?.startsWith('data:') ? card.run.slice(5) : ''
  return facts.runs.filter((r) => r.analysis === id).reverse().map((r) => ({ section: r.section }))
}

/** O que um texto cita de uma tabela: os nomes entre aspas e os números com casas decimais. */
function citedIn(said: string, lang: Lang) {
  const names = [...said.matchAll(/“([^”]+)”/g)].map((x) => x[1])
  const read = (text: string) => Number((lang === 'pt' ? text.replaceAll('.', '').replace(',', '.') : text.replaceAll(',', '')).replace(/[^\d.]/g, ''))
  const values = (said.match(/\d+[.,]\d+/g) ?? []).map((v) => ({ v: read(v), places: v.split(/[.,]/)[1].length }))
  // O texto pode citar com menos casas do que a tabela.
  const cell = (c?: Cell) => { const text = c ? cellText(c, lang) : ''; return /^[<−\s]*\d/.test(text) && values.some(({ v, places }) => read(text).toFixed(places) === v.toFixed(places)) }
  return { name: (x: string) => names.includes(x), cell }
}
type Cited = ReturnType<typeof citedIn>

/** Tira do relatório as linhas do assunto; `null` se ele não está lá. Com `said`, as colunas e as linhas que o texto cita vêm antes. */
export function mine(facts: Facts, wheres: Where[], names: string[], question: string, lang: Lang, at?: number, said?: string): Mine | null {
  const cited = said ? citedIn(said, lang) : null
  for (const w of wheres) {
    const s = facts.sections.find((x) => x.id === w.section)
    const table = s?.tables[at ?? w.table ?? 0]
    if (!s || !table) continue
    const all = lift(table, w, cited)
    if (!all.rows.length) continue
    const has = (head: string, name: string) => head.toLowerCase().split(/ → | – | \(|\)|: /).some((p) => p.trim() === name.toLowerCase())
    const wanted = names.length ? all.rows.filter((r) => names.every((n) => has(r.head, n) || r.cells.some((c) => String(c.v).toLowerCase() === n.toLowerCase()))) : []
    const rows = wanted.length ? wanted : all.rows
    const line = (r: Lifted): Line => ({ head: r.head, values: r.cells.map((c) => cellText(c, lang)), ...(r.status ? { status: r.status, at: Math.max(0, r.cells.findIndex((c) => c.status === r.status)) } : {}) })
    const marked = rows.filter((r) => r.status)
    const order = { bad: 0, warn: 1, ok: 2 }
    const told = (r: Lifted) => (cited && (cited.name(r.head) || r.cells.some(cited.cell)) ? 0 : 1)
    const sorted = [...rows].sort((a, b) => told(a) - told(b) || (a.status ? order[a.status] : 3) - (b.status ? order[b.status] : 3))
    let top: Line | null = null
    if (superlative[lang].test(question) && rows.length > 1) {
      // O tamanho de um caminho não depende do sinal.
      const size = (r: Lifted) => { const c = r.cells.find((x) => typeof x.v === 'number'); return c ? Math.abs(c.v as number) : NaN }
      const known = rows.filter((r) => Number.isFinite(size(r))).sort((a, b) => size(b) - size(a))
      if (known.length) top = line(lowest.test(question) ? known.at(-1)! : known[0])
    }
    const last = table.columns.length - 1
    const tested = /^boot-(paths|indirect|totals)/.test(s.id) && all.rows.every((r) => r.cells.length)
    const weak = (r: Lifted) => /^(não|not)\b/i.test(String(table.rows.find((x) => x.head === r.head)?.cells[last]?.v))
    const limit = names.length && wanted.length ? 12 : 6
    return {
      section: s.id, title: s.title, columns: all.columns, lines: sorted.slice(0, limit).map(line), more: Math.max(0, rows.length - limit), named: wanted.length > 0, top, weak: tested ? { total: rows.length, lines: rows.filter(weak).map(line) } : null,
      judged: marked.length ? { ok: marked.filter((r) => r.status === 'ok').length, warn: marked.filter((r) => r.status === 'warn').map(line), bad: marked.filter((r) => r.status === 'bad').map(line) } : null,
    }
  }
  return null
}
interface Lifted { head: string; cells: Cell[]; status?: Status }
function lift(table: Table, w: Where, cited: Cited | null): { columns: string[]; rows: Lifted[] } {
  const worst = (cells: Cell[]) => (['bad', 'warn', 'ok'] as const).find((s) => cells.some((c) => c.status === s))
  if (w.matrix) {
    // Uma linha por par: "QUAL → COMP". No HTMT a ordem não importa.
    const link = table.corner.includes('\\') ? ' → ' : ' – '
    const rows = table.rows.flatMap((r) => r.cells.flatMap((c, k) => (typeof c.v === 'number' && r.head !== table.columns[k] ? [{ head: `${r.head}${link}${table.columns[k]}`, cells: [c], ...(c.status ? { status: c.status } : {}) }] : [])))
    return { columns: [table.title ?? ''], rows }
  }
  const every = table.columns.map((_, k) => k)
  const told = cited ? every.filter((k) => cited.name(table.columns[k]) || table.rows.some((r) => cited.cell(r.cells[k]))) : []
  const cols = w.cols?.filter((k) => k < every.length) ?? [...new Set([...told, ...every])].slice(0, 3).sort((a, b) => a - b)
  const rows = table.rows.filter((r) => !w.rows || w.rows(r.head, r.cells)).map((r) => {
    const cells = cols.map((k) => r.cells[k])
    const status = worst(cells.filter(Boolean))
    return { head: r.head, cells, ...(status ? { status } : {}) }
  }).filter((r) => r.cells.some((c) => c && c.v !== null && c.v !== ''))
  return { columns: cols.map((k) => table.columns[k]), rows }
}
