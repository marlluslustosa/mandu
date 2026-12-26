import { cards } from './cards.ts'
import type { P } from './types.ts'

/** Faixa aceita de cada medida: fora dela, a resposta traz o que fazer. */
const accepted: Record<string, [number, number]> = {
  ave: [0.5, 1], alfa: [0.7, 0.95], rhoa: [0.7, 0.95], rhoc: [0.7, 0.95], omega: [0.7, 0.95], carga: [0.708, 1], htmt: [0, 0.9], vif: [0, 5],
  valorp: [0, 0.05], srmr: [0, 0.08], kmo: [0.6, 1], kappa: [0.4, 1], icc: [0.5, 1], roc: [0.7, 1], redeestavel: [0.25, 1], valort: [1.96, 1e9],
}
const percent = new Set(['r2', 'ave', 'heterogeneidade'])

/** O que se diz de um valor citado na pergunta, ou `null` se a medida não tem faixas. */
export function verdict(topic: string, cited: number): { value: number; says: P; good: boolean } | null {
  const bands = cards[topic]?.bands
  if (!bands) return null
  const value = percent.has(topic) && cited > 1 && cited <= 100 ? cited / 100 : cited
  const size = topic === 'correlacao' || topic === 'efeito' || topic === 'valort' || topic === 'carga' ? Math.abs(value) : value
  const band = bands.find(([below]) => size < below)
  if (!band || (size < 0 && topic !== 'q2predict')) return null
  const range = accepted[topic]
  return { value, says: band[1], good: !range || (size >= range[0] && (topic === 'valorp' || topic === 'htmt' || topic === 'vif' ? size < range[1] : size <= range[1])) }
}
