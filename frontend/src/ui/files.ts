import type { How } from '../audit/log.ts'
import { recordOpen } from '../audit/record.ts'
import { translator, useLangStore, type T } from '../i18n.ts'
import { uid } from '../model/types.ts'
import { loadProject, parseProjectFile } from '../state/storage.ts'
import { newProject, useProject, type Project } from '../state/project.ts'
import { firstScreen, useUi } from '../state/ui.ts'
import { firstTab, useLook } from './look.ts'

export const safeName = (s: string) => s.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'mandu'

export function download(name: string, content: Blob | string, type = 'text/plain;charset=utf-8'): void {
  const url = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type }) : content)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function openProjectFile(t: T): void {
  const input = document.createElement('input')
  input.type = 'file'
  // Até a versão 3.0 o projeto se chamava .plsweb.
  input.accept = '.mandu,.plsweb,.json'
  input.onchange = async () => {
    const f = input.files?.[0]
    if (!f) return
    try {
      const p = parseProjectFile(await f.text())
      if (p.replica && !p.replica.started) {
        // Sempre um projeto novo: o do autor, se estiver neste navegador, não é tocado.
        openProject({ ...p, id: uid('p'), replica: { ...p.replica, started: true } }, 'replica')
        useUi.getState().set({ dialog: { id: 'replica' }, ...(p.replica.steps[0].model ? {} : { view: 'data' }) })
        return
      }
      // Sem acesso ao banco do navegador, o arquivo ainda abre.
      const here = await loadProject(p.id).catch(() => null)
      // O projeto deste navegador seguiu adiante: o arquivo abre como cópia, sem apagar nada.
      const copy = here && here.updatedAt !== p.updatedAt
      openProject(copy ? { ...p, id: uid('p'), name: `${p.name} (${t('importado', 'imported')})` } : p, copy ? 'copy' : 'file')
      useUi.getState().toast(
        copy
          ? t('Projeto importado como cópia. O que já estava neste navegador continua em Meus projetos.', 'Project imported as a copy. The one already in this browser stays in My projects.')
          : t('Projeto importado. Continue de onde parou.', 'Project imported. Continue where you left off.'),
        'ok',
      )
    } catch {
      useUi.getState().toast(t('Este arquivo não é um projeto válido.', 'This file is not a valid project.'), 'error')
    }
  }
  input.click()
}

/** Abre na tela em que o arquivo foi exportado; os demais, no desenho. */
export function openProject({ screen, ...project }: Project, how: How): void {
  const { look } = useLook.getState()
  useProject.getState().open(project)
  recordOpen(how)
  useUi.setState({ ...firstScreen, dataTab: firstTab(look), ...screen, tutorial: null, guide: null, dialog: null, selection: [], tool: 'select', connectFrom: null, studioKey: null, studio: look === 'rstudio' && how !== 'tutorial' && !project.replica })
}

/** Um projeto vazio, na tela do desenho: os dados e o modelo entram na ordem que a pessoa quiser. */
export function startBlank(): void {
  const t = translator(useLangStore.getState().lang)
  openProject(newProject(t('Meu projeto', 'My project'), t('Modelo 1', 'Model 1')), 'new')
  // Sem dados não há o que rodar no R: a tela RStudio-like abre depois da importação.
  useUi.getState().set({ studio: false })
}
