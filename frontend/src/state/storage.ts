import Dexie, { type EntityTable } from 'dexie'
import { record, recordOpen } from '../audit/record.ts'
import { translator, useLangStore } from '../i18n.ts'
import { wakeGuide } from '../guide/keep.ts'
import { uid } from '../model/types.ts'
import { localStore } from './browserStore.ts'
import { fromFile, toFile } from './fileText.ts'
import { projectSchema, travelling, useProject, type Project } from './project.ts'
import { readPlace } from './screen.ts'
import { useUi } from './ui.ts'

/** Projetos ficam no navegador do usuário; nada é enviado para fora. */
// Banco, chaves e marca do arquivo guardam o nome anterior da ferramenta (`plsweb`):
// trocá-los faria sumir os projetos de quem já usava.
const db = new Dexie('plsweb') as Dexie & { projects: EntityTable<Project, 'id'> }
db.version(1).stores({ projects: 'id, updatedAt' })

/** Última versão de cada projeto que o banco ainda não confirmou ter gravado. */
const unsaved = new Map<string, Project>()
/** Uma coluna acrescentada não muda a revisão, porque os resultados continuam valendo, mas precisa ser gravada. */
const dataVersion = (d: Project['dataset']) => (d ? `${d.revision}|${d.columns.map((c) => c.name).join('|')}` : '')
/** Versão dos dados que o banco já tem, por projeto. */
const storedData = new Map<string, string>()

/**
 * Cópia feita ao sair da página. Recarregar corta as gravações do IndexedDB em
 * andamento; o localStorage grava na hora. A chave é por projeto, para uma aba
 * não apagar a cópia de outra. O espaço é de cerca de 5 MB, então os dados
 * ficam de fora quando o banco já os tem.
 */
const EXIT = 'plsweb.saida.'
function keepExitCopy(p: Project) {
  const slim = p.dataset && storedData.get(p.id) === dataVersion(p.dataset)
  // Se não couber, resta a gravação normal, que pode não terminar.
  localStore.set(EXIT + p.id, toFile(slim ? { ...p, slim, dataset: { ...p.dataset, columns: [] } } : p))
}
/** Leva ao banco as cópias de saída mais novas que ele. */
async function recover() {
  for (const key of localStore.keys().filter((k) => k.startsWith(EXIT))) {
    try {
      const raw = fromFile(localStore.get(key) ?? 'null') as { slim?: boolean } | null
      const parsed = projectSchema.safeParse(raw)
      if (parsed.success) {
        const p = parsed.data
        const stored = await db.projects.get(p.id)
        const same = stored?.dataset?.revision === p.dataset?.revision
        if (raw?.slim && same) p.dataset = { ...p.dataset!, columns: stored!.dataset!.columns }
        if ((!raw?.slim || same) && (!stored || stored.updatedAt < p.updatedAt)) await db.projects.put(p)
      }
      localStore.drop(key)
    } catch {
      // Sem acesso ao banco, a cópia espera a próxima vez.
    }
  }
}
const recovered = recover()

export interface ProjectInfo {
  id: string
  name: string
  updatedAt: number
}

export async function listProjects(): Promise<ProjectInfo[]> {
  await recovered
  // Um projeto recém-aberto ainda pode não ter chegado ao banco.
  const all = new Map((await db.projects.toArray()).map((p) => [p.id, p]))
  unsaved.forEach((p) => all.set(p.id, p))
  return [...all.values()].map(({ id, name, updatedAt }) => ({ id, name, updatedAt })).sort((a, b) => b.updatedAt - a.updatedAt)
}
export async function loadProject(id: string): Promise<Project | null> {
  await recovered
  const pending = unsaved.get(id)
  if (pending) return pending
  const p = await read(id)
  if (p) known.set(id, p)
  return p
}
async function read(id: string): Promise<Project | null> {
  const parsed = projectSchema.safeParse(await db.projects.get(id))
  if (!parsed.success) return null
  if (parsed.data.dataset) storedData.set(id, dataVersion(parsed.data.dataset))
  return parsed.data
}
export function deleteProject(id: string) {
  unsaved.delete(id)
  return db.projects.delete(id)
}

let timer: ReturnType<typeof setTimeout> | undefined
let onSaveError: (e: unknown) => void = () => {}

async function flush(p: Project) {
  // Antes da gravação: ao sair da página, o que vem depois do `await` pode não rodar.
  localStore.set('plsweb.last', p.id)
  try {
    // Na mesma transação: outra aba não grava entre a conferência e a gravação.
    const saved = await db.transaction('rw', db.projects, async () => {
      if (await changedElsewhere(p.id)) return false
      // Pode ter sido apagado enquanto esperava a vez.
      if (unsaved.has(p.id)) await db.projects.put(p)
      return true
    })
    if (!saved) return await diverged(p)
    if (p.dataset) storedData.set(p.id, dataVersion(p.dataset))
    if ((known.get(p.id)?.updatedAt ?? 0) < p.updatedAt) known.set(p.id, p)
    tabs?.postMessage(p.id)
    // Uma gravação anterior que termina tarde não apaga a cópia mais nova.
    if (unsaved.get(p.id) !== p) return
    unsaved.delete(p.id)
    localStore.drop(EXIT + p.id)
  } catch (e) {
    onSaveError(e)
  }
}

// ------------------------------------------------------------------ o mesmo projeto em duas abas
/** Última versão de cada projeto que esta aba leu do banco ou gravou nele. */
const known = new Map<string, Project>()
/** Avisa as outras abas do que foi gravado aqui. */
let tabs: BroadcastChannel | null = null

