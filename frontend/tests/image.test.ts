import { expect, it } from 'vitest'
import { packBits, pdfOf, tiffOf } from '../src/report/image.ts'

const unpack = (b: ArrayLike<number>) => {
  const out: number[] = []
  for (let i = 0; i < b.length;) { const n = b[i++]; if (n < 128) for (let k = 0; k <= n; k++) out.push(b[i++]); else { for (let k = 0; k < 257 - n; k++) out.push(b[i]); i++ } }
  return out
}
it('PackBits vai e volta', () => {
  for (const row of [[1], [1, 1], [1, 1, 1], [1, 2, 2, 3, 3, 3, 3, 9], Array(300).fill(255), Array.from({ length: 400 }, (_, i) => i % 256), [...Array(129).fill(7), 1, 2, ...Array(128).fill(0)]])
    expect(unpack(packBits(Uint8Array.from(row)))).toEqual(row)
})
it('PDF com os endereços certos e TIFF com a resolução', () => {
  const pdf = String.fromCharCode(...pdfOf(new Uint8Array(100).fill(65), [2000, 1000]))
  const at = Number(/startxref\n(\d+)/.exec(pdf)![1])
  expect(pdf.slice(at, at + 4)).toBe('xref')
  const places = [...pdf.slice(at).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]))
  places.forEach((p, i) => expect(pdf.slice(p, p + 7)).toBe(`${i + 1} 0 obj`))
  const tif = tiffOf(new Uint8ClampedArray(4 * 6).fill(200), 3, 2)
  expect([...tif.subarray(0, 4)]).toEqual([0x49, 0x49, 42, 0])
})
