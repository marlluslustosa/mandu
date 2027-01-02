import { ModelError } from '../core/model.ts'
import { partsOf, sheetOf } from './rules.ts'
import type { Asked, DataCompute, DataOptions } from './types.ts'

/** Uma regressão penalizada pronta: coeficientes na unidade original. */
export interface Path { lambda: number[]; /** Uma linha por λ; a primeira posição é a constante. */ b: Float64Array[] }
const soft = (v: number, g: number) => (v > g ? v - g : v < -g ? v + g : 0)
const mean = (x: ArrayLike<number>) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i]; return s / x.length }
const expit = (v: number) => 1 / (1 + Math.exp(-v))

/**
 * Descida por coordenadas (Friedman, Hastie e Tibshirani, 2010), com as colunas padronizadas.
 * `alpha` 1 é o lasso; entre 0 e 1, a rede elástica. Sem `lambda`, monta o caminho.
 */
export function penalized(X: Float64Array[], y: Float64Array, binary: boolean, alpha: number, lambda?: number[], steps = 100): Path {
  const [n, p] = [y.length, X.length]
  const at = X.map(mean)
  const by = X.map((x, j) => Math.sqrt(mean(x.map((v) => (v - at[j]) ** 2))))
  const Zs = X.map((x, j) => (by[j] > 0 ? x.map((v) => (v - at[j]) / by[j]) : new Float64Array(n)))
  const my = mean(y)
  const sy = binary ? 1 : Math.sqrt(mean(y.map((v) => (v - my) ** 2)))
  if (!(sy > 0) || (binary && (my <= 0 || my >= 1))) throw new ModelError('zeroVariance', '')
  const t = y.map((v) => (v - my) / sy)
  const corr = Zs.map((z) => { let s = 0; for (let r = 0; r < n; r++) s += z[r] * t[r]; return Math.abs(s) / n })
  const top = Math.max(...corr) / alpha
  const ratio = n < p ? 0.01 : 1e-4
  const ls = lambda?.map((l) => l / sy) ?? Array.from({ length: steps }, (_, i) => top * ratio ** (i / (steps - 1)))
  const b = new Float64Array(p)
  let b0 = binary ? Math.log(my / (1 - my)) : 0
  const eta = new Float64Array(n).fill(b0)
  const e = Float64Array.from(t)
  const out: Float64Array[] = []
  const w = new Float64Array(n).fill(1)
  /** Percorre as coordenadas até nenhuma mudar; `e` é o resíduo de trabalho. */
  const descend = (l: number) => {
    const v = binary ? Zs.map((z) => { let s = 0; for (let r = 0; r < n; r++) s += w[r] * z[r] * z[r]; return s / n }) : null
    const all = Array.from({ length: p }, (_, j) => j)
    for (let turn = 0, active = all; turn < 10000; turn++) {
      let moved = 0
      for (const j of active) {
        if (!(by[j] > 0)) continue
        const z = Zs[j]
        let g = 0
        if (binary) for (let r = 0; r < n; r++) g += w[r] * z[r] * e[r]; else for (let r = 0; r < n; r++) g += z[r] * e[r]
        const vj = v ? v[j] : 1
        const next = soft(g / n + vj * b[j], l * alpha) / (vj + l * (1 - alpha))
        const d = next - b[j]
        if (!d) continue
        for (let r = 0; r < n; r++) e[r] -= d * z[r]
        b[j] = next
        moved = Math.max(moved, vj * d * d)
      }
      if (binary) {
        let [s, sw] = [0, 0]
        for (let r = 0; r < n; r++) { s += w[r] * e[r]; sw += w[r] }
        const d = s / sw
        b0 += d
        for (let r = 0; r < n; r++) e[r] -= d
        moved = Math.max(moved, (sw / n) * d * d)
      }
      if (moved < 1e-14) { if (active === all) return; active = all } else active = active === all ? all.filter((j) => b[j]) : active
    }
  }
  for (const l of ls) {
    if (!binary) descend(l)
    else for (let turn = 0; turn < 100; turn++) {
      const before = Float64Array.from(b)
      const was = b0
      for (let r = 0; r < n; r++) {
        let s = b0
        for (let j = 0; j < p; j++) if (b[j]) s += b[j] * Zs[j][r]
        eta[r] = s
        const m = Math.min(1 - 1e-9, Math.max(1e-9, expit(s)))
        w[r] = m * (1 - m)
        e[r] = (y[r] - m) / w[r]
      }
      descend(l)
      if (Math.max(Math.abs(b0 - was), ...b.map((v, j) => Math.abs(v - before[j]))) < 1e-8) break
    }
    const own = new Float64Array(p + 1)
    own[0] = binary ? b0 : my
    for (let j = 0; j < p; j++) if (by[j] > 0) { own[j + 1] = (b[j] * sy) / by[j]; own[0] -= own[j + 1] * at[j] }
    out.push(own)
  }
  return { lambda: ls.map((l) => l * sy), b: out }
}
export interface Chosen {
  path: Path
  /** Erro em casos novos de cada λ: erro quadrático médio, ou desvio quando o resultado é de sim ou não. */
  error: number[]; spread: number[]
  best: number
  /** O mais enxuto que erra quase tão pouco quanto o melhor: até um erro-padrão. */
  lean: number
}
const say = (b: Float64Array, X: Float64Array[], r: number) => { let s = b[0]; for (let j = 0; j < X.length; j++) if (b[j + 1]) s += b[j + 1] * X[j][r]; return s }
export function crossValidated(X: Float64Array[], y: Float64Array, binary: boolean, alpha: number, part: ArrayLike<number>, folds: number): Chosen {
  const path = penalized(X, y, binary, alpha)
  const n = y.length
  const raw = Array.from({ length: folds }, () => new Float64Array(path.lambda.length))
  const size = new Float64Array(folds)
  for (let f = 0; f < folds; f++) {
    const inside = Array.from({ length: n }, (_, i) => i).filter((i) => part[i] !== f)
    const own = penalized(X.map((x) => Float64Array.from(inside, (i) => x[i])), Float64Array.from(inside, (i) => y[i]), binary, alpha, path.lambda)
    for (let r = 0; r < n; r++) {
      if (part[r] !== f) continue
      size[f]++
      own.b.forEach((b, k) => {
        const v = say(b, X, r)
        if (!binary) { raw[f][k] += (y[r] - v) ** 2; return }
        const m = Math.min(1 - 1e-5, Math.max(1e-5, expit(v)))
        raw[f][k] -= 2 * Math.log(y[r] ? m : 1 - m)
      })
    }
    for (let k = 0; k < raw[f].length; k++) raw[f][k] /= size[f]
  }
  const error = path.lambda.map((_, k) => raw.reduce((s, v, f) => s + (size[f] / n) * v[k], 0))
  const spread = error.map((m, k) => Math.sqrt(raw.reduce((s, v, f) => s + (size[f] / n) * (v[k] - m) ** 2, 0) / (folds - 1)))
  const best = error.reduce((a, v, k) => (v < error[a] ? k : a), 0)
  return { path, error, spread, best, lean: error.findIndex((v) => v <= error[best] + spread[best]) }
}

