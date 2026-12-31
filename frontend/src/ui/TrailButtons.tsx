import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useT } from '../i18n.ts'
import { goBack, goForward, useTrail } from '../state/trail.ts'

/** Voltar à última tela ou janela, e avançar de novo. Fica na barra do alto e no alto de cada janela. */
export function TrailButtons() {
  const { t } = useT()
  const { at, top } = useTrail()
  const [back, next] = [t('Voltar à tela ou janela anterior', 'Back to the previous screen or window'), t('Avançar de novo', 'Forward again')]
  return (
    <div className={`trail ${at > 0 || at < top ? '' : 'is-idle'}`} role="group" aria-label={t('Voltar e avançar', 'Back and forward')}>
      <button type="button" className="tool icon" onClick={goBack} disabled={at === 0} aria-label={back} title={`${back} (Alt ←)`}><ArrowLeft /></button>
      <button type="button" className="tool icon" onClick={goForward} disabled={at >= top} aria-label={next} title={`${next} (Alt →)`}><ArrowRight /></button>
    </div>
  )
}
