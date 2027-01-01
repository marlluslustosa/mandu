/**
 * Calcula a tabela de pesos do chat: regressão logística multinomial sobre as
 * frases de `frases.*.txt` e as perguntas de `tests/chat/treino*.tsv`.
 * Só entram perguntas de provas já abertas. Uso: npx tsx scripts/chat/treina.ts [--sem arquivo]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { cards } from '../../src/chat/cards.ts'
import { match } from '../../src/chat/match.ts'
import { clues } from '../../src/chat/situate.ts'
import { situations } from '../../src/chat/situations.ts'
import { features } from '../../src/chat/model.ts'
import { normalize } from '../../src/chat/text.ts'
import { possible, sampled } from './pedidos.ts'
import { generated } from './gera.ts'
import { intents, type Intent } from '../../src/chat/types.ts'

const root = new URL('../../', import.meta.url).pathname
/** `--dobra k`: deixa de fora uma pergunta em cada cinco, para a validação cruzada. */
const fold = process.argv.includes('--dobra') ? Number(process.argv[process.argv.indexOf('--dobra') + 1]) : -1
const target = fold >= 0 ? process.argv[process.argv.indexOf('--dobra') + 2] : `${root}src/chat`
const skip = process.argv.includes('--sem') ? process.argv[process.argv.indexOf('--sem') + 1] : ''
const out: Record<string, Record<string, number[]>> = {}
for (const lang of ['pt', 'en'] as const) {
  const rows: { f: string[]; y: number[]; w: number }[] = []
  let now: Intent = 'oque'
  const plain = (line: string) => normalize(line.replace(/\bX\b/g, ' qwx ').replace(/\bY\b/g, ' qwy ').replace(/\bnum\b/g, '0.5')).replace(/qwx/g, 'assunto').replace(/qwy/g, 'outro')
  for (const a of sampled(lang)) rows.push({ f: features(plain(a.text), lang), y: [intents.indexOf(a.intent)], w: 0.05 })
  console.log(lang, possible(lang), 'pedidos possíveis')
  for (const line of readFileSync(`${root}scripts/chat/frases.${lang}.txt`, 'utf8').split('\n')) {
    if (line.startsWith('[')) { now = line.slice(1, -1) as Intent; continue }
    if (!line.trim()) continue
    rows.push({ f: features(plain(line), lang), y: [intents.indexOf(now)], w: 1 })
  }
  const files = ['treino', 'treino2', 'treino3', 'treino4', 'treino5', 'treino6', 'treino8', 'alunos-treino', 'conferencia', 'final', 'prova2', 'prova3', 'prova4', 'prova5', 'prova6', 'prova7'].map((n) => `${n}.${lang}.tsv`)
  if (lang === 'en') files.push('treino.real.en.tsv')
  for (const file of files) {
    if (file.startsWith(skip) && skip) continue
    const path = `${root}tests/chat/${file}`
    if (!existsSync(path)) continue
    for (const [at, line] of readFileSync(path, 'utf8').split('\n').entries()) {
      if (at % 5 === fold) continue
      if (!line.includes('\t') || line.startsWith('#')) continue
      const [label, asked] = line.split('\t')
      const options = label.split('|').map((x) => x.split(':')).filter(([t, i]) => i && t !== 'dif' && cards[t] && !cards[t].only)
      if (!options.length || asked.includes(' >> ')) continue
      const found = match(asked, { names: ['COMP', 'LIKE', 'CUSA', 'CUSL', 'QUAL', 'PERF', 'CSOR', 'ATTR'] }, lang)
      const m = found.kind === 'choices' ? found.read : found
      if (m?.kind !== 'topic') continue
      const y = options.filter(([t]) => t === m.topic).map(([, i]) => intents.indexOf(i as Intent))
      if (y.length) rows.push({ f: features(m.masked, lang), y, w: file.includes('real') ? 0.7 : 1.5 })
    }
  }
  const count = new Map<string, number>()
  for (const r of rows) for (const f of r.f) count.set(f, (count.get(f) ?? 0) + 1)
  const table = new Map<string, number[]>([['*', intents.map(() => 0)]])
  for (const [f, n] of count) if (n > 1) table.set(f, intents.map(() => 0))
  // Descida simples, com a ordem fixa: o resultado é sempre o mesmo.
  for (let epoch = 0; epoch < 60; epoch++) {
    const rate = 0.12 / (1 + epoch / 15)
    for (let k = 0; k < rows.length; k++) {
      const r = rows[(k * 7919 + epoch * 104729) % rows.length]
      const w = ['*', ...r.f].map((f) => table.get(f)).filter((x) => x !== undefined)
      const s = intents.map((_, j) => w.reduce((a, x) => a + x[j], 0))
      const top = Math.max(...s)
      const e = s.map((x) => Math.exp(x - top))
      const z = e.reduce((a, b) => a + b, 0)
      const inside = r.y.reduce((a, j) => a + e[j], 0)
      for (const x of w) for (let j = 0; j < intents.length; j++) x[j] += rate * r.w * ((r.y.includes(j) ? e[j] / inside : 0) - e[j] / z) - rate * 0.0015 * x[j]
    }
  }
  out[lang] = Object.fromEntries([...table].map(([f, x]) => [f, x.map((v) => Math.round(v * 100))] as const).filter(([f, x]) => f === '*' || x.some((v) => Math.abs(v) >= 6)).sort(([a], [b]) => (a < b ? -1 : 1)))
  console.log(lang, rows.length, 'exemplos,', Object.keys(out[lang]).length, 'pistas')
}
writeFileSync(`${target}/weights.json`, `{${Object.entries(out).map(([l, t]) => `"${l}":{\n${Object.entries(t).map(([f, x]) => `${JSON.stringify(f)}:[${x}]`).join(',\n')}\n}`).join(',\n')}}\n`)

