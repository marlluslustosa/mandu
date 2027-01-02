import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('document', { baseURI: 'http://teste/', addEventListener: () => {}, removeEventListener: () => {} })
vi.stubGlobal('fetch', async (u: URL) => new Response(readFileSync(new URL(`../public${u.pathname}`, import.meta.url))))
const { bootstrapChunk, bootstrapOriginal } = await import('../src/core/bootstrap.ts')
const { estimate } = await import('../src/core/estimate.ts')
const { predict } = await import('../src/core/predict.ts')
const { buildSummary } = await import('../src/core/summary.ts')
const { examples, openExample } = await import('../src/data/examples.ts')
const { buildAnalysis } = await import('../src/document/analysis.ts')
const { flat } = await import('../src/document/blocks.ts')
const { defaultSettings: emptySettings } = await import('../src/model/types.ts')
const { numericColumn, toEngine } = await import('../src/model/toEngine.ts')
const { analysisIds, computeOf } = await import('../src/analyses/compute.ts')
const { describeAnalyses } = await import('../src/analyses/index.ts')
const { descriptors, membership } = await import('../src/analyses/groupings.ts')
const { anyCompute } = await import('../src/stats/compute.ts')
const { dataDefinition } = await import('../src/stats/index.ts')
const { dataKey, gather } = await import('../src/stats/columns.ts')
const { concepts } = await import('../src/document/concepts.ts')
const { references } = await import('../src/report/references.ts')
import { prepareData } from '../src/data/prepare.ts'
import { asksReader, casual, citations, digits, lettering, outside, told, uncalled } from './report.ts'
import type { Block, Doc } from '../src/document/blocks.ts'
import type { Construct, Dataset, Model } from '../src/model/types.ts'
import type { Results } from '../src/state/analysis.ts'
import type { Project } from '../src/state/project.ts'

const cover = { title: '', author: '', institution: '', program: '', city: '', year: '2026' }
const none: Results = { input: null, estimate: null, failure: null, staleBootstrap: false, stalePrediction: false, bootstrap: null, prediction: null }
const solve = (p: Project, o: { boot?: number; pred?: boolean } = {}): Results => {
  const input = toEngine(p.models.find((m) => m.id === p.activeModel)!, p.dataset!, p.settings)
  const { spec, data } = input
  const { layout, original } = bootstrapOriginal(spec, data)
  return {
    ...none, input, estimate: estimate(spec, data),
    bootstrap: o.boot ? buildSummary('core', spec, layout, original, bootstrapChunk(spec, data, 123, 1, o.boot), { samples: o.boot, seed: 123, alpha: 0.05, tails: 2 }) : null,
    prediction: o.pred ? predict(spec, data, { folds: 10, reps: 1, seed: 1, technique: 'direct' }) : null,
  }
}
const say = (b: Block): string => (b.kind === 'p' || b.kind === 'ref' ? flat(b.text) : b.kind === 'heading' ? `# ${b.number ?? ''} ${b.text}` : b.kind === 'grid' ? [b.label, b.caption, b.head.join('|'), ...b.rows.map((r) => r.join('|'))].join('\n') : b.kind === 'figure' ? `[${b.label} ${b.caption}]` : '')
const whole = (d: Doc) => d.body.map(say).join('\n')
const prose = (d: Doc) => d.body.flatMap((b) => (b.kind === 'p' ? [flat(b.text)] : [])).join('\n')
const report = (project: Project, results: Results, lang: 'pt' | 'en' = 'pt') => buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) })
const print = (d: Doc) => { if (process.env.VER) console.log(whole(d)) }

