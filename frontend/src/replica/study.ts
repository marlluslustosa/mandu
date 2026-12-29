import { z } from 'zod'
import { analysisIds, type AnalysisId } from '../analyses/compute.ts'
import type { Entry } from '../audit/log.ts'
import type { Estimate } from '../contract/engine.ts'
import { idOf, recipes, type Key } from '../data/recipes.ts'
import { toEngine, type EngineInput } from '../model/toEngine.ts'
import type { Model } from '../model/types.ts'
import { validate } from '../model/validate.ts'
import type { BootstrapSummary, Project } from '../state/project.ts'
import { dataKey } from '../stats/columns.ts'
import { isDataAnalysis } from '../stats/compute.ts'
import type { DataOptions } from '../stats/types.ts'

/**
 * Arquivo de replicação: o projeto sem os resultados, mais a lista dos cálculos do
 * autor, com as opções e os números de cada um. Quem o abre refaz os cálculos, um a
 * um ou todos de uma vez, e a ferramenta confere os números novos com os do autor.
 */
export interface Outcome {
  /** Quantos números foram comparados. */
  values: number
  /** Maior diferença, em proporção ao número quando ele passa de 1. Nula se falta algum número. */
  max: number | null
  /** Quem refez mudou as opções do autor. */
  changed?: boolean
}
export interface ReplicaStep {
  key: Key
  /** Modelo do projeto em que o cálculo foi feito; ausente nas análises só com os dados. */
  model?: string
  engine: 'core' | 'webr' | 'local'
  options: Record<string, unknown>
  /** O que o autor quer que se observe neste passo. */
  note?: string
  /** O que o autor obteve. */
  expected: unknown
  /** Só no cálculo do modelo, que não fica guardado no projeto. */
  got?: Outcome
}
const outcomeSchema = z.object({ values: z.number(), max: z.number().nullable(), changed: z.boolean().optional() })
export const replicaSchema = z.object({
  author: z.string(), source: z.string(), message: z.string(), at: z.number(), tool: z.string(),
  /** Como o autor preparou os dados, em ordem. */
  history: z.array(z.looseObject({ at: z.number(), kind: z.string() })) as unknown as z.ZodType<Entry[]>,
  steps: z.array(z.object({
    // Um passo de versão futura não pode ser refeito aqui.
    key: z.string().refine((k) => k in recipes) as unknown as z.ZodType<Key>,
    model: z.string().optional(), engine: z.enum(['core', 'webr', 'local']), options: z.record(z.string(), z.unknown()), note: z.string().optional(), expected: z.unknown(), got: outcomeSchema.optional(),
  })).min(1),
  /** Alguém já começou a refazer: abrir o arquivo de novo continua de onde parou. */
  started: z.boolean().optional(),
})
export type Replica = z.infer<typeof replicaSchema>

/** Igual, a menos do arredondamento do computador. */
export const SAME = 1e-6

/** Compara os números de dois resultados, casa a casa. Textos ficam de fora: mudam com o idioma. */
export function compare(expected: unknown, got: unknown): Outcome {
  let [values, max, missing] = [0, 0, false]
  const walk = (a: unknown, b: unknown) => {
    if (typeof a === 'number') {
      values++
      if (typeof b !== 'number') missing = true
      else if (!Object.is(a, b) && a !== b) {
        if (!Number.isFinite(a) || !Number.isFinite(b)) missing = true
        else max = Math.max(max, Math.abs(a - b) / Math.max(1, Math.abs(a), Math.abs(b)))
      }
    } else if (a && typeof a === 'object') {
      if (!b || typeof b !== 'object') { missing = true; return }
      if (Array.isArray(a) && (b as unknown[]).length !== a.length) missing = true
      for (const k of Object.keys(a)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
    } else if ((a ?? null) === null && typeof b === 'number') missing = true
  }
  walk(expected, got)
  return { values, max: missing ? null : max }
}
export type Verdict = 'same' | 'different' | 'changed'
export const verdictOf = (o: Outcome): Verdict => (o.changed ? 'changed' : o.max !== null && o.max <= SAME ? 'same' : 'different')

const sorted = (v: unknown): unknown => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v)
const alike = (a: unknown, b: unknown) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b))

const ownOptions = (id: string, v: { options?: unknown; value: unknown }): Record<string, unknown> | undefined => {
  if (v.options) return v.options as Record<string, unknown>
  // Projetos antigos só guardavam as opções dentro destes dois resultados.
  if (id === 'bootstrap') { const { samples, seed, alpha, tails, interval } = v.value as BootstrapSummary; return { samples, seed, alpha, tails, interval: interval ?? 'percentile' } }
  if (id === 'predict') { const { folds, reps, seed, technique } = v.value as { folds: number; reps: number; seed: number; technique: string }; return { folds, reps, seed, technique } }
  return undefined
}

