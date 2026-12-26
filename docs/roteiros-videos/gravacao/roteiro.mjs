// Escreve os roteiros em português e em inglês a partir de aulas/NN-*.mjs e confere os textos.
//   node roteiro.mjs <número> [<número>...]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { completa } from './cartoes.mjs'
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '..')
const frases = (s) => s.replace(/"/g, '').split(/(?<=[.?!])\s+/).filter(Boolean).length
for (const n of process.argv.slice(2)) {
  const arq = fs.readdirSync(`${AQUI}/aulas`).find((f) => f.startsWith(`${n}-`) && f.endsWith('.mjs')), chave = arq.slice(n.length + 1, -4)
  const a = completa((await import(`./aulas/${arq}`)).default, n)
  const base = process.env.BASE
  if (!base) throw new Error('defina BASE: a pasta com os relatórios colhidos da ferramenta')
  for (const k of [0, 1]) {
    const L = (pt, en) => (k ? en : pt), x = (v) => (Array.isArray(v) ? v[k] : v)
    const pal = a.cenas.flatMap((c) => c.falas).map((f) => f[k]).join(' ').split(/\s+/).length
    const md = `# ${L('Vídeo', 'Video')} ${n}. ${x(a.titulo)}

| ${L('Campo', 'Field')} | ${L('Valor', 'Value')} |
|---|---|
| ${L('Chave em `videos.json`', 'Key in `videos.json`')} | \`${chave}\` |
| ${L('Duração estimada', 'Estimated length')} | ${L('cerca de', 'about')} ${Math.max(1, Math.round(pal / L(125, 140)))} ${L('minutos', 'minutes')} |
| ${L('Exemplos usados', 'Examples used')} | ${x(a.exemplos)} |
| ${L('Pré-requisito', 'Prerequisite')} | ${x(a.antes ?? ['nenhum', 'none'])} |
| ${L('Autor', 'Author')} | Marllus Lustosa |

## ${L('Objetivo', 'Goal')}

${x(a.objetivo)}

## ${L('Preparação da gravação', 'Before recording')}

${x(a.preparo ?? ['Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.', 'Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.'])}

## ${L('Cenas', 'Scenes')}

${a.cenas.map((c, i) => `### ${L('Cena', 'Scene')} ${i + 1}. ${x(c.nome)}

**${L('Tela', 'Screen')}:** ${x(c.tela)}

**${L('Fala', 'Speech')}:**
> ${c.falas.map((f) => f[k]).join('\n> ')}`).join('\n\n')}

## ${L('Como escrever no artigo', 'How to write it in the paper')}

> ${x(a.artigo)}

## ${L('Erros comuns', 'Common mistakes')}

${a.erros.map((e) => `- ${x(e)}`).join('\n')}

## ${L('Exercício para a descrição do vídeo', 'Exercise for the video description')}

${x(a.exercicio)}
`
    fs.writeFileSync(`${RAIZ}/${L('', 'en/')}${n}-${chave}-${x(a.arquivo)}.md`, md)
  }
  const avisos = []
  a.cenas.forEach((c, i) => c.falas.forEach(([pt, en], j) => {
    const num = (s) => (s.match(/\d+(?:[.,]\d+)*/g) ?? []).map((z) => z.replace(/[.,]/g, '')).sort().join(' ')
    if (num(pt) !== num(en)) avisos.push(`cena ${i + 1}, fala ${j + 1}: números diferentes: ${num(pt)} | ${num(en)}`)
    for (const s of [pt, en]) { if (!/[.?!]"?$/.test(s)) avisos.push(`cena ${i + 1}, fala ${j + 1}: sem ponto final`); if (/[;—]/.test(s)) avisos.push(`cena ${i + 1}, fala ${j + 1}: pontuação ruim para a voz`) }
  }))
  // Todo número dito (menos os pequenos, até 10) precisa existir no relatório dos exemplos desta aula, ou em `fora`, com o motivo.
  for (const k of [0, 1]) {
    const txt = (a.receitas ?? []).map((r) => fs.readFileSync(`${base}/${r.replace(/[^\w]+/g, '_')}.${k ? 'en' : 'pt'}.txt`, 'utf8')).join('\n')
    const tem = new Set(txt.match(/\d+(?:[.,]\d+)*/g))
    for (const [i, c] of a.cenas.entries()) for (const f of c.falas) for (const z of f[k].match(/\d+(?:[.,]\d+)*/g) ?? []) if (!(/^\d+$/.test(z) && +z <= 10) && !tem.has(z) && !tem.has(z.replace(/[.,](?=\d{3}$)/, '')) && !(a.fora && z.replace('.', ',') in a.fora)) avisos.push(`${k ? 'en' : 'pt'}, cena ${i + 1}: ${z} não está no relatório`)
  }
  const ditas = a.cenas.flatMap((c) => c.falas).map((f) => f[0]).join(' ').split(/\s+/).length
  if (a.cenas.length < 10 || ditas < 490) avisos.push(`aula curta: ${a.cenas.length} cenas, ${ditas} palavras`)
  console.log(n, chave, a.cenas.length, 'cenas', a.cenas.flatMap((c) => c.falas).reduce((s, f) => s + frases(f[0]), 0), 'frases', avisos.length ? `\n  ${avisos.join('\n  ')}` : 'ok')
}
