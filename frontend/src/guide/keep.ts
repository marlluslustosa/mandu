import { z } from 'zod'
import { idOf, recipes, type Key } from '../data/recipes.ts'
import type { Project } from '../state/project.ts'
import type { Guide } from './steps.ts'

/** A análise guiada como fica guardada, para voltar igual depois de recarregar a página. */
export const keptGuideSchema = z.object({
  key: z.string().refine((k) => k in recipes) as unknown as z.ZodType<Key>,
  recipe: z.looseObject({ example: z.string(), ask: z.object({ pt: z.string(), en: z.string() }) }).optional() as unknown as z.ZodOptional<z.ZodType<NonNullable<Guide['recipe']>>>,
  seen: z.array(z.string()),
  wait: z.string().optional(),
  redo: z.object({ on: z.string(), construct: z.string(), parts: z.array(z.string()) }).optional(),
  /** Já saiu um resultado novo. Os que existiam antes são reconhecidos pelo objeto, que muda ao recarregar. */
  done: z.boolean(),
})
export type KeptGuide = z.infer<typeof keptGuideSchema>

/** Resultados desta análise guardados no projeto, valham ou não para o modelo de agora. */
export function storedOf(key: Key, p: Project | null): unknown[] {
  const id = idOf(key)
  if (key.startsWith('data:')) return (p?.dataRuns ?? []).filter((x) => x.id === id).map((x) => x.uid)
  const r = p?.results[p.activeModel]
  return [id === 'bootstrap' ? r?.bootstrap?.value : id === 'predict' ? r?.predict?.value : r?.analyses?.[id]?.value].filter(Boolean)
}
export function keepGuide({ before, ...g }: Guide, p: Project | null): KeptGuide {
  return { ...g, done: storedOf(g.key, p).some((r) => !before.includes(r)) }
}
export function wakeGuide({ done, ...g }: KeptGuide, p: Project | null): Guide {
  return { ...g, before: done ? [] : storedOf(g.key, p) }
}
