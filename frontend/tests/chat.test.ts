import { readdirSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('document', { baseURI: 'http://teste/', addEventListener: () => {}, removeEventListener: () => {} })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))
const { bootstrapChunk, bootstrapOriginal } = await import('../src/core/bootstrap.ts')
const { estimate } = await import('../src/core/estimate.ts')
const { predict } = await import('../src/core/predict.ts')
const { buildSummary } = await import('../src/core/summary.ts')
const { examples, openExample } = await import('../src/data/examples.ts')
const { toEngine } = await import('../src/model/toEngine.ts')
const { buildReport } = await import('../src/report/build.ts')
const { reportFacts } = await import('../src/report/facts.ts')
const { cellText } = await import('../src/report/render.ts')
const { analysisIds } = await import('../src/analyses/compute.ts')
const { dataAnalysisIds } = await import('../src/stats/compute.ts')
const { reply } = await import('../src/chat/answer.ts')
const { cards, differenceOf, has } = await import('../src/chat/cards.ts')
const { match } = await import('../src/chat/match.ts')
const { situations } = await import('../src/chat/situations.ts')
const { intents } = await import('../src/chat/types.ts')
const { measure } = await import('./chat/mede.ts')
import type { Facts } from '../src/chat/numbers.ts'
import type { Results } from '../src/state/analysis.ts'

const nothing: Facts = { open: false, data: false, constructs: 0, calculated: false, issues: [], sections: [], missing: [], runs: [] }
async function facts(id: string, lang: 'pt' | 'en', boot: boolean): Promise<Facts> {
  const p = await openExample(examples.find((e) => e.id === id)!, lang)
  const model = p.models.find((m) => m.id === p.activeModel)!
  const input = toEngine(model, p.dataset!, p.settings)
  const { spec, data } = input
  const { layout, original } = bootstrapOriginal(spec, data)
  const results: Results = {
    input, estimate: estimate(spec, data), failure: null, staleBootstrap: false, stalePrediction: false,
    bootstrap: boot ? buildSummary('core', spec, layout, original, bootstrapChunk(spec, data, 123, 1, 60), { samples: 60, seed: 123, alpha: 0.05, tails: 2 }) : null,
    prediction: boot ? predict(spec, data, { folds: 10, reps: 1, seed: 1, technique: 'direct' }) : null,
  }
  return { open: true, data: true, constructs: model.constructs.length, calculated: true, issues: [], runs: [], ...buildReport({ model, facts: reportFacts(model, p.dataset!, input), settings: p.settings, results, lang }) }
}

describe('fichas', () => {
  it('toda análise da ferramenta tem ficha', () => {
    const runs = new Set(Object.values(cards).map((c) => c.run))
    const tasks = ['pls', 'formative', 'higher', 'predict', 'ipma', 'sample']
    expect([...analysisIds, ...tasks].filter((id) => !runs.has(`model:${id}` as never))).toEqual([])
    expect(dataAnalysisIds.filter((id) => !runs.has(`data:${id}`))).toEqual([])
  })
  it('toda referência entre fichas existe, e todo assunto do banco de situações também', () => {
    expect(Object.entries(cards).flatMap(([id, c]) => (c.near ?? []).filter((n) => !cards[n]).map((n) => `${id}: ${n}`))).toEqual([])
    for (const lang of ['pt', 'en'] as const)
      for (const line of situations[lang].trim().split('\n')) {
        const [topic, intent] = line.split(' | ')[0].trim().split(':')
        expect(cards[topic], topic).toBeDefined()
        if (intent) expect(has(topic, intent as never), `${topic}:${intent}`).toBe(true)
      }
  })
  it('o que está entre aspas nas instruções existe na tela', () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(`${d}/${f}`).isDirectory() ? (f === 'chat' ? [] : walk(`${d}/${f}`)) : /\.tsx?$/.test(f) ? [`${d}/${f}`] : []))
    const screen = walk(new URL('../src', import.meta.url).pathname).map((f) => readFileSync(f, 'utf8')).join('\n').toLowerCase()
    const free = new Set(['strongly agree', 'concordo totalmente'])
    const lost = Object.entries(cards).flatMap(([id, c]) => [c.fazer, c.only].flatMap((p) => p ?? []).flatMap((s) => [...s.matchAll(/“([^”]+)”/g)].map((x) => x[1].toLowerCase().replace(/[….,;]+$/, '')).filter((x) => !free.has(x) && !screen.includes(x)).map((x) => `${id}: ${x}`)))
    expect(lost).toEqual([])
  })
  it('cada intenção com resposta tem texto nos dois idiomas, com fonte existente', () => {
    for (const lang of ['pt', 'en'] as const)
      for (const id of Object.keys(cards))
        for (const intent of intents) {
          if (!has(id, intent)) continue
          const r = reply({ kind: 'topic', topic: id, intent, values: [], names: [], sure: true, masked: '' }, '', nothing, lang)
          expect(r.text.join('').length, `${id}:${intent}`).toBeGreaterThan(10)
          expect(r.text.join(' '), `${id}:${intent}`).not.toMatch(/undefined|NaN|\[object/)
          expect(r.buttons.every((b) => b.label && (b.go || b.ask || b.see || b.who || b.guide)), `${id}:${intent}`).toBe(true)
        }
  })
})

