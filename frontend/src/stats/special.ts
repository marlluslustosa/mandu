import { chiSquareUpper, fUpperTail, normalCdf } from '../core/distributions.ts'
import { inverse, solve } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { dot, fit, inference, leastSquares } from './fit.ts'
import { applied, block, climb, density, even, grouped, independent, line, lines, logCdf, mean, mills, ones, PHI, plain, spread, wald, type Block, type Line, type Name, type Slope, type Test } from './likelihood.ts'
export type { Line, Test } from './likelihood.ts'
import { complete, shownAs, type Asked, type DataCompute, type DataOptions } from './types.ts'

import { finishRare, isRare, type Rare, type RareMethod } from './rare.compute.ts'

export const methods = ['panel', 'dynamic', 'cluster', 'mixed', 'matched', 'binary', 'share', 'zeros', 'positive', 'limit', 'quantile', 'cutoff', 'instrument', 'selection'] as const
export type Method = (typeof methods)[number]
export interface SpecialOptions extends DataOptions {
  method: Method
  /** No painel: erros que aceitam anos parecidos da mesma pessoa, ou as fórmulas de sempre. */
  errors: 'cluster' | 'usual'
  /** No painel: o teste de Hausman decide, ou a pessoa. */
  effects?: 'auto' | 'fixed' | 'random'
  link: 'probit' | 'logit'
  side: 'low' | 'high' | 'both'
  tau: string
  /** Ponto de corte da regra, na regressão descontínua. */
  cut?: number
  /** Como contar, quando há zeros demais. */
  counts?: 'auto' | 'poisson' | 'negbin'
}
export interface Special {
  method: Method
  outcome: string
  /** As duas respostas, quando o resultado é sim ou não. */
  levels?: string[]
  n: number
  excluded: number
  predictors: string[]
  terms: Line[]
  logLik?: number
  r2?: number
  /** O modelo inteiro contra nenhum preditor. */
  test?: Test
  /** Efeito médio na probabilidade, de 0 a 1. */
  margins?: Line[]
  panel?: {
    group: string; time?: string; groups: number; least: number; most: number
    fixed: Line[]; random: Line[]; chosen: 'fixed' | 'random'; /** Foi pedido, e não indicado pelo teste. */ asked?: boolean; errors: 'cluster' | 'usual'
    /** Não mudam dentro de nenhum grupo: os efeitos fixos não as medem. */
    dropped: string[]
    hausman: Test | null; same: Test; years?: Test; within: number; rho: number
  }
  instrument?: { endogenous: string[]; instruments: string[]; first: (Test & { variable: string })[]; wu: Test; sargan?: Test; ols: Line[] }
  limit?: { low?: number; high?: number; below: number; above: number; sigma: number; ols: Line[] }
  quantile?: { tau: number; /** Muitas respostas repetidas: erros-padrão pelo núcleo. */ kernel: boolean; all: { tau: number; b: number[] }[] }
  selection?: { seen: number; equation: Line[]; rho: { b: number; low: number; high: number }; sigma: number; test: Test; extra: string[]; ols: Line[] }
  cluster?: { group: string; groups: number; usual: Line[] }
  rare?: Rare
}

