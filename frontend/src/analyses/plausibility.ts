import type { EngineData, EngineSpec } from '../contract/engine.ts'
import { choleskyInverse, implied, maximize, type Cell, type Structure } from '../core/covariance.ts'
import { ModelError } from '../core/model.ts'
import { drawSem, moments, type Drawn } from '../core/sem.ts'
import { fitsCbsem } from './cbsem.ts'

export interface PlausibilityOptions {
  /** O desenho inteiro, ou só o que cada pergunta mede. */
  scope: 'model' | 'measurement'
  /** Probabilidade que se quer para o modelo, em %: a conta diz que confiança prévia seria precisa. */
  target: number
}
/** O que muda de um modelo vizinho para o desenhado: um parâmetro a mais ou a menos. */
export interface Change {
  op: 'add' | 'drop'
  kind: 'load' | 'path' | 'covariance'
  from: string
  to: string
}
export interface Neighbor {
  /** Nulo no próprio modelo. */
  change: Change | null
  /** Outras mudanças que levam ao mesmo ajuste: nenhum dado as separa. */
  same: Change[]
  df: number
  /** BIC a menos o do modelo desenhado: negativo é melhor. */
  gap: number
  /** Probabilidade com todos os modelos em pé de igualdade antes dos dados. */
  p: number
  /** Probabilidade com a vantagem prévia da hipótese (Pesigan et al., 2026). */
  led: number
  cfi: number
  rmsea: number
  srmr: number
}
export interface Plausibility {
  n: number
  scope: PlausibilityOptions['scope']
  /** Do mais ao menos plausível. */
  models: Neighbor[]
  /** Confiança prévia que daria ao modelo a probabilidade `target`. */
  target: number
  needed: number
  /** Vizinhos sem solução, que ficaram de fora. */
  failed: number
}

/** Só fatores comuns e sem moderação: o vizinho de um produto ou de uma dimensão não tem leitura simples. */
export const fitsPlausibility = (spec: EngineSpec) => fitsCbsem(spec) && !spec.interactions.length && !spec.dimensions && spec.constructs.length > 1

const SLICES = 8
/** Ajuste por caso, SRMR. */
const WIDTH = 2
type Candidate = { change: Change; structure: Structure; start: Float64Array }

function setup(spec: EngineSpec, data: EngineData, measurement: boolean) {
  const rows = data[0].map((_, r) => r).filter((r) => spec.indicators.every((_, c) => data[c][r] !== null))
  const { group } = moments(spec.indicators.map((_, c) => Float64Array.from(data[c], (v) => v ?? 0)), rows)
  const d = drawSem({ ...spec, consistent: undefined, method: undefined, correlations: undefined, weighted: undefined }, group.S, measurement)
  const saturated = choleskyInverse(group.S, spec.indicators.length)
  if (!saturated || group.n <= spec.indicators.length) throw new ModelError('singular', 'covariâncias sem inversa')
  return { group, d, saturated }
}

/**
 * Os vizinhos a um grau de liberdade, com as regras padrão do pacote modelbpp: ficam de fora os que
 * criam um ciclo, os que fazem uma origem virar destino, os que ligam erros de perguntas e os que
 * deixam uma pergunta sem medir nada.
 */
