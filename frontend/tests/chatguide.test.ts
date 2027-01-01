import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('document', { baseURI: 'http://teste/', addEventListener: () => {}, removeEventListener: () => {} })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))
const { openExample } = await import('../src/data/examples.ts')
const { exampleOf, recipeFor } = await import('../src/data/prefill.ts')
const { reply } = await import('../src/chat/answer.ts')
const { cards } = await import('../src/chat/cards.ts')
const { deep } = await import('../src/chat/deep.ts')
const { guideTo } = await import('../src/chat/guide.ts')
const { match } = await import('../src/chat/match.ts')
const { roomOf } = await import('../src/chat/rooms.ts')
const { seeOf } = await import('../src/chat/see.ts')
const { welcome } = await import('../src/chat/who.ts')
import type { Facts } from '../src/chat/numbers.ts'

const nothing: Facts = { open: false, data: false, constructs: 0, calculated: false, issues: [], sections: [], missing: [], runs: [] }
const talk = { seen: new Set<string>(), practice: false }
const data = async (id: string) => (await openExample(exampleOf(id)!, 'pt', true)).dataset!

describe('Que análise eu faço?', () => {
  it.each(['pt', 'en'] as const)('em %s, todo caminho termina em uma análise, com explicação e exemplo', (lang) => {
    const ends = new Set<string>()
    const walk = (r: ReturnType<typeof guideTo>, deepness: number, path: string) => {
      expect(deepness, path).toBeLessThan(8)
      expect(new Set(r.buttons.map((b) => b.label)).size, path).toBe(r.buttons.length)
      const on = r.buttons.filter((b) => b.guide && !/^(Mudar|Change)/.test(b.label))
      if (on.length) { for (const b of on) walk(guideTo(b.guide!, null, lang), deepness + 1, `${path} > ${b.label}`); return }
      const about = r.buttons.find((b) => b.ask)!.ask!.topic
      ends.add(about)
      expect(cards[about].oque, path).toBeDefined()
      expect(r.buttons.some((b) => b.see === about), `${path}: exemplo de ${about}`).toBe(true)
      for (const b of r.buttons) if (b.ask) expect(cards[b.ask.topic], path).toBeDefined()
    }
    walk(guideTo([], null, lang), 0, '')
    expect(ends.size).toBeGreaterThan(18)
  })
  it('dois grupos e uma nota levam ao teste t; a resposta anterior pode mudar', () => {
    const r = guideTo([['goal', 'compare'], ['type', 'number'], ['same', 'no'], ['groups', '2']], null, 'pt')
    expect(r.text[0]).toContain('Teste t')
    expect(r.buttons.at(-1)!.guide).toHaveLength(3)
    expect(guideTo([['goal', 'compare'], ['type', 'unsure']], null, 'pt').text.join(' ')).toContain('Tempo até acontecer')
  })
  it('com dados, cita as colunas, esconde o que não existe e pula o que já sabe', async () => {
    const birds = await data('penguins')
    const r = guideTo([['goal', 'compare']], birds, 'pt')
    expect(r.buttons.map((b) => b.label).join(' ')).toMatch(/Notas ou números \(.*\).*Categorias \(.*\)/)
    const only = { ...birds, columns: birds.columns.filter((c) => c.kind === 'number') }
    const jumped = guideTo([['goal', 'relate']], only, 'pt')
    expect(jumped.text.join(' ')).toContain('Pulei uma pergunta')
    expect(jumped.text.join(' ')).toContain('Correlação')
    expect(jumped.buttons[0].go).toEqual({ run: 'data:relate' })
  })
})

describe('quem vem da pesquisa qualitativa', () => {
  it('sem nada aberto, a conversa pergunta de onde a pessoa vem e guarda a resposta', () => {
    const room = roomOf('inicio', nothing, 'pt', talk)
    expect(room.text).toContain('Você é um pesquisador qualitativo?')
    expect(room.buttons.map((b) => b.who)).toEqual(['quali', 'both', 'quant'])
    expect(room.also!.length).toBeGreaterThan(2)
    expect(roomOf('inicio', nothing, 'pt', { ...talk, who: 'quali' }).buttons[0].ask!.topic).toBe('entrevistas')
    const yes = welcome('quali', null, 'pt', new Set())
    expect(yes.versus!.rows).toHaveLength(6)
    expect(yes.buttons.every((b) => cards[b.ask!.topic])).toBe(true)
  })
  it('as explicações ganham exemplos de entrevistas só para quem disse que sim', () => {
    const ask = (who: 'quali' | 'quant' | null) => reply({ kind: 'topic', topic: 'valorp', intent: 'oque', values: [], names: [], sure: true, masked: '' }, '', nothing, 'pt', { ...talk, who }).text.join(' ')
    expect(ask('quali')).toContain('Com entrevistas:')
    expect(ask('quant')).not.toContain('Com entrevistas:')
    expect(ask(null)).not.toContain('Com entrevistas:')
  })
  it('as dez analogias aparecem e cada uma abre o assunto da estatística', () => {
    const r = reply({ kind: 'topic', topic: 'analogias', intent: 'oque', values: [], names: [], sure: true, masked: '' }, '', nothing, 'pt', talk)
    expect(deep.analogias.doubts.filter((d) => d.to && cards[d.to])).toHaveLength(10)
    expect(r.buttons.filter((b) => b.ask?.way?.startsWith('d'))).toHaveLength(10)
  })
})

it('todo exemplo oferecido pela conversa tem a receita pronta da análise', async () => {
  for (const id of Object.keys(cards)) {
    const see = seeOf(id)
    if (deep[id] || !see) continue
    const e = exampleOf(see.example)
    expect(e, id).toBeDefined()
    expect(recipeFor(see.run!, await openExample(e!, 'pt', true)), id).toBeDefined()
  }
})

it('as perguntas de iniciantes, de qualitativos e sobre os dados recebem a resposta certa', () => {
  for (const lang of ['pt', 'en'] as const) {
    const rows = ['iniciantes', 'dados'].map((k) => readFileSync(new URL(`chat/${k}.${lang}.tsv`, import.meta.url), 'utf8')).join('\n').split('\n').filter((l) => l.includes('\t')).map((l) => l.split('\t'))
    const wrong = rows.filter(([label, q]) => {
      const m = match(q, { names: [] }, lang)
      const wanted = label.split('|').map((x) => x.split(':')[0])
      // Três botões com o assunto certo em primeiro lugar também servem.
      return m.kind === 'choices' ? m.topics[0] !== wanted[0] : m.kind !== 'topic' || !wanted.includes(m.topic)
    }).map(([, q]) => q)
    expect(wrong).toEqual([])
  }
})
