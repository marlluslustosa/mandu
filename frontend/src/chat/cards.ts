import { plsCards } from './cards-pls.ts'
import { more } from './cards-more.ts'
import { startCards } from './cards-start.ts'
import { specialCards } from './cards-special.ts'
import { wideCards } from './cards-wide.ts'
import { latestCards } from './cards-latest.ts'
import { statsCards } from './cards-stats.ts'
import { differences, toolCards } from './cards-tool.ts'
import type { Card, Intent, P } from './types.ts'

const all: Record<string, Card> = { ...plsCards, ...statsCards, ...specialCards, ...wideCards, ...latestCards, ...startCards, ...toolCards }
export const cards: Record<string, Card> = Object.fromEntries(Object.entries(all).map(([id, c]) => [id, { ...more[id], ...c }]))
export type TopicId = keyof typeof plsCards | keyof typeof statsCards | keyof typeof specialCards | keyof typeof wideCards | keyof typeof latestCards | keyof typeof startCards | keyof typeof toolCards

/** Texto da diferença entre dois assuntos, em qualquer ordem. */
export function differenceOf(a: string, b: string): { key: string; text: P } | null {
  // A fatorial confirmatória mora na ficha do CB-SEM.
  if ([a, b].sort().join() === 'cbsem,fatorial') return { key: 'fatorial+cfa', text: differences['fatorial+cfa'] }
  for (const key of [`${a}+${b}`, `${b}+${a}`]) if (differences[key]) return { key, text: differences[key] }
  return null
}

/** Diz se o assunto tem resposta própria para o que foi perguntado. */
export function has(topic: string, intent: Intent): boolean {
  const c = cards[topic]
  if (c.only) return true
  if (intent === 'fonte') return !!(c.by || c.limit)
  if (intent === 'meu') return !!c.section || !!c.run?.startsWith('data:') || topic === 'constructo'
  if (intent === 'fazer') return !!(c.fazer || c.run || c.go || c.section)
  if (intent === 'oque') return !!(c.oque || c.run)
  return !!c[intent]
}
