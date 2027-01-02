import { readFileSync } from 'node:fs'
import { vi } from 'vitest'
import { analysisIds, computeOf, type AnalysisId } from '../src/analyses/compute.ts'
import { definitionOf } from '../src/analyses/index.ts'
import { completeOptions } from '../src/analyses/options.ts'
import { openExample } from '../src/data/examples.ts'
import { exampleOf, prefill } from '../src/data/prefill.ts'
import type { Key, Recipe } from '../src/data/recipes.ts'
import { translator } from '../src/i18n.ts'
import type { Project } from '../src/state/project.ts'
import { toEngine, type EngineInput } from '../src/model/toEngine.ts'
import { gather, levelsOf } from '../src/stats/columns.ts'
import { anyCompute, type DataAnalysisId } from '../src/stats/compute.ts'
import { dataDefinition, fits, rolesFor } from '../src/stats/index.ts'
import type { DataOptions } from '../src/stats/types.ts'
import type { Section } from '../src/report/types.ts'

vi.stubGlobal('document', { baseURI: 'http://teste/' })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))

interface Runner { total(o: unknown): number; chunk(s: unknown, d: unknown, o: unknown, a: number, b: number): Float64Array; finish(s: unknown, d: unknown, o: unknown, r: Float64Array): unknown }
export interface Done { problems: string[]; sections: Section[]; value: unknown; /** O que a conta usou, para gerar o código R. */ project?: Project; options?: Record<string, unknown>; input?: EngineInput }

/** Abre o exemplo e faz a análise como a janela faria, com poucas repetições. */
export async function follow(key: Key, recipe: Recipe, lang: 'pt' | 'en'): Promise<Done> {
  const t = translator(lang)
  const project = await openExample(exampleOf(recipe.example)!, lang, true, recipe.model)
  const dataset = project.dataset!
  const problems: string[] = []
  const filled = prefill(key, project, recipe)
  const id = key.slice(key.indexOf(':') + 1)
  if ((recipe.roles || recipe.options) && !Object.keys(filled).length) return { problems: ['não preencheu'], sections: [], value: null }
  if (key.startsWith('data:')) {
    const d = dataDefinition(id as DataAnalysisId, t)
    const o = { ...d.defaults, ...filled } as DataOptions
    for (const role of rolesFor(d, o)) {
      const names = o.roles[role.key] ?? []
      if (names.length < role.min || names.length > role.max) problems.push(`${role.key}: ${names.length} colunas`)
      for (const n of names) { const c = dataset.columns.find((x) => x.name === n)!; if (!fits(role, c, levelsOf(dataset, c).length)) problems.push(`${role.key}: ${n} não cabe`) }
    }
    const extra = Object.keys(o.roles).filter((k) => !rolesFor(d, o).some((r) => r.key === k))
    if (extra.length) problems.push(`lugar desconhecido: ${extra.join()}`)
    const plan = d.plan?.(o, dataset)
    if (plan?.blocked) problems.push(plan.text)
    if (problems.length) return { problems, sections: [], value: null }
    const quick = { ...o, ...('samples' in o && Number(o.samples) > 0 ? { samples: id === 'types' ? 5 : 40 } : {}) }
    const { variables, data } = gather(dataset, quick)
    const f = anyCompute(id as DataAnalysisId) as unknown as Runner
    const full = { ...quick, variables }
    const total = f.total(full)
    const value = f.finish(null, data, full, total ? f.chunk(null, data, full, 1, total) : new Float64Array())
    return { problems, sections: d.sections(value), value, project, options: full }
  }
  const model = project.models.find((m) => m.id === project.activeModel)!
  const input = toEngine(model, dataset, project.settings)
  const { spec, data, label } = input
  if (!spec.paths.length) return { problems: ['modelo sem caminhos'], sections: [], value: null }
  if (!analysisIds.includes(id as AnalysisId)) return { problems, sections: [], value: spec.constructs.length }
  const d = definitionOf(id as AnalysisId, t)
  const o = { ...d.defaults, ...filled } as Record<string, unknown>
  const f = computeOf(id as AnalysisId) as unknown as Runner
  const full = completeOptions(id as AnalysisId, { ...o, ...(Number(o.samples) > 0 ? { samples: id === 'fimix' || id === 'pos' || id === 'pcm' || id === 'models' ? 2 : 20 } : {}) }, dataset, model, project.models, project.settings)
  const value = f.finish(spec, data, full, f.chunk(spec, data, full, 1, f.total(full)))
  return { problems, sections: d.sections(value as never, (x) => label[x] ?? x), value, project, options: full, input }
}
/** Todos os números de um resultado, na ordem. */
export const numbers = (v: unknown): number[] =>
  typeof v === 'number' ? [v] : ArrayBuffer.isView(v) ? [...(v as Float64Array)] : v && typeof v === 'object' ? Object.values(v).flatMap(numbers) : []
