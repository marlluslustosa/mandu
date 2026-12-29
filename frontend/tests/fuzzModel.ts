import { analysisIds, computeOf, type AnalysisId } from '../src/analyses/compute.ts'
import { fitsCbsem } from '../src/analyses/cbsem.ts'
import { fitsPlausibility } from '../src/analyses/plausibility.ts'
import { canWeaken } from '../src/analyses/simulation.ts'
import { clusters, groupings } from '../src/analyses/groupings.ts'
import { definitionOf } from '../src/analyses/index.ts'
import { completeOptions } from '../src/analyses/options.ts'
import { triples } from '../src/analyses/pcm.ts'
import { outcomesOf } from '../src/analyses/qca.ts'
import { engineSpecSchema, type EngineData, type EngineSpec } from '../src/contract/engine.ts'
import { bootstrapChunk, bootstrapOriginal, jackknifeChunk } from '../src/core/bootstrap.ts'
import { estimate } from '../src/core/estimate.ts'
import { ModelError } from '../src/core/model.ts'
import { predict } from '../src/core/predict.ts'
import { buildSummary } from '../src/core/summary.ts'
import { EngineError } from '../src/engines/types.ts'
import { translator, type Lang } from '../src/i18n.ts'
import { toEngine } from '../src/model/toEngine.ts'
import { defaultSettings, type Column, type Construct, type Dataset, type Model, type Settings } from '../src/model/types.ts'
import { validate } from '../src/model/validate.ts'
import { buildReport } from '../src/report/build.ts'
import { reportFacts } from '../src/report/facts.ts'
import { rScript } from '../src/report/rcode.ts'
import { unweighted, type Results } from '../src/state/analysis.ts'
import { fromFile, toFile } from '../src/state/fileText.ts'
import type { Project } from '../src/state/project.ts'
import { flaws, type Dice, type Explain, type Write } from './fuzz.ts'

