import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('document', { baseURI: 'http://teste/', addEventListener: () => {}, removeEventListener: () => {} })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))
const { analysisIds } = await import('../src/analyses/compute.ts')
const { cards, has } = await import('../src/chat/cards.ts')
const { canGo } = await import('../src/chat/go.ts')
const { bootstrapChunk, bootstrapOriginal } = await import('../src/core/bootstrap.ts')
const { estimate } = await import('../src/core/estimate.ts')
const { buildSummary } = await import('../src/core/summary.ts')
const { examples, openExample } = await import('../src/data/examples.ts')
const { dialogs, patience, placeOf } = await import('../src/hint/place.ts')
const { hunch, tipFor } = await import('../src/hint/screens.ts')
const { tellModel } = await import('../src/hint/tell.ts')
const { toEngine } = await import('../src/model/toEngine.ts')
const { validate } = await import('../src/model/validate.ts')
const { translator } = await import('../src/i18n.ts')
const { buildReport } = await import('../src/report/build.ts')
const { reportFacts } = await import('../src/report/facts.ts')
const { newProject } = await import('../src/state/project.ts')
const { dataAnalysisIds } = await import('../src/stats/compute.ts')
const { dataDefinition, fits } = await import('../src/stats/index.ts')
const { levelsOf } = await import('../src/stats/columns.ts')
import type { Offer, Scene } from '../src/hint/screens.ts'
import type { Project } from '../src/state/project.ts'
import type { Results } from '../src/state/analysis.ts'

const none: Results = { input: null, estimate: null, bootstrap: null, prediction: null, staleBootstrap: false, stalePrediction: false, failure: null }
const nothing = { waiting: false, empty: [], loaded: false }
type Lang = Scene['lang']

function scene(p: Project | null, lang: Lang, how: 'plain' | 'calculated' | 'tested' = 'plain'): Scene {
  const model = p?.models.find((m) => m.id === p.activeModel) ?? null
  const dataset = p?.dataset ?? null
  const issues = model ? validate(model, dataset, translator(lang), p!.settings) : []
  let results = none
  if (how !== 'plain') {
    const input = toEngine(model!, dataset!, p!.settings)
    const { layout, original } = bootstrapOriginal(input.spec, input.data)
    results = {
      ...none, input, estimate: estimate(input.spec, input.data),
      bootstrap: how === 'tested' ? buildSummary('core', input.spec, layout, original, bootstrapChunk(input.spec, input.data, 123, 1, 60), { samples: 60, seed: 123, alpha: 0.05, tails: 2 }) : null,
    }
  }
  const report = results.input ? buildReport({ model: model!, facts: reportFacts(model!, dataset!, results.input), settings: p!.settings, results, lang }) : { sections: [], missing: [] }
  return {
    lang, dataset, model, results, issues, shown: nothing,
    facts: { open: !!p, data: !!dataset, constructs: model?.constructs.length ?? 0, calculated: how !== 'plain', issues: issues.filter((i) => i.level === 'error').map((i) => i.message), runs: [], ...report },
  }
}

/** O balão desta tela é curto, tem saída e nenhum botão leva a lugar nenhum. */
function check(place: string, s: Scene) {
  const tip = tipFor(place, s)
  expect(tip, place).not.toBeNull()
  const { text, offers, more, then } = tip!
  expect(text.length, `${place}: ${text}`).toBeGreaterThan(30)
  expect(text.length, `${place}: ${text}`).toBeLessThan(420)
  expect(`${text} ${more.join(' ')} ${offers.map((o) => o.label).join(' ')}`, place).not.toMatch(/undefined|null|NaN|\*\*/)
  const works = (o: Offer) => ('go' in o ? canGo(o.go, s.facts.open, s.facts.data) : 'explain' in o ? more.length > 0 : true)
  expect(offers.filter(works).length, place).toBeGreaterThan(0)
  expect(offers.length, place).toBeLessThanOrEqual(3)
  expect(new Set(offers.map((o) => o.label)).size, place).toBe(offers.length)
  for (const o of [...offers, ...then]) {
    expect(o.label.length, o.label).toBeLessThan(80)
    if ('ask' in o && o.ask) { expect(cards[o.ask.topic], o.ask.topic).toBeDefined(); expect(has(o.ask.topic, o.ask.intent), `${o.ask.topic}:${o.ask.intent}`).toBe(true) }
  }
  return tip!
}

