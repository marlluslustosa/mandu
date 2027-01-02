import { asksReader, casual, citations, digits, told as toldIn, lettering, outside, uncalled } from './report.ts'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Dataset } from '../src/model/types.ts'
import { buildAnalysis } from '../src/document/analysis.ts'
import { titles } from '../src/document/academic/index.ts'
import { flat } from '../src/document/blocks.ts'
import { newProject, projectSchema } from '../src/state/project.ts'
import { allData, dataKey, gather } from '../src/stats/columns.ts'
import { anyCompute, dataAnalysisIds, type DataAnalysisId, type DataRun } from '../src/stats/compute.ts'
import { dataDefinition, dataReport, dataScript } from '../src/stats/index.ts'

const read = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'))
const [one, two] = [read('./golden/_estatistica.json'), read('./golden/_estatistica2.json')]
const long = read('./golden/_longitudinal.json')
const N = 180
type V = (string | number | null)[]
const fit = (v: V): V => Array.from({ length: N }, (_, i) => v[i] ?? null)
const number = (name: string, values: V) => ({ name, kind: 'number' as const, values: fit(values) as (number | null)[] })
const text = (name: string, values: V) => ({ name, kind: 'text' as const, values: fit(values) as (string | null)[] })
const d: Record<string, V> = one.data
const dataset: Dataset = {
  revision: 'r1', name: 'geral', rows: N, missingCodes: [-99],
  columns: [
    ...Object.entries(d).map(([k, v]) => number(k, v)),
    text('cidade "A"', d.serviceprovider.map((v) => ['Belém', 'Recife', 'São Paulo', 'Rio'][Number(v) - 1])), text('sexo', d.servicetype.map((v) => (v === 1 ? 'não' : 'sim'))),
    ...['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2', 'csor_3', 'attr_1', 'attr_2'].map((k) => number(k, two.fa.data[k])),
    ...[1, 2, 3, 4].map((k) => number(`sim ${k}`, [...two.fa.data[['qual_1', 'qual_2', 'csor_1', 'csor_2'][k - 1]]].map((v: number) => (v > 4 ? 1 : 0)))),
    number('sim 1b', [...two.fa.data.qual_1].map((v: number, i: number) => ((v > 4) !== (i % 25 === 0) ? 1 : 0))),
    ...[1, 2, 3, 4].map((k) => number(`par ${[1, 2, 4, 7][k - 1]} r`, long.painel_dados[`y${k}`].slice(0, 180).map((v: number, i: number) => Math.min(6, Math.max(0, Math.round(v + (k === 2 && i % 3 === 1 ? 2 : 0))))))),
    text('trio', Array.from({ length: 180 }, (_, i) => ['Norte', 'Sul', 'Leste'][i % 3])),
    number('turma', Array.from({ length: 180 }, (_, i) => (i * 7) % 15)),
    text('turma B', Array.from({ length: 180 }, (_, i) => `Turma ${String.fromCharCode(65 + ((i * 7) % 12))}`)),
    text('lugar', Array.from({ length: 180 }, (_, i) => `Lugar ${Math.floor(i / 6) + 1}`)), number('ano', Array.from({ length: 180 }, (_, i) => 2001 + (i % 6))), number('entrada', Array.from({ length: 180 }, (_, i) => [0, 2003, 2005][Math.floor(i / 6) % 3])),
    ...[1, 2, 3, 4].flatMap((k) => [number(`onda ${[1, 2, 4, 7][k - 1]}`, long.painel_dados[`x${k}`].slice(0, 180)), number(`par ${[1, 2, 4, 7][k - 1]}`, long.painel_dados[`y${k}`].slice(0, 180))]),
    number('falta "1"', d.image_1?.map((v, i) => (i % 9 === 4 ? null : v)) ?? d.comp_3.map((v, i) => (i % 9 === 4 ? null : v))),
    number('renda', d.comp_1.map((v, i) => (Number(d.like_1[i]) + (i % 5) < 7 ? null : Number(v) + (i % 7) / 3))),
    number('ar', two.air.x), number('ar 2', two.air.x.map((v: number, i: number) => v * (1 + 0.1 * Math.sin(i * i)))), number('r', two.metar.r), number('pessoas', two.metar.n), text('estudo', two.metar.r.map((_: number, i: number) => `Estudo ${i + 1}`)),
    number('efeito', two.meta.y), number('erro', two.meta.v.map(Math.sqrt)),
    number('tempo', two.surv.data.time), number('status', two.surv.data.status), text('fim "x"', two.surv.data.status.map((v: number, i: number) => (v !== Math.max(...two.surv.data.status) ? 'ainda' : i % 3 ? 'saiu' : 'mudou'))), number('genero', two.surv.data.sex), number('idade', two.surv.data.age),
    text('nota A', d.comp_1.map((v) => (v === null ? null : Number(v) > 5 ? 'alta' : 'baixa'))), text('nota B', d.comp_2.map((v) => (v === null ? null : Number(v) > 5 ? 'alta' : 'baixa'))),
    text('volta', d.comp_2.map((v, i) => (i % 8 === 3 ? null : Number(v) + (i % 3) > 6 ? 'voltaria' : 'não voltaria'))),
  ],
}
const cases: [DataAnalysisId, Record<string, string[]>, object?][] = [
  ['compare', { outcomes: ['falta "1"', 'renda'], group: ['trio'], helpers: ['comp_1', 'sexo'] }, { blanks: 'multiple' }], ['compare', { outcomes: ['falta "1"'], group: ['sexo'], helpers: [] }, { blanks: 'multiple', test: 'classic' }],
  ['compare', { outcomes: ['falta "1"'], group: ['trio'], second: ['sexo'], covariates: ['renda', 'cidade "A"'] }, { blanks: 'multiple' }],
  ['repeated', { measures: ['falta "1"', 'renda', 'comp_2'], group: ['sexo'] }, { blanks: 'multiple' }], ['repeated', { measures: ['falta "1"', 'renda'] }, { blanks: 'multiple' }],
  ['relate', { columns: ['falta "1"', 'renda', 'comp_2'], controls: ['like_1'], helpers: ['sexo'] }, { blanks: 'multiple' }], ['relate', { columns: ['falta "1"', 'renda'], controls: [] }, { blanks: 'multiple', method: 'spearman' }],
  ['crosstab', { row: ['trio'], column: ['volta'], helpers: ['comp_1'] }, { blanks: 'multiple' }], ['crosstab', { row: ['sexo'], column: ['volta'] }, { blanks: 'multiple' }],
  ['reliability', { items: ['falta "1"', 'renda', 'comp_2'] }, { blanks: 'multiple' }],
  ['process', { outcome: ['cusa'], predictor: ['falta "1"'], mediators: ['renda', 'qual_1'], moderator: [], controls: ['trio'] }, { blanks: 'multiple', samples: 100 }], ['process', { outcome: ['cusa'], predictor: ['sexo'], mediators: ['renda'], moderator: ['falta "1"'], controls: [] }, { blanks: 'multiple', samples: 100, where: 'second' }],
  ['process', { outcome: ['cusa'], predictor: ['renda'], mediators: [], moderator: ['falta "1"'], controls: [] }, { blanks: 'multiple' }], ['regression', { outcome: ['cusa'], predictors: ['falta "1"'], controls: [], helpers: ['comp_2', 'sexo'] }, { blanks: 'multiple' }],
  ['regression', { outcome: ['cusa'], predictors: ['comp_1', 'falta "1"', 'trio'], controls: ['like_1'] }, { blanks: 'multiple' }], ['regression', { outcome: ['nota A'], predictors: ['comp_2', 'falta "1"'], controls: [] }, { blanks: 'multiple' }],
  ['careless', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2', 'csor_3', 'attr_1', 'attr_2', 'comp_1', 'comp_2'], check: [] }], ['careless', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2', 'csor_3', 'attr_1', 'attr_2'], check: ['nota A'] }, { cut: 60 }], ['careless', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2'], check: [] }],
  ['reliability', { items: ['qual_1', 'qual_2', 'qual_3'] }], ['reliability', { items: ['qual_1', 'qual_2'] }],
  ['factor', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2', 'csor_3', 'attr_1', 'attr_2'] }, { factors: 2, samples: 20 }], ['factor', { items: ['qual_1', 'qual_2', 'qual_3'] }, { samples: 20 }],
  ['compare', { outcomes: ['cusa', 'like_1'], group: ['sexo'] }], ['compare', { outcomes: ['cusa'], group: ['cidade "A"'], second: [], covariates: [] }], ['compare', { outcomes: ['cusa'], group: ['cidade "A"'], second: ['sexo'], covariates: ['comp_1'] }],
  ['compare', { outcomes: ['cusa'], group: ['sexo'] }, { test: 'classic' }], ['compare', { outcomes: ['cusa'], group: ['cidade "A"'] }, { test: 'classic', post: 'tukey' }], ['compare', { outcomes: ['like_1'], group: ['trio'] }, { post: 'games' }], ['compare', { outcomes: ['like_1'], group: ['trio'] }, { post: 'bonferroni' }],
  ['reference', { columns: ['cusa'] }, { value: 6.5 }], ['reference', { columns: ['cusa', 'comp_1', 'like_1'] }, { value: 5 }], ['reference', { columns: ['sexo'] }, { measure: 'share', value: 50 }], ['reference', { columns: ['sexo', 'nota A'] }, { measure: 'share', value: 33.3, target: 'first' }],
  ['repeated', { measures: ['comp_1', 'comp_2'], group: [] }], ['repeated', { measures: ['comp_1', 'comp_2', 'comp_3'], group: ['sexo'] }],
  ['crosstab', { row: ['cidade "A"'], column: ['sexo'] }], ['crosstab', { row: ['sexo'], column: ['nota A'] }], ['crosstab', { row: ['cidade "A"'], column: ['cusa'] }],
  ['change', { before: ['nota A'], after: ['nota B'] }], ['change', { before: ['par 1 r'], after: ['par 2 r'] }], ['change', { before: ['sim 1'], after: ['sim 1b'] }],
  ['loglinear', { items: ['cidade "A"', 'sexo', 'nota A'] }], ['loglinear', { items: ['sexo', 'nota A', 'nota B'] }, { model: 'pairs' }], ['loglinear', { items: ['sexo', 'trio'] }, { model: 'none' }],
  ['clusters', { items: ['cusa', 'comp_1', 'like_1'] }, { starts: 5 }], ['clusters', { items: ['qual_1', 'qual_2', 'csor_1'] }, { method: 'ward', groups: '3' }], ['clusters', { items: ['idade'] }, { method: 'average' }], ['clusters', { items: ['cusa', 'idade'] }, { method: 'complete', scale: 'raw', groups: '2' }],
  ['rules', { outcome: ['nota A'], predictors: ['comp_1', 'like_1', 'cidade "A"'] }], ['rules', { outcome: ['cusa'], predictors: ['comp_1', 'like_1', 'trio'] }, { size: 'best' }], ['rules', { outcome: ['trio'], predictors: ['idade'] }],
  ['neural', { outcome: ['nota A'], predictors: ['comp_2', 'like_1', 'trio'] }, { hidden: 2, starts: 1, folds: 3 }], ['neural', { outcome: ['cusa'], predictors: ['comp_1', 'like_1'] }, { hidden: 2, starts: 1, folds: 3 }], ['neural', { outcome: ['cidade "A"'], predictors: ['cusa', 'sexo'] }, { hidden: 2, starts: 1, folds: 3 }],
  ['discriminant', { group: ['cidade "A"'], predictors: ['cusa', 'comp_1', 'like_1'] }], ['discriminant', { group: ['sexo'], predictors: ['cusa'] }],
  ['relate', { columns: ['cusa', 'comp_1', 'like_1'], controls: [] }], ['relate', { columns: ['cusa', 'comp_1'], controls: ['like_1'] }, { method: 'spearman' }], ['relate', { columns: ['cusa', 'comp_1'], controls: [] }, { method: 'kendall' }],
  ['network', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2', 'csor_3', 'attr_1', 'attr_2'] }, { samples: 30, blocks: Object.fromEntries(['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2', 'csor_3', 'attr_1', 'attr_2'].map((k) => [k, k.slice(0, 4)])) }], ['network', { items: ['sim 1', 'sim 2', 'sim 3', 'sim 4'] }, { samples: 30 }], ['network', { items: ['comp_1', 'comp_2', 'comp_3'] }, { samples: 30, search: 'strict', method: 'polychoric' }],
  ['networks', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1'], group: ['sexo'] }, { samples: 30 }], ['networks', { items: ['comp_1', 'comp_2', 'comp_3'], group: ['sexo'] }, { samples: 30, method: 'spearman', search: 'explore' }],
  ['multilevel', { outcome: ['cusa'], group: ['turma'], predictors: ['comp_1', 'genero'], slopes: ['like_1'] }], ['multilevel', { outcome: ['cusa'], group: ['turma'], predictors: ['comp_1'], slopes: [] }, { split: 'yes' }], ['multilevel', { outcome: ['cusa'], group: ['turma'], predictors: [], slopes: [] }],
  ['multilevel', { outcome: ['like_1'], group: ['turma B'], predictors: ['cidade "A"'], slopes: [] }],
  ['growth', { waves: ['onda 1', 'onda 2', 'onda 4', 'onda 7'], covariates: ['cusa'] }, { spacing: 'names' }], ['growth', { waves: ['onda 1', 'onda 2', 'onda 4'], covariates: [] }], ['growth', { waves: ['onda 1', 'onda 2', 'onda 4', 'onda 7'], covariates: [] }, { shape: 'curve' }],
  ['panel', { x: ['onda 1', 'onda 2', 'onda 4', 'onda 7'], y: ['par 1', 'par 2', 'par 4', 'par 7'] }], ['panel', { x: ['onda 1', 'onda 2'], y: ['par 1', 'par 2'] }],
  ['stability', { first: ['qual_1', 'qual_2', 'qual_3'], second: ['csor_1', 'csor_2', 'csor_3'], third: [], fourth: [] }],
  ['types', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2'] }, { samples: 20 }], ['types', { items: ['qual_1', 'qual_2', 'qual_3'] }, { samples: 20, classes: '3', spread: 'own' }], ['types', { items: ['cidade "A"', 'sexo', 'nota A', 'nota B'] }, { samples: 20 }], ['types', { items: ['sim 1', 'sim 2', 'sim 3', 'sim 4'] }, { samples: 20, categorical: ['sim 1', 'sim 2', 'sim 3', 'sim 4'], classes: '2' }],
  ['items', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2'] }], ['items', { items: ['sim 1', 'sim 2', 'sim 3', 'sim 4'] }],
  ['dif', { items: ['comp_1', 'comp_2', 'comp_3', 'like_1'], group: ['servicetype'] }], ['dif', { items: ['qual_1', 'qual_2', 'qual_3', 'csor_1', 'csor_2'], group: ['sexo'] }], ['dif', { items: ['par 1 r', 'par 2 r', 'par 4 r', 'par 7 r'], group: ['trio'] }], ['dif', { items: ['sim 1', 'sim 2', 'sim 3', 'sim 4'], group: ['sexo'] }],
  ['compare', { outcomes: ['cusa'], group: ['trio'] }, { order: 'up' }], ['compare', { outcomes: ['par 2 r'], group: ['trio'] }, { order: 'down' }],
  ['surface', { outcome: ['cusa'], first: ['comp_1'], second: ['like_1'], covariates: ['sexo'] }], ['surface', { outcome: ['par 7'], first: ['onda 1'], second: ['onda 2'] }],
  ['dyads', { outcomeA: ['par 2'], outcomeB: ['onda 2'], predictorA: ['par 1'], predictorB: ['onda 1'] }], ['dyads', { outcomeA: ['par 2'], outcomeB: ['par 4'], predictorA: ['onda 2'], predictorB: ['onda 4'] }, { roles2: 'same' }],
  ['describe', { columns: ['cusa', 'comp_1', 'qual_1', 'cidade "A"', 'idade'], group: [] }], ['describe', { columns: ['cusa', 'comp_1', 'comp_2', 'cidade "A"', 'ar'], group: ['sexo'] }], ['describe', { columns: ['sexo'], group: [] }],
  ['causal', { outcome: ['cusa'], treatment: ['sexo'], covariates: ['comp_1', 'cidade "A"', 'like_1'] }], ['causal', { outcome: ['like_1'], treatment: ['genero'], covariates: ['idade'] }, { target: 'first' }],
  ['did', { treatment: ['sexo'], before: ['onda 1', 'onda 2'], after: ['onda 4', 'onda 7'], covariates: ['cidade "A"'] }], ['did', { treatment: ['sexo'], before: ['onda 1'], after: ['onda 2'], covariates: [] }],
  ['canonical', { first: ['csor_1', 'csor_2'], second: ['qual_1', 'qual_2', 'qual_3'] }],
  ['agreement', { raters: ['comp_1', 'comp_2'] }], ['agreement', { raters: ['comp_1', 'comp_2', 'comp_3'] }], ['agreement', { raters: ['comp_1', 'comp_2'] }, { scale: 'order' }], ['agreement', { raters: ['nota A', 'nota B'] }, { scale: 'category' }], ['agreement', { raters: ['comp_1', 'comp_2', 'comp_3'] }, { scale: 'category' }],
  ['roc', { outcome: ['sexo'], tests: ['cusa', 'comp_1'] }], ['roc', { outcome: ['nota A'], tests: ['cusa'] }, { target: 'first' }],
  ['chart', { x: ['comp_1'], y: ['cusa'], group: ['sexo'] }], ['chart', { x: ['cusa'], y: [], group: [] }, { type: 'rain', palette: 'gray' }], ['chart', { x: ['sexo'], y: ['cusa'], group: [] }],
  ['survival', { time: ['tempo'], event: ['status'], group: ['genero'], covariates: ['idade'] }], ['survival', { time: ['tempo'], event: ['status'], group: [], covariates: [] }],
  ['survival', { time: ['tempo'], event: ['fim "x"'], group: ['genero'], covariates: ['idade'] }],
  ['survival', { time: ['tempo'], event: ['status'], group: ['cidade "A"'], covariates: [] }],
  ['series', { value: ['ar'] }, { period: 12 }], ['series', { value: ['efeito'] }],
  ['series', { value: ['ar'] }, { model: 'arima', period: 12, scale: 'log', order: 'own', p: 1, d: 1, q: 0 }], ['series', { value: ['ar'] }, { model: 'garch' }], ['series', { value: ['ar'], others: ['ar 2'] }, { model: 'var' }], ['series', { value: ['ar'], others: ['ar 2'] }, { model: 'vec' }], ['series', { value: ['ar'], others: ['ar 2'] }, { model: 'vec', rank: 1, drift: 'no', lags: 1, scale: 'log' }],
  ['survey', { outcome: ['cusa'], weight: ['renda'], strata: ['sexo'], cluster: ['turma'] }], ['survey', { outcome: ['cidade "A"'], group: ['sexo'], weight: ['renda'], cluster: ['turma'] }], ['survey', { outcome: ['cusa'], group: ['sexo'], weight: ['renda'] }],
  ['survey', { outcome: ['cusa'], predictors: ['comp_1', 'sexo'], cluster: ['turma'] }, { ask: 'model' }], ['survey', { outcome: ['nota A'], predictors: ['comp_2'], weight: ['renda'], strata: ['sexo'] }, { ask: 'model' }],
  ['causal', { outcome: ['cusa'], treatment: ['sexo'], covariates: ['comp_1', 'cidade "A"', 'like_1'] }, { how: 'ipw' }], ['causal', { outcome: ['cusa'], treatment: ['sexo'], covariates: ['comp_1', 'like_1'] }, { how: 'both', target: 'first' }],
  ['risk', { exposure: ['sexo'], event: ['nota A'], strata: ['cidade "A"'] }], ['risk', { exposure: ['sexo'], event: ['nota A'], time: ['tempo'] }, { target: 'first', side: 'first' }],
  ['lasso', { outcome: ['cusa'], predictors: ['comp_1', 'like_1', 'cidade "A"', 'idade'] }], ['lasso', { outcome: ['nota A'], predictors: ['comp_2', 'like_1', 'renda'] }, { mix: '0.5', size: 'best', folds: 5 }],
  ['forest', { outcome: ['cusa'], predictors: ['comp_1', 'like_1', 'cidade "A"'] }, { trees: 50 }], ['forest', { outcome: ['cidade "A"'], predictors: ['cusa', 'idade'] }, { trees: 50 }], ['forest', { outcome: ['nota A'], predictors: ['comp_1', 'sexo'] }, { trees: 50 }],
  ['mapping', { items: ['cidade "A"', 'sexo', 'nota A'] }], ['mapping', { pair: ['qual_1', 'qual_2'] }, { map: 'pair' }], ['mapping', { numbers: ['cusa', 'comp_1', 'like_1'], label: ['lugar'] }, { map: 'cases' }],
  ['arrows', { items: ['cusa', 'comp_1', 'like_1'], last: ['qual_1'] }, { samples: 50 }], ['arrows', { items: ['cidade "A"', 'cusa', 'nota A'], first: ['sexo'] }, { samples: 50 }],
  ['synthetic', { outcome: ['cusa'], unit: ['lugar'], time: ['ano'], covariates: [] }, { place: 'Lugar 7', since: '2004' }], ['synthetic', { outcome: ['cusa'], unit: ['lugar'], time: ['ano'], covariates: ['comp_1', 'like_1'] }, { place: 'Lugar 2', since: '2005', apart: ['Lugar 3', 'Lugar 9'] }],
  ['waves', { outcome: ['cusa'], unit: ['lugar'], time: ['ano'], start: ['entrada'] }],
  ['survival', { time: ['tempo'], event: ['status'], group: ['genero'], covariates: ['idade'] }, { form: 'auto' }], ['survival', { time: ['tempo'], event: ['status'], group: [], covariates: ['idade'] }, { form: 'gompertz' }],
  ['meta', { effect: ['efeito'], precision: ['erro'], study: [] }], ['meta', { effect: ['r'], precision: ['pessoas'], study: ['estudo'] }, { kind: 'r' }],
  ['special', { outcome: ['cusa'], predictors: ['comp_1', 'like_1'], group: ['lugar'], time: ['ano'] }, { method: 'panel' }], ['special', { outcome: ['cusa'], predictors: ['comp_1', 'cidade "A"'], group: ['turma'], time: [] }, { method: 'panel', errors: 'usual' }],
  ['special', { outcome: ['cusa'], endogenous: ['comp_1'], instruments: ['comp_2', 'qual_1'], controls: ['sexo'] }, { method: 'instrument' }], ['special', { outcome: ['cusa'], endogenous: ['comp_1'], instruments: ['idade'], controls: [] }, { method: 'instrument' }],
  ['special', { outcome: ['nota A'], predictors: ['comp_2', 'sexo'] }, { method: 'binary' }], ['special', { outcome: ['like_1'], predictors: ['comp_1', 'sexo'] }, { method: 'limit', side: 'both' }], ['special', { outcome: ['cusa'], predictors: ['comp_1'] }, { method: 'limit', side: 'high' }],
  ['special', { outcome: ['cusa'], predictors: ['comp_1', 'idade'] }, { method: 'quantile', tau: '0.75' }], ['special', { outcome: ['ar'], predictors: ['comp_1'] }, { method: 'quantile' }],
  ['special', { outcome: ['renda'], predictors: ['comp_1'], select: ['like_1'] }, { method: 'selection' }], ['special', { outcome: ['cusa'], predictors: ['comp_1', 'sexo'], group: ['turma'] }, { method: 'cluster' }], ['special', { outcome: ['nota A'], predictors: ['comp_2'], group: ['cidade "A"'] }, { method: 'cluster' }],
  ['regression', { outcome: ['cusa'], predictors: ['comp_1', 'like_1'], controls: ['sexo'] }], ['regression', { outcome: ['cusa'], predictors: ['comp_1', 'like_1'], controls: [] }],
]
interface Runner { total(o: unknown): number; chunk(s: null, d: unknown, o: unknown, a: number, b: number): Float64Array; finish(s: null, d: unknown, o: unknown, r: Float64Array): unknown }
/** Como o navegador: linhas de 1 ao total, em blocos com as duas pontas incluídas. */
const inBlocks = (f: Runner, data: unknown, o: unknown, total: number, size = 7) =>
  Float64Array.from(Array.from({ length: Math.ceil(total / size) }, (_, k) => [...f.chunk(null, data, o, k * size + 1, Math.min(total, (k + 1) * size))]).flat())
const runOf = ([id, roles, more]: (typeof cases)[number], i: number, base = dataset): DataRun => {
  const options = { ...dataDefinition(id, (pt) => pt).defaults, roles, ...more }
  const { variables, data } = gather(base, options)
  const f = anyCompute(id) as unknown as Runner
  const full = { ...options, variables }
  const total = f.total(full)
  return { uid: `r${i}`, id, key: dataKey(base, id, options), options, value: f.finish(null, data, full, total ? inBlocks(f, data, full, total) : new Float64Array()) }
}
const runs = cases.map((x, i) => runOf(x, i))

describe('análises estatísticas gerais, como o usuário as vê', () => {
  it('dividir o trabalho em blocos, como o navegador faz, não perde nem desloca linhas', () => {
    let repeated = 0
    for (const { id, options } of runs) {
      const { variables, data } = gather(dataset, options)
      const [f, full] = [anyCompute(id as never) as unknown as Runner, { ...options, variables }]
      const total = f.total(full)
      if (total < 2) continue
      repeated++
      const whole = f.chunk(null, data, full, 1, total)
      expect(whole.length % total, id).toBe(0)
      expect(inBlocks(f, data, full, total), id).toEqual(whole)
    }
    expect(repeated).toBeGreaterThan(5)
  })
  it('todas têm tema, pergunta própria, plano sem bloqueio e texto inteiro nos dois idiomas', () => {
    for (const t of [(pt: string) => pt, (_: string, en: string) => en]) {
      expect(new Set(dataAnalysisIds.map((id) => dataDefinition(id, t).question)).size).toBe(dataAnalysisIds.length)
      const { sections, missing } = dataReport(runs, dataset, t)
      expect(missing).toEqual([])
      expect(JSON.stringify(sections)).not.toMatch(/undefined|NaN|\[object/)
      for (const s of sections) for (const x of s.tables) for (const r of x.rows) expect(r.cells.length, `${s.title}: ${x.title}`).toBe(x.columns.length)
      for (const r of runs) expect(dataDefinition(r.id as DataAnalysisId, t).plan?.(r.options, dataset)?.blocked, r.id).toBeFalsy()
    }
    if (process.env.GUARDA_R) writeFileSync(join(process.env.GUARDA_R, 'tela.txt'), dataReport(runs, dataset, (pt) => pt).sections.map((x) => [`## ${x.title}`, x.lead, ...x.tables.flatMap((y) => [`# ${y.title}`, ['', ...y.columns].join(' | '), ...y.rows.map((r) => [r.head, ...r.cells.map((c) => (typeof c.v === 'number' ? Number(c.v.toFixed(4)) : c.v ?? '–'))].join(' | ')), y.note ?? '']), ...(x.advice ?? []).map((a) => `* ${typeof a === 'string' ? a : JSON.stringify(a)}`)].join('\n')).join('\n\n'))
    expect(new Set(runs.map((r) => r.id)).size).toBe(dataAnalysisIds.length - 1)
  })
  const blank = { title: '', author: '', institution: '', program: '', city: '', year: '2026' }
  const noModel = { input: null, estimate: null, failure: null, staleBootstrap: false, stalePrediction: false, bootstrap: null, prediction: null }
  it('a origem explicada é a do cálculo que a ferramenta de fato fez', () => {
    const told = (id: DataAnalysisId, roles: Record<string, string[]>, more?: object) => ['pt', 'en'].map((lang) => {
      const project = { ...newProject('p', 'm'), dataset, dataRuns: [runOf([id, roles, more], 0)] }
      return toldIn(buildAnalysis({ project, results: noModel, cover: blank, lang: lang as 'pt' | 'en', now: new Date(2026, 11, 25) })).join()
    })
    const twice = (x: string) => [x, x]
    const predictors = ['comp_2', 'like_1']
    expect(told('regression', { outcome: ['cusa'], predictors, controls: [] })).toEqual(twice('bayes,galton'))
    expect(told('regression', { outcome: ['nota A'], predictors: ['like_1'], controls: [] })).toEqual(twice('logistic'))
    expect(told('regression', { outcome: ['cusa'], predictors, controls: [] }, { type: 'ordinal' })).toEqual(twice('ordinal'))
    expect(told('regression', { outcome: ['trio'], predictors, controls: [] }, { type: 'multinomial' })).toEqual(twice('multinomial'))
    expect(told('regression', { outcome: ['par 1 r'], predictors, controls: [] }, { type: 'count' })).toEqual(twice('count'))
    const few = { samples: 20 }
    expect(told('process', { outcome: ['cusa'], predictor: ['comp_1'], mediators: ['like_1'], moderator: [], covariates: [] }, few)).toEqual(twice('indirect'))
    expect(told('process', { outcome: ['cusa'], predictor: ['comp_1'], mediators: [], moderator: ['like_1'], covariates: [] }, few)).toEqual(twice('condition'))
    expect(told('process', { outcome: ['cusa'], predictor: ['comp_1'], mediators: ['like_1'], moderator: ['qual_1'], covariates: [] }, few)).toEqual(twice('indirect,condition'))
    expect(told('agreement', { raters: ['comp_1', 'comp_2', 'comp_3'] })).toEqual(twice('icc'))
    expect(told('agreement', { raters: ['nota A', 'nota B'] }, { scale: 'category' })).toEqual(twice('kappa'))
    expect(told('crosstab', { row: ['cidade "A"'], column: ['sexo'] })).toEqual(twice('chisquare'))
  })
  it('entram no relatório de análise com explicação, números e limites, sem falar da tela', () => {
    const project = { ...newProject('p', 'm'), dataset, dataRuns: runs }
    for (const lang of ['pt', 'en'] as const) {
      const doc = buildAnalysis({ project, results: noModel, cover: blank, lang, now: new Date(2026, 11, 25) })
      const text = doc.body.map((b) => (b.kind === 'p' ? flat(b.text) : b.kind === 'heading' ? `\n# ${b.text}` : '')).filter(Boolean).join('\n')
      if (process.env.GUARDA_R) writeFileSync(join(process.env.GUARDA_R, `relatorio-${lang}.txt`), text)
      // eslint-disable-next-line no-control-regex
      expect(text).not.toMatch(/undefined|NaN|\bnull\b(?! (?:or (?:even|of)|hypothes))|[\u0001-\u0003]|\[object|Mais opções|More options|no texto\)|in the text\)/)
      expect(asksReader(text)).toEqual([])
      expect(casual(text)).toEqual([])
      expect(digits(doc)).toEqual([])
      expect(outside(doc)).toEqual([])
      expect(citations(doc)).toEqual([])
      expect(uncalled(doc)).toEqual([])
      if (process.env.GUARDA_R) writeFileSync(join(process.env.GUARDA_R, `figuras-${lang}.txt`), lettering(doc).join('\n'))
      expect(lettering(doc).filter((v) => casual(v).length)).toEqual([])
      for (const r of runs) expect(text).toContain(`# ${titles[r.id as DataAnalysisId][lang === 'pt' ? 0 : 1]}`)
      // O modelo de Ising não traz preditibilidade: o título da tabela não pode prometê-la.
      for (const b of doc.body) if (b.kind === 'grid' && /preditibilidade|predictability/.test(b.caption)) expect(b.head.join('|')).toMatch(/Preditibilidade|Predictability/)
      const heads = doc.body.flatMap((b) => (b.kind === 'heading' ? [b.text] : []))
      expect(heads.filter((h, i) => heads.indexOf(h) !== i)).toEqual([])
    }
  })
  it('com a pergunta inteira no nome da coluna, como no Google Forms, o relatório usa códigos e diz o mesmo', () => {
    const report = (nameOf: (i: number) => string, lang: 'pt' | 'en') => {
      const names = new Map(dataset.columns.map((c, i) => [c.name, nameOf(i)]))
      const to = <X>(v: X): X => (typeof v === 'string' ? names.get(v) ?? v : Array.isArray(v) ? v.map(to) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [names.get(k) ?? k, to(x)])) : v) as X
      const base = { ...dataset, columns: dataset.columns.map((c, i) => ({ ...c, name: nameOf(i) })) }
      const process: (typeof cases)[number] = ['process', { outcome: ['cusa'], predictor: ['comp_1'], mediators: ['like_1'], moderator: ['qual_1'], covariates: [] }, { samples: 20 }]
      const inspect: (typeof cases)[number] = ['inspect', { columns: ['cusa', 'comp_1', 'qual_1', 'idade'] }]
      const dataRuns = dataAnalysisIds.map((id, i) => runOf(to([...cases, process, inspect].find(([x]) => x === id)!), i, base))
      return buildAnalysis({ project: { ...newProject('p', 'm'), dataset: base, dataRuns }, results: noModel, cover: blank, lang, now: new Date(2026, 11, 25) }).body
    }
    // Um quadro a mais no começo muda só a numeração.
    const counted = (s: string) => s.replace(/(Tabela|Quadro|Figura|Table|Figure)s? \d+((, | e | and | a | to )\d+)*/g, '§')
    const told = (body: ReturnType<typeof report>) => body.map((b) => counted(b.kind === 'p' || b.kind === 'ref' ? flat(b.text) : b.kind === 'grid' ? JSON.stringify([b.caption, b.head, b.rows, b.note]) : b.kind === 'figure' ? b.caption + b.svg : JSON.stringify(b)))
    for (const lang of ['pt', 'en'] as const) {
      const long = report((i) => `${i + 1}. De 1 "nada" a 5 "tudo", o quanto você concorda com a frase a seguir? [Item ${i}, $& \\ da lista]`, lang)
      const at = long.findIndex((b) => b.kind === 'grid')
      const list = long[at]
      expect(list.kind === 'grid' && list.rows[0]).toEqual(['V1', '1. De 1 "nada" a 5 "tudo", o quanto você concorda com a frase a seguir? [Item 0, $& \\ da lista]'])
      const said = told(long.filter((_, i) => i !== at)).map((x) => x.replace(/ (As variáveis cujo nome|The variables whose name).*\(§\)\./, ''))
      expect(said.join('\n')).not.toMatch(/o quanto você concorda/)
      expect(said).toEqual(told(report((i) => `V${i + 1}`, lang)))
    }
  })
  it('todo resultado resiste a salvar e abrir', () => {
    const back = projectSchema.shape.dataRuns.parse(JSON.parse(JSON.stringify(runs))) as DataRun[]
    expect(JSON.stringify(dataReport(back, dataset, (pt) => pt).sections)).toBe(JSON.stringify(dataReport(runs, dataset, (pt) => pt).sections))
    expect(back.map((r) => dataKey(dataset, r.id, r.options))).toEqual(runs.map((r) => dataKey(dataset, r.id, r.options)))
    expect(back.map((r) => r.value)).toEqual(runs.map((r) => JSON.parse(JSON.stringify(r.value))))
  })
  it('entradas ruins viram aviso antes do cálculo', () => {
    const plan = (id: DataAnalysisId, o: object) => dataDefinition(id, (pt) => pt).plan!({ ...dataDefinition(id, (pt) => pt).defaults, ...o } as never, dataset)
    expect(plan('roc', { roles: { outcome: ['cidade "A"'], tests: ['cusa'] } })!.blocked).toBe(true)
    expect(plan('meta', { kind: 'r', roles: { effect: ['cusa'], precision: ['pessoas'] } })!.blocked).toBe(true)
    expect(plan('agreement', { scale: 'category', roles: { raters: ['tempo', 'idade'] } })!.blocked).toBe(true)
    expect(plan('relate', { method: 'kendall', roles: { columns: ['cusa', 'comp_1'], controls: ['like_1'] } })!.blocked).toBe(true)
  })
  const hasR = spawnSync('Rscript', ['-e', 'library(MASS);library(survival)']).status === 0
  it.skipIf(!hasR)('o script R de todas roda do começo ao fim', { timeout: 240_000 }, () => {
    const dir = mkdtempSync(join(tmpdir(), 'mandu-r-'))
    try {
      writeFileSync(join(dir, 'dados_completos.csv'), allData(dataset))
      writeFileSync(join(dir, 'm.R'), dataScript(runs, dataset, (pt) => pt))
      if (process.env.GUARDA_R) for (const f of ['m.R', 'dados_completos.csv']) writeFileSync(join(process.env.GUARDA_R, f), readFileSync(join(dir, f)))
      const r = spawnSync('Rscript', ['m.R'], { cwd: dir, encoding: 'utf8', timeout: 230_000 })
      expect(r.status, r.stderr.slice(-800)).toBe(0)
      expect(r.stderr).not.toMatch(/^Err/m)
    } finally { rmSync(dir, { recursive: true, force: true }) }
  })
})
