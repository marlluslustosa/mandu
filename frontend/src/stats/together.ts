import { chiSquareUpper, fUpperTail } from '../core/distributions.ts'
import { eigenSymmetric } from '../core/fit.ts'
import { inverse } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { mean, ones } from './likelihood.ts'
import { chol, echoes, kpss, ljung, solveVar, sum2, type Rooted } from './timeline.ts'

const Z = 1.959963984540054
export interface Vec {
  kind: 'vec'; names: string[]; n: number; log: boolean; auto: boolean
  /** As séries crescem ou caem: a constante fica solta. Senão, fica dentro da ligação. */
  drift: boolean
  /** Momentos olhados para trás, com as séries em nível. */
  lags: number
  levels: { name: string; kpss: Rooted }[]
  choice: { lags: number; aic: number }[]
  /** Teste do traço: no máximo `rank` ligações. */
  trace: { rank: number; eigen: number; stat: number; p: number }[]
  /** Ligações achadas a 5%, e as usadas no modelo. */
  found: number; rank: number
  model: null | {
    /** Peso de cada série em cada ligação; a primeira vale 1. */
    links: { terms: { name: string; b: number; se: number | null; p: number | null }[]; constant: number; constantSe: number | null }[]
    /** Quanto cada série se mexe por unidade de desvio, e a parte do desvio que ela fecha em um momento. */
    pulls: { link: number; name: string; b: number; se: number; p: number; share: number }[]
    short: { name: string; r2: number; terms: { name: string; lag: number; b: number; se: number; p: number }[] }[]
    left: { name: string; stat: number; df: number; p: number }[]
    /** Distância até o caminho comum, na escala da conta, e o caminho que as outras indicam para a primeira. */
    gap: number[][]; path: number[]
    forecast: { name: string; values: { value: number; low: number; high: number }[] }[]
  }
  /** As séries, na unidade dos dados. */
  values: number[][]
}
// Médias e variâncias do teste do traço: superfícies de Doornik (1998).
const SPREAD = { inside: [[2, 2.01, 0, 0.06, 0.05], [3, 3.6, 0.75, -0.4, -0.3]], loose: [[2, 1.05, -1.55, -0.5, -0.23], [3, 1.8, 0, -2.8, -1.1]] }
/** Valor-p do traço, com m séries menos as ligações supostas, pela curva gama. */
export function traceP(stat: number, m: number, drift: boolean): number {
  const [a, v] = SPREAD[drift ? 'loose' : 'inside'].map((c) => c[0] * m * m + c[1] * m + c[2] + (m === 1 ? c[3] : m === 2 ? c[4] : 0))
  return chiSquareUpper((2 * stat * a) / v, (2 * a * a) / v)
}
const cross = (A: Float64Array[], B: Float64Array[]) => A.map((a) => B.map((b) => a.reduce((s, v, t) => s + v * b[t], 0)))
const flat = (M: number[][]) => Float64Array.from(M.flat())
const invert = (M: number[][]): number[][] => { const k = M.length; const I = inverse(flat(M), k); if (!I) throw new ModelError('singular', ''); return M.map((_, i) => Array.from(I.slice(i * k, (i + 1) * k))) }
const times = (A: number[][], B: number[][]) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, i) => s + v * B[i][j], 0)))
const turn = (A: number[][]) => A[0].map((_, j) => A.map((r) => r[j]))
/** Mínimos quadrados com ou sem constante entre as colunas. */
function fit(X: Float64Array[], y: Float64Array) {
  const q = X.length
  if (y.length <= q) throw new ModelError('tooFewRows', '')
  const size = X.map((x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0)))
  if (size.some((v) => !(v > 0))) throw new ModelError('singular', '')
  const U = X.map((x, i) => x.map((v) => v / size[i]))
  const I = invert(cross(U, U))
  const b = (e: Float64Array) => { const c = U.map((u) => u.reduce((s, v, t) => s + v * e[t], 0)); return I.map((r) => r.reduce((s, v, i) => s + v * c[i], 0)) }
  const left = (w: number[], e: Float64Array) => e.map((v, t) => v - w.reduce((s, x, i) => s + x * U[i][t], 0))
  const w = b(y)
  // Uma segunda passada sobre o que sobrou recupera as casas perdidas.
  b(left(w, y)).forEach((v, i) => { w[i] += v })
  const e = left(w, y)
  const rss = e.reduce((s, v) => s + v * v, 0)
  return { b: w.map((v, i) => v / size[i]), e, rss, se: I.map((r, i) => Math.sqrt((r[i] * rss) / (y.length - q)) / size[i]) }
}

