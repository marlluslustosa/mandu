import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import { fit } from './fit.ts'
import { independent, ones } from './likelihood.ts'
import { partsOf, sheetOf } from './rules.ts'
import type { Asked, DataCompute, DataOptions } from './types.ts'

export interface ForestOptions extends DataOptions { trees: number; /** Variáveis sorteadas em cada pergunta; sem ela, a regra de Breiman. */ tries?: number; least: number; seed: number }

/** Árvores em cada bloco: o navegador pede um bloco por vez. */
export const BLOCK = 10
/** Casos e árvores usados para explicar as previsões, e pontos de cada curva. */
const [EXPLAINED, EXPLAINING, POINTS, SHOWN] = [200, 100, 12, 100]
/** Cada árvore sorteia até tantos casos. */
const MOST = 4000

/** Uma árvore em listas: nas pontas, `left` é −1. `value` tem uma posição por resposta. */
export interface Tree { x: Int32Array; cut: Float64Array; left: Int32Array; right: Int32Array; cover: Float64Array; value: Float64Array; width: number; depth?: number }

/** Colunas de números: cada categoria vira uma coluna de 0 e 1. `from` diz de que variável veio. */
interface Flat { X: Float64Array[]; from: number[]; level: (number | null)[] }
export function flatten(x: number[][], levels: (string[] | null)[]): Flat {
  const out: Flat = { X: [], from: [], level: [] }
  x.forEach((v, j) => {
    const seen = levels[j] ? [...new Set(v)].sort((a, b) => a - b) : []
    if (!levels[j]) { out.X.push(Float64Array.from(v)); out.from.push(j); out.level.push(null); return }
    for (const s of seen.length === 2 ? [seen[1]] : seen) { out.X.push(Float64Array.from(v, (c) => (c === s ? 1 : 0))); out.from.push(j); out.level.push(s) }
  })
  return out
}
/** Posição de cada valor entre os distintos: ordenar inteiros é bem mais rápido do que comparar valores. */
export const ranksOf = (X: Float64Array[]): Float64Array[] => X.map((x) => { const at = new Map(Array.from(new Set(x)).sort((a, b) => a - b).map((v, i) => [v, i])); return x.map((v) => at.get(v)!) })
export function growTree(X: Float64Array[], y: ArrayLike<number>, k: number, rows: Int32Array, tries: number, least: number, random: RRandom, ranks = ranksOf(X)): Tree {
  const width = k || 1
  const p = X.length
  const nodes: { x: number; cut: number; left: number; right: number; cover: number; value: Float64Array }[] = []
  const order = Int32Array.from({ length: p }, (_, i) => i)
  const size = rows.length
  const key = new Float64Array(size)
  const build = (from: number, to: number): number => {
    const n = to - from
    const sum = new Float64Array(width)
    let square = 0
    for (let i = from; i < to; i++) { const v = y[rows[i]]; if (k) sum[v]++; else { sum[0] += v; square += v * v } }
    const id = nodes.push({ x: -1, cut: 0, left: -1, right: -1, cover: n, value: sum.map((v) => v / n) }) - 1
    const pure = k ? sum.some((v) => v === n) : square - (sum[0] * sum[0]) / n <= 1e-12 * (1 + square)
    if (n < 2 * least || pure) return id
    let whole = 0
    for (let c = 0; c < width; c++) whole += sum[c] * sum[c]
    whole /= n
    let [gain, bx, bc] = [1e-10 * (1 + Math.abs(whole)), -1, 0]
    const left = new Float64Array(width)
    // Sorteia as variáveis desta pergunta, sem repetir.
    for (let t = 0; t < tries; t++) {
      const s = t + random.index(p - t)
      const j = order[s]; order[s] = order[t]; order[t] = j
      const [x, rank] = [X[j], ranks[j]]
      // A ordem e o lugar cabem no mesmo número.
      for (let i = 0; i < n; i++) key[i] = rank[rows[from + i]] * size + i
      const ids = key.subarray(0, n).sort()
      if (Math.floor(ids[0] / size) === Math.floor(ids[n - 1] / size)) continue
      left.fill(0)
      for (let i = 0; i < n - 1; i++) {
        const [here, next] = [rows[from + (ids[i] % size)], rows[from + (ids[i + 1] % size)]]
        const v = y[here]
        if (k) left[v]++; else left[0] += v
        const [a, b] = [x[here], x[next]]
        const nl = i + 1
        if (a === b || nl < least || n - nl < least) continue
        let [l, r] = [0, 0]
        for (let c = 0; c < width; c++) { l += left[c] * left[c]; r += (sum[c] - left[c]) ** 2 }
        const g = l / nl + r / (n - nl) - whole
        if (g > gain) { gain = g; bx = j; bc = (a + b) / 2 }
      }
    }
    if (bx < 0) return id
    let mid = from
    for (let i = from; i < to; i++) if (X[bx][rows[i]] <= bc) { const s = rows[i]; rows[i] = rows[mid]; rows[mid++] = s }
    const [l, r] = [build(from, mid), build(mid, to)]
    Object.assign(nodes[id], { x: bx, cut: bc, left: l, right: r })
    return id
  }
  build(0, rows.length)
  const value = new Float64Array(nodes.length * width)
  nodes.forEach((v, i) => value.set(v.value, i * width))
  return { x: Int32Array.from(nodes, (v) => v.x), cut: Float64Array.from(nodes, (v) => v.cut), left: Int32Array.from(nodes, (v) => v.left), right: Int32Array.from(nodes, (v) => v.right), cover: Float64Array.from(nodes, (v) => v.cover), value, width }
}
const land = (t: Tree, get: (j: number) => number): number => { let i = 0; while (t.left[i] >= 0) i = get(t.x[i]) <= t.cut[i] ? t.left[i] : t.right[i]; return i }
/**
 * Valores de Shapley de uma árvore (Lundberg et al., 2020): reparte a diferença entre a
 * previsão deste caso e a média entre as variáveis. Soma em `out`.
 */
