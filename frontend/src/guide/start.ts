import { openExample } from '../data/examples.ts'
import { exampleOf } from '../data/prefill.ts'
import { idOf, type Key, type Recipe } from '../data/recipes.ts'
import { translator, useLangStore } from '../i18n.ts'
import type { Model } from '../model/types.ts'
import { currentResults } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { openProject } from '../ui/files.ts'
import { storedOf } from './keep.ts'
import type { Guide } from './steps.ts'

/** Resultados desta análise que valem para o projeto aberto. */
export function resultsOf(key: Key, project = useProject.getState().project, r = currentResults()): unknown[] {
  const id = idOf(key)
  if (key.startsWith('data:')) return (project?.dataRuns ?? []).filter((x) => x.id === id).map((x) => x.uid)
  return [id === 'bootstrap' ? r.bootstrap : id === 'predict' ? r.prediction : r.analyses?.[id as keyof typeof r.analyses]].filter(Boolean)
}

/** Tira do exemplo justamente o que a pessoa vai aprender a fazer. */
export function undo(key: Key, m: Model): { model: Model; redo?: Guide['redo'] } {
  const name = (id: string) => m.constructs.find((c) => c.id === id)!.name
  const id = idOf(key)
  if (id === 'formative') {
    const c = m.constructs.find((x) => x.mode === 'B' && x.items.length > 1)
    if (c) return { model: { ...m, constructs: m.constructs.map((x) => (x === c ? { ...x, mode: 'A' } : x)) }, redo: { on: c.id, construct: c.name, parts: [] } }
  }
  if (id === 'moderation' && m.moderations.length) {
    const [one] = m.moderations
    const path = m.paths.find((p) => p.id === one.path)!
    return { model: { ...m, moderations: [] }, redo: { on: path.id, construct: name(one.moderator), parts: [name(path.source), name(path.target)] } }
  }
  if (id === 'higher') {
    const c = m.constructs.find((x) => x.dimensions?.length)
    if (c) return { model: { ...m, constructs: m.constructs.map((x) => (x === c ? { ...x, dimensions: undefined } : x)) }, redo: { on: c.id, construct: c.name, parts: c.dimensions!.map(name) } }
  }
  return { model: m }
}

/** Treinar com um exemplo: os dados abrem, e a janela fica por preencher. */
export async function guideExample(key: Key, recipe: Recipe): Promise<void> {
  const { lang } = useLangStore.getState()
  try {
    const project = await openExample(exampleOf(recipe.example)!, lang, true, recipe.model)
    const { model, redo } = undo(key, project.models.find((m) => m.id === project.activeModel)!)
    openProject({ ...project, models: project.models.map((m) => (m.id === model.id ? model : m)) }, 'example')
    useUi.getState().set({ plan: false, view: key.startsWith('data:') ? 'data' : 'model', guide: { key, recipe, seen: [], before: [], ...(redo ? { redo } : {}) } })
  } catch {
    const t = translator(lang)
    useUi.getState().toast(t('Não foi possível abrir o exemplo.', 'The example could not be opened.'), 'error')
  }
}

/** Com os dados da pessoa: os que estão abertos ou um arquivo novo. */
export function guideMine(key: Key, file: boolean): void {
  // Arquivo novo abre um projeto novo; o que estava aberto continua em Meus projetos.
  if (file) useProject.getState().close()
  useUi.getState().set({
    tutorial: null, selection: [], dialog: file ? { id: 'import' } : null, ...(file ? {} : { view: 'data' as const }),
    guide: { key, seen: [], before: file ? [] : storedOf(key, useProject.getState().project), ...(file ? { wait: '' } : {}) },
  })
}
/** A janela abriu de novo, vazia: os campos voltam a ser passos por fazer. */
export function refill(): void {
  const { guide, set } = useUi.getState()
  if (guide?.seen.some((s) => s.startsWith('field:'))) set({ guide: { ...guide, seen: guide.seen.filter((s) => !s.startsWith('field:')) } })
}
