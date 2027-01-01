import { describe, expect, it } from 'vitest'
import { analysisIds } from '../src/analyses/compute.ts'
import { translator } from '../src/i18n.ts'
import { dataAnalysisIds } from '../src/stats/compute.ts'
import { describeLook, lookIds, looksNotice } from '../src/ui/look.ts'
import { menusOf, type Entry } from '../src/ui/menus.ts'

const flat = (es: Entry[]): Entry[] => es.flatMap((e) => (typeof e === 'object' && 'entries' in e ? flat(e.entries) : [e]))
const labels = (es: Entry[]): string[] => es.flatMap((e) => (typeof e === 'object' && 'entries' in e ? [e.label, ...labels(e.entries)] : typeof e === 'object' && 'open' in e ? [e.label] : []))
const t = translator('pt')
const ids = (look: (typeof lookIds)[number]) => menusOf(look, t, true).flatMap((m) => flat(m.entries)).filter((e) => typeof e === 'string' && e !== '-') as string[]

describe('aparências', () => {
  it('todo comando do menu original existe nas outras', () => {
    // As duas janelas que listam análises dão lugar às próprias análises, e a ajuda de quem vem de outro programa fica na original.
    const replaced = new Set(['more', 'dataMore', 'smartpls'])
    for (const look of ['sheet', 'diagram', 'command'] as const) expect(ids('mandu').filter((i) => !replaced.has(i) && !ids(look).includes(i)), look).toEqual([])
  })
  it('a planilha traz cada análise uma vez, e o diagrama, todas as do modelo', () => {
    const only = (look: 'sheet' | 'diagram' | 'command', kind: string) => ids(look).filter((i) => i.startsWith(kind)).sort()
    expect(only('sheet', 'data:')).toEqual(dataAnalysisIds.map((i) => `data:${i}`).sort())
    expect(only('command', 'data:')).toEqual(dataAnalysisIds.map((i) => `data:${i}`).sort())
    expect(only('sheet', 'model:')).toEqual(analysisIds.map((i) => `model:${i}`).sort())
    expect(only('command', 'model:')).toEqual(analysisIds.map((i) => `model:${i}`).sort())
    expect(only('diagram', 'model:')).toEqual(analysisIds.map((i) => `model:${i}`).sort())
    expect(ids('diagram')).toContain('dataMore')
  })
  it('dizem que lembram, sem ser, e os menus não usam as marcas', () => {
    expect(lookIds.map((l) => describeLook(l, t).name)).toEqual(['Mandu', 'SPSS-like', 'SmartPLS-like', 'Stata-like', 'RStudio-like'])
    expect(looksNotice(t)).toContain('marcas de seus titulares')
    for (const lang of ['pt', 'en'] as const) {
      const x = translator(lang)
      const text = (['sheet', 'diagram', 'command'] as const).flatMap((l) => menusOf(l, x, true).flatMap((m) => [m.label, ...labels(m.entries)])).join(' ')
      expect(text).not.toMatch(/spss|smart ?pls|ibm|stata/i)
    }
  })
  it('os atalhos com outro nome abrem análises que existem', () => {
    const opens = (['sheet', 'command'] as const).flatMap((l) => menusOf(l, t, true)).flatMap((m) => flat(m.entries)).flatMap((e) => (typeof e === 'object' && 'open' in e ? [e.open] : []))
    expect(opens.length).toBeGreaterThan(0)
    for (const o of opens) expect([...dataAnalysisIds.map((i) => `data:${i}`)]).toContain(o)
  })
})
