import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('document', { baseURI: 'http://teste/', addEventListener: () => {}, removeEventListener: () => {} })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))
const { bootstrapChunk, bootstrapOriginal } = await import('../src/core/bootstrap.ts')
const { estimate } = await import('../src/core/estimate.ts')
const { predict } = await import('../src/core/predict.ts')
const { buildSummary } = await import('../src/core/summary.ts')
const { openExample } = await import('../src/data/examples.ts')
const { exampleOf, recipeFor } = await import('../src/data/prefill.ts')
const { toEngine } = await import('../src/model/toEngine.ts')
const { buildReport } = await import('../src/report/build.ts')
const { reportFacts } = await import('../src/report/facts.ts')
const { sectionOf } = await import('../src/analyses/index.ts')
const { reply, tell } = await import('../src/chat/answer.ts')
const { cards, has } = await import('../src/chat/cards.ts')
const { deep } = await import('../src/chat/deep.ts')
const { mapOf } = await import('../src/chat/map.ts')
const { mine } = await import('../src/chat/numbers.ts')
const { roomOf } = await import('../src/chat/rooms.ts')
const { intents } = await import('../src/chat/types.ts')
const { walk } = await import('../src/chat/store.ts')
import type { Button, Reply, Way } from '../src/chat/answer.ts'
import type { Facts } from '../src/chat/numbers.ts'
import type { Intent } from '../src/chat/types.ts'
import type { Results } from '../src/state/analysis.ts'

const nothing: Facts = { open: false, data: false, constructs: 0, calculated: false, issues: [], sections: [], missing: [], runs: [] }
const made = new Map<string, Promise<Facts>>()
const facts = (id: string, lang: 'pt' | 'en', model?: number) => {
  const k = `${id}${lang}${model}`
  if (!made.has(k)) made.set(k, (async () => {
    const p = await openExample(exampleOf(id)!, lang, true, model)
    const m = p.models.find((x) => x.id === p.activeModel)!
    const input = toEngine(m, p.dataset!, p.settings)
    const { spec, data } = input
    const { layout, original } = bootstrapOriginal(spec, data)
    const results: Results = {
      input, estimate: estimate(spec, data), failure: null, staleBootstrap: false, stalePrediction: false,
      bootstrap: buildSummary('core', spec, layout, original, bootstrapChunk(spec, data, 123, 1, 60), { samples: 60, seed: 123, alpha: 0.05, tails: 2 }),
      prediction: predict(spec, data, { folds: 10, reps: 1, seed: 1, technique: 'direct' }),
    }
    return { open: true, data: true, constructs: m.constructs.length, calculated: true, issues: [], runs: [], ...buildReport({ model: m, facts: reportFacts(m, p.dataset!, input), settings: p.settings, results, lang }) }
  })())
  return made.get(k)!
}
const topics = Object.keys(deep)
const said = (b: Button, f: Facts, lang: 'pt' | 'en', seen: Set<string>, practice = false): Reply => {
  const { topic, intent, way } = b.see ? { topic: b.see, intent: 'oque' as Intent, way: 'look' as Way } : b.ask!
  return way && !intents.includes(way as Intent)
    ? tell(topic, way as Exclude<Way, Intent>, f, lang, { seen, practice })
    : reply({ kind: 'topic', topic, intent, values: [], names: [], sure: true, masked: '' }, '', f, lang, { seen, practice })
}
const idOf = (b: Button) => (b.see ? `${b.see}:see` : `${b.ask!.topic}:${b.ask!.way ?? b.ask!.intent}`)

describe('textos próprios dos assuntos', () => {
  it('todo assunto tem dúvida e base; os de estatística, também explicação mais simples e exemplo, nos dois idiomas', () => {
    // "Que análise eu faço?" responde com perguntas próprias.
    expect(Object.keys(cards).filter((id) => !deep[id])).toEqual(['qualteste'])
    expect(topics.filter((id) => !cards[id].only && !(deep[id].plain && deep[id].see))).toEqual([])
    for (const [id, d] of Object.entries(deep)) {
      expect(cards[id], id).toBeDefined()
      expect(d.base.filter((b) => !cards[b] || b === id), id).toEqual([])
      expect(d.doubts.length, id).toBeGreaterThan(0)
      for (const [pt, en] of [d.ask, ...(d.plain ? [d.plain] : []), ...(d.see ? [d.see.does, d.see.look] : []), ...d.doubts.flatMap((x) => [x.q, x.a])]) {
        expect(pt, id).not.toBe(en)
        // Vírgula nos decimais em português, ponto em inglês.
        expect(pt, id).not.toMatch(/\b0\.\d/)
        expect(en, id).not.toMatch(/\b0,\d/)
      }
      expect(d.ask[0].length + d.ask[1].length, id).toBeLessThan(120)
    }
  })
  it('a dúvida que cita um limite tem a fonte do limite no mesmo assunto', () => {
    const own = new Set(['correlacao', 'cbsem', 'controle', 'sem', 'quantositens'])
    const lost = topics.filter((id) => !own.has(id) && deep[id].doubts.some(({ a }) => /0,\d/.test(a[0])) && !cards[id].limit?.length && !cards[id].by?.length)
    expect(lost).toEqual([])
  })
})

