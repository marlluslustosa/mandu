import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { fitsPlausibility, plausibility, type Change, type PlausibilityOptions } from '../src/analyses/plausibility.ts'
import type { EngineSpec } from '../src/contract/engine.ts'

interface Case { items: string[]; data: number[][]; n: number; target: number; needed: number; models: { name: string; df: number; gap: number; p: number; led: number; cfi: number; rmsea: number; srmr: number }[] }
const g = JSON.parse(readFileSync(new URL('./golden/_plausibilidade.json', import.meta.url), 'utf8')) as Record<string, Case>
const near = (a: number, b: number, e: number, what: string) => expect(Math.abs(a - b), `${what}: ${a} ${b}`).toBeLessThan(e)

const drawing = (indicators: string[], constructs: Record<string, string[]>, paths: [string, string][]): EngineSpec => ({
  indicators, constructs: Object.entries(constructs).map(([id, items]) => ({ id, mode: 'A' as const, items })), paths, interactions: [], scheme: 'path', missing: 'casewise', maxIterations: 300, stopCriterion: 7,
})
const four = (k = 0) => Array.from({ length: 4 }, (_, i) => `x${4 * k + i + 1}`)
const cases: Record<string, [EngineSpec, PlausibilityOptions['scope']]> = {
  article: [drawing(g.article.items, { SPATIAL: ['t1', 't2', 't3', 't4'], VERBAL: ['t5', 't6', 't7', 't8', 't9'], SPEED: ['t10', 't11', 't12', 't13'] }, [['SPATIAL', 'SPEED'], ['VERBAL', 'SPEED']]), 'measurement'],
  guide: [drawing(g.guide.items, { m1: ['m1'], m2: ['m2'], y: ['y'], x: ['x'] }, [['x', 'm1'], ['m1', 'm2'], ['m2', 'y'], ['x', 'y']]), 'model'],
  sem: [drawing(g.sem.items, { f1: four(0), f2: four(1), f3: four(2), f4: four(3) }, [['f1', 'f3'], ['f2', 'f3'], ['f3', 'f4']]), 'model'],
  corp: [drawing(g.corp.items, { c1: ['x1', 'x2', 'x3'], c2: ['x4', 'x5', 'x6'], c3: ['x7'], c4: ['x8', 'x9', 'x10'] }, [['c1', 'c3'], ['c2', 'c3'], ['c3', 'c4']]), 'model'],
  ends: [drawing(g.ends.items, { f1: four(0), f2: four(1), f3: four(2), f4: four(3) }, [['f1', 'f2'], ['f1', 'f3'], ['f2', 'f4']]), 'model'],
}
/** O nome que o modelbpp dá a cada mudança. */
const names = (c: Change | null): string[] => !c ? ['original']
  : c.kind === 'load' ? [`${c.op}: ${c.from}=~${c.to}`] : c.kind === 'path' ? [`${c.op}: ${c.to}~${c.from}`] : [`${c.op}: ${c.from}~~${c.to}`, `${c.op}: ${c.to}~~${c.from}`]

describe('plausibilidade do modelo', () => {
  it.each(Object.keys(cases))('%s: os mesmos vizinhos e as mesmas probabilidades do modelbpp', (key) => {
    const [spec, scope] = cases[key]
    const want = g[key]
    const o = { scope, target: 100 * want.target }
    const r = plausibility.finish(spec, want.data, o, plausibility.chunk(spec, want.data, o, 1, 8))
    expect([r.n, r.failed]).toEqual([want.n, 0])
    const left = new Map(want.models.map((m) => [m.name, m]))
    for (const m of r.models) {
      const name = [m.change, ...m.same].flatMap(names).find((x) => left.has(x))
      expect(name, JSON.stringify(m.change)).toBeDefined()
      const w = left.get(name!)!
      left.delete(name!)
      expect(m.df, name).toBe(w.df)
      near(m.gap, w.gap, 2e-3, `${name} BIC`); near(m.p, w.p, 5e-4, `${name} p`); near(m.led, w.led, 5e-4, `${name} led`)
      near(m.cfi, w.cfi, 2e-4, `${name} CFI`); near(m.rmsea, w.rmsea, 2e-4, `${name} RMSEA`); near(m.srmr, w.srmr, 2e-4, `${name} SRMR`)
    }
    expect([...left.keys()]).toEqual([])
    near(r.needed, want.needed, 5e-4, 'confiança prévia')
    near(r.models.reduce((a, m) => a + m.p, 0), 1, 1e-9, 'soma'); near(r.models.reduce((a, m) => a + m.led, 0), 1, 1e-9, 'soma')
  })
  it('traz os números publicados no artigo do método', () => {
    const [spec, scope] = cases.article
    const o = { scope, target: 60 }
    const r = plausibility.finish(spec, g.article.data, o, plausibility.chunk(spec, g.article.data, o, 1, 8))
    const own = r.models.find((m) => !m.change)!
    // Pesigan et al. (2026): CFI = 0,936; RMSEA = 0,075; SRMR = 0,065; BPP = 0,001; duas cargas de espacial em itens de velocidade à frente.
    expect([own.cfi, own.rmsea, own.srmr, own.p].map((v) => v.toFixed(3))).toEqual(['0.936', '0.075', '0.065', '0.001'])
    expect(r.models.slice(0, 2).map((m) => [m.change!.from, m.change!.to])).toEqual([['SPATIAL', 't13'], ['SPATIAL', 't10']])
  })
  it('os blocos do navegador somam o mesmo que a conta de uma vez', () => {
    const [spec, scope] = cases.sem
    const o = { scope, target: 80 }
    const whole = plausibility.chunk(spec, g.sem.data, o, 1, 8)
    expect([...plausibility.chunk(spec, g.sem.data, o, 1, 3), ...plausibility.chunk(spec, g.sem.data, o, 4, 8)]).toEqual([...whole])
  })
  it('só serve a constructos reflexivos sem moderação nem ordem superior', () => {
    const [spec] = cases.sem
    expect(fitsPlausibility(spec)).toBe(true)
    expect(fitsPlausibility({ ...spec, constructs: spec.constructs.map((c, i) => (i ? c : { ...c, mode: 'B' as const })) })).toBe(false)
    expect(fitsPlausibility({ ...spec, constructs: spec.constructs.slice(0, 1), paths: [] })).toBe(false)
  })
})
