import { useMemo } from 'react'
import { fitsCbsem } from '../analyses/cbsem.ts'
import { fitsPlausibility } from '../analyses/plausibility.ts'
import { clusters } from '../analyses/groupings.ts'
import { triples } from '../analyses/pcm.ts'
import { outcomesOf } from '../analyses/qca.ts'
import { useAnalysis } from '../state/analysis.ts'
import { useModel, useProject } from '../state/project.ts'

/** Constructos formativos com indicadores e colunas numéricas que estão fora do modelo. */
export function useRedundancy() {
  const dataset = useProject((s) => s.project?.dataset ?? null)
  const model = useModel()
  const input = useAnalysis((s) => s.input)
  return useMemo(() => {
    const used = new Set(model?.constructs.flatMap((c) => c.items))
    return {
      constructs: (input?.spec.constructs ?? []).filter((c) => c.mode === 'B' && c.items.length > 1 && c.items[0].startsWith('x')).map((c) => ({ id: c.id, name: input!.label[c.id] })),
      columns: dataset?.columns.filter((c) => c.kind === 'number' && !used.has(c.name)).map((c) => c.name) ?? [],
    }
  }, [dataset, model, input])
}

export function useClusters() {
  const dataset = useProject((s) => s.project?.dataset ?? null)
  const model = useModel()
  return useMemo(() => (dataset ? clusters(dataset, new Set(model?.constructs.flatMap((c) => c.items))) : []), [dataset, model])
}

export function useOutcomes() {
  const input = useAnalysis((s) => s.input)
  return useMemo(() => (input ? outcomesOf(input.spec).map((id) => ({ id, name: input.label[id] })) : []), [input])
}

/** Diz se uma análise do modelo serve ao que está desenhado e aos dados. */
export function useFits(): (id: string) => boolean {
  const formative = useRedundancy().constructs.length > 0
  const clustered = useClusters().length > 0
  const factors = useAnalysis((s) => !!s.input && fitsCbsem(s.input.spec))
  const near = useAnalysis((s) => !!s.input && fitsPlausibility(s.input.spec))
  const combined = useOutcomes().length > 0
  const mediated = useAnalysis((s) => !!s.input && triples(s.input.spec).length > 0)
  return (id) => (id !== 'redundancy' || formative) && (id !== 'nested' || clustered) && (id !== 'pcm' || mediated) && (id !== 'qca' || combined) && ((id !== 'cbsem' && id !== 'invariance') || factors) && (id !== 'plausibility' || near)
}