describe('números', () => {
  it.each([['corp-extended', 'pt'], ['corp', 'en'], ['ecsi', 'pt'], ['influencer', 'en']] as const)('%s em %s: cada valor do chat está no relatório, com o mesmo sinal', async (id, lang) => {
    const f = await facts(id, lang, true)
    let seen = 0
    for (const topic of Object.keys(cards).filter((k) => has(k, 'meu') && !cards[k].only)) {
      const r = reply({ kind: 'topic', topic, intent: 'meu', values: [], names: [], sure: true, masked: '' }, lang === 'pt' ? 'qual o maior' : 'which is the highest', f, lang)
      expect(r.text.length, topic).toBeGreaterThan(0)
      if (!r.numbers) continue
      const section = f.sections.find((s) => s.id === r.numbers!.section)!
      const cells = new Map<string, string[]>()
      for (const t of section.tables) for (const row of t.rows) {
        cells.set(row.head, [...(cells.get(row.head) ?? []), ...row.cells.map((c) => `${cellText(c, lang)}|${c.status ?? ''}`)])
        row.cells.forEach((c, k) => { for (const link of [' → ', ' – ']) { const pair = `${row.head}${link}${t.columns[k]}`; cells.set(pair, [...(cells.get(pair) ?? []), `${cellText(c, lang)}|${c.status ?? ''}`]) } })
      }
      for (const l of r.numbers.lines) {
        seen++
        const there = cells.get(l.head) ?? []
        for (const v of l.values) expect(there.some((x) => x.startsWith(`${v}|`)), `${topic}, ${l.head}: ${v}`).toBe(true)
        if (l.status) expect(there.some((x) => x.endsWith(`|${l.status}`)), `${topic}, ${l.head}: ${l.status}`).toBe(true)
      }
      const judged = r.numbers.judged
      if (judged) expect(judged.ok + judged.warn.length + judged.bad.length).toBeGreaterThan(0)
    }
    expect(seen).toBeGreaterThan(60)
  })
  it('estados sem número dizem o motivo', async () => {
    const say = (q: string, f: Facts) => reply(match(q, {}, 'pt'), q, f, 'pt').text.join(' ')
    expect(say('minha AVE está boa?', nothing)).toContain('Ainda não há dados')
    expect(say('minha AVE está boa?', { ...nothing, open: true, data: true })).toContain('não há modelo desenhado')
    expect(say('minha AVE está boa?', { ...nothing, open: true, data: true, constructs: 2 })).toContain('Clique em Calcular')
    expect(say('minha AVE está boa?', { ...nothing, open: true, data: true, constructs: 2, issues: ['Falta um indicador.'] })).toContain('Falta um indicador.')
    const f = await facts('corp', 'pt', false)
    expect(say('minhas hipóteses foram confirmadas?', f)).toContain('falta rodar: Bootstrapping')
    expect(say('minha moderação deu significativa?', f)).toContain('não tem moderação')
    expect(say('meu teste t deu significativo?', f)).toContain('ainda não foi feita')
  })
  it('sem significância e maior valor batem com o relatório', async () => {
    const f = await facts('corp', 'pt', true)
    const q = 'quais hipóteses foram confirmadas?'
    const text = reply(match(q, {}, 'pt'), q, f, 'pt').text.join(' ')
    const rows = f.sections.find((s) => s.id === 'boot-paths')!.tables[0].rows
    const weak = rows.filter((r) => /^não/.test(String(r.cells.at(-1)!.v))).map((r) => r.head)
    expect(text).toContain(`${rows.length - weak.length} de ${rows.length}`)
    for (const w of weak) expect(text).toContain(w)
    const top = 'qual constructo tem o maior r2'
    const r2 = f.sections.find((s) => s.id === 'r2')!.tables[0].rows
    const best = [...r2].sort((a, b) => (b.cells[0].v as number) - (a.cells[0].v as number))[0]
    expect(reply(match(top, {}, 'pt'), top, f, 'pt').text.join(' ')).toContain(`O maior é ${best.head}`)
  })
})

