import { describe, expect, it } from 'vitest'
import { translator } from '../src/i18n.ts'
import { fileError } from '../src/data/fileError.ts'
import type { Table } from '../src/data/import.ts'
import { asks, tidy, type Finding } from '../src/data/tidy.ts'
import { defects, files, goodSheet, look, open, toFile, type Format, type Grid } from './badsheets.ts'
import { Dice } from './fuzz.ts'

/**
 * Planilhas com defeito, como as que as pessoas têm. O que o Mandu lê é comparado com o que era verdade.
 * Errar em silêncio não vale: ou a leitura está certa, ou a tela pergunta ou avisa.
 * Para procurar mais: SHEETS=40 SHEETS_FROM=100 npx vitest run tests/badsheets.test.ts
 */
const [from, count] = [Number(process.env.SHEETS_FROM ?? 1), Number(process.env.SHEETS ?? 3)]
const formats: Format[] = ['csv;', 'csv,', 'tsv', 'xlsx']
/** Maiúsculas e espaços não contam, nem os zeros à esquerda de um código. */
const alike = (a: unknown, b: unknown) => typeof a === 'number' && /^0\d+$/.test(String(b)) ? a === Number(b) : typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase()
/** O que ficou diferente da verdade, sem pergunta nem aviso. */
function silent(tb: Table, findings: Finding[], codes: number[], truth: Grid): string[] {
  const { columns } = tidy(tb.columns, findings)
  const asked = new Set(findings.filter(asks).flatMap((f) => f.columns))
  const out = tb.rows === truth.length - 1 ? [] : [`${tb.rows} linhas em vez de ${truth.length - 1}`]
  truth[0].forEach((h, j) => {
    const c = columns[tb.generatedHeader ? j : columns.findIndex((x) => x.name === String(h))]
    if (!c) { out.push(`falta ${h}`); return }
    const i = (c.values as unknown[]).findIndex((v, k) => !alike(codes.includes(v as number) ? null : v, truth[k + 1]?.[j]))
    if (i >= 0 && !asked.has(c.name)) out.push(`${h}, linha ${i + 1}: ${String(c.values[i])} em vez de ${String(truth[i + 1]?.[j])}`)
  })
  return out
}

describe('planilhas com defeito', () => {
  it.each(Object.keys(defects))('%s', async (name) => {
    for (let seed = from; seed < from + count; seed++) for (const f of formats) {
      const d = new Dice(seed * 7919 + name.length * 31)
      const good = goodSheet(d)
      const bad = defects[name](good, d)
      if (name === 'só o cabeçalho') { await expect(open(toFile(bad, f))).rejects.toThrow('header'); continue }
      const tb = await open(toFile(bad, f))
      const { codes, findings } = look(tb)
      expect(silent(tb, findings, codes, bad.truth ?? good), `${f}, semente ${seed}`).toEqual([])
      if (name === 'nenhum defeito') expect([findings.filter(asks), tb.frame, tb.uneven, tb.broken], `${f}, semente ${seed}`).toEqual([[], undefined, undefined, undefined])
    }
  }, 60_000 + 20_000 * count)
  it.each(Object.keys(files))('arquivo: %s', async (name) => {
    for (let seed = from; seed < from + count; seed++) {
      const r = files[name](goodSheet(new Dice(seed * 77)))
      if (r.fails) {
        const e = await open(r.file).then(() => null, (x: unknown) => x)
        expect(e).toBeInstanceOf(Error)
        if (r.fails !== '*') { expect((e as Error).message).toBe(r.fails); if (r.fails !== 'format') expect(fileError(e, translator('pt'))).not.toBe(fileError(new Error('?'), translator('pt'))) }
        continue
      }
      const tb = await open(r.file)
      if (r.told) expect(tb[r.told], `semente ${seed}`).toBeTruthy()
      if (r.told !== 'uneven' && r.truth) { const { codes, findings } = look(tb); expect(silent(tb, findings, codes, r.truth), `semente ${seed}`).toEqual([]) }
    }
  })
})
