import { chiSquareUpper } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { eigenSorted } from './factor.ts'
import { complete, shownAs, type Asked, type DataCompute, type DataOptions } from './types.ts'

/** `pair`: as respostas de duas perguntas. `many`: as de várias. `cases`: os próprios casos, pelas distâncias. */
export interface MappingOptions extends DataOptions { map: 'pair' | 'many' | 'cases'; distance: 'euclid' | 'city' | 'ready' }
export interface Spot {
  name: string; /** De que pergunta vem. */ group: string
  /** Parte dos casos. */
  mass?: number
  at: number[]
  /** Quanto cada dimensão do mapa deve a este ponto, e quanto do ponto o mapa mostra. */
  share?: number[]; shown?: number
}
export interface Mapping {
  map: MappingOptions['map']; names: string[]; distance: MappingOptions['distance']
  n: number; excluded: number
  /** Variação em cada dimensão e a parte que ela representa. */
  roots: { value: number; share: number }[]
  spots: Spot[]
  test?: { stat: number; df: number; p: number }
  /** Só nos casos: quanto as distâncias do mapa se afastam das verdadeiras. */
  stress?: number
  few?: boolean
}
/** Casos em um mapa de distâncias: acima disso, o desenho vira uma nuvem e a conta pesa. */
export const MOST_CASES = 300
/** Sinal fixo: o ponto mais afastado de cada dimensão fica do lado positivo. */
const facing = (v: number[]) => (v.reduce((a, x) => (Math.abs(x) > Math.abs(a) + 1e-12 ? x : a), 0) < 0 ? -1 : 1)

