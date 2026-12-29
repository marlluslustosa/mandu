import { chiSquareUpper } from '../core/distributions.ts'
import { choleskyInverse } from '../core/covariance.ts'
import { ModelError } from '../core/model.ts'
import { RRandom } from '../core/rng.ts'
import { complete, type DataCompute, type DataOptions } from './types.ts'

export interface CarelessOptions extends DataOptions {
  /** Consistência abaixo deste valor é um indício, em centésimos. */
  cut: number
  /** Divisões sorteadas de cada escala. */
  splits: number
  seed: number
  /** Escala de cada pergunta, quando o modelo aberto diz. As outras saem do nome. */
  blocks?: Record<string, string>
}
export interface Person {
  /** Linha dos dados, a partir de 1. */
  row: number
  /** Consistência pessoal reamostrada; nula quando não dá para calcular. */
  resampled: number | null
  /** A mesma conta com uma divisão só, de perguntas ímpares e pares. */
  evenOdd: number | null
  /** Correlação entre perguntas quase iguais, na mesma pessoa. */
  twins: number | null
  /** Distância de Mahalanobis ao quadrado e o seu valor-p. */
  distance: number | null
  p: number | null
  /** Maior sequência de respostas iguais. */
  run: number
  /** Desvio-padrão das próprias respostas. */
  spread: number
  /** Indícios: incoerente, distante das outras pessoas, tudo igual. */
  incoherent: boolean
  far: boolean
  flat: boolean
}
export type IndexId = 'resampled' | 'evenOdd' | 'distance' | 'twins' | 'run' | 'spread'
/** O acerto de um índice quando se sabe quem respondeu sem atenção. */
export interface Accuracy {
  id: IndexId
  /** Área sob a curva ROC: 1 separa todos, 0,5 é o acaso. */
  area: number
  /** Parte dos desatentos encontrada quando 5% dos atentos são apontados por engano. */
  found: number
  /** Valor do índice nesse ponto. */
  cut: number
  n: number
}
export interface Careless {
  n: number
  items: number
  /** Só as escalas com duas perguntas ou mais entram na consistência. */
  scales: { name: string; items: string[] }[]
  /** Perguntas que andam ao contrário das outras da escala, desviradas antes da conta. */
  reversed: string[]
  cut: number
  splits: number
  seed: number
  /** Pares de perguntas quase iguais. */
  pairs: number
  /** Quantas pessoas têm cada índice calculado. */
  measured: { resampled: number; distance: number }
  /** Sem nenhum indício, a pessoa não aparece aqui. */
  suspects: Person[]
  /** Todas as consistências, para o gráfico. */
  values: number[]
  /** Coluna que diz quem respondeu sem atenção: quem são, o que o programa apontou e o acerto de cada índice. */
  known?: { level: string; careless: number; attentive: number; hits: number; alarms: number; accuracy: Accuracy[] }
  /** Quantos indícios tem cada linha, em sequências [valor, repetições]. */
  runs: [number, number][]
}

/** `cusl_1` é da escala `cusl`; `A3`, da escala `A`. Sem número no fim, a pergunta fica sozinha. */
export const scaleOf = (name: string): string => { const k = name.replace(/[\s._\-:]*\d+\s*[a-zA-Z]?$/, ''); return k && k !== name ? k : name }
export function scalesOf(items: string[], blocks?: Record<string, string>): { name: string; items: string[] }[] {
  const groups = new Map<string, string[]>()
  for (const i of items) { const k = blocks && Object.hasOwn(blocks, i) ? blocks[i] : scaleOf(i); groups.set(k, [...(groups.get(k) ?? []), i]) }
  const found = [...groups].filter(([, v]) => v.length > 1).map(([name, v]) => ({ name, items: v }))
  // Todas com o mesmo começo, como Q1 a Q40, é numeração, e não uma escala só.
  return !blocks && found.length === 1 && found[0].items.length === items.length ? [] : found
}
/** Com menos de três escalas não há correlação a fazer. */
export const LEAST_SCALES = 3
const LEAST_PAIRS = 3
const RARE = 0.001

type Column = (number | null)[]
/** Correlação só com os pares completos; nula sem variação. */
function correlation(a: ArrayLike<number>, b: ArrayLike<number>, least: number): number | null {
  let [n, ma, mb] = [0, 0, 0]
  for (let i = 0; i < a.length; i++) if (!Number.isNaN(a[i]) && !Number.isNaN(b[i])) { n++; ma += a[i]; mb += b[i] }
  if (n < least) return null
  ma /= n; mb /= n
  let [aa, bb, ab] = [0, 0, 0]
  for (let i = 0; i < a.length; i++) if (!Number.isNaN(a[i]) && !Number.isNaN(b[i])) { aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; ab += (a[i] - ma) * (b[i] - mb) }
  return aa > 1e-10 && bb > 1e-10 ? Math.max(-1, Math.min(1, ab / Math.sqrt(aa * bb))) : null
}
/** Spearman-Brown, com o piso de −1 usado na literatura. */
const corrected = (r: number | null) => (r === null ? null : r <= -1 + 1e-12 ? -1 : Math.max(-1, (2 * r) / (1 + r)))

