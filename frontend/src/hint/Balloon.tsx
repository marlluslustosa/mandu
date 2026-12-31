import { useEffect, useRef } from 'react'
import { useAnalysis, useResults } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { useIssues } from '../ui/CalculateButton.tsx'
import { patience, placeOf } from './place.ts'
import { alreadySeen, useHint } from './store.ts'

const SIGNS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const
/** Abrir e fechar esta quantidade de janelas em um minuto, sem mudar nada, é sinal de procura. */
const TRIES = 3
/** Um menu aberto, um gráfico em tela cheia ou o passo a passo do R: a pessoa está no meio de algo. */
const occupied = () => document.hidden || !!document.querySelector('[role="menu"], .popover, .chart.is-full, .st-steps')

/** Percebe que a pessoa parou, ou que procura algo, e chama o balão. Não desenha nada. */
export function HintWatch() {
  const { studio, dialog, view, dataTab, section, chat, tutorial, guide } = useUi()
  const project = useProject((s) => s.project)
  const busy = useAnalysis((s) => !!s.job)
  const calculated = !!useResults().estimate
  const blocked = useIssues().some((i) => i.level === 'error')
  const on = useHint((s) => s.on)
  const accompanied = chat || tutorial !== null || !!guide || busy
  const place = !on || accompanied ? null : placeOf({ project, studio, dialog, view, dataTab, section, blocked, calculated })

  const last = useRef(0)
  useEffect(() => {
    if (useHint.getState().of && useHint.getState().of !== 'procura') useHint.getState().hide()
    if (!place) { useHint.getState().hide(); return }
    let alive = true
    last.current = Date.now()
    let at = [0, 0]
    // O navegador repete o movimento quando a página muda sob o cursor parado, e a mesa treme: nada disso é mexer.
    const touch = (e?: Event) => {
      if (e?.type === 'pointermove') {
        const { screenX: x, screenY: y } = e as PointerEvent
        if (Math.abs(x - at[0]) + Math.abs(y - at[1]) < 4) return
        at = [x, y]
      }
      last.current = Date.now()
    }
    for (const s of SIGNS) addEventListener(s, touch, { capture: true, passive: true })
    const timer = setInterval(() => {
      if (occupied()) return touch()
      const { of, quiet, show } = useHint.getState()
      if (of || Date.now() < quiet || Date.now() - last.current < patience(place) || alreadySeen(place)) return
      touch()
      // Sem internet, a parte que falta pode não chegar: o balão só não aparece.
      import('./Card.tsx').then((m) => { if (alive && !useHint.getState().of) show(place, m.HintCard) }, () => {})
    }, 1000)
    return () => {
      alive = false
      clearInterval(timer)
      for (const s of SIGNS) removeEventListener(s, touch, { capture: true })
    }
  }, [place])

  // Janelas abertas e fechadas sem que nada mude no projeto.
  const tries = useRef<number[]>([])
  const state = useRef({ dialog: false, work: '' })
  const work = project ? [project.id, project.dataset?.revision, project.dataRuns?.length, project.models.map((m) => `${m.constructs.length}/${m.paths.length}`).join()].join('|') : ''
  useEffect(() => {
    const before = state.current
    state.current = { dialog: !!dialog, work }
    if (before.work !== work) tries.current = []
    else if (before.dialog && !dialog) tries.current = [...tries.current.filter((at) => Date.now() - at < 60_000), Date.now()]
    if (dialog || !on || accompanied || studio || tries.current.length < TRIES || alreadySeen('procura')) return
    let alive = true
    const id = setTimeout(() => {
      tries.current = []
      import('./Card.tsx').then((m) => { if (alive) useHint.getState().show('procura', m.HintCard) }, () => {})
    }, 1200)
    return () => { alive = false; clearTimeout(id) }
  }, [dialog, work, on, accompanied, studio])

  // Um clique fora diz que a pessoa seguiu o caminho dela.
  const of = useHint((s) => s.of)
  useEffect(() => {
    if (!of) return
    const away = (e: MouseEvent) => { if (!(e.target as Element | null)?.closest?.('.hint-card')) useHint.getState().hide() }
    document.addEventListener('click', away, true)
    return () => document.removeEventListener('click', away, true)
  }, [of])
  return null
}

/** O lugar do balão: uma vez na tela e uma vez em cada janela. */
export function HintPlace({ inside = false }: { inside?: boolean }) {
  const { of, Card } = useHint()
  const windowed = useUi((s) => !!s.dialog)
  const studio = useUi((s) => s.studio)
  return (
    <div className={`hint-place ${inside ? 'is-inside' : studio ? 'is-studio' : ''}`} aria-live="polite">
      {of && Card && windowed === inside ? <Card key={of} of={of} inside={inside || studio} /> : null}
    </div>
  )
}
