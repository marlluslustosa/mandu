import { runsOf } from '../analyses/scores.ts'
import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import type { EngineData } from '../contract/engine.ts'
import { complete, type Asked, type DataCompute, type DataOptions } from './types.ts'

export type Joining = 'ward' | 'average' | 'complete'
export interface ClustersOptions extends DataOptions {
  method: 'kmeans' | Joining
  /** `auto` fica com a maior silhueta média. */
  groups: string
  scale: 'standard' | 'raw'
  starts: number
  seed: number
}
export const MAX_GROUPS = 8
/** Distâncias entre todos os pares ocupam memória: acima disto, a árvore não é montada. */
export const MAX_TREE = 3000
export interface Clusters {
  names: string[]; method: ClustersOptions['method']; standard: boolean; n: number; excluded: number; starts: number; seed: number
  fits: { k: number; /** Soma dos quadrados dentro dos grupos, na escala usada. */ within: number; /** Parte da variação que fica entre os grupos. */ between: number; silhouette: number; smallest: number }[]
  chosen: number; automatic: boolean
  /** Quantas partidas chegaram à mesma solução; só nas k-médias. */
  repeated?: number
  groups: { n: number; /** Médias, na unidade original. */ means: number[]; /** Distância à média geral, em desvios-padrão. */ gaps: number[]; silhouette: number }[]
  overall: { mean: number; sd: number }[]
  /** Casos usados na silhueta, quando não foram todos. */
  sampled?: number
  /** Últimas junções, da mais baixa à mais alta: `a` e `b` apontam para uma folha (≥ 0) ou para a junção −1−i. */
  merges?: { a: number; b: number; height: number }[]
  leaves?: number[]
  /** Altura em que a árvore é cortada para dar o número de grupos escolhido. */
  cut?: number
  runs: [number, number][]
}

interface Sheet { X: Float64Array; n: number; p: number; rows: number[]; raw: number[][]; overall: Clusters['overall'] }
function sheet(data: EngineData, o: Asked<ClustersOptions>): Sheet {
  const rows = complete(data)
  const [n, p] = [rows.length, data.length]
  if (p < 1) throw new ModelError('variables', 'faltam variáveis')
  if (n < 10) throw new ModelError('tooFewRows', '')
  const raw = data.map((c) => rows.map((r) => c[r]!))
  const overall = raw.map((c) => { const mean = c.reduce((a, b) => a + b, 0) / n; return { mean, sd: Math.sqrt(c.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) } })
  const flat = overall.findIndex((c) => !(c.sd > 1e-12))
  if (flat >= 0) throw new ModelError('zeroVariance', o.variables[flat].name)
  const X = new Float64Array(n * p)
  for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) X[i * p + j] = o.scale === 'raw' ? raw[j][i] - overall[j].mean : (raw[j][i] - overall[j].mean) / overall[j].sd
  return { X, n, p, rows, raw, overall }
}
const gap = (X: Float64Array, a: number, Y: Float64Array, b: number, p: number) => { let s = 0; for (let j = 0; j < p; j++) s += (X[a * p + j] - Y[b * p + j]) ** 2; return s }

