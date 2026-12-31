import { localStore, sessionStore } from './browserStore.ts'
import { keepGuide, keptGuideSchema, type KeptGuide } from '../guide/keep.ts'
import { useProject } from './project.ts'
import { currentScreen, screenSchema, useUi, type DialogId, type Screen } from './ui.ts'

/**
 * Onde o usuário parou: projeto aberto e tela. Fica na aba (`sessionStorage`),
 * para duas abas não trocarem de projeto entre si ao recarregar, e também no
 * navegador, para quem fecha tudo e volta depois.
 */
const KEY = 'plsweb.tela'
interface Place {
  project: string | null
  screen: Screen
  /** Análise guiada em andamento. */
  guide?: KeptGuide
  /** Tela RStudio-like aberta. */
  studio?: boolean
  /** Janela aberta. Só ao recarregar: quem volta outro dia começa pela tela. */
  dialog?: DialogId
}

export function readPlace(): Place | null {
  try {
    const own = sessionStore.get(KEY)
    const raw = JSON.parse(own ?? localStore.get(KEY) ?? 'null') as Place | null
    if (raw) return { ...(own && raw.dialog ? { dialog: raw.dialog } : {}), project: raw.project ?? null, screen: screenSchema.parse(raw.screen), guide: keptGuideSchema.optional().catch(undefined).parse(raw.guide), studio: raw.studio === true }
  } catch {
    // De outra versão: abre como na primeira vez.
  }
  return null
}

/** Grava na hora: recarregar logo depois de trocar de tela não perde o lugar. */
export function startPlace(): void {
  let last = ''
  const save = () => {
    const { project } = useProject.getState()
    const { guide, studio, dialog } = useUi.getState()
    const text = JSON.stringify({ project: project?.id ?? null, screen: currentScreen(), ...(guide ? { guide: keepGuide(guide, project) } : {}), ...(studio ? { studio } : {}), ...(dialog ? { dialog } : {}) } satisfies Place)
    if (text === last) return
    last = text
    sessionStore.set(KEY, text)
    localStore.set(KEY, text)
  }
  useUi.subscribe(save)
  useProject.subscribe(save)
  save()
}