const STYLES = [
  (k: number) => `Construto ${k + 1}`,
  (k: number) => ['Autoeficácia', 'Apoio percebido', 'Uso (diário)', 'Norma & hábito', 'R$ investido', 'Clima_escolar', 'Intenção', 'constructor'][k],
  (k: number) => ['X', 'Y', 'M', 'W', 'Z', '__proto__', 'a"b', '<b>q</b>'][k],
]
/** Um projeto como os que chegam de verdade, e alguns que quase não têm solução. `calm` tira o que é raro. */
export function drawProject(d: Dice, calm = false): Project {
  const rows = calm ? d.one([80, 120, 200, 300]) : d.one([8, 12, 20, 30, 45, 60, 90, 120, 180, 260])
  const size = d.int(2, calm ? 5 : 6)
  const name = d.one(STYLES)
  const links: [number, number, number][] = []
  for (let to = 1; to < size; to++) for (let from = 0; from < to; from++) if (from === to - 1 || d.yes(0.35)) links.push([from, to, d.yes(0.25) ? 0 : (d.yes(0.25) ? -1 : 1) * (0.15 + 0.4 * d.u())])
  const scores = Array.from({ length: rows }, () => { const s: number[] = []; for (let k = 0; k < size; k++) s.push(links.reduce((v, [p, q, w]) => (q === k ? v + w * s[p] : v), 0) + (0.5 + 0.5 * d.u()) * d.z()); return s })
  const holes = d.one([0, 0, 0.02, 0.08, ...(calm ? [] : [0.3])])
  const code = d.yes(0.15)
  const style = d.one(['cont', 'likert5', 'likert5', 'likert7', 'mixed', ...(calm ? [] : ['wild', 'bin'])])
  const columns: Column[] = []
  const put = (values: (number | null)[], as: string) => columns.push({ name: as, kind: 'number', values: values.map((v) => (v === null || !d.yes(holes) ? v : code ? -99 : null)) } as Column)
  const constructs: Construct[] = Array.from({ length: size }, (_, k) => {
    const items = Array.from({ length: d.yes(0.15) ? 1 : d.int(2, 5) }, (_v, i) => `${d.yes(0.5) ? 'i' : 'q '}${k + 1}_${i + 1}`)
    items.forEach((item, i) => {
      const [load, odd, how] = [d.yes(0.12) ? 0.3 : 0.6 + 0.35 * d.u(), d.u(), style === 'mixed' ? d.one(['cont', 'likert5', 'bin']) : style]
      const raw = scores.map((s) => load * s[k] + Math.sqrt(1 - load ** 2) * d.z())
      const twin = i && !calm && odd < 0.03 ? (columns.at(-1)!.values as (number | null)[]) : null
      put(twin ?? raw.map((v) => {
        if (how === 'likert5') return Math.max(1, Math.min(5, Math.round(3 + v)))
        if (how === 'likert7') return Math.max(1, Math.min(7, Math.round(4 + 1.3 * v)))
        if (how === 'bin') return v > 0.3 ? 1 : 0
        if (how === 'wild') return v * 10 ** [9, -9, 0, 4][i % 4] + [0, 0, 1e4, 5][i % 4]
        return d.yes(0) ? 0 : Math.round(v * 1e4) / 1e4
      }), item)
      if (!calm && odd > 0.985) { const c = columns.at(-1)!; c.values = c.values.map((_v, r) => (r === 0 ? 2 : 1)) }
    })
    return { id: `k${k}`, name: name(k), mode: d.yes(0.2) ? 'B' : 'A', items, x: 260 * (k % 3), y: 200 * Math.floor(k / 3), side: 'left' } as Construct
  })
  const paths = links.map(([p, q], i) => ({ id: `p${i}`, source: `k${p}`, target: `k${q}` }))
  const moderations: Model['moderations'] = []
  const two = paths.filter((p) => paths.some((q) => q.target === p.target && q.id !== p.id))
  if (two.length && d.yes(0.3)) for (let i = d.int(1, 2); i--;) { const p = d.one(two); const m = d.one(paths.filter((q) => q.target === p.target && q.id !== p.id)); moderations.push({ id: `m${i}`, moderator: m.source, path: p.id } as Model['moderations'][number]) }
  // Ordem superior: um constructo passa a ser medido por dois novos.
  if (d.yes(0.2)) {
    const own = constructs[d.int(0, size - 1)]
    if (own.items.length >= 2) {
      const half = Math.max(1, own.items.length >> 1)
      constructs.push({ ...own, id: 'd1', name: 'Dimensão 1', mode: 'A', items: own.items.slice(0, half), y: 700 }, { ...own, id: 'd2', name: 'Dimensão 2', mode: d.yes(0.2) ? 'B' : 'A', items: own.items.slice(half), y: 700, x: own.x + 200 })
      Object.assign(own, { items: [], dimensions: ['d1', 'd2'] })
    }
  }
  const text = (values: (string | null)[], as: string) => columns.push({ name: as, kind: 'text', values } as Column)
  text(Array.from({ length: rows }, () => (d.yes(0.02) ? null : d.one(['Mulher', 'Homem', 'constructor']))), 'sexo')
  put(Array.from({ length: rows }, (_, r) => 1 + (r % Math.max(5, Math.round(rows / 8)))), 'turma')
  put(Array.from({ length: rows }, () => Math.round(35 + 12 * d.z())), 'idade')
  put(scores.map((s) => Math.max(0, Math.min(10, Math.round(5 + 2 * s[0] + d.z())))), 'geral')
  put(Array.from({ length: rows }, () => (d.yes(0.03) && !calm ? 0 : 0.3 + 2 * d.u())), 'peso')
  const settings: Settings = {
    ...defaultSettings, scheme: d.one(['path', 'path', 'factorial', 'centroid']), missing: d.one(['mean', 'casewise']),
    estimation: d.yes(0.55) ? 'pls' : d.one(['plsc', 'ordinal', 'robust', 'gsca', 'pca', 'sum']), ...(d.yes(0.15) ? { weights: 'peso' } : {}),
  }
  const model: Model = { id: 'm', name: 'Modelo 1', constructs, paths, moderations, notes: [] }
  const models = [model]
  if (paths.length > 1 && d.yes(0.5)) models.push({ ...model, id: 'm2', name: 'Modelo 2', paths: paths.slice(0, -1).filter((p) => !moderations.some((m) => m.path === p.id)), moderations: [] })
  const dataset = { name: 'sorteada', rows, columns, missingCodes: code ? [-99] : [], revision: 1 } as unknown as Dataset
  return { format: 'plsweb', version: 1, id: 'p', name: 'Projeto', updatedAt: 1, dataset, models, activeModel: 'm', settings, results: {}, audit: { entries: [], snapshots: {}, results: {} } } as unknown as Project
}