/** Uma partida: centros sorteados (k-means++), Lloyd e depois trocas de um caso por vez, que é o ótimo de Hartigan. */
function partition({ X, n, p }: Sheet, k: number, seed: number): { group: Int32Array; within: number } | null {
  const rng = new RRandom(seed)
  const C = new Float64Array(k * p)
  const put = (g: number, i: number) => { for (let j = 0; j < p; j++) C[g * p + j] = X[i * p + j] }
  put(0, Math.min(n - 1, Math.floor(rng.uniform() * n)))
  const near = new Float64Array(n).fill(Infinity)
  for (let g = 1; g < k; g++) {
    let sum = 0
    for (let i = 0; i < n; i++) { near[i] = Math.min(near[i], gap(X, i, C, g - 1, p)); sum += near[i] }
    // Menos pontos diferentes do que grupos.
    if (!(sum > 1e-12)) return null
    let [at, left] = [0, rng.uniform() * sum]
    while (at < n - 1 && (left -= near[at]) > 0) at++
    while (!near[at]) at = (at + n - 1) % n
    put(g, at)
  }
  const group = new Int32Array(n).fill(-1)
  const size = new Float64Array(k)
  const centre = () => {
    C.fill(0); size.fill(0)
    for (let i = 0; i < n; i++) { size[group[i]]++; for (let j = 0; j < p; j++) C[group[i] * p + j] += X[i * p + j] }
    for (let g = 0; g < k; g++) if (size[g]) for (let j = 0; j < p; j++) C[g * p + j] /= size[g]
  }
  for (let it = 0; it < 200; it++) {
    let moved = 0
    for (let i = 0; i < n; i++) {
      let [best, d] = [0, Infinity]
      for (let g = 0; g < k; g++) { if (it && !size[g]) continue; const v = gap(X, i, C, g, p); if (v < d) { d = v; best = g } }
      if (best !== group[i]) { group[i] = best; moved++ }
    }
    centre()
    if (!moved) break
  }
  if (size.some((s) => !s)) return null
  for (let it = 0, still = 0; it < 200 && still < n; it++) for (let i = 0; i < n && still < n; i++, still++) {
    const from = group[i]
    if (size[from] < 2) continue
    const leave = (gap(X, i, C, from, p) * size[from]) / (size[from] - 1)
    let [best, d] = [from, leave - 1e-10 * (1 + leave)]
    for (let g = 0; g < k; g++) if (g !== from) { const v = (gap(X, i, C, g, p) * size[g]) / (size[g] + 1); if (v < d) { d = v; best = g } }
    if (best === from) continue
    for (let j = 0; j < p; j++) {
      const x = X[i * p + j]
      C[from * p + j] += (C[from * p + j] - x) / (size[from] - 1)
      C[best * p + j] += (x - C[best * p + j]) / (size[best] + 1)
    }
    size[from]--; size[best]++; group[i] = best; still = -1
  }
  return { group, within: spread({ X, n, p }, group, k) }
}
function spread({ X, n, p }: Pick<Sheet, 'X' | 'n' | 'p'>, group: ArrayLike<number>, k: number): number {
  const [C, size] = [new Float64Array(k * p), new Float64Array(k)]
  for (let i = 0; i < n; i++) { size[group[i]]++; for (let j = 0; j < p; j++) C[group[i] * p + j] += X[i * p + j] }
  for (let g = 0; g < k; g++) for (let j = 0; j < p; j++) C[g * p + j] /= size[g] || 1
  let s = 0
  for (let i = 0; i < n; i++) s += gap(X, i, C, group[i], p)
  return s
}

/** Junções pela cadeia do vizinho mais próximo, com a atualização de Lance e Williams. `ward` é o critério original (`ward.D2` no R). */
function join({ X, n, p }: Sheet, how: Joining): { a: number; b: number; height: number }[] {
  const D = new Float64Array((n * (n - 1)) / 2)
  const at = (i: number, j: number) => (i < j ? i * n - (i * (i + 1)) / 2 + j - i - 1 : j * n - (j * (j + 1)) / 2 + i - j - 1)
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = gap(X, i, X, j, p); D[at(i, j)] = how === 'ward' ? d : Math.sqrt(d) }
  const size = new Float64Array(n).fill(1)
  const alive = new Uint8Array(n).fill(1)
  const found: { i: number; j: number; d: number }[] = []
  const chain: number[] = []
  while (found.length < n - 1) {
    if (!chain.length) chain.push(alive.indexOf(1))
    for (;;) {
      const top = chain.at(-1)!
      const before = chain.at(-2)
      let [near, d] = before === undefined ? [-1, Infinity] : [before, D[at(top, before)]]
      for (let i = 0; i < n; i++) if (alive[i] && i !== top) { const v = D[at(top, i)]; if (v < d) { d = v; near = i } }
      if (near !== before) { chain.push(near); continue }
      chain.length -= 2
      const [i, j] = top < near ? [top, near] : [near, top]
      found.push({ i, j, d })
      const [ni, nj] = [size[i], size[j]]
      alive[j] = 0
      for (let m = 0; m < n; m++) if (alive[m] && m !== i) {
        const [a, b] = [D[at(i, m)], D[at(j, m)]]
        const nm = size[m]
        D[at(i, m)] = how === 'complete' ? Math.max(a, b) : how === 'average' ? (ni * a + nj * b) / (ni + nj) : ((ni + nm) * a + (nj + nm) * b - nm * d) / (ni + nj + nm)
      }
      size[i] += nj
      break
    }
  }
  // A cadeia acha as junções fora de ordem: arruma pela altura e dá nome a cada uma.
  found.sort((x, y) => x.d - y.d)
  const parent = Int32Array.from({ length: n }, (_, i) => i)
  const name = Array.from({ length: n }, (_, i) => i)
  const root = (i: number) => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i }
  return found.map(({ i, j, d }, m) => {
    const [a, b] = [root(i), root(j)]
    const step = { a: name[a], b: name[b], height: how === 'ward' ? Math.sqrt(d) : d }
    parent[b] = a; name[a] = -1 - m
    return step
  })
}
/** Desfaz as últimas k − 1 junções. */
function slice(merges: { a: number; b: number }[], n: number, k: number): Int32Array {
  const parent = Int32Array.from({ length: 2 * n }, (_, i) => i)
  const id = (v: number) => (v >= 0 ? v : n - 1 - v)
  merges.slice(0, n - k).forEach((m, i) => { parent[id(m.a)] = n + i; parent[id(m.b)] = n + i })
  const root = (i: number) => { while (parent[i] !== i) i = parent[i]; return i }
  const seen = new Map<number, number>()
  return Int32Array.from({ length: n }, (_, i) => { const r = root(i); if (!seen.has(r)) seen.set(r, seen.size); return seen.get(r)! })
}

