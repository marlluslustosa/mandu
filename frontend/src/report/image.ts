import { toPng } from './figure.tsx'
import { withDpi } from './publication.ts'

export interface Picture { svg: string; width: number; height: number }
export type ImageKind = 'png' | 'svg' | 'pdf' | 'jpg' | 'tif'

/** Página inteira de revista: 17 cm de largura, a 300 pontos por polegada. */
const [CM, DPI] = [17, 300]
const PIXELS = Math.round((CM / 2.54) * DPI)
const ascii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0))
const joined = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0))
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

/** PDF de uma página do tamanho da figura, com a imagem JPEG dentro. */
export function pdfOf(jpg: Uint8Array, pixels: [number, number]): Uint8Array {
  const w = (CM / 2.54) * 72
  const h = (w * pixels[1]) / pixels[0]
  const [W, H] = [w.toFixed(2), h.toFixed(2)]
  const draw = `q ${W} 0 0 ${H} 0 0 cm /F Do Q`
  const objects = [
    [ascii('<< /Type /Catalog /Pages 2 0 R >>')],
    [ascii('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')],
    [ascii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /F 5 0 R >> >> /Contents 4 0 R >>`)],
    [ascii(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`)],
    [ascii(`<< /Type /XObject /Subtype /Image /Width ${pixels[0]} /Height ${pixels[1]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`), jpg, ascii('\nendstream')],
  ]
  const parts = [ascii('%PDF-1.4\n')]
  let at = parts[0].length
  const places = objects.map((o, i) => {
    const own = joined([ascii(`${i + 1} 0 obj\n`), ...o, ascii('\nendobj\n')])
    parts.push(own)
    at += own.length
    return at - own.length
  })
  parts.push(ascii(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${places.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${at}\n%%EOF\n`))
  return joined(parts)
}

/** Uma linha em PackBits: repetições viram dois bytes. É a compressão que todo leitor de TIFF aceita. */
export function packBits(row: Uint8Array): number[] {
  const out: number[] = []
  for (let i = 0; i < row.length;) {
    let run = 1
    while (run < 128 && i + run < row.length && row[i + run] === row[i]) run++
    if (run > 2) { out.push(257 - run, row[i]); i += run; continue }
    const from = i
    while (i < row.length && i - from < 128 && !(row[i] === row[i + 1] && row[i] === row[i + 2])) i++
    out.push(i - from - 1, ...row.subarray(from, i))
  }
  return out
}
/** TIFF em cores, sem transparência, com a resolução gravada. */
export function tiffOf(rgba: Uint8ClampedArray, width: number, height: number, dpi = DPI): Uint8Array {
  const rows = Array.from({ length: height }, (_, y) => {
    const row = new Uint8Array(width * 3)
    for (let x = 0; x < width; x++) for (let c = 0; c < 3; c++) row[3 * x + c] = rgba[4 * (y * width + x) + c]
    return Uint8Array.from(packBits(row))
  })
  const image = joined(rows)
  const tags = 12
  const extra = 8 + 2 + tags * 12 + 4
  const [bits, res, offsets, sizes] = [extra, extra + 6, extra + 14, extra + 14 + 4 * height]
  const start = sizes + 4 * height
  const head = new Uint8Array(start)
  const v = new DataView(head.buffer)
  head.set([0x49, 0x49, 42, 0])
  v.setUint32(4, 8, true)
  v.setUint16(8, tags, true)
  const SHORT = 3, LONG = 4, RATIO = 5
  const list: [number, number, number, number][] = [
    [256, LONG, 1, width], [257, LONG, 1, height], [258, SHORT, 3, bits], [259, SHORT, 1, 32773], [262, SHORT, 1, 2],
    [273, LONG, height, height === 1 ? start : offsets], [277, SHORT, 1, 3], [278, LONG, 1, 1], [279, LONG, height, height === 1 ? rows[0].length : sizes], [282, RATIO, 1, res], [283, RATIO, 1, res], [296, SHORT, 1, 2],
  ]
  list.forEach(([tag, type, count, value], i) => {
    const at = 10 + 12 * i
    v.setUint16(at, tag, true); v.setUint16(at + 2, type, true); v.setUint32(at + 4, count, true)
    if (type === SHORT && count === 1) v.setUint16(at + 8, value, true)
    else v.setUint32(at + 8, value, true)
  })
  for (let i = 0; i < 3; i++) v.setUint16(bits + 2 * i, 8, true)
  v.setUint32(res, dpi, true); v.setUint32(res + 4, 1, true)
  let at = start
  rows.forEach((r, y) => { v.setUint32(offsets + 4 * y, at, true); v.setUint32(sizes + 4 * y, r.length, true); at += r.length })
  return joined([head, image])
}

const blob = (bytes: Uint8Array, type: string) => new Blob([bytes as Uint8Array<ArrayBuffer>], { type })

/** A figura no formato pedido. O fundo é branco em todos. */
export async function imageOf(p: Picture, kind: ImageKind): Promise<Blob> {
  if (kind === 'svg') return new Blob([p.svg], { type: 'image/svg+xml;charset=utf-8' })
  const png = await toPng(p, PIXELS / p.width)
  if (kind === 'png') return blob(withDpi(new Uint8Array(await png.arrayBuffer()), DPI), 'image/png')
  const bitmap = await createImageBitmap(png)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const g = canvas.getContext('2d')!
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.drawImage(bitmap, 0, 0)
  if (kind === 'tif') return blob(tiffOf(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height), 'image/tiff')
  const jpg = await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('jpg'))), 'image/jpeg', 0.95))
  if (kind === 'jpg') return jpg
  return blob(pdfOf(new Uint8Array(await jpg.arrayBuffer()), [canvas.width, canvas.height]), 'application/pdf')
}

/** O desenho que está na tela, como arquivo independente da página. */
export function pictureOf(svg: SVGSVGElement): Picture {
  const { width, height } = svg.viewBox.baseVal
  const copy = svg.cloneNode(true) as SVGSVGElement
  for (const [k, v] of [['xmlns', 'http://www.w3.org/2000/svg'], ['width', width], ['height', height]] as const) copy.setAttribute(k, String(v))
  for (const k of ['class', 'role', 'tabindex', 'aria-label', 'style']) copy.removeAttribute(k)
  const paper = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  for (const [k, v] of [['width', width], ['height', height], ['fill', '#ffffff']] as const) paper.setAttribute(k, String(v))
  copy.prepend(paper)
  return { svg: new XMLSerializer().serializeToString(copy), width, height }
}
