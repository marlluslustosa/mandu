import { chiSquareUpper, normalCdf } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import type { EngineData } from '../contract/engine.ts'
import { dot, fit, leastSquares } from './fit.ts'
import { block, independent, line, lines, ones, wald, type Block, type Line, type Test } from './likelihood.ts'
import { conditional, crowding, cutoff, dynamic, expectedZeros, mixed, nothing, positive, share, zeros, type Jump } from './rare.ts'
import { averageEffects, type Special, type SpecialOptions } from './special.ts'
import { complete, shownAs, type Asked } from './types.ts'

export const rareMethods = ['mixed', 'matched', 'zeros', 'share', 'positive', 'dynamic', 'cutoff'] as const
export type RareMethod = (typeof rareMethods)[number]
export const isRare = (m: string): m is RareMethod => (rareMethods as readonly string[]).includes(m)

export type Rare =
  | { kind: 'mixed'; family: 'logit' | 'poisson'; group: string; groups: number; sigma: number; /** Parte da variação que vem do grupo, na escala do logit. */ icc?: number; plain: Line[]; test: Test }
  | { kind: 'matched'; group: string; sets: number; /** Conjuntos em que todos deram a mesma resposta: não há o que comparar. */ idle: number; rows: number; fixed: string[] }
  | { kind: 'zeros'; family: 'poisson' | 'negbin'; asked: boolean; always: Line[]; causes: string[]; theta?: number; seen: number; models: { id: 'poisson' | 'negbin' | 'zip' | 'zinb'; aic: number; zeros: number }[] }
  | { kind: 'share'; /** A coluna veio de 0 a 100. */ percent: boolean; none: number; all: number }
  | { kind: 'positive'; dispersion: number; ols: Line[] }
  | { kind: 'dynamic'; group: string; time: string; units: number; rows: number; instruments: number; lags: number; hansen: Test | null; ar1: Test | null; ar2: Test | null; first: Line[]; /** Efeito depois que tudo se acomoda. */ long: Line[] }
  | { kind: 'cutoff'; running: string; cut: number; h: number; bias: number; inside: [number, number]; jump: Jump; treated?: string; first?: Jump; crowd: { log: number; se: number; p: number } | null; steady: { name: string; jump: Jump }[]; wider: { times: number; jump: Jump }[]; bins: [number, number][]; lines: [number, number][][]; range: [number, number] }

const need: Record<RareMethod, string[]> = { mixed: ['predictors', 'group'], matched: ['predictors', 'group'], zeros: ['predictors', 'always'], share: ['predictors'], positive: ['predictors'], dynamic: ['predictors', 'group', 'moment'], cutoff: ['running', 'treated'] }
const z = (b: number | null): Test | null => (b === null ? null : { stat: b, df1: 1, p: 2 * (1 - normalCdf(Math.abs(b))) })
const ratioTest = (stat: number, df: number): Test => ({ stat: Math.max(0, stat), df1: df, p: chiSquareUpper(Math.max(0, stat), df) })