/** Probit ou logit pela verossimilhança, com a curvatura observada. */
function yesNo(X: Float64Array[], y: Float64Array, link: 'probit' | 'logit') {
  if (link === 'logit') { const f = fit('logistic', X, y, 2); if (!f) throw new ModelError('separation', ''); return { b: f.b, V: f.V, value: f.logLik } }
  const { Z, A, q } = even(X)
  const f = (b: Float64Array): Slope => {
    const eta = line(Z, b)
    const g = new Float64Array(q)
    let value = 0
    const s = eta.map((v, r) => { const sign = y[r] ? 1 : -1; value += logCdf(sign * v); return sign * mills(sign * v) })
    Z.forEach((z, i) => { g[i] = dot(z, s) })
    return { value, g }
  }
  let r
  try { r = climb(new Float64Array(q), f) } catch { throw new ModelError('separation', '') }
  return { b: applied(A, r.b), V: spread(A, r.V, q), value: r.value }
}
/** Efeito médio de cada variável na probabilidade; numa categoria, a mudança dela para a de referência. */
export function averageEffects(X: Float64Array[], names: Name[], b: Float64Array, V: Float64Array, link: 'probit' | 'logit', w?: Float64Array): Line[] {
  const [q, rows] = [X.length, X[0].length]
  const n = w ? w.reduce((s, v) => s + v, 0) : rows
  const each = (r: number) => (w ? w[r] : 1) / n
  const F = link === 'probit' ? normalCdf : (z: number) => 1 / (1 + Math.exp(-z))
  const d = link === 'probit' ? density : (z: number) => { const p = F(z); return p * (1 - p) }
  const d2 = link === 'probit' ? (z: number) => -z * density(z) : (z: number) => { const p = F(z); return p * (1 - p) * (1 - 2 * p) }
  const eta = line(X, b)
  return names.slice(1).map((x, j) => {
    const at = j + 1
    const g = new Float64Array(q)
    let effect = 0
    // Uma coluna só com 0 e 1 passa de um ao outro, como uma categoria.
    const jump = x.level !== undefined || X[at].every((v) => v === 0 || v === 1)
    if (!jump) {
      const slope = eta.reduce((s, z, r) => s + d(z) * each(r), 0)
      const curve = eta.map((z, r) => d2(z) * each(r))
      effect = slope * b[at]
      X.forEach((z, k) => { g[k] = b[at] * dot(z, curve) + (k === at ? slope : 0) })
    } else {
      const own = names.flatMap((y, k) => (y.variable === x.variable ? [k] : []))
      for (let r = 0; r < rows; r++) {
        let none = eta[r]
        for (const k of own) none -= b[k] * X[k][r]
        const some = none + b[at]
        effect += (F(some) - F(none)) * each(r)
        for (let k = 0; k < q; k++) { const other = own.includes(k) ? 0 : X[k][r]; g[k] += (d(some) * (k === at ? 1 : other) - d(none) * other) * each(r) }
      }
    }
    let v = 0
    for (let i = 0; i < q; i++) for (let k = 0; k < q; k++) v += g[i] * V[i * q + k] * g[k]
    return { ...x, b: effect, ...inference(effect, Math.sqrt(v), Infinity) }
  })
}

