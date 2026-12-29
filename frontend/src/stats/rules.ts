import type { EngineData } from '../contract/engine.ts'
import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import { complete, type Asked, type DataCompute, type DataOptions, type Variable } from './types.ts'

export interface RulesOptions extends DataOptions {
  /** Menor número de casos em uma ponta. */
  least: number
  folds: number
  /** `safe`: a menor árvore a até um erro-padrão da melhor. `best`: a de menor erro. */
  size: 'safe' | 'best'
  seed: number
}
export type Split = { x: number; gain: number } & ({ below: number } | { left: number[] })
export interface Leaf {
  n: number
  /** Média, ou a posição da categoria mais comum. */
  value: number
  /** Casos de cada categoria do resultado. */
  counts?: number[]
  sd?: number
  /** Ausente nas pontas. `kids` são posições na lista. */
  split?: Split
  kids?: [number, number]
}
export interface Rules {
  outcome: string; levels?: string[]; names: string[]; /** Categorias de cada variável explicativa. */ groups: (string[] | null)[]
  n: number; excluded: number; least: number; folds: number; seed: number; size: RulesOptions['size']
  nodes: Leaf[]
  /** Uma linha por tamanho de árvore. Erros relativos ao de não dividir nada. */
  steps: { cp: number; splits: number; error: number; tested: number; se: number }[]
  chosen: number
  importance: number[]
  /** Nos casos que a árvore não viu: linha é o observado, coluna é o previsto. */
  hits?: number[][]
  correct?: number
  chance?: number
  r2?: number
  /** Erro típico, na unidade do resultado. */
  rmse?: number
}

/** O resultado é uma categoria quando vem em texto, foi marcado assim ou só tem dois valores. */
export function target(v: Variable, y: number[]): { levels: string[]; y: number[] } | null {
  const seen = [...new Set(y)].sort((a, b) => a - b)
  if (!v.levels && seen.length > 2) return null
  const at = new Map(seen.map((s, i) => [s, i]))
  return { levels: seen.map((s) => v.levels?.[s] ?? String(s)), y: y.map((s) => at.get(s)!) }
}
interface Node { rows: number[]; risk: number; value: number; counts?: number[]; sd?: number; split?: Split; kids?: [Node, Node] }
interface Sheet { x: number[][]; levels: (string[] | null)[]; y: number[]; k: number }

const summary = (s: Sheet, rows: number[]): Omit<Node, 'rows'> => {
  if (s.k) {
    const counts = Array<number>(s.k).fill(0)
    for (const r of rows) counts[s.y[r]]++
    const value = counts.indexOf(Math.max(...counts))
    return { value, counts, risk: rows.length - counts[value] }
  }
  const mean = rows.reduce((a, r) => a + s.y[r], 0) / rows.length
  const ss = rows.reduce((a, r) => a + (s.y[r] - mean) ** 2, 0)
  return { value: mean, risk: ss, sd: rows.length > 1 ? Math.sqrt(ss / (rows.length - 1)) : 0 }
}
/** Pureza de um lado: Σ nᵢ²/n nas categorias, (Σy)²/n nos números. O ganho é a soma dos lados menos a do todo. */
const purity = (c: ArrayLike<number>, n: number) => { let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i]; return n ? s / n : 0 }

