import { ModelError } from '../core/model.ts'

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