// ------------------------------------------------------------------ painel
function panel(y: Float64Array, own: Block, years: Block, g: Int32Array, G: number, errors: 'cluster' | 'usual') {
  const n = y.length
  const size = new Float64Array(G)
  g.forEach((k) => { size[k]++ })
  const X = [...own.X, ...years.X]
  const names = [...own.names, ...years.names.map((x) => ({ ...x, variable: undefined }))]
  const averages = (x: Float64Array) => { const m = new Float64Array(G); x.forEach((v, r) => { m[g[r]] += v }); return m.map((v, k) => v / size[k]) }
  const means = X.map(averages)
  const my = averages(y)
  const inner = (x: Float64Array, m: Float64Array) => x.map((v, r) => v - m[g[r]])
  const W = X.map((x, i) => inner(x, means[i]))
  const total = (x: Float64Array) => { const m = mean(x); return x.reduce((s, v) => s + (v - m) ** 2, 0) }
  const moving = W.flatMap((w, i) => (dot(w, w) > 1e-12 * total(X[i]) ? [i] : []))
  const kept = independent(moving.map((i) => W[i])).map((k) => moving[k])
  if (!kept.some((i) => i < own.X.length)) throw new ModelError('within', '')
  const k = kept.length
  const df = n - G - k
  if (df < 1) throw new ModelError('tooFewRows', '')
  const wy = inner(y, my)
  const fe = plain(kept.map((i) => W[i]), wy)
  const s2 = fe.rss / df
  const usual = fe.XX.map((v) => v * s2)
  const loose = grouped(kept.map((i) => W[i]), fe.e, fe.XX, g, G).map((v) => v * (G / (G - 1)) * ((n - 1) / (n - k - 1)))
  // Entre os grupos, só com as médias: o que sobra além do erro de dentro é a diferença entre eles.
  const B = [ones(G), ...means]
  const apart = independent(B)
  if (G <= apart.length) throw new ModelError('fewGroups', '')
  const be = plain(apart.map((i) => B[i]), my)
  const harmonic = G / size.reduce((s, v) => s + 1 / v, 0)
  const su = Math.max(0, be.rss / (G - apart.length) - s2 / harmonic)
  const theta = size.map((t) => 1 - Math.sqrt(s2 / (t * su + s2)))
  const R0 = [ones(n).map((_, r) => 1 - theta[g[r]]), ...X.map((x, i) => x.map((v, r) => v - theta[g[r]] * means[i][g[r]]))]
  const fits = independent(R0)
  const ry = y.map((v, r) => v - theta[g[r]] * my[g[r]])
  const re = plain(fits.map((i) => R0[i]), ry)
  const sr = re.rss / (n - fits.length)
  const usualR = re.XX.map((v) => v * sr)
  const looseR = grouped(fits.map((i) => R0[i]), re.e, re.XX, g, G).map((v) => v * (G / (G - 1)) * ((n - 1) / (n - fits.length)))
  const tell = (at: number[], shift: number, b: Float64Array, V: Float64Array, free: number) =>
    at.flatMap((i, j) => (i - shift >= own.X.length ? [] : [{ ...(i - shift < 0 ? {} : names[i - shift]), b: b[j], ...inference(b[j], Math.sqrt(V[j * (at.length + 1)]), free) }]))
  const both = kept.filter((i) => fits.includes(i + 1))
  const gap = both.map((i) => fe.b[kept.indexOf(i)] - re.b[fits.indexOf(i + 1)])
  const D = Float64Array.from({ length: both.length ** 2 }, (_, m) => {
    const [i, j] = [both[Math.floor(m / both.length)], both[m % both.length]]
    return usual[kept.indexOf(i) * k + kept.indexOf(j)] - usualR[fits.indexOf(i + 1) * fits.length + fits.indexOf(j + 1)]
  })
  const x = solve(D, gap, both.length)
  const chi = x ? x.reduce((s, v, i) => s + v * gap[i], 0) : -1
  const hausman = chi >= 0 ? { stat: chi, df1: both.length, p: chiSquareUpper(chi, both.length) } : null
  const pool = [ones(n), ...X]
  const all = plain(independent(pool).map((i) => pool[i]), y)
  const f = (all.rss - fe.rss) / (G - 1) / s2
  const late = kept.flatMap((i, j) => (i >= own.X.length ? [j] : []))
  const V = errors === 'cluster' ? loose : usual
  const freedom = errors === 'cluster' ? G - 1 : df
  return {
    fixed: tell(kept, 0, fe.b, V, freedom), random: tell(fits, 1, re.b, errors === 'cluster' ? looseR : usualR, Infinity),
    dropped: [...new Set(own.names.flatMap((v, i) => (kept.includes(i) ? [] : [v.variable!])))].filter((v) => !kept.some((i) => names[i].variable === v)),
    hausman, same: { stat: f, df1: G - 1, df2: df, p: fUpperTail(f, G - 1, df) }, years: late.length ? wald(fe.b, V, late, freedom) ?? undefined : undefined,
    within: 1 - fe.rss / dot(wy, wy), rho: su / (su + s2), least: size.reduce((a, v) => Math.min(a, v)), most: size.reduce((a, v) => Math.max(a, v)),
  }
}

