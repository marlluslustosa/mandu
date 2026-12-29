import type { EngineData } from '../contract/engine.ts'
import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import { partsOf, sheetOf } from './rules.ts'
import { type Asked, type DataCompute, type DataOptions } from './types.ts'

export interface NeuralOptions extends DataOptions {
  hidden: number
  /** Quanto se seguram os pesos: o `decay` do pacote nnet. */
  decay: string
  starts: number
  folds: number
  seed: number
}
export interface Score { /** Parte prevista certo. */ correct?: number; /** Entropia média: castiga quem erra com muita certeza. */ loss?: number; auc?: number; r2?: number; rmse?: number }
export interface Neural {
  outcome: string; levels?: string[]; names: string[]; n: number; excluded: number
  hidden: number; decay: number; starts: number; folds: number; seed: number; weights: number
  /** Nos casos que ficaram de fora do treino. */
  network: Score; regression: Score; chance?: number
  /** Nos próprios casos do treino, para mostrar quanto a rede decorou. */
  training: Score
  hits?: number[][]
  /** Quanto o acerto (ou o R²) cai ao embaralhar cada variável, nos casos de fora. */
  importance: number[]
}

/** Uma camada escondida logística. `size` 0 liga as entradas direto à saída: é a regressão. Pesos na ordem do nnet. */
export interface Net { p: number; size: number; out: number; kind: 'number' | 'two' | 'many' }
export const weightsOf = ({ p, size, out }: Net) => (size ? size * (p + 1) + out * (size + 1) : out * (p + 1))
const sigmoid = (v: number) => 1 / (1 + Math.exp(-v))

/** Saída de um caso; `H` guarda a camada do meio. */
function forward({ p, size, out, kind }: Net, w: ArrayLike<number>, X: Float64Array, i: number, H: Float64Array, O: Float64Array): void {
  let at = 0
  for (let h = 0; h < size; h++) { let s = w[at++]; for (let j = 0; j < p; j++) s += w[at++] * X[i * p + j]; H[h] = sigmoid(s) }
  for (let k = 0; k < out; k++) {
    let s = w[at++]
    if (size) for (let h = 0; h < size; h++) s += w[at++] * H[h]
    else for (let j = 0; j < p; j++) s += w[at++] * X[i * p + j]
    O[k] = s
  }
  if (kind === 'two') O[0] = sigmoid(O[0])
  if (kind === 'many') { const top = Math.max(...O); let sum = 0; for (let k = 0; k < out; k++) sum += O[k] = Math.exp(O[k] - top); for (let k = 0; k < out; k++) O[k] /= sum }
}
const logOf = (v: number) => Math.log(Math.max(v, 1e-300))
/** Custo e inclinação, como o nnet: soma dos quadrados ou entropia, mais `decay` vezes a soma dos quadrados dos pesos. */
export function cost(net: Net, w: Float64Array, X: Float64Array, y: ArrayLike<number>, rows: ArrayLike<number>, decay: number, g?: Float64Array): number {
  const { p, size, out, kind } = net
  const [H, O] = [new Float64Array(size), new Float64Array(out)]
  g?.fill(0)
  let sum = 0
  const base = size * (p + 1)
  for (let r = 0; r < rows.length; r++) {
    const i = rows[r]
    forward(net, w, X, i, H, O)
    sum += kind === 'number' ? (O[0] - y[i]) ** 2 : kind === 'two' ? -logOf(y[i] ? O[0] : 1 - O[0]) : -logOf(O[y[i]])
    if (!g) continue
    for (let k = 0; k < out; k++) {
      const d = kind === 'number' ? 2 * (O[0] - y[i]) : kind === 'two' ? O[0] - y[i] : O[k] - (y[i] === k ? 1 : 0)
      const from = base + k * ((size || p) + 1)
      g[from] += d
      if (!size) { for (let j = 0; j < p; j++) g[from + 1 + j] += d * X[i * p + j]; continue }
      for (let h = 0; h < size; h++) {
        g[from + 1 + h] += d * H[h]
        const e = d * w[from + 1 + h] * H[h] * (1 - H[h])
        const at = h * (p + 1)
        g[at] += e
        for (let j = 0; j < p; j++) g[at + 1 + j] += e * X[i * p + j]
      }
    }
  }
  for (let k = 0; k < w.length; k++) { sum += decay * w[k] * w[k]; if (g) g[k] += 2 * decay * w[k] }
  return sum
}
/** Métrica variável (BFGS) com o recuo de passo do R (Nash, 1990): da mesma partida, chega ao mesmo lugar que o nnet. */
export function train(net: Net, start: Float64Array, X: Float64Array, y: ArrayLike<number>, rows: ArrayLike<number>, decay: number, most = 200, tolerance = 1e-8): { w: Float64Array; value: number } {
  const n = start.length
  const b = Float64Array.from(start)
  const g = new Float64Array(n)
  let best = cost(net, b, X, y, rows, decay, g)
  const B = new Float64Array(n * n)
  const [t, X0, c] = [new Float64Array(n), new Float64Array(n), new Float64Array(n)]
  let [grads, last, iter, count] = [1, 1, 1, 0]
  for (;;) {
    if (last === grads) { B.fill(0); for (let i = 0; i < n; i++) B[i * n + i] = 1 }
    X0.set(b); c.set(g)
    let slope = 0
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s -= B[i * n + j] * g[j]; t[i] = s; slope += s * g[i] }
    if (slope < 0) {
      let [step, good, f] = [1, false, best]
      do {
        count = 0
        for (let i = 0; i < n; i++) { b[i] = X0[i] + step * t[i]; if (10 + X0[i] === 10 + b[i]) count++ }
        if (count < n) { f = cost(net, b, X, y, rows, decay); good = Number.isFinite(f) && f <= best + slope * step * 1e-4; if (!good) step *= 0.2 }
      } while (count !== n && !good)
      if (!(f > 1e-4 && Math.abs(f - best) > tolerance * (Math.abs(best) + tolerance))) { count = n; best = Math.min(best, f) }
      if (count < n) {
        best = cost(net, b, X, y, rows, decay, g)
        grads++; iter++
        let d1 = 0
        for (let i = 0; i < n; i++) { t[i] *= step; c[i] = g[i] - c[i]; d1 += t[i] * c[i] }
        if (d1 > 0) {
          let d2 = 0
          for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += B[i * n + j] * c[j]; X0[i] = s; d2 += s * c[i] }
          d2 = 1 + d2 / d1
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) B[i * n + j] += (d2 * t[i] * t[j] - t[i] * X0[j] - X0[i] * t[j]) / d1
        } else last = grads
      } else if (last < grads) { count = 0; last = grads }
    } else { count = last === grads ? n : 0; last = grads }
    if (iter >= most || (count === n && last === grads)) break
    if (grads - last > 2 * n) last = grads
  }
  return { w: b, value: best }
}