/** As opções que a janela deixaria passar; nulo quando a análise não cabe no modelo ou nos dados. */
export function drawAsk(id: AnalysisId, p: Project, spec: EngineSpec, d: Dice): Record<string, unknown> | null {
  const def = definitionOf(id, translator('pt'))
  const model = p.models[0]
  const used = new Set(model.constructs.flatMap((c) => c.items))
  const few: Partial<Record<string, [number, number]>> = { exactFit: [100, 100], cta: [100, 100], redundancy: [100, 100], copula: [100, 100], curves: [100, 100], groups: [100, 100], simulation: [12, 14], cbsem: [0, 30], pcm: [1, 2], fimix: [1, 2], models: [1, 2], pos: [1, 2], nca: [100, 300] }
  const o: Record<string, unknown> = { ...def.defaults, ...(few[id] ? { samples: d.int(...few[id]!) } : {}) }
  if ('seed' in o) o.seed = d.int(1, 2e9)
  if ((id === 'cbsem' || id === 'invariance') && !fitsCbsem(spec)) return null
  if (id === 'plausibility') { if (!fitsPlausibility(spec)) return null; Object.assign(o, { scope: d.one(['model', 'measurement']), target: d.int(50, 95) }) }
  if (id === 'pcm' && !triples(spec).length) return null
  if (id === 'qca') { const list = outcomesOf(spec); if (!list.length) return null; Object.assign(o, { outcome: d.one(list), consistency: d.int(75, 100), pri: d.int(50, 100), cases: d.int(1, 5) }) }
  if (id === 'redundancy') { const own = spec.constructs.filter((c) => c.mode === 'B' && c.items.length > 1 && c.items[0].startsWith('x')); if (!own.length) return null; Object.assign(o, { construct: d.one(own).id, column: d.one(['geral', 'idade', 'peso', 'turma']) }) }
  if (id === 'nested') { const list = clusters(p.dataset!, used); if (!list.length) return null; o.column = d.one(list).column }
  if (id === 'groups' || id === 'invariance') {
    const list = groupings(p.dataset!, used)
    if (!list.length) return null
    const g = d.one(list)
    const [a, b] = d.shuffle(g.groups.filter((x) => x.n >= 10))
    Object.assign(o, g.cut === undefined ? { column: g.column, a: a.name, b: b.name } : { column: g.column, cut: g.cut, a: g.groups[0].name, b: g.groups[1].name })
  }
  // Cada pesquisa simulada refaz o modelo cem vezes em até seis tamanhos: só nos casos leves.
  if (id === 'simulation' && (p.dataset!.rows > 120 || p.settings.estimation === 'gsca' || model.constructs.length > 5)) return null
  if (id === 'simulation') Object.assign(o, { strength: canWeaken(spec) ? d.int(30, 100) : 100, extra: d.one([0, 0, 25, 500]) })
  if (id === 'pos') Object.assign(o, { segments: d.int(2, 5), ...(d.yes(0.3) && !spec.dimensions && p.dataset!.rows <= 200 && !spec.constructs.some((c) => c.mode === 'B' && c.items.length > 1) ? { method: 'rebus' } : {}) })
  if (id === 'tree') Object.assign(o, { depth: d.int(1, 4), least: d.one([10, 20, 50]) })
  return o
}

