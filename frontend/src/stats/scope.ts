import type { T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { answersOf, levelsOf, tick, text2r, valuesOf } from './columns.ts'
import type { DataAnalysisId } from './compute.ts'
import type { DataOptions, Only } from './types.ts'
import type { WeightOption } from './weights.ts'

/** Têm as fórmulas com peso, inteiro ou não. */
const WEIGHTED: ReadonlySet<string> = new Set(['describe', 'chart', 'reference', 'compare', 'crosstab', 'relate', 'regression'] satisfies DataAnalysisId[])
/** Olham linha por linha, ou já têm um peso próprio: repetir as linhas inventaria pessoas iguais. */
const BY_ROW: ReadonlySet<string> = new Set(['inspect', 'careless', 'types', 'clusters', 'text', 'meta', 'neural', 'series', 'causal', 'network', 'networks', 'multilevel', 'growth', 'dyads', 'special', 'lasso', 'forest', 'mapping', 'arrows', 'waves', 'synthetic'])
/** Ligam o resultado a cada linha da base, ou não são sobre pessoas. */
const WHOLE: ReadonlySet<string> = new Set(['inspect', 'careless', 'types', 'clusters', 'meta', 'survey', 'waves', 'synthetic'])
const MOST_ROWS = 300000
/** Quantos grupos cabem em uma análise repetida. */
export const MOST_GROUPS = 12

const known = (x: number | string | null): x is number => typeof x === 'number' && x > 0 && Number.isFinite(x)
const weights = (d: Dataset, column: string): number[] => {
  const c = d.columns.find((x) => x.name === column)
  return c ? valuesOf(d, c).map((x) => (known(x) ? x : 0)) : []
}
/** Pesos inteiros dizem quantas pessoas a linha representa; os outros corrigem a amostra. */
export const guessKind = (d: Dataset, column: string): 'count' | 'sample' => {
  const w = weights(d, column)
  return w.length && w.every(Number.isInteger) ? 'count' : 'sample'
}
/** Colunas que servem de peso. */
export const weightColumns = (d: Dataset): string[] => d.columns.filter((c) => {
  if (c.kind !== 'number') return false
  const v = valuesOf(d, c).filter((x): x is number => x !== null)
  return v.some((x) => x > 0) && v.every((x) => x >= 0) && v.some((x) => x !== v[0])
}).map((c) => c.name)

/** Como esta análise usa o peso escolhido para os dados. */
export function weightFor(d: Dataset, id: string): WeightOption | undefined {
  if (!d.weight || !d.columns.some((c) => c.name === d.weight!.column) || id === 'meta' || id === 'survey') return undefined
  const { column, kind } = d.weight
  if (WEIGHTED.has(id)) return { column, kind }
  const w = weights(d, column)
  const repeats = kind === 'count' && !BY_ROW.has(id) && w.every(Number.isInteger) && w.reduce((a, b) => a + b, 0) <= MOST_ROWS
  return { column, kind: repeats ? 'repeat' : 'none' }
}
/** Colunas que dividem a base em poucos grupos. */
export const splitColumns = (d: Dataset, id?: string): string[] =>
  id && WHOLE.has(id) ? [] : d.columns.filter((c) => { const n = levelsOf(d, c).length; return n > 1 && n <= MOST_GROUPS }).map((c) => c.name)
export function groupsOf(d: Dataset, column: string): Only[] {
  const c = d.columns.find((x) => x.name === column)
  const names = c && answersOf(c)
  return c ? levelsOf(d, c).map((value) => ({ column, value, label: names?.[value] ?? value })) : []
}

/** A parte da base que a análise usa, com as linhas repetidas quando o peso conta pessoas. */
export function scoped(d: Dataset, o: DataOptions): { d: Dataset; w?: number[]; at?: number[] } {
  const { only, weight } = o
  const use = weight && weight.kind !== 'none' ? weight : undefined
  if (!only && !use) return { d }
  const find = (name: string) => { const c = d.columns.find((x) => x.name === name); if (!c) throw new Error(name); return c }
  const own = only && valuesOf(d, find(only.column)).map(String)
  if (use) find(use.column)
  const w = use && weights(d, use.column)
  const at: number[] = []
  for (let r = 0; r < d.rows; r++) if ((!own || own[r] === only!.value) && (!w || w[r] > 0)) for (let k = use?.kind === 'repeat' ? w![r] : 1; k > 0; k--) at.push(r)
  const columns = d.columns.map((c) => ({ ...c, values: at.map((r) => c.values[r]) }) as typeof c)
  return { d: { ...d, rows: at.length, columns }, ...(use && use.kind !== 'repeat' ? { w: at.map((r) => w![r]) } : {}), at: at.map((r) => r + 1) }
}

/** O grupo, para o título. */
export const onlyName = (o: DataOptions): string => (o.only ? `${o.only.column} = ${o.only.label}` : '')
/** O que a análise usou da base, em frases. */
export function scopeText(o: DataOptions, t: T): string[] {
  const { only, weight } = o
  return [
    only ? t(`Só com os casos em que ${only.column} é ${only.label}.`, `Only with the cases where ${only.column} is ${only.label}.`) : '',
    !weight ? ''
      : weight.kind === 'none' ? t(`Esta análise não usa o peso (${weight.column}): cada linha conta uma vez.`, `This analysis does not use the weight (${weight.column}): each row counts once.`)
        : weight.kind === 'sample' ? t(`Casos ponderados por ${weight.column}. O número de casos é o efetivo: pesos desiguais reduzem a precisão da amostra.`, `Cases weighted by ${weight.column}. The number of cases is the effective one: unequal weights reduce the precision of the sample.`)
          : t(`Casos ponderados por ${weight.column}: cada linha conta como o número de pessoas do peso.`, `Cases weighted by ${weight.column}: each row counts as the number of people in the weight.`),
  ].filter(Boolean)
}

/** O mesmo, no tom do relatório. */
export function scopeInText(o: DataOptions, t: T): string[] {
  const { only, weight } = o
  return [
    only ? t(`Esta análise restringiu-se aos casos em que ${only.column} corresponde a ${only.label}.`, `This analysis was restricted to the cases where ${only.column} is ${only.label}.`) : '',
    !weight ? ''
      : weight.kind === 'none' ? t(`A ponderação por ${weight.column} não foi aplicada nesta análise.`, `The weighting by ${weight.column} was not applied in this analysis.`)
        : weight.kind === 'sample' ? t(`Os casos foram ponderados pelo peso amostral ${weight.column}; a inferência considerou o tamanho efetivo da amostra (aproximação de Kish), sem incorporar estratos ou conglomerados do plano amostral.`, `The cases were weighted by the sampling weight ${weight.column}; inference considered the effective sample size (Kish's approximation), without including strata or clusters of the sampling design.`)
          : t(`Os casos foram ponderados pela frequência ${weight.column}, que indica quantas observações cada linha representa.`, `The cases were weighted by the frequency ${weight.column}, which indicates how many observations each row represents.`),
  ].filter(Boolean)
}

/** Linhas de R que deixam no objeto `name` só os casos que a análise usou. Com peso sem fórmula em R, repete as linhas quando dá. */
export function scopeInR(d: Dataset, o: DataOptions, from: string, t: T): { text: string; object: string; w?: string } {
  const { only, weight } = o
  let [text, object] = ['', from]
  const name = t('usados', 'used')
  const step = (why: string, code: string) => { text += `# ${why}\n${name} <- ${code}\n`; object = name }
  if (only) {
    const c = d.columns.find((x) => x.name === only.column)
    step(onlyName(o), `${object}[which(${object}[[${text2r(only.column)}]] == ${c?.kind === 'number' ? only.value : text2r(only.value)}), ]`)
  }
  if (!weight || weight.kind === 'none') return { text, object }
  const w = `${object}[[${text2r(weight.column)}]]`
  step(t(`Só quem tem peso (${weight.column})`, `Only those with a weight (${weight.column})`), `${object}[which(${w} > 0), ]`)
  const whole = weights(d, weight.column).every(Number.isInteger)
  if (weight.kind === 'repeat' || (weight.kind === 'count' && whole)) {
    step(t('Cada linha se repete o tanto do peso', 'Each row is repeated as many times as its weight'), `${name}[rep(seq_len(nrow(${name})), ${name}[[${text2r(weight.column)}]]), ]`)
    return { text, object }
  }
  return { text, object, w: `${name}$${tick(weight.column)}` }
}
