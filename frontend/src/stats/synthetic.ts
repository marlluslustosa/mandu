import type { EngineData } from '../contract/engine.ts'
import { solve } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { minimize } from './series.ts'
import { shownAs, type Asked, type DataCompute, type DataOptions } from './types.ts'

/** O que se compara antes da mudança: uma característica ou o próprio resultado em um trecho. */
export interface Trait { name?: string; from?: number; to?: number; real: number; made: number; plain: number; /** Importância, de 0 a 1. */ weight: number }
/** Controle sintético (Abadie, Diamond e Hainmueller, 2010). */
export interface Synthetic {
  unit: string; time: string; outcome: string; place: string; /** Primeiro momento com a mudança. */ since: number
  moments: number[]; /** Quantos momentos vêm antes. */ before: number
  real: number[]; made: number[]; /** Média simples dos outros lugares. */ plain: number[]
  donors: { name: string; weight: number }[]
  left: { /** Sem todos os momentos. */ partial: number; /** Sem valor em alguma característica. */ bare: number; /** Tirados por quem analisa. */ apart: string[] }
  traits: Trait[]; covariates: string[]
  error: { before: number; after: number }
  effect: { mean: number; last: number; /** Em relação ao que se esperava sem a mudança. */ share: number | null }
  /** A mesma conta em cada um dos outros, como se a mudança tivesse sido lá. */
  placebos: { name: string; gaps: number[]; before: number; ratio: number }[]
  ratio: number; rank: number; p: number
  /** Sem cada um dos lugares que pesam. */
  without: { name: string; mean: number }[]
  /** Como se a mudança tivesse vindo antes da hora: entre esta data e a verdadeira, nada deveria aparecer. */
  early: { since: number; before: number; gap: number; error: number } | null
  /** Há mais de um jeito de montar o lugar sintético com o mesmo erro. */
  loose: boolean
}
export interface SyntheticOptions extends DataOptions { /** O lugar e o momento, como aparecem nos dados. */ place?: string; since?: string; /** Não servem de comparação. */ apart?: string[] }

const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s }
/**
 * Pesos positivos, com soma 1, que levam a mistura dos pontos o mais perto possível da origem.
 * Algoritmo de Wolfe (1976): conta exata, sem ajuste de passo.
 */
export function mixture(points: Float64Array[]): Float64Array {
  const n = points.length
  const size = points.map((p) => dot(p, p))
  const scale = Math.max(...size) || 1
  let S = [size.indexOf(Math.min(...size))]
  let w = [1]
  const at = () => { const x = new Float64Array(points[0].length); S.forEach((j, i) => { for (let r = 0; r < x.length; r++) x[r] += w[i] * points[j][r] }); return x }
  for (let turn = 0; turn < 50 * n + 100; turn++) {
    const x = at()
    const own = dot(x, x)
    let [best, low] = [-1, Infinity]
    for (let j = 0; j < n; j++) { const v = dot(x, points[j]); if (v < low) [best, low] = [j, v] }
    if (own - low <= 1e-12 * scale || S.includes(best)) break
    S.push(best); w.push(0)
    for (;;) {
      // Ponto mais perto da origem na reta, no plano… que passa pelos escolhidos.
      const k = S.length
      const A = new Float64Array((k + 1) ** 2)
      for (let i = 0; i < k; i++) { A[i * (k + 1) + k] = A[k * (k + 1) + i] = 1; for (let j = 0; j < k; j++) A[i * (k + 1) + j] = dot(points[S[i]], points[S[j]]) / scale }
      const b = new Float64Array(k + 1); b[k] = 1
      const u = solve(A, b, k + 1)
      if (!u) { S.pop(); w.pop(); const sum = w.reduce((s, v) => s + v, 0); w = w.map((v) => v / sum); break }
      if (w.every((_, i) => u[i] > 1e-12)) { w = w.map((_, i) => u[i]); break }
      let step = 1
      w.forEach((v, i) => { if (u[i] <= 1e-12 && v - u[i] > 0) step = Math.min(step, v / (v - u[i])) })
      w = w.map((v, i) => v + step * (u[i] - v))
      const keep = w.map((v) => v > 1e-12)
      // Ao menos um sai a cada volta: sem isto, um empate repetiria a conta para sempre.
      if (keep.every(Boolean)) keep[w.indexOf(Math.min(...w))] = false
      S = S.filter((_, i) => keep[i]); w = w.filter((_, i) => keep[i])
    }
  }
  const out = new Float64Array(n)
  const sum = w.reduce((s, v) => s + v, 0)
  S.forEach((j, i) => { out[j] = w[i] / sum })
  return out
}
const blend = (w: ArrayLike<number>, Y: Float64Array[], pool: number[], r: number) => { let s = 0; for (let j = 0; j < pool.length; j++) if (w[j]) s += w[j] * Y[pool[j]][r]; return s }
/** Erro típico entre o real e o sintético nos momentos de `from` até antes de `to`. */
const rms = (gaps: ArrayLike<number>, from: number, to: number) => { let s = 0; for (let r = from; r < to; r++) s += gaps[r] ** 2; return Math.sqrt(s / (to - from)) }
/** Início e fim de cada um dos três trechos de antes; com poucos momentos, um trecho por momento. */
const thirds = (before: number): [number, number][] => { const k = Math.min(3, before); return Array.from({ length: k }, (_, i) => [Math.round((i * before) / k), Math.round(((i + 1) * before) / k)]) }
const mean = (y: ArrayLike<number>, from: number, to: number) => { let s = 0; for (let r = from; r < to; r++) s += y[r]; return s / (to - from) }