export function treeShap(t: Tree, get: (j: number) => number, c: number, out: Float64Array): void {
  // Um caminho por profundidade, lado a lado nas mesmas listas: `W` é o espaço de cada um.
  const deep = (i: number): number => (t.left[i] < 0 ? 1 : 1 + Math.max(deep(t.left[i]), deep(t.right[i])))
  const W = (t.depth ??= deep(0)) + 2
  if (shelf.d.length < W * W) Object.assign(shelf, { d: new Int32Array(W * W), z: new Float64Array(W * W), o: new Float64Array(W * W), w: new Float64Array(W * W) })
  const { d: D, z: Z, o: O, w: P } = shelf
  const walk = (i: number, level: number, from: number, l: number, z: number, o: number, d: number) => {
    const m = level * W
    for (let q = 0; q < l; q++) { D[m + q] = D[from + q]; Z[m + q] = Z[from + q]; O[m + q] = O[from + q]; P[m + q] = P[from + q] }
    // Acrescenta a parte nova.
    D[m + l] = d; Z[m + l] = z; O[m + l] = o; P[m + l] = l ? 0 : 1
    for (let q = l - 1; q >= 0; q--) { P[m + q + 1] += (o * P[m + q] * (q + 1)) / (l + 1); P[m + q] = (z * P[m + q] * (l - q)) / (l + 1) }
    if (t.left[i] < 0) {
      const v = t.value[i * t.width + c]
      for (let k = 1; k <= l; k++) {
        // O total dos pesos sem a parte `k`.
        const [zk, ok] = [Z[m + k], O[m + k]]
        let [n, total] = [P[m + l], 0]
        for (let q = l - 1; q >= 0; q--) {
          if (ok) { const u = n / ((q + 1) * ok); total += u; n = P[m + q] - u * zk * (l - q) } else total += P[m + q] / (zk * (l - q))
        }
        out[D[m + k]] += total * (l + 1) * (ok - zk) * v
      }
      return
    }
    const [hot, cold] = get(t.x[i]) <= t.cut[i] ? [t.left[i], t.right[i]] : [t.right[i], t.left[i]]
    let [iz, io, size] = [1, 1, l + 1]
    for (let k = 1; k <= l; k++) if (D[m + k] === t.x[i]) {
      // A variável já apareceu: sai a parte antiga e entra a nova.
      iz = Z[m + k]; io = O[m + k]
      let n = P[m + l]
      for (let q = l - 1; q >= 0; q--) {
        if (io) { const u = P[m + q]; P[m + q] = (n * (l + 1)) / ((q + 1) * io); n = u - (P[m + q] * iz * (l - q)) / (l + 1) } else P[m + q] = (P[m + q] * (l + 1)) / (iz * (l - q))
      }
      for (let q = k; q < l; q++) { D[m + q] = D[m + q + 1]; Z[m + q] = Z[m + q + 1]; O[m + q] = O[m + q + 1] }
      size = l
      break
    }
    walk(hot, level + 1, m, size, (iz * t.cover[hot]) / t.cover[i], io, t.x[i])
    walk(cold, level + 1, m, size, (iz * t.cover[cold]) / t.cover[i], 0, t.x[i])
  }
  walk(0, 0, 0, 0, 1, 1, -1)
}
const shelf = { d: new Int32Array(0), z: new Float64Array(0), o: new Float64Array(0), w: new Float64Array(0) }

