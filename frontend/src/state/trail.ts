import { create } from 'zustand'
import { record } from '../audit/record.ts'
import { validate } from '../model/validate.ts'
import { sessionStore } from './browserStore.ts'
import { currentModel, useProject } from './project.ts'
import { readPlace } from './screen.ts'
import { loadProject } from './storage.ts'
import { firstScreen, useUi, type DialogId, type Screen } from './ui.ts'

/**
 * Voltar e avançar entre telas e janelas. Cada lugar vira uma página do histórico
 * do navegador: os botões da ferramenta, o Voltar do navegador e o do celular
 * andam pelo mesmo caminho, que continua valendo depois de recarregar.
 */
export interface Place extends Partial<Pick<Screen, 'view' | 'calculate' | 'section' | 'dataTab'>> {
  project: string | null
  dialog: DialogId | null
  studio: boolean
  /** No celular, o painel de perguntas cobre a tela inteira. */
  chat?: boolean
}
interface Mark { mandu: { at: number; place: Place } }

const TOP = 'mandu.trilha'
export const useTrail = create<{ at: number; top: number }>(() => ({ at: 0, top: 0 }))
export const goBack = () => history.back()
export const goForward = () => history.forward()

const covers = () => matchMedia('(max-width: 760px)').matches

/** Janelas que abrem sem nenhum projeto. */
const anywhere = new Set<DialogId['id']>(['import', 'examples', 'guide', 'videos', 'help', 'smartpls', 'stata', 'shortcuts', 'about', 'offline', 'mandu', 'projects', 'sample', 'local'])
const needData = new Set<DialogId['id']>(['tidy', 'prepare', 'data-more', 'data-analysis', 'fromData'])
const needModel = new Set<DialogId['id']>(['bootstrap', 'predict', 'analysis', 'more', 'verify'])

/** A janela ainda faz sentido no projeto aberto. */
export function stillOpens(d: DialogId | null): boolean {
  if (!d) return true
  // Depende do que estava sendo arrastado.
  if (d.id === 'newConstruct') return false
  const { project } = useProject.getState()
  if (!project) return anywhere.has(d.id)
  if (needData.has(d.id) && !project.dataset) return false
  if (d.id === 'tidy' && project.dataset?.matrix) return false
  if (d.id === 'data-analysis' && d.run) return !!project.dataRuns?.some((r) => r.uid === d.run)
  if (d.id === 'replica' && !project.replica) return false
  const model = currentModel()
  if ((d.id === 'versions' || d.id === 'figure') && !model?.constructs.length) return false
  if (needModel.has(d.id) || (d.id === 'rcode' && !project.dataRuns?.length)) return !!model && !validate(model, project.dataset, (pt) => pt, project.settings).some((i) => i.level === 'error')
  return true
}

/** Onde o usuário está agora. Só entra o que muda o que se vê. */
export function here(): Place {
  const s = useUi.getState()
  const project = useProject.getState().project?.id ?? null
  return {
    project, studio: s.studio,
    dialog: s.dialog?.id === 'newConstruct' ? null : s.dialog,
    ...(s.chat && covers() ? { chat: true } : {}),
    ...(project ? {
      view: s.view,
      ...(s.view === 'model' && s.calculate ? { calculate: true } : {}),
      ...(s.view === 'report' ? { section: s.section } : {}),
      ...(s.view === 'data' ? { dataTab: s.dataTab } : {}),
    } : {}),
  }
}
export const samePlace = (a: Place, b: Place): boolean => {
  const flat = (p: Place) => JSON.stringify([p.project, p.dialog, p.studio, !!p.chat, p.view, !!p.calculate, p.section, p.dataTab])
  return flat(a) === flat(b)
}

/** Leva a tela a um lugar já visitado. Falso quando ele não existe mais. */
export async function visit(p: Place): Promise<boolean> {
  const { project, open, close } = useProject.getState()
  if (p.project !== (project?.id ?? null)) {
    // A tela RStudio-like é de um projeto só: fecha aqui e abre de novo com o outro.
    useUi.setState({ studio: false })
    if (!p.project) close()
    else {
      const saved = await loadProject(p.project).catch(() => null)
      if (!saved) return false
      open(saved)
      record({ kind: 'resume' })
    }
    useUi.setState({ tutorial: null, guide: null })
  }
  const run = p.section?.startsWith('data:') ? p.section.slice(5) : undefined
  if (run && !useProject.getState().project?.dataRuns?.some((r) => r.uid === run)) return false
  if (!stillOpens(p.dialog)) return false
  const { project: _project, chat, ...screen } = p
  useUi.setState({
    calculate: firstScreen.calculate, ...screen, connectFrom: null, tool: 'select',
    ...(p.project === project?.id ? {} : { selection: [] }),
    ...(covers() ? { chat: !!chat } : {}),
  })
  return true
}

/** Recarregar não fecha a janela em que se estava. Só depois de restaurar o projeto. */
export function reopenDialog(): void {
  const dialog = readPlace()?.dialog
  if (dialog && stillOpens(dialog)) useUi.setState({ dialog })
}

/** Começa a anotar o caminho. Só depois de restaurar o último projeto. */
export function startTrail(): () => void {
  const mark = () => (history.state as Mark | null)?.mandu
  let { at, place } = mark() ?? { at: 0, place: here() }
  let top = Math.max(at, Number(sessionStore.get(TOP)) || 0)
  if (!mark()) top = at
  /** O usuário fez alguma coisa desde a última página anotada? */
  let acted = false
  /** Um lugar do caminho está sendo aberto: nada do que muda agora é passo novo. */
  let travelling = false
  let queued = false
  const show = () => {
    sessionStore.set(TOP, String(top))
    useTrail.setState({ at, top })
  }
  const write = (how: 'pushState' | 'replaceState') => history[how]({ mandu: { at, place } } satisfies Mark, '')
  const note = () => {
    queued = false
    if (travelling) return
    const now = here()
    if (samePlace(now, place)) return
    place = now
    // A mudança veio sozinha, como o relatório que abre no fim do cálculo: a tela de passagem não vira parada.
    if (acted) top = ++at
    write(acted ? 'pushState' : 'replaceState')
    acted = false
    show()
  }
  // Várias mudanças do mesmo gesto são um passo só.
  const later = () => {
    if (queued || travelling) return
    queued = true
    queueMicrotask(note)
  }
  const act = () => { acted = true }
  const travel = async (e: PopStateEvent) => {
    const to = (e.state as Mark | null)?.mandu
    if (!to) return
    const step = to.at < at ? -1 : 1
    const before = place
    travelling = true
    const found = await visit(to.place).catch(() => false)
    travelling = false
    at = to.at
    place = here()
    acted = false
    show()
    // Uma parada que não existe mais, ou igual à tela de onde se saiu, não prende ninguém: segue adiante.
    if ((!found || samePlace(place, before)) && (step < 0 ? at > 0 : at < top)) history.go(step)
  }
  // Um de cada vez: abrir um projeto demora, e dois Voltar seguidos não podem se atropelar.
  let turn = Promise.resolve()
  const pop = (e: PopStateEvent) => { turn = turn.then(() => travel(e)) }
  place = here()
  write('replaceState')
  show()
  const stops = [useUi.subscribe(later), useProject.subscribe(later)]
  const gestures = ['pointerdown', 'keydown', 'click', 'drop'] as const
  for (const g of gestures) window.addEventListener(g, act, true)
  window.addEventListener('popstate', pop)
  return () => {
    stops.forEach((s) => s())
    for (const g of gestures) window.removeEventListener(g, act, true)
    window.removeEventListener('popstate', pop)
  }
}
