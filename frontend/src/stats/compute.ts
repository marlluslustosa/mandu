import { analysisIds, computeOf, type AnalysisId, type Compute } from '../analyses/compute.ts'
import { change } from './change.ts'
import { clusters } from './clusters.ts'
import { reference } from './reference.ts'
import { loglinear } from './loglinear.ts'
import { neural } from './neural.ts'
import { rules } from './rules.ts'
import { roc, survival } from './clinic.ts'
import { compare, repeated } from './compare.ts'
import { canonical, discriminant } from './discriminant.ts'
import { factor, reliability } from './factor.ts'
import { asks, withCopies } from './filled.ts'
import { inspect } from './inspect.ts'
import { careless } from './careless.ts'
import { process } from './process.ts'
import { regression } from './regression.ts'
import { agreement, crosstab, relate } from './relate.ts'
import { meta } from './meta.ts'
import { special } from './special.ts'
import { survey } from './survey.ts'
import { arrows } from './arrows.ts'
import { forest } from './forest.ts'
import { lasso } from './lasso.ts'
import { mapping } from './mapping.ts'
import { risk } from './risk.ts'
import { synthetic } from './synthetic.ts'
import { staggered } from './waves.ts'
import { series } from './series.ts'
import { causal, did } from './causal.ts'
import { dyads, surface } from './pairs.ts'
import { chart } from './chart.ts'
import { describeColumns } from './describe.ts'
import { dif } from './dif.ts'
import { itemsModel, types } from './latent.ts'
import { growth, panel, stability } from './longitudinal.ts'
import { multilevel } from './multilevel.ts'
import { network, networks } from './network.ts'
import type { DataCompute, DataOptions } from './types.ts'

/** Análises que usam só os dados, sem modelo desenhado. Ficam à parte: quem percorre `computes` supõe um modelo. */
export const dataComputes = {
  describe: describeColumns, chart, inspect, careless, reliability: withCopies(reliability, asks.reliability), factor, items: itemsModel, dif, compare: withCopies(compare, asks.compare), reference, crosstab: withCopies(crosstab, asks.crosstab), change, loglinear, discriminant, types, clusters, rules, neural, causal, multilevel, network, networks, relate: withCopies(relate, asks.relate), regression, special, survey, risk, lasso, forest, mapping, arrows, waves: staggered, synthetic, process: withCopies(process, asks.process), canonical, surface, dyads, repeated: withCopies(repeated, asks.repeated), did, growth, panel, stability, series, survival, agreement, roc, meta,
} satisfies Record<string, DataCompute<never, unknown>>
export type DataAnalysisId = keyof typeof dataComputes
export type DataOptionsOf<K extends DataAnalysisId> = Omit<Parameters<(typeof dataComputes)[K]['total']>[0], 'variables'>
export type DataResultOf<K extends DataAnalysisId> = ReturnType<(typeof dataComputes)[K]['finish']>
export const dataAnalysisIds = Object.keys(dataComputes) as DataAnalysisId[]
export const isDataAnalysis = (id: string): id is DataAnalysisId => id in dataComputes

/** Uma análise calculada e guardada no projeto. O mesmo tipo pode aparecer várias vezes. */
export interface DataRun {
  uid: string
  id: string
  /** Muda com os dados e com as opções; o desenho não interfere. */
  key: string
  options: DataOptions
  value: unknown
  /** Lugar que o usuário deu a cada círculo da rede. */
  layout?: Record<string, [number, number]>
  /** Quando foi feita. */
  at?: number
}

/** Para o Web Worker, que atende às análises do modelo e às dos dados. */
export const anyCompute = (id: AnalysisId | DataAnalysisId): Compute<unknown, unknown> =>
  (analysisIds as string[]).includes(id) ? computeOf(id as AnalysisId) : (dataComputes[id as DataAnalysisId] as unknown as Compute<unknown, unknown>)