interface Panel { names: string[]; moments: number[]; before: number; /** Resultado de cada lugar; o primeiro é o da mudança. */ Y: Float64Array[]; /** Por característica, um valor por lugar e momento; NaN quando falta. */ X: Float64Array[][]; left: Synthetic['left'] }
/** Média de uma característica antes da mudança, só com os momentos medidos. */
const usual = (x: Float64Array, before: number) => { const v = Array.from(x.subarray(0, before)).filter((a) => !Number.isNaN(a)); return v.length ? v.reduce((s, a) => s + a, 0) / v.length : NaN }

function panel(data: EngineData, o: Asked<SyntheticOptions>): Panel {
  const at = (role: string) => o.variables.findIndex((v) => v.role === role)
  const [u, t, y] = [at('unit'), at('time'), at('outcome')]
  const covariates = o.variables.flatMap((v, i) => (v.role === 'covariates' ? [i] : []))
  const name = (code: number) => o.variables[u].levels?.[code] ?? String(code)
  const since = Number(o.since)
  const rows = Array.from(data[u], (_, r) => r).filter((r) => data[u][r] !== null && data[t][r] !== null)
  const [units, when] = [new Map<string, Map<number, number>>(), (r: number) => data[t][r]!]
  for (const r of rows) {
    const own = units.get(name(data[u][r]!)) ?? new Map<number, number>()
    if (own.has(when(r))) throw new ModelError('repeatedMoment', o.variables[t].name)
    own.set(when(r), r)
    units.set(name(data[u][r]!), own)
  }
  const place = units.get(String(o.place))
  if (!place) throw new ModelError('placeMissing', '')
  // Valem os momentos em que o lugar da mudança foi medido.
  const moments = [...place].filter(([, r]) => data[y][r] !== null).map(([m]) => m).sort((a, b) => a - b)
  const before = moments.filter((m) => m < since).length
  if (before < 3 || before === moments.length) throw new ModelError('fewBefore', '')
  const apart = [...units.keys()].filter((k) => k !== o.place && o.apart?.includes(k))
  const others = [...units.keys()].filter((k) => k !== o.place && !apart.includes(k))
  const full = others.filter((k) => moments.every((m) => { const r = units.get(k)!.get(m); return r !== undefined && data[y][r] !== null }))
  const line = (k: string, c: number) => Float64Array.from(moments, (m) => { const r = units.get(k)!.get(m); return r === undefined ? NaN : data[c][r] ?? NaN })
  const known = (k: string) => covariates.every((c) => !Number.isNaN(usual(line(k, c), before)))
  if (!known(String(o.place))) throw new ModelError('placeBare', covariates.filter((c) => Number.isNaN(usual(line(String(o.place), c), before))).map((c) => o.variables[c].name).join(', '))
  const use = full.filter(known)
  if (use.length < 2) throw new ModelError('fewDonors', '')
  const names = [String(o.place), ...use]
  return { names, moments, before, Y: names.map((k) => line(k, y)), X: covariates.map((c) => names.map((k) => line(k, c))), left: { partial: others.length - full.length, bare: full.length - use.length, apart } }
}
/** As características na mesma régua, com um valor por lugar; as que não variam não ajudam a escolher. */
function traits(p: Panel, before: number, places: number[]): { rows: Float64Array[]; raw: Float64Array[]; kept: number[] } {
  const raw = [...p.X.map((x) => Float64Array.from(places, (i) => usual(x[i], before))), ...thirds(before).map(([a, b]) => Float64Array.from(places, (i) => mean(p.Y[i], a, b)))]
  const scaled = raw.map((v) => { const m = mean(v, 0, v.length); const s = Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1)); return s > 1e-12 * Math.max(1, Math.abs(m)) && v.every((x) => !Number.isNaN(x)) ? v.map((x) => (x - m) / s) : null })
  const kept = scaled.flatMap((v, i) => (v ? [i] : []))
  return { rows: kept.map((i) => scaled[i]!), raw, kept }
}
interface Fit { w: Float64Array; /** Importância de cada linha de `traits`; vazio quando se acompanha o caminho todo. */ v: number[] }
/** Monta o lugar sintético de `target` com os de `pool`. Com `v`, não procura de novo a importância das características. */
function fit(p: Panel, target: number, pool: number[], before = p.before, v?: number[]): Fit {
  const path = pool.map((j) => Float64Array.from({ length: before }, (_, r) => p.Y[j][r] - p.Y[target][r]))
  if (!p.X.length) return { w: mixture(path), v: [] }
  const { rows, kept, raw } = traits(p, before, [target, ...pool])
  const k = rows.length
  const full = (x: number[]) => raw.map((_, i) => { const at = kept.indexOf(i); return at < 0 ? 0 : x[at] })
  if (!k) return { w: mixture(path), v: full([]) }
  const weigh = (v: ArrayLike<number>) => { const sum = Array.from(v).reduce((s, x) => s + x, 0); return mixture(pool.map((_, j) => Float64Array.from(rows, (x, i) => Math.sqrt(v[i] / sum) * (x[j + 1] - x[0])))) }
  if (v) return { w: weigh(kept.map((i) => v[i])), v }
  const loss = (v: number[]) => { if (!(v.reduce((s, x) => s + x, 0) > 1e-9)) return Infinity; const w = weigh(v); let s = 0; for (let r = 0; r < before; r++) { let e = 0; for (let j = 0; j < w.length; j++) if (w[j]) e += w[j] * path[j][r]; s += e * e } return s / before }
  // Dois pontos de partida, como no pacote Synth: todas iguais e as que mais preveem o resultado.
  const starts = [rows.map(() => 0.5), ...predictive(rows, [target, ...pool].map((i) => p.Y[i]), before)]
  let best = { v: starts[0], f: Infinity }
  for (const s of starts) for (let turn = 0, from = s; turn < 3; turn++) {
    const found = minimize(loss, from, 1e-6)
    const f = loss(found)
    const gain = best.f - f
    if (f < best.f) best = { v: found, f }
    if (!(gain > 1e-6 * f) && turn) break
    const top = Math.max(...found)
    from = found.map((x) => Math.max(0.02, (0.6 * x) / top))
  }
  const sum = best.v.reduce((s, x) => s + x, 0)
  return { w: weigh(best.v), v: full(best.v.map((x) => x / sum)) }
}
/** Peso de cada característica na regressão do resultado de antes. */
function predictive(rows: Float64Array[], Y: Float64Array[], before: number): number[][] {
  const [k, n] = [rows.length + 1, Y.length]
  if (n <= k) return []
  const X = [new Float64Array(n).fill(1), ...rows]
  const A = Float64Array.from({ length: k * k }, (_, i) => dot(X[Math.floor(i / k)], X[i % k]))
  const v = new Array<number>(k).fill(0)
  for (let r = 0; r < before; r++) {
    const b = solve(A, Float64Array.from(X, (x) => { let s = 0; for (let i = 0; i < n; i++) s += x[i] * Y[i][r]; return s }), k)
    if (!b) return []
    b.forEach((c, i) => { v[i] += c * c })
  }
  const top = Math.max(...v.slice(1))
  return top > 0 ? [v.slice(1).map((x) => x / top)] : []
}
/** Distância entre o real e o sintético em cada momento. */
const gapsOf = (p: Panel, target: number, pool: number[], w: Float64Array) => Float64Array.from(p.moments, (_, r) => p.Y[target][r] - blend(w, p.Y, pool, r))
/** Dois terços de antes montam o lugar sintético; o terço que resta confere. */
const hold = (before: number) => (before >= 6 ? Math.max(3, Math.floor((2 * before) / 3)) : 0)
const SHARES = 24

