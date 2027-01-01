import { translator, useLangStore } from '../i18n.ts'
import { useAnalysis } from './analysis.ts'
import { localStore } from './browserStore.ts'
import { useProject, type Project } from './project.ts'
import { useUi } from './ui.ts'

/**
 * O projeto fica só neste navegador. Depois de um bom tempo de trabalho sem cópia em
 * arquivo, um aviso oferece salvá-la: uma vez só, até que a pessoa salve e volte a trabalhar.
 */
const KEY = 'mandu.copias'
/** Trabalho, e não relógio: minutos entre mudanças, sem contar as pausas. */
const ENOUGH = 20 * 60_000
const PAUSE = 2 * 60_000
interface Mark { /** Trabalho desde a última cópia, em milissegundos. */ worked: number; asked?: boolean }

const read = (): Record<string, Mark> => { try { return (JSON.parse(localStore.get(KEY) ?? '{}') ?? {}) as Record<string, Mark> } catch { return {} } }
/** Só os projetos mexidos por último: a lista não cresce sem fim. */
const write = (id: string, m: Mark) => { const { [id]: _, ...rest } = read(); localStore.set(KEY, JSON.stringify(Object.fromEntries([...Object.entries(rest).slice(-49), [id, m]]))) }

/** O aviso é do projeto aberto: some com a cópia feita ou com a troca de projeto. */
const hide = () => { if (useUi.getState().toasts.some((x) => x.stay)) useUi.setState((s) => ({ toasts: s.toasts.filter((x) => !x.stay) })) }
/** A pessoa acabou de guardar o projeto em arquivo. */
export const copied = (id: string) => { write(id, { worked: 0 }); hide() }

/** Cliques e troca de tela não são trabalho: o que conta é dado, desenho, análise ou código. */
const changed = (a: Project, b: Project) => a.dataset !== b.dataset || a.models !== b.models || a.dataRuns !== b.dataRuns || a.results !== b.results || a.studio !== b.studio || a.console !== b.console

export function startBackup(save: () => void): () => void {
  let before = useProject.getState().project
  let last = Date.now()
  let due = false
  const offer = () => {
    const { project } = useProject.getState()
    const ui = useUi.getState()
    if (!due || !project || ui.dialog || ui.guide || ui.tutorial !== null || useAnalysis.getState().job) return
    due = false
    // Outra aba, ou uma cópia feita agora, pode já ter resolvido.
    const mark = read()[project.id]
    if (!mark || mark.asked || mark.worked < ENOUGH) return
    write(project.id, { ...mark, asked: true })
    const t = translator(useLangStore.getState().lang)
    ui.toast(t(`“${project.name}” está guardado só neste navegador. Salve uma cópia em arquivo: se os dados do navegador forem apagados, é ela que fica.`, `“${project.name}” is stored only in this browser. Save a copy to a file: if the browser data is erased, the copy is what remains.`), 'info', { label: t('Salvar cópia', 'Save a copy'), run: save }, true)
  }
  const stop = useProject.subscribe(({ project }) => {
    const was = before
    before = project
    if (!project || was?.id !== project.id) { last = Date.now(); if (was?.id !== project?.id) { due = false; hide() } return }
    // Um exemplo pronto pode ser aberto de novo a qualquer hora.
    if (project.example || !changed(was, project)) return
    const now = Date.now()
    const gap = now - last
    last = now
    const mark = read()[project.id] ?? { worked: 0 }
    const worked = mark.worked + (gap > 0 && gap <= PAUSE ? gap : 0)
    write(project.id, { ...mark, worked })
    due = worked >= ENOUGH && !mark.asked
    offer()
  })
  // Quase tudo se faz por janelas: o aviso sai quando ela fecha, ou quando o cálculo termina.
  const others = [useUi.subscribe(offer), useAnalysis.subscribe(offer)]
  return () => { stop(); others.forEach((f) => f()) }
}
