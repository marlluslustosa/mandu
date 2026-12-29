import { describe, expect, it } from 'vitest'
import { follow, numbers } from './recipes.ts'
import { analysisIds } from '../src/analyses/compute.ts'
import { examples } from '../src/data/examples.ts'
import { exampleOf } from '../src/data/prefill.ts'
import { also, keys, recipes } from '../src/data/recipes.ts'
import { dataAnalysisIds } from '../src/stats/compute.ts'

describe('exemplos prontos para cada análise', () => {
  it('toda análise da ferramenta tem ao menos dois exemplos, com dados diferentes', () => {
    expect(keys.filter((k) => k.startsWith('data:')).map((k) => k.slice(5)).sort()).toEqual([...dataAnalysisIds].sort())
    expect(keys.filter((k) => k.startsWith('model:')).map((k) => k.slice(6))).toEqual(expect.arrayContaining([...analysisIds]))
    for (const k of keys) {
      const files = recipes[k].map((r) => exampleOf(r.example)?.file)
      expect(files, k).not.toContain(undefined)
      expect(new Set(files).size, k).toBeGreaterThanOrEqual(2)
    }
    // Cada modelo da literatura também se vê por outros olhares.
    for (const id of ['corp', 'ecsi', 'influencer', 'bfi']) expect(keys.filter((k) => k.startsWith('data:') && [...recipes[k], ...(also[k] ?? [])].some((r) => r.example === id)).length, id).toBeGreaterThanOrEqual(5)
    // Nenhum exemplo fica sem uso.
    const used = new Set(keys.flatMap((k) => recipes[k].map((r) => r.example)))
    expect(examples.map((e) => e.id).filter((id) => !used.has(id))).toEqual([])
  })
  for (const kind of ['data', 'model']) describe(kind === 'data' ? 'só com os dados' : 'com o modelo', () => {
    it.each(keys.filter((k) => k.startsWith(kind)).flatMap((k) => [...recipes[k], ...(also[k] ?? [])].map((r) => [k, r.example, r] as const)))('%s com %s: abre preenchida, calcula e dá o mesmo nos dois idiomas', async (key, _, recipe) => {
      const [pt, en] = [await follow(key, recipe, 'pt'), await follow(key, recipe, 'en')]
      expect([pt.problems, en.problems]).toEqual([[], []])
      expect(JSON.stringify([pt.sections, en.sections])).not.toMatch(/undefined|NaN|\[object|"c\d+"/)
      // A ordem das categorias muda com o idioma, e com ela a categoria de comparação; o resto, não.
      for (const r of [pt, en]) if (r.value && typeof r.value === 'object' && 'hidden' in r.value && typeof r.value.hidden === 'object') (r.value.hidden as { benchmarks: unknown[] }).benchmarks = []
      const [a, b] = [pt, en].map((r) => numbers(r.value).sort((x, y) => x - y))
      expect(a.length).toBe(b.length)
      a.forEach((v, i) => { if (Math.abs(v - b[i]) > 1e-6 * Math.max(1, Math.abs(v))) expect(v, `número ${i}`).toBe(b[i]) })
    }, 90_000)
  })
})
