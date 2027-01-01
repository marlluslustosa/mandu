import { create } from 'zustand'
import { localStore } from './browserStore.ts'

/**
 * Baixa antes o que só viria com o uso, para a ferramenta rodar inteira sem internet.
 * As telas quem guarda é o `sw.js`, na primeira visita; aqui entram o R do navegador,
 * na mesma gaveta que o `sw.js` consulta, e os vídeos, que o player procura em `keptVideo`.
 */
const R = 'plsweb-r'
// Sem o prefixo "plsweb-": uma versão nova apaga as gavetas dele que não conhece.
const VIDEOS = 'mandu-videos'
const STAMP = 'mandu.offline.r'
const SIZE = 'x-mandu-size'

/** Escrito por `scripts/sem-internet.mjs` ao compilar. */
interface Parts { shell: number; r: { stamp: string; files: [string, number][] } }
export interface Clip { url: string; size: number }
export type Trouble = 'net' | 'full' | 'blocked'
interface Offline {
  /** Nulo enquanto confere. `false`: este navegador não guarda nada. */
  works: boolean | null
  parts: Parts | null
  shell: boolean
  r: boolean
  videos: string[]
  /** O navegador se comprometeu a não apagar sozinho. */
  safe: boolean
  job: { done: number; total: number } | null
  trouble: Trouble | null
  /** Quanto cabe ainda, quando o navegador diz. */
  room: number | null
}
export const useOffline = create<Offline>(() => ({ works: null, parts: null, shell: false, r: false, videos: [], safe: false, job: null, trouble: null, room: null }))

const at = (f: string) => new URL(f, document.baseURI).href
const loose = { ignoreVary: true }
let parts: Promise<Parts> | null = null
const loadParts = () => (parts ??= fetch(at('offline.json')).then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<Parts> }).catch((e) => { parts = null; throw e }))

const shellKept = async () => {
  for (const k of await caches.keys()) if (k.startsWith('plsweb-') && k !== R && (await caches.match(at('./'), { cacheName: k, ...loose }))) return true
  return false
}
/** O que da lista ainda não está guardado, ou foi guardado de outra versão. */
async function missing(p: Parts, clips: Clip[], withR: boolean): Promise<{ cache: string; url: string; size: number }[]> {
  const out: { cache: string; url: string; size: number }[] = []
  if (withR) {
    const c = await caches.open(R)
    const same = localStore.get(STAMP) === p.r.stamp
    const kept = new Set(same ? (await c.keys()).map((k) => k.url) : [])
    for (const [f, size] of p.r.files) if (!kept.has(at(f))) out.push({ cache: R, url: at(f), size })
  }
  const c = await caches.open(VIDEOS)
  for (const v of clips) {
    const k = await c.match(v.url, loose)
    if (k?.headers.get(SIZE) !== String(v.size)) out.push({ cache: VIDEOS, url: v.url, size: v.size })
  }
  return out
}

/** Confere o que já está guardado. */
export async function checkOffline(): Promise<void> {
  if (!('serviceWorker' in navigator) || !('caches' in globalThis)) return useOffline.setState({ works: false })
  try {
    const p = await loadParts()
    const { quota, usage } = (await navigator.storage?.estimate?.()) ?? {}
    useOffline.setState({
      works: true, parts: p, shell: await shellKept(), r: !(await missing(p, [], true)).length, videos: (await (await caches.open(VIDEOS)).keys()).map((k) => k.url),
      safe: (await navigator.storage?.persisted?.()) ?? false, room: quota === undefined ? null : Math.max(0, quota - (usage ?? 0)),
    })
  } catch {
    // Em janela anônima o navegador pode recusar; sem conexão, falta só a lista.
    useOffline.setState(navigator.onLine ? { works: false } : { works: true, trouble: 'net' })
  }
}

let abort: AbortController | null = null
export const cancelOffline = () => abort?.abort()

