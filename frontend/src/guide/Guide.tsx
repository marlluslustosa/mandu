import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useFits } from '../dialogs/useFits.ts'
import { describe } from '../dialogs/topics.ts'
import { useT } from '../i18n.ts'
import { idOf, type Key } from '../data/recipes.ts'
import { useAnalysis, useResults } from '../state/analysis.ts'
import { useModel, useProject } from '../state/project.ts'
import { useUi, type DialogId } from '../state/ui.ts'
import { useIssues } from '../ui/CalculateButton.tsx'
import { frameOf, useLook } from '../ui/look.ts'
import { storedOf } from './keep.ts'
import { planOf } from './plan.ts'
import { guideMine, resultsOf } from './start.ts'
import { guideSteps, targets, type GuideForm, type GuideStep } from './steps.ts'

/** Janelas em que o guia acompanha; nas outras, ele espera. */
const WITH: DialogId['id'][] = ['import', 'data-more', 'data-analysis', 'more', 'analysis', 'bootstrap', 'predict', 'sample', 'analysis-report', 'fromData', 'newConstruct']

/** Navegadores de 2022 não têm `checkVisibility`, e alguns dão tamanho ao que está dentro de um bloco fechado. */
const seen = (e: Element) => ('checkVisibility' in e ? e.checkVisibility() : (e as Element).getClientRects().length > 0 && !(e as Element).closest('details:not([open]) > :not(summary)'))
const locate = (s: GuideStep) => {
  if (!s.target) return null
  // Num menu, vale o item; se ainda não abriu, o submenu e, antes dele, o nome na barra.
  const on = s.path ? [...s.path.at].reverse() : [s.on ?? '']
  for (const q of targets[s.target]) for (const o of on) for (const e of document.querySelectorAll(q.replaceAll('{}', o))) if (seen(e)) return e
  return null
}
/** Marca na tela o lugar de que o passo fala. O alvo pode surgir depois, como um item de menu, e por isso é procurado de novo. */
function useHighlight(step: GuideStep | undefined) {
  const id = step && `${step.id}${step.target}${step.on}${step.path?.at.at(-1)}`
  const now = useRef(step)
  useEffect(() => { now.current = step })
  useEffect(() => {
    let last: Element | null = null
    const look = () => {
      const e = now.current ? locate(now.current) : null
      if (e === last && (!e || e.hasAttribute('data-guide-on'))) return
      last?.removeAttribute('data-guide-on')
      e?.setAttribute('data-guide-on', '')
      // No desenho, rolar tiraria a tela do lugar.
      if (e && e !== last && !e.closest('.canvas')) e.scrollIntoView({ block: e.getBoundingClientRect().height > innerHeight * 0.6 ? 'start' : 'nearest' })
      last = e
    }
    const timer = setInterval(look, 200)
    look()
    return () => { clearInterval(timer); last?.removeAttribute('data-guide-on') }
  }, [id])
}