// ------------------------------------------------------------------ quantis
/** Regressão quantílica exata: anda de vértice em vértice até a perda não cair mais. */
export function quantile(X: Float64Array[], y: Float64Array, tau: number): Float64Array {
  const [q, n] = [X.length, y.length]
  const s = Math.sqrt(mean(y.map((v) => (v - mean(y)) ** 2)))
  // Respostas repetidas deixariam a caminhada dando voltas: um desvio ínfimo desempata.
  const t = y.map((v, r) => v + s * 1e-9 * (((r * 0.6180339887) % 1) - 0.5))
  const start = plain(X, t).e
  const h: number[] = []
  const basis: Float64Array[] = []
  for (const r of [...start.keys()].sort((a, b) => Math.abs(start[a]) - Math.abs(start[b]))) {
    let v = Float64Array.from(X, (x) => x[r])
    const size = Math.sqrt(dot(v, v))
    for (let k = 0; k < 2; k++) for (const b of basis) { const c = dot(v, b); v = v.map((z, i) => z - c * b[i]) }
    const left = Math.sqrt(dot(v, v))
    if (left < 1e-7 * size) continue
    basis.push(v.map((z) => z / left)); h.push(r)
    if (h.length === q) break
  }
  if (h.length < q) throw new ModelError('singular', '')
  const flat = () => Float64Array.from(h.flatMap((r) => X.map((x) => x[r])))
  for (let turn = 0; turn < 50 * (q + 10) + 2 * n; turn++) {
    const inv = inverse(flat(), q)
    if (!inv) throw new ModelError('singular', '')
    const b = Float64Array.from({ length: q }, (_, i) => h.reduce((z, r, j) => z + inv[i * q + j] * t[r], 0))
    const own = new Set(h)
    const e = t.map((v, r) => (own.has(r) ? 0 : v - X.reduce((z, x, i) => z + x[r] * b[i], 0)))
    const pull = Float64Array.from(X, (x) => { let z = 0; for (let r = 0; r < n; r++) if (!own.has(r)) z += x[r] * (e[r] < 0 ? tau - 1 : tau); return z })
    // Soltar o caso j e andar num sentido ou no outro: qual desce mais?
    let [best, leave, sign] = [-1e-9, -1, 1]
    for (let j = 0; j < q; j++) {
      let c = 0
      for (let i = 0; i < q; i++) c += inv[i * q + j] * pull[i]
      for (const way of [1, -1]) { const slope = -way * c + (way > 0 ? 1 - tau : tau); if (slope < best) [best, leave, sign] = [slope, j, way] }
    }
    const answer = () => Float64Array.from({ length: q }, (_, i) => h.reduce((z, r, j) => z + inv[i * q + j] * y[r], 0))
    if (leave < 0) return answer()
    const move = Float64Array.from({ length: q }, (_, i) => sign * inv[i * q + leave])
    const hits: [at: number, r: number, size: number][] = []
    for (let r = 0; r < n; r++) {
      if (own.has(r)) continue
      let a = 0
      for (let i = 0; i < q; i++) a += X[i][r] * move[i]
      if (Math.abs(a) > 1e-12 && e[r] / a > 0) hits.push([e[r] / a, r, Math.abs(a)])
    }
    hits.sort((a, c) => a[0] - c[0])
    let slope = best
    const enter = hits.find((x) => (slope += x[2]) >= 0)
    if (!enter) return answer()
    h[leave] = enter[1]
  }
  throw new ModelError('singular', '')
}
function normalPoint(p: number): number {
  let [a, b] = [-40, 40]
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (normalCdf(m) < p) a = m; else b = m }
  return (a + b) / 2
}
/** Erros-padrão que aceitam variação desigual: os de Hendricks e Koenker e, com muitas respostas repetidas, os de Powell. */
function quantileErrors(X: Float64Array[], y: Float64Array, tau: number, b: Float64Array): { V: Float64Array; kernel: boolean } {
  const [q, n] = [X.length, y.length]
  const z = normalPoint(tau)
  let h = n ** (-1 / 3) * normalPoint(0.975) ** (2 / 3) * ((1.5 * density(z) ** 2) / (2 * z * z + 1)) ** (1 / 3)
  while (tau - h < 0 || tau + h > 1) h /= 2
  const [high, low] = [quantile(X, y, tau + h), quantile(X, y, tau - h)]
  const gap = line(X, high.map((v, i) => v - low[i]))
  let f = gap.map((v) => Math.max(0, (2 * h) / (v - 2.220446e-16 ** (2 / 3))))
  // Onde as retas vizinhas coincidem ou se cruzam, a distância entre elas nada diz.
  const kernel = gap.filter((v) => v < 1e-9 * (1 + Math.abs(b[0]))).length > 0.05 * n
  if (kernel) {
    const fitted = line(X, b)
    const e = y.map((v, r) => v - fitted[r])
    const sorted = Float64Array.from(e).sort()
    const point = (p: number) => { const k = (n - 1) * p; const i = Math.floor(k); return sorted[i] + (k - i) * ((sorted[i + 1] ?? sorted[i]) - sorted[i]) }
    const m = mean(e)
    const sd = Math.sqrt(e.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1))
    const c = Math.min(sd, (point(0.75) - point(0.25)) / 1.34 || sd) * (normalPoint(tau + h) - normalPoint(tau - h))
    f = e.map((v) => density(v / c) / c)
  }
  const A = new Float64Array(q * q)
  const M = new Float64Array(q * q)
  X.forEach((a, i) => X.forEach((b, j) => { for (let r = 0; r < n; r++) { A[i * q + j] += a[r] * b[r] * f[r]; M[i * q + j] += a[r] * b[r] } }))
  const inv = inverse(A, q)
  if (!inv) throw new ModelError('singular', '')
  return { V: spread(inv, M, q).map((v) => v * tau * (1 - tau)), kernel }
}