// Segunda tabela: o assunto. Aprende com as situações, os nomes de cada ficha e as perguntas de treino.
const topicsOut: Record<string, unknown> = {}
for (const lang of ['pt', 'en'] as const) {
  const rows: { f: string[]; y: string; w: number }[] = []
  const add = (text: string, y: string, w: number) => { const f = clues(text, lang); if (f.length) rows.push({ f, y, w }) }
  for (const line of situations[lang].trim().split('\n')) { const [head, ...list] = line.split(' | '); for (const p of list) add(p, head.split(':')[0], 1) }
  for (const [id, c] of Object.entries(cards)) for (const w of c.words[lang === 'pt' ? 0 : 1]) add(w, id, 0.6)
  for (const line of readFileSync(`${root}scripts/chat/fora.${lang}.txt`, 'utf8').trim().split('\n')) add(line, 'nada', 1)
  for (const g of generated(lang)) add(g.text, g.topic, 0.3)
  for (const n of ['treino', 'treino2', 'treino3', 'treino4', 'treino5', 'treino6', 'treino8', 'alunos-treino', 'conferencia', 'final', 'prova2', 'prova3', 'prova4', 'prova5', 'prova6', 'prova7', ...(lang === 'en' ? ['treino.real'] : [])]) {
    const file = `${n}.${lang}.tsv`
    if ((skip && file.startsWith(skip)) || !existsSync(`${root}tests/chat/${file}`)) continue
    for (const [at, line] of readFileSync(`${root}tests/chat/${file}`, 'utf8').split('\n').entries()) {
      if (at % 5 === fold) continue
      if (!line.includes('\t') || line.startsWith('#') || line.includes(' >> ')) continue
      const [label, asked] = line.split('\t')
      const y = label.split('|')[0].split(':')[0]
      if (y === 'nada' || cards[y]) add(asked, y, 1)
    }
  }
  const names = [...new Set(rows.map((r) => r.y))].sort()
  const count = new Map<string, number>()
  for (const r of rows) for (const f of r.f) count.set(f, (count.get(f) ?? 0) + 1)
  const table = new Map<string, Float64Array>([['*', new Float64Array(names.length)]])
  for (const [f, n] of count) if (n > 1 || !f.includes(' ')) table.set(f, new Float64Array(names.length))
  const data = rows.map((r) => ({ y: names.indexOf(r.y), w: r.w, x: ['*', ...r.f].map((f) => table.get(f)).filter((x) => x !== undefined) }))
  const s = new Float64Array(names.length)
  for (let epoch = 0; epoch < 40; epoch++) {
    const rate = 0.25 / (1 + epoch / 12)
    for (let k = 0; k < data.length; k++) {
      const { x, y, w } = data[(k * 7919 + epoch * 104729) % data.length]
      s.fill(0)
      for (const v of x) for (let j = 0; j < s.length; j++) s[j] += v[j]
      const top = Math.max(...s)
      let z = 0
      for (let j = 0; j < s.length; j++) z += (s[j] = Math.exp(s[j] - top))
      for (const v of x) for (let j = 0; j < s.length; j++) v[j] += rate * w * ((j === y ? 1 : 0) - s[j] / z) - rate * 0.001 * v[j]
    }
  }
  topicsOut[lang] = { topics: names, table: Object.fromEntries([...table].map(([f, v]) => [f, [...v].flatMap((n, j) => (Math.abs(n) >= 0.12 ? [j, Math.round(n * 100)] : []))] as const).filter(([, v]) => v.length).sort(([a], [b]) => (a < b ? -1 : 1))) }
  console.log(lang, rows.length, 'frases,', names.length, 'assuntos')
}
writeFileSync(`${target}/topics.json`, `${JSON.stringify(topicsOut).replace(/\],"/g, '],\n"')}\n`)
