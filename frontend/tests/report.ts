import { flat, type Doc } from '../src/document/blocks.ts'
import { concepts, type ConceptId } from '../src/document/concepts.ts'
import { inSentence, parenthesis, references, type RefKey } from '../src/report/references.ts'

/** Ordens a quem analisa, ou nomes de telas, soltas no meio dos achados do relatório de análise. */
const ASKS = /(?:[:;,] |[.!?] |^)(?:(?:[Pp]ense|[Rr]elate|[Rr]eleia|[Ee]screva|[Vv]eja|[Uu]se|[Pp]rocure|[Cc]onfira|[Cc]ompare|[Tt]rate|[Dd]iga|[Rr]eveja|[Oo]lhe|[Pp]laneje|[Pp]refira|exija|calcule|[Mm]antenha)\b|[Nn]ão (?:escreva|diga|use|compare|mude|planeje|interprete|tire)\b|(?:[Tt]hink of|[Rr]eport the|[Rr]eread|[Ww]rite that|[Ll]ook (?:at|for)|[Tt]reat|[Ss]ay so|[Rr]eview|[Pp]lan (?:for|the)|[Pp]refer the|require a|[Dd]o not (?:write|say|use|compare|change|plan|interpret|draw))\b)[^.]*\./gu
export const asksReader = (text: string): string[] =>
  text.split('\n').filter((x) => !/^(Critérios de leitura|Reading criteria|Recomendações|Recommendations)/.test(x)).flatMap((x) => x.match(ASKS) ?? [])

export function groupBy<T>(items: T[], key: (x: T) => string): T[][] {
  const out = new Map<string, T[]>()
  for (const x of items) out.set(key(x), [...(out.get(key(x)) ?? []), x])
  return [...out.values()]
}
/** Palavras da tela, de conversa ou de propaganda, que não cabem em um texto acadêmico. */
const CASUAL = /\b(?:pessoas?|perguntas?|setas?|cliques?|clicar|botão|botões|caixinhas?|bolinhas?|gente|coisas?|mexer?|puxa|vai (?:bem|mal)|bem-sucedid\w+|people|questions?|arrows?|click|button|things?|guess|does (?:well|poorly))\b/giu
export const casual = (text: string): string[] => text.match(CASUAL) ?? []