export const synthetic = {
  total: () => SHARES,
  chunk(_spec, data, o: Asked<SyntheticOptions>, from: number, to: number) {
    const p = panel(data, o)
    const [J, T, K] = [p.names.length - 1, p.moments.length, p.X.length + Math.min(3, p.before)]
    const pool = Array.from({ length: J }, (_, j) => j + 1)
    // Tarefas: o lugar da mudança, cada um dos outros e a data adiantada, repartidas em linhas do mesmo tamanho.
    const width = T + J + K
    const each = Math.ceil((J + 2) / SHARES)
    const out = new Float64Array((to - from + 1) * each * width)
    for (let s = from - 1; s < to; s++) for (let i = 0; i < each; i++) {
      const task = s + i * SHARES
      const at = ((s - from + 1) * each + i) * width
      if (task === 0) { const f = fit(p, 0, pool); out.set(gapsOf(p, 0, pool, f.w), at); out.set(f.w, at + T); out.set(f.v, at + T + J) }
      else if (task <= J) { const others = pool.filter((j) => j !== task); if (others.length > 1) out.set(gapsOf(p, task, others, fit(p, task, others).w), at) }
      else if (task === J + 1 && hold(p.before)) out.set(gapsOf(p, 0, pool, fit(p, 0, pool, hold(p.before)).w), at)
    }
    return out
  },
  finish(_spec, data, o: Asked<SyntheticOptions>, rows): Synthetic {
    const p = panel(data, o)
    const { names, moments, before, Y } = p
    const [J, T] = [names.length - 1, moments.length]
    const width = T + J + p.X.length + Math.min(3, before)
    const each = Math.ceil((J + 2) / SHARES)
    const row = (task: number) => { const at = ((task % SHARES) * each + Math.floor(task / SHARES)) * width; return rows.subarray(at, at + width) }
    const main = row(0)
    const [gaps, w, v] = [main.subarray(0, T), main.slice(T, T + J), Array.from(main.subarray(T + J))]
    const pool = Array.from({ length: J }, (_, j) => j + 1)
    const made = moments.map((_, r) => Y[0][r] - gaps[r])
    const plain = moments.map((_, r) => mean(Float64Array.from(pool, (j) => Y[j][r]), 0, J))
    const scale = Math.max(...Y[0].map(Math.abs)) || 1
    // Um ajuste perfeito antes deixaria a razão sem fim.
    const ratio = (g: ArrayLike<number>) => rms(g, before, T) / Math.max(rms(g, 0, before), 1e-9 * scale)
    const placebos = J > 2 ? pool.map((j) => { const g = Array.from(row(j).subarray(0, T)); return { name: names[j], gaps: g, before: rms(g, 0, before), ratio: ratio(g) } }) : []
    const own = ratio(gaps)
    const rank = 1 + placebos.filter((x) => x.ratio >= own * (1 - 1e-9)).length
    const effect = mean(gaps, before, T)
    const expected = mean(made, before, T)
    const raw = traits(p, before, [0, ...pool]).raw
    const labels: Pick<Trait, 'name' | 'from' | 'to'>[] = [...o.variables.filter((x) => x.role === 'covariates').map((x) => ({ name: x.name })), ...thirds(before).map(([a, b]) => ({ from: moments[a], to: moments[b - 1] }))]
    const cut = hold(before)
    const back = row(J + 1)
    const active = w.filter((x) => x > 0).length
    return {
      unit: o.variables.find((x) => x.role === 'unit')!.name, time: o.variables.find((x) => x.role === 'time')!.name, outcome: o.variables.find((x) => x.role === 'outcome')!.name,
      place: shownPlace(o, names[0]), since: moments[before], moments, before, real: Array.from(Y[0]), made, plain,
      donors: pool.map((j) => ({ name: shownPlace(o, names[j]), weight: w[j - 1] })).sort((a, b) => b.weight - a.weight),
      left: { ...p.left, apart: p.left.apart.map((x) => shownPlace(o, x)) }, covariates: labels.flatMap((x) => (x.name ? [x.name] : [])),
      traits: labels.map((x, i) => ({ ...x, real: raw[i][0], made: pool.reduce((s, j) => s + w[j - 1] * raw[i][j], 0), plain: mean(raw[i], 1, J + 1), weight: v[i] ?? 0 })),
      error: { before: rms(gaps, 0, before), after: rms(gaps, before, T) },
      effect: { mean: effect, last: gaps[T - 1], share: made.every((x) => x > 0) ? effect / expected : null },
      placebos: placebos.map((x) => ({ ...x, name: shownPlace(o, x.name) })), ratio: own, rank, p: rank / (placebos.length + 1),
      without: J > 2 ? pool.filter((j) => w[j - 1] >= 0.01).map((j) => { const rest = pool.filter((i) => i !== j); return { name: shownPlace(o, names[j]), mean: mean(gapsOf(p, 0, rest, fit(p, 0, rest, before, p.X.length ? v : undefined).w), before, T) } }) : [],
      early: cut ? { since: moments[cut], before: cut, gap: mean(back, cut, before), error: rms(back, 0, cut) } : null,
      loose: rms(gaps, 0, before) < 1e-6 * scale && J > active,
    }
  },
} satisfies DataCompute<SyntheticOptions, Synthetic>
/** O nome do lugar, quando a coluna traz códigos com nome. */
const shownPlace = (o: Asked<SyntheticOptions>, code: string) => { const v = o.variables.find((x) => x.role === 'unit')!; return v.levels ? code : shownAs(v, Number(code)) }
