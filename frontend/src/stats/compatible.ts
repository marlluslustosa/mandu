import type { EngineData } from '../contract/engine.ts'
import type { RRandom } from '../core/rng.ts'
import { fit, independent, leastSquares } from './fit.ts'
import { TURNS, around, normal } from './imputation.ts'
import type { Variable } from './types.ts'

/** Uma coluna que a análise explica, e os produtos que entram na equação dela. */
export interface Target { at: number; products: [number, number][] }
/** Quantos valores são tentados para cada resposta em branco. */
const TRIES = 40

/**
 * Preenchimento de acordo com o modelo, para análises com moderação (Bartlett et al., 2015).
 * O comum supõe que o efeito é igual para todos e enfraquece a moderação. Aqui cada valor é
 * sorteado pelo que a própria coluna prevê e pesado pelo que as equações da análise dizem dele.
 */
export function imputeModel(data: EngineData, variables: Variable[], rng: RRandom, targets: Target[]): number[][] | null {
  const n = data[0].length
  const blank = data.map((c) => c.flatMap((v, r) => (v === null ? [r] : [])))
  const seen = data.map((c) => c.filter((v): v is number => v !== null))
  if (seen.some((s) => s.length < 3)) return null
  const now = data.map((c, j) => Float64Array.from(c, (v) => v ?? seen[j][rng.index(seen[j].length)]))
  const exist = seen.map((s) => Float64Array.from(new Set(s)).sort())
  const kinds = exist.map((e, j) => (variables[j].levels || e.length === 2 ? [...e] : null))
  type Piece = { j: number; level?: number }
  const pieces = (j: number): Piece[] => (kinds[j] ? kinds[j].slice(1).map((level) => ({ j, level })) : [{ j }])
  const read = (p: Piece, v: number) => (p.level === undefined ? v : v === p.level ? 1 : 0)
  const value = (term: Piece[], r: number, j = -1, v = 0) => { let out = 1; for (const p of term) out *= read(p, p.j === j ? v : now[p.j][r]); return out }
  const roots = data.map((_, j) => j).filter((j) => !targets.some((t) => t.at === j))
  // Cada coluna explicada é prevista pelas de fora e pelas explicadas antes dela.
  const own = new Map<number, Piece[][]>([
    ...roots.map((j): [number, Piece[][]] => [j, roots.filter((i) => i !== j).flatMap((i) => pieces(i).map((p) => [p]))]),
    ...targets.map((t, i): [number, Piece[][]] => [t.at, [...[...roots, ...targets.slice(0, i).map((x) => x.at)].flatMap((k) => pieces(k).map((p) => [p])), ...t.products.flatMap(([a, b]) => pieces(a).flatMap((p) => pieces(b).map((q) => [p, q])))]]),
  ])
  const everyone = Array.from({ length: n }, (_, r) => r)
  const design = (terms: Piece[][]) => { const all = [[], ...terms]; const X = all.map((t) => Float64Array.from(everyone, (r) => value(t, r))); const kept = independent(X); return { terms: kept.map((i) => all[i]), X: kept.map((i) => X[i]) } }
  /** Coeficientes e erro sorteados da equação de uma coluna, com os dados como estão agora. */
  const draw = (j: number) => {
    const { terms, X } = design(own.get(j)!)
    const f = leastSquares(X, now[j])
    if (!f || !(f.rss > 0)) return null
    const df = n - X.length
    let chi = 0
    for (let i = 0; i < df; i++) chi += normal(rng) ** 2
    const s = Math.sqrt(f.rss / chi)
    return { terms, b: around(f.b, f.XX, rng, s), s, e: f.e, scale: s / Math.sqrt(f.rss / df) }
  }
  const mean = (m: { terms: Piece[][]; b: Float64Array }, r: number) => { let out = 0; for (let i = 0; i < m.b.length; i++) out += m.b[i] * value(m.terms[i], r); return out }
  const nearest = (j: number, v: number) => {
    const e = exist[j]
    let [lo, hi] = [0, e.length - 1]
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (e[m] < v) lo = m; else hi = m }
    return v - e[lo] < e[hi] - v ? e[lo] : e[hi]
  }
  for (let turn = 0; turn < TURNS; turn++) for (let j = 0; j < data.length; j++) {
    if (!blank[j].length) continue
    const after = targets.filter((t) => t.at !== j && own.get(t.at)!.some((x) => x.some((p) => p.j === j))).map((t) => {
      const m = draw(t.at)
      const moving = m ? m.terms.flatMap((x, i) => (x.some((p) => p.j === j) ? [i] : [])) : []
      return { at: t.at, m, moving, still: m ? m.terms.flatMap((_, i) => (moving.includes(i) ? [] : [i])) : [] }
    })
    if (after.some((x) => !x.m)) return null
    const pick = (r: number, tries: number[], prior?: number[]) => {
      // Só as partes com esta coluna mudam de uma tentativa para outra.
      const rest = after.map((x) => { let out = now[x.at][r]; for (const i of x.still) out -= x.m!.b[i] * value(x.m!.terms[i], r); return out })
      const w = tries.map((v, k) => after.reduce((s, x, a) => { let gap = rest[a]; for (const i of x.moving) gap -= x.m!.b[i] * value(x.m!.terms[i], r, j, v); return s - (gap / x.m!.s) ** 2 / 2 }, prior ? Math.log(prior[k]) : 0))
      const top = Math.max(...w)
      const p = w.map((v) => Math.exp(v - top))
      let u = rng.uniform() * p.reduce((s, v) => s + v, 0)
      let c = 0
      while (c < p.length - 1 && (u -= p[c]) > 0) c++
      return tries[c]
    }
    const levels = kinds[j]
    if (levels) {
      const { terms, X } = design(own.get(j)!)
      const f = fit(levels.length === 2 ? 'logistic' : 'multinomial', X, now[j].map((v) => levels.indexOf(v)), levels.length)
      const b = f && Math.max(...f.b.map(Math.abs)) < 50 ? around(f.b, f.V, rng) : null
      const plain = levels.map((v) => seen[j].filter((x) => x === v).length)
      const next = blank[j].map((r) => {
        if (!b) return pick(r, levels, plain)
        const e = [0, ...levels.slice(1).map((_, c) => terms.reduce((s, t, i) => s + b[c * terms.length + i] * value(t, r), 0))]
        const top = Math.max(...e)
        return pick(r, levels, e.map((v) => Math.exp(v - top)))
      })
      blank[j].forEach((r, i) => { now[j][r] = next[i] })
      continue
    }
    const m = draw(j)
    if (!m) return null
    const next = blank[j].map((r) => {
      const at = mean(m, r)
      const one = () => nearest(j, at + m.scale * m.e[rng.index(n)])
      return after.length ? pick(r, Array.from({ length: TRIES }, one)) : one()
    })
    blank[j].forEach((r, i) => { now[j][r] = next[i] })
  }
  return now.map((c) => [...c])
}
