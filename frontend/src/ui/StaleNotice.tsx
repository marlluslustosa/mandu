import { RefreshCw } from 'lucide-react'
import { useMemo } from 'react'
import { useT } from '../i18n.ts'
import { useAnalysis, useResults } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { recalcAll, staleOf } from '../state/recalc.ts'

/** Depois de trocar os dados, um botão só refaz o que ficou para trás. */
export function StaleNotice({ least = 1 }: { /** Com menos que isto, a própria tela já oferece o botão. */ least?: number }) {
  const { t } = useT()
  const project = useProject((s) => s.project)
  const results = useResults()
  const busy = useAnalysis((s) => !!s.job)
  const list = useMemo(() => (project ? staleOf(project, results, t) : []), [project, results, t])
  if (list.length < least) return null
  return (
    <p className="notice stale">
      <span>{list.length === 1
        ? t(`${list[0].title}: o resultado é de antes da última mudança e não vale mais.`, `${list[0].title}: the result is from before the last change and no longer applies.`)
        : t(`${list.length} análises são de antes da última mudança e não valem mais.`, `${list.length} analyses are from before the last change and no longer apply.`)}</span>
      <button className="button" disabled={busy} onClick={() => void recalcAll(list)}><RefreshCw />{t('Recalcular tudo', 'Recalculate all')}</button>
    </p>
  )
}
