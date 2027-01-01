import { create } from 'zustand'
import type { Button, Reply, Way } from './answer.ts'
import type { Intent } from './types.ts'

/** A conversa fica só na memória desta aba: nada é gravado nem enviado. */
interface Turn { id: number; question: string; reply: Reply; /** Tela em que foi feita. */ place?: string | null }
/** De que se falou: o assunto, o que se quis dele e se veio de um botão, que continua o caminho. */
export interface About { topic?: string; intent?: Intent; way?: Way; place?: string | null; follows?: boolean }
interface ChatState {
  turns: Turn[]
  topic?: string
  intent?: Intent
  /** O que já foi lido, como "htmt:oque": não volta a ser oferecido. */
  seen: ReadonlySet<string>
  /** O caminho de assuntos até aqui, do primeiro ao atual. */
  trail: string[]
  /** Pergunta que espera o painel abrir. */
  pending: Button | null
  add(question: string, reply: Reply, about?: About): void
  saw(key: string): void
  clear(): void
}
/** Voltar a um assunto do caminho corta o que veio depois dele; uma pergunta nova começa outro caminho. */
export function walk(trail: string[], topic: string, follows: boolean): string[] {
  const at = trail.indexOf(topic)
  return at >= 0 ? trail.slice(0, at + 1) : follows ? [...trail, topic].slice(-4) : [topic]
}
let id = 0
export const useChat = create<ChatState>((set) => ({
  turns: [],
  seen: new Set(),
  trail: [],
  pending: null,
  add: (question, reply, { topic, intent, way, place, follows } = {}) => set((s) => ({
    turns: [...s.turns.slice(-59), { id: ++id, question, reply, place }],
    ...(topic ? { topic, intent, trail: walk(s.trail, topic, !!follows), seen: new Set(s.seen).add(`${topic}:${way ?? intent}`) } : {}),
  })),
  saw: (key) => set((s) => ({ seen: new Set(s.seen).add(key) })),
  clear: () => set({ turns: [], topic: undefined, intent: undefined, seen: new Set(), trail: [] }),
}))