export interface Tried { state: 'feito' | 'recusado' | 'impossível'; problems: string[]; notes: string[]; /** Análises que chegaram ao relatório. */ done: AnalysisId[]; script?: string }
/** O caminho inteiro de um modelo: aviso, cálculo, reamostragem, predição, análises, relatório, documento e arquivo. */
export function runModel(p: Project, d: Dice, explain: Explain, write: Write | undefined, chosen: AnalysisId[] = analysisIds, tick?: (what: string) => void): Tried {
  const problems: string[] = []
  const notes: string[] = []
  const done: AnalysisId[] = []
  const note = (where: string, list: string[]) => { for (const x of list.slice(0, 3)) problems.push(`${where} ${x}`) }
  const model = p.models[0]
  for (const lang of ['pt', 'en'] as const) {
    const issues = validate(model, p.dataset, translator(lang), p.settings)
    note(`aviso (${lang})`, flaws(issues.map((i) => i.message)))
    if (issues.some((i) => i.level === 'error')) return { state: 'recusado', problems, done, notes: issues.filter((i) => i.level === 'error').map((i) => i.message) }
  }
  const input = toEngine(model, p.dataset!, p.settings)
  const { spec, data } = input
  const said = (what: string, e: unknown): boolean => {
    if (!(e instanceof ModelError)) { problems.push(`${what}: EXCEÇÃO ${e instanceof Error ? `${e.name}: ${e.message} ${(e.stack ?? '').split('\n').slice(1, 4).map((l) => l.trim()).join(' < ')}` : String(e)}`); return false }
    if (/^(Não foi possível calcular|The calculation failed): /.test(explain(new EngineError(e.code, e.message), 'pt'))) problems.push(`${what}: sem explicação para ${e.code} ${e.message}`)
    notes.push(`${what}: ${e.code} ${e.message}`)
    return true
  }
  const parsed = engineSpecSchema.safeParse(spec)
  if (!parsed.success) problems.push(`pedido fora do contrato: ${parsed.error.message.slice(0, 200)}`)
  const results: Results = { input, estimate: null, failure: null, staleBootstrap: false, stalePrediction: false, bootstrap: null, prediction: null, analyses: {} }
  tick?.('estimate')
  try { results.estimate = estimate(spec, data) } catch (e) { said('modelo', e); return { state: 'impossível', problems, notes, done } }
  note('estimativa', flaws(results.estimate))
  /** Inteiro e em dois blocos têm de dar o mesmo. */
  const twice = (what: string, total: number, chunk: (from: number, to: number) => Float64Array): Float64Array => {
    const rows = chunk(1, total)
    if (total > 1) { const cut = d.int(1, total - 1); const [a, b] = [chunk(1, cut), chunk(cut + 1, total)]; if (a.length + b.length !== rows.length || !rows.every((v, i) => Object.is(v, i < a.length ? a[i] : b[i - a.length]))) problems.push(`${what}: em blocos (${cut} de ${total}) dá outro resultado`) }
    return rows
  }
  tick?.('bootstrap')
  try {
    const { layout, original } = bootstrapOriginal(spec, data)
    const interval = d.one(['percentile', 'bca', 'bc'] as const)
    const samples = 60
    const rows = twice('bootstrap', samples, (a, b) => bootstrapChunk(spec, data, 123, a, b))
    const jack = interval === 'bca' ? jackknifeChunk(spec, data, 1, data[0].length) : undefined
    results.bootstrap = buildSummary('core', spec, layout, original, rows, { samples, seed: 123, alpha: d.one([0.05, 0.1, 0.01]), tails: d.one([1, 2]), interval }, jack)
    note('bootstrap', flaws(results.bootstrap))
  } catch (e) { said('bootstrap', e) }
  tick?.('predict')
  try { results.prediction = predict(spec, data, { folds: d.int(2, 10), reps: d.int(1, 2), seed: d.int(1, 1e6), technique: d.one(['direct', 'earliest']) }); note('predição', flaws(results.prediction)) } catch (e) { said('predição', e) }
  for (const id of chosen) {
    const o = drawAsk(id, p, spec, d)
    if (!o) continue
    tick?.(id)
    const c = computeOf(id)
    const [own, at] = unweighted(id, input) as [EngineSpec, EngineData]
    const full = completeOptions(id, o, p.dataset!, model, p.models, p.settings)
    try {
      const v = c.finish(own, at, full, twice(id, c.total(full), (a, b) => c.chunk(own, at, full, a, b)))
      const kept = fromFile(toFile(v))
      for (const lang of ['pt', 'en'] as const) {
        const sections = (x: unknown) => definitionOf(id, translator(lang)).sections(x, (k) => input.label[k] ?? k)
        const s = sections(v)
        note(`${id} (${lang})`, flaws(s))
        if (JSON.stringify(sections(kept)) !== JSON.stringify(s)) problems.push(`${id} (${lang}): guardar e reabrir muda o relatório`)
      }
      results.analyses![id] = v
      done.push(id)
    } catch (e) { said(id, e) }
  }
  let script: string | undefined
  for (const lang of ['pt', 'en'] as const) {
    tick?.(`relatório ${lang}`)
    try { note(`relatório (${lang})`, flaws(buildReport({ model, facts: reportFacts(model, p.dataset!, input), settings: p.settings, results, lang }))) } catch (e) { problems.push(`relatório (${lang}): EXCEÇÃO ${String(e)} ${(e as Error).stack?.split('\n').slice(1, 4).join(' < ')}`) }
    if (write) try { note(`documento (${lang})`, flaws(write(p, results, lang as Lang).body)) } catch (e) { problems.push(`documento (${lang}): EXCEÇÃO ${String(e)} ${(e as Error).stack?.split('\n').slice(1, 4).join(' < ')}`) }
    try { script = rScript(input, { modelName: model.name, bootstrap: results.bootstrap, prediction: results.prediction, analyses: results.analyses }, translator(lang)); if (/undefined|\[object|NaN(?!s)/.test(script)) problems.push(`código R (${lang}): ${/.{0,60}(undefined|\[object|NaN).{0,40}/.exec(script)?.[0]}`) } catch (e) { problems.push(`código R (${lang}): EXCEÇÃO ${String(e)} ${(e as Error).stack?.split('\n').slice(1, 3).join(' < ')}`) }
  }
  return { state: 'feito', problems, notes, done, script }
}
