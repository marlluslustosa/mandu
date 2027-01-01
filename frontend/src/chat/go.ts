import type { AnalysisId } from '../analyses/index.ts'
import { analysisIds } from '../analyses/compute.ts'
import { organize } from '../editor/actions.ts'
import { startTutorial } from '../help/startTutorial.ts'
import { useLangStore } from '../i18n.ts'
import { exportProject } from '../report/export.tsx'
import { runEstimate } from '../state/analysis.ts'
import { undo, useProject } from '../state/project.ts'
import { useUi, type DialogId } from '../state/ui.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import type { Go } from './types.ts'

/** Janelas que abrem sem nenhum projeto. */
const anywhere: DialogId['id'][] = ['import', 'examples', 'guide', 'videos', 'help', 'smartpls', 'stata', 'shortcuts', 'about', 'offline', 'mandu', 'projects', 'sample']

/** Diz se o botão leva a algum lugar agora; se não, ele não aparece. */
export function canGo(go: Go, open: boolean, data: boolean): boolean {
  if ('dialog' in go) return open ? (go.dialog.id !== 'prepare' && go.dialog.id !== 'tidy') || data : anywhere.includes(go.dialog.id)
  if ('act' in go) return open || go.act === 'language' || go.act === 'tutorial' || go.act === 'studio'
  if ('run' in go) return open && (data || !go.run.startsWith('data:'))
  return open
}
export async function goTo(go: Go): Promise<void> {
  const { set } = useUi.getState()
  if ('dialog' in go) set({ dialog: go.dialog })
  else if ('section' in go) set({ view: 'report', section: go.section, dialog: null })
  else if ('view' in go) set({ view: go.view, dialog: null })
  else if ('run' in go) {
    const id = go.run.slice(go.run.indexOf(':') + 1)
    if (go.run.startsWith('data:')) set({ dialog: { id: 'data-analysis', analysis: id as DataAnalysisId } })
    else if (analysisIds.includes(id as AnalysisId)) set({ dialog: { id: 'analysis', analysis: id as AnalysisId } })
    else if (id === 'bootstrap' || id === 'predict' || id === 'sample') set({ dialog: { id } })
    else if (id === 'ipma') set({ view: 'report', section: 'ipma', dialog: null })
    else set({ view: 'model', dialog: null })
  } else
    switch (go.act) {
      case 'calculate': if (await runEstimate()) set({ view: 'report', section: 'summary' }); break
      case 'home': useProject.getState().close(); set({ dialog: null, selection: [], tutorial: null, guide: null }); break
      case 'tutorial': await startTutorial(); break
      case 'language': { const l = useLangStore.getState(); l.setLang(l.lang === 'pt' ? 'en' : 'pt'); break }
      case 'undo': undo(); break
      case 'arrange': set({ view: 'model', dialog: null }); await organize(); break
      case 'studio': set({ studio: true, dialog: null }); break
      case 'save': exportProject()
    }
}