export function neighbors(spec: EngineSpec, d: Drawn, x: Float64Array, measurement: boolean): Candidate[] {
  const { structure: s, factors, items } = d
  const paths = measurement ? [] : spec.paths
  const target = new Set(paths.map(([, b]) => b))
  const source = new Set(paths.map(([a]) => a))
  const single = new Set(spec.constructs.filter((c) => c.items.length === 1).map((c) => c.id))
  const own = new Map(spec.constructs.flatMap((c) => c.items.map((i) => [i, c.id] as const)))
  const next = new Map(factors.map((f) => [f, paths.filter(([a]) => a === f).map(([, b]) => b)]))
  const reaches = (a: string, b: string, seen = new Set<string>()): boolean => next.get(a)!.some((k) => k === b || (!seen.has(k) && !!seen.add(k) && reaches(k, b, seen)))
  const out: Candidate[] = []
  const drop = (at: number, change: Change) => {
    const { par } = s.cells[at]
    const cells = s.cells.map((c, i): Cell => (i === at ? { ...c, par: -1, value: 0 } : c.par > par ? { ...c, par: c.par - 1 } : c))
    out.push({ change, structure: { ...s, cells, free: s.free - 1 }, start: x.filter((_, i) => i !== par) })
  }
  const add = (cell: Pick<Cell, 'kind' | 'r' | 'c'>, change: Change) =>
    out.push({ change, structure: { ...s, cells: [...s.cells, { group: 0, ...cell, par: s.free, value: 0 }], free: s.free + 1 }, start: Float64Array.from([...x, 0]) })

  s.cells.forEach((c, i) => {
    if (c.par < 0) return
    if (c.kind === 'beta') drop(i, { op: 'drop', kind: 'path', from: factors[c.c], to: factors[c.r] })
    // A relação entre duas origens de uma pergunta só vem dos dados, não do desenho.
    if (c.kind === 'psi' && c.r !== c.c && !([c.r, c.c].every((k) => single.has(factors[k]) && !target.has(factors[k])))) drop(i, { op: 'drop', kind: 'covariance', from: factors[c.c], to: factors[c.r] })
  })
  // Sem grau de liberdade sobrando, nada pode ser acrescentado.
  if ((s.p * (s.p + 1)) / 2 - s.free < 1) return out
  const linked = (a: number, b: number) => s.cells.some((c) => c.kind === 'psi' && ((c.r === a && c.c === b) || (c.r === b && c.c === a)))
  factors.forEach((a, i) => factors.forEach((b, j) => {
    if (i === j || reaches(a, b) || reaches(b, a)) {
      // Atalho em uma cadeia: já há caminho indireto, mas não a seta.
      if (i !== j && target.has(b) && reaches(a, b) && !next.get(a)!.includes(b)) add({ kind: 'beta', r: j, c: i }, { op: 'add', kind: 'path', from: a, to: b })
      return
    }
    if (target.has(b) && !linked(i, j)) add({ kind: 'beta', r: j, c: i }, { op: 'add', kind: 'path', from: a, to: b })
  }))
  factors.forEach((a, i) => factors.slice(0, i).forEach((b, j) => {
    if (!linked(i, j) && !reaches(a, b) && !reaches(b, a) && !(single.has(a) && !target.has(a)) && !(single.has(b) && !target.has(b))) add({ kind: 'psi', r: i, c: j }, { op: 'add', kind: 'covariance', from: b, to: a })
  }))
  // Uma pergunta pode também medir outro constructo do mesmo lado do modelo: só origens, ou só destinos finais.
  const side = (f: string) => (!target.has(f) ? 'x' : !source.has(f) ? 'y' : '')
  factors.forEach((f, j) => {
    if (single.has(f) || !side(f)) return
    items.forEach((item, i) => { const from = own.get(item)!; if (from !== f && !single.has(from) && side(from) === side(f)) add({ kind: 'load', r: i, c: j }, { op: 'add', kind: 'load', from: f, to: item }) })
  })
  return out
}

/** Raiz da média dos quadrados das correlações que sobram. */
function srmrOf(s: Structure, x: Float64Array, group: { n: number; S: Float64Array; mean: Float64Array }): number {
  const { Sigma } = implied(s, x, 0, group)
  const { p } = s
  let sum = 0
  for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) sum += ((group.S[i * p + j] - Sigma[i * p + j]) ** 2) / (group.S[i * (p + 1)] * group.S[j * (p + 1)])
  return Math.sqrt(sum / ((p * (p + 1)) / 2))
}

