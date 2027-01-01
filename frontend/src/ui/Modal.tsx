import { CircleHelp, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { useT } from '../i18n.ts'
import { useUi } from '../state/ui.ts'
import { Guarded } from './Crash.tsx'
import { TrailButtons } from './TrailButtons.tsx'
import { GuidePanel } from '../guide/Guide.tsx'
import { HintPlace } from '../hint/Balloon.tsx'
import type { GuideForm } from '../guide/steps.ts'

const FieldHelp = lazy(() => import('../chat/FieldHelp.tsx').then((m) => ({ default: m.FieldHelp })))
/** As janelas com campos que pedem explicação. */
const explained = ['bootstrap', 'predict', 'sample', 'settings', 'analysis', 'data-analysis']

/** Janela de diálogo padrão: título, conteúdo e rodapé de ações. */
export function Modal({
  title, lead, children, footer, wide, onClose, form,
}: {
  title: string
  lead?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean | 'full'
  onClose?: () => void
  /** O que a janela pede, para a análise guiada acompanhar. */
  form?: GuideForm
}) {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const dialog = useUi((s) => s.dialog)
  const place = dialog && explained.includes(dialog.id) ? `janela:${dialog.id}${'analysis' in dialog ? `:${dialog.analysis}` : ''}` : null
  const [help, setHelp] = useState(false)
  const close = () => {
    onClose?.()
    set({ dialog: null })
  }
  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className={`modal ${wide ? 'wide' : ''} ${wide === 'full' ? 'full' : ''}`} {...(lead ? {} : { 'aria-describedby': undefined })}>
          <header>
            <TrailButtons />
            <Dialog.Title>{title}</Dialog.Title>
            {place ? <button className="tool field-help-open" aria-label={t('O que é cada campo', 'What each field is')} aria-expanded={help} onClick={() => setHelp(!help)}><CircleHelp /><span>{t('O que é cada campo', 'What each field is')}</span></button> : null}
            <Dialog.Close className="tool icon" aria-label={t('Fechar', 'Close')}><X /></Dialog.Close>
          </header>
          {lead ? <Dialog.Description asChild><div className="modal-lead">{lead}</div></Dialog.Description> : null}
          {place && help ? <Guarded t={t}><Suspense><FieldHelp place={place} /></Suspense></Guarded> : null}
          <GuidePanel form={form} />
          <div className="modal-body">{children}</div>
          <HintPlace inside />
          {footer ? <footer>{footer}</footer> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
