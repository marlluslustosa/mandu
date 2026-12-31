import type { ComponentType } from 'react'
import { create } from 'zustand'
import { localStore, sessionStore } from '../state/browserStore.ts'

/** Quem não quer o balão desliga uma vez, e ele volta pelo menu Ajuda. */
const KEY = 'mandu.balao'
/** Telas em que a pessoa já usou ou dispensou o balão: nelas, ele não volta. */
const DONE = 'mandu.balao.telas'
/** Telas em que ele já apareceu nesta aba e foi deixado de lado. */
const SHOWN = 'mandu.balao.vistas'

const read = (store: typeof localStore, key: string): string[] => {
  try {
    const list: unknown = JSON.parse(store.get(key) ?? '[]')
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}
const [done, shown] = [new Set(read(localStore, DONE)), new Set(read(sessionStore, SHOWN))]
const keep = (set: Set<string>, store: typeof localStore, name: string, key: string) => {
  set.add(key)
  store.set(name, JSON.stringify([...set]))
}
export const alreadySeen = (key: string) => done.has(key) || shown.has(key)

export interface CardProps { of: string; inside: boolean }
interface HintState {
  /** Falso quando a pessoa pediu para não mostrar mais. */
  on: boolean
  /** Tela de que o balão à vista fala. */
  of: string | null
  /** O desenho do balão, que só é baixado quando ele vai aparecer. */
  Card: ComponentType<CardProps> | null
  /** Antes desta hora, ele não volta. */
  quiet: number
  show(of: string, Card: ComponentType<CardProps>): void
  /** `ended`: a pessoa usou ou dispensou, e não só seguiu com o que fazia. */
  hide(ended?: 'used' | 'closed'): void
  turn(on: boolean): void
}
export const useHint = create<HintState>((set, get) => ({
  on: localStore.get(KEY) !== 'nao',
  of: null,
  Card: null,
  quiet: 0,
  show: (of, Card) => {
    keep(shown, sessionStore, SHOWN, of)
    set({ of, Card })
  },
  hide: (ended) => {
    const { of } = get()
    if (!of) return
    if (ended) keep(done, localStore, DONE, of)
    set({ of: null, quiet: Date.now() + (ended === 'closed' ? 300_000 : 60_000) })
  },
  turn: (on) => {
    localStore.set(KEY, on ? 'sim' : 'nao')
    if (on) for (const [list, store, name] of [[done, localStore, DONE], [shown, sessionStore, SHOWN]] as const) { list.clear(); store.drop(name) }
    set({ on, of: null, quiet: 0 })
  },
}))
