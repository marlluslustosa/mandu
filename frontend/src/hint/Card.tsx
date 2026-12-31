import { X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useFacts } from '../chat/facts.ts'
import { canGo, goTo } from '../chat/go.ts'
import { useChat } from '../chat/store.ts'
import { guideMine } from '../guide/start.ts'
import { useT } from '../i18n.ts'
import { useResults } from '../state/analysis.ts'
import { draftKey, draftOf, keepDraft } from '../state/drafts.ts'
import { useModel, useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { useIssues } from '../ui/CalculateButton.tsx'
import { tipFor, type Offer } from './screens.ts'
import { useHint, type CardProps } from './store.ts'

/** O que a pessoa vê na janela: os lugares vazios e se o botão principal já acendeu. */
function look() {
  const modal = document.querySelector('.modal')
  const empty = [...(modal?.querySelectorAll<HTMLElement>('[data-field]') ?? [])].filter((f) => {
    const select = f.querySelector('select')
    return select ? !select.value : !f.querySelector('input:checked')
  }).map((f) => f.dataset.field!)
  return { waiting: !!modal?.querySelector('footer .primary:disabled'), empty, loaded: !!modal && !modal.querySelector('.dropzone') }
}

export function HintCard({ of, inside }: CardProps) {
  const { t, lang } = useT()
  const facts = useFacts()
  const dataset = useProject((s) => s.project?.dataset ?? null)
  const model = useModel() ?? null
  const results = useResults()
  const issues = useIssues()
  const { hide, turn } = useHint()
  const [open, setOpen] = useState(false)
  const [shown] = useState(look)
  const tip = useMemo(() => tipFor(of, { lang, facts, dataset, model, results, issues, shown }), [of, lang, facts, dataset, model, results, issues, shown])
  useEffect(() => { if (!tip) hide() }, [tip, hide])
  if (!tip) return null

  const press = (o: Offer) => {
    const { set } = useUi.getState()
    if ('explain' in o) {
      // Dentro de uma janela, sair para a conversa faria perder de vista o que se preenchia.
      if (inside) { setOpen(true); return }
      useChat.getState().add(o.label, { text: tip.more, buttons: tip.then })
      set({ chat: true })
    } else if ('ask' in o) {
      useChat.setState({ pending: o })
      set({ chat: true, dialog: null })
    } else if ('chat' in o) set({ chat: true })
    else if ('guide' in o) guideMine(o.guide, false)
    else if ('pick' in o) set({ view: 'model', selection: [o.pick], side: 'properties' })
    else {
      if (o.roles && 'run' in o.go) {
        const key = draftKey(o.go.run)
        // O que a pessoa já tinha escolhido nesta janela vale mais que o palpite.
        if (key && draftOf(key) === undefined) keepDraft(key, { roles: o.roles })
      }
      if (useUi.getState().studio) set({ studio: false })
      void goTo(o.go)
    }
    hide('used')
  }
  const offers = tip.offers.filter((o) => (!('go' in o) || canGo(o.go, facts.open, facts.data)) && !(open && 'explain' in o) && (!('explain' in o) || tip.more.length))
  const List = tip.steps ? 'ol' : 'ul'
  return (
    <aside className="hint-card" aria-label={t('Ajuda do Mandu', 'Help from Mandu')} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); hide('closed') } }}>
      <img src="mandu.svg" alt="" />
      <div>
        <h2>{of === 'procura' ? t('Procurando alguma coisa?', 'Looking for something?') : t('Quer uma ajuda nesta tela?', 'Would you like some help on this screen?')}</h2>
        <p>{tip.text}</p>
        {open ? <List>{tip.more.map((x) => <li key={x}>{x}</li>)}</List> : null}
        <div className="hint-offers">{offers.map((o, i) => <button key={o.label} className={`button small ${i || inside ? '' : 'primary'}`} onClick={() => press(o)}>{o.label}</button>)}</div>
        <button className="link hint-off" onClick={() => { turn(false); useUi.getState().toast(t('O balão de ajuda não aparece mais. Para trazê-lo de volta, use o menu Ajuda.', 'The help balloon no longer appears. To bring it back, use the Help menu.')) }}>{t('Não mostrar mais', 'Do not show again')}</button>
      </div>
      <button className="tool icon small" aria-label={t('Fechar ajuda', 'Close help')} onClick={() => hide('closed')}><X /></button>
    </aside>
  )
}
