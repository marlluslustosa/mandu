import { translator, useLangStore } from '../i18n.ts'
import { dataDefinition, runSection } from '../stats/index.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { groupsOf } from '../stats/scope.ts'
import type { DataOptions } from '../stats/types.ts'
import { cancels } from './analysis.ts'
import { runData } from './dataRuns.ts'
import { useProject } from './project.ts'
import { useUi } from './ui.ts'

/** Calcula uma análise, ou uma para cada grupo de `split`, e abre o resultado. Diz se saiu algum. */
export async function launch(id: DataAnalysisId, options: DataOptions, { split, run }: { split?: string; run?: string } = {}): Promise<boolean> {
  const t = translator(useLangStore.getState().lang)
  const { set, toast } = useUi.getState()
  const { name } = dataDefinition(id, t)
  if (split) {
    const [made, out]: [string[], string[]] = [[], []]
    const { count } = cancels
    for (const only of groupsOf(useProject.getState().project!.dataset!, split)) {
      const at = await runData(id, { ...options, only }, undefined, (why) => out.push(`${only.label}: ${why}`))
      if (cancels.count > count) break
      if (at) made.push(at)
    }
    if (made.length) {
      set({ view: 'report', section: runSection(made[0]) })
      toast(t(`${name}: ${made.length} ${made.length === 1 ? 'grupo concluído' : 'grupos concluídos'}.`, `${name}: ${made.length} ${made.length === 1 ? 'group' : 'groups'} finished.`), 'ok')
    }
    if (out.length) toast(t(`Sem resultado em: ${out.join(' ')}`, `No result in: ${out.join(' ')}`), 'error')
    return made.length > 0
  }
  const at = await runData(id, options, run)
  if (!at) return false
  set({ view: 'report', section: runSection(at) })
  toast(t(`${name}: concluído.`, `${name}: finished.`), 'ok')
  return true
}
