import type { Key } from '../data/recipes.ts'
import { cards } from './cards.ts'
import { distance, normalize, stem, tokens } from './text.ts'

/** Análises que respondem por um assunto cuja ficha aponta para outro lugar. */
const extra: Partial<Record<string, Key[]>> = { alfa: ['data:reliability'], rhoc: ['model:pls'], ave: ['model:pls'], htmt: ['model:pls'], fornell: ['model:pls'], poder: ['model:sample'] }
/** Como as pessoas chamam cada análise, tirado das fichas do Perguntar. Nas duas línguas: “survival” também se procura em português. */
const names = new Map<Key, string[]>()
for (const [id, c] of Object.entries(cards)) {
  const list = [...c.name, ...c.words[0], ...c.words[1]].map(normalize)
  for (const key of new Set([...(c.run ? [c.run] : []), ...(extra[id] ?? [])])) names.set(key, [...(names.get(key) ?? []), ...list])
}
export const wordsOf = (key: Key): readonly string[] => names.get(key) ?? []

const small = new Set('a o as os um uma de do da dos das em no na nos nas e ou para por com que the an of in on and or for to with teste test analise analysis calcular fazer rodar run do'.split(' '))
export interface Entry { key: Key; /** O que está escrito no cartão. */ text: string }

/** Põe na frente a análise que tem aquele nome; depois, as que falam do assunto. */
export function searchAnalyses<E extends Entry>(query: string, entries: E[]): E[] {
  const asked = normalize(query)
  const all = tokens(asked)
  const parts = all.filter((w) => !small.has(w))
  const wanted = (parts.length ? parts : all).map(stem)
  if (!wanted.length) return []
  const scored = entries.map((e) => {
    const known = wordsOf(e.key)
    const own = normalize(e.text)
    const card = tokens(own).map(stem)
    const vocabulary = [...new Set(known.flatMap(tokens))].map(stem)
    let score = known.includes(asked) || known.includes(wanted.join(' ')) ? 60 : known.some((k) => ` ${k} `.includes(` ${asked} `)) ? 30 : 0
    if (` ${own} `.includes(` ${asked} `)) score += 20
    for (const w of wanted) {
      const far = w.length > 7 ? 2 : 1
      /** O quanto a palavra acerta, e a palavra acertada. */
      const hit = (list: string[]): [number, string] => {
        if (list.includes(w)) return [10, w]
        const start = w.length > 1 ? list.find((x) => x.startsWith(w)) : undefined
        if (start) return [6, w]
        const near = w.length > 4 ? list.find((x) => x.length > 4 && distance(x, w, far) <= far) : undefined
        return near ? [3, near] : [0, w]
      }
      const [[a, x], [b, y]] = [hit(card), hit(vocabulary)]
      if (!a && !b) return { e, score: 0 }
      const word = a > b ? x : y
      // Entre empatados, vem antes a análise que mais usa aquele nome.
      score += Math.max(a, b) + Math.min(0.9, known.filter((k) => k.includes(word)).length / 20)
    }
    return { e, score }
  }).filter((x) => x.score > 0)
  // Com um acerto de verdade, os parecidos por letra trocada só atrapalham.
  const top = Math.max(0, ...scored.map((x) => x.score))
  return scored.filter((x) => top < 10 || x.score >= Math.min(10, wanted.length * 6)).sort((a, b) => b.score - a.score).map((x) => x.e)
}