describe('balão do Mandu', () => {
  it.each(['pt', 'en'] as const)('sem projeto, sem dados e sem modelo (%s)', (lang) => {
    for (const place of ['inicio', 'procura', 'studio', 'janela:import', 'janela:sample']) check(place, scene(null, lang))
    const empty = scene(newProject('P', 'M'), lang)
    for (const place of ['dados:vazio', 'modelo:semdados', 'relatorio:summary']) check(place, empty)
  })
  it.each(['pt', 'en'] as const)('todas as janelas que se preenchem (%s)', async (lang) => {
    const s = scene(await openExample(examples[0], lang), lang)
    const places = dialogs.flatMap((d) => (d === 'analysis' ? analysisIds.map((a) => `janela:analysis:${a}`) : d === 'data-analysis' ? dataAnalysisIds.map((a) => `janela:data-analysis:${a}`) : [`janela:${d}`]))
    for (const place of places) for (const waiting of [true, false]) check(place, { ...s, shown: { waiting, empty: waiting ? ['group', 'items', 'outcomes'] : [], loaded: waiting } })
  }, 60_000)
  it('conta o modelo com os nomes e os números dele', async () => {
    const p = await openExample(examples[0], 'pt')
    const s = scene(p, 'pt', 'calculated')
    const told = tellModel(s.model!, s.results, 'pt').join(' ')
    const end = s.model!.constructs.find((c) => s.model!.paths.some((x) => x.target === c.id) && !s.model!.paths.some((x) => x.source === c.id))!
    const r2 = s.results.estimate!.r2[s.results.estimate!.ids.indexOf(s.results.input!.constructId[end.id])]!
    expect(told).toContain(`explica ${Math.round(r2 * 100)}% do que varia em ${end.name}`)
    expect(told).toContain('mediação')
    expect(told).toContain('Bootstrapping responde')
    expect(tellModel(s.model!, scene(p, 'pt', 'tested').results, 'pt').join(' ')).toMatch(/No Bootstrapping, \d de \d|nenhuma dessas ligações/)
    expect(tellModel({ ...s.model!, paths: [], moderations: [] }, none, 'pt').join(' ')).toContain('ainda sem setas')
  })
  it('cada situação do desenho oferece a próxima saída', async () => {
    const p = await openExample(examples[0], 'pt')
    const s = scene(p, 'pt')
    const labels = (place: string, x: Scene) => check(place, x).offers.map((o) => o.label)
    expect(labels('modelo:vazio', { ...s, model: { ...s.model!, constructs: [], paths: [] } })).toContain('Montar pelos meus dados')
    expect(labels('modelo:solto', { ...s, model: { ...s.model!, paths: [] } })).toContain('Como ligo dois círculos?')
    expect(labels('modelo:pronto', s)[0]).toBe('Calcular agora')
    expect(labels('modelo:calculado', scene(p, 'pt', 'calculated'))).toContain('Testar as hipóteses')
    expect(labels('modelo:calculado', scene(p, 'pt', 'tested'))).toContain('Minhas hipóteses se confirmaram?')
    const c = s.model!.constructs[0]
    const broken = { ...s.model!, constructs: s.model!.constructs.map((x) => (x === c ? { ...x, items: [] } : x)) }
    const issues = validate(broken, p.dataset, translator('pt'), p.settings)
    const tip = check('modelo:falta', { ...s, model: broken, issues })
    expect(tip.text).toContain(issues.find((i) => i.level === 'error')!.message)
  })
  it.each(['pt', 'en'] as const)('todas as partes do relatório (%s)', async (lang) => {
    for (const e of examples.slice(0, 3)) {
      const s = scene(await openExample(e, lang), lang, 'tested')
      for (const x of s.facts.sections) check(`relatorio:${x.id}`, s)
    }
  }, 60_000)
  it('o palpite dos dados só traz colunas que a janela aceita', async () => {
    for (const e of examples) {
      const p = await openExample(e, 'pt')
      if (!p.dataset) continue
      const h = hunch(p.dataset)
      const ok = (id: 'compare' | 'reliability', role: string, names: string[]) => {
        const r = dataDefinition(id, translator('pt')).roles.find((x) => x.key === role)!
        for (const n of names) { const c = p.dataset!.columns.find((x) => x.name === n)!; expect(fits(r, c, levelsOf(p.dataset!, c).length), `${e.id} ${n}`).toBe(true) }
      }
      if (h.group) ok('compare', 'group', [h.group.name])
      if (h.block) ok('reliability', 'items', h.block.items)
      for (const lang of ['pt', 'en'] as const) for (const at of ['dados:stats', 'dados:rows']) check(at, scene(p, lang))
    }
  }, 60_000)
  it('sabe em que tela a pessoa está', () => {
    const at = { project: null, studio: false, dialog: null, view: 'model', dataTab: 'stats', section: 'summary', blocked: false, calculated: false } as const
    expect(placeOf(at)).toBe('inicio')
    expect(placeOf({ ...at, dialog: { id: 'about' } })).toBeNull()
    expect(placeOf({ ...at, dialog: { id: 'data-analysis', analysis: 'compare' } })).toBe('janela:data-analysis:compare')
    expect(placeOf({ ...at, studio: true })).toBe('studio')
    expect(placeOf({ ...at, project: newProject('P', 'M') })).toBe('modelo:semdados')
    expect(patience('relatorio:r2')).toBeGreaterThan(patience('inicio'))
  })
})
