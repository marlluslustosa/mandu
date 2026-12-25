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
const { toEngine } = await import('../src/model/toEngine.ts')
const { analysisIds, computeOf } = await import('../src/analyses/compute.ts')
const { describeAnalyses } = await import('../src/analyses/index.ts')
const { descriptors, membership } = await import('../src/analyses/groupings.ts')
const { anyCompute } = await import('../src/stats/compute.ts')
const { dataDefinition } = await import('../src/stats/index.ts')
const { dataKey, gather } = await import('../src/stats/columns.ts')
const { concepts, conceptsOf, origins } = await import('../src/document/concepts.ts')
const { references } = await import('../src/report/references.ts')
import { asksReader } from './report.ts'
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
// eslint-disable-next-line no-control-regex
const clean = (d: Doc) => { const bad = whole(d).match(/.{0,60}(?:undefined|NaN|\bnull\b|[\u0001-\u0003]|\[object|no texto\)|in the text\)|\.\.|\( | ,).{0,40}/); expect(bad?.[0]).toBeUndefined() }

describe('relatório de análise por regras', () => {
  it('modelo bom: atende, com cada hipótese dita pelo nome', () => {
    const d = report(made(), solve(made(), { boot: 200, pred: true }))
    print(d); clean(d)
    const x = prose(d)
    expect(x).toContain('H1 foi apoiada: Variável 1 tem efeito positivo e significativo em Variável 3')
    expect(x).toContain('Casos com valores mais altos em Variável 1 tendem a ter valores mais altos em Variável 3, mantidos iguais os demais preditores de Variável 3.')
    expect(x).toMatch(/O modelo (atendeu a todos os critérios|atende aos critérios com ressalvas)/)
    expect(x).toContain('A validade convergente foi sustentada em todos eles.')
  })
  it('as etapas seguem a ordem do livro, só com o que o modelo tem', () => {
    const heads = (p: Project, o: object) => report(p, solve(p, o)).body.flatMap((b) => (b.kind === 'heading' ? [b.text] : []))
    const inOrder = (all: string[], want: string[]) => expect(all.filter((x) => want.includes(x))).toEqual(want)
    const end = ['Colinearidade entre os preditores', 'Relações entre os constructos', 'Poder explicativo', 'Poder preditivo']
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
    const inModel = ['shape', 'power', 'sem', 'pls', 'bootstrap', 'measurement', 'reflective', 'loading', 'consistency', 'composite', 'convergent', 'discriminant', 'formative', 'vif', 'weight', 'structural', 'path', 'r2', 'f2', 'predict', 'q2', 'mediation', 'moderation', 'srmr', 'bias']
    const used = new Set([...inModel, ...Object.values(origins).flat().map((r) => (typeof r === 'string' ? r : r[0]))])
    expect(Object.keys(concepts).filter((id) => !used.has(id))).toEqual([])
    for (const [id, [pt, en]] of Object.entries(concepts)) {
      const keys = (v: string) => [...v.matchAll(/[[{]([a-z]+\d{4}[a-z]?)/g)].map((m) => m[1]).sort()
      expect(keys(pt), id).toEqual(keys(en))
      for (const k of keys(pt)) expect(references, id).toHaveProperty(k)
      expect(asksReader(pt), id).toEqual([]); expect(asksReader(en), id).toEqual([])
    }
  })
  it('a origem citada é a do teste que foi feito', () => {
    const of = (id: 'compare' | 'agreement' | 'relate' | 'regression' | 'repeated', lead: string, heads: string[], columns: string[] = []) => conceptsOf(id, { id, group: 'data', title: '', lead, criteria: [], advice: [], tables: [{ title: '', corner: '', columns, rows: heads.map((head) => ({ head, cells: [] })) }] } as never)
    expect(of('compare', '', ['Teste t de Welch', 'Mann-Whitney (só a ordem)'])).toEqual(['ttest', 'mann'])
    expect(of('compare', '', ["Welch's ANOVA", 'Kruskal-Wallis (order only)'])).toEqual(['anova', 'welch', 'kruskal'])
    expect(of('agreement', '', ['Kappa de Cohen'])).toEqual(['kappa'])
    expect(of('agreement', '', ["Fleiss' kappa"])).toEqual(['kappa', 'fleiss'])
    expect(of('relate', '', [], ['Correlação de Spearman'])).toEqual(['spearman'])
    expect(of('regression', 'Foi usada a regressão ordinal.', [], ['Razão de chances'])).toEqual(['ordinal'])
    expect(of('repeated', '', ['Paired t-test (20 degrees of freedom)', 'Wilcoxon (order only)'])).toEqual(['paired', 'wilcoxon'])
  })
  it('efeito negativo e efeito nulo', () => {
    const p = made({ b1: -0.5, b2: 0 })
    const x = prose(report(p, solve(p, { boot: 200 })))
    expect(x).toContain('tem efeito negativo e significativo em Variável 3')
    expect(x).toContain('valores mais baixos em Variável 3')
    expect(x).toContain('H2 não foi apoiada')
    expect(x).toMatch(/não prova que a relação não exista/)
  })
  it('sem bootstrapping, nada é dado como apoiado', () => {
    const p = made()
    const d = report(p, solve(p)); clean(d)
    const x = prose(d)
    expect(x).not.toMatch(/foi apoiada|significativo em/)
    expect(x).toContain('Ainda não é possível concluir sobre o modelo')
  })
  it('mensuração fraca e constructos que se confundem reprovam o modelo', () => {
    const weak = made({ load: 0.5 })
    const x = prose(report(weak, solve(weak, { boot: 200 })))
    expect(x).toContain('Não atingiram o mínimo')
    expect(x).toContain('não atende a todos os critérios')
    // O resumo repete o parecer, sem a chamada do quadro.
    expect(flat(report(weak, solve(weak, { boot: 200 })).abstract)).toContain('O modelo, como está, não atende a todos os critérios. Antes de discutir')
    const twins = made({ twin: 0.97 })
    const y = prose(report(twins, solve(twins, { boot: 200 })))
    expect(y).toContain('Chegaram a 0,90 ou mais: Variável 1 e Variável 2')
    expect(y).toContain('não atende a todos os critérios')
  })
  it('formativo: pesos e VIF no lugar da confiabilidade', () => {
    const p = made({ mode: 'B' })
    const d = report(p, solve(p, { boot: 200 })); clean(d)
    expect(prose(d)).toContain('Em Variável 1, os indicadores formam o constructo')
  })
  it('formativo com redundância: a validade convergente entra na etapa certa', () => {
    const p = made({ mode: 'B' }), r = solve(p, { boot: 60 }), { spec, data } = r.input!
    const c = computeOf('redundancy'), o = { ...describeAnalyses((a) => a).redundancy.defaults, samples: 60, construct: spec.constructs[0].id, column: 'v3_1', values: p.dataset!.columns.find((x) => x.name === 'v3_1')!.values } as never
    const n = c.total(o)
    const d = report(p, { ...r, analyses: { redundancy: c.finish(spec, data, o, c.chunk(spec, data, o, 1, n)) } } as Results); clean(d)
    expect(prose(d)).toMatch(/O caminho Variável 1 → v3_1 foi de 0,\d+\./)
    expect(prose(d)).not.toContain('Essa etapa não foi avaliada, porque depende de uma pergunta geral')
    expect(whole(d)).toContain('Validade convergente formativa')
  })
  it('com moderação, texto e quadro contam as mesmas hipóteses', async () => {
    const p = await openExample(examples.find((x) => x.id === 'influencer')!, 'pt')
    const d = report(p, solve(p, { boot: 100 }))
    const [, a, b] = prose(d).match(/Isso ocorreu em (\d+) de (\d+)/)!
    expect(whole(d)).toContain(`${a} de ${b}`)
    expect(whole(d).split(`${a} de ${b}`).length).toBeGreaterThan(2)
  })
  it('soma dos itens e GSCA não são chamadas de PLS-SEM', () => {
    const p = made()
    const x = (estimation: 'sum' | 'pls') => { const q = { ...p, settings: { ...p.settings, estimation } } as Project; return prose(report(q, solve(q))) }
    expect(x('sum')).toContain('Os pesos dos indicadores vieram de outro método, e não do algoritmo PLS: soma dos itens.')
    expect(x('sum')).not.toContain('por mínimos quadrados parciais')
    expect(x('sum')).not.toContain('Wold')
    expect(x('pls')).toContain('criado por Wold (1975)')
    expect(x('pls')).toContain('por mínimos quadrados parciais')
  })
  it('as 17 análises do modelo entram, nos dois idiomas, sem dar ordens a quem lê', async () => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const dataset = p.dataset!, results = solve(p, { boot: 60 }), { spec, data } = results.input!
    const model = p.models.find((m) => m.id === p.activeModel)!
    const defs = describeAnalyses((a) => a)
    const grouped = { column: 'servicetype', a: '1', b: '2' }
    const more: Record<string, object> = {
      qca: { outcome: spec.paths.at(-1)![1] }, nested: { member: Array.from({ length: dataset.rows }, (_, i) => i % 12) },
      redundancy: { construct: spec.constructs[0].id, column: 'cusa', values: dataset.columns.find((c) => c.name === 'cusa')!.values },
      groups: { ...grouped, member: membership(dataset, { samples: 1, seed: 1, ...grouped }) }, invariance: { ...grouped, member: membership(dataset, { samples: 1, seed: 1, ...grouped }) },
      ...Object.fromEntries(['fimix', 'pos', 'tree'].map((k) => [k, { columns: descriptors(dataset, new Set(model.constructs.flatMap((c) => c.items))) }])),
      models: { name: 'Atual', rivals: [{ id: 'r', name: 'Rival', design: '', shared: Object.fromEntries(spec.constructs.map((c) => [c.id, c.id])), spec: { ...spec, paths: spec.paths.slice(1) }, data }] },
    }
    const made17: Record<string, object> = {}
    for (const id of analysisIds) {
      const o = { ...defs[id].defaults, ...('samples' in defs[id].defaults ? { samples: Math.min(Number((defs[id].defaults as { samples: number }).samples), id === 'fimix' || id === 'pos' ? 2 : id === 'simulation' ? 15 : 60) } : {}), ...more[id] } as never
      const c = computeOf(id), n = c.total(o)
      made17[id] = c.finish(spec, data, o, n ? c.chunk(spec, data, o, 1, n) : new Float64Array()) as object
    }
    for (const lang of ['pt', 'en'] as const) {
      const d = report(p, { ...results, analyses: made17 } as Results, lang)
      if (process.env.VER === '17') print(d)
      clean(d)
      expect.soft(asksReader(prose(d))).toEqual([])
      expect(d.body.filter((b) => b.kind === 'heading').length).toBeGreaterThan(30)
    }
  }, 90000)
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
    expect(x).toContain('Esta análise mostra o que muda a chance de alta ser “1”')
    expect(x).toMatch(/Quanto maior like_1, maior a chance de alta ser “1”: cada unidade a mais multiplica esse valor por 1,65\./)
    expect(x).toContain('maior a chance de respostas mais altas em cusa')
    expect(asksReader(x)).toEqual([])
  })
  it('descritivas dizem a média, o desvio e a mediana em palavras', async () => {
    const p = await openExample(examples.find((x) => x.id === 'corp')!, 'pt')
    const options = { ...dataDefinition('describe', (a) => a).defaults, roles: { columns: ['cusa'], group: [] } } as never
    const { variables, data } = gather(p.dataset!, options)
    p.dataRuns = [{ uid: 'd', id: 'describe', key: dataKey(p.dataset!, 'describe', options), options, value: anyCompute('describe').finish(null as never, data, { ...(options as object), variables } as never, new Float64Array()) }] as never
    const out = report(p, none)
    clean(out)
    expect(prose(out)).toMatch(/cusa: média de 5,44 \(desvio-padrão de 1,1\d\) e mediana de \d,00/)
    expect(flat(out.abstract)).toContain('Traz 1 análise feita só com os dados.')
    expect(out.acronyms.map(([k]) => k)).not.toContain('PLS')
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
  }, 60000)
})
