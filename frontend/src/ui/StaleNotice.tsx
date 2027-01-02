import { RefreshCw } from 'lucide-react'
import { useMemo } from 'react'
import { useT } from '../i18n.ts'
import { useAnalysis, useResults } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { listed } from '../report/slow.ts'
import { recalcAll, staleOf } from '../state/recalc.ts'

/** Depois de trocar os dados, um botão só refaz o que ficou para trás. */
export function StaleNotice({ least = 1, code = false }: { /** Com menos que isto, a própria tela já oferece o botão. */ least?: number; /** Na janela do código R: diz o que não entrou no script. */ code?: boolean }) {
  const { t } = useT()
  const project = useProject((s) => s.project)
  const results = useResults()
  const busy = useAnalysis((s) => !!s.job)
  // O script sempre traz o bootstrapping, mesmo sem resultado na tela.
  const list = useMemo(() => (project ? staleOf(project, results, t).filter((s) => !code || s.title !== 'Bootstrapping') : []), [project, results, t, code])
  if (list.length < least) return null
  const names = listed(list.map((s) => s.title), t)
  if (code)
    return (
      <p className="notice warning stale">
        <span>{list.length === 1
          ? t(`Ficou de fora do código: ${names}. Algo mudou depois do cálculo, e o resultado não vale mais. Recalcule para incluir.`, `Left out of the code: ${names}. Something changed after the calculation, and the result no longer applies. Recalculate to include it.`)
          : t(`Ficaram de fora do código: ${names}. Algo mudou depois do cálculo, e os resultados não valem mais. Recalcule para incluir.`, `Left out of the code: ${names}. Something changed after the calculation, and the results no longer apply. Recalculate to include them.`)}</span>
        <button className="button" disabled={busy} onClick={() => void recalcAll(list)}><RefreshCw />{busy ? t('Calculando…', 'Calculating…') : t('Recalcular e incluir', 'Recalculate and include')}</button>
      </p>
    )
  return (
    <p className="notice stale">
      <span>{list.length === 1
        ? t(`${list[0].title}: o resultado é de antes da última mudança e não vale mais.`, `${list[0].title}: the result is from before the last change and no longer applies.`)
        : t(`${list.length} análises são de antes da última mudança e não valem mais.`, `${list.length} analyses are from before the last change and no longer apply.`)}</span>
      <button className="button" disabled={busy} onClick={() => void recalcAll(list)}><RefreshCw />{t('Recalcular tudo', 'Recalculate all')}</button>
    </p>
  )
}
