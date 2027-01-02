// Refaz, no README, a tabela das aulas 10 em diante, com a duração dos vídeos já gravados.
// Uso: node docs/roteiros-videos/gravacao/lista.mjs
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
const raiz = path.resolve(import.meta.dirname, '..'), aulas = path.join(import.meta.dirname, 'aulas')
const tempo = (dir, n) => {
  const f = fs.existsSync(dir) && fs.readdirSync(dir).find((x) => x.startsWith(`${n}-`) && x.endsWith('.mp4'))
  if (!f) return ''
  const s = Math.round(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(dir, f)]))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
const md = (dir, n) => fs.readdirSync(dir).find((x) => x.startsWith(`${n}-`) && x.endsWith('.md'))
// Sem o arquivo do vídeo nesta máquina, fica a duração que já estava na tabela.
const leia = path.join(raiz, 'README.md'), t = fs.readFileSync(leia, 'utf8')
const antes = (n, k) => t.match(new RegExp(`^\\| ${n} \\| \\[.*$`, 'm'))?.[0].split(' | ').slice(-2)[k].replace('|', '').trim() ?? ''
const linhas = []
for (const f of fs.readdirSync(aulas).filter((x) => /^\d\d-.*\.mjs$/.test(x)).sort()) {
  const n = f.slice(0, 2), { default: a } = await import(path.join(aulas, f))
  linhas.push(`| ${n} | [${a.titulo[0]}](${md(raiz, n)}) | [${a.titulo[1]}](en/${md(path.join(raiz, 'en'), n)}) | \`${f.slice(3, -4)}\` | ${tempo(path.join(raiz, 'video'), n) || antes(n, 0)} | ${tempo(path.join(raiz, 'en/video'), n) || antes(n, 1)} |`)
}
const novo = t.replace(/(<!-- aulas -->\n)[^]*?(<!-- fim das aulas -->)/, (_, a, b) => `${a}| Nº | Aula | Em inglês | Chave | pt | en |\n|---|---|---|---|---|---|\n${linhas.join('\n')}\n${b}`)
if (novo === t && !t.includes(linhas[0])) throw new Error('marcadores não encontrados no README')
fs.writeFileSync(leia, novo)
console.log(linhas.length, 'aulas')