async function keep(f: { cache: string; url: string; size: number }, signal: AbortSignal, step: (bytes: number) => void) {
  // `no-store`: a cópia que o navegador faz por conta própria ocuparia o espaço duas vezes.
  const r = await fetch(f.url, { signal, mode: 'cors', credentials: 'omit', cache: 'no-store' })
  if (!r.ok || !r.body) throw new TypeError(String(r.status))
  const counted = r.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, out) { step(chunk.length); out.enqueue(chunk) } }))
  // O conteúdo já chega descomprimido: dos cabeçalhos, só o tipo continua valendo.
  await (await caches.open(f.cache)).put(f.url, new Response(counted, { headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream', [SIZE]: String(f.size) } }))
}
/** As telas chegam com a primeira visita, mas podem ainda estar vindo. */
const waitShell = async (signal: AbortSignal) => {
  for (let i = 0; i < 240 && !(await shellKept()); i++) {
    signal.throwIfAborted()
    if (i === 20) void navigator.serviceWorker.register('./sw.js').catch(() => {})
    await new Promise((ok) => setTimeout(ok, 500))
  }
  if (!(await shellKept())) throw new TypeError('sw')
}

/** `true` quando tudo o que se pediu ficou guardado. O que já veio fica, e a próxima vez continua dali. */
export async function download(withR: boolean, clips: Clip[]): Promise<boolean> {
  if (abort) return false
  const own = (abort = new AbortController())
  const { signal } = own
  useOffline.setState({ trouble: null, job: { done: 0, total: 1 } })
  let trouble: Trouble | null = null
  try {
    // Firefox pergunta à pessoa; os outros decidem sozinhos.
    void navigator.storage?.persist?.().then((safe) => useOffline.setState({ safe })).catch(() => {})
    const p = await loadParts()
    const list = await missing(p, clips, withR)
    const total = list.reduce((a, f) => a + f.size, 0)
    const { quota, usage } = (await navigator.storage?.estimate?.()) ?? {}
    if (quota !== undefined && quota - (usage ?? 0) < total) { trouble = 'full'; return false }
    if (withR && localStore.get(STAMP) !== p.r.stamp) {
      // Arquivos de outra versão do R não se misturam; os pacotes instalados, de outro endereço, ficam.
      const c = await caches.open(R)
      for (const k of await c.keys()) if (k.url.startsWith(at('./'))) await c.delete(k)
      localStore.set(STAMP, p.r.stamp)
    }
    let [done, shown] = [0, 0]
    const show = () => useOffline.setState({ job: { done: Math.min(done, total), total: Math.max(total, 1) } })
    await waitShell(signal)
    show()
    const queue = [...list]
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let f = queue.shift(); f; f = queue.shift()) {
        for (let turn = 0; ; turn++) {
          let got = 0
          try {
            await keep(f, signal, (n) => { got += n; done += n; if (Date.now() - shown > 200) { shown = Date.now(); show() } })
            break
          } catch (e) {
            done -= got
            // Uma queda curta da conexão não derruba o resto.
            if (signal.aborted || turn === 2 || (e as Error).name === 'QuotaExceededError') throw e
            await new Promise((ok) => setTimeout(ok, 1000 * (turn + 1)))
          }
        }
      }
    }))
    return true
  } catch (e) {
    if (!signal.aborted) trouble = (e as Error).name === 'QuotaExceededError' ? 'full' : e instanceof TypeError ? 'net' : 'blocked'
    // Os outros arquivos em andamento param junto.
    own.abort()
    return false
  } finally {
    abort = null
    await checkOffline()
    useOffline.setState({ job: null, trouble })
  }
}

export async function eraseR(): Promise<void> {
  await caches.delete(R).catch(() => {})
  localStore.drop(STAMP)
  await checkOffline()
}
export async function eraseVideos(urls?: string[]): Promise<void> {
  if (urls) { const c = await caches.open(VIDEOS); for (const u of urls) await c.delete(u, loose) } else await caches.delete(VIDEOS).catch(() => {})
  await checkOffline()
}
/** O vídeo guardado neste aparelho, se houver. */
export async function keptVideo(url: string): Promise<Blob | null> {
  try {
    return (await (await caches.match(url, { cacheName: VIDEOS, ...loose }))?.blob()) ?? null
  } catch {
    return null
  }
}