export function correspondence(N: number[][]): { roots: number[]; rows: number[][]; cols: number[][]; r: number[]; c: number[] } {
  const total = N.flat().reduce((a, b) => a + b, 0)
  const r = N.map((x) => x.reduce((a, b) => a + b, 0) / total)
  const c = N[0].map((_, j) => N.reduce((a, x) => a + x[j], 0) / total)
  const S = N.map((x, i) => x.map((v, j) => (v / total - r[i] * c[j]) / Math.sqrt(r[i] * c[j])))
  const q = c.length
  const { values, vectors } = eigenSorted(Float64Array.from({ length: q * q }, (_, k) => S.reduce((a, x) => a + x[Math.floor(k / q)] * x[k % q], 0)), q)
  const d = values.flatMap((v, k) => (v > 1e-10 && k < Math.min(N.length, q) ? [k] : []))
  const cols = d.map((k) => { const v = vectors[k].map((x, j) => (x * Math.sqrt(values[k])) / Math.sqrt(c[j])); const s = facing(v); return v.map((x) => x * s) })
  // Linhas pela transição: a média das colunas, pelo perfil da linha.
  const rows = d.map((k, z) => N.map((x, i) => x.reduce((a, v, j) => a + (v / total / r[i]) * cols[z][j], 0) / Math.sqrt(values[k])))
  return { roots: d.map((k) => values[k]), rows, cols, r, c }
}
/** Torgerson (1952): coordenadas cujas distâncias imitam as de `D`. */
export function classical(D: Float64Array, n: number): { values: number[]; at: number[][] } {
  const sq = D.map((v) => (v * v) / -2)
  const row = Array.from({ length: n }, (_, i) => { let s = 0; for (let j = 0; j < n; j++) s += sq[i * n + j]; return s / n })
  const all = row.reduce((a, b) => a + b, 0) / n
  const { values, vectors } = eigenSorted(sq.map((v, k) => v - row[Math.floor(k / n)] - row[k % n] + all), n)
  return { values, at: [0, 1].map((k) => { const s = facing(vectors[k]); return vectors[k].map((x) => s * x * Math.sqrt(Math.max(0, values[k]))) }) }
}
export const mapping = {
  total: () => 0,
  chunk: () => new Float64Array(0),
  finish(_spec, data, o: Asked<MappingOptions>): Mapping {
    const label = o.variables.findIndex((v) => v.role === 'label')
    const use = o.variables.map((_, i) => i).filter((i) => i !== label)
    const at = complete(data, use)
    const base = { map: o.map, names: use.map((i) => o.variables[i].name), distance: o.distance, n: at.length, excluded: data[0].length - at.length }
    if (o.map === 'cases') {
      const n = at.length
      if (n < 4) throw new ModelError('tooFewRows', '')
      if (n > MOST_CASES) throw new ModelError('manyCases', String(MOST_CASES))
      let D: Float64Array
      if (o.distance === 'ready') {
        if (use.length !== n) throw new ModelError('notSquare', '')
        const raw = (i: number, j: number) => data[use[j]][at[i]]!
        D = Float64Array.from({ length: n * n }, (_, k) => { const [i, j] = [Math.floor(k / n), k % n]; if (raw(i, i) !== 0 || raw(i, j) < 0 || Math.abs(raw(i, j) - raw(j, i)) > 1e-6 * (1 + raw(i, j))) throw new ModelError('notSquare', ''); return raw(i, j) })
      } else {
        // Em desvios-padrão: sem isso, a coluna de números maiores mandaria sozinha.
        const Z = use.map((c) => { const x = at.map((r) => data[c][r]!); const m = x.reduce((a, b) => a + b, 0) / n; const s = Math.sqrt(x.reduce((a, v) => a + (v - m) ** 2, 0) / (n - 1)); if (!(s > 0)) throw new ModelError('zeroVariance', o.variables[c].name); return x.map((v) => (v - m) / s) })
        D = Float64Array.from({ length: n * n }, (_, k) => { const [i, j] = [Math.floor(k / n), k % n]; const d = Z.map((z) => Math.abs(z[i] - z[j])); return o.distance === 'city' ? d.reduce((a, b) => a + b, 0) : Math.sqrt(d.reduce((a, b) => a + b * b, 0)) })
      }
      const { values, at: xy } = classical(D, n)
      if (!(values[1] > 1e-9 * values[0])) throw new ModelError('singular', '')
      const whole = values.reduce((a, b) => a + Math.abs(b), 0)
      let [off, all] = [0, 0]
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(xy[0][i] - xy[0][j], xy[1][i] - xy[1][j]); off += (d - D[i * n + j]) ** 2; all += D[i * n + j] ** 2 }
      const name = (i: number) => { const v = label < 0 ? null : data[label][at[i]]; return v === null ? (o.distance === 'ready' ? base.names[i] : String((o.at?.[at[i]] ?? at[i] + 1))) : shownAs(o.variables[label], v) }
      return { ...base, roots: values.filter((v) => v > 1e-9 * values[0]).slice(0, 10).map((value) => ({ value, share: value / whole })), spots: at.map((_, i) => ({ name: name(i), group: '', at: [xy[0][i], xy[1][i]] })), stress: Math.sqrt(off / all) }
    }
    const codes = use.map((i) => { const x = at.map((r) => data[i][r]!); const seen = [...new Set(x)].sort((a, b) => a - b); if (seen.length < 2) throw new ModelError('zeroVariance', o.variables[i].name); return { x: x.map((v) => seen.indexOf(v)), levels: seen.map((v) => shownAs(o.variables[i], v)) } })
    if (o.map === 'pair') {
      const [A, B] = codes
      if (Math.min(A.levels.length, B.levels.length) < 3) throw new ModelError('threeLevels', '')
      const N = A.levels.map(() => Array<number>(B.levels.length).fill(0))
      A.x.forEach((v, r) => N[v][B.x[r]]++)
      const m = correspondence(N)
      const whole = m.roots.reduce((a, b) => a + b, 0)
      const spots = [[A, m.rows, m.r, 0], [B, m.cols, m.c, 1]] as const
      const df = (A.levels.length - 1) * (B.levels.length - 1)
      const stat = whole * at.length
      return {
        ...base, roots: m.roots.map((value) => ({ value, share: value / whole })), test: { stat, df, p: chiSquareUpper(stat, df) },
        spots: spots.flatMap(([v, xy, mass, k]) => v.levels.map((name, i) => { const d = xy.reduce((a, x) => a + x[i] ** 2, 0); return { name, group: base.names[k], mass: mass[i], at: [xy[0][i], xy[1][i]], share: [0, 1].map((z) => (mass[i] * xy[z][i] ** 2) / m.roots[z]), shown: (xy[0][i] ** 2 + xy[1][i] ** 2) / d } })),
      }
    }
    // Várias perguntas: uma coluna de 0 e 1 por resposta. Basta a tabela de todas contra todas.
    const Q = codes.length
    const names = codes.flatMap((v, k) => v.levels.map((name) => ({ name, group: base.names[k] })))
    const start = codes.map((_, k) => codes.slice(0, k).reduce((a, v) => a + v.levels.length, 0))
    const J = names.length
    const B = Array.from({ length: J }, () => Array<number>(J).fill(0))
    for (let r = 0; r < at.length; r++) for (let a = 0; a < Q; a++) for (let b = 0; b < Q; b++) B[start[a] + codes[a].x[r]][start[b] + codes[b].x[r]]++
    const m = correspondence(B)
    // Variação da tabela de 0 e 1 é a raiz da desta. A parte de cada dimensão segue a correção de Benzécri, com o total de Greenacre.
    const roots = m.roots.map(Math.sqrt)
    const fixed = roots.map((v) => (v > 1 / Q ? ((Q / (Q - 1)) * (v - 1 / Q)) ** 2 : 0))
    const whole = (Q / (Q - 1)) * (m.roots.reduce((a, b) => a + b, 0) - (J - Q) / (Q * Q))
    if (roots.length < 2) throw new ModelError('singular', '')
    return {
      ...base, roots: roots.map((value, i) => ({ value, share: Math.min(1, fixed[i] / whole) })),
      spots: names.map(({ name, group }, i) => { const xy = [0, 1].map((z) => m.cols[z][i] / Math.sqrt(roots[z])); const d = at.length / B[i][i] - 1; return { name, group, mass: B[i][i] / at.length, at: xy, share: [0, 1].map((z) => (m.c[i] * xy[z] ** 2) / roots[z]), shown: (xy[0] ** 2 + xy[1] ** 2) / d } }),
      few: names.some((_, i) => B[i][i] < 5),
    }
  },
} satisfies DataCompute<MappingOptions, Mapping>