function divide(s: Sheet, rows: number[], least: number): Split | null {
  const width = s.k || 1
  const n = rows.length
  const shift = s.k ? 0 : rows.reduce((a, r) => a + s.y[r], 0) / n
  const total = new Float64Array(width)
  const add = (c: Float64Array, r: number, sign = 1) => { if (s.k) c[s.y[r]] += sign; else c[0] += sign * (s.y[r] - shift) }
  for (const r of rows) add(total, r)
  const whole = purity(total, n)
  let best: Split | null = null
  const rest = new Float64Array(width)
  const gainOf = (left: Float64Array, nl: number) => { for (let i = 0; i < width; i++) rest[i] = total[i] - left[i]; return purity(left, nl) + purity(rest, n - nl) - whole }
  const better = (g: number) => g > 1e-9 * (1 + whole) && g > (best?.gain ?? 0) * (1 + 1e-10)
  s.x.forEach((x, j) => {
    if (!s.levels[j]) {
      const order = [...rows].sort((a, b) => x[a] - x[b])
      const left = new Float64Array(width)
      for (let i = 0; i < n - 1; i++) {
        add(left, order[i])
        const [a, b] = [x[order[i]], x[order[i + 1]]]
        if (a === b || i + 1 < least || n - i - 1 < least) continue
        const g = gainOf(left, i + 1)
        if (better(g)) best = { x: j, gain: g, below: (a + b) / 2 }
      }
      return
    }
    const m = s.levels[j]!.length
    const size = new Float64Array(m)
    const each = Array.from({ length: m }, () => new Float64Array(width))
    for (const r of rows) { size[x[r]]++; add(each[x[r]], r) }
    const seen = Array.from({ length: m }, (_, i) => i).filter((i) => size[i])
    if (seen.length < 2) return
    const left = new Float64Array(width)
    let nl = 0
    const put = (i: number, sign: number) => { for (let c = 0; c < width; c++) left[c] += sign * each[i][c]; nl += sign * size[i] }
    const test = (names: () => number[]) => { if (nl < least || n - nl < least) return; const g = gainOf(left, nl); if (better(g)) best = { x: j, gain: g, left: names().sort((a, b) => a - b) } }
    if (s.k > 2) {
      // Com três ou mais categorias no resultado, só olhando todas as divisões possíveis.
      const last = 2 ** (seen.length - 1)
      let before = 0
      for (let i = 1; i < last; i++) {
        const gray = i ^ (i >> 1)
        const bit = Math.log2(gray ^ before)
        put(seen[bit], gray > before ? 1 : -1)
        before = gray
        test(() => seen.filter((_, b) => gray & (1 << b)))
      }
      return
    }
    // Com duas categorias ou um número, basta ordenar pelo resultado (Breiman et al., 1984).
    const order = seen.sort((a, b) => each[a][s.k ? 1 : 0] / size[a] - each[b][s.k ? 1 : 0] / size[b])
    order.slice(0, -1).forEach((v, i) => { put(v, 1); test(() => order.slice(0, i + 1)) })
  })
  return best
}
const goesLeft = (split: Split, v: number) => ('below' in split ? v < split.below : split.left.includes(v))
function grow(s: Sheet, rows: number[], least: number, depth = 0): Node {
  const node: Node = { rows, ...summary(s, rows) }
  if (rows.length < 3 * least - 1 || depth >= 30 || node.risk <= 1e-12) return node
  const split = divide(s, rows, least)
  if (!split) return node
  const sides: [number[], number[]] = [[], []]
  for (const r of rows) sides[goesLeft(split, s.x[split.x][r]) ? 0 : 1].push(r)
  return { ...node, split, kids: [grow(s, sides[0], least, depth + 1), grow(s, sides[1], least, depth + 1)] }
}
/** Menor custo do galho, erro + α por divisão; no empate, corta. */
function prune(node: Node, alpha: number): { node: Node; cost: number } {
  if (!node.kids) return { node, cost: node.risk }
  const [a, b] = node.kids.map((k) => prune(k, alpha))
  const cost = a.cost + b.cost + alpha
  return cost < node.risk * (1 - 1e-12) - 1e-12 ? { node: { ...node, kids: [a.node, b.node] }, cost } : { node: { ...node, split: undefined, kids: undefined }, cost: node.risk }
}
const splitsOf = (n: Node): number => (n.kids ? 1 + splitsOf(n.kids[0]) + splitsOf(n.kids[1]) : 0)
const errorOf = (n: Node): number => (n.kids ? errorOf(n.kids[0]) + errorOf(n.kids[1]) : n.risk)
/** Galho mais fraco: o menor α que ainda corta algum. */
const weakest = (n: Node): number => (n.kids ? Math.min((n.risk - errorOf(n)) / splitsOf(n), weakest(n.kids[0]), weakest(n.kids[1])) : Infinity)
const land = (n: Node, s: Sheet, r: number): Node => { while (n.kids) n = n.kids[goesLeft(n.split!, s.x[n.split!.x][r]) ? 0 : 1]; return n }