/** Silhueta de cada caso escolhido, contra todos os outros escolhidos. */
function silhouettes({ X, p }: Sheet, pick: number[], labels: ArrayLike<number>[], ks: number[]): Float64Array[] {
  const sums = ks.map((k) => new Float64Array(pick.length * k))
  for (let x = 0; x < pick.length; x++) for (let y = x + 1; y < pick.length; y++) {
    const d = Math.sqrt(gap(X, pick[x], X, pick[y], p))
    labels.forEach((g, s) => { sums[s][x * ks[s] + g[pick[y]]] += d; sums[s][y * ks[s] + g[pick[x]]] += d })
  }
  return labels.map((g, s) => {
    const k = ks[s]
    const size = new Float64Array(k)
    for (const i of pick) size[g[i]]++
    return Float64Array.from(pick, (i, x) => {
      const own = g[i]
      if (size[own] < 2) return 0
      const a = sums[s][x * k + own] / (size[own] - 1)
      let b = Infinity
      for (let h = 0; h < k; h++) if (h !== own && size[h]) b = Math.min(b, sums[s][x * k + h] / size[h])
      return b === Infinity || !(a + b) ? 0 : (b - a) / Math.max(a, b)
    })
  })
}
const wanted = (o: ClustersOptions) => (o.groups === 'auto' ? 0 : Math.min(MAX_GROUPS, Math.max(2, Number(o.groups))))
const counts = Array.from({ length: MAX_GROUPS - 1 }, (_, i) => i + 2)
const seedOf = (o: ClustersOptions, line: number) => (o.seed + line * 7919) >>> 0

