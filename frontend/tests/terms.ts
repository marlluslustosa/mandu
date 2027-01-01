import { expect, it } from 'vitest'
import { termOf } from '../src/chat/glossary.ts'
import { openExample } from '../src/data/examples.ts'
import { exampleOf } from '../src/data/prefill.ts'
import { also, recipes, type Key, type Recipe } from '../src/data/recipes.ts'
import type { Section } from '../src/report/types.ts'
import { follow } from './recipes.ts'

/** Títulos que já se explicam sozinhos. */
const plain = {
  pt: 'Coluna;Linha;Coluna e grupo;Grupo;Grupos;Constructo;Indicador;Pergunta;Perguntas;Variável;Item;Par;Par de colunas;Combinação;Resposta;Escala;Momento;Estudo;Linha dos dados;Ligações de;Todos;não;sim;Menos;Mais;Tipo;Segmento;Simples;Estendido;Ordem superior;Moderação;Sem;Pessoas por grupo;Opção;Trajeto de mediação;Interação;Constructo formativo;Característica;Situação;Momento 1;Momento 2'.split(';'),
  en: 'Column;Row;Column and group;Group;Groups;Construct;Indicator;Question;Questions;Variable;Item;Pair;Combination;Answer;Scale;Moment;Study;Data row;Links of;All;Everyone;no;yes;Type;Kind;Segment;Simple;Extended;Higher-order;Moderation;Without;People per group;Characteristic;Situation;Moment 1;Moment 2'.split(';'),
}
/** Nomes que vêm dos dados do exemplo, e não da ferramenta. */
async function namesOf(r: Recipe, lang: 'pt' | 'en') {
  const p = await openExample(exampleOf(r.example)!, lang, true, r.model)
  const d = p.dataset!
  return [
    ...d.columns.flatMap((c) => [c.name, ...(c.label ? [c.label] : []), ...Object.values(c.answers ?? {}), ...(c.kind === 'text' ? c.values.map(String) : []), ...(new Set<unknown>(c.values).size < 13 ? c.values.map(String) : [])]),
    ...p.models.flatMap((m) => [m.name, ...m.constructs.map((c) => c.name)]),
  ]
}
export function lost(s: Section, lang: 'pt' | 'en', at: string, names: string[]): string[] {
  const own = new Set([...names, ...plain[lang]].map((n) => n.toLowerCase()))
  const fromData = (x: string) => own.has(x.toLowerCase()) || /^(\d+|T\d\d|[A-Z])$/.test(x) || names.some((n) => n.length > 1 && x.includes(n))
  return s.tables.flatMap((x) => [x.corner ?? '', ...x.columns, ...(x.rows.length < 20 ? x.rows.map((r) => r.head) : [])]).filter((x) => x && !fromData(x) && !/\(\d{4}[ab]?\)|^.{70,}$| (menos|minus) | (→|–|×) /.test(x) && !termOf(x, lang, at)).map((x) => `${at}: ${x}`)
}
const list = (Object.entries(recipes) as [Key, Recipe[]][]).flatMap(([k, rs]) => [...rs, ...(also[k] ?? [])].map((r) => [k, r] as const))

/** Toda coluna e toda linha das tabelas de todas as receitas têm explicação no chat. */
export function covers(lang: 'pt' | 'en', half: 0 | 1) {
  it.each([0, 1, 2])(`em ${lang}, toda coluna e toda linha das análises têm explicação (parte %i)`, async (part) => {
    const out = new Set<string>()
    for (const [k, r] of list.filter((_, i) => i % 6 === part * 2 + half)) {
      const [a, names] = [await follow(k, r, lang), await namesOf(r, lang)]
      for (const s of a.sections) for (const x of lost(s, lang, k.replace(/^\w+:/, ''), names)) out.add(x)
    }
    expect([...out]).toEqual([])
  })
}