/** Posto reduzido de Johansen: autovalores e as direções que unem as séries. */
function johansen(Y: number[][], p: number, drift: boolean) {
  const [k, n] = [Y.length, Y[0].length]
  const at = Array.from({ length: n - p }, (_, i) => i + p)
  const T = at.length
  const size = Y.map((y) => { const m = mean(y); return Math.sqrt(y.reduce((s, v) => s + (v - m) ** 2, 0) / n) })
  const change = (i: number, back: number) => Float64Array.from(at, (t) => Y[i][t - back] - Y[i][t - back - 1])
  const D = Y.map((_, i) => change(i, 0))
  const before = Array.from({ length: p - 1 }, (_, l) => Y.map((_, i) => change(i, l + 1))).flat()
  const X = [...(drift ? [ones(T)] : []), ...before]
  // A constante dentro da ligação entra como mais uma série.
  const wide = [...size, ...(drift ? [] : [1])]
  const middle = Y.map((y) => (drift ? 0 : mean(y)))
  const L = [...Y.map((y, i) => Float64Array.from(at, (t) => (y[t - 1] - middle[i]) / size[i])), ...(drift ? [] : [ones(T)])]
  const rest = (y: Float64Array) => (X.length ? fit(X, y).e : y)
  const [R0, R1] = [D.map(rest), L.map(rest)]
  const [S00, S01, S11] = [cross(R0, R0), cross(R0, R1), cross(R1, R1)]
  const C = chol(S11)
  if (C.some((r, i) => !(r[i] > 1e-9 * Math.sqrt(S11[i][i])))) throw new ModelError('singular', '')
  const Ci = invert(C)
  const M = times(times(Ci, times(turn(S01), times(invert(S00), S01))), turn(Ci))
  const q = M.length
  const e = eigenSymmetric(flat(M), q, true)
  const order = Array.from({ length: q }, (_, i) => i).sort((a, b) => e.values[b] - e.values[a])
  const pick = (i: number) => Array.from({ length: q }, (_, j) => e.V![j * q + i])
  const ways = order.slice(0, k).map((i) => turn(Ci).map((r) => r.reduce((s, v, c) => s + v * pick(i)[c], 0)))
  return { at, T, D, before, X, S11, wide, middle, eigen: order.slice(0, k).map((i) => Math.min(1 - 1e-12, Math.max(0, e.values[i]))), ways }
}
/** Séries que dividem um caminho: teste de Johansen e modelo de correção de erros. */
export function together(names: string[], raw: number[][], ahead: number, o: { lags: number; drift: boolean; log: boolean; rank: number }): Vec {
  const k = raw.length
  if (o.log) { const bad = raw.findIndex((y) => y.some((v) => v <= 0)); if (bad >= 0) throw new ModelError('logSeries', names[bad]) }
  const Y = o.log ? raw.map((y) => y.map(Math.log)) : raw
  const n = Y[0].length
  const most = Math.min(8, Math.floor((n - 5) / (2 * k)) - 1)
  if (most < 1) throw new ModelError('tooFewRows', '')
  const choice = Array.from({ length: most }, (_, i) => i + 1).flatMap((p) => { try { const v = solveVar(Y, p, most); return [{ lags: p, aic: 2 * chol(v.S.map((r) => r.map((x) => x / v.T))).reduce((s, r, i) => s + Math.log(r[i]), 0) + (2 * k * (1 + k * p)) / v.T }] } catch { return [] } })
  const auto = !(o.lags >= 1 && o.lags <= most)
  const lags = auto ? [...choice].sort((a, b) => a.aic - b.aic)[0]?.lags : o.lags
  if (!lags) throw new ModelError('singular', '')
  const J = johansen(Y, lags, o.drift)
  const trace = J.eigen.map((eigen, r) => { const stat = -J.T * J.eigen.slice(r).reduce((s, v) => s + Math.log(1 - v), 0); return { rank: r, eigen, stat, p: traceP(stat, k - r, o.drift) } })
  const first = trace.findIndex((x) => x.p >= 0.05)
  const found = first < 0 ? k : first
  const rank = o.rank >= 1 ? Math.min(o.rank, k - 1) : found
  const base = { kind: 'vec' as const, names, n, log: o.log, auto, drift: o.drift, lags, levels: names.map((name, i) => ({ name, kpss: kpss(Y[i]) })), choice, trace, found, rank, values: raw }
  if (!rank || rank === k) return { ...base, model: null }
  // Cada ligação fica na unidade dos dados, e a série de mesma posição vale 1 nela.
  const own = turn(J.ways.slice(0, rank))
  const beta = turn(times(own, invert(own.slice(0, rank)))).map((w, r) => w.map((v, i) => (v * J.wide[r]) / J.wide[i]))
  const constant = beta.map((w) => (o.drift ? -Y.reduce((s, y, i) => s + w[i] * mean(y), 0) : w[k] - Y.reduce((s, _, i) => s + w[i] * J.middle[i], 0)))
  const gap = beta.map((w, r) => Y[0].map((_, t) => Y.reduce((s, y, i) => s + w[i] * y[t], constant[r])))
  const X = [...(o.drift ? [ones(J.T)] : []), ...gap.map((g) => Float64Array.from(J.at, (t) => g[t - 1])), ...J.before]
  const fits = J.D.map((y) => fit(X, y))
  const df = J.T - X.length
  if (df < 5) throw new ModelError('tooFewRows', '')
  const c0 = o.drift ? 1 : 0
  const se = (i: number, c: number) => fits[i].se[c]
  const p = (i: number, c: number) => fUpperTail((fits[i].b[c] / se(i, c)) ** 2, 1, df)
  const omega = cross(fits.map((m) => m.e), fits.map((m) => m.e)).map((r) => r.map((v) => v / df))
  const alpha = fits.map((m) => beta.map((_, r) => m.b[c0 + r]))
  // Erro-padrão dos pesos livres da ligação (Johansen, 1995).
  const force = invert(times(turn(alpha), times(invert(omega), alpha)))
  const free = invert(J.S11.slice(rank).map((r) => r.slice(rank)))
  const error = (r: number, i: number) => Math.sqrt(free[i - rank][i - rank] * force[r][r]) / J.wide[i]
  const links = beta.map((w, r) => ({
    terms: names.map((name, i) => { const s = i < rank ? null : error(r, i); return { name, b: w[i], se: s, p: s === null ? null : chiSquareUpper((w[i] / s) ** 2, 1) } }),
    constant: constant[r], constantSe: o.drift ? null : intercept(r),
  }))
  function intercept(r: number) {
    // A constante foi medida com as séries centradas: o erro volta junto.
    const g = Array.from({ length: k + 1 - rank }, (_, i) => (i + rank === k ? 1 : -J.middle[i + rank] / J.wide[i + rank]))
    return Math.sqrt(sum2(g, free) * force[r][r])
  }
  // Volta às séries em nível, para prever.
  const back = (i: number, l: number, j: number) => (l < 1 || l >= lags ? 0 : fits[i].b[c0 + rank + (l - 1) * k + j])
  const B = names.map((_, i) => [
    (o.drift ? fits[i].b[0] : 0) + alpha[i].reduce((s, a, r) => s + a * constant[r], 0),
    ...Array.from({ length: lags }, (_, l) => names.map((_, j) => (l ? 0 : +(i === j) + alpha[i].reduce((s, a, r) => s + a * beta[r][j], 0)) + back(i, l + 1, j) - back(i, l, j))).flat(),
  ])
  const E = echoes(B, k, lags, ahead)
  const walk = Y.map((v) => [...v])
  const grow = names.map(() => 0)
  const un = (v: number) => (o.log ? Math.exp(v) : v)
  const forecast = names.map((name) => ({ name, values: [] as { value: number; low: number; high: number }[] }))
  for (let h = 0; h < ahead; h++) {
    const row = B.map((b) => { let s = b[0]; for (let l = 1; l <= lags; l++) for (let c = 0; c < k; c++) s += b[1 + (l - 1) * k + c] * walk[c][n + h - l]; return s })
    row.forEach((v, i) => { walk[i].push(v); grow[i] += sum2(E[h][i], omega); const e = Z * Math.sqrt(grow[i]); forecast[i].values.push({ value: un(v), low: un(v - e), high: un(v + e) }) })
  }
  return {
    ...base,
    model: {
      links, gap, path: Y[0].map((v, t) => un(v - gap[0][t])), forecast,
      pulls: beta.flatMap((w, r) => names.flatMap((name, i) => (Math.abs(w[i]) < 1e-9 ? [] : [{ link: r, name, b: alpha[i][r], se: se(i, c0 + r), p: p(i, c0 + r), share: -alpha[i][r] * w[i] }]))),
      short: names.map((name, i) => { const m = mean(J.D[i]); return { name, r2: 1 - fits[i].rss / J.D[i].reduce((s, v) => s + (v - m) ** 2, 0), terms: X.flatMap((_, c) => (c >= c0 && c < c0 + rank ? [] : [{ name: c < c0 ? '' : names[(c - c0 - rank) % k], lag: c < c0 ? 0 : Math.floor((c - c0 - rank) / k) + 1, b: fits[i].b[c], se: se(i, c), p: p(i, c) }])) } }),
      left: names.map((name, i) => ({ name, ...ljung(Array.from(fits[i].e), Math.max(lags + 2, Math.min(10, Math.floor(J.T / 5))), lags) })),
    },
  }
}
