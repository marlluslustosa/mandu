import type { AnalysisId } from '../analyses/index.ts'
import { definitionOf } from '../analyses/index.ts'
import { analysisIds } from '../analyses/compute.ts'
import type { BootstrapOptions } from '../core/summary.ts'
import { translator, useLangStore, type T } from '../i18n.ts'
import { dataKey } from '../stats/columns.ts'
import { isDataAnalysis } from '../stats/compute.ts'
import { dataDefinition } from '../stats/index.ts'
import { cancels, runAnalysis, runBootstrap, runPredict, type PredictOptions, type Results } from './analysis.ts'
import { runData } from './dataRuns.ts'
import type { Project } from './project.ts'
import { useUi } from './ui.ts'

/** Um resultado do projeto que os dados, o modelo ou as opções de agora já não sustentam. */
export interface Stale { title: string; /** Colunas que os dados novos não têm. */ lost: string[]; run(): Promise<unknown> }

export function staleOf(p: Project, results: Results, t: T): Stale[] {
  const d = p.dataset
  if (!d) return []
  const there = new Set(d.columns.map((c) => c.name))
  const free = (p.dataRuns ?? []).flatMap((r): Stale[] => {
    const { id, options, uid } = r
    if (!isDataAnalysis(id) || dataKey(d, id, options) === r.key) return []
    return [{ title: dataDefinition(id, t).title(options), lost: [...new Set([...Object.values(options.roles).flat(), ...(options.only ? [options.only.column] : []), ...(options.weight ? [options.weight.column] : [])])].filter((c) => !there.has(c)), run: () => runData(id, options, uid) }]
  })
  // As do modelo precisam de um desenho completo e das opções com que foram feitas.
  const saved = results.input ? p.results[p.activeModel] : undefined
  const { bootstrap, predict, analyses } = saved ?? {}
  return [
    ...free,
    ...(results.staleBootstrap && bootstrap?.options ? [{ title: 'Bootstrapping', lost: [], run: () => runBootstrap(bootstrap.options as unknown as BootstrapOptions) }] : []),
    ...(results.stalePrediction && predict?.options ? [{ title: 'PLSpredict', lost: [], run: () => runPredict(predict.options as unknown as PredictOptions) }] : []),
    ...(results.staleAnalyses ?? []).filter((id): id is AnalysisId => analysisIds.includes(id as AnalysisId) && !!analyses?.[id]?.options)
      .map((id): Stale => ({ title: definitionOf(id, t).name, lost: ['groups', 'invariance', 'nested', 'redundancy'].includes(id) && typeof analyses![id].options!.column === 'string' && !there.has(analyses![id].options!.column as string) ? [analyses![id].options!.column as string] : [], run: () => runAnalysis(id, analyses![id].options!) })),
  ]
}

/** Refaz tudo, um cálculo por vez, com as mesmas escolhas. Cancelar um cancela a fila. */
export async function recalcAll(list: Stale[]): Promise<void> {
  const t = translator(useLangStore.getState().lang)
  const cancelled = cancels.count
  const out: string[] = []
  let done = 0
  for (const s of list) {
    if (s.lost.length) out.push(t(`${s.title} (os dados novos não têm ${s.lost.join(', ')})`, `${s.title} (the new data have no ${s.lost.join(', ')})`))
    else if (await s.run()) done++
    else if (cancels.count > cancelled) return
    else out.push(s.title)
  }
  const { toast } = useUi.getState()
  if (done) toast(done === 1 ? t('1 análise recalculada.', '1 analysis recalculated.') : t(`${done} análises recalculadas.`, `${done} analyses recalculated.`), 'ok')
  if (out.length) toast(t(`Não foi possível recalcular: ${out.join('; ')}.`, `Could not recalculate: ${out.join('; ')}.`), 'error')
}
