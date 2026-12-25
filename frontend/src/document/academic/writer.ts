import type { EngineSpec } from '../../contract/engine.ts'
import type { Section } from '../../report/types.ts'
import type { DataOptions } from '../../stats/types.ts'
import type { Kit } from './kit.ts'

/** De que análise se escreve: a seção da tela, os nomes e as opções. */
export interface Subject {
  /** Prefixo das tabelas e figuras desta análise. */
  key: string
  section: Section
  /** Primeira vez que este tipo de análise aparece no relatório. */
  first: boolean
  /** Nome do constructo ou do indicador. */
  L: (id: string) => string
  options?: DataOptions
  spec?: EngineSpec
  alpha: number
}
/** Escreve método e resultados de uma análise, a partir do resultado do cálculo. */
export type Writer<R> = (k: Kit, r: R, s: Subject) => void

/** "Foram analisados 180 casos; 3 foram excluídos por valores ausentes." */
export const cases = (k: Kit, n: number, excluded = 0): string =>
  k.t(`Foram analisados ${k.count(n, 'caso', 'casos')}${excluded ? `; ${k.count(excluded, 'foi excluído', 'foram excluídos')} por valores ausentes` : ''}.`,
    `The analysis included ${k.count(n, 'case', 'cases')}${excluded ? `; ${k.count(excluded, 'was', 'were')} excluded because of missing values` : ''}.`)
type Cuts = readonly [number, number, number]
/** Magnitude pelos três cortes: "pequena", "média", "grande"; abaixo do primeiro, "inferior ao limite de efeito pequeno". */
export const magnitude = (k: Kit, v: number, [a, b, c]: Cuts): string => {
  const x = Math.abs(v)
  return x >= c ? k.t('grande', 'large') : x >= b ? k.t('média', 'medium') : x >= a ? k.t('pequena', 'small') : k.t('muito pequena', 'very small')
}
/** Fator de Bayes em palavras, pelas faixas de Kass e Raftery (1995). */
export const bayesText = (k: Kit, bf: number, against = k.t('hipótese nula', 'null hypothesis')): string => {
  const { t, f, inline } = k
  const favor = bf >= 1
  const x = favor ? bf : 1 / bf
  const show = x > 1000 ? t('> 1.000', '> 1,000') : `= ${f(x, 2)}`
  const word = x < 3 ? t('fraca', 'weak') : x < 20 ? t('positiva', 'positive') : x < 150 ? t('forte', 'strong') : t('muito forte', 'very strong')
  return t(`Pelas faixas de ${inline('kass1995')}, o fator de Bayes indica evidência ${word} a favor da ${favor ? 'hipótese alternativa' : against} (${favor ? 'BF₁₀' : 'BF₀₁'} ${show}).`, `By the ranges of ${inline('kass1995')}, the Bayes factor indicates ${word} evidence in favor of the ${favor ? 'alternative hypothesis' : against} (${favor ? 'BF₁₀' : 'BF₀₁'} ${show}).`)
}
export const D: Cuts = [0.2, 0.5, 0.8]
export const R: Cuts = [0.1, 0.3, 0.5]
export const ETA: Cuts = [0.01, 0.06, 0.14]
