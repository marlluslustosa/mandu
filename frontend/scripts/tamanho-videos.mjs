// Anota em public/videos.json o tamanho de cada vídeo publicado, para a tela "Usar
// sem internet" dizer quanto falta baixar. Rode depois de publicar ou trocar vídeos:
//   node scripts/tamanho-videos.mjs
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const file = new URL('../public/videos.json', import.meta.url)
let text = readFileSync(file, 'utf8')
const urls = [...new Set([...text.matchAll(/"url": "(https:[^"]+)"/g)].map((m) => m[1]))]
const size = (u) => Number(/^content-length: (\d+)/im.exec(execFileSync('curl', ['-fsSI', '--retry', '3', '--max-time', '30', u], { encoding: 'utf8' }).split(/HTTP\/[\d.]+ 200/).at(-1))?.[1])
for (const u of urls) {
  const n = size(u)
  if (!n) throw new Error(`sem tamanho: ${u}`)
  text = text.replaceAll(new RegExp(`("url": "${u.replaceAll('.', '\\.')}", "duration": "[^"]*")(, "size": \\d+)?`, 'g'), `$1, "size": ${n}`)
}
writeFileSync(file, text)
console.log(`${urls.length} vídeos`)
