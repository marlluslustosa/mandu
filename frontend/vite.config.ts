import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { writeWorker } from './scripts/sem-internet.mjs'
import type { Connect } from 'vite'
import { defineConfig } from 'vitest/config'

// Um .gz do webR é arquivo, não página comprimida: com este cabeçalho o navegador
// o abriria antes da hora. Só os servidores do Vite o põem; o do site, não.
const raw = (server: { middlewares: Connect.Server }) => void server.middlewares.use((req, res, next) => {
  if (/\.gz(\?|$)/.test(req.url ?? '')) {
    // Nem comprimir de novo.
    delete req.headers['accept-encoding']
    const set = res.setHeader.bind(res)
    const head = res.writeHead.bind(res) as (...a: unknown[]) => typeof res
    res.setHeader = (name, value) => (/^content-encoding$/i.test(name) ? res : set(name, value))
    res.writeHead = ((code: number, ...rest: unknown[]) => {
      for (const h of rest) if (h && typeof h === 'object') for (const k of Object.keys(h)) if (/^content-encoding$/i.test(k)) delete (h as Record<string, unknown>)[k]
      return head(code, ...rest)
    }) as typeof res.writeHead
  }
  next()
})

// Caminhos relativos: a mesma compilação serve na raiz de um site, em uma
// subpasta (GitHub Pages) e dentro do pacote R.
export default defineConfig({
  base: './',
  // Página única sem rotas: arquivo que falta responde 404, e não o index.html.
  appType: 'mpa',
  plugins: [react(), { name: 'gz-inteiro', configureServer: raw, configurePreviewServer: raw }, {
    name: 'sem-internet', apply: 'build',
    writeBundle: { order: 'post', sequential: true, handler: (o) => writeWorker(resolve(o.dir!)) },
  }],
  worker: { format: 'es' },
  // iPhones antigos param no Safari 15.
  build: { reportCompressedSize: false, target: ['es2022', 'safari15.4'], chunkSizeWarningLimit: 2000 },
  // O bootstrap de 10.000 subamostras passa dos 5 s padrão em máquina ocupada.
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
})
