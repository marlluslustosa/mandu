import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { useT } from '../i18n.ts'
import { useUi } from '../state/ui.ts'
import { TrailButtons } from './TrailButtons.tsx'
import { GuidePanel } from '../guide/Guide.tsx'
import { HintPlace } from '../hint/Balloon.tsx'
import type { GuideForm } from '../guide/steps.ts'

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
            <Dialog.Close className="tool icon" aria-label={t('Fechar', 'Close')}><X /></Dialog.Close>
          </header>
          {lead ? <Dialog.Description asChild><div className="modal-lead">{lead}</div></Dialog.Description> : null}
          <GuidePanel form={form} />
          <div className="modal-body">{children}</div>
          <HintPlace inside />
          {footer ? <footer>{footer}</footer> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
