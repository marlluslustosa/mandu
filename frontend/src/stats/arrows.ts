import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import { leastSquares } from './fit.ts'
import { ones } from './likelihood.ts'
import { complete, type Asked, type DataCompute, type DataOptions } from './types.ts'

/** Papéis: `items`, as variáveis; `first`, as que vêm antes de todas; `last`, as que não causam nenhuma. */
export interface ArrowsOptions extends DataOptions { samples: number; seed: number }
export interface Arc {
  from: number; to: number
  /** Em quantas das reamostragens a ligação aparece, e com este sentido. */
  strength: number; direction: number
  /** O sentido sai dos dados ou das suas indicações; sem isso, os dois sentidos explicam igual. */
  sure: boolean
  /** Efeito padronizado, só com números. */
  b?: number
}
export interface Arrows {
  names: string[]; kind: 'numbers' | 'categories'
  levels: (string[] | null)[]
  /** Números que foram divididos em três faixas para conviver com as categorias. */
  cut: string[]
  n: number; excluded: number; samples: number; seed: number
  score: number; empty: number
  arcs: Arc[]
  /** Ligações que só as reamostragens mostram, e aparecem em mais da metade delas. */
  others: { a: number; b: number; strength: number }[]
  parents: number[][]
  /** Números: parte explicada pelas setas que chegam. */
  r2?: (number | null)[]
  /** Categorias: a chance de cada resposta em cada combinação do que chega. */
  tables?: { to: number; rows: { given: number[]; n: number; p: number[] }[] }[]
  first: string[]; last: string[]
}
/** As colunas prontas para a busca. `k` é o número de respostas, ou zero nos números. */
export interface Frame { X: Float64Array[]; k: number[]; banned: (from: number, to: number) => boolean }
const pairs = (p: number): [number, number][] => { const out: [number, number][] = []; for (let a = 0; a < p; a++) for (let b = a + 1; b < p; b++) out.push([a, b]); return out }

