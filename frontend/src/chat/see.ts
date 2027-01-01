import { also, recipes, type Key } from '../data/recipes.ts'
import { cards } from './cards.ts'
import { deep, type See } from './deep.ts'

/** Análises em que o exemplo principal não é o que mostra o assunto. */
const better: Record<string, string> = { testet: 'abilities', mann: 'abilities', anova: 'penguins', kruskal: 'penguins', logistica: 'titanic', cox: 'release', fisher: 'interviews', concordancia: 'wine', icc: 'wine' }
const first = new Map<Key, string>()
for (const [id, c] of Object.entries(cards)) if (c.run?.startsWith('data:') && !deep[id] && !first.has(c.run)) first.set(c.run, id)

/** O exemplo de um assunto: o escrito para ele ou, nas análises só com os dados, o que já vem pronto na galeria. */
export function seeOf(topic: string): See | undefined {
  if (deep[topic]) return deep[topic].see
  const { run } = cards[topic]
  if (!run?.startsWith('data:') || (!better[topic] && first.get(run) !== topic)) return undefined
  const list = [...recipes[run], ...(also[run] ?? [])]
  const recipe = better[topic] ? list.find((r) => r.example === better[topic])! : list[0]
  return {
    example: recipe.example, run, does: ['ver esta análise pronta', 'see this analysis done'],
    look: [`a pergunta deste exemplo é “${recipe.ask.pt}” O quadro “O que fazer”, no alto do resultado, traz a resposta em palavras. Depois veja a primeira tabela.`, `the question of this example is “${recipe.ask.en}” The box “What to do”, at the top of the result, gives the answer in words. Then see the first table.`],
  }
}
