import { chiSquareUpper } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { complete, type Asked, type DataCompute, type DataOptions } from './types.ts'

export interface LoglinearOptions extends DataOptions {
  /** `search` tira do modelo completo o que não faz falta; `pairs` fica com todas as ligações de dois em dois. */
  model: 'search' | 'pairs' | 'none'
}
/** Um termo é a lista das variáveis que ele liga. */
export type Term = number[]
export interface LogFit { terms: Term[]; g2: number; x2: number; df: number; p: number }
export interface Loglinear {
  names: string[]; levels: string[][]; n: number; excluded: number; search: boolean
  /** Ajuste com todas as ligações de até 1, 2, 3… variáveis. */
  orders: { order: number; g2: number; df: number; p: number; /** O que se perde ao tirar as ligações desta ordem. */ lost: number; lostDf: number; lostP: number }[]
  /** Termos retirados, na ordem. */
  removed: { term: Term; g2: number; df: number; p: number }[]
  final: LogFit
  /** Ligações do modelo final, com o que se perde sem cada uma. Só as maiores podem ser testadas. */
  links: { term: Term; g2?: number; df?: number; p?: number }[]
  /** Razão de chances de cada par de variáveis com duas respostas, com as outras mantidas iguais. */
  odds: { a: number; b: number; value: number }[]
  cells: { at: number[]; observed: number; expected: number; residual: number }[]
  /** Parte das combinações com menos de 5 casos esperados. */
  small: number
  empty: number
}

const subsets = (v: Term): Term[] => v.reduce<Term[]>((all, x) => [...all, ...all.map((s) => [...s, x])], [[]])
const inside = (a: Term, b: Term) => a.every((x) => b.includes(x))
const same = (a: Term, b: Term) => a.length === b.length && inside(a, b)
/** Só os maiores: os contidos em outro já vêm juntos. */
const maximal = (terms: Term[]) => terms.filter((a) => !terms.some((b) => b.length > a.length && inside(a, b)))

export function table(dims: number[], rows: number[][]): Float64Array {
  const T = new Float64Array(dims.reduce((a, b) => a * b, 1))
  for (const r of rows) T[r.reduce((a, v, i) => a * dims[i] + v, 0)]++
  return T
}
const place = (cell: number, dims: number[]): number[] => { const at = dims.map(() => 0); for (let i = dims.length - 1; i >= 0; i--) { at[i] = cell % dims[i]; cell = Math.floor(cell / dims[i]) } return at }

/** Ajuste proporcional iterativo: a tabela esperada que repete as margens pedidas. */
export function adjust(T: Float64Array, dims: number[], margins: Term[]): Float64Array {
  const E = new Float64Array(T.length).fill(1)
  const maps = margins.map((m) => {
    const map = Int32Array.from(T, (_, c) => { const at = place(c, dims); return m.reduce((a, i) => a * dims[i] + at[i], 0) })
    const want = new Float64Array(m.reduce((a, i) => a * dims[i], 1))
    T.forEach((v, c) => { want[map[c]] += v })
    return { map, want }
  })
  for (let it = 0; it < 2000; it++) {
    let worst = 0
    for (const { map, want } of maps) {
      const have = new Float64Array(want.length)
      E.forEach((v, c) => { have[map[c]] += v })
      for (let i = 0; i < want.length; i++) worst = Math.max(worst, Math.abs(want[i] - have[i]))
      for (let c = 0; c < E.length; c++) E[c] = have[map[c]] ? (E[c] * want[map[c]]) / have[map[c]] : 0
    }
    if (worst < 1e-9) break
  }
  return E
}
export function logFit(T: Float64Array, dims: number[], margins: Term[]): LogFit & { E: Float64Array } {
  const E = adjust(T, dims, margins)
  let [g2, x2] = [0, 0]
  T.forEach((o, c) => { if (E[c] > 0) x2 += (o - E[c]) ** 2 / E[c]; if (o > 0) g2 += 2 * o * Math.log(o / E[c]) })
  g2 = Math.max(0, g2)
  const terms = new Map(margins.flatMap(subsets).map((s) => [[...s].sort((a, b) => a - b).join(), s]))
  const used = [...terms.values()].reduce((a, s) => a + s.reduce((k, i) => k * (dims[i] - 1), 1), 0)
  const df = T.length - used
  return { terms: margins, g2, x2, df, p: df > 0 ? chiSquareUpper(g2, df) : 1, E }
}