describe('exemplos da conversa', () => {
  it.each(['pt', 'en'] as const)('em %s, cada exemplo existe, tem a receita da análise e chega à parte e à tabela prometidas', async (lang) => {
    for (const id of topics) {
      const { see } = deep[id]
      if (!see) continue
      const e = exampleOf(see.example)
      expect(e?.models[see.model ?? 0] ?? (see.view || see.run?.startsWith('data:') || undefined), id).toBeDefined()
      const project = await openExample(e!, lang, true, see.model ?? 0)
      if (see.run && !see.roles && !['model:bootstrap', 'model:predict'].includes(see.run)) expect(recipeFor(see.run, project), `${id}: receita`).toBeDefined()
      const own = see.run && !['model:bootstrap', 'model:predict'].includes(see.run)
      if (own) { if (!see.run!.startsWith('data:')) expect(see.section, id).toBe(sectionOf[see.run!.slice(6) as never]); continue }
      if (!see.section) continue
      const f = await facts(see.example, lang, see.model ?? 0)
      const section = f.sections.find((s) => s.id === see.section)
      expect(section, `${id}: ${see.section}`).toBeDefined()
      // O texto dos resultados é só texto.
      if (see.section === 'writeup') continue
      expect(section!.tables[see.table ?? 0], `${id}: tabela`).toBeDefined()
    }
  })
  it('o exemplo do HTMT traz os números do relatório, diz o que olhar e o que perguntar', async () => {
    const f = await facts('corp', 'pt', 0)
    const r = tell('htmt', 'look', f, 'pt', { seen: new Set(['htmt:oque']), practice: true })
    expect(r.numbers?.section).toBe('discriminant')
    expect(r.text[1]).toContain('Procure o maior')
    expect(r.buttons.map((b) => b.label)).toEqual(['O que seria um valor ruim?', 'Como interpreto?', 'Uso 0,85 ou 0,90?'])
  })
})

it('a tabela da conversa traz primeiro as colunas e as linhas que o texto cita', () => {
  const columns = ['Casos', 'Antes', 'Depois', 'Mudança']
  const rows = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((head, i) => ({ head, cells: [10, i, i, i + 0.137].map((v) => ({ v })) }))
  const at = { ...nothing, sections: [{ id: 'x', title: 'x', tables: [{ columns, rows, corner: '' }] }] } as unknown as Facts
  const got = mine(at, [{ section: 'x' }], [], '', 'pt', 0, 'a coluna “Mudança”: 7,14 no último grupo')!
  expect(got.columns).toEqual(['Casos', 'Antes', 'Mudança'])
  expect(got.lines[0]).toMatchObject({ head: 'h' })
  expect(mine(at, [{ section: 'x' }], [], '', 'pt')!.columns).toEqual(['Casos', 'Antes', 'Depois'])
})

