import { marked, type Token, type Tokens } from 'marked'
import type { Lang, T } from '../i18n.ts'
import { drawingOf, pack, p, run } from '../report/word.ts'

/**
 * Documento que mistura texto, código e resultado, na escrita do R Markdown e do Quarto.
 * O navegador não tem o pandoc: a leitura e a montagem são feitas aqui.
 */
export interface Options { echo: boolean; eval: boolean; include: boolean; warning: boolean; message: boolean; results: string; error: boolean; cap: string }
export interface Chunk { kind: 'chunk'; name: string; code: string; /** Linha do documento em que o código começa. */ line: number; /** Só o que o bloco escolheu. */ own: Partial<Options>; /** Escolhas que valem daqui em diante. */ all: Partial<Options>; r: boolean }
export interface Prose { kind: 'text'; text: string }
export interface Note { title: string; author: string; date: string; subtitle: string; blocks: (Chunk | Prose)[] }

const FENCE = /^\s*(`{3,}|~{3,})\s*\{\s*([A-Za-z]+)([^}]*)\}\s*$/
const DEFAULTS: Options = { echo: true, eval: true, include: true, warning: true, message: true, results: 'markup', error: false, cap: '' }
/** Separa `a, b = c("x, y"), d` nas vírgulas de fora. */
function cut(s: string): string[] {
  const out = ['']
  let [deep, quote] = [0, '']
  for (const c of s) {
    if (quote) { if (c === quote) quote = '' } else if (c === '"' || c === "'") quote = c
    else if ('([{'.includes(c)) deep++
    else if (')]}'.includes(c)) deep--
    if (c === ',' && !deep && !quote) out.push('')
    else out[out.length - 1] += c
  }
  return out.map((x) => x.trim()).filter(Boolean)
}
const bare = (v: string) => v.trim().replace(/^(["'])([\s\S]*)\1$/, '$2')
function choose(pairs: [string, string][]): Partial<Options> {
  const out: Partial<Options> = {}
  for (const [k, raw] of pairs) {
    const v = bare(raw)
    const no = /^(f|false|no)$/i.test(v)
    if (k === 'echo' || k === 'eval' || k === 'include' || k === 'warning' || k === 'message' || k === 'error') out[k] = !no
    else if (k === 'results' || k === 'output') out.results = no ? 'hide' : v
    else if (k === 'fig.cap' || k === 'fig-cap') out.cap = v
  }
  return out
}
const pairs = (s: string): [string, string][] => cut(s).flatMap((x) => { const m = x.match(/^([\w.-]+)\s*=\s*([\s\S]+)$/); return m ? [[m[1], m[2]] as [string, string]] : [] })
/** `knitr::opts_chunk$set(echo = FALSE)` é obedecido aqui: não é preciso baixar o knitr por isso. */
function settings(code: string): { code: string; all: Partial<Options> } {
  let all: Partial<Options> = {}
  const kept = code.replace(/^[ \t]*(?:knitr::)?opts_chunk\$set\(((?:[^()]|\([^()]*\))*)\)[ \t]*$/gm, (_, inside: string) => { all = { ...all, ...choose(pairs(inside)) }; return '' })
  return { code: kept, all }
}
export function readNote(source: string): Note {
  const lines = source.replaceAll('\r\n', '\n').split('\n')
  const note: Note = { title: '', author: '', date: '', subtitle: '', blocks: [] }
  let i = 0
  let all: Partial<Options> = {}
  if (/^---\s*$/.test(lines[0] ?? '')) {
    const end = lines.findIndex((l, k) => k > 0 && /^(---|\.\.\.)\s*$/.test(l))
    if (end > 0) {
      const head = lines.slice(1, end)
      for (const l of head) {
        const m = l.match(/^(title|author|date|subtitle)\s*:\s*(.+)$/)
        if (m) note[m[1] as 'title'] = bare(m[2])
      }
      // No Quarto, as escolhas gerais ficam no cabeçalho, em `execute:`.
      const at = head.findIndex((l) => /^execute\s*:/.test(l))
      if (at >= 0) for (const l of head.slice(at + 1)) { const m = l.match(/^\s+([\w-]+)\s*:\s*(.+)$/); if (!m) break; all = { ...all, ...choose([[m[1], m[2]]]) } }
      i = end + 1
    }
  }
  let text: string[] = []
  const flush = () => { if (text.join('').trim()) note.blocks.push({ kind: 'text', text: text.join('\n') }); text = [] }
  let first = all
  while (i < lines.length) {
    const open = lines[i].match(FENCE)
    if (!open) {
      // Um bloco comum, sem chaves, é só texto: o que está dentro não é lido como código.
      const plain = lines[i].match(/^\s*(`{3,}|~{3,})/)
      text.push(lines[i++])
      if (plain) while (i < lines.length) { const l = lines[i++]; text.push(l); if (l.trim().startsWith(plain[1]) && !l.trim().slice(plain[1].length).trim()) break }
      continue
    }
    flush()
    const start = ++i
    const code: string[] = []
    while (i < lines.length && !(lines[i].trim().startsWith(open[1]) && !lines[i].trim().replace(/^[`~]+/, ''))) code.push(lines[i++])
    i++
    const head = cut(open[3].trim().replace(/^,/, ''))
    const name = head.length && !head[0].includes('=') ? head[0].split(/\s+/)[0] : ''
    const own = choose(pairs(open[3].replace(/^\s*[\w.-]+\s*(?=,)/, '')))
    const said: [string, string][] = []
    const kept = code.map((l) => { const m = l.match(/^\s*#\|\s*([\w.-]+)\s*:\s*(.+)$/); if (m) { said.push([m[1], m[2]]); return null } return l })
    let skipped = 0
    while (skipped < kept.length && kept[skipped] === null) skipped++
    const set = settings(kept.slice(skipped).map((l) => l ?? '').join('\n'))
    note.blocks.push({ kind: 'chunk', r: open[2].toLowerCase() === 'r', name: name || (said.find(([k]) => k === 'label')?.[1] ?? ''), code: set.code, line: start + 1 + skipped, own: { ...own, ...choose(said) }, all: { ...first, ...set.all } })
    first = {}
  }
  flush()
  return note
}
/** As escolhas em vigor em cada bloco, com as gerais que vieram antes. */
export function optionsOf(note: Note): Map<Chunk, Options> {
  const out = new Map<Chunk, Options>()
  let all = DEFAULTS
  for (const b of note.blocks) if (b.kind === 'chunk') { all = { ...all, ...b.all }; out.set(b, { ...all, ...b.own }) }
  return out
}
/** Só o código, cada letra no mesmo lugar: o texto vira espaço. */
export function codeOnly(source: string): string {
  let end: string | null = null
  return source.split('\n').map((l) => {
    const blank = ' '.repeat(l.length)
    if (end) { if (l.trim().startsWith(end) && !l.trim().replace(/^[`~]+/, '')) { end = null; return blank } return l }
    const m = l.match(FENCE)
    if (m && m[2].toLowerCase() === 'r') end = m[1]
    return blank
  }).join('\n')
}
/** Os comandos de um bloco escritos no meio do texto: `r mean(x)`. */
export const INLINE = /`r\s+([^`]+)`/g

export type Piece =
  | { kind: 'text'; text: string }
  | { kind: 'code' | 'out' | 'message' | 'warning' | 'error'; text: string }
  | { kind: 'image'; url: string; cap: string }
/** O documento pronto para mostrar, baixar e levar ao Word. */
export interface Made { source: string; title: string; author: string; date: string; subtitle: string; pieces: Piece[] }

/** Uma tabela em Markdown, como a que o kable() escreve, é texto e não resposta crua. */
export const isTable = (s: string) => /^\s*\|.*\|\s*\n\s*\|[\s:|-]+\|/m.test(s)
const tableText = (s: string) => s.replace(/^\s*Table:\s*(.+)$/m, '**$1**\n')

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const STYLE = 'body{font:16px/1.6 "IBM Plex Sans",system-ui,sans-serif;color:#1c2b33;max-width:760px;margin:0 auto;padding:28px 20px 60px}h1,h2,h3,h4{line-height:1.25;margin:1.5em 0 .5em}header h1{margin:0 0 4px}header p{margin:0;color:#55646c}header{margin-bottom:28px;border-bottom:1px solid #d5dde0;padding-bottom:14px}pre{font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:10px 12px;border-radius:6px;overflow-x:auto;margin:10px 0}code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.92em}pre code{font-size:inherit}pre.code{background:#eef3f4;border-left:3px solid #1f5c66}pre.out{border:1px solid #d5dde0}pre.message,pre.warning{background:#fbf1dc;white-space:pre-wrap}pre.error{background:#fbe4e0;white-space:pre-wrap}table{border-collapse:collapse;margin:14px 0;border-top:1.5px solid;border-bottom:1.5px solid;display:block;overflow-x:auto;width:max-content;max-width:100%}th{border-bottom:1px solid;text-align:left}th,td{padding:4px 12px}figure{margin:16px 0;text-align:center}figure img,p img{max-width:min(100%,600px);height:auto}figcaption{font-size:14px;color:#55646c}blockquote{margin:12px 0;padding-left:14px;border-left:3px solid #d5dde0;color:#55646c}'

export function noteHtml(m: Made, lang: Lang): string {
  const body = m.pieces.map((x) => {
    if (x.kind === 'text') return marked.parse(tableText(x.text), { async: false, gfm: true })
    if (x.kind === 'image') return `<figure><img src="${x.url}" alt="${esc(x.cap)}">${x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ''}</figure>`
    return `<pre class="${x.kind}"><code>${esc(x.text)}</code></pre>`
  }).join('\n')
  const under = [m.author, m.date].filter(Boolean).join(', ')
  const head = m.title || under ? `<header>${m.title ? `<h1>${esc(m.title)}</h1>` : ''}${m.subtitle ? `<p>${esc(m.subtitle)}</p>` : ''}${under ? `<p>${esc(under)}</p>` : ''}</header>` : ''
  return `<!doctype html><html lang="${lang === 'pt' ? 'pt-BR' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(m.title)}</title><style>${STYLE}</style></head><body>${head}${body}</body></html>`
}