export const loglinear = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<LoglinearOptions>): Loglinear {
    const rows = complete(data)
    const q = data.length
    if (q < 2) throw new ModelError('variables', 'faltam variáveis')
    if (rows.length < 10) throw new ModelError('tooFewRows', '')
    const seen = data.map((c) => [...new Set(rows.map((r) => c[r]!))].sort((a, b) => a - b))
    const flat = seen.findIndex((s) => s.length < 2)
    if (flat >= 0) throw new ModelError('zeroVariance', o.variables[flat].name)
    const dims = seen.map((s) => s.length)
    const code = seen.map((s) => new Map(s.map((v, i) => [v, i])))
    const T = table(dims, rows.map((r) => data.map((c, i) => code[i].get(c[r]!)!)))
    const every = subsets(dims.map((_, i) => i)).filter((s) => s.length)
    const upTo = (k: number) => maximal(every.filter((s) => s.length <= k))
    const by = dims.map((_, i) => logFit(T, dims, upTo(i + 1)))
    const orders = by.map(({ g2, df, p }, i) => {
      const before = i ? by[i - 1] : { g2: T.reduce((a, v) => a + (v ? 2 * v * Math.log((v * T.length) / rows.length) : 0), 0), df: T.length - 1 }
      const [lost, lostDf] = [Math.max(0, before.g2 - g2), before.df - df]
      return { order: i + 1, g2, df, p, lost, lostDf, lostP: chiSquareUpper(lost, lostDf) }
    })
    // Hierárquico: só sai um termo que não faz parte de outro maior. Os efeitos de uma variável ficam sempre.
    const drop = (terms: Term[], t: Term) => { const left = every.filter((s) => terms.some((m) => inside(s, m)) && !same(s, t)); return maximal(left) }
    const test = (terms: Term[], now: LogFit, t: Term) => { const f = logFit(T, dims, drop(terms, t)); const [g2, df] = [Math.max(0, f.g2 - now.g2), f.df - now.df]; return { term: t, g2, df, p: chiSquareUpper(g2, df) } }
    let terms = o.model === 'pairs' ? upTo(2) : o.model === 'none' ? upTo(1) : upTo(q)
    const removed: Loglinear['removed'] = []
    let now = logFit(T, dims, terms)
    let tests = terms.filter((m) => m.length > 1).map((m) => test(terms, now, m))
    while (o.model === 'search' && tests.length) {
      const weak = tests.reduce((a, b) => (b.p > a.p ? b : a))
      if (weak.p <= 0.05) break
      removed.push(weak)
      terms = drop(terms, weak.term)
      now = logFit(T, dims, terms)
      tests = terms.filter((m) => m.length > 1).map((m) => test(terms, now, m))
    }
    const { E, ...final } = now
    const links = every.filter((s) => s.length > 1 && terms.some((m) => inside(s, m))).sort((a, b) => b.length - a.length || a[0] - b[0] || a[1] - b[1]).map((term) => tests.find((x) => same(x.term, term)) ?? { term })
    const pairs = every.filter((s) => s.length === 2 && dims[s[0]] === 2 && dims[s[1]] === 2 && terms.some((m) => same(m, s)))
    return {
      names: o.variables.map((v) => v.name), levels: seen.map((s, i) => s.map((v) => o.variables[i].levels?.[v] ?? String(v))), n: rows.length, excluded: data[0].length - rows.length, search: o.model === 'search',
      orders, removed, final, links,
      odds: pairs.map(([a, b]) => {
        const cell = (x: number, y: number) => { for (const other of [0, 1]) { const v = dims.map((_, i) => (i === a ? x : i === b ? y : Math.min(other, dims[i] - 1))); const e = E[v.reduce((s, k, i) => s * dims[i] + k, 0)]; if (e > 0) return e } return 0 }
        return { a, b, value: (cell(0, 0) * cell(1, 1)) / (cell(0, 1) * cell(1, 0)) }
      }).filter((x) => Number.isFinite(x.value) && x.value > 0),
      cells: Array.from(T, (observed, c) => ({ at: place(c, dims), observed, expected: E[c], residual: E[c] > 0 ? (observed - E[c]) / Math.sqrt(E[c]) : 0 })),
      small: E.reduce((a, v) => a + (v < 5 ? 1 : 0), 0) / E.length, empty: T.reduce((a, v) => a + (v ? 0 : 1), 0),
    }
  },
} satisfies DataCompute<LoglinearOptions, Loglinear>