interface Sheet { net: Net; plain: Net; X: Float64Array; y: number[]; n: number; levels?: string[]; names: string[]; outcome: string; scale: number; mean: number; /** Colunas de X de cada variável. */ blocks: [number, number][] }
function prepare(data: EngineData, o: Asked<NeuralOptions>): Sheet {
  const s = sheetOf(data, o)
  const n = s.y.length
  const cols: number[][] = []
  const blocks = s.x.map((c, j): [number, number] => {
    const from = cols.length
    const levels = s.levels[j]
    if (levels) for (let l = 1; l < levels.length; l++) cols.push(c.map((v) => (v === l ? 1 : 0)))
    else cols.push(c)
    return [from, cols.length]
  })
  const p = cols.length
  const X = new Float64Array(n * p)
  const stats = (c: number[]) => { const m = c.reduce((a, b) => a + b, 0) / n; return [m, Math.sqrt(c.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)) || 1] }
  cols.forEach((c, j) => { const [m, sd] = stats(c); for (let i = 0; i < n; i++) X[i * p + j] = (c[i] - m) / sd })
  const [mean, scale] = s.k ? [0, 1] : stats(s.y)
  if (!s.k && !(s.y.some((v) => v !== s.y[0]))) throw new ModelError('zeroVariance', s.outcome.name)
  const kind = !s.k ? 'number' : s.k === 2 ? 'two' : 'many'
  const net: Net = { p, size: Math.max(1, Math.round(o.hidden)), out: kind === 'many' ? s.k : 1, kind }
  return { net, plain: { ...net, size: 0 }, X, y: s.k ? s.y : s.y.map((v) => (v - mean) / scale), n, ...(s.yLevels ? { levels: s.yLevels } : {}), names: s.names, outcome: s.outcome.name, scale, mean, blocks }
}
/** A regressão quase não segura os pesos: só o bastante para existir quando as categorias se separam por completo. */
const PLAIN_DECAY = 1e-4
/** Um embaralhamento só varia muito com a sorte. */
const SHUFFLES = 10
const foldsOf = (o: NeuralOptions, n: number) => Math.min(o.folds, n)

