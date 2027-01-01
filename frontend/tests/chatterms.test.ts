import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('document', { baseURI: 'http://teste/', addEventListener: () => {}, removeEventListener: () => {} })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))
const { bootstrapChunk, bootstrapOriginal } = await import('../src/core/bootstrap.ts')
const { estimate } = await import('../src/core/estimate.ts')
const { predict } = await import('../src/core/predict.ts')
const { buildSummary } = await import('../src/core/summary.ts')
const { openExample } = await import('../src/data/examples.ts')
const { exampleOf } = await import('../src/data/prefill.ts')
const { toEngine } = await import('../src/model/toEngine.ts')
const { buildReport } = await import('../src/report/build.ts')
const { reportFacts } = await import('../src/report/facts.ts')
const { analysisIds, definitionOf } = await import('../src/analyses/index.ts')
const { translator } = await import('../src/i18n.ts')
const { dataDefinition } = await import('../src/stats/index.ts')
const { dataAnalysisIds } = await import('../src/stats/compute.ts')
const { lost } = await import('./terms.ts')
const { cards } = await import('../src/chat/cards.ts')
const { listTerms, tellTerm, termAsked, termOf, termsAt, termsIn } = await import('../src/chat/glossary.ts')
const { rows } = await import('../src/chat/terms.ts')
import type { Section } from '../src/report/types.ts'

const langs = ['pt', 'en'] as const
describe('termos da tela', () => {
  it('cada termo tem nome, explicação e assunto válidos nos dois idiomas', () => {
    for (const [pt, en, says, saysEn, to] of rows) {
      expect(says, pt).not.toBe(saysEn)
      expect(says.length, pt).toBeGreaterThan(20)
      expect(says.length, pt).toBeLessThan(330)
      expect(en, pt).not.toBe('')
      // Um limite numérico pede fonte, e a fonte fica no assunto.
      expect(says.replace(/0,(95|50|05)/g, ''), pt).not.toMatch(/\d,\d/)
      if (to) expect(cards[to], `${pt}: ${to}`).toBeDefined()
    }
  })
  it.each(langs)('em %s, toda coluna do relatório do modelo tem explicação', async (lang) => {
    const out = new Set<string>()
    for (const [id, model] of [['corp', 0], ['corp', 2], ['corp', 3], ['corp-extended', 1]] as const) {
      const p = await openExample(exampleOf(id)!, lang, true, model)
      const m = p.models.find((x) => x.id === p.activeModel)!
      const input = toEngine(m, p.dataset!, p.settings)
      const { spec, data } = input
      const { layout, original } = bootstrapOriginal(spec, data)
      const { sections } = buildReport({
        model: m, facts: reportFacts(m, p.dataset!, input), settings: p.settings, lang,
        results: {
          input, estimate: estimate(spec, data), failure: null, staleBootstrap: false, stalePrediction: false,
          bootstrap: buildSummary('core', spec, layout, original, bootstrapChunk(spec, data, 123, 1, 60), { samples: 60, seed: 123, alpha: 0.05, tails: 2 }),
          prediction: predict(spec, data, { folds: 10, reps: 1, seed: 1, technique: 'direct' }),
        },
      })
      const names = [...m.constructs.map((c) => c.name), ...p.dataset!.columns.map((c) => c.name)]
      for (const s of sections) if (s.id !== 'config') for (const x of lost({ ...s, tables: s.tables.map((x) => ({ ...x, rows: [] })) }, lang, s.id, names)) out.add(x)
    }
    expect([...out]).toEqual([])
  })
  it.each(langs)('em %s, todo campo das janelas tem explicação', (lang) => {
    const t = translator(lang)
    for (const id of dataAnalysisIds) {
      const d = dataDefinition(id, t)
      const labels = [...d.roles, ...(d.choices ?? []), ...d.fields].map((f) => f.label)
      const got = termsAt(`janela:data-analysis:${id}`, undefined, lang).flatMap((x) => x.label.split(' · '))
      expect(labels.filter((l) => !got.includes(l) && labels.length <= 8), id).toEqual([])
    }
    for (const id of analysisIds) expect(termsAt(`janela:analysis:${id}`, undefined, lang).length > 0 || !definitionOf(id, t).fields.length, id).toBe(true)
    for (const [id, n] of [['bootstrap', 5], ['predict', 4], ['sample', 3], ['settings', 4]] as const) expect(termsAt(`janela:${id}`, undefined, lang).length, id).toBe(n)
  })
})

describe('conversa sobre um termo', () => {
  it('o mesmo nome muda de sentido conforme a análise', () => {
    expect(termOf('Peso', 'pt', 'network')!.to).toBe('rede')
    expect(termOf('Peso', 'pt', 'meta')!.to).toBe('meta')
    expect(termOf('Peso', 'pt', 'weights')!.to).toBe('peso')
    expect(termOf('Previsão', 'pt', 'series')!.to).toBe('serie')
  })
  it('a lista leva à explicação, e dela ao assunto e aos outros termos', () => {
    const section: Section = { id: 'x', title: 'x', tables: [{ corner: 'Caminho', columns: ['Valor-p', '2,5%', '97,5%', 'f²'], rows: [{ head: 'N', cells: [] }] }] } as unknown as Section
    const terms = termsAt('relatorio:paths', section, 'pt')
    expect(terms.map((x) => x.label)).toEqual(['Caminho', 'Valor-p', '2,5% · 97,5%', 'f²'])
    expect(listTerms(terms, 'pt').buttons).toHaveLength(4)
    const r = tellTerm(terms[1], terms, new Set([terms[3].says]), 'pt')
    expect(r.buttons.map((b) => b.label)).toEqual(['Ver a explicação completa', '2,5% · 97,5%', 'Caminho', 'Ver todos os termos'])
    expect(termsIn(section, 'pt').length).toBe(5)
  })
  it('a pergunta escrita só vira termo quando não é de um assunto do chat', () => {
    expect(termAsked('O que é comunalidade?', null, 'pt')?.says).toContain('fatores')
    // Graus de liberdade já é um assunto, com a conversa inteira.
    expect(termAsked('o que significa a coluna graus de liberdade', null, 'pt')).toBeNull()
    expect(termAsked('what does unique coverage mean?', null, 'en')?.to).toBe('qca')
    expect(termAsked('o que é HTMT?', null, 'pt')).toBeNull()
    expect(termAsked('quero comparar dois grupos', null, 'pt')).toBeNull()
  })
})