function Panel({ form, inside }: { form?: GuideForm; inside?: boolean }) {
  const { t } = useT()
  const { set, view, dataTab, section, dialog, selection } = useUi()
  const look = useLook((s) => frameOf(s.look))
  const g = useUi((s) => s.guide)!
  const project = useProject((s) => s.project)
  const model = useModel() ?? null
  const results = useResults()
  const busy = useAnalysis((s) => !!s.job)
  const error = useIssues().find((i) => i.level === 'error')?.message
  const fits = useFits()
  const id = idOf(g.key)
  const data = g.key.startsWith('data:')
  const steps = guideSteps(g, { revision: project?.dataset?.revision, model, look, view, rows: dataTab === 'rows', section, dialog, selection, busy, error, results: resultsOf(g.key, project, results), fits: data || fits(id) }, t, form)
  const at = steps.findIndex((s) => !s.done)
  const step: GuideStep | undefined = steps[at]
  // A pessoa abriu a janela de outra análise: o guia pode seguir com ela.
  const other: Key | null = !dialog || g.recipe ? null
    : dialog.id === 'data-analysis' && `data:${dialog.analysis}` !== g.key ? `data:${dialog.analysis}`
      : dialog.id === 'analysis' && `model:${dialog.analysis}` !== g.key ? `model:${dialog.analysis}` : null
  const strange = !!dialog && (dialog.id === 'data-analysis' || dialog.id === 'analysis') && !steps.some((s) => s.id === 'start' && s.done) && `${dialog.id === 'analysis' ? 'model' : 'data'}:${dialog.analysis}` !== g.key
  useHighlight(strange ? undefined : step)

  const read = (...ids: string[]) => set({ guide: { ...g, seen: [...g.seen, ...ids] } })
  const right = step?.field?.right
  const wrong = useRef<string>(undefined)
  useEffect(() => {
    if (!step?.field) return
    if (!right) { wrong.current = step.id; return }
    // Já estava certo ao chegar: a pessoa lê e continua quando quiser.
    if (wrong.current !== step.id) return
    const timer = setTimeout(() => { wrong.current = undefined; const now = useUi.getState().guide; if (now) set({ guide: { ...now, seen: [...now.seen, step.id] } }) }, 900)
    return () => clearTimeout(timer)
  }, [step?.id, step?.field, right, set])

  const header = (small: string) => (
    <header>
      <small>{small}</small>
      <button className="tool icon small" aria-label={t('Sair da análise guiada', 'Leave the guided analysis')} onClick={() => set({ guide: null })}><X /></button>
    </header>
  )
  const box = (children: React.ReactNode) => <aside className={inside ? 'coach' : 'tutorial coach'} aria-label={t('Análise guiada', 'Guided analysis')} aria-live="polite">{children}</aside>
  const planned = !g.recipe && !!planOf(project).length
  const another = <button className="button" onClick={() => set({ dialog: { id: 'guide' } })}>{t('Escolher outra pergunta', 'Choose another question')}</button>
  if (strange) return box(<>
    {header(t('Análise guiada', 'Guided analysis'))}
    <h2>{t('Esta é outra análise', 'This is another analysis')}</h2>
    <p>{t(`O guia está em “${describe(g.key, t).question}”. Cancele esta janela para voltar a ele.`, `The guide is on “${describe(g.key, t).question}”. Cancel this window to go back to it.`)}</p>
    {other ? <footer><button className="button" onClick={() => set({ guide: { ...g, key: other, before: storedOf(other, project), seen: g.seen.filter((x) => x === 'look') } })}>{t('Seguir com esta', 'Continue with this one')}</button></footer> : null}
  </>)
  if (!step) return box(<>
    {header(t('Análise guiada', 'Guided analysis'))}
    <h2>{t('Pronto!', 'Done!')}</h2>
    <p>{g.recipe
      ? t('Você fez a análise do começo ao fim. Para a sua pesquisa, os passos são os mesmos.', 'You did the analysis from beginning to end. For your research, the steps are the same.')
      : t('Você fez a análise do começo ao fim. O projeto fica salvo neste navegador, em Meus projetos.', 'You did the analysis from beginning to end. The project stays saved in this browser, in My projects.')}</p>
    <footer>
      {planned ? <button className="button primary" onClick={() => set({ guide: null, plan: true })}>{t('Voltar ao roteiro', 'Back to the roadmap')}</button> : another}
      {g.recipe ? <button className="button" onClick={() => guideMine(g.key, true)}>{t('Fazer com os meus dados', 'Do it with my data')}</button> : null}
      {planned ? null : <button className="button primary" onClick={() => set({ guide: null })}>{t('Concluir', 'Finish')}</button>}
    </footer>
  </>)
  const back = steps[at - 1]?.manual && g.seen.includes(steps[at - 1].id) ? steps[at - 1].id : null
  return box(<>
    {header(t(`Passo ${at + 1} de ${steps.length}`, `Step ${at + 1} of ${steps.length}`))}
    <h2>{step.title}</h2>
    <p>{step.text}</p>
    <footer>
      {back ? <button className="button" onClick={() => set({ guide: { ...g, seen: g.seen.filter((x) => x !== back) } })}>{t('Voltar', 'Back')}</button> : null}
      {step.stuck || step.field?.none ? another : null}
      {step.field?.fill && !right ? <button className="button" onClick={step.field.fill}>{t('Marcar por mim', 'Do it for me')}</button> : null}
      {step.id === 'export' ? <button className="button" onClick={() => read('export', 'write')}>{t('Agora não', 'Not now')}</button> : null}
      {step.manual ? <button className="button primary" disabled={step.blocked} onClick={() => read(step.id)}>{t('Continuar', 'Continue')}</button> : null}
    </footer>
  </>)
}

/** Dentro de uma janela: a página de trás não recebe cliques enquanto ela está aberta. */
export function GuidePanel({ form }: { form?: GuideForm }) {
  const on = useUi((s) => !!s.guide && !!s.dialog && WITH.includes(s.dialog.id))
  return on ? <Panel form={form} inside /> : null
}
/** Na página, quando não há janela aberta. */
export function GuideCard() {
  const on = useUi((s) => !!s.guide && !s.dialog)
  return on ? <Panel /> : null
}