export const clusters = {
  total: (o: Asked<ClustersOptions>) => (o.method === 'kmeans' ? o.starts * counts.length : 1),
  chunk(_s, data, o, from, to) {
    const out = new Float64Array(to - from + 1).fill(Infinity)
    if (o.method !== 'kmeans') return out
    const s = sheet(data, o)
    for (let line = from; line <= to; line++) out[line - from] = partition(s, counts[Math.floor((line - 1) / o.starts)], seedOf(o, line))?.within ?? Infinity
    return out
  },
  finish(_s, data, o, lines): Clusters {
    const s = sheet(data, o)
    const { X, n, p } = s
    const tree = o.method !== 'kmeans'
    if (tree && n > MAX_TREE) throw new ModelError('tooFewRows', '')
    const merges = o.method === 'kmeans' ? undefined : join(s, o.method)
    const found: { k: number; group: Int32Array; within: number; repeated: number }[] = []
    counts.forEach((k, c) => {
      // Há menos respostas diferentes do que grupos: cortar aqui separaria pessoas iguais.
      if (k >= n || (merges && !(merges[n - k].height > 1e-9))) return
      if (merges) { const group = slice(merges, n, k); found.push({ k, group, within: spread(s, group, k), repeated: 1 }); return }
      const own = Array.from({ length: o.starts }, (_, r) => c * o.starts + r)
      const best = own.reduce((a, r) => (lines[r] < lines[a] ? r : a))
      const m = lines[best] < Infinity ? partition(s, k, seedOf(o, best + 1)) : null
      if (m) found.push({ k, ...m, repeated: own.filter((r) => lines[r] < lines[best] * (1 + 1e-6) + 1e-9).length })
    })
    if (!found.length) throw new ModelError('singular', '')
    const all = spread({ X, n, p }, new Int32Array(n), 1)
    const rng = new RRandom(o.seed)
    const pick = Array.from({ length: n }, (_, i) => i)
    if (n > MAX_TREE) { for (let i = 0; i < MAX_TREE; i++) { const j = i + rng.index(n - i); [pick[i], pick[j]] = [pick[j], pick[i]] } pick.length = MAX_TREE }
    const S = silhouettes(s, pick, found.map((f) => f.group), found.map((f) => f.k))
    const mean = (v: ArrayLike<number>) => { let t = 0; for (let i = 0; i < v.length; i++) t += v[i]; return t / (v.length || 1) }
    const sizes = (f: (typeof found)[number]) => { const v = Array<number>(f.k).fill(0); f.group.forEach((g) => v[g]++); return v }
    const fits = found.map((f, i) => ({ k: f.k, within: f.within, between: 1 - f.within / all, silhouette: mean(S[i]), smallest: Math.min(...sizes(f)) }))
    const automatic = !wanted(o)
    const at = automatic ? fits.reduce((a, f, i) => (f.silhouette > fits[a].silhouette ? i : a), 0) : found.findIndex((f) => f.k === wanted(o))
    if (at < 0) throw new ModelError('singular', '')
    const { group, k, repeated } = found[at]
    const size = sizes(found[at])
    const order = size.map((_, g) => g).sort((a, b) => size[b] - size[a] || a - b)
    const place = new Map(order.map((g, i) => [g, i]))
    const member = Array.from(group, (g) => place.get(g)!)
    return {
      names: o.variables.map((v) => v.name), method: o.method, standard: o.scale !== 'raw', n, excluded: data[0].length - n, starts: o.starts, seed: o.seed, fits, chosen: k, automatic, overall: s.overall,
      ...(merges ? {} : { repeated }), ...(pick.length < n ? { sampled: pick.length } : {}),
      groups: order.map((g, i) => {
        const means = s.raw.map((c) => c.reduce((a, v, r) => a + (group[r] === g ? v : 0), 0) / size[g])
        return { n: size[g], means, gaps: means.map((m, j) => (m - s.overall[j].mean) / s.overall[j].sd), silhouette: mean(S[at].filter((_, x) => member[pick[x]] === i)) }
      }),
      ...(merges ? drawn(merges, n, k) : {}), runs: runsOf(s.rows, member, data[0].length),
    }
  },
} satisfies DataCompute<ClustersOptions, Clusters>

const SHOWN = 24
/** O alto da árvore: até 24 ramos, cada um com o número de casos que reúne. */
function drawn(merges: { a: number; b: number; height: number }[], n: number, k: number): Pick<Clusters, 'merges' | 'leaves' | 'cut'> {
  const first = Math.max(0, n - SHOWN)
  const size: number[] = []
  const sizeOf = (v: number) => (v >= 0 ? 1 : size[-1 - v])
  merges.forEach((m, i) => { size[i] = sizeOf(m.a) + sizeOf(m.b) })
  const leaves: number[] = []
  const place = (v: number) => (v < 0 && -1 - v >= first ? v + first : leaves.push(sizeOf(v)) - 1)
  const top = merges.slice(first).map((m) => ({ a: place(m.a), b: place(m.b), height: m.height }))
  const [below, above] = [merges[n - k - 1]?.height ?? 0, merges[n - k].height]
  return { merges: top, leaves, cut: (below + above) / 2 }
}
