import { useMemo } from 'react'
import { useT, translator } from '../i18n.ts'
import { buildReport } from '../report/build.ts'
import { reportFacts } from '../report/facts.ts'
import { useResults } from '../state/analysis.ts'
import { useModel, useProject } from '../state/project.ts'
import { dataReport, runSection } from '../stats/index.ts'
import { useIssues } from '../ui/CalculateButton.tsx'
import type { Facts } from './numbers.ts'

/** O que está aberto agora, lido do mesmo lugar que o Relatório. */
export function useFacts(): Facts {
  const { lang } = useT()
  const model = useModel()
  const project = useProject((s) => s.project)
  const results = useResults()
  const issues = useIssues()
  return useMemo(() => {
    const dataset = project?.dataset ?? null
    const ready = !!(model && dataset && results.input && results.estimate)
    const own = ready ? buildReport({ model, facts: reportFacts(model, dataset, results.input!), settings: project!.settings, results, lang }) : { sections: [], missing: [] }
    const runs = project?.dataRuns ?? []
    const free = dataReport(runs, dataset, translator(lang))
    return {
      open: !!project, data: !!dataset, dataset, constructs: model?.constructs.length ?? 0, calculated: ready,
      issues: issues.filter((i) => i.level === 'error').map((i) => i.message),
      sections: [...own.sections, ...free.sections], missing: [...own.missing, ...free.missing],
      runs: runs.map((r) => ({ analysis: r.id, section: runSection(r.uid) })),
    }
  }, [model, project, results, issues, lang])
}