export const neural = {
  /** Cada parte deixada de fora e, no fim, todos os casos juntos: uma linha por partida. */
  total: (o: Asked<NeuralOptions>) => (o.folds + 1) * o.starts,
  chunk(_s, data, o, from, to) {
    const s = prepare(data, o)
    const folds = foldsOf(o, s.n)
    const part = partsOf(s.n, folds, o.seed)
    const size = weightsOf(s.net)
    const out = new Float64Array((to - from + 1) * (size + 1))
    const everyone = Array.from({ length: s.n }, (_, i) => i)
    for (let line = from; line <= to; line++) {
      const f = Math.floor((line - 1) / o.starts)
      const rng = new RRandom((o.seed + line * 7919) >>> 0)
      const start = Float64Array.from({ length: size }, () => rng.uniform() - 0.5)
      const m = train(s.net, start, s.X, s.y, f < folds ? everyone.filter((i) => part[i] !== f) : everyone, Number(o.decay))
      out[(line - from) * (size + 1)] = m.value
      out.set(m.w, (line - from) * (size + 1) + 1)
    }
    return out
  },
  finish(_s, data, o, lines): Neural {
    const s = prepare(data, o)
    const { net, plain, X, y, n } = s
    const { p, out, kind } = net
    const folds = foldsOf(o, n)
    const part = partsOf(n, folds, o.seed)
    const size = weightsOf(net)
    const pick = (f: number) => {
      const at = Array.from({ length: o.starts }, (_, r) => (f * o.starts + r) * (size + 1)).reduce((a, b) => (lines[b] < lines[a] ? b : a))
      return lines.subarray(at + 1, at + 1 + size)
    }
    const everyone = Array.from({ length: n }, (_, i) => i)
    const run = (m: Net, w: ArrayLike<number>, rows: number[], P: Float64Array, Z = X) => {
      const [H, O] = [new Float64Array(m.size), new Float64Array(out)]
      for (const i of rows) { forward(m, w, Z, i, H, O); P.set(O, i * out) }
    }
    const [N, R, T] = [new Float64Array(n * out), new Float64Array(n * out), new Float64Array(n * out)]
    const rng = new RRandom(o.seed)
    const shuffles = s.blocks.map(() => Array.from({ length: SHUFFLES }, () => new Float64Array(n * out)))
    for (let f = 0; f < folds; f++) {
      const [away, inside] = [everyone.filter((i) => part[i] === f), everyone.filter((i) => part[i] !== f)]
      const w = pick(f)
      run(net, w, away, N)
      run(plain, train(plain, new Float64Array(weightsOf(plain)), X, y, inside, PLAIN_DECAY).w, away, R)
      s.blocks.forEach(([a, b], v) => {
        const Z = Float64Array.from(X)
        const mix = [...away]
        for (let turn = 0; turn < SHUFFLES; turn++) {
          for (let i = mix.length - 1; i > 0; i--) { const j = rng.index(i + 1); [mix[i], mix[j]] = [mix[j], mix[i]] }
          away.forEach((i, r) => { for (let j = a; j < b; j++) Z[i * p + j] = X[mix[r] * p + j] })
          run(net, w, away, shuffles[v][turn], Z)
        }
      })
    }
    run(net, pick(folds), everyone, T)
    const guess = (P: Float64Array, i: number) => { if (kind === 'two') return P[i] > 0.5 ? 1 : 0; let b = 0; for (let k = 1; k < out; k++) if (P[i * out + k] > P[i * out + b]) b = k; return b }
    const my = y.reduce((a, b) => a + b, 0) / n
    const all = y.reduce((a, b) => a + (b - my) ** 2, 0)
    const score = (P: Float64Array): Score => {
      if (kind === 'number') { const lost = y.reduce((a, v, i) => a + (v - P[i]) ** 2, 0); return { r2: 1 - lost / all, rmse: Math.sqrt(lost / n) * s.scale } }
      const loss = y.reduce((a, v, i) => a - logOf(kind === 'two' ? (v ? P[i] : 1 - P[i]) : P[i * out + v]), 0) / n
      return { correct: y.reduce((a, v, i) => a + (guess(P, i) === v ? 1 : 0), 0) / n, loss, ...(kind === 'two' ? { auc: area(P, y) } : {}) }
    }
    const main = (x: Score) => x.correct ?? x.r2!
    const network = score(N)
    const hits = kind === 'number' ? undefined : s.levels!.map(() => s.levels!.map(() => 0))
    if (hits) y.forEach((v, i) => hits[v][guess(N, i)]++)
    return {
      outcome: s.outcome, ...(s.levels ? { levels: s.levels } : {}), names: s.names, n, excluded: data[0].length - n, hidden: net.size, decay: Number(o.decay), starts: o.starts, folds, seed: o.seed, weights: size,
      network, regression: score(R), training: score(T), ...(hits ? { hits, chance: Math.max(...hits.map((h) => h.reduce((a, b) => a + b, 0))) / n } : {}), importance: shuffles.map((turns) => main(network) - turns.reduce((a, P) => a + main(score(P)), 0) / SHUFFLES),
    }
  },
} satisfies DataCompute<NeuralOptions, Neural>

/** Área sob a curva ROC, pelos postos. */
function area(P: Float64Array, y: number[]): number {
  const order = y.map((_, i) => i).sort((a, b) => P[a] - P[b])
  let [sum, ones] = [0, 0]
  for (let i = 0; i < order.length;) {
    let j = i
    while (j < order.length && P[order[j]] === P[order[i]]) j++
    for (let k = i; k < j; k++) if (y[order[k]]) { sum += (i + j + 1) / 2; ones++ }
    i = j
  }
  return (sum - (ones * (ones + 1)) / 2) / (ones * (y.length - ones))
}
