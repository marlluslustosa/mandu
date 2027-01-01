// Escreve o sw.js com a lista do que foi compilado: é ele que abre a ferramenta
// sem internet. O R do navegador só é guardado se a pessoa o usar ou o baixar em
// Ajuda, Usar sem internet; o offline.json diz a essa tela o que há para baixar.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const worker = (files, mark) => `const SHELL = 'plsweb-${mark}'
const R = 'plsweb-r'
const FILES = ${JSON.stringify(files)}
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))))
// A versão nova só assume quando as janelas da antiga fecham: ninguém perde trabalho no meio.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('plsweb-') && k !== SHELL && k !== R).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const { request } = e
  const url = new URL(request.url)
  const base = new URL('./', self.registration.scope)
  // Pacotes do R que a pessoa instalou: o nome do arquivo traz a versão, então a cópia guardada serve sempre.
  if (request.method === 'GET' && url.hostname === 'repo.r-wasm.org') {
    e.respondWith(caches.open(R).then(async (c) => {
      const kept = await c.match(request, { ignoreVary: true })
      if (kept && !/\\/PACKAGES/.test(url.pathname)) return kept
      try {
        const r = await fetch(request)
        if (r.ok) c.put(request, r.clone()).catch(() => {})
        return r
      } catch (error) {
        if (kept) return kept
        throw error
      }
    }))
    return
  }
  // O R pergunta o tamanho de alguns arquivos antes de abri-los. Sem internet, quem responde é a cópia.
  if (request.method === 'HEAD' && url.href.startsWith(base.href + 'webr/')) {
    e.respondWith(fetch(request).catch(async (error) => {
      const kept = await caches.match(url.href, { cacheName: R, ignoreVary: true })
      if (!kept) throw error
      return new Response(null, { headers: { 'content-length': String((await kept.blob()).size), 'content-type': kept.headers.get('content-type') ?? 'application/octet-stream' } })
    }))
    return
  }
  if (request.method !== 'GET' || url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || request.headers.has('range')) return
  const path = url.pathname.slice(base.pathname.length)
  if (request.mode === 'navigate') {
    if (path && path !== 'index.html') return
    // Com internet, sempre a página mais nova.
    e.respondWith(fetch(request).catch(async () => (await caches.match('./', { cacheName: SHELL, ignoreVary: true })) ?? Response.error()))
    return
  }
  if (/^webr(-repo)?\\//.test(path)) {
    e.respondWith(caches.open(R).then(async (c) => {
      try {
        const r = await fetch(request)
        if (r.ok) c.put(request, r.clone()).catch(() => {})
        return r
      } catch (error) {
        const kept = await c.match(request, { ignoreVary: true })
        if (kept) return kept
        // O R procura arquivos que não existem e segue em frente com a resposta 404.
        const list = await caches.match(new URL('offline.json', base).href, { cacheName: SHELL, ignoreVary: true })
        if (list && !(await list.json()).r.files.some(([f]) => f === path)) return new Response('', { status: 404 })
        throw error
      }
    }))
    return
  }
  e.respondWith(caches.match(request, { cacheName: SHELL, ignoreSearch: true, ignoreVary: true }).then((kept) => kept ?? fetch(request)))
})
`
export function writeWorker(dist) {
  const skip = /^(webr|webr-repo)\/|^(sw\.js|404\.html|_headers|index\.html|abrir\.R|mandu.*|LICENSE\.txt)$/
  const all = () => readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(dist, join(f.parentPath, f.name)).replaceAll('\\', '/')).sort()
  const size = (f) => statSync(join(dist, f)).size
  const r = all().filter((f) => /^webr(-repo)?\//.test(f) && !/(^|\/)\./.test(f))
  const stamp = createHash('sha256')
  for (const f of r) stamp.update(f).update(readFileSync(join(dist, f)))
  const shell = ['index.html', ...all().filter((f) => !skip.test(f) && f !== 'offline.json')].reduce((a, f) => a + size(f), 0)
  writeFileSync(join(dist, 'offline.json'), JSON.stringify({ shell, r: { stamp: stamp.digest('hex').slice(0, 12), files: r.map((f) => [f, size(f)]) } }))
  const files = all().filter((f) => !skip.test(f))
  const hash = createHash('sha256')
  for (const f of ['index.html', ...files]) hash.update(f).update(readFileSync(join(dist, f)))
  writeFileSync(join(dist, 'sw.js'), worker(['./', ...files.map((f) => `./${f}`)], hash.digest('hex').slice(0, 12)))
}