export function finishRare(data: EngineData, o: Asked<SpecialOptions>): Special {
  const method = o.method as RareMethod
  const index = (role: string) => o.variables.findIndex((v) => v.role === role)
  const names = (role: string) => o.variables.filter((v) => v.role === role).map((v) => v.name)
  const at = index('outcome')
  if (at < 0 || index(method === 'cutoff' ? 'running' : 'predictors') < 0) throw new ModelError('variables', '')
  const out = o.variables[at]
  const rows = complete(data, o.variables.flatMap((v, i) => (i === at || need[method].includes(v.role) ? [i] : [])))
  const n = rows.length
  const y = Float64Array.from(rows, (r) => data[at][r]!)
  const seen = [...new Set(y)].sort((a, b) => a - b)
  if (n < 10) throw new ModelError('tooFewRows', '')
  if (seen.length < 2) throw new ModelError('zeroVariance', out.name)
  const two = seen.length === 2
  const base = { method, outcome: out.name, n, excluded: data[0].length - n, predictors: names('predictors') }
  const levels = { levels: seen.map((v) => shownAs(out, v)) }
  const number = () => { if (out.levels) throw new ModelError('number', out.name) }

  if (method === 'cutoff') {
    number()
    const x = Float64Array.from(rows, (r) => data[index('running')][r]!)
    const cut = Number(o.cut ?? 0)
    const got = index('treated')
    const t = got < 0 ? undefined : (() => { const v = Float64Array.from(rows, (r) => data[got][r]!); const k = [...new Set(v)].sort((a, b) => a - b); if (k.length !== 2) throw new ModelError('twoAnswers', o.variables[got].name); return v.map((a) => +(a === k[1])) })()
    const m = cutoff(x, y, cut, t)
    const steady = o.variables.flatMap((v, i) => {
      if (v.role !== 'steady') return []
      const own = rows.flatMap((r, k) => (data[i][r] === null ? [] : [k]))
      try { return [{ name: v.name, jump: cutoff(Float64Array.from(own, (k) => x[k]), Float64Array.from(own, (k) => data[i][rows[k]]!), cut).jump }] } catch { return [] }
    })
    const wider = [0.5, 0.75, 1.5, 2].flatMap((times) => { try { return [{ times, jump: cutoff(x, y, cut, t, { h: m.h * times, b: m.bias * times }).jump }] } catch { return [] } })
    const { jump } = m
    return {
      ...base, predictors: names('running'), terms: [{ variable: names('running')[0], b: jump.effect, se: jump.se, stat: jump.b / jump.se, p: jump.p, low: jump.low, high: jump.high }],
      rare: { kind: 'cutoff', running: names('running')[0], cut, h: m.h, bias: m.bias, inside: m.inside, jump, ...(m.first ? { treated: names('treated')[0], first: m.first } : {}), crowd: crowding(x, cut), steady, wider, bins: m.bins, lines: m.lines, range: [x.reduce((a, v) => Math.min(a, v)), x.reduce((a, v) => Math.max(a, v))] },
    }
  }

  const own = block(data, o, ['predictors'], rows)
  const whole: Block = { X: [ones(n), ...own.X], names: [{}, ...own.names] }
  const q = whole.X.length
  const slopes = whole.X.map((_, i) => i).slice(1)
  if (n <= q + 1) throw new ModelError('tooFewRows', '')
  if (independent(whole.X).length < q) throw new ModelError('singular', '')
  const sets = () => { const g = index('group'); const all = new Map<number, number[]>(); rows.forEach((r, i) => { const v = data[g][r]!; if (!all.has(v)) all.set(v, []); all.get(v)!.push(i) }); return [...all.values()] }
  const counts = () => { if (y.some((v) => v < 0 || !Number.isInteger(v))) throw new ModelError('counts', out.name) }

  if (method === 'matched') {
    if (!two) throw new ModelError('twoAnswers', out.name)
    const yes = y.map((v) => +(v === seen[1]))
    const all = sets()
    const used = all.filter((g) => g.some((r) => yes[r]) && g.some((r) => !yes[r]))
    if (used.length < 3) throw new ModelError('noChoice', names('group')[0])
    const moves = own.X.flatMap((x, i) => (used.some((g) => g.some((r) => x[r] !== x[g[0]])) ? [i] : []))
    const inner = own.X.map((x) => { const v = new Float64Array(n); for (const g of used) { const m = g.reduce((s, r) => s + x[r], 0) / g.length; for (const r of g) v[r] = x[r] - m } return v })
    const kept = moves.filter((i) => independent(moves.filter((k) => k <= i).map((k) => inner[k])).length === independent(moves.filter((k) => k < i).map((k) => inner[k])).length + 1)
    if (!kept.length) throw new ModelError('within', '')
    const f = conditional(kept.map((i) => own.X[i]), yes, used)
    const none = nothing(yes, used)
    return {
      ...base, ...levels, terms: lines(kept.map((i) => own.names[i]), f.b, f.V, Infinity), logLik: f.value, r2: 1 - f.value / none, test: ratioTest(2 * (f.value - none), kept.length),
      rare: { kind: 'matched', group: names('group')[0], sets: used.length, idle: all.length - used.length, rows: used.reduce((s, g) => s + g.length, 0), fixed: [...new Set(own.names.flatMap((x, i) => (kept.includes(i) ? [] : [x.variable!])))].filter((v) => !kept.some((i) => own.names[i].variable === v)) },
    }
  }
  if (method === 'mixed') {
    const all = sets()
    if (all.length < 5) throw new ModelError('fewGroups', '')
    const family = two ? 'logit' : 'poisson'
    if (!two) { number(); counts() }
    const v = two ? y.map((a) => +(a === seen[1])) : y
    const plain = fit(two ? 'logistic' : 'poisson', whole.X, v, 2)
    if (!plain) throw new ModelError('separation', '')
    const f = mixed(whole.X, v, all, family, plain.b)
    const sigma = Math.exp(f.b[q])
    const chance = ratioTest(2 * (f.value - plain.logLik), 1)
    return {
      // O desvio entre grupos não pode ser negativo: o valor-p é a metade do usual.
      ...base, ...(two ? levels : {}), terms: lines(whole.names, f.b, f.V, Infinity), logLik: f.value, test: wald(f.b, f.V, slopes) ?? undefined,
      rare: { kind: 'mixed', family, group: names('group')[0], groups: all.length, sigma, ...(two ? { icc: sigma ** 2 / (sigma ** 2 + Math.PI ** 2 / 3) } : {}), plain: lines(whole.names, plain.b, plain.V, Infinity), test: { ...chance, p: chance.p / 2 } },
    }
  }
  number()
  if (method === 'zeros') {
    counts()
    const none = y.filter((v) => !v).length
    if (!none) throw new ModelError('noZeros', out.name)
    const gate = index('always') >= 0 ? block(data, o, ['always'], rows) : own
    const Z: Block = { X: [ones(n), ...gate.X], names: [{}, ...gate.names] }
    if (independent(Z.X).length < Z.X.length) throw new ModelError('singular', '')
    type Model = { id: 'poisson' | 'negbin' | 'zip' | 'zinb'; aic: number; zeros: number }
    const tries = (['poisson', 'negbin'] as const).flatMap((family): { family: 'poisson' | 'negbin'; plain: Model; f: ReturnType<typeof zeros> | null; theta?: number; full: Model | null }[] => {
      const plain = fit(family, whole.X, y)
      if (!plain) return []
      const size = (k: number) => k + (family === 'negbin' ? 1 : 0)
      const theta = plain.theta
      const alone = { id: family, aic: -2 * plain.logLik + 2 * size(q), zeros: expectedZeros(line(whole.X, plain.b), family === 'negbin' ? theta : undefined) }
      try {
        const f = zeros(whole.X, Z.X, y, family, plain.b)
        const th = family === 'negbin' ? Math.exp(f.b.at(-1)!) : undefined
        return [{ family, plain: alone, f, theta: th, full: { id: family === 'poisson' ? ('zip' as const) : ('zinb' as const), aic: -2 * f.value + 2 * size(q + Z.X.length), zeros: expectedZeros(line(whole.X, f.b.subarray(0, q)), th, line(Z.X, f.b.subarray(q, q + Z.X.length))) } }]
      } catch { return [{ family, plain: alone, f: null, theta: undefined, full: null }] }
    })
    const wanted = o.counts === 'poisson' || o.counts === 'negbin' ? o.counts : null
    const able = tries.filter((x) => x.f && (!wanted || x.family === wanted)).sort((a, b) => a.full!.aic - b.full!.aic)
    if (!able.length) throw new ModelError('zerosUnsettled', '')
    const best = able[0]
    const f = best.f!
    const V = f.V
    return {
      ...base, terms: lines(whole.names, f.b, V, Infinity), logLik: f.value, test: wald(f.b, V, slopes) ?? undefined,
      rare: {
        kind: 'zeros', family: best.family, asked: !!wanted, always: lines(Z.names, f.b, V, Infinity, q), causes: index('always') >= 0 ? names('always') : [], ...(best.theta ? { theta: best.theta } : {}), seen: none,
        models: tries.flatMap((x) => [x.plain, ...(x.full ? [x.full] : [])]),
      },
    }
  }
  if (method === 'share') {
    const top = seen.at(-1)!
    if (seen[0] < 0 || top > 100) throw new ModelError('share', out.name)
    const percent = top > 1
    const v = percent ? y.map((a) => a / 100) : y
    const f = share(whole.X, v)
    return {
      ...base, terms: lines(whole.names, f.b, f.V, Infinity), test: wald(f.b, f.V, slopes) ?? undefined, margins: averageEffects(whole.X, whole.names, f.b, f.V, 'logit'),
      rare: { kind: 'share', percent, none: v.filter((a) => a === 0).length, all: v.filter((a) => a === 1).length },
    }
  }
  if (method === 'positive') {
    if (seen[0] <= 0) throw new ModelError('positive', out.name)
    const f = positive(whole.X, y)
    const ols = leastSquares(whole.X, y)!
    return { ...base, terms: lines(whole.names, f.b, f.V, n - q), r2: f.explained, test: wald(f.b, f.V, slopes, n - q) ?? undefined, rare: { kind: 'positive', dispersion: f.dispersion, ols: lines(whole.names, ols.b, ols.V, n - q) } }
  }
  const time = Array.from(rows, (r) => data[index('moment')][r]!)
  const g = Int32Array.from(rows, (r) => data[index('group')][r]!)
  if (new Set(rows.map((_, i) => `${g[i]}|${time[i]}`)).size < n) throw new ModelError('repeatedMoment', names('moment')[0])
  const moves = own.X.flatMap((x, i) => { const first = new Map<number, number>(); let still = true; x.forEach((v, r) => { if (!first.has(g[r])) first.set(g[r], v); else if (first.get(g[r]) !== v) still = false }); return still ? [] : [i] })
  const f = dynamic(y, moves.map((i) => own.X[i]), g, time)
  // O resultado anterior entra com um nome próprio, e a tela o traduz.
  const all = [{ variable: PAST }, ...moves.map((i) => own.names[i])]
  const k = all.length
  const rho = f.b[0]
  const long = all.slice(1).map((x, j): Line => {
    const i = j + 1
    const b = f.b[i] / (1 - rho)
    const d = new Float64Array(k); d[i] = 1 / (1 - rho); d[0] = f.b[i] / (1 - rho) ** 2
    const se = Math.sqrt(dot(d, Float64Array.from({ length: k }, (_, a) => dot(f.V.subarray(a * k, a * k + k), d))))
    return { ...x, b, se, stat: b / se, p: 2 * (1 - normalCdf(Math.abs(b / se))), low: b - 1.959963984540054 * se, high: b + 1.959963984540054 * se }
  })
  return {
    ...base, terms: lines(all, f.b, f.V, Infinity), test: wald(f.b, f.V, all.map((_, i) => i)) ?? undefined,
    rare: { kind: 'dynamic', group: names('group')[0], time: names('moment')[0], units: f.units, rows: f.rows, instruments: f.instruments, lags: f.lags, hansen: f.extra > 0 ? ratioTest(f.hansen, f.extra) : null, ar1: z(f.ar1), ar2: z(f.ar2), first: lines(all, f.first.b, f.first.V, Infinity), long: Math.abs(rho) < 0.98 ? long : [] },
  }
}
/** Marca do resultado no momento anterior, entre as variáveis do painel dinâmico. */
export const PAST = '\u0001past'