describe('botões', () => {
  it('o caminho do HTMT, do começo ao fim', async () => {
    const f = await facts('corp', 'pt', 0)
    const talk = { seen: new Set<string>(), practice: false }
    const start = roomOf('relatorio:discriminant', f, 'pt', talk)
    expect(start.topic).toBe('htmt')
    expect(start.buttons.map((b) => b.label).slice(0, 3)).toEqual(['O que é HTMT?', 'O meu está bom?', 'O que é um constructo?'])
    const first = said(start.buttons[0], f, 'pt', talk.seen)
    expect(first.buttons.map((b) => b.label)).toEqual(['Que valor é bom?', 'O meu está bom?', 'Carregar um exemplo e calcular o HTMT', 'Ainda não entendi'])
    talk.seen.add('htmt:oque')
    const again = said(first.buttons[3], f, 'pt', talk.seen)
    expect(again.text.join(' ')).toContain('satisfação')
    expect(again.buttons.map((b) => b.label).slice(0, 3)).toEqual(['O que é um constructo?', 'O que é correlação?', 'Carregar um exemplo e calcular o HTMT'])
  })
  it('um valor fora do critério passa à frente', async () => {
    const f = await facts('corp', 'pt', 0)
    const section = f.sections.find((s) => s.id === 'discriminant')!
    const [table, ...others] = section.tables
    const worse = { ...table, rows: table.rows.map((r) => ({ ...r, cells: r.cells.map((c) => (typeof c.v === 'number' ? { ...c, v: 0.97, status: 'bad' as const } : c)) })) }
    const high: Facts = { ...f, sections: f.sections.map((s) => (s === section ? { ...s, tables: [worse, ...others] } : s)) }
    const talk = { seen: new Set<string>(), practice: false }
    expect(roomOf('relatorio:discriminant', high, 'pt', talk).buttons[0].label).toBe('O que faço com o valor que não atende?')
    expect(reply({ kind: 'topic', topic: 'htmt', intent: 'oque', values: [], names: [], sure: true, masked: '' }, '', high, 'pt', talk).buttons[0].label).toBe('O que faço com o valor que não atende?')
    // No exemplo, os números não são da pessoa.
    expect(roomOf('relatorio:discriminant', high, 'pt', { ...talk, practice: true }).buttons[0].label).toBe('O que é HTMT?')
  })
  it.each(['pt', 'en'] as const)('em %s, seguir qualquer botão nunca repete, nunca trava e nunca fica sem saída', async (lang) => {
    for (const f of [nothing, await facts('corp', lang, 0)])
      for (const start of topics)
        for (const choose of [0, 1, 2, 3]) {
          const seen = new Set<string>()
          let b: Button = { label: '', ask: { topic: start, intent: 'oque' } }
          for (let i = 0; i < 25; i++) {
            const r = said(b, f, lang, seen)
            seen.add(idOf(b))
            if (b.see) seen.add(`${b.see}:look`)
            expect(r.text.join('').length, `${start}/${choose}/${i}`).toBeGreaterThan(10)
            expect(r.text.join(' ')).not.toMatch(/undefined|NaN|\[object/)
            const on = r.buttons.filter((x) => x.ask || x.see)
            expect(new Set(r.buttons.map((x) => x.label)).size, `${start}/${choose}/${i}: rótulo repetido`).toBe(r.buttons.length)
            expect(on.length, `${start}/${choose}/${i}: poucos botões em ${idOf(b)}`).toBeGreaterThanOrEqual(3)
            // Uma porta de entrada mostra tudo o que abre.
            expect(on.length, `${start}/${choose}/${i}`).toBeLessThanOrEqual(deep[b.see ?? b.ask!.topic]?.menu ? 13 : 5)
            expect(on.map(idOf).filter((k) => seen.has(k)), `${start}/${choose}/${i}: já lido`).toEqual([])
            // Sai do modelo de caminhos só para fichas que têm os botões de antes.
            const next = on.filter((x) => x.see || deep[x.ask!.topic])
            if (!next.length) break
            b = next[Math.min(choose, next.length - 1)]
          }
        }
  })
  it('todo assunto está no mapa, uma vez, e toda explicação é alcançável', () => {
    for (const lang of ['pt', 'en'] as const) {
      const all = mapOf(lang).flatMap((g) => g.topics)
      expect(all.filter((x, i) => all.indexOf(x) !== i)).toEqual([])
      expect(Object.keys(cards).filter((c) => !all.includes(c))).toEqual([])
      expect(all.filter((c) => !cards[c])).toEqual([])
    }
    // Do primeiro botão, seguindo todos, chega-se a cada texto escrito do assunto.
    for (const id of topics) {
      const seen = new Set<string>()
      const queue: Button[] = [{ label: '', ask: { topic: id, intent: 'oque' } }]
      for (let i = 0; i < 200 && queue.length; i++) {
        const b = queue.shift()!
        if (seen.has(idOf(b))) continue
        const r = said(b, nothing, 'pt', seen)
        seen.add(idOf(b))
        queue.unshift(...r.buttons.filter((x) => (x.see ?? x.ask?.topic) === id))
      }
      const wanted = [...(deep[id].plain ? [`${id}:plain`] : []), ...(deep[id].see ? [`${id}:see`] : []), ...deep[id].doubts.map((_, i) => `${id}:d${i}`), ...intents.filter((k) => k !== 'meu' && (cards[id].only ? k === 'oque' : has(id, k))).map((k) => `${id}:${k}`)]
      expect(wanted.filter((k) => !seen.has(k)), id).toEqual([])
    }
  })
  it('em cada parte do relatório, a conversa começa pelo assunto dela', async () => {
    const talk = { seen: new Set<string>(), practice: false }
    for (const lang of ['pt', 'en'] as const)
      for (const [id, model] of [['corp', 0], ['corp', 2], ['corp', 3], ['corp-extended', 1]] as const) {
        const f = await facts(id, lang, model)
        for (const s of f.sections) {
          const room = roomOf(`relatorio:${s.id}`, f, lang, talk)
          expect(room.topic ?? '', s.id).not.toBe('')
          expect(room.text).toContain(s.title)
          expect(room.buttons.length, s.id).toBeGreaterThanOrEqual(3)
        }
      }
  })
  it('o caminho no alto cresce pelos botões e recomeça em pergunta nova', () => {
    expect(walk(['htmt'], 'constructo', true)).toEqual(['htmt', 'constructo'])
    expect(walk(['htmt', 'constructo', 'indicador'], 'htmt', true)).toEqual(['htmt'])
    expect(walk(['htmt', 'constructo'], 'vif', false)).toEqual(['vif'])
  })
})