/** Inverte, dentro da escala, o que tem correlação negativa com o resto; a maioria manda. */
function flipped(columns: Column[]): boolean[] {
  const k = columns.length
  const plain = columns.map((c) => Float64Array.from(c, (v) => v ?? NaN))
  const R = plain.map((a) => plain.map((b) => correlation(a, b, 3) ?? 0))
  const sign = Array<number>(k).fill(1)
  for (let round = 0; round < 10 * k; round++) {
    const pull = sign.map((s, i) => s * R[i].reduce((sum, r, j) => (j === i ? sum : sum + r * sign[j]), 0))
    const worst = pull.indexOf(Math.min(...pull))
    if (pull[worst] >= -1e-12) break
    sign[worst] *= -1
  }
  const minus = sign.filter((s) => s < 0).length
  const turn = 2 * minus > k || (2 * minus === k && sign[0] < 0) ? 1 : -1
  return sign.map((s) => s === turn)
}

/** Quanto mais alto o valor, mais suspeito. Empate conta meio. */
export function accuracyOf(id: IndexId, score: (number | null)[], careless: (boolean | null)[], sign: 1 | -1): Accuracy | null {
  const at = score.flatMap((v, i) => (v === null || careless[i] === null ? [] : [{ v: sign * v, bad: careless[i]! }]))
  const [bad, good] = [at.filter((x) => x.bad).map((x) => x.v), at.filter((x) => !x.bad).map((x) => x.v).sort((a, b) => a - b)]
  if (bad.length < 2 || good.length < 2) return null
  let wins = 0
  for (const b of bad) for (const g of good) wins += b > g ? 1 : b === g ? 0.5 : 0
  // O menor corte que ainda deixa no máximo 5% dos atentos acima dele.
  const limit = good[good.length - 1 - Math.floor(0.05 * good.length)]
  return { id, area: wins / (bad.length * good.length), found: bad.filter((b) => b > limit).length / bad.length, cut: sign * limit, n: at.length }
}

