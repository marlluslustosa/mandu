import { useEffect, useState } from 'react'
import { sessionStore } from './browserStore.ts'
import type { Key } from '../data/recipes.ts'
import { pendingFor } from '../replica/study.ts'
import { useProject } from './project.ts'

/**
 * O que já foi escolhido em cada janela de análise, enquanto a aba estiver aberta.
 * Recarregar, fechar sem querer ou usar Voltar não obriga a marcar tudo de novo.
 */
const KEY = 'mandu.escolhas'
type Drafts = Record<string, unknown>
let kept: { project: string; drafts: Drafts } | null = null

function draftsOf(project: string): Drafts {
  if (kept?.project === project) return kept.drafts
  try {
    const raw = JSON.parse(sessionStore.get(KEY) ?? 'null') as typeof kept
    if (raw?.project === project && raw.drafts && typeof raw.drafts === 'object') return (kept = raw).drafts
  } catch {
    // Estragado ou de outra versão: começa sem nada.
  }
  return {}
}
/** Onde guardar as escolhas desta janela. Em um estudo que se refaz valem sempre as do autor: nada a lembrar. */
export const draftKey = (key: Key, of = ''): string | null => (pendingFor(key, useProject.getState().project) ? null : `${key} ${of}`)
const here = () => useProject.getState().project?.id ?? ''
export const draftOf = <V>(key: string): V | undefined => draftsOf(here())[key] as V | undefined
export function keepDraft(key: string, value: unknown): void {
  const project = here()
  const { [key]: _old, ...rest } = draftsOf(project)
  kept = { project, drafts: value === undefined ? rest : { ...rest, [key]: value } }
  sessionStore.set(KEY, JSON.stringify(kept))
}

/**
 * Como `useState`, mas lembra a escolha. `start` recebe o que ficou guardado, para
 * conferir se ainda serve; `clear` volta ao começo. Sem chave, não guarda nada.
 */
export function useDraft<V>(key: string | null, start: (kept: V | undefined) => V): [value: V, set: (v: V | ((before: V) => V)) => void, clear: (() => void) | null] {
  const [value, setValue] = useState<V>(() => start(key ? draftOf<V>(key) : undefined))
  const [first, setFirst] = useState(value)
  const [resumed, setResumed] = useState(() => !!key && draftOf(key) !== undefined)
  useEffect(() => {
    if (key && value !== first) keepDraft(key, value)
  }, [key, value, first])
  const clear = () => {
    if (key) keepDraft(key, undefined)
    const fresh = start(undefined)
    setFirst(fresh)
    setValue(fresh)
    setResumed(false)
  }
  return [value, setValue, resumed ? clear : null]
}