export interface Forest {
  outcome: string; levels?: string[]; names: string[]; groups: (string[] | null)[]
  n: number; excluded: number; trees: number; tries: number; least: number; seed: number
  /** Acerto, ou parte explicada, com mais e mais árvores. */
  growth: { trees: number; score: number }[]
  hits?: number[][]; correct?: number; chance?: number
  r2?: number; rmse?: number
  /** O mesmo com a regressão comum, em casos que ela não viu. */
  rival: number | null
  /** Quanto se perde embaralhando cada variável: pontos de acerto, ou parte do erro. */
  importance: { drop: number; se: number }[]
  /** A resposta que as explicações seguem. */
  about?: string
  shap: {
    /** Previsão média, de onde cada explicação parte. */
    base: number
    /** Tamanho médio da contribuição de cada variável. */
    mean: number[]
    /** Uma linha por caso explicado. */
    cases: { row: number; x: number[]; phi: number[]; value: number }[]
  }
  curves: { x: number[]; y: number[] }[]
}
const grid = (v: number[], levels: string[] | null): number[] => {
  const s = [...new Set(v)].sort((a, b) => a - b)
  if (levels || s.length <= POINTS) return s
  const all = [...v].sort((a, b) => a - b)
  return [...new Set(Array.from({ length: POINTS }, (_, i) => all[Math.round((0.02 + (0.96 * i) / (POINTS - 1)) * (all.length - 1))]))]
}
function setting(data: Parameters<typeof sheetOf>[0], o: Asked<ForestOptions>) {
  const s = sheetOf(data, o)
  const n = s.y.length
  const flat = flatten(s.x, s.levels)
  const p = flat.X.length
  const tries = Math.max(1, Math.min(p, Number(o.tries) || Math.floor(s.k ? Math.sqrt(p) : p / 3)))
  // A mesma parte dos casos é explicada por todas as árvores.
  const picked = new RRandom(o.seed + 1).permutation(n).slice(0, Math.min(n, EXPLAINED))
  const grids = s.x.map((v, j) => grid(v, s.levels[j]))
  const counts = s.k ? Array.from({ length: s.k }, (_, c) => s.y.filter((v) => v === c).length) : []
  const about = s.k === 2 ? 1 : counts.indexOf(Math.max(...counts, 0))
  const width = s.k || 1
  const size = { votes: n * width, oob: n, drop: s.names.length, square: s.names.length, shap: picked.length * s.names.length, guess: picked.length, curves: grids.reduce((a, v) => a + v.length, 0) }
  return { s, n, flat, tries, picked, grids, about: Math.max(0, about), width, size, each: Object.values(size).reduce((a, b) => a + b, 0) }
}
export const forest = {
  total: (o) => Math.ceil(o.trees / BLOCK),
  chunk(_spec, data, o, from, to) {
    const { s, n, flat, tries, picked, grids, about, width, size, each } = setting(data, o)
    const out = new Float64Array((to - from + 1) * each)
    const draw = Math.min(n, MOST)
    const ranks = ranksOf(flat.X)
    for (let b = from - 1; b < to; b++) {
      let at = (b - from + 1) * each
      const part = Object.fromEntries(Object.entries(size).map(([k, len]) => { const v = out.subarray(at, at + len); at += len; return [k, v] })) as Record<keyof typeof size, Float64Array>
      for (let q = b * BLOCK; q < Math.min(o.trees, (b + 1) * BLOCK); q++) {
        const random = new RRandom(o.seed + 7919 * (q + 1))
        const rows = Int32Array.from({ length: draw }, () => random.index(n))
        const inside = new Uint8Array(n)
        for (const r of rows) inside[r] = 1
        const tree = growTree(flat.X, s.y, s.k, rows, tries, o.least, random, ranks)
        const rest = Array.from({ length: n }, (_, r) => r).filter((r) => !inside[r])
        const guess = (get: (j: number) => number) => land(tree, get) * width
        /** Erro de uma previsão: acertou ou não, ou a distância ao quadrado. */
        const wrong = (i: number, r: number) => { if (!s.k) return (tree.value[i] - s.y[r]) ** 2; let best = 0; for (let c = 1; c < width; c++) if (tree.value[i + c] > tree.value[i + best]) best = c; return best === s.y[r] ? 0 : 1 }
        let lost = 0
        for (const r of rest) {
          const i = guess((j) => flat.X[j][r])
          for (let c = 0; c < width; c++) part.votes[r * width + c] += tree.value[i + c]
          part.oob[r]++
          lost += wrong(i, r)
        }
        const used = new Set<number>()
        tree.x.forEach((j) => { if (j >= 0) used.add(flat.from[j]) })
        if (rest.length) for (const v of used) {
          const mixed = random.permutation(rest.length)
          let more = 0
          rest.forEach((r, k) => { const other = rest[mixed[k]]; more += wrong(guess((j) => flat.X[j][flat.from[j] === v ? other : r]), r) })
          const d = (more - lost) / rest.length
          part.drop[v] += d
          part.square[v] += d * d
        }
        if (q < EXPLAINING) picked.forEach((r, k) => {
          const phi = new Float64Array(flat.X.length)
          treeShap(tree, (j) => flat.X[j][r], about, phi)
          phi.forEach((v, j) => { part.shap[k * s.names.length + flat.from[j]] += v })
          part.guess[k] += tree.value[guess((j) => flat.X[j][r]) + about]
        })
        if (q < EXPLAINING) {
          let c = 0
          const some = picked.slice(0, SHOWN)
          grids.forEach((g, v) => g.forEach((value) => {
            for (const r of some) part.curves[c] += tree.value[guess((j) => (flat.from[j] !== v ? flat.X[j][r] : flat.level[j] === null ? value : flat.level[j] === value ? 1 : 0)) + about] / some.length
            c++
          }))
        }
      }
    }
    return out
  },
  finish(_spec, data, o: Asked<ForestOptions>, rows): Forest {
    const { s, n, flat, tries, picked, grids, about, width, size, each } = setting(data, o)
    if (s.k && s.k > 20) throw new ModelError('levels', s.outcome.name)
    const blocks = Math.ceil(o.trees / BLOCK)
    const shown = Math.min(o.trees, EXPLAINING)
    const sum = new Float64Array(each)
    const growth: Forest['growth'] = []
    const mean = s.y.reduce((a, b) => a + b, 0) / n
    const spread = s.y.reduce((a, v) => a + (v - mean) ** 2, 0)
    const score = () => {
      let [lost, seen, near, all] = [0, 0, 0, 0]
      const hits = Array.from({ length: s.k }, () => Array<number>(s.k).fill(0))
      for (let r = 0; r < n; r++) {
        const times = sum[size.votes + r]
        if (!times) continue
        seen++
        if (!s.k) { near += (s.y[r] - sum[r] / times) ** 2; all += (s.y[r] - mean) ** 2; continue }
        let best = 0
        for (let c = 1; c < width; c++) if (sum[r * width + c] > sum[r * width + best]) best = c
        hits[s.y[r]][best]++
        if (best !== s.y[r]) lost++
      }
      return s.k ? { score: 1 - lost / seen, hits } : { score: 1 - near / all, rmse: Math.sqrt(near / seen) }
    }
    let last = score()
    for (let b = 0; b < blocks; b++) {
      for (let i = 0; i < each; i++) sum[i] += rows[b * each + i]
      if (b % Math.max(1, Math.floor(blocks / 25)) === 0 || b === blocks - 1) { last = score(); growth.push({ trees: Math.min(o.trees, (b + 1) * BLOCK), score: last.score }) }
    }
    let at = size.votes + size.oob
    const take = (len: number) => { const v = sum.subarray(at, at + len); at += len; return v }
    const [drop, square, phi, guess, curves] = [take(size.drop), take(size.square), take(size.shap), take(size.guess), take(size.curves)]
    const p = s.names.length
    const cases = Array.from(picked, (r, k) => ({ row: s.rows[r] + 1, x: s.x.map((v) => v[r]), phi: Array.from(phi.subarray(k * p, (k + 1) * p), (v) => v / shown), value: guess[k] / shown }))
    let c = 0
    return {
      outcome: s.outcome.name, ...(s.yLevels ? { levels: s.yLevels, about: s.yLevels[about] } : {}), names: s.names, groups: s.levels,
      n, excluded: data[0].length - n, trees: o.trees, tries, least: o.least, seed: o.seed, growth,
      ...(s.k ? { hits: last.hits, correct: last.score, chance: Math.max(...Array.from({ length: s.k }, (_, v) => s.y.filter((y) => y === v).length)) / n } : { r2: last.score, rmse: last.rmse }),
      rival: rivalOf(flat.X, s.y, s.k, o.seed, spread),
      importance: Array.from(drop, (v, j) => { const d = v / o.trees; return { drop: s.k ? d : d / (spread / n), se: Math.sqrt(Math.max(0, square[j] / o.trees - d * d) / o.trees) / (s.k ? 1 : spread / n) } }),
      shap: { base: cases.reduce((a, x) => a + x.value - x.phi.reduce((q, v) => q + v, 0), 0) / cases.length, mean: s.names.map((_, j) => cases.reduce((a, x) => a + Math.abs(x.phi[j]), 0) / cases.length), cases },
      curves: grids.map((g) => ({ x: g, y: g.map(() => curves[c++] / shown) })),
    }
  },
} satisfies DataCompute<ForestOptions, Forest>
/** Regressão comum, medida em casos que ficaram de fora: a floresta só vale a pena se errar menos. */
function rivalOf(X: Float64Array[], y: number[], k: number, seed: number, spread: number): number | null {
  const n = y.length
  const part = partsOf(n, 10, seed)
  let lost = 0
  for (let f = 0; f < 10; f++) {
    const inside = Array.from({ length: n }, (_, i) => i).filter((i) => part[i] !== f)
    const all = [ones(n), ...X]
    const sub = all.map((x) => Float64Array.from(inside, (i) => x[i]))
    const keep = independent(sub)
    const yy = Float64Array.from(inside, (i) => y[i])
    if (k && new Set(yy).size < k) return null
    const m = fit(k > 2 ? 'multinomial' : k ? 'logistic' : 'linear', keep.map((j) => sub[j]), yy, k || 2)
    if (!m) return null
    for (let r = 0; r < n; r++) {
      if (part[r] !== f) continue
      const q = keep.length
      const eta = Array.from({ length: k ? k - 1 : 1 }, (_, c) => keep.reduce((s, j, i) => s + all[j][r] * m.b[c * q + i], 0))
      if (!k) { lost += (y[r] - eta[0]) ** 2; continue }
      const scores = [0, ...eta]
      lost += scores.indexOf(Math.max(...scores)) === y[r] ? 0 : 1
    }
  }
  return k ? 1 - lost / n : 1 - lost / spread
}
