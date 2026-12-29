import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { careless, scaleOf, scalesOf, type CarelessOptions } from '../src/stats/careless.ts'

type Col = (number | null)[]
interface Case { items: string[]; data: Col[]; reversed: string[]; rpr: Col; eo: Col; distance: Col; pairs: number; twins: Col | null; run: Col | null; irv: Col; truth?: number[]; area?: Record<string, number> }
const g = JSON.parse(readFileSync(new URL('./golden/_atencao.json', import.meta.url), 'utf8')) as Record<string, Case>
const near = (a: number | null, b: number | null, e: number, what: string) => { if (b === null || a === null) expect(a, what).toBe(b); else expect(Math.abs(a - b), `${what}: ${a} ${b}`).toBeLessThan(e) }
const run = (items: string[], data: Col[], more: Partial<CarelessOptions> = {}, check?: Col) =>
  careless.finish(null as never, [...data, ...(check ? [check] : [])], { roles: { items }, cut: 30, splits: 25, seed: 123, variables: [...items.map((name) => ({ name, role: 'items' })), ...(check ? [{ name: 'c', role: 'check' }] : [])], ...more })

describe('respostas sem atenção', () => {
  it.each(Object.keys(g))('%s: os mesmos índices do R', (key) => {
    const w = g[key]
    // Com o corte no alto, todas as pessoas aparecem na lista.
    const r = run(w.items, w.data, { cut: 1000 })
    expect([...r.reversed].sort()).toEqual([...w.reversed].sort())
    expect(r.pairs).toBe(w.pairs)
    expect(r.suspects.length).toBe(r.n - w.rpr.filter((v, i) => v === null && !r.suspects.some((s) => s.row === i + 1)).length)
    for (const s of r.suspects) {
      const i = s.row - 1
      near(s.resampled, w.rpr[i], 1e-9, `${s.row} RPR`); near(s.evenOdd, w.eo[i], 1e-9, `${s.row} par-ímpar`); near(s.distance, w.distance[i], 1e-6 * (1 + (w.distance[i] ?? 0)), `${s.row} distância`)
      if (w.twins) near(s.twins, w.twins[i], 1e-9, `${s.row} sinônimos`)
      if (w.run) expect(s.run, `${s.row} sequência`).toBe(w.run[i])
      near(s.spread, w.irv[i], 1e-9, `${s.row} IRV`)
    }
  })
  it('os exemplos numéricos do artigo: 0,525 e 0,178 na divisão par-ímpar', () => {
    // Tabelas 1 a 3 de Goldammer et al. (2024): duas pessoas, cinco escalas de quatro perguntas.
    const one = [4, 3, 4, 4, 4, 3, 4, 4, 3, 3, 3, 3, 2, 3, 3, 3, 3, 4, 3, 4]
    const two = [6, 5, 1, 5, 3, 2, 5, 1, 4, 1, 2, 5, 6, 5, 1, 6, 1, 1, 1, 5]
    const items = ['OP', 'CO', 'EX', 'AG', 'EM'].flatMap((k) => [1, 2, 3, 4].map((i) => k + i))
    // As outras pessoas só existem para que nenhuma pergunta pareça invertida.
    const people = [one, two, ...Array.from({ length: 60 }, (_, i) => items.map((_, k) => ((i + Math.floor(k / 4) * (1 + (i % 5))) % 6) + 1))]
    const data = items.map((_, k) => people.map((x) => x[k]))
    const r = run(items, data, { cut: 1000 })
    expect(r.reversed).toEqual([])
    expect([1, 2].map((row) => r.suspects.find((s) => s.row === row)!.evenOdd!.toFixed(3))).toEqual(['0.525', '0.178'])
    // Com muitas divisões, a média da segunda pessoa vai a 0,05, a de 20 mil sorteios no R; a da primeira fica alta.
    const many = run(items, data, { cut: 1000, splits: 3000 })
    const [a, b] = [1, 2].map((row) => many.suspects.find((s) => s.row === row)!.resampled!)
    expect(a).toBeGreaterThan(0.7); near(b, 0.05, 0.035, 'muitas divisões')
  })
  it('separa quem respondeu qualquer coisa, como na simulação publicada', () => {
    const w = g.attention
    const r = run(w.items, w.data, {}, w.truth!)
    expect([r.known!.careless, r.known!.attentive, r.scales.length]).toEqual([90, 210, 15])
    for (const x of r.known!.accuracy) if (w.area![x.id] !== undefined) near(x.area, w.area![x.id], 1e-9, x.id)
    const of = (id: string) => r.known!.accuracy.find((x) => x.id === id)!
    // Goldammer et al. (2024): áreas de 0,994 e 0,979 neste cenário; uma só amostra varia em torno disso.
    near(of('resampled').area, 0.994, 0.015, 'RPR'); near(of('evenOdd').area, 0.979, 0.02, 'par-ímpar')
    expect(of('resampled').found).toBeGreaterThan(of('evenOdd').found)
    expect(r.runs.reduce((a, [, k]) => a + k, 0)).toBe(300)
  })
  it('acha as escalas pelo modelo e, sem ele, pelo nome da pergunta', () => {
    expect(['cusl_1', 'A3', 'T01_2', 'cusa', 'Humor 4', 'p10b', '12'].map(scaleOf)).toEqual(['cusl', 'A', 'T01', 'cusa', 'Humor', 'p', '12'])
    expect(scalesOf(['a1', 'a2', 'z', 'b1'], { b1: 'X', z: 'X' })).toEqual([{ name: 'a', items: ['a1', 'a2'] }, { name: 'X', items: ['z', 'b1'] }])
  })
  it('aponta quem marcou tudo igual e funciona sem escalas', () => {
    const w = g.bfi
    const data = w.data.slice(0, 6).map((c, i) => [...c.slice(0, 80), 3, i % 2 ? 1 : 6])
    const r = run(['a', 'b', 'c', 'd', 'e', 'f'], data)
    expect([r.scales.length, r.values.length, r.measured.resampled]).toEqual([0, 0, 0])
    expect(r.suspects[0].flat || r.suspects.some((s) => s.row === 81 && s.flat)).toBe(true)
  })
})
