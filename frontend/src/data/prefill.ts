import { toEngine } from '../model/toEngine.ts'
import type { Project } from '../state/project.ts'
import { pendingFor } from '../replica/study.ts'
import { answers } from './samples.ts'
import { examples, type Example } from './examples.ts'
import { also, keys, recipes, type Key, type Recipe } from './recipes.ts'

export const exampleOf = (id: string): Example | undefined => examples.find((e) => e.id === id)
/** Como um identificador do exemplo pode aparecer na tela, em qualquer dos idiomas. */
const faces = (e: Example, id: string): string[] => { const x = e.labels?.[id] ?? answers[id]; return x ? [x.pt, x.en, id] : [id] }

/** O exemplo que o usuário escolheu na lista: uma análise pode ter mais de um com os mesmos dados. */
let chosen: { key: Key; recipe: Recipe } | null = null
export const choose = (key?: Key, recipe?: Recipe): void => { chosen = key && recipe ? { key, recipe } : null }

/** A receita desta análise para os dados abertos. Dois exemplos podem dividir o mesmo arquivo. */
export function recipeFor(key: Key, project: Project): Recipe | undefined {
  const e = project.example ? exampleOf(project.example) : undefined
  if (!e) return undefined
  if (chosen?.key === key && chosen.recipe.example === e.id) return chosen.recipe
  const same = [...recipes[key], ...(also[key] ?? [])].filter((r) => exampleOf(r.example)?.file === e.file)
  return same.find((r) => r.example === e.id) ?? same[0]
}
/** Todas as análises já preparadas para os dados abertos. */
export const readyFor = (project: Project): { key: Key; recipe: Recipe }[] =>
  keys.flatMap((key) => { const recipe = recipeFor(key, project); return recipe ? [{ key, recipe }] : [] })

/** O modelo do projeto que a receita usa, se ele ainda existe. */
export function modelFor(recipe: Recipe, project: Project): string | undefined {
  const spec = exampleOf(recipe.example)?.models[recipe.model ?? 0]
  return spec && project.models.find((m) => m.name === spec.name.pt || m.name === spec.name.en)?.id
}

/** Opções da janela com os nomes que estão nos dados abertos. Vazio quando não há receita ou quando o usuário já mudou os dados. */
export function prefill(key: Key, project: Project | null, given?: Recipe): Record<string, unknown> {
  // Em um estudo que se refaz, valem as opções do autor.
  const step = given ? undefined : pendingFor(key, project)
  if (step) return step.options
  const recipe = given ?? (project && recipeFor(key, project))
  if (!recipe || !project?.dataset) return {}
  const e = exampleOf(recipe.example)!
  const there = new Set(project.dataset.columns.map((c) => c.name))
  const column = (id: string) => faces(e, id).find((n) => there.has(n))
  // As janelas do modelo falam dos constructos pelo identificador do cálculo.
  const construct = (id: string) => {
    const model = project.models.find((m) => m.id === project.activeModel)
    if (!model) return undefined
    return Object.entries(toEngine(model, project.dataset!, project.settings).label).find(([, name]) => faces(e, id).includes(name))?.[0]
  }
  const out: Record<string, unknown> = {}
  if (recipe.roles) {
    const roles = Object.entries(recipe.roles).map(([k, ids]) => [k, ids.map(column)] as const)
    if (roles.some(([, names]) => names.includes(undefined))) return {}
    out.roles = Object.fromEntries(roles)
  }
  for (const [k, v] of Object.entries(recipe.options ?? {})) {
    const value = k === 'column' ? column(String(v)) : k === 'construct' || k === 'outcome' ? construct(String(v))
      : k === 'categorical' ? (v as string[]).map(column) : v
    if (value === undefined) return {}
    out[k] = value
  }
  // Os dois grupos têm o nome da resposta nos dados.
  if (out.a !== undefined) {
    const values = new Set(project.dataset.columns.find((c) => c.name === out.column)!.values.map(String))
    for (const k of ['a', 'b']) out[k] = faces(e, String(out[k])).find((n) => values.has(n)) ?? out[k]
  }
  if (out.place !== undefined) {
    const unit = (out.roles as Record<string, string[]>).unit[0]
    const values = new Set(project.dataset.columns.find((c) => c.name === unit)!.values.map(String))
    out.place = faces(e, String(out.place)).find((n) => values.has(n)) ?? out.place
  }
  if (out.level !== undefined) {
    const event = (out.roles as Record<string, string[]>).event[0]
    const values = new Set(project.dataset.columns.find((c) => c.name === event)!.values.map(String))
    for (const k of ['level', 'none']) out[k] = faces(e, String(out[k])).find((n) => values.has(n)) ?? out[k]
  }
  return out
}
