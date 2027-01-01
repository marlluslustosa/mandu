import { Undo2 } from 'lucide-react'
import { useT } from '../i18n.ts'
import { useUi } from '../state/ui.ts'
import { goHome, useAway, useInExample } from './away.ts'

/** A saída do exemplo aberto pela conversa: fica à vista mesmo com o painel fechado. */
export function AwayCard() {
  const { t } = useT()
  const inside = useInExample()
  const { away, busy } = useAway()
  // Com a conversa aberta, a saída fica nela.
  const chat = useUi((s) => s.chat)
  if (!inside || chat) return null
  const own = !!away!.from.project
  return (
    <section className="away" aria-label={t('Exemplo aberto', 'Example open')}>
      <p>{own ? t('Você está vendo um exemplo. O seu projeto está guardado.', 'You are looking at an example. Your project is safe.') : t('Você está vendo um exemplo.', 'You are looking at an example.')}</p>
      <button className="button small primary" disabled={busy} onClick={() => void goHome()}><Undo2 />{own ? t('Voltar ao meu projeto', 'Back to my project') : t('Voltar ao início', 'Back to the start')}</button>
    </section>
  )
}