const plain = (s: string) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, k: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[k]!)
const MONO = '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="17"/>'
/** Trechos de uma linha: negrito, itálico, código e ligações. */
function inline(tokens: Token[] | undefined, props = ''): string {
  return (tokens ?? []).map((k): string => {
    const x = k as Tokens.Generic
    if (x.type === 'strong') return inline(x.tokens, `${props}<w:b/>`)
    if (x.type === 'em') return inline(x.tokens, `${props}<w:i/>`)
    if (x.type === 'del') return inline(x.tokens, `${props}<w:strike/>`)
    if (x.type === 'codespan') return run(plain(x.text as string), props + MONO)
    if (x.type === 'br') return '<w:r><w:br/></w:r>'
    if (x.type === 'link') return inline(x.tokens, props) + (x.href !== x.text ? run(` (${x.href as string})`, props) : '')
    if (x.type === 'image') return run(x.text as string, props)
    if (x.type === 'html') return ''
    return x.tokens ? inline(x.tokens, props) : run(plain(String(x.text ?? x.raw)), props)
  }).join('')
}
const mono = (text: string, back: string) => text.split('\n').map((l) => p(run(l, MONO), '', `<w:shd w:val="clear" w:color="auto" w:fill="${back}"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>`)).join('') + p('', '', '<w:spacing w:after="60" w:line="120" w:lineRule="exact"/>')
function grid(x: Tokens.Table): string {
  const width = Math.floor(9070 / x.header.length)
  const line = (side: string, sz: number) => `<w:${side} w:val="single" w:sz="${sz}" w:space="0" w:color="000000"/>`
  const row = (cells: Tokens.TableCell[], borders: string, bold: boolean) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cells.map((c) => `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${borders ? `<w:tcBorders>${borders}</w:tcBorders>` : ''}</w:tcPr>${p(inline(c.tokens, bold ? '<w:b/>' : ''), 'Celula', c.align && c.align !== 'left' ? `<w:jc w:val="${c.align}"/>` : '')}</w:tc>`).join('')}</w:tr>`
  return `<w:tbl><w:tblPr><w:tblW w:w="${width * x.header.length}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${x.header.map(() => `<w:gridCol w:w="${width}"/>`).join('')}</w:tblGrid>${row(x.header, line('top', 8) + line('bottom', 4), true)}${x.rows.map((r, i) => row(r, i === x.rows.length - 1 ? line('bottom', 8) : '', false)).join('')}</w:tbl>${p('')}`
}
function blocks(tokens: Token[], deep = 0): string {
  return tokens.map((k): string => {
    const x = k as Tokens.Generic
    if (x.type === 'heading') return p(inline(x.tokens), x.depth <= 1 ? 'Heading1' : 'Heading2')
    if (x.type === 'paragraph' || x.type === 'text') return p(inline(x.tokens ?? [k]))
    if (x.type === 'code') return mono(x.text as string, 'EEF3F4')
    if (x.type === 'table') return grid(x as Tokens.Table)
    if (x.type === 'blockquote') return (x.tokens ?? []).map((y) => p(inline((y as Tokens.Generic).tokens), 'Nota', '<w:ind w:left="400"/>')).join('')
    if (x.type === 'list') return (x as Tokens.List).items.map((it, i) => {
      const own = it.tokens.filter((y) => y.type !== 'list')
      const said = own.map((y) => inline((y as Tokens.Generic).tokens)).join('')
      const place = `<w:ind w:left="${360 * (deep + 1)}" w:hanging="${x.ordered ? 360 : 240}"/>`
      // A numeração vai como texto: assim cada lista recomeça do número escrito.
      return (x.ordered ? p(run(`${Number(x.start || 1) + i}. `) + said, '', `<w:spacing w:after="60"/>${place}`) : p(said, 'Item', place)) + blocks(it.tokens.filter((y) => y.type === 'list'), deep + 1)
    }).join('')
    return ''
  }).join('')
}
const picture = async (url: string) => {
  const png = new Uint8Array(await (await fetch(url)).arrayBuffer())
  const view = new DataView(png.buffer)
  // Largura e altura estão no começo de todo PNG.
  return { png, width: view.getUint32(16), height: view.getUint32(20) }
}
export async function noteDocx(m: Made, lang: Lang, t: T): Promise<Uint8Array> {
  const media: Uint8Array[] = []
  let body = ''
  for (const x of m.pieces) {
    if (x.kind === 'text') body += blocks(marked.lexer(tableText(x.text), { gfm: true }))
    else if (x.kind === 'image') body += drawingOf(media, await picture(x.url), x.cap, t) + (x.cap ? p(run(x.cap), 'Caption', '<w:jc w:val="center"/>') : '')
    else body += mono(x.text, { code: 'EEF3F4', out: 'FFFFFF', message: 'FBF1DC', warning: 'FBF1DC', error: 'FBE4E0' }[x.kind])
  }
  const under = [m.author, m.date].filter(Boolean).join(', ')
  return pack(`${m.title ? p(run(m.title), 'Title') : ''}${m.subtitle ? p(run(m.subtitle), 'Nota') : ''}${under ? p(run(under), 'Nota') : ''}${body}`, media, m.title, m.author, lang)
}