export const careless = {
  total: () => 1,
  chunk: () => new Float64Array(1),
  finish(_spec, all, o): Careless {
    const picked = o.variables.flatMap((v, i) => (v.role === 'items' ? [i] : []))
    const names = picked.map((i) => o.variables[i].name)
    const data = picked.map((i) => all[i])
    const p = data.length
    if (p < 2) throw new ModelError('variables', 'faltam variáveis')
    const n = data[0].length
    const known = data.map((c) => c.filter((v): v is number => v !== null))
    known.forEach((v, i) => { if (v.length < 3) throw new ModelError('tooFewRows', names[i]); if (Math.min(...v) === Math.max(...v)) throw new ModelError('zeroVariance', names[i]) })

    // ------------------------------------------------ escalas, com as perguntas no mesmo sentido e na mesma faixa
    const scales = scalesOf(names, o.blocks)
    const own = scales.map((s) => s.items.map((i) => names.indexOf(i)))
    const range = own.map((c) => [Math.min(...c.flatMap((i) => known[i])), Math.max(...c.flatMap((i) => known[i]))])
    const [low, high] = [Math.min(...range.map((r) => r[0])), Math.max(...range.map((r) => r[1]))]
    const reversed: string[] = []
    const ready = own.map((c, s) => {
      const flip = flipped(c.map((i) => data[i]))
      // Uma escala de 1 a 7 em que ninguém marcou 1 continua de 1 a 7; uma de 1 a 5 entre outras de 1 a 7 é outra faixa.
      const [a, b] = range[s][1] - range[s][0] >= 0.75 * (high - low) ? [low, high] : range[s]
      return c.map((i, k) => { if (flip[k]) reversed.push(names[i]); return Float64Array.from(data[i], (v) => (v === null ? NaN : flip[k] ? (b - v) / (b - a) : (v - a) / (b - a))) })
    })
    const mean = (columns: Float64Array[], pick: ArrayLike<number>, from: number, to: number, r: number) => {
      let [sum, m] = [0, 0]
      for (let k = from; k < to; k++) { const v = columns[pick[k]][r]; if (!Number.isNaN(v)) { sum += v; m++ } }
      return m ? sum / m : NaN
    }
    const enough = scales.length >= LEAST_SCALES
    /** Uma divisão: em cada escala, as `ceil(k/2)` primeiras da ordem contra o resto. */
    const split = (orders: ArrayLike<number>[]): (number | null)[] => {
      const [a, b] = [new Float64Array(scales.length), new Float64Array(scales.length)]
      return Array.from({ length: n }, (_, r) => {
        ready.forEach((c, s) => { const half = Math.ceil(c.length / 2); a[s] = mean(c, orders[s], 0, half, r); b[s] = mean(c, orders[s], half, c.length, r) })
        return corrected(correlation(a, b, LEAST_SCALES))
      })
    }
    const evenOdd = enough ? split(ready.map((c) => { const k = c.map((_, i) => i); return [...k.filter((i) => i % 2 === 0), ...k.filter((i) => i % 2)] })) : Array<null>(n).fill(null)
    const [sum, count] = [new Float64Array(n), new Int32Array(n)]
    if (enough) {
      const rng = new RRandom(o.seed)
      for (let k = 0; k < o.splits; k++) split(ready.map((c) => rng.permutation(c.length))).forEach((v, r) => { if (v !== null) { sum[r] += v; count[r]++ } })
    }
    const resampled = Array.from(sum, (v, r) => (count[r] ? v / count[r] : null))

    // ------------------------------------------------ perguntas quase iguais
    const plain = data.map((c) => Float64Array.from(c, (v) => v ?? NaN))
    const pairs: [number, number][] = []
    for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) if ((correlation(plain[i], plain[j], 3) ?? 0) > 0.6) pairs.push([i, j])
    const twins = Array.from({ length: n }, (_, r) => (pairs.length < LEAST_PAIRS ? null : correlation(pairs.map(([i]) => plain[i][r]), pairs.map(([, j]) => plain[j][r]), LEAST_PAIRS)))

    // ------------------------------------------------ distância das outras pessoas
    const rows = complete(data)
    const distance = Array<number | null>(n).fill(null)
    if (rows.length > p + 1) {
      const m = data.map((c) => rows.reduce((s, r) => s + c[r]!, 0) / rows.length)
      const S = new Float64Array(p * p)
      for (const r of rows) for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) S[i * p + j] += ((data[i][r]! - m[i]) * (data[j][r]! - m[j])) / (rows.length - 1)
      const inv = choleskyInverse(S, p)?.inverse
      if (inv) for (const r of rows) { let d = 0; for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) d += (data[i][r]! - m[i]) * inv[i * p + j] * (data[j][r]! - m[j]); distance[r] = d }
    }

    // ------------------------------------------------ cada pessoa
    const people = Array.from({ length: n }, (_, r): Person => {
      const v = data.map((c) => c[r])
      const said = v.filter((x): x is number => x !== null)
      let [run, now] = [0, 0]
      v.forEach((x, i) => { now = x !== null && i && x === v[i - 1] ? now + 1 : x === null ? 0 : 1; run = Math.max(run, now) })
      const m = said.reduce((a, b) => a + b, 0) / said.length
      const chance = distance[r] === null ? null : chiSquareUpper(distance[r]!, p)
      return {
        row: r + 1, resampled: resampled[r], evenOdd: evenOdd[r], twins: twins[r], distance: distance[r], p: chance, run,
        spread: said.length > 1 ? Math.sqrt(said.reduce((a, x) => a + (x - m) ** 2, 0) / (said.length - 1)) : 0,
        incoherent: resampled[r] !== null && resampled[r]! < o.cut / 100, far: chance !== null && chance < RARE, flat: said.length === p && p >= 5 && said.every((x) => x === said[0]),
      }
    })
    const signs = people.map((x) => Number(x.incoherent) + Number(x.far) + Number(x.flat))
    const runs: [number, number][] = []
    for (const s of signs) if (runs.at(-1)?.[0] === s) runs.at(-1)![1]++; else runs.push([s, 1])
    const out: Careless = {
      n, items: p, scales, reversed, cut: o.cut / 100, splits: o.splits, seed: o.seed, pairs: pairs.length,
      measured: { resampled: resampled.filter((v) => v !== null).length, distance: distance.filter((v) => v !== null).length },
      suspects: people.filter((_, i) => signs[i]).sort((a, b) => signs[b.row - 1] - signs[a.row - 1] || Number(b.flat) - Number(a.flat) || (a.resampled ?? 2) - (b.resampled ?? 2) || a.row - b.row),
      values: resampled.filter((v) => v !== null), runs,
    }

    // ------------------------------------------------ o acerto, quando a resposta certa é conhecida
    const at = o.variables.findIndex((v) => v.role === 'check')
    if (at >= 0) {
      const v = all[at]
      const levels = [...new Set(v.filter((x): x is number => x !== null))].sort((a, b) => a - b)
      if (levels.length !== 2) throw new ModelError('variables', o.variables[at].name)
      const size = levels.map((l) => v.filter((x) => x === l).length)
      // Os desatentos são o grupo menor.
      const bad = size[0] < size[1] ? 0 : 1
      const truth = v.map((x) => (x === null ? null : x === levels[bad]))
      const list = [
        accuracyOf('resampled', resampled, truth, -1), accuracyOf('evenOdd', evenOdd, truth, -1), accuracyOf('distance', distance, truth, 1),
        accuracyOf('twins', twins, truth, -1), accuracyOf('run', people.map((x) => x.run), truth, 1), accuracyOf('spread', people.map((x) => x.spread), truth, -1),
      ]
      out.known = {
        level: o.variables[at].levels?.[levels[bad]] ?? String(levels[bad]), careless: size[bad], attentive: size[1 - bad],
        hits: signs.filter((s, i) => s && truth[i]).length, alarms: signs.filter((s, i) => s && truth[i] === false).length, accuracy: list.filter((x) => x !== null),
      }
    }
    return out
  },
} satisfies DataCompute<CarelessOptions, Careless>
