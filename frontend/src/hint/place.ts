import type { Project } from '../state/project.ts'
import type { DialogId, View } from '../state/ui.ts'

/** Janelas em que se escolhe algo. Nas de ler, como Ajuda e Sobre, o balão só atrapalharia. */
export const dialogs = ['import', 'tidy', 'prepare', 'data-more', 'more', 'data-analysis', 'analysis', 'bootstrap', 'predict', 'sample', 'fromData', 'settings'] as const satisfies DialogId['id'][]
export type HelpedDialog = (typeof dialogs)[number]

export interface Where {
  project: Project | null
  studio: boolean
  dialog: DialogId | null
  view: View
  dataTab: 'stats' | 'rows'
  section: string
  /** Primeiro erro que impede o cálculo. */
  blocked: boolean
  calculated: boolean
}
/** A tela em que a pessoa está, com a situação dela: um modelo sem setas pede outra ajuda que um já calculado. */
export function placeOf({ project, studio, dialog, view, dataTab, section, blocked, calculated }: Where): string | null {
  if (dialog) return !(dialogs as readonly string[]).includes(dialog.id) ? null : `janela:${dialog.id}${'analysis' in dialog ? `:${dialog.analysis}` : ''}`
  if (studio) return 'studio'
  if (!project) return 'inicio'
  if (view === 'data') return project.dataset ? `dados:${dataTab}` : 'dados:vazio'
  if (view === 'report') {
    const run = project.dataRuns?.find((r) => section.split(':')[1] === r.uid)
    return `relatorio:${run ? `data:${run.id}` : section}`
  }
  const m = project.models.find((x) => x.id === project.activeModel)
  if (!project.dataset) return 'modelo:semdados'
  if (!m?.constructs.length) return 'modelo:vazio'
  if (!m.paths.length) return 'modelo:solto'
  return blocked ? 'modelo:falta' : calculated ? 'modelo:calculado' : 'modelo:pronto'
}
/** Tempo parado antes de oferecer ajuda. Quem está lendo um resultado ou pensando no código fica parado por mais tempo. */
export const patience = (place: string) => (/^(relatorio|studio)/.test(place) ? 40_000 : 18_000)
