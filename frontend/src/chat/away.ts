import { create } from 'zustand'
import { translator, useLangStore } from '../i18n.ts'
import { useAnalysis } from '../state/analysis.ts'
import { sessionStore } from '../state/browserStore.ts'
import { useProject, type Project } from '../state/project.ts'
import { deleteProject } from '../state/storage.ts'
import { visit, type Place } from '../state/trail.ts'
import { useUi } from '../state/ui.ts'
import { useChat } from './store.ts'

/** De onde a pessoa saiu e em que exemplo está. Vale também depois de recarregar. */
export interface Away { from: Place; example: string; of: string; topic: string }
const KEY = 'mandu.exemplo'
function kept(): Away | null {
  try { return JSON.parse(sessionStore.get(KEY) ?? 'null') as Away | null } catch { return null }
}
export const useAway = create<{ away: Away | null; busy: boolean }>(() => ({ away: kept(), busy: false }))
export function keepAway(away: Away | null): void {
  sessionStore.set(KEY, JSON.stringify(away))
  useAway.setState({ away })
}

/** O exemplo da conversa está aberto agora; quem abre outro projeto por conta própria encerra o passeio. */
export function useInExample(): boolean {
  const id = useProject((s) => s.project?.id)
  return useAway((s) => !!s.away && s.away.example === id)
}

/** O exemplo como foi aberto, e quantas análises a própria conversa fez nele. */
let opened: Project | null = null
let runs = 0
let last: Project | null = null
export const startedWith = (p: Project | null) => { opened = p; last = p; runs = 0 }
export const countRun = () => { runs++ }
useProject.subscribe((s) => { if (s.project && s.project.id === opened?.id) last = s.project })

/** Um exemplo em que ninguém mexeu não fica em Meus projetos. */
export function discard(): void {
  const same = (['name', 'models', 'dataset', 'settings', 'cover', 'console', 'studio'] as const).every((k) => last?.[k] === opened?.[k])
  if (opened && last && same && (last.dataRuns?.length ?? 0) <= runs) void deleteProject(opened.id)
  startedWith(null)
}

/** Espera os números do modelo aberto. Falso se ele ainda não pode ser calculado. */
export async function estimated(): Promise<boolean> {
  for (let i = 0; i < 1200; i++) {
    const { input, estimate, failure } = useAnalysis.getState()
    if (input ? failure?.key === input.key : i > 10) return false
    if (input && estimate?.key === input.key) return true
    await new Promise((f) => setTimeout(f, 50))
  }
  return false
}

/** Volta ao projeto de antes, na mesma tela, e a conversa segue do mesmo assunto. */
export async function goHome(): Promise<void> {
  const { away, busy } = useAway.getState()
  if (!away || busy) return
  const t = translator(useLangStore.getState().lang)
  if (!(await visit(away.from).catch(() => false))) {
    useUi.getState().toast(t('Não encontrei o seu projeto neste navegador. Procure em Meus projetos.', 'I could not find your project in this browser. Look in My projects.'), 'error')
    return
  }
  discard()
  keepAway(null)
  if (!useUi.getState().chat) return
  // A conversa fala dos números da pessoa: eles precisam estar de volta.
  if (away.from.project) await estimated()
  useChat.setState({ pending: { label: away.from.project ? t('Voltar ao meu projeto', 'Back to my project') : t('Voltar ao início', 'Back to the start'), ask: { topic: away.topic, intent: 'oque', way: 'home' } } })
}