/** Sorteia a qual parte cada caso pertence, com partes do mesmo tamanho. */
export function partsOf(n: number, folds: number, seed: number): Int32Array {
  const rng = new RRandom(seed)
  const v = Int32Array.from({ length: n }, (_, i) => i % folds)
  for (let i = n - 1; i > 0; i--) { const j = rng.index(i + 1); [v[i], v[j]] = [v[j], v[i]] }
  return v
}
/** Menor complexidade examinada, como no rpart: cada divisão precisa tirar ao menos 1% do erro inicial. */
const LEAST_GAIN = 0.01
export function growRules(s: Sheet, least: number, part: ArrayLike<number>, folds: number): { path: { cp: number; tree: Node }[]; tested: Float64Array[]; root: number; predicted: Float64Array[] } {
  const n = s.y.length
  const full = grow(s, Array.from({ length: n }, (_, i) => i), least)
  const root = full.risk
  if (!(root > 0)) throw new ModelError('zeroVariance', '')
  let tree = prune(full, LEAST_GAIN * root).node
  const path = [{ cp: LEAST_GAIN, tree }]
  while (tree.kids) { const cp = weakest(tree) / root; tree = prune(tree, cp * root * (1 + 1e-10)).node; path.push({ cp, tree }) }
  path.reverse()
  const steps = path.map((_, i) => (i ? Math.sqrt(path[i].cp * path[i - 1].cp) : Infinity))
  const tested = path.map(() => new Float64Array(n))
  const predicted = path.map(() => new Float64Array(n))
  for (let f = 0; f < folds; f++) {
    const inside = Array.from({ length: n }, (_, i) => i).filter((i) => part[i] !== f)
    if (inside.length === n) continue
    const t = grow(s, inside, least)
    steps.forEach((cp, i) => {
      const cut = prune(t, (cp * root * inside.length) / n).node
      for (let r = 0; r < n; r++) if (part[r] === f) { const v = land(cut, s, r).value; predicted[i][r] = v; tested[i][r] = s.k ? (v === s.y[r] ? 0 : 1) : (v - s.y[r]) ** 2 }
    })
  }
  return { path, tested, root, predicted }
}
export function sheetOf(data: EngineData, o: Asked<DataOptions>): Sheet & { rows: number[]; names: string[]; outcome: Variable; yLevels?: string[] } {
  const at = o.variables.findIndex((v) => v.role === 'outcome')
  const xs = o.variables.flatMap((v, i) => (v.role === 'predictors' ? [i] : []))
  if (at < 0 || !xs.length) throw new ModelError('variables', 'faltam variáveis')
  const rows = complete(data, [at, ...xs])
  if (rows.length < 20) throw new ModelError('tooFewRows', '')
  const raw = rows.map((r) => data[at][r]!)
  const c = target(o.variables[at], raw)
  if (c ? c.levels.length < 2 : false) throw new ModelError('zeroVariance', o.variables[at].name)
  return { x: xs.map((i) => rows.map((r) => data[i][r]!)), levels: xs.map((i) => o.variables[i].levels ?? null), y: c?.y ?? raw, k: c?.levels.length ?? 0, rows, names: xs.map((i) => o.variables[i].name), outcome: o.variables[at], ...(c ? { yLevels: c.levels } : {}) }
}

export const rules = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<RulesOptions>): Rules {
    const s = sheetOf(data, o)
    const n = s.y.length
    const folds = Math.min(o.folds, n)
    const { path, tested, root, predicted } = growRules(s, o.least, partsOf(n, folds, o.seed), folds)
    const steps = path.map(({ cp, tree }, i) => {
      const sum = tested[i].reduce((a, b) => a + b, 0)
      const squares = tested[i].reduce((a, b) => a + b * b, 0)
      return { cp, splits: splitsOf(tree), error: errorOf(tree) / root, tested: sum / root, se: Math.sqrt(Math.max(0, squares - (sum * sum) / n)) / root }
    })
    const best = steps.reduce((a, x, i) => (x.tested < steps[a].tested - 1e-12 ? i : a), 0)
    const chosen = o.size === 'best' ? best : steps.findIndex((x) => x.tested <= steps[best].tested + steps[best].se)
    const nodes: Leaf[] = []
    const importance = s.names.map(() => 0)
    const list = (t: Node): number => {
      const { rows, risk: _risk, kids, split, ...rest } = t
      const at = nodes.push({ n: rows.length, ...rest }) - 1
      if (kids && split) { importance[split.x] += split.gain; nodes[at].split = split; nodes[at].kids = [list(kids[0]), list(kids[1])] }
      return at
    }
    list(path[chosen].tree)
    const all = importance.reduce((a, b) => a + b, 0)
    const guess = predicted[chosen]
    const hits = s.k ? Array.from({ length: s.k }, () => Array<number>(s.k).fill(0)) : undefined
    if (hits) s.y.forEach((y, r) => hits[y][guess[r]]++)
    const lost = tested[chosen].reduce((a, b) => a + b, 0)
    return {
      outcome: s.outcome.name, ...(s.yLevels ? { levels: s.yLevels } : {}), names: s.names, groups: s.levels, n, excluded: data[0].length - n, least: o.least, folds, seed: o.seed, size: o.size,
      nodes, steps, chosen, importance: importance.map((v) => (all ? v / all : 0)),
      ...(hits ? { hits, correct: 1 - lost / n, chance: 1 - root / n } : { r2: 1 - lost / root, rmse: Math.sqrt(lost / n) }),
    }
  },
} satisfies DataCompute<RulesOptions, Rules>
