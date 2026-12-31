import { chiSquareUpper } from '../core/distributions.ts'
import { ModelError } from '../core/model.ts'
import { binomialTail, interval } from './binomial.ts'
import { complete, type Asked, type DataCompute, type DataOptions } from './types.ts'

/** As mesmas pessoas, a mesma pergunta, dois momentos. */
export interface Change {
  before: string; after: string; levels: string[]; n: number; excluded: number
  /** Linha: antes. Coluna: depois. */
  counts: number[][]
  /** Quantas pessoas trocaram de resposta. */
  moved: number
  stat: number; df: number; p: number
  /** Só com duas respostas: teste binomial nos que mudaram, e a mudança na proporção da segunda resposta. */
  exact?: number
  corrected?: { stat: number; p: number }
  odds?: { value: number; low: number; high: number }
  shift?: { before: number; after: number; difference: number; low: number; high: number }
}
export const change = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, data, o: Asked<DataOptions>): Change {
    const [a, b] = ['before', 'after'].map((role) => o.variables.findIndex((v) => v.role === role))
    if (a < 0 || b < 0) throw new ModelError('variables', 'faltam variáveis')
    const name = (i: number, v: number) => o.variables[i].levels?.[v] ?? String(v)
    const rows = complete(data, [a, b])
    const [x, y] = [rows.map((r) => name(a, data[a][r]!)), rows.map((r) => name(b, data[b][r]!))]
    // A ordem é a das categorias de cada coluna; a resposta que só existe em uma delas também conta.
    const order = [a, b].flatMap((i) => o.variables[i].levels ?? [...new Set(rows.map((r) => data[i][r]!))].sort((p, q) => p - q).map(String))
    const levels = [...new Set(order)].filter((l) => x.includes(l) || y.includes(l))
    if (levels.every((l) => !Number.isNaN(Number(l)))) levels.sort((p, q) => Number(p) - Number(q))
    const k = levels.length
    if (k < 2) throw new ModelError('zeroVariance', o.variables[a].name)
    const at = new Map(levels.map((l, i) => [l, i]))
    const counts = levels.map(() => levels.map(() => 0))
    x.forEach((l, i) => counts[at.get(l)!][at.get(y[i])!]++)
    let [stat, df, moved] = [0, 0, 0]
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const s = counts[i][j] + counts[j][i]
      if (!s) continue
      moved += s; df++
      stat += (counts[i][j] - counts[j][i]) ** 2 / s
    }
    const n = rows.length
    // A conta usa os códigos; o nome da resposta entra só no resultado.
    const names = { ...o.variables[a].names, ...o.variables[b].names }
    const base = { before: o.variables[a].name, after: o.variables[b].name, levels: levels.map((l) => names[l] ?? l), n, excluded: data[a].length - n, counts, moved, stat, df, p: df ? chiSquareUpper(stat, df) : 1 }
    if (k > 2) return base
    const [gain, loss] = [counts[0][1], counts[1][0]]
    const [p1, p2] = [(counts[1][0] + counts[1][1]) / n, (counts[0][1] + counts[1][1]) / n]
    const difference = p2 - p1
    const se = Math.sqrt(Math.max(0, moved - (gain - loss) ** 2 / n)) / n
    const least = Math.max(0, Math.abs(gain - loss) - 1) ** 2 / (moved || 1)
    // A razão entre quem ganhou e quem perdeu vem da proporção binomial entre os que mudaram.
    const [low, high] = moved ? interval(gain, moved) : [0, 1]
    const ratio = (q: number) => (q >= 1 ? Infinity : q / (1 - q))
    return {
      ...base, exact: moved ? Math.min(1, 2 * binomialTail(Math.min(gain, loss), moved)) : 1, corrected: { stat: least, p: moved ? chiSquareUpper(least, 1) : 1 },
      ...(gain && loss ? { odds: { value: gain / loss, low: ratio(low), high: ratio(high) } } : {}),
      shift: { before: p1, after: p2, difference, low: difference - 1.959963984540054 * se, high: difference + 1.959963984540054 * se },
    }
  },
} satisfies DataCompute<DataOptions, Change>