/** Normais com semente fixa. */
function normals(seed: number) {
  let a = seed
  const u = () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  return () => Math.sqrt(-2 * Math.log(u() || 1e-9)) * Math.cos(2 * Math.PI * u())
}
/** Três constructos: V1 e V2 explicam V3, com a força e a qualidade pedidas. */
function made({ n = 300, load = 0.85, b1 = 0.5, b2 = 0.3, twin = 0, mode = 'A' as 'A' | 'B' } = {}): Project {
  const z = normals(7)
  const f = Array.from({ length: n }, () => { const x = z(); const y = twin * x + Math.sqrt(1 - twin ** 2) * z(); return [x, y, b1 * x + b2 * y + 0.7 * z()] })
  const names = [0, 1, 2].map((k) => [1, 2, 3].map((i) => `v${k + 1}_${i}`))
  const columns = names.flatMap((v, k) => v.map((name) => ({ name, kind: 'number' as const, values: f.map((r) => load * r[k] + Math.sqrt(1 - load ** 2) * z()) })))
  const constructs: Construct[] = names.map((items, k) => ({ id: `k${k}`, name: `Variável ${k + 1}`, mode: k ? 'A' : mode, items, x: k === 2 ? 500 : 100, y: 200 * (k % 2) + 100, side: k === 2 ? 'right' : 'left' }))
  const dataset: Dataset = { name: 'sintética', rows: n, columns, missingCodes: [], revision: 1 } as unknown as Dataset
  const model: Model = { id: 'm', name: 'Modelo', constructs, paths: [{ id: 'p1', source: 'k0', target: 'k2' }, { id: 'p2', source: 'k1', target: 'k2' }], moderations: [], notes: [] } as unknown as Model
  return { id: 'x', name: 'Projeto', dataset, models: [model], activeModel: 'm', settings: emptySettings, results: {}, audit: { entries: [], snapshots: {}, results: {} } } as unknown as Project
}
/** Modelo sorteado: número de constructos, itens, caminhos, forças, ausentes e nomes variam com a semente. */
function drawn(seed: number): Project {
  const z = normals(1000 + seed)
  let a = seed * 7919 + 1
  const u = () => { a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((a ^ (a >>> 13)) >>> 0) / 4294967296 }
  const pick = (lo: number, hi: number) => lo + Math.floor(u() * (hi - lo + 1))
  const [n, size] = [pick(60, 260), pick(2, 7)]
  const styles = [(k: number) => `Construto ${k + 1}`, (k: number) => ['Autoeficácia', 'Apoio percebido', 'Uso (diário)', 'Norma & hábito', 'R$ investido', 'Clima_escolar', 'Intenção'][k], (k: number) => `X${k + 1}`]
  const name = styles[seed % 3]
  const paths: [number, number, number][] = []
  for (let to = 1; to < size; to++) for (let from = 0; from < to; from++) if ((from === to - 1 && !paths.some((q) => q[1] === to)) || u() < 0.4) paths.push([from, to, u() < 0.3 ? 0 : (u() < 0.35 ? -1 : 1) * (0.15 + 0.35 * u())])
  const scores = Array.from({ length: n }, () => { const s: number[] = []; for (let k = 0; k < size; k++) s.push(paths.reduce((v, [p, q, w]) => (q === k ? v + w * s[p] : v), 0) + (0.6 + 0.3 * u()) * z()); return s })
  const holes = u() < 0.5 ? 0.03 : 0
  const constructs: Construct[] = Array.from({ length: size }, (_, k) => ({ id: `k${k}`, name: name(k), mode: u() < 0.15 ? 'B' : 'A', items: Array.from({ length: u() < 0.12 ? 1 : pick(2, 5) }, (_, i) => `i${k + 1}_${i + 1}`), x: 200 * k, y: 100 + 160 * (k % 2), side: 'left' }))
  const columns = constructs.flatMap((c, k) => c.items.map((item) => { const l = u() < 0.15 ? 0.45 : 0.7 + 0.25 * u(); return { name: item, kind: 'number' as const, values: scores.map((s) => (u() < holes ? null : l * s[k] + Math.sqrt(1 - l * l) * z())) } }))
  const pair = paths.find(([, to]) => paths.filter(([, q]) => q === to).length > 1)
  const other = pair && paths.find(([p, q]) => q === pair[1] && p !== pair[0])
  const moderations = pair && other && u() < 0.35 ? [{ id: 'mod', moderator: `k${other[0]}`, path: `p${paths.indexOf(pair)}` }] : []
  const model = { id: 'm', name: 'Sorteado', constructs, paths: paths.map(([p, q], i) => ({ id: `p${i}`, source: `k${p}`, target: `k${q}` })), moderations, notes: [] } as unknown as Model
  return { ...made(), dataset: { name: 'sorteada', rows: n, columns, missingCodes: [], revision: 1 } as unknown as Dataset, models: [model] }
}
// eslint-disable-next-line no-control-regex
const clean = (d: Doc) => { const bad = whole(d).match(/.{0,60}(?:undefined|NaN|\bnull\b(?! (?:or (?:even|of)|hypothes))|[\u0001-\u0003]|\[object|no texto\)|in the text\)|\.\.|\( | ,).{0,40}/); expect(bad?.[0]).toBeUndefined(); expect(citations(d)).toEqual([]); expect(uncalled(d)).toEqual([]); expect(casual(prose(d))).toEqual([]); expect(lettering(d).filter((v) => casual(v).length)).toEqual([]); expect(digits(d)).toEqual([]); expect(outside(d)).toEqual([]) }