export const plausibility = {
  total: (_o: PlausibilityOptions) => SLICES,
  /** Cada linha cuida de uma parte dos vizinhos, na ordem da lista. */
  chunk(spec: EngineSpec, data: EngineData, o: PlausibilityOptions, from: number, to: number): Float64Array {
    const measurement = o.scope === 'measurement'
    const { group, d } = setup(spec, data, measurement)
    const first = maximize(d.structure, [group], d.start)
    if (!first?.converged) throw new ModelError('singular', 'o CB-SEM não convergiu')
    const list = neighbors(spec, d, first.x, measurement)
    const width = Math.ceil(list.length / SLICES) * WIDTH
    const out = new Float64Array((to - from + 1) * width).fill(NaN)
    for (let b = from; b <= to; b++)
      for (let i = b - 1; i < list.length; i += SLICES) {
        const c = list[i]
        const sol = maximize(c.structure, [group], c.start)
        if (sol?.converged) out.set([sol.f, srmrOf(c.structure, sol.x, group)], (b - from) * width + Math.floor(i / SLICES) * WIDTH)
      }
    return out
  },
  finish(spec: EngineSpec, data: EngineData, o: PlausibilityOptions, rows: Float64Array): Plausibility {
    const measurement = o.scope === 'measurement'
    const { group, d, saturated } = setup(spec, data, measurement)
    const { structure: s } = d
    const { p } = s
    const N = group.n
    const df = (p * (p + 1)) / 2 - s.free
    const first = maximize(s, [group], d.start)
    if (!first?.converged || df < 0) throw new ModelError('singular', 'o CB-SEM não convergiu')
    const list = neighbors(spec, d, first.x, measurement)
    if (!list.length) throw new ModelError('group', 'nenhum modelo vizinho')
    const width = rows.length / SLICES
    const chi2 = (f: number) => Math.max(0, N * (-2 * f - saturated.logDet - p))
    const base = N * (Array.from({ length: p }, (_, i) => Math.log(group.S[i * (p + 1)])).reduce((a, b) => a + b, 0) - saturated.logDet) - (p * (p - 1)) / 2
    const bic = (f: number, free: number) => -2 * N * f + Math.log(N) * free
    const own = bic(first.f, s.free)
    const model = (change: Change | null, f: number, free: number, srmr: number): Neighbor => {
      const left = (p * (p + 1)) / 2 - free
      const excess = Math.max(chi2(f) - left, 0)
      return { change, same: [], df: left, gap: bic(f, free) - own, p: 0, led: 0, cfi: Math.max(base, excess) ? 1 - excess / Math.max(base, excess) : 1, rmsea: left ? Math.sqrt(excess / (N * left)) : 0, srmr }
    }
    const models = [model(null, first.f, s.free, srmrOf(s, first.x, group))]
    let failed = 0
    list.forEach((c, i) => {
      const at = (i % SLICES) * width + Math.floor(i / SLICES) * WIDTH
      if (!Number.isFinite(rows[at])) { failed++; return }
      const m = model(c.change, rows[at], c.structure.free, rows[at + 1])
      // Mesmo ajuste com o mesmo número de parâmetros: são o mesmo modelo escrito de outro jeito.
      const twin = models.find((x) => x.change && x.df === m.df && Math.abs(x.gap - m.gap) < 1e-6 * (1 + Math.abs(m.gap)) && Math.abs(x.srmr - m.srmr) < 1e-6)
      if (twin) twin.same.push(c.change); else models.push(m)
    })
    const k = models.length
    const low = Math.min(...models.map((m) => m.gap))
    const weight = models.map((m) => Math.exp(-(m.gap - low) / 2))
    // A hipótese parte com 1,25 vez a chance de cada vizinho.
    const lead = models.map((m) => (m.change ? 0.8 : 1))
    const [sum, sumLed] = [weight.reduce((a, b) => a + b, 0), weight.reduce((a, b, i) => a + b * lead[i], 0)]
    models.forEach((m, i) => { m.p = weight[i] / sum; m.led = (weight[i] * lead[i]) / sumLed })
    const goal = o.target / 100
    // Confiança prévia que leva o modelo ao alvo, com o resto dividido por igual entre os vizinhos.
    const others = (sum - weight[0]) / (k - 1)
    const needed = (goal * others) / (weight[0] * (1 - goal) + goal * others)
    return { n: N, scope: o.scope, models: models.sort((a, b) => b.p - a.p), target: goal, needed, failed }
  },
}
