import { useMemo } from 'react'
import { useT } from '../i18n.ts'
import { termsAt } from './glossary.ts'

/** O que é cada campo da janela aberta, ali mesmo: sair para a conversa faria perder de vista o que se preenchia. */
export function FieldHelp({ place }: { place: string }) {
  const { t, lang } = useT()
  const terms = useMemo(() => termsAt(place, undefined, lang), [place, lang])
  return (
    <section className="field-help" aria-label={t('O que é cada campo', 'What each field is')}>
      <p>{t('Toque em um campo para saber o que ele faz.', 'Tap a field to learn what it does.')}</p>
      {terms.map((x) => <details key={x.label} name="field-help"><summary>{x.label}</summary><p>{x.says}</p></details>)}
    </section>
  )
}