export const special = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<SpecialOptions>): Special {
    if (isRare(o.method)) return finishRare(data, o)
    const method = o.method as Exclude<Method, RareMethod>
    const index = (role: string) => o.variables.findIndex((v) => v.role === role)
    const at = index('outcome')
    const names = (role: string) => o.variables.filter((v) => v.role === role).map((v) => v.name)
    const need: Record<Exclude<Method, RareMethod>, string[]> = { panel: ['predictors', 'group', 'time'], instrument: ['predictors', 'controls', 'endogenous', 'instruments'], binary: ['predictors'], limit: ['predictors'], quantile: ['predictors'], selection: ['predictors', 'select'], cluster: ['predictors', 'group'] }
    const use = need[method]
    if (at < 0 || !o.variables.some((v) => v.role === 'predictors' || v.role === 'endogenous')) throw new ModelError('variables', '')
    const columns = o.variables.flatMap((v, i) => (use.includes(v.role) || (i === at && method !== 'selection') ? [i] : []))
    const rows = complete(data, columns)
    const n = rows.length
    const own = block(data, o, use.filter((k) => k === 'predictors' || k === 'controls'), rows)
    const whole: Block = { X: [ones(n), ...own.X], names: [{}, ...own.names] }
    const q = whole.X.length
    if (n <= q + 1) throw new ModelError('tooFewRows', '')
    if (independent(whole.X).length < q) throw new ModelError('singular', '')
    const y = Float64Array.from(rows, (r) => data[at][r] ?? NaN)
    const seen = [...new Set(y)].filter((v) => !Number.isNaN(v)).sort((a, b) => a - b)
    if (seen.length < 2) throw new ModelError('zeroVariance', o.variables[at].name)
    const base = { method, outcome: o.variables[at].name, n, excluded: data[0].length - n, predictors: use.includes('controls') ? [...names('predictors'), ...names('controls')] : names('predictors') }
    const straight = (X: Block, v = y): Line[] => { const f = leastSquares(X.X, v); if (!f) throw new ModelError('singular', ''); return lines(X.names, f.b, f.V, v.length - X.X.length) }
    const members = () => { const g = index('group'); const all = new Map<number, number>(); const own = Int32Array.from(rows, (r) => { const v = data[g][r]!; if (!all.has(v)) all.set(v, all.size); return all.get(v)! }); return { g: own, G: all.size } }

    if (method === 'panel') {
      const { g, G } = members()
      const when = index('time')
      const years: Block = { X: [], names: [] }
      if (when >= 0) {
        const x = Float64Array.from(rows, (r) => data[when][r]!)
        const moments = [...new Set(x)].sort((a, b) => a - b)
        const pairs = new Set(rows.map((_, i) => `${g[i]}|${x[i]}`))
        if (pairs.size < n) throw new ModelError('repeatedMoment', o.variables[when].name)
        for (const m of moments.slice(1)) { years.X.push(x.map((v) => (v === m ? 1 : 0))); years.names.push({}) }
      }
      const p = panel(y, own, years, g, G, o.errors)
      const asked = !!o.effects && o.effects !== 'auto'
      const chosen = asked ? (o.effects as 'fixed' | 'random') : p.hausman && p.hausman.p >= 0.05 ? 'random' : 'fixed'
      return { ...base, terms: p[chosen], r2: p.within, panel: { group: names('group')[0], ...(when >= 0 ? { time: names('time')[0] } : {}), groups: G, chosen, ...(asked ? { asked } : {}), errors: o.errors, ...p } }
    }
    if (method === 'instrument') {
      const E = block(data, o, ['endogenous'], rows)
      const Z = block(data, o, ['instruments'], rows)
      const m = E.X.length
      const inside = [...whole.X, ...Z.X]
      if (Z.X.length < m) throw new ModelError('instruments', '')
      if (independent(inside).length < inside.length || independent([...whole.X, ...E.X]).length < q + m) throw new ModelError('singular', '')
      const first = E.X.map((x) => plain(inside, x))
      const X: Block = { X: [whole.X[0], ...E.X, ...own.X], names: [{}, ...E.names, ...own.names] }
      const hat = [whole.X[0], ...first.map((f, i) => E.X[i].map((v, r) => v - f.e[r])), ...own.X]
      const second = plain(hat, y)
      const e = y.map((v, r) => v - X.X.reduce((s, x, i) => s + x[r] * second.b[i], 0))
      const k = X.X.length
      const V = second.XX.map((v) => (v * dot(e, e)) / (n - k))
      const added = Z.X.length
      const left = n - inside.length
      const short = E.X.map((x) => plain(whole.X, x).rss)
      const test = (stat: number, df1: number, df2: number): Test => ({ stat, df1, df2, p: fUpperTail(stat, df1, df2) })
      const ols = plain(X.X, y)
      const more = plain([...X.X, ...first.map((f) => f.e)], y)
      const over = added - m
      const sargan = over ? n * (1 - plain(inside, e).rss / dot(e, e)) : 0
      return {
        ...base, terms: lines(X.names, second.b, V, n - k), test: wald(second.b, V, X.X.map((_, i) => i).slice(1), n - k) ?? undefined,
        instrument: {
          endogenous: names('endogenous'), instruments: names('instruments'), first: first.map((f, i) => ({ variable: E.names[i].variable!, ...test((short[i] - f.rss) / added / (f.rss / left), added, left) })),
          wu: test((ols.rss - more.rss) / m / (more.rss / (n - k - m)), m, n - k - m), ...(over ? { sargan: { stat: sargan, df1: over, p: chiSquareUpper(sargan, over) } } : {}), ols: straight(X),
        },
      }
    }
    const two = seen.length === 2
    const yes = two ? y.map((v) => +(v === seen[1])) : y
    const levels = two ? { levels: seen.map((v) => shownAs(o.variables[at], v)) } : {}
    const coin = (v: Float64Array) => { const k = v.reduce((s, x) => s + x, 0); return k * Math.log(k / v.length) + (v.length - k) * Math.log(1 - k / v.length) }
    if (method === 'binary') {
      if (!two) throw new ModelError('twoAnswers', o.variables[at].name)
      const f = yesNo(whole.X, yes, o.link)
      const stat = 2 * (f.value - coin(yes))
      return { ...base, ...levels, terms: lines(whole.names, f.b, f.V, Infinity), logLik: f.value, r2: 1 - f.value / coin(yes), test: { stat, df1: q - 1, p: chiSquareUpper(stat, q - 1) }, margins: averageEffects(whole.X, whole.names, f.b, f.V, o.link) }
    }
    if (o.variables[at].levels && !(method === 'cluster' && two)) throw new ModelError('number', o.variables[at].name)
    if (method === 'cluster') {
      const { g, G } = members()
      if (G < 2) throw new ModelError('fewGroups', '')
      const f = two ? fit('logistic', whole.X, yes, 2) : leastSquares(whole.X, y)
      if (!f) throw new ModelError(two ? 'separation' : 'singular', '')
      const e = two ? (() => { const eta = line(whole.X, f.b); return yes.map((v, r) => v - 1 / (1 + Math.exp(-eta[r]))) })() : (f as NonNullable<ReturnType<typeof leastSquares>>).e
      const XX = two ? f.V : (f as NonNullable<ReturnType<typeof leastSquares>>).XX
      const V = grouped(whole.X, e, XX, g, G).map((v) => v * (G / (G - 1)) * (two ? 1 : (n - 1) / (n - q)))
      const m = mean(y)
      return {
        ...base, ...levels, terms: lines(whole.names, f.b, V, two ? Infinity : G - 1), ...(two ? { logLik: f.logLik, r2: 1 - f.logLik / coin(yes) } : { r2: 1 - f.rss! / y.reduce((s, v) => s + (v - m) ** 2, 0) }),
        // Com poucos grupos, não dá para testar mais coeficientes do que eles permitem.
        ...(q - 1 < G ? { test: wald(f.b, V, whole.X.map((_, i) => i).slice(1), two ? undefined : G - 1) ?? undefined } : {}),
        cluster: { group: names('group')[0], groups: G, usual: lines(whole.names, f.b, f.V, two ? Infinity : n - q) },
      }
    }
    if (method === 'quantile') {
      const tau = Number(o.tau)
      const b = quantile(whole.X, y, tau)
      const { V, kernel } = quantileErrors(whole.X, y, tau, b)
      const loss = (e: Float64Array) => e.reduce((s, v) => s + v * (v < 0 ? tau - 1 : tau), 0)
      const fitted = line(whole.X, b)
      const point = quantile([ones(n)], y, tau)[0]
      return {
        ...base, terms: lines(whole.names, b, V, n - q), r2: 1 - loss(y.map((v, r) => v - fitted[r])) / loss(y.map((v) => v - point)),
        quantile: { tau, kernel, all: [0.1, 0.25, 0.5, 0.75, 0.9].map((t) => ({ tau: t, b: Array.from(t === tau ? b : quantile(whole.X, y, t)) })) },
      }
    }
    if (method === 'limit') {
      const [low, high] = [o.side !== 'high' ? seen[0] : undefined, o.side !== 'low' ? seen.at(-1)! : undefined]
      const where = y.map((v) => (v === low ? -1 : v === high ? 1 : 0))
      const middle = [...where.keys()].filter((r) => !where[r])
      if (middle.length <= q + 1) throw new ModelError('tooFewRows', '')
      const { Z, A } = even(whole.X)
      const [m, s] = [mean(y), Math.sqrt(mean(y.map((v) => (v - mean(y)) ** 2)))]
      const u = y.map((v) => (v - m) / s)
      const start = leastSquares(Z, u)
      if (!start) throw new ModelError('singular', '')
      const r = climb(Float64Array.from([...start.b, Math.log(Math.sqrt(start.rss / n))]), (b) => {
        const sd = Math.exp(b[q])
        const eta = line(Z, b.subarray(0, q))
        const g = new Float64Array(q + 1)
        let value = 0
        const push = eta.map((v, i) => {
          const z = (u[i] - v) / sd
          if (!where[i]) { value += -z * z / 2 - Math.log(PHI) - b[q]; g[q] += z * z - 1; return z / sd }
          const k = where[i] < 0 ? z : -z
          const rate = mills(k)
          value += logCdf(k)
          g[q] -= rate * k
          return (where[i] < 0 ? -rate : rate) / sd
        })
        Z.forEach((z, i) => { g[i] = dot(z, push) })
        return { value, g }
      })
      const T = new Float64Array((q + 1) ** 2)
      for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) T[i * (q + 1) + j] = s * A[i * q + j]
      T[(q + 1) ** 2 - 1] = 1
      const b = applied(T, r.b)
      b[0] += m
      const V = spread(T, r.V, q + 1)
      return {
        ...base, terms: lines(whole.names, b, V, Infinity), logLik: r.value - middle.length * Math.log(s), test: wald(b, V, whole.X.map((_, i) => i).slice(1)) ?? undefined,
        limit: { ...(low === undefined ? {} : { low }), ...(high === undefined ? {} : { high }), below: where.filter((v) => v < 0).length, above: where.filter((v) => v > 0).length, sigma: s * Math.exp(r.b[q]), ols: straight(whole) },
      }
    }
    // Seleção: o resultado só existe para uma parte, e quem entra nela não é por acaso.
    const S = block(data, o, ['select'], rows)
    const known = new Set(own.names.map((x) => `${x.variable}|${x.level ?? ''}`))
    const fresh = S.names.flatMap((x, i) => (known.has(`${x.variable}|${x.level ?? ''}`) ? [] : [i]))
    const Zs: Block = { X: [...whole.X, ...fresh.map((i) => S.X[i])], names: [...whole.names, ...fresh.map((i) => S.names[i])] }
    const p = Zs.X.length
    if (independent(Zs.X).length < p) throw new ModelError('singular', '')
    const here = Float64Array.from(y, (v) => (Number.isNaN(v) ? 0 : 1))
    const in_ = [...here.keys()].filter((r) => here[r])
    if (in_.length === n) throw new ModelError('allSeen', o.variables[at].name)
    if (in_.length <= q + 2 || n - in_.length < 5) throw new ModelError('tooFewRows', '')
    const only = (X: Float64Array[]) => X.map((x) => Float64Array.from(in_, (r) => x[r]))
    const part: Block = { X: only(whole.X), names: whole.names }
    if (independent(part.X).length < q) throw new ModelError('singular', '')
    const yy = Float64Array.from(in_, (r) => y[r])
    const ols = leastSquares(part.X, yy)!
    const door = yesNo(Zs.X, here, 'probit')
    const [m, s] = [mean(yy), Math.sqrt(mean(yy.map((v) => (v - mean(yy)) ** 2)))]
    const a = even(Zs.X)
    const c = even(part.X)
    const u = yy.map((v) => (v - m) / s)
    const gate = yesNo(a.Z, here, 'probit').b
    const ease = line(a.Z, gate)
    const ratio = Float64Array.from(in_, (r) => mills(ease[r]))
    const step = plain([...c.Z, ratio], u)
    const sharp = Math.sqrt(step.rss / in_.length + step.b[q] ** 2 * mean(ratio.map((v, i) => v * (v + ease[in_[i]]))))
    const size = p + q + 2
    const f = (b: Float64Array): Slope => {
      const g = new Float64Array(size)
      const sd = Math.exp(b[p + q])
      const rho = Math.tanh(b[p + q + 1])
      const root = Math.sqrt(1 - rho * rho)
      const enter = line(a.Z, b.subarray(0, p))
      const mu = line(c.Z, b.subarray(p, p + q))
      let value = 0
      const gz = new Float64Array(n)
      for (let r = 0; r < n; r++) if (!here[r]) { value += logCdf(-enter[r]); gz[r] = -mills(-enter[r]) }
      const gx = mu.map((v, i) => {
        const e = (u[i] - v) / sd
        const k = (enter[in_[i]] + rho * e) / root
        const rate = mills(k)
        value += logCdf(k) - e * e / 2 - Math.log(PHI) - b[p + q]
        gz[in_[i]] = rate / root
        g[p + q] += e * e - 1 - (rate * rho * e) / root
        // d k / d atanh(ρ) = (1 − ρ²) · d k / d ρ
        g[p + q + 1] += rate * (e + rho * enter[in_[i]]) / root
        return e / sd - (rate * rho) / (root * sd)
      })
      a.Z.forEach((z, i) => { g[i] = dot(z, gz) })
      c.Z.forEach((z, i) => { g[p + i] = dot(z, gx) })
      return { value, g }
    }
    const guess = Math.max(-0.9, Math.min(0.9, step.b[q] / sharp))
    const r = climb(Float64Array.from([...gate, ...step.b.subarray(0, q), Math.log(sharp), Math.atanh(guess)]), f)
    const T = new Float64Array(size * size)
    for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) T[i * size + j] = a.A[i * p + j]
    for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) T[(p + i) * size + p + j] = s * c.A[i * q + j]
    for (const i of [p + q, p + q + 1]) T[i * (size + 1)] = 1
    const b = applied(T, r.b)
    b[p] += m
    const V = spread(T, r.V, size)
    const turn = lines([{}], b, V, Infinity, p + q + 1)[0]
    const logLik = r.value - in_.length * Math.log(s)
    const stat = Math.max(0, 2 * (logLik - door.value - ols.logLik))
    return {
      ...base, terms: lines(whole.names, b, V, Infinity, p), logLik, test: wald(b, V, own.X.map((_, i) => p + 1 + i)) ?? undefined,
      selection: {
        seen: in_.length, equation: lines(Zs.names, b, V, Infinity), rho: { b: Math.tanh(turn.b), low: Math.tanh(turn.low), high: Math.tanh(turn.high) }, sigma: s * Math.exp(r.b[p + q]),
        test: { stat, df1: 1, p: chiSquareUpper(stat, 1) }, extra: [...new Set(fresh.map((i) => S.names[i].variable!))], ols: lines(whole.names, ols.b, ols.V, in_.length - q),
      },
    }
  },
} satisfies DataCompute<SpecialOptions, Special>
