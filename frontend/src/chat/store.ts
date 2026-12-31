import { create } from 'zustand'
import type { Button, Reply } from './answer.ts'
import type { Intent } from './types.ts'

/** A conversa fica só na memória desta aba: nada é gravado nem enviado. */
interface Turn { id: number; question: string; reply: Reply }
interface ChatState {
  turns: Turn[]
  topic?: string
  intent?: Intent
  /** Pergunta que espera o painel abrir. */
  pending: Button | null
  add(question: string, reply: Reply, topic?: string, intent?: Intent): void
  clear(): void
}
let id = 0
export const useChat = create<ChatState>((set) => ({
  turns: [],
  pending: null,
  add: (question, reply, topic, intent) => set((s) => ({ turns: [...s.turns.slice(-59), { id: ++id, question, reply }], ...(topic ? { topic, intent } : {}) })),
  clear: () => set({ turns: [], topic: undefined, intent: undefined }),
}))
