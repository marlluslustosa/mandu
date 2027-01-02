import { choose, exampleOf, modelFor, recipeFor } from '../data/prefill.ts'
import { openExample, type Example } from '../data/examples.ts'
import type { Key, Recipe } from '../data/recipes.ts'
import type { AnalysisId } from '../analyses/compute.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { translator, useLangStore } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { openProject } from './files.ts'

/** Abre um exemplo; `then` diz o que fazer com ele aberto. */
export async function startExample(e: Example, then?: () => void, model = e.active): Promise<void> {
  const { lang } = useLangStore.getState()
  try {
    openProject(await openExample(e, lang, true, model), 'example')
    choose()
    if (e.onData) useUi.getState().set({ view: 'data' })
    then?.()
  } catch {
    const t = translator(lang)
    useUi.getState().toast(t('Não foi possível abrir o exemplo.', 'The example could not be opened.'), 'error')
  }
}

/** Leva à tela em que a análise começa, no projeto aberto. */
export function goTo(key: Key): void {
  const { set } = useUi.getState()
  const [kind, id] = key.split(':') as ['model' | 'data', string]
  if (kind === 'data') return set({ view: 'data', dialog: { id: 'data-analysis', analysis: id as DataAnalysisId } })
  // O projeto pode ter vários modelos: a receita diz qual deles responde à pergunta.
  const { project, selectModel } = useProject.getState()
  const recipe = project && recipeFor(key, project)
  const model = recipe && modelFor(recipe, project)
  if (model && model !== project.activeModel) selectModel(model)
  switch (id) {
    case 'pls': case 'formative': case 'moderation': case 'higher': return set({ view: 'model', dialog: null })
    case 'ipma': return set({ view: 'report', section: 'ipma', dialog: null })
    case 'bootstrap': case 'predict': case 'sample': return set({ view: 'model', dialog: { id } })
    default: return set({ view: 'model', dialog: { id: 'analysis', analysis: id as AnalysisId } })
  }
}

/** Abre o exemplo com a análise preenchida: falta só apertar Iniciar. */
export const startRecipe = (key: Key, recipe: Recipe) => startExample(exampleOf(recipe.example)!, () => {
  choose(key, recipe)
  useUi.getState().set({ plan: false })
  // Na tela RStudio-like, a análise já vem escrita em R.
  if (useUi.getState().studio) useUi.getState().set({ studioKey: key })
  else goTo(key)
}, recipe.model)
