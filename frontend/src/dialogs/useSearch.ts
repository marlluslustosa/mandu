import { useEffect, useState } from 'react'
import type { Entry } from '../chat/vocabulary.ts'

export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
type Search = <E extends Entry>(query: string, entries: E[]) => E[]
/** Só pelo texto do cartão, enquanto o vocabulário não chega. */
const simple: Search = (query, entries) => {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return entries.filter((e) => { const all = plain(e.text); return words.every((w) => all.includes(w)) })
}
let loaded: Search | null = null

/** Busca que também entende os nomes técnicos (Kaplan-Meier, Cronbach, qui-quadrado). O vocabulário é o do Perguntar, e só é carregado por quem abre uma lista. */
export function useSearch(): Search {
  const [search, setSearch] = useState<Search>(() => loaded ?? simple)
  useEffect(() => {
    if (loaded) return
    let on = true
    import('../chat/vocabulary.ts').then((m) => {
      loaded = m.searchAnalyses
      if (on) setSearch(() => m.searchAnalyses)
    }, () => {})
    return () => { on = false }
  }, [])
  return search
}
