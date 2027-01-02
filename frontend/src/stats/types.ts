import type { EngineData, EngineSpec } from '../contract/engine.ts'
import type { Weighing, WeightOption } from './weights.ts'

/** Uma coluna escolhida. Com `levels`, os dados trazem a posição da categoria. */
export interface Variable {
  name: string
  role: string
  levels?: string[]
  /** Nome de cada código, quando o arquivo traz. Em `levels` eles já estão. */
  names?: Record<string, string>
}
/** Como mostrar um valor: a categoria, o nome da resposta ou o próprio número. */
export const shownAs = (v: Variable, x: number): string => v.levels?.[x] ?? v.names?.[String(x)] ?? String(x)
export interface Only { column: string; /** O código, como em `levelsOf`. */ value: string; label: string }
/** O que a janela decide e fica guardado com o resultado. */
export interface DataOptions {
  /** Colunas de cada papel, na ordem escolhida. */
  roles: Record<string, string[]>
  /** Colunas numéricas que o usuário quer ler como categorias. */
  categorical?: string[]
  /** Só os casos com esta resposta: uma análise repetida por grupo guarda uma parte em cada resultado. */
  only?: Only
  weight?: WeightOption
  [option: string]: unknown
}
/** O mesmo, com o que só viaja para o cálculo. */
export type Asked<O extends DataOptions = DataOptions> = O & Weighing & { variables: Variable[]; /** Linha de cada caso nos dados, contada de 1, quando nem todas entram. */ at?: number[] }

/** Como `Compute`, sem modelo: `data` traz só as colunas escolhidas, na ordem de `variables`. */
export interface DataCompute<O extends DataOptions, R> {
  total(o: Asked<O>): number
  /** Linhas `from` a `to`, contadas de 1 e com as duas pontas incluídas: o navegador pede em blocos e emenda. */
  chunk(spec: EngineSpec, data: EngineData, o: Asked<O>, from: number, to: number): Float64Array
  finish(spec: EngineSpec, data: EngineData, o: Asked<O>, rows: Float64Array): R
}

/** Linhas sem ausente em nenhuma das colunas pedidas. */
export const complete = (data: EngineData, columns = data.map((_, i) => i)): number[] =>
  Array.from({ length: data[0]?.length ?? 0 }, (_, r) => r).filter((r) => columns.every((c) => data[c][r] !== null))

/** Tira as colunas que só ajudam a preencher. */
export function trimmed<O extends DataOptions>(data: EngineData, o: Asked<O>): { data: EngineData; o: Asked<O> } {
  if (!o.variables.some((v) => v.role === 'helpers')) return { data, o }
  const kept = o.variables.flatMap((v, i) => (v.role === 'helpers' ? [] : [i]))
  return { data: kept.map((i) => data[i]), o: { ...o, variables: kept.map((i) => o.variables[i]) } }
}