/** Resultado que a pessoa obteve para o passo; nulo enquanto ele não foi feito. */
export function outcomeOf(step: ReplicaStep, p: Project, steps: ReplicaStep[] = p.replica?.steps ?? []): Outcome | null {
  const id = idOf(step.key)
  if (id === 'pls') return step.got ?? null
  if (step.key.startsWith('data:')) {
    const runs = (p.dataRuns ?? []).filter((r) => r.id === id)
    const equal = runs.findLast((r) => alike(r.options, step.options))
    if (equal) return compare(step.expected, equal.value)
    // O que sobra, sem passo com as mesmas opções, foi uma tentativa deste com opções trocadas.
    const free = runs.filter((r) => !steps.some((s) => s.key === step.key && alike(s.options, r.options)))
    const nth = steps.filter((s) => s.key === step.key && !runs.some((r) => alike(r.options, s.options))).indexOf(step)
    return free[nth] ? { ...compare(step.expected, free[nth].value), changed: true } : null
  }
  const saved = p.results[step.model!]
  const mine = id === 'bootstrap' ? saved?.bootstrap : id === 'predict' ? saved?.predict : saved?.analyses?.[id]
  if (!mine) return null
  const own = ownOptions(id, mine)
  return { ...compare(step.expected, mine.value), ...(own && !alike(own, step.options) ? { changed: true } : {}) }
}

/** Passo que a janela desta análise deve abrir preenchido: o próximo por fazer ou, se todos foram feitos, o último. */
export function pendingFor(key: Key, p: Project | null): ReplicaStep | undefined {
  const mine = p?.replica?.steps.filter((s) => s.key === key && (!s.model || s.model === p.activeModel)) ?? []
  return mine.find((s) => !outcomeOf(s, p!)) ?? mine.at(-1)
}

export const usable = (m: Model, p: Project): boolean => !!p.dataset && m.constructs.length > 0 && validate(m, p.dataset, (pt) => pt, p.settings).every((i) => i.level !== 'error')

export interface Candidate extends Omit<ReplicaStep, 'expected'> { expected?: unknown; at: number; /** Modelo guardado no projeto, sem nenhuma análise: só entra se o autor quiser. */ spare?: boolean }
/** Os cálculos do projeto que podem ser refeitos, na ordem em que foram feitos, e quantos ficam de fora por não ter as opções ou por ter ficado para trás. */
export function candidates(p: Project): { steps: Candidate[]; left: number } {
  const [made, bases]: [Candidate[], Map<string, Candidate>] = [[], new Map()]
  let left = 0
  for (const m of p.models) {
    if (!usable(m, p)) continue
    const { key } = toEngine(m, p.dataset!, p.settings)
    const r = p.results[m.id] ?? {}
    const list = [
      ...(r.bootstrap ? [['bootstrap', r.bootstrap] as const] : []), ...(r.predict ? [['predict', r.predict] as const] : []),
      ...Object.entries(r.analyses ?? {}).filter(([id]) => analysisIds.includes(id as AnalysisId)),
    ]
    for (const [id, x] of list) {
      const options = ownOptions(id, x)
      if (!options || x.key !== key) { left++; continue }
      const engine = id === 'bootstrap' || id === 'predict' ? (x.value as { engine: ReplicaStep['engine'] }).engine : 'core'
      made.push({ key: `model:${id}` as Key, model: m.id, engine, options, expected: x.value, at: x.at ?? 0 })
    }
    bases.set(m.id, { key: 'model:pls', model: m.id, engine: 'core', options: {}, at: 0, ...(!list.length && m.id !== p.activeModel ? { spare: true } : {}) })
  }
  for (const r of p.dataRuns ?? []) {
    if (!isDataAnalysis(r.id)) continue
    if (r.key !== dataKey(p.dataset!, r.id, r.options)) { left++; continue }
    made.push({ key: `data:${r.id}`, engine: 'core', options: r.options as DataOptions & Record<string, unknown>, expected: r.value, at: r.at ?? 0 })
  }
  // Cada modelo é calculado antes da primeira análise que parte dele.
  const steps: Candidate[] = []
  for (const s of made.sort((a, b) => a.at - b.at)) {
    if (s.model && bases.has(s.model)) { steps.push(bases.get(s.model)!); bases.delete(s.model) }
    steps.push(s)
  }
  return { steps: [...steps, ...[...bases.values()].sort((a, b) => Number(!!a.spare) - Number(!!b.spare))], left }
}

const PREPARED: ReadonlySet<Entry['kind']> = new Set(['data', 'codes', 'column', 'prepare', 'cell'])
/** O projeto como sai no arquivo: sem os resultados, que ficam só como gabarito de cada passo. */
export async function replicaProject(
  p: Project, chosen: Candidate[], about: Pick<Replica, 'author' | 'source' | 'message' | 'tool'>, solve: (i: EngineInput) => Promise<Estimate>,
): Promise<Project> {
  const steps: ReplicaStep[] = []
  for (const { at: _at, spare: _spare, ...s } of chosen) {
    const model = p.models.find((m) => m.id === s.model)
    steps.push({ ...s, expected: idOf(s.key) === 'pls' ? await solve(toEngine(model!, p.dataset!, p.settings)) : s.expected })
  }
  const { dataRuns: _runs, console: _console, cover: _cover, example: _example, screen: _screen, ...rest } = p
  return {
    ...rest, results: {}, audit: { entries: [], snapshots: {} }, activeModel: steps.find((s) => s.model)?.model ?? p.activeModel,
    replica: { ...about, at: Date.now(), history: p.audit.entries.filter((e) => PREPARED.has(e.kind)).slice(-200), steps },
  }
}