/** O banco tem uma versão que esta aba não viu. Só lê o índice: o projeto pode ser grande. */
const changedElsewhere = async (id: string) =>
  (await db.projects.where('updatedAt').above(known.get(id)?.updatedAt ?? Infinity).primaryKeys()).includes(id)

/** Mostra a versão mais nova que outra aba gravou. Sem isto, um clique aqui gravaria a antiga por cima dela. */
async function catchUp(id: string) {
  const idle = () => !unsaved.has(id) && useProject.getState().project?.id === id
  if (!idle() || !known.has(id)) return
  const fresh = await read(id).catch(() => null)
  // Enquanto lia, pode ter havido uma mudança aqui; a próxima gravação resolve.
  if (!fresh || !idle() || fresh.updatedAt <= known.get(id)!.updatedAt) return
  known.set(id, fresh)
  travelling.via = 'tab'
  useProject.getState().open(fresh)
  travelling.via = undefined
  useUi.setState({ selection: [], connectFrom: null })
}
/** O trabalho em si, sem o registro de cliques nem a hora. */
const work = ({ audit: _audit, updatedAt: _at, ...rest }: Project) => rest as Record<string, unknown>
/** As duas abas mudaram o projeto ao mesmo tempo. Se aqui foram só cliques, vale o da outra; senão, ficam os dois. */
async function diverged(p: Project) {
  // Mudou de novo enquanto conferia: a gravação seguinte trata do conjunto.
  if (unsaved.get(p.id) !== p) return
  const [now, before] = [work(p), work(known.get(p.id)!)]
  unsaved.delete(p.id)
  localStore.drop(EXIT + p.id)
  if (Object.keys(now).every((k) => now[k] === before[k])) return catchUp(p.id)
  const t = translator(useLangStore.getState().lang)
  const copy = { ...p, id: uid('p'), name: `${p.name} (${t('desta aba', 'from this tab')})` }
  if (useProject.getState().project?.id === p.id) {
    useProject.getState().open(copy)
    useUi.getState().toast(t('Este projeto mudou em outra aba ao mesmo tempo. O que você fez aqui ficou em uma cópia; os dois estão em Meus projetos.', 'This project changed in another tab at the same time. What you did here is in a copy; both are in My projects.'))
  } else {
    unsaved.set(copy.id, copy)
    await flush(copy)
  }
}

/**
 * Salva sozinho, até meio segundo após uma mudança. O prazo conta da primeira
 * mudança pendente: se recomeçasse a cada uma, editar sem pausa nunca salvaria.
 */
export function startAutosave(onError: (e: unknown) => void): () => void {
  onSaveError = onError
  let last: Project | null = null
  let pending: Project | null = null
  const save = () => {
    clearTimeout(timer)
    timer = undefined
    const p = pending
    pending = null
    if (p) void flush(p)
  }
  let later: ReturnType<typeof setTimeout> | undefined
  const heard = ({ data: id }: MessageEvent<string>) => {
    clearTimeout(later)
    // Uma aba escondida espera a outra parar de mudar: ler um projeto grande a cada clique pesaria.
    later = setTimeout(() => void catchUp(id), document.visibilityState === 'hidden' ? 2000 : 0)
  }
  const stop = useProject.subscribe(() => {
    // O registro de passos grava durante o aviso de outra mudança; vale o estado mais novo.
    const { project } = useProject.getState()
    if (project === last) return
    last = project
    // Veio do banco agora: não há o que gravar.
    if (travelling.via === 'tab') return
    // Trocar ou fechar o projeto grava o anterior antes, se havia algo pendente.
    if (pending && pending.id !== project?.id) save()
    pending = project
    if (!project) return
    unsaved.set(project.id, project)
    timer ??= setTimeout(save, 500)
  })
  const leave = () => {
    unsaved.forEach(keepExitCopy)
    save()
  }
  const now = () => {
    if (document.visibilityState === 'hidden') leave()
    // Uma aba congelada pelo navegador perde os avisos das outras.
    else {
      const id = useProject.getState().project?.id
      if (id) void changedElsewhere(id).then((yes) => (yes ? catchUp(id) : undefined), () => {})
    }
  }
  if (typeof BroadcastChannel !== 'undefined') tabs = new BroadcastChannel('plsweb')
  tabs?.addEventListener('message', heard)
  document.addEventListener('visibilitychange', now)
  window.addEventListener('pagehide', leave)
  return () => {
    stop()
    tabs?.close()
    document.removeEventListener('visibilitychange', now)
    window.removeEventListener('pagehide', leave)
  }
}

/** Reabre o projeto e a tela em que o usuário estava; no Início, continua no Início. */
export async function restoreLast(): Promise<void> {
  await recovered
  const place = readPlace()
  const id = place ? place.project : localStore.get('plsweb.last')
  const p = id ? await loadProject(id) : null
  // Sem projeto, o guia espera o arquivo da pessoa; se o projeto dele sumiu, não há o que guiar.
  if (place?.guide && (p || !id)) useUi.setState({ guide: wakeGuide(place.guide, p) })
  // A tela RStudio-like também abre sem projeto; se o projeto dela sumiu, não.
  if (place?.studio && (p || !id)) useUi.setState({ studio: true })
  if (!p) return
  useProject.getState().open(p)
  if (place) useUi.setState(place.screen)
  if (p.audit.entries.length) record({ kind: 'resume' })
  else recordOpen('first')
}

export function parseProjectFile(text: string): Project {
  return projectSchema.parse(fromFile(text))
}
