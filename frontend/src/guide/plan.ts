import type { Example } from '../data/examples.ts'
import { exampleOf } from '../data/prefill.ts'
import { also, keys, recipes, type Key } from '../data/recipes.ts'
import type { Project } from '../state/project.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { goTo } from '../ui/recipes.ts'
import { storedOf } from './keep.ts'

/** Ordem escolhida à mão; nos outros exemplos, vale a regra de `planFor`. */
const chosen: Record<string, Key[]> = {
  // Avaliação institucional: só o que o próprio artigo fez.
  retention: ['model:pls', 'model:bootstrap', 'model:predict'],
  campus: ['model:pls', 'model:bootstrap'],
  aiready: ['model:pls', 'model:bootstrap'],
  ailiteracy: ['model:pls', 'model:bootstrap'],
  staff: ['model:pls', 'model:bootstrap'],
  russett: ['model:pls', 'model:bootstrap', 'model:predict'],
  beliefs: ['model:pls', 'model:bootstrap', 'data:network', 'data:networks'],
  candidates: ['model:pls', 'model:bootstrap', 'data:network', 'data:regression'],
  ukvote: ['model:pls', 'model:bootstrap', 'data:regression'],
  democracy: ['model:pls', 'model:bootstrap', 'data:relate', 'data:stability'],
  singers: ['model:pls', 'model:bootstrap', 'model:predict'],
  stage: ['model:pls', 'model:bootstrap', 'data:network'],
  reward: ['model:pls', 'model:bootstrap', 'data:reliability', 'data:factor', 'data:networks'],
  musicians: ['model:pls', 'model:bootstrap', 'data:process', 'data:compare'],
  taste: ['model:pls', 'model:bootstrap', 'data:relate'],
  corp: ['model:pls', 'model:bootstrap', 'model:predict', 'model:ipma'],
  'corp-extended': ['model:pls', 'model:bootstrap', 'model:redundancy', 'model:predict'],
  influencer: ['model:pls', 'model:bootstrap', 'model:moderation', 'model:groups'],
  ecsi: ['model:pls', 'model:bootstrap', 'model:predict', 'model:ipma'],
  school: ['model:pls', 'model:bootstrap', 'data:multilevel'],
  teams: ['model:pls', 'model:bootstrap', 'model:nested', 'data:multilevel'],
  abilities: ['data:factor', 'model:cbsem', 'model:invariance', 'data:network'],
  intelligence: ['model:plausibility'],
  chain: ['model:pls', 'model:bootstrap', 'model:plausibility'],
  attention: ['data:careless'],
  verbal: ['data:reliability', 'data:items', 'data:dif', 'data:types'],
  bfi: ['data:careless', 'data:reliability', 'data:factor', 'data:network', 'data:networks'],
}
/** O desenho, as setas, e depois o que os dados pedem. */
export function planFor(e: Example): Key[] {
  const ready = keys.filter((k) => k.startsWith('data:') && [...recipes[k], ...(also[k] ?? [])].some((r) => r.example === e.id))
  return chosen[e.id] ?? [...(e.models.length ? (['model:pls', 'model:bootstrap'] as Key[]) : []), ...ready]
}
export const planOf = (p: Project | null): Key[] => { const e = exampleOf(p?.example ?? ''); return e ? planFor(e) : [] }

/** Feita quando há resultado guardado; o PLS, que se calcula sozinho, quando o relatório foi visto. */
export const doneIn = (key: Key, p: Project): boolean =>
  key === 'model:pls' ? p.audit.entries.some((e) => e.kind === 'section') : storedOf(key, p).length > 0

const OWN: Key[] = ['model:pls', 'model:bootstrap', 'model:predict', 'model:ipma']
/** Abre a análise já preenchida, com o guia ao lado até o resultado. */
export function follow(key: Key): void {
  goTo(key)
  // Dois exemplos podem dividir as receitas: aqui vale o modelo com que este abriu.
  const { project, selectModel } = useProject.getState()
  const e = exampleOf(project?.example ?? '')
  const name = OWN.includes(key) ? e?.models[e.active ?? 0]?.name : undefined
  const model = name && project!.models.find((m) => m.name === name.pt || m.name === name.en)
  if (model && model.id !== project!.activeModel) selectModel(model.id)
  useUi.getState().set({ selection: [], guide: { key, seen: ['look'], before: storedOf(key, useProject.getState().project) } })
}