// ------------------------------------------------------------------ a janela
/** `mix`: 1 escolhe uma entre as parecidas (lasso); 0,5 tende a manter as parecidas juntas (rede elástica). */
export interface LassoOptions extends DataOptions { mix: '1' | '0.5'; size: 'lean' | 'best'; folds: number; seed: number }
export interface Weighted { name: string; level?: string; reference?: string; /** Na unidade original. */ b: number; /** Por desvio-padrão da variável. */ std: number; other: number }
export interface Lasso {
  outcome: string; /** As duas respostas, quando o resultado é sim ou não. */ levels?: string[]
  n: number; excluded: number; mix: '1' | '0.5'; size: 'lean' | 'best'; folds: number; seed: number
  terms: Weighted[]; constant: number
  steps: { lambda: number; kept: number; error: number; spread: number }[]
  chosen: number; best: number; lean: number
  /** Parte explicada em casos novos: da variação, ou do desvio em sim ou não. */
  explained: number
  /** Como cada coeficiente cresce quando a penalização afrouxa. */
  paths: { name: string; points: [number, number][] }[]
}
export const lasso = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<LassoOptions>): Lasso {
    const s = sheetOf(data, o)
    const n = s.y.length
    if (s.k > 2) throw new ModelError('levels', s.outcome.name)
    if (n < 20) throw new ModelError('tooFewRows', '')
    const cols = s.x.flatMap((x, j): { name: string; level?: string; reference?: string; x: Float64Array }[] => {
      const labels = s.levels[j]
      if (!labels) return [{ name: s.names[j], x: Float64Array.from(x) }]
      const seen = [...new Set(x)].sort((a, b) => a - b)
      return seen.slice(1).map((v) => ({ name: s.names[j], level: labels[v], reference: labels[seen[0]], x: Float64Array.from(x, (c) => (c === v ? 1 : 0)) }))
    }).filter((c) => c.x.some((v) => v !== c.x[0]))
    if (cols.length < 2) throw new ModelError('variables', '')
    const y = Float64Array.from(s.y)
    const folds = Math.min(o.folds, n)
    const r = crossValidated(cols.map((c) => c.x), y, s.k === 2, Number(o.mix), partsOf(n, folds, o.seed), folds)
    const at = o.size === 'best' ? r.best : r.lean
    const [b, other] = [r.path.b[at], r.path.b[at === r.best ? r.lean : r.best]]
    const sd = cols.map((c) => { const m = mean(c.x); return Math.sqrt(mean(c.x.map((v) => (v - m) ** 2))) })
    const my = mean(y)
    const none = s.k ? -2 * (my * Math.log(my) + (1 - my) * Math.log(1 - my)) : mean(y.map((v) => (v - my) ** 2))
    const name = (c: (typeof cols)[number]) => (c.level ? `${c.name}: ${c.level}` : c.name)
    const strong = cols.map((_, j) => j).sort((a, c) => Math.abs(r.path.b.at(-1)![c + 1] * sd[c]) - Math.abs(r.path.b.at(-1)![a + 1] * sd[a]))
    const shown = [...new Set([...strong.filter((j) => b[j + 1]), ...strong])].slice(0, 8)
    return {
      outcome: s.outcome.name, ...(s.yLevels ? { levels: s.yLevels } : {}), n, excluded: data[0].length - n, mix: o.mix, size: o.size, folds, seed: o.seed,
      constant: b[0], terms: cols.map(({ x: _x, ...c }, j) => ({ ...c, b: b[j + 1], std: b[j + 1] * sd[j], other: other[j + 1] })),
      steps: r.path.lambda.map((lambda, k) => ({ lambda, kept: r.path.b[k].reduce((a, v, j) => a + (j && v ? 1 : 0), 0), error: r.error[k], spread: r.spread[k] })),
      chosen: at, best: r.best, lean: r.lean, explained: 1 - r.error[at] / none,
      paths: shown.map((j) => ({ name: name(cols[j]), points: r.path.lambda.map((l, k): [number, number] => [-Math.log10(l), r.path.b[k][j + 1] * sd[j]]) })),
    }
  },
} satisfies DataCompute<LassoOptions, Lasso>
