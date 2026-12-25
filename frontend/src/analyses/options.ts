import { numericColumn } from '../model/toEngine.ts'
import type { Dataset, Model, Settings } from '../model/types.ts'
import type { AnalysisId } from './compute.ts'
import { clusterOf, descriptors, membership } from './groupings.ts'
import type { GroupsOptions } from './groups.ts'
import { rivalsOf } from './rivals.ts'

/** Junta às opções da janela o que o cálculo precisa dos dados. O grupo de cada linha só viaja para o cálculo: as opções guardadas trazem a coluna. */
export function completeOptions(id: AnalysisId, o: Record<string, unknown>, dataset: Dataset, model: Model, models: Model[], settings: Settings): Record<string, unknown> {
  if (id === 'groups' || id === 'invariance') return { ...o, member: membership(dataset, o as unknown as GroupsOptions) }
  if (id === 'fimix' || id === 'pos' || id === 'tree') return { ...o, columns: descriptors(dataset, new Set(model.constructs.flatMap((c) => c.items))) }
  if (id === 'nested') return { ...o, member: clusterOf(dataset, String(o.column)) }
  if (id === 'redundancy') return { ...o, values: numericColumn(dataset, String(o.column)) }
  if (id === 'models') return { ...o, name: model.name, rivals: rivalsOf(model, models, dataset, settings) }
  return o
}