const plain = (d: Doc) => d.body.flatMap((b) => (b.kind === 'p' ? [flat(b.text)] : [])).join('\n')
/** Conceitos explicados no documento, na ordem do cadastro. */
export const told = (d: Doc): ConceptId[] => {
  const text = plain(d)
  return (Object.keys(concepts) as ConceptId[]).filter((id) => text.includes(concepts[id][d.lang === 'pt' ? 0 : 1].split(/[[{][a-z]+\d{4}[^\]}]*[\]}]/).sort((a, b) => b.length - a.length)[0].trim()))
}
/** Toda obra chamada no texto está na lista, e toda obra da lista é chamada no texto. */
export function citations(d: Doc): string[] {
  const text = plain(d) + '\n' + d.body.flatMap((b) => (b.kind === 'grid' ? [b.caption, b.note ?? '', ...b.rows.flat()] : [])).join('\n')
  const list = d.body.flatMap((b) => (b.kind === 'ref' ? [flat(b.text)] : []))
  const safe = (v: string) => v.replaceAll('_', '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const groups = groupBy(Object.keys(references) as RefKey[], (k) => `${references[k].names.join('; ')} ${references[k].year}`)
  const forms = groups.flatMap((keys) => {
    const bare = (v: string) => v.replace(/(\d{4})[a-z]$/, '$1')
    return [bare(parenthesis([[keys[0]]]).slice(1, -1)), bare(inSentence(keys[0], d.lang).slice(0, -1))].map((form) => ({ keys, form }))
  }).sort((a, b) => b.form.length - a.form.length)
  const problems: string[] = [], letters = new Map<RefKey[], Set<string>>()
  // Das formas longas às curtas, apagando o que já foi lido: "Raftery (1995)" não é o fim de "Kass e Raftery (1995)".
  let left = text
  for (const { keys, form } of forms) left = left.replace(new RegExp(`(?<!\\p{L})${safe(form)}([a-z]?)(?!\\p{L}|\\d)`, 'gu'), (_, letter: string) => { letters.set(keys, (letters.get(keys) ?? new Set()).add(letter)); return '§' })
  for (const keys of groups) {
    const seen = letters.get(keys) ?? new Set<string>()
    const listed = keys.filter((k) => list.some((v) => v.replace(/, (\d{4})[a-z]\./, ', $1.').startsWith(references[k].full.replaceAll('**', '').replace(/, (\d{4})[a-z]\./, ', $1.'))))
    if (seen.has('') && listed.length !== 1) problems.push(`${keys.join(' ou ')}: ${listed.length ? 'chamada ambígua' : 'chamada sem entrada na lista'}`)
    for (const k of keys) {
      const called = seen.has(references[k].letter ?? '§') || (seen.has('') && listed.includes(k))
      if (called !== listed.includes(k)) problems.push(`${k}: ${called ? 'chamada sem entrada na lista' : 'entrada sem chamada no texto'}`)
    }
  }
  const tool = list.some((v) => v.startsWith('LUSTOSA, Marllus.'))
  if (tool) left = left.replaceAll('Lustosa, 2026', '§')
  else problems.push('a ferramenta não está na lista')
  return [...problems, ...(left.match(/[^.(]{0,60}(?:, |\()(?:1[89]|20)\d\d[a-z]?(?:, p\.[^)]*)?\)/g) ?? []).map((v) => `chamada desconhecida: ${v}`)]
}
/** Tabelas, quadros e figuras que nenhum parágrafo menciona. */
export function uncalled(d: Doc): string[] {
  const called = new Set([...plain(d).matchAll(/(Tabela|Quadro|Figura|Table|Chart|Figure)s? (\d+(?:(?:, | e | and )\d+)*)/g)].flatMap((m) => m[2].split(/, | e | and /).map((k) => `${m[1]} ${k}`)))
  return d.body.flatMap((b) => ((b.kind === 'grid' || b.kind === 'figure') && b.label && !called.has(b.label.replace(/ \(.*/, '')) ? [b.label] : []))
}

/** Tudo o que está escrito dentro das figuras e nas suas legendas. */
export const lettering = (d: Doc): string[] =>
  [...new Set(d.body.flatMap((b) => (b.kind === 'figure' ? [b.caption, ...[...b.svg.matchAll(/<text[^>]*>([^<]*)/g)].map((m) => m[1])] : [])))].filter((x) => /\p{L}{3}/u.test(x))

/** Frases que começam com algarismo, o que a redação acadêmica evita. "p. 118" e "v. 4" não são fim de frase. */
export const digits = (d: Doc): string[] => d.body.flatMap((b) => (b.kind === 'p' ? flat(b.text).match(/(?:^|(?:[\p{L}\d%)”"]{2}|[\d)])[.!?] )\d[^.]{0,60}/gu) ?? [] : []))

/** Pontos e linhas desenhados fora da figura, onde ninguém os vê. */
export const outside = (d: Doc): string[] => d.body.flatMap((b) => {
  if (b.kind !== 'figure') return []
  const [, x0, y0, w, h] = (b.svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/) ?? []).map(Number)
  const at = [
    ...[...b.svg.matchAll(/<circle[^>]*?cx="([-\d.e]+)"[^>]*?cy="([-\d.e]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]),
    ...[...b.svg.matchAll(/<polyline[^>]*?points="([^"]+)"/g)].flatMap((m) => m[1].trim().split(/\s+/).map((v) => v.split(',').map(Number))),
  ]
  const out = at.filter(([x, y]) => !(x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h))
  return out.length ? [`${b.caption}: ${out.length} de ${at.length}, como ${out[0].join(' ')} em ${[x0, y0, w, h].join(' ')}`] : []
})