describe('relatório de análise por regras', () => {
  it('modelo bom: atende, com cada hipótese dita pelo nome', () => {
    const d = report(made(), solve(made(), { boot: 200, pred: true }))
    print(d); clean(d)
    const x = prose(d)
    expect(x).toContain('H1 foi apoiada: Variável 1 apresentou efeito positivo e estatisticamente significativo sobre Variável 3')
    expect(x).toMatch(/Mantidos constantes os demais preditores, o aumento de um desvio-padrão em Variável 1 associa-se a um aumento médio de 0,\d{3} desvio-padrão em Variável 3; em Variável 2, a um aumento médio de 0,\d{3} desvio-padrão\./)
    expect(x).toMatch(/O modelo atendeu (a todos os critérios avaliados|aos critérios essenciais, com ressalvas)/)
    expect(x).toContain('A validade convergente foi sustentada em todos os constructos.')
  })
  it('as etapas seguem a ordem do livro, só com o que o modelo tem', () => {
    const heads = (p: Project, o: object) => report(p, solve(p, o)).body.flatMap((b) => (b.kind === 'heading' ? [b.text] : []))
    const inOrder = (all: string[], want: string[]) => expect(all.filter((x) => want.includes(x))).toEqual(want)
    const end = ['Colinearidade entre os preditores', 'Relações estruturais e teste das hipóteses', 'Poder explicativo', 'Poder preditivo']
    const steps = ['Confiabilidade dos indicadores', 'Consistência interna', 'Validade convergente', 'Validade discriminante']
    inOrder(heads(made(), { boot: 60, pred: true }), [...steps, ...end])
    expect(heads(made(), {})).not.toContain('Constructos formativos')
    inOrder(heads(made({ mode: 'B' }), { boot: 60 }), [...steps, 'Constructos formativos', ...end])
  })
  it('cada conceito é explicado no máximo uma vez, e toda fonte citada está nas referências', () => {
    for (const lang of ['pt', 'en'] as const) for (const mode of ['A', 'B'] as const) {
      const d = report(made({ mode }), solve(made({ mode }), { boot: 60, pred: true }), lang)
      const x = prose(d), first = Object.entries(concepts).map(([id, v]) => [id, v[lang === 'pt' ? 0 : 1].split(/[[{]/)[0].slice(0, 60)])
      for (const [id, start] of first) if (start.length > 25) expect(x.split(start).length, id).toBeLessThan(3)
      expect(x).not.toMatch(/[[{][a-z]+\d{4}/)
      const list = d.body.flatMap((b) => (b.kind === 'ref' ? [flat(b.text)] : [])).join('\n')
      for (const name of ['CRONBACH', 'EFRON', 'WRIGHT', 'FORNELL', 'WOLD', 'MARQUARDT', 'SHMUELI']) expect(list, name).toContain(name)
      expect(list.includes('CHIN, Wynne')).toBe(mode === 'B')
    }
  })
  it('todo conceito tem fonte cadastrada, dois idiomas e uso; nenhum dá ordens', () => {
    const written = ['kit', 'pls', 'general', 'classic', 'effects', 'special', 'survey', 'wide', 'rare', 'duration', 'timeline', 'latent', 'network', 'model'].map((v) => readFileSync(new URL(`../src/document/academic/${v}.ts`, import.meta.url), 'utf8')).join('\n')
    expect(Object.keys(concepts).filter((id) => !written.includes(`'${id}'`))).toEqual([])
    for (const [id, [pt, en]] of Object.entries(concepts)) {
      const keys = (v: string) => [...v.matchAll(/[[{]([a-z]+\d{4}[a-z]?)/g)].map((m) => m[1]).sort()
      expect(keys(pt), id).toEqual(keys(en))
      for (const k of keys(pt)) expect(references, id).toHaveProperty(k)
      expect(asksReader(pt), id).toEqual([]); expect(asksReader(en), id).toEqual([])
    }
  })
  it('ausentes: o limite de 5% vale para cada indicador, e a ressalva muda com o tratamento', () => {
    const holed = (holes: number, missing: 'mean' | 'casewise') => {
      const p = made()
      const [first, ...rest] = p.dataset!.columns
      const values = (first.values as number[]).map((v, i) => (i < holes ? null : v))
      return { ...p, settings: { ...p.settings, missing }, dataset: { ...p.dataset!, columns: [{ ...first, values }, ...rest] } } as unknown as Project
    }
    const text = (holes: number, missing: 'mean' | 'casewise', lang: 'pt' | 'en' = 'pt') => { const p = holed(holes, missing), d = report(p, solve(p), lang); clean(d); return prose(d) }
    // 30 de 300 em um só indicador: 1,1% do total de respostas, mas 10% do indicador.
    expect(text(30, 'mean')).toMatch(/30 \(1,1% do total de respostas\).*atingiu ou excedeu 5% em v1_1 \(10,0%\)/)
    expect(text(30, 'mean', 'en')).toMatch(/30 \(1\.1% of all responses\).*reached or exceeded 5% in v1_1 \(10\.0%\)/)
    expect(text(15, 'mean')).toContain('atingiu ou excedeu 5% em v1_1 (5,0%)')
    const few = text(6, 'mean')
    expect(few).toContain('foi de 2,0% (v1_1), inferior ao limite de referência de 5%, condição em que a substituição pela média tende a alterar pouco as estimativas')
    expect(few).not.toContain('pode introduzir viés')
    const cut = text(6, 'casewise')
    expect(cut).toContain('exclusão dos casos incompletos')
    expect(cut).toContain('A exclusão de casos reduz a variabilidade dos dados e pode introduzir viés')
    expect(cut).not.toContain('substituição pela média')
    expect(text(0, 'mean')).toContain('Não houve valores ausentes')
  })
  it('efeito negativo e efeito nulo', () => {
    const p = made({ b1: -0.5, b2: 0 })
    const x = prose(report(p, solve(p, { boot: 200 })))
    expect(x).toContain('apresentou efeito negativo e estatisticamente significativo sobre Variável 3')
    expect(x).toContain('uma redução média de')
    expect(x).toContain('H2 não foi apoiada')
    expect(x).toMatch(/não demonstra a ausência de relação/)
  })
  it('todos os efeitos negativos: nenhum antecedente some do mapa de importância', () => {
    const p = made({ b1: -0.5, b2: -0.3 })
    const d = report(p, solve(p, { boot: 60 }))
    clean(d)
    const map = d.body.find((b) => b.kind === 'figure' && b.caption.startsWith('Mapa de importância'))
    expect(map && 'svg' in map && [...map.svg.matchAll(/<circle/g)].length).toBe(2)
    expect(lettering(d)).toEqual(expect.arrayContaining(['Variável 1', 'Variável 2']))
  })
  it('modelos sorteados: toda relação é relatada, com a decisão que os números dão', () => {
    for (let seed = 1; seed <= 24; seed++) {
      const lang = seed % 2 ? 'pt' : 'en', p = drawn(seed), r = solve(p, { boot: 80, pred: seed % 3 === 0 })
      const d = report(p, r, lang), x = prose(d), all = r.bootstrap!.paths, note = `semente ${seed}`
      clean(d)
      if (process.env.VER === `sorteado-${seed}`) print(d)
      const good = (s: { p: number | null; low: number; high: number }) => (s.p !== null && s.p < 0.05) && (s.low > 0 || s.high < 0)
      const weak = (s: { p: number | null; low: number; high: number }) => !(s.p !== null && s.p < 0.05) && s.low <= 0 && s.high >= 0
      const said = (re: RegExp) => [...x.matchAll(re)].map((m) => m[1]).sort()
      const yes = said(lang === 'pt' ? /(H\d+) foi apoiada/g : /(H\d+) was supported/g)
      const no = said(lang === 'pt' ? /(H\d+) não foi apoiada/g : /(H\d+) was not supported/g)
      const edge = said(lang === 'pt' ? /teste de (H\d+) foi inconclusivo/g : /test of (H\d+) was inconclusive/g)
      expect([yes.length, no.length, edge.length], note).toEqual([all.filter((q) => good(q.stat)).length, all.filter((q) => weak(q.stat)).length, all.filter((q) => !good(q.stat) && !weak(q.stat)).length])
      expect(new Set([...yes, ...no, ...edge]).size, note).toBe(all.length)
      // Cada frase de hipótese traz o sinal, os dois constructos e os números da sua relação.
      const label = r.input!.label, num = (v: number) => (lang === 'pt' ? v.toFixed(3).replace('.', ',') : v.toFixed(3)).replace('-', '−')
      for (const q of all) {
        const own = r.input!.spec.interactions.find((i) => i.id === q.from)
        const line = x.split(/\n|(?<=\)\.) (?=H\d|O teste|The test)/).filter((v) => /H\d+/.test(v) && v.includes(`β = ${num(q.stat.original)};`) && v.includes(own ? label[own.moderator] : label[q.from]) && v.includes(label[q.to]))
        expect(line.length, `${note}: ${label[q.from]} → ${label[q.to]}`).toBeGreaterThan(0)
        if (good(q.stat) && !own) expect(line.some((v) => v.includes(lang === 'pt' ? `efeito ${q.stat.original > 0 ? 'positivo' : 'negativo'}` : `${q.stat.original > 0 ? 'positive' : 'negative'} and statistically`)), note).toBe(true)
      }
      // Toda carga abaixo do corte é nomeada, e todo efeito indireto entra no texto da mediação.
      const e = r.estimate!
      for (const c of r.input!.spec.constructs) if (c.mode === 'A' && c.items.length > 1) for (const i of c.items) { const v = Number(e.loadings[e.indicators.indexOf(i)]); if (v < 0.7079) expect(x, `${note}: ${label[i]}`).toContain(`${label[i]}, ${lang === 'pt' ? 'de' : 'of'} ${label[c.id]}`) }
      for (const q of r.bootstrap!.specific.filter((q) => !r.input!.spec.interactions.some((i) => i.id === q.from))) expect(x, note).toContain([q.from, ...(q.via ?? []), q.to].map((id) => label[id]).join(' → '))
      // Quem tem trajeto indireto significativo nunca é dado como sem efeito na síntese.
      const closing = x.split('\n').filter((v) => /^(O modelo explica|The model explains)/.test(v))
      expect(closing.length, note).toBe(e.ids.filter((id) => all.some((q) => q.to === id)).length)
      // Nenhum parágrafo sai duas vezes.
      const paragraphs = x.split('\n').filter((v) => v.length > 40)
      expect(paragraphs.filter((v, i) => paragraphs.indexOf(v) !== i), note).toEqual([])
    }
  }, 60000)
  it('efeito só indireto: a síntese diz por meio de quem, mesmo com efeito total não significativo', async () => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const x = prose(report(p, solve(p, { boot: 200 })))
    expect(x).toMatch(/COMP não apresentou efeito direto significativo, mas o efeito indireto por meio de CUSA foi significativo, com efeito total de 0,091, não significativo\./)
    expect(x).not.toMatch(/Não se detectou efeito significativo de COMP/)
  })
  it('sem bootstrapping, nada é dado como apoiado', () => {
    const p = made()
    const d = report(p, solve(p)); clean(d)
    const x = prose(d)
    expect(x).not.toMatch(/foi apoiada|estatisticamente significativo sobre/)
    expect(x).toContain('A avaliação do modelo está incompleta')
  })
  it('mensuração fraca e constructos que se confundem reprovam o modelo', () => {
    const weak = made({ load: 0.5 })
    const x = prose(report(weak, solve(weak, { boot: 200 })))
    expect(x).toMatch(/O mínimo de 0,50 não foi atingido por/)
    expect(x).toContain('não atendeu a todos os critérios')
    // O resumo repete o parecer, sem a chamada do quadro.
    expect(flat(report(weak, solve(weak, { boot: 200 })).abstract)).toContain('O modelo, na especificação atual, não atendeu a todos os critérios. A interpretação')
    const twins = made({ twin: 0.97 })
    const y = prose(report(twins, solve(twins, { boot: 200 })))
    expect(y).toMatch(/0,90.*Variável 1 e Variável 2/)
    expect(y).toContain('não atendeu a todos os critérios')
  })
  it('formativo: pesos e VIF no lugar da confiabilidade', () => {
    const p = made({ mode: 'B' })
    const d = report(p, solve(p, { boot: 200 })); clean(d)
    expect(prose(d)).toContain('Variável 1')
    expect(told(d)).toContain('formative')
  })
  it('formativo com redundância: a validade convergente entra na etapa certa', () => {
    const p = made({ mode: 'B' }), r = solve(p, { boot: 60 }), { spec, data } = r.input!
    const c = computeOf('redundancy'), o = { ...describeAnalyses((a) => a).redundancy.defaults, samples: 60, construct: spec.constructs[0].id, column: 'v3_1', values: numericColumn(p.dataset!, 'v3_1') } as never
    const n = c.total(o)
    const d = report(p, { ...r, analyses: { redundancy: c.finish(spec, data, o, c.chunk(spec, data, o, 1, n)) } } as Results); clean(d)
    expect(prose(d)).toMatch(/O coeficiente de caminho foi de 0,\d+/)
    expect(prose(d)).not.toContain('não foi avaliada')
    expect(whole(d)).toContain('Validade convergente formativa')
  })
  it('com moderação, texto e quadro contam as mesmas hipóteses', async () => {
    const p = await openExample(examples.find((x) => x.id === 'influencer')!, 'pt')
    const d = report(p, solve(p, { boot: 100 }))
    const [, a, b] = prose(d).match(/(?:Foram apoiadas|Foi apoiada) (\d+) das (\d+) hipóteses/)!
    expect(whole(d)).toContain(`${a} de ${b}`)
    expect(prose(d).match(/H\d+ (?:foi|não foi) apoiada|O teste de H\d+ foi inconclusivo/g)).toHaveLength(Number(b))
  })
  it('soma dos itens e GSCA não são chamadas de PLS-SEM', () => {
    const p = made()
    const x = (estimation: 'sum' | 'pls') => { const q = { ...p, settings: { ...p.settings, estimation } } as Project; return prose(report(q, solve(q))) }
    expect(x('sum')).toContain('soma dos itens')
    expect(x('sum')).not.toContain('por mínimos quadrados parciais')
    expect(x('sum')).not.toContain('Wold')
    expect(x('pls')).toContain('desenvolvido por Wold (1975)')
    expect(x('pls')).toContain('por mínimos quadrados parciais')
  })
  /** O exemplo Corporate com as 17 análises do modelo; `nameOf` troca o nome de cada coluna. */
  const seventeen = async (nameOf: (name: string, i: number) => string, few = 60) => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const names = new Map(p.dataset!.columns.map((c, i) => [c.name, nameOf(c.name, i)])), called = (x: string) => names.get(x)!
    p.dataset!.columns.forEach((c) => { c.name = called(c.name) })
    p.models.forEach((m) => m.constructs.forEach((c) => { c.items = c.items.map(called) }))
    const dataset = p.dataset!, results = solve(p, { boot: 60, pred: few < 60 }), { spec, data } = results.input!
    const model = p.models.find((m) => m.id === p.activeModel)!
    const defs = describeAnalyses((a) => a)
    const grouped = { column: called('servicetype'), a: '1', b: '2' }
    const more: Record<string, object> = {
      qca: { outcome: spec.paths.at(-1)![1] }, nested: { column: called('servicetype'), member: Array.from({ length: dataset.rows }, (_, i) => i % 12) },
      redundancy: { construct: spec.constructs[0].id, column: called('cusa'), values: numericColumn(dataset, called('cusa')) },
      groups: { ...grouped, member: membership(dataset, { samples: 1, seed: 1, ...grouped }) }, invariance: { ...grouped, member: membership(dataset, { samples: 1, seed: 1, ...grouped }) },
      ...Object.fromEntries(['fimix', 'pos', 'tree'].map((k) => [k, { columns: descriptors(dataset, new Set(model.constructs.flatMap((c) => c.items))) }])),
      models: { name: 'Atual', rivals: [{ id: 'r', name: 'Rival', design: '', shared: Object.fromEntries(spec.constructs.map((c) => [c.id, c.id])), spec: { ...spec, paths: spec.paths.slice(1) }, data }] },
    }
    const made17: Record<string, object> = {}
    for (const id of analysisIds) {
      const o = { ...defs[id].defaults, ...('samples' in defs[id].defaults ? { samples: Math.min(Number((defs[id].defaults as { samples: number }).samples), id === 'fimix' || id === 'pos' ? 2 : id === 'simulation' ? 15 : few) } : {}), ...more[id] } as never
      const c = computeOf(id), n = c.total(o)
      made17[id] = c.finish(spec, data, o, n ? c.chunk(spec, data, o, 1, n) : new Float64Array()) as object
    }
    return { p, results: { ...results, analyses: made17 } as Results }
  }
  it('as 17 análises do modelo entram, nos dois idiomas, sem dar ordens a quem lê', async () => {
    const { p, results } = await seventeen((name) => name)
    for (const lang of ['pt', 'en'] as const) {
      const d = report(p, results, lang)
      if (process.env.VER === '17') print(d)
      clean(d)
      expect.soft(asksReader(prose(d))).toEqual([])
      expect(d.body.filter((b) => b.kind === 'heading').length).toBeGreaterThan(30)
    }
  }, 90000)
  it('com a pergunta inteira no nome da coluna, o relatório do modelo usa códigos e diz o mesmo', async () => {
    const question = 'De 1 "nada" a 5 "tudo", o quanto você concorda com a frase a seguir?'
    const [asked, coded] = [await seventeen((_, i) => `${i + 1}. ${question} [Item ${i}, $& \\ da lista]`, 30), await seventeen((_, i) => `V${i + 1}`, 30)]
    // O quadro de códigos muda só a numeração dos que vêm depois dele.
    const counted = (x: string) => x.replace(/(Tabela|Quadro|Figura|Table|Figure)s? \d+((, | e | and | a | to )\d+)*/g, '§')
    const told = (d: Doc) => d.body.map((b) => counted(b.kind === 'figure' ? b.caption + b.svg : say(b)))
    for (const lang of ['pt', 'en'] as const) {
      const long = report(asked.p, asked.results, lang)
      const at = long.body.findIndex((b) => b.kind === 'grid' && b.rows[0][1]?.includes(question))
      const said = told({ ...long, body: long.body.filter((_, i) => i !== at) }).map((x) => x.replace(/ (As variáveis cujo nome|The variables whose name).*?\(§\)\./, ''))
      expect(said.join('\n')).not.toMatch(/o quanto você concorda/)
      expect(said).toEqual(told(report(coded.p, coded.results, lang)))
    }
  }, 90000)
  it('com respostas preenchidas antes, o relatório do modelo não diz que não houve ausentes', async () => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const items = p.models.find((m) => m.id === p.activeModel)!.constructs.flatMap((c) => c.items)
    const holed: Dataset = { ...p.dataset!, columns: p.dataset!.columns.map((c) => (c.name === items[0] && c.kind === 'number' ? { ...c, values: c.values.map((v, i) => (i % 50 ? v : null)) } : c)) }
    const out = prepareData(holed, { kind: 'fill', columns: items, how: 'mean' })
    if (typeof out === 'string') throw new Error(out)
    const filled = { ...p, dataset: out.dataset }
    const text = report(filled, solve(filled), 'pt').body.map(say).join('\n')
    expect(text).toMatch(/valores ausentes em .* foram substituídos pela média da variável/)
    expect(text).toContain('Após a substituição descrita acima, não restaram valores ausentes nesses indicadores.')
    expect(text).not.toContain('Não houve valores ausentes')
  })
  it('regressões com razão dizem o que muda, e em quanto', async () => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const d = p.dataset!
    d.columns.push({ name: 'alta', kind: 'number', values: d.columns.find((c) => c.name === 'cusa')!.values.map((v) => (v === null ? null : Number(v) > 5 ? 1 : 0)) })
    const roles = { outcome: ['alta'], predictors: ['comp_1', 'like_1'], controls: [] }
    const run = (type: string, outcome: string) => {
      const options = { ...dataDefinition('regression', (a) => a).defaults, type, roles: { ...roles, outcome: [outcome] } } as never
      const { variables, data } = gather(d, options)
      return { uid: type, id: 'regression', key: dataKey(d, 'regression', options), options, value: anyCompute('regression').finish(null as never, data, { ...(options as object), variables } as never, new Float64Array()) }
    }
    p.models[0].paths = []
    p.dataRuns = [run('logistic', 'alta'), run('ordinal', 'cusa'), run('poisson', 'cusa'), run('multinomial', 'cusa')] as never
    const out = report(p, none)
    print(out); clean(out)
    const x = prose(out)
    expect(x).toMatch(/positivamente à chance de “1”, com controle dos demais preditores: .*like_1 \(RC = 1,65; IC 95% \[/)
    expect(x).toContain('positivamente à chance de categorias mais altas de cusa')
    expect(asksReader(x)).toEqual([])
  })
  it('descritivas dizem a média, o desvio e a mediana em palavras', async () => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const options = { ...dataDefinition('describe', (a) => a).defaults, roles: { columns: ['cusa'], group: [] } } as never
    const { variables, data } = gather(p.dataset!, options)
    p.dataRuns = [{ uid: 'd', id: 'describe', key: dataKey(p.dataset!, 'describe', options), options, value: anyCompute('describe').finish(null as never, data, { ...(options as object), variables } as never, new Float64Array()) }] as never
    const out = report(p, none)
    clean(out)
    expect(prose(out)).toMatch(/cusa apresentou média de 5,44 \(DP = 1,1\d\) e mediana de \d,00/)
    expect(flat(out.abstract)).toContain('Inclui 1 análise realizada diretamente sobre os dados.')
    expect(out.acronyms.map(([k]) => k)).not.toContain('PLS')
    // Sem teste de relação, as limitações não falam de associação; e a citação da ferramenta não é uma limitação.
    expect(prose(out)).toContain('Não foram testadas relações entre variáveis de interesse')
    expect(prose(out)).not.toContain('Os resultados expressam associações')
    expect(out.body.flatMap((b) => (b.kind === 'heading' && b.level === 1 ? [b.text] : []))).toEqual(['Dados e método', 'Resultados', 'Limitações', 'Como citar a ferramenta', 'Referências'])
    const cut = report({ ...p, dataset: { ...p.dataset!, excluded: { ...p.dataset!.excluded, cases: [1, 2, 3] } } } as never, none)
    expect(digits(cut)).toEqual([])
    expect(prose(cut)).toContain('Antes da análise, 3 casos foram excluídos.')
  })
  it('exemplos prontos, nos dois idiomas, sem lacuna no texto', async () => {
    for (const ex of examples) for (const lang of ['pt', 'en'] as const) {
      const p = await openExample(ex, lang)
      if (!p.models.find((m) => m.id === p.activeModel)?.paths.length) continue
      const d = report(p, solve(p, { boot: 60, pred: true }), lang)
      clean(d)
      if (process.env.VER === ex.id) print(d)
      expect(whole(d)).toContain(lang === 'pt' ? 'Avaliação do modelo' : 'Assessment of the model')
    }
  }, 120000)
})
