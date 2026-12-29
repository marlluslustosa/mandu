import type { T } from '../i18n.ts'
import { newProject, useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { openProject } from '../ui/files.ts'
import { fromR, type RModel } from './fromR.ts'
import { uid } from './types.ts'

/** Desenha na tela um modelo criado em R. */
export function bringModel(r: RModel, t: T): void {
  const { project, addModel } = useProject.getState()
  const { set, toast } = useUi.getState()
  const { model, absent } = fromR(r, project?.dataset ?? null, t('Modelo do R', 'Model from R'))
  if (project && !absent.length) {
    addModel(model)
    set({ dialog: null, view: 'model', selection: [] })
    toast(t('Modelo do R desenhado na tela.', 'Model from R drawn on the canvas.'), 'ok')
    return
  }
  // O modelo usa outros dados: vira um projeto próprio, com os dados que vieram do R.
  openProject({
    ...newProject(t('Projeto do R', 'Project from R'), model.name), models: [model], activeModel: model.id,
    dataset: { revision: uid('d'), name: 'R', rows: r.columns[0]?.values.length ?? 0, missingCodes: [], columns: r.columns.map((c) => ({ ...c, kind: 'number' as const })) },
  }, 'r')
  if (project) toast(t('O modelo usa outros dados e abriu como projeto novo. O anterior está em Meus projetos.', 'The model uses other data and opened as a new project. The previous one is in My projects.'), 'ok')
}