/** Ajuste de uma variável ao que chega nela, com a conta por parâmetro do BIC. Maior é melhor. */
export function localScore({ X, k }: Frame, to: number, parents: number[]): number {
  const n = X[0].length
  if (!k[to]) {
    const f = leastSquares([ones(n), ...parents.map((j) => X[j])], X[to])
    if (!f || !(f.rss > 0)) return -Infinity
    const df = n - parents.length - 1
    // O desvio do pacote bnlearn: dividido pelos graus de liberdade.
    return (-n / 2) * Math.log((2 * Math.PI * f.rss) / df) - df / 2 - ((parents.length + 2) / 2) * Math.log(n)
  }
  const [cells, sums] = [new Map<number, number>(), new Map<number, number>()]
  for (let r = 0; r < n; r++) {
    let c = 0
    for (const j of parents) c = c * k[j] + X[j][r]
    sums.set(c, (sums.get(c) ?? 0) + 1)
    c = c * k[to] + X[to][r]
    cells.set(c, (cells.get(c) ?? 0) + 1)
  }
  let value = 0
  cells.forEach((v, c) => { value += v * Math.log(v / sums.get(Math.floor(c / k[to]))!) })
  return value - ((parents.reduce((a, j) => a * k[j], 1) * (k[to] - 1)) / 2) * Math.log(n)
}
/** Há caminho de `a` até `b`? */
const reaches = (A: Uint8Array, p: number, a: number, b: number): boolean => {
  const [seen, queue] = [new Uint8Array(p), [a]]
  while (queue.length) { const v = queue.pop()!; if (v === b) return true; if (seen[v]) continue; seen[v] = 1; for (let j = 0; j < p; j++) if (A[v * p + j]) queue.push(j) }
  return false
}
/** Subida de encosta: a cada passo, a seta posta, tirada ou virada que mais melhora a nota. `A[i * p + j]` é i → j. */
export function climb(f: Frame): { A: Uint8Array; score: number } {
  const p = f.X.length
  const A = new Uint8Array(p * p)
  const known = new Map<string, number>()
  const local = (to: number, parents: number[]) => { const key = `${to}:${parents.join()}`; let v = known.get(key); if (v === undefined) known.set(key, (v = localScore(f, to, parents))); return v }
  const into = (to: number) => Array.from({ length: p }, (_, i) => i).filter((i) => A[i * p + to])
  const now = Array.from({ length: p }, (_, j) => local(j, []))
  for (let turn = 0; turn < 500; turn++) {
    let [gain, move] = [1e-8 * f.X[0].length ** 0.5, null as null | [kind: number, a: number, b: number]]
    const P = Array.from({ length: p }, (_, j) => into(j))
    const add = (a: number, b: number) => local(b, [...P[b], a].sort((x, y) => x - y)) - now[b]
    const cut = (a: number, b: number) => local(b, P[b].filter((v) => v !== a)) - now[b]
    for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) {
      if (a === b) continue
      if (!A[a * p + b] && !A[b * p + a]) {
        if (f.banned(a, b)) continue
        const d = add(a, b)
        if (d > gain + 1e-9 && !reaches(A, p, b, a)) { gain = d; move = [0, a, b] }
      } else if (A[a * p + b]) {
        const d = cut(a, b)
        if (d > gain + 1e-9) { gain = d; move = [1, a, b] }
        if (f.banned(b, a)) continue
        const e = d + add(b, a)
        if (e > gain + 1e-9) {
          A[a * p + b] = 0
          const loop = reaches(A, p, a, b)
          A[a * p + b] = 1
          if (!loop) { gain = e; move = [2, a, b] }
        }
      }
    }
    if (!move) break
    const [kind, a, b] = move
    A[a * p + b] = kind ? 0 : 1
    if (kind === 2) A[b * p + a] = 1
    for (const j of [a, b]) now[j] = local(j, into(j))
  }
  return { A, score: now.reduce((a, b) => a + b, 0) }
}
/** O que os dados sustentam: fica com os dois sentidos a ligação que pode ser virada sem mudar a nota (regras de Meek). */
export function essential(A: Uint8Array, p: number, banned: Frame['banned']): Uint8Array {
  const E = new Uint8Array(p * p)
  const linked = (a: number, b: number) => A[a * p + b] || A[b * p + a]
  for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) if (linked(a, b)) E[a * p + b] = 1
  const only = (a: number, b: number) => E[a * p + b] && !E[b * p + a]
  const both = (a: number, b: number) => E[a * p + b] && E[b * p + a]
  const fix = (a: number, b: number) => { E[b * p + a] = 0 }
  for (let c = 0; c < p; c++) for (let a = 0; a < p; a++) for (let b = a + 1; b < p; b++) if (A[a * p + c] && A[b * p + c] && !linked(a, b)) { fix(a, c); fix(b, c) }
  for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) if (A[a * p + b] && banned(b, a)) fix(a, b)
  for (let moved = true; moved;) {
    moved = false
    for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) {
      if (a === b || !both(a, b)) continue
      let must = false
      for (let c = 0; c < p && !must; c++) {
        if (c === a || c === b) continue
        if (only(c, a) && !linked(c, b)) must = true
        else if (only(a, c) && only(c, b)) must = true
        else if (both(a, c) && only(c, b)) for (let d = 0; d < p; d++) if (d !== c && d !== a && d !== b && both(a, d) && only(d, b) && !linked(c, d)) must = true
      }
      if (must) { fix(a, b); moved = true }
    }
  }
  return E
}
function frameOf(data: Parameters<typeof complete>[0], o: Asked<ArrowsOptions>) {
  const at = complete(data)
  const p = o.variables.length
  if (p < 3) throw new ModelError('variables', '')
  const mixed = o.variables.some((v) => v.levels)
  const cut: string[] = []
  const levels = o.variables.map((v) => v.levels ?? null)
  const X = o.variables.map((v, j) => {
    const x = Float64Array.from(at, (r) => data[j][r]!)
    const seen = [...new Set(x)].sort((a, b) => a - b)
    if (seen.length < 2) throw new ModelError('zeroVariance', v.name)
    if (!mixed) return x
    if (v.levels) { levels[j] = seen.map((c) => v.levels![c]); return x.map((c) => seen.indexOf(c)) }
    if (seen.length <= 5) { levels[j] = seen.map(String); return x.map((c) => seen.indexOf(c)) }
    cut.push(v.name)
    const s = Float64Array.from(x).sort()
    const [lo, hi] = [s[Math.floor(s.length / 3)], s[Math.floor((2 * s.length) / 3)]]
    levels[j] = [`< ${+lo.toPrecision(4)}`, `${+lo.toPrecision(4)} – ${+hi.toPrecision(4)}`, `≥ ${+hi.toPrecision(4)}`]
    const raw = x.map((c) => (c < lo ? 0 : c < hi ? 1 : 2))
    const kept = [...new Set(raw)].sort()
    levels[j] = kept.map((c) => levels[j]![c])
    if (kept.length < 2) throw new ModelError('zeroVariance', v.name)
    return raw.map((c) => kept.indexOf(c))
  })
  const k = levels.map((l, j) => (mixed ? l?.length ?? 0 : 0) || (mixed ? new Set(X[j]).size : 0))
  const role = o.variables.map((v) => v.role)
  const rank = role.map((r) => (r === 'first' ? 0 : r === 'last' ? 2 : 1))
  return { X, k, levels, cut, mixed, banned: (a: number, b: number) => rank[a] > rank[b] }
}
export const arrows = {
  total: (o) => o.samples,
  chunk(_spec, data, o, from, to) {
    const f = frameOf(data, o)
    const [p, n] = [f.X.length, f.X[0].length]
    const out = new Float64Array((to - from + 1) * p * p)
    for (let s = from; s <= to; s++) {
      const random = new RRandom(o.seed + 7919 * s)
      const at = Int32Array.from({ length: n }, () => random.index(n))
      const g = { ...f, X: f.X.map((x) => Float64Array.from(at, (i) => x[i])) }
      out.set(essential(climb(g).A, p, f.banned), (s - from) * p * p)
    }
    return out
  },
  finish(_spec, data, o: Asked<ArrowsOptions>, rows): Arrows {
    const f = frameOf(data, o)
    const [p, n] = [f.X.length, f.X[0].length]
    const { A, score } = climb(f)
    const E = essential(A, p, f.banned)
    const at = (a: number, b: number) => a * p + b
    const times = (k: (s: number) => number) => { let v = 0; for (let s = 0; s < o.samples; s++) v += k(s * p * p); return v / o.samples }
    const strength = (a: number, b: number) => times((s) => (rows[s + at(a, b)] || rows[s + at(b, a)] ? 1 : 0))
    const toward = (a: number, b: number) => times((s) => (rows[s + at(a, b)] ? (rows[s + at(b, a)] ? 0.5 : 1) : 0))
    const parents = Array.from({ length: p }, (_, j) => Array.from({ length: p }, (_, i) => i).filter((i) => A[at(i, j)]))
    const sd = (x: Float64Array) => { const m = x.reduce((a, b) => a + b, 0) / n; return Math.sqrt(x.reduce((a, v) => a + (v - m) ** 2, 0) / (n - 1)) }
    const fits = parents.map((P, j) => (f.mixed || !P.length ? null : leastSquares([ones(n), ...P.map((i) => f.X[i])], f.X[j])))
    const arcs: Arc[] = parents.flatMap((P, j) => P.map((i, c) => {
      const s = strength(i, j)
      return { from: i, to: j, strength: s, direction: s ? toward(i, j) / s : 0, sure: !E[at(j, i)], ...(fits[j] ? { b: (fits[j].b[c + 1] * sd(f.X[i])) / sd(f.X[j]) } : {}) }
    })).sort((a, b) => b.strength - a.strength)
    return {
      names: o.variables.map((v) => v.name), kind: f.mixed ? 'categories' : 'numbers', levels: f.levels, cut: f.cut, n, excluded: data[0].length - n, samples: o.samples, seed: o.seed,
      score, empty: f.X.reduce((a, _, j) => a + localScore(f, j, []), 0), arcs,
      others: pairs(p).filter(([a, b]) => !A[at(a, b)] && !A[at(b, a)]).map(([a, b]) => ({ a, b, strength: strength(a, b) })).filter((v) => v.strength > 0.5),
      parents, first: o.roles.first ?? [], last: o.roles.last ?? [],
      ...(f.mixed ? { tables: parents.flatMap((P, to) => {
        if (!P.length) return []
        const seen = new Map<string, { given: number[]; n: number; p: number[] }>()
        for (let r = 0; r < n; r++) { const given = P.map((i) => f.X[i][r]); const key = given.join(); const row = seen.get(key) ?? { given, n: 0, p: Array<number>(f.k[to]).fill(0) }; row.n++; row.p[f.X[to][r]]++; seen.set(key, row) }
        return [{ to, rows: [...seen.values()].map((v) => ({ ...v, p: v.p.map((c) => c / v.n) })).sort((a, b) => { const i = a.given.findIndex((v, q) => v !== b.given[q]); return a.given[i] - b.given[i] }) }]
      }) } : { r2: fits.map((v, j) => (v ? 1 - v.rss / ((n - 1) * sd(f.X[j]) ** 2) : null)) }),
    }
  },
} satisfies DataCompute<ArrowsOptions, Arrows>