describe('perguntas', () => {
  it('as perguntas de treino continuam reconhecidas', () => {
    const dir = new URL('./chat/', import.meta.url).pathname
    const share = (re: RegExp) => { const rows = readdirSync(dir).filter((f) => re.test(f)).flatMap((f) => measure(dir + f)); return rows.filter((r) => r.ok).length / rows.length }
    expect(share(/^(treino|final|conferencia|prova).*pt\.tsv$/)).toBeGreaterThan(0.93)
    expect(share(/^(treino\d*|final|prova\d)\.en\.tsv$/)).toBeGreaterThan(0.9)
  })
  it('a diferença citada pelo casador tem texto', () => {
    expect(differenceOf('pls', 'cbsem')?.text[0]).toContain('CB-SEM')
    expect(match('diferença entre alfa e confiabilidade composta', {}, 'pt')).toMatchObject({ kind: 'difference' })
  })
  it('sem segurança do assunto, oferece até três opções, e cada botão responde ao que foi pedido', () => {
    const q = 'já desenhei tudo, onde eu dou play?'
    const m = match(q, {}, 'pt')
    expect(m).toMatchObject({ kind: 'choices' })
    const r = reply(m, q, nothing, 'pt')
    expect(r.buttons.length).toBeGreaterThan(1)
    expect(r.buttons.length).toBeLessThanOrEqual(3)
    expect(new Set(r.buttons.map((b) => b.label)).size).toBe(r.buttons.length)
    const calculate = r.buttons.find((b) => b.ask?.topic === 'calcular')!
    expect(calculate.ask).toMatchObject({ question: q })
    expect(reply(calculate.ask!.read!, q, nothing, 'pt').text.join(' ')).toContain('Calcular')
    // Pergunta curta com o nome da medida tem resposta na hora.
    for (const [ask, topic] of [['o que é AVE?', 'ave'], ['qual o valor mínimo do HTMT?', 'htmt'], ['alfa de 0,65 serve?', 'alfa']]) expect(match(ask, {}, 'pt')).toMatchObject({ kind: 'topic', topic })
  })
  it('nome de constructo do projeto não é lido como assunto', () => {
    expect(match('qual o R² de Satisfação?', { names: ['Satisfação', 'Lealdade'] }, 'pt')).toMatchObject({ kind: 'topic', topic: 'r2', intent: 'meu', names: ['Satisfação'] })
  })
  it('milhares de frases estranhas: nunca trava, nunca dá erro, sempre responde igual', () => {
    const pieces = ['ave', 'AVE', 'r²', '0,5', '-3', '...', '🙂', '<b>', '__proto__', 'constructor', 'toString', 'quero', 'não', 'é', 'htmt', 'nada', '((', '\\', '$1', '%', 'meu', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'والله', '中文', '>>', 'p<0,05', 'como', 'teste t', '1e999', '\n', '"', "'", 'hasOwnProperty', 'e', 'ou']
    let s = 7
    const next = (n: number) => { s = (s * 48271) % 2147483647; return s % n }
    const start = performance.now()
    for (let i = 0; i < 4000; i++) {
      const q = Array.from({ length: next(12) }, () => pieces[next(pieces.length)]).join(next(5) ? ' ' : '')
      const lang = i % 2 ? 'pt' : 'en'
      const m = match(q, i % 3 ? {} : { topic: 'ave', intent: 'oque', names: ['a.*', '((', 'QUAL'] }, lang)
      const r = reply(m, q, nothing, lang)
      expect(r.text.length, q).toBeGreaterThan(0)
      if (i % 50 === 0) expect(reply(match(q, i % 3 ? {} : { topic: 'ave', intent: 'oque', names: ['a.*', '((', 'QUAL'] }, lang), q, nothing, lang)).toEqual(r)
    }
    expect(match('a'.repeat(100_000), {}, 'pt').kind).toBeDefined()
    expect((performance.now() - start) / 4000).toBeLessThan(15)
  })
})
