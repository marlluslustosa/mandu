import { readFileSync } from 'node:fs'
import { cards, has } from '../../src/chat/cards.ts'
import { match, type Match } from '../../src/chat/match.ts'
import type { Intent } from '../../src/chat/types.ts'

/** Mede o chat contra um arquivo de perguntas rotuladas. */
export interface Result { file: string; origin: string; label: string; question: string; got: string; trust?: { topic: number; intent: number }; doubt?: string[]; /** O assunto certo está entre as opções oferecidas. */ offered: boolean; ok: boolean; also: boolean; kind: 'certo' | 'tres' | 'recusa' | 'errado' }
/** Validação cruzada: só as perguntas que ficaram fora do treino. */
const fold = process.argv.includes('--dobra') ? Number(process.argv[process.argv.indexOf('--dobra') + 1]) : -1
const names = ['COMP', 'LIKE', 'CUSA', 'CUSL', 'QUAL', 'PERF', 'CSOR', 'ATTR']

/** Rótulo do que o chat respondeu; sem texto próprio para a intenção, a resposta não conta. */
export function labelOf(m: Match): string {
  if (m.kind === 'topic') return cards[m.topic].only ? m.topic : `${m.topic}:${m.intent}`
  if (m.kind === 'difference') return `dif:${(m.key ?? `${m.a}+${m.b}`).split('+').sort().join('+')}`
  if (m.kind === 'choices') return `escolha:${m.topics.join(',')}`
  return { hello: 'oi', thanks: 'obrigado', none: 'nada' }[m.kind]
}
export function measure(path: string): Result[] {
  const lang = path.includes('.en.') ? 'en' : 'pt'
  let origin = ''
  const out: Result[] = []
  for (const [at, line] of readFileSync(path, 'utf8').split('\n').entries()) {
    if (!line.trim()) continue
    if (line.startsWith('#')) { origin = line.slice(1).trim(); continue }
    if (fold >= 0 && at % 5 !== fold) continue
    const [label, asked] = line.split('\t')
    const [before, question] = asked.includes(' >> ') ? asked.split(' >> ') : [null, asked]
    let context: { topic?: string; intent?: Intent; names: string[] } = { names }
    if (before) {
      const m = match(before, context, lang)
      if (m.kind === 'topic') context = { ...context, topic: m.topic, intent: m.intent }
    }
    const m = match(question, context, lang)
    const got = labelOf(m)
    const wanted = label.split('|').map((x) => (x.startsWith('dif:') ? `dif:${x.slice(4).split('+').sort().join('+')}` : cards[x.split(':')[0]]?.only ? x.split(':')[0] : x))
    const ok = wanted.includes(got) && (m.kind !== 'topic' || has(m.topic, m.intent))
    const also = ok || (m.kind === 'topic' && !!m.also && has(m.topic, m.also) && wanted.includes(`${m.topic}:${m.also}`)) || (m.kind === 'topic' && !!m.verdict && ['corte', 'ler', 'melhorar'].some((k) => wanted.includes(`${m.topic}:${k}`)))
    const offered = m.kind === 'choices' && wanted.some((w) => (w.startsWith('dif:') ? w.slice(4).split('+').every((x) => m.topics.includes(x)) : m.topics.includes(w.split(':')[0])))
    out.push({ file: path, also, offered, origin, label, question: asked, got, ...(m.kind === 'topic' ? { trust: m.trust, doubt: m.doubt } : {}), ok, kind: ok ? 'certo' : m.kind === 'choices' ? 'tres' : m.kind === 'none' ? 'recusa' : 'errado' })
  }
  return out
}
export function table(rows: Result[]): string {
  const n = (k: Result['kind']) => rows.filter((r) => r.kind === k).length
  const p = (k: Result['kind']) => `${((100 * n(k)) / rows.length).toFixed(1)}%`
  return `${rows.length} perguntas: certo ${p('certo')}, com o complemento ${((100 * rows.filter((r) => r.also).length) / rows.length).toFixed(1)}%, três botões ${p('tres')} (com o assunto certo ${((100 * rows.filter((r) => r.offered).length) / rows.length).toFixed(1)}%), disse que não sabe ${p('recusa')}, errado ${p('errado')} (sem aviso ${((100 * rows.filter((r) => r.kind === 'errado' && !r.also && !r.doubt).length) / rows.length).toFixed(1)}%)`
}
if (process.argv[1]?.endsWith('mede.ts')) {
  const show = process.argv.includes('--erros')
  const trust = process.argv.includes('--folga')
  for (const f of process.argv.slice(2).filter((a) => a.endsWith('.tsv'))) {
    const rows = measure(f)
    console.log(f.split('/').pop(), table(rows))
    for (const o of new Set(rows.map((r) => r.origin))) if (o) console.log('   ', o, table(rows.filter((r) => r.origin === o)))
    if (trust) for (const r of rows) console.log(`@\t${r.kind}\t${r.also ? 1 : 0}\t${r.trust?.topic.toFixed(3) ?? '-'}\t${r.trust?.intent.toFixed(3) ?? '-'}\t${r.label}\t${r.got}\t${r.question}\t${(r.doubt ?? []).join(',')}`)
    if (show) for (const r of rows.filter((x) => !x.ok)) console.log(`${r.also ? ' (compl.)' : ''}  ${r.label}\t→ ${r.got}\t${r.question}`)
  }
}
