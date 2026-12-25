import { translator } from '../i18n.ts'
import { drawingOf, p, pack, run } from '../report/word.ts'
import { fit, letter, type Block, type Doc, type Grid, type Rich } from './blocks.ts'
import { labels } from './parts.ts'
import type { Pictures } from './pdf.ts'

/** Largura útil da página, em pontos e em vigésimos de ponto. */
const [POINTS, TWIPS] = [453.5, 9070]
const rich = (r: Rich) => r.map((x) => run(x.text, `${x.bold ? '<w:b/>' : ''}${x.italic ? '<w:i/>' : ''}`)).join('')

function grid(g: Grid): string {
  const { size, widths } = fit(g, POINTS, () => 3)
  const total = widths.reduce((a, b) => a + b, 0)
  const w = widths.map((x) => Math.floor((x / total) * TWIPS))
  const edge = (side: string, sz: number) => `<w:${side} w:val="single" w:sz="${sz}" w:space="0" w:color="000000"/>`
  const cell = (text: string, i: number, bold: boolean, borders: string) =>
    `<w:tc><w:tcPr><w:tcW w:w="${w[i]}" w:type="dxa"/>${borders ? `<w:tcBorders>${borders}</w:tcBorders>` : ''}</w:tcPr>${p(run(text, `${bold ? '<w:b/>' : ''}<w:sz w:val="${Math.round(size * 2)}"/>`), 'Celula', g.left[i] ? '' : '<w:jc w:val="right"/>')}</w:tc>`
  const row = (cells: string, head = false) => `<w:tr><w:trPr><w:cantSplit/>${head ? '<w:tblHeader/>' : ''}</w:trPr>${cells}</w:tr>`
  const box = g.closed ? ['top', 'left', 'bottom', 'right'].map((s) => edge(s, 4)).join('') : ''
  return `<w:tbl><w:tblPr><w:tblW w:w="${w.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${w.map((x) => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>${
    row(g.head.map((h, i) => cell(h, i, true, box || edge('top', 8) + edge('bottom', 4))).join(''), true)}${
    g.rows.map((r, k) => row(r.map((c, i) => cell(c, i, !!g.strong?.has(`${k},${i}`), box || (k === g.rows.length - 1 ? edge('bottom', 8) : ''))).join(''))).join('')}</w:tbl>`
}

/** O mesmo documento do PDF, sem folhas de rosto nem listas: é a versão para continuar escrevendo. */
export function docToWord(doc: Doc, pictures: Pictures): Blob {
  const t = translator(doc.lang)
  const media: Uint8Array[] = []
  const caption = (b: { label: string; caption: string }) => p(run(`${b.label} – ${b.caption}`), 'Caption', '<w:keepNext/>')
  const block = (b: Block): string => {
    switch (b.kind) {
      case 'heading': return p(run(b.number ? `${b.number} ${b.text}` : b.text), b.level === 1 ? 'Heading1' : 'Heading2')
      case 'p': return p(rich(b.text), '', '<w:jc w:val="both"/>')
      case 'items': return b.items.map((x, i) => p(run(`${letter(i)}) `) + rich(x))).join('')
      case 'grid': return caption(b) + grid(b) + p(run(b.note ? `${b.source} ${b.note}` : b.source), 'Nota')
      case 'figure': return caption(b) + drawingOf(media, { png: pictures.get(b.id)!, width: b.width, height: b.height }, b.caption, t) + p(run(b.source), 'Nota')
      case 'code': return b.text.split('\n').map((s) => p(run(s, '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/><w:sz w:val="16"/>'))).join('')
      case 'ref': return p(rich(b.text), 'Referencia')
    }
  }
  const place = [doc.institution, doc.program, doc.author, [doc.city, doc.year].filter(Boolean).join(', ')].filter(Boolean).join(' · ')
  const l = labels(doc.lang)
  const inner = [
    p(run(doc.title), 'Title'), p(run([doc.subtitle, place].filter(Boolean).join(' · ')), 'Nota'),
    p(run(l.abstract), 'Heading2'), p(rich(doc.abstract)), p(run(`${l.keywords}: `, '<w:b/>') + run(`${doc.keywords.join('; ')}.`)), ...doc.body.map(block),
  ].join('')
  return new Blob([pack(inner, media, doc.title, doc.author, doc.lang) as Uint8Array<ArrayBuffer>], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
}
