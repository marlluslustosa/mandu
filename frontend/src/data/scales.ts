import { uid, type Column, type Prepared } from '../model/types.ts'

/** Perguntas respondidas com as mesmas palavras, e o número de cada resposta, do menor para o maior. */
export interface WordScale {
  columns: string[]
  /** Resposta como está no arquivo e o seu número; nulo é resposta em branco, como “Não sei”. */
  levels: [answer: string, value: number | null][]
  /** O número já veio escrito na resposta, como em “1 - Discordo totalmente”. */
  given?: true
  /** Respostas que não combinam com a escala: quem decide é a pessoa. Não estão em `levels`. */
  doubts?: Doubt[]
}
export interface Doubt {
  answer: string
  count: number
  /** Resposta da escala que parece ser a mesma, com erro de digitação. */
  like?: string
  /** Respostas vizinhas, quando a dúvida é entre elas. */
  near?: string[]
}

/** Mais respostas diferentes do que isto é texto livre; menos, só duas opções, que servem melhor como grupos. */
const [LEAST, MOST] = [3, 11]
/** “Satisfeito(a)” e “satisfeito/a” valem “satisfeito”. */
export const plain = (s: string) =>
  s.replace(/\((?:a|o)s?\)|(\p{L}{3})\/(?:a|o)s?(?!\p{L})/giu, '$1').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const only = (s: string) => new RegExp(`^(?:${s})$`)
const word = (s: string) => new RegExp(`(?:^| )(?:${s})(?= |$)`)

export const BLANK = only('(?:eu )?nao sei(?: (?:responder|opinar|dizer|informar|avaliar))?|nao se aplica|nao aplicavel|n a|(?:prefiro|prefere) nao (?:responder|dizer|opinar|informar|declarar)|sem resposta|nao respondeu|nao respondido|nao inform(?:ado|ou)|sem informacao|em branco|vazio|missing|ns nr|ns|nr|s r|(?:i )?(?:don t|do not) know|not applicable|does not apply|prefer not to (?:say|answer|respond)|no answer')
const MIDDLE = only('(?:nem|nao) .+ nem .+|nem (?:concordo|discordo)|neither(?: .+ n?or .+)?|(?:neutr[oa]|neutral|indiferente)(?: .+)?|tanto faz|indecis[oa]|undecided|(?:sem|nao tenho) opiniao(?: formada)?|no opinion|medi[oa]|median[oa]|moderad[oa]|intermediari[oa]|medium|moderate|average|igual|nao mudou|ficou igual|(?:about )?(?:the )?same|no change|unchanged')

/** Palavras de quantidade, com o lugar de cada uma. As três primeiras faixas ficam abaixo do meio: “nada satisfeito”. */
const [NONE, LITTLE, FEW, PLAIN] = [-1.5, -1, -0.5, 2]
const AMOUNTS = ([
  ['nem um pouco|de forma alguma|de jeito nenhum|de modo algum|em nada|nada|not at all|not|nao|sem', NONE],
  ['muito pouc[oa]|quase nada|very little', LITTLE],
  ['um pouco|um pouquinho|levemente|ligeiramente|slightly|a little bit|a little|mildly', 1],
  ['pouc[oa]|little', FEW],
  ['quite a bit', 3],
  ['somewhat|tend to|tendo a|a bit', 1.25],
  ['parcialmente|em partes?|mais ou menos|moderadamente|razoavelmente|medianamente|relativamente|partially|partly|in part|moderately|fairly|rather|to some extent', 1.5],
  ['totalmente|plenamente|completamente|inteiramente|integralmente|absolutamente|extremamente|muitissimo|demais|totally|completely|fully|entirely|absolutely|extremely|very strongly', 4],
  ['muit[oa]|bastante|fortemente|em grande parte|strongly|very much|very|highly|quite|a lot|mostly|much', 3],
] as [string, number][]).map(([s, amount]) => ({ is: word(s), amount }))

/** Pares de opostos: o lado de cima e o de baixo. O primeiro é o da concordância, em que “pouco” é um lado, e não falta dele. */
const PAIRS = ([
  ['concord(?:o|a|ar)|de acordo|agree', 'discord(?:o|a|ar)|em desacordo|disagree'],
  ['satisfeit[oa]s?|satisfied', 'insatisfeit[oa]s?|dissatisfied|unsatisfied'],
  ['provavel|likely|probable', 'improvavel|unlikely|improbable'], ['facil|easy', 'dificil|difficult|hard'],
  ['a favor|favoravel|favou?rable|in favou?r', 'contra|contrari[oa]|desfavoravel|unfavou?rable|against|opposed'],
  ['alt[oa]|elevad[oa]|high', 'baix[oa]|low'], ['forte|strong', 'frac[oa]|weak'], ['segur[oa]|safe', 'insegur[oa]|unsafe'], ['util|useful', 'inutil|useless'],
  ['confortavel|comfortable', 'desconfortavel|uncomfortable'], ['positiv[oa]|positive', 'negativ[oa]|negative'], ['verdadeir[oa]|verdade|true', 'fals[oa]|mentira|false|untrue'],
  ['important', 'unimportant'], ['aumentou|increased', 'diminuiu|decreased'], ['melhorou|improved', 'piorou|worsened'], ['melhor|better', 'pior|worse'],
] as [string, string][]).map(([up, down]) => ({ up: word(up), down: word(down) }))

/** Escalas com palavras próprias, da menor para a maior. */
const LADDERS = [
  [
    'nunca|jamais|nenhuma vez|em nenhum momento|nunca ou quase nunca|never|none of the time', 'quase nunca|muito raramente|rarissimamente|hardly ever|almost never|very rarely', 'raramente|raras vezes|poucas vezes|rarely|seldom|infrequently|a little of the time',
    'de vez em quando|vez ou outra|ocasionalmente|eventualmente|esporadicamente|occasionally|once in a while', '(?:as|algumas) vezes|metade das vezes|sometimes|some of the time|about half the time',
    'frequentemente|com frequencia|muitas vezes|regularmente|often|frequently|regularly', 'geralmente|normalmente|usualmente|na maior(?:ia| parte) das vezes|a maior parte do tempo|muito frequentemente|com muita frequencia|usually|generally|very often|most of the time',
    'quase sempre|almost always|nearly always', 'sempre|todas as vezes|o tempo todo|sempre ou quase sempre|quase sempre ou sempre|always|all (?:of )?the time',
  ],
  [
    'pessim[oa]|horrivel|terrible|awful', 'muito ruim|muito ma|muito mau|very (?:bad|poor)', 'ruim|ma|mau|frac[oa]|insuficiente|bad|poor', 'regular|razoavel|medi[oa]|median[oa]|aceitavel|mais ou menos|neutr[oa]|nem (?:bo[ma]|ruim) nem (?:bo[ma]|ruim)|fair|average|acceptable|ok|okay|neutral|neither (?:good|bad|poor) n?or (?:good|bad|poor)',
    'bom|boa|good', 'muito bo[ma]|very good', 'otim[oa]|great', 'excelente|excellent|outstanding',
  ],
  ['ausente|nenhum[a]?|none|absent', 'muito leve|very mild', 'leve|mild', 'moderad[oa]|moderate', 'intens[oa]|grave|sever[oa]|severe', 'muito (?:intens[oa]|grave)|very severe', 'extrem[oa]|insuportavel|extreme'],
].map((steps) => steps.map(only))

/** `family` diz de que se fala; vazio é o meio da escala, que serve a todas. */
interface Placed { family: string; side: 1 | -1; amount: number }

/** Em que altura a resposta está; `null` é em branco; `undefined`, não reconhecida. */
function place(text: string): Placed | null | undefined {
  if (BLANK.test(text)) return null
  if (MIDDLE.test(text)) return { family: '', side: 1, amount: 0 }
  const found = AMOUNTS.find((x) => x.is.test(text))
  const rest = found ? text.replace(found.is, '').replace(/ +/g, ' ').trim() : text
  // “Não concordo totalmente” pode ser um meio-termo ou um não.
  if (AMOUNTS.some((x) => x.is.test(rest))) return undefined
  const amount = found?.amount ?? PLAIN
  if (!rest) return { family: 'quanto', side: 1, amount }
  for (const [i, { up, down }] of PAIRS.entries()) {
    if (down.test(rest)) return { family: `par ${i}`, side: -1, amount }
    // “Não concordo” é discordar; “não importante” é só o começo da escala.
    if (up.test(rest)) return i === 0 && amount === NONE ? { family: `par ${i}`, side: -1, amount: PLAIN } : { family: `par ${i}`, side: 1, amount }
  }
  return rest.split(' ').length <= 3 ? { family: `só ${rest}`, side: 1, amount } : undefined
}

/** “1 - Discordo totalmente” ou “Discordo totalmente (1)”: o número já está na resposta. */
function numbered(s: string): { value: number; rest: string } | null {
  const x = s.trim()
  if (/^\d{1,2}$/.test(x)) return { value: Number(x), rest: '' }
  const start = /^\(?(\d{1,2})\s*[-–—.:=)]\s*(?!\d)(.+)$/s.exec(x) ?? /^(\d{1,2})\s+\((.+)\)$/s.exec(x)
  if (start) return { value: Number(start[1]), rest: start[2] }
  const end = /^(.*\D)[([]\s*(\d{1,2})\s*[)\]]$/s.exec(x) ?? /^(.*[^\d\s])\s*[-–—=:]\s*(\d{1,2})$/s.exec(x)
  return end ? { value: Number(end[2]), rest: end[1] } : null
}

interface Read {
  family: string
  ranks: Map<string, number | null>
  /** Tem dois lados iguais, como discordar e concordar. “Nada” e “pouco” são começo de escala, e não um lado. */
  mirrored: boolean
}

/** Lê as respostas de uma coluna. Basta uma que não caiba na escala para a coluna continuar em palavras. */
function read(answers: string[]): Read | null {
  const texts = answers.map(plain)
  /** Duas respostas diferentes no mesmo lugar: a ordem é da pessoa, e não da ferramenta. */
  const ordered = (family: string, ranks: (number | null)[], mirrored = false): Read | null => {
    const seen = new Map<number, string>()
    for (const [i, rank] of ranks.entries()) {
      if (rank === null) continue
      if ((seen.get(rank) ?? texts[i]) !== texts[i]) return null
      seen.set(rank, texts[i])
    }
    return seen.size > 1 ? { family, mirrored, ranks: new Map(answers.map((a, i) => [a, ranks[i]])) } : null
  }
  const own = answers.map((a, i) => (BLANK.test(texts[i]) ? null : numbered(a)))
  if (own.every((x, i) => x || BLANK.test(texts[i])) && own.some((x) => x?.rest)) {
    // Categorias numeradas, como “1 - Solteiro”, não são uma escala.
    if (own.some((x) => x?.rest === '') || read(own.flatMap((x) => (x ? [x.rest] : [])))) return ordered('número', own.map((x) => x?.value ?? null))
  }
  for (const [i, steps] of LADDERS.entries()) {
    const at = texts.map((x) => (BLANK.test(x) ? null : steps.findIndex((s) => s.test(x))))
    if (!at.includes(-1)) return ordered(`degraus ${i}`, at)
  }
  const placed = texts.map(place)
  if (placed.includes(undefined)) return null
  const families = new Set(placed.flatMap((x) => (x?.family ? [x.family] : [])))
  // “Nada”, “pouco” e “muito importante” falam da mesma coisa.
  if (families.size === 2) families.delete('quanto')
  if (families.size !== 1) return null
  const [family] = families
  const mine = placed.filter((x) => x?.family === family) as Placed[]
  // “Sim” e “não” não são quantidades: a palavra desconhecida precisa vir com “muito”, “pouco”…
  if (family.startsWith('só ') && mine.every((x) => x.amount === PLAIN)) return null
  // “Pouco satisfeito” é quase insatisfeito; “concordo pouco” ainda é concordar.
  const both = family === 'par 0' || ([1, -1] as const).every((side) => mine.some((x) => x.side === side && x.amount === FEW))
  const rank = ({ side, amount }: Placed) => side * (both && amount === FEW ? 1 : both && amount === LITTLE ? 0.5 : amount)
  const small = (x: Placed) => x.amount === NONE || (!both && x.amount < 0)
  return ordered(family, placed.map((x) => (x ? rank(x) : null)), family.startsWith('par ') && !mine.some(small))
}

const ranksOf = (r: Read[]) => new Set(r.flatMap((x) => [...x.ranks.values()].filter((v) => v !== null)))

/** Os lugares da escala, até os que ninguém marcou: quem tem “concordo totalmente” tem “discordo totalmente”. */
function places(r: Read[]): number[] {
  const ranks = ranksOf(r)
  const has = (v: number) => ranks.has(v)
  const [up, down] = [[...ranks].filter((v) => v > 0), [...ranks].filter((v) => v < 0)]
  if (r.every((x) => x.mirrored) && (up.every((v) => has(-v)) || down.every((v) => has(-v)))) for (const v of [...ranks]) if (v) ranks.add(-v)
  return [...ranks].sort((a, b) => a - b)
}

interface Seen { name: string; read: Read; counts: Map<number, number>; total: number; doubts: Doubt[] }

/** Na mesma base, uma escala de 5 e outra de 7 respostas usam as mesmas palavras; cada uma tem os seus números. */
function apart(list: Seen[]): Seen[][] {
  const sets = new Map<string, Seen[]>()
  for (const x of list) { const k = places([x.read]).join(); sets.set(k, [...(sets.get(k) ?? []), x]) }
  const whole = places(list.map((x) => x.read))
  const [alone, together]: [Seen[][], Seen[]] = [[], []]
  for (const [key, own] of sets) {
    const lacking = whole.filter((v) => !key.split(',').includes(String(v)))
    const others = list.filter((x) => !own.includes(x))
    const share = others.reduce((s, x) => s + lacking.reduce((n, v) => n + (x.counts.get(v) ?? 0), 0), 0) / others.reduce((s, x) => s + x.total, 0)
    // Três perguntas sem uma só resposta que as outras têm de sobra: não foi acaso, a opção não existia.
    // Duas bastam quando a escala delas já está completa dos dois lados.
    const own2 = [...ranksOf(own.map((x) => x.read))]
    const enough = own.length >= 3 || (own2.length > 3 && own.every((x) => x.read.mirrored) && own2.every((v) => own2.includes(-v)))
    if (lacking.length && enough && own.reduce((s, x) => s + x.total, 0) * Math.log1p(-share) < Math.log(1e-6)) alone.push(own)
    else together.push(...own)
  }
  return [...(together.length ? [together] : []), ...alone]
}

/** Quantas letras trocar, pôr, tirar ou inverter com a vizinha para uma palavra virar a outra. */
export function distance(a: string, b: string): number {
  let last: number[] = []
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      const swap = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? last[j - 2] + 1 : Infinity
      next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), swap))
    }
    last = row
    row = next
  }
  return row[b.length]
}
/** A parecida com esta por erro de digitação; nada quando duas servem igualmente. */
export function typoOf(answer: string, others: string[]): string | undefined {
  const a = plain(answer)
  if (a.length < 4) return undefined
  const by = others.map((o) => ({ o, d: distance(a, plain(o)) })).filter((x) => x.d > 0 && x.d <= (a.length > 7 ? 2 : 1)).sort((x, y) => x.d - y.d)
  // “Turma 1” e “Turma 2” não são erro de digitação.
  if (!by.length || a.replace(/\D/g, '') !== plain(by[0].o).replace(/\D/g, '')) return undefined
  return by.length > 1 && by[1].d === by[0].d && plain(by[1].o) !== plain(by[0].o) ? undefined : by[0].o
}

const FILLER = /(?:^| )(?:eu|estou|sou|fico|sinto|me|e|i|am|sim|yes|com|isso|it|is)(?= |$)/g
/** Todas as palavras da resposta são de escala. O que sobra pode ser erro de digitação. */
function whole(answer: string, family = ''): boolean {
  const text = plain(answer)
  if (BLANK.test(text) || MIDDLE.test(text) || LADDERS.some((l) => l.some((s) => s.test(text)))) return true
  let rest = text
  for (const { is } of AMOUNTS) if (is.test(rest)) { rest = rest.replace(is, ' ').trim(); break }
  for (const { up, down } of PAIRS) if (down.test(rest) || up.test(rest)) { rest = rest.replace(down, ' ').replace(up, ' '); break }
  rest = rest.replace(FILLER, ' ').replace(/ +/g, ' ').trim()
  return !rest || (family.startsWith('só ') && rest === family.slice(3))
}

/** Lê uma coluna separando as poucas respostas que não combinam com as outras. */
function readMost(times: Map<string, number>): { read: Read; doubts: Doubt[] } | null {
  const all = [...times.keys()]
  const total = [...times.values()].reduce((a, b) => a + b, 0)
  const rare = (a: string) => { const n = times.get(a)!; return n <= total * 0.05 || (n <= 2 && total >= 20) }
  const full = read(all)
  const odd = (a: string) => rare(a) && (numbered(a)?.rest === '' ? full?.family !== 'número' : !whole(a, full?.family))
  let strange = all.filter(odd)
  if (full) {
    const fine = all.filter((a) => !strange.includes(a))
    strange = strange.filter((a) => typoOf(a, fine))
    if (!strange.length) return { read: full, doubts: [] }
  }
  if (!strange.length || strange.reduce((n, a) => n + times.get(a)!, 0) > total * 0.15) return full && { read: full, doubts: [] }
  const rest = all.filter((a) => !strange.includes(a))
  const core = read(rest)
  if (!core || rest.length > MOST) return full && { read: full, doubts: [] }
  return { read: core, doubts: strange.map((answer) => { const like = typoOf(answer, rest); return { answer, count: times.get(answer)!, ...(like ? { like } : {}) } }) }
}

/** Uma resposta que quase ninguém deu e não tem par do outro lado, em uma escala completa sem ela, como “concordo” entre “parcialmente” e “totalmente”. */
function suspend(list: Seen[]): Seen[] {
  if (!list.every((x) => x.read.mirrored)) return list
  const counts = new Map<number, number>()
  for (const x of list) for (const [rank, n] of x.counts) counts.set(rank, (counts.get(rank) ?? 0) + n)
  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  const lone = [...counts].filter(([rank, n]) => rank && !counts.has(-rank) && total >= 20 && (n <= total * 0.02 || n <= 2)).map(([rank]) => rank)
  const rest = [...counts.keys()].filter((v) => !lone.includes(v)).sort((a, b) => a - b)
  if (!lone.length || rest.length < 4 || !rest.every((v) => rest.includes(-v))) return list
  const at = (rank: number) => list.flatMap((x) => [...x.read.ranks]).find(([, v]) => v === rank)?.[0]
  return list.map((x) => {
    const out = [...x.read.ranks].filter(([, v]) => v !== null && lone.includes(v))
    if (!out.length) return x
    const ranks = new Map([...x.read.ranks].filter(([, v]) => v === null || !lone.includes(v)))
    const kept = new Map([...x.counts].filter(([v]) => !lone.includes(v)))
    return {
      ...x, read: { ...x.read, ranks }, counts: kept, total: [...kept.values()].reduce((a, b) => a + b, 0),
      doubts: [...x.doubts, ...out.map(([answer, v]) => ({ answer, count: x.counts.get(v!)!, near: [rest.findLast((r) => r < v!), rest.find((r) => r > v!)].flatMap((r) => (r === undefined ? [] : (at(r) ?? []))) }))],
    }
  })
}

/** Quantas vezes cada resposta aparece; nulo quando são respostas diferentes demais. */
export function tally(values: (string | number | null)[], most = Infinity): Map<string, number> | null {
  const times = new Map<string, number>()
  for (const v of values) if (v !== null) { const k = String(v); times.set(k, (times.get(k) ?? 0) + 1); if (times.size > most) return null }
  return times
}

/** Escalas respondidas em palavras, como as do Google Forms. */
export function wordScales(columns: Column[]): WordScale[] {
  const groups = new Map<string, Seen[]>()
  for (const c of columns) {
    if (c.kind !== 'text') continue
    const times = tally(c.values, MOST + 14)
    if (!times || times.size < 2) continue
    const most = readMost(times)
    if (!most || most.read.ranks.size > MOST) continue
    const { read: r, doubts } = most
    const counts = new Map<number, number>()
    for (const [answer, rank] of r.ranks) if (rank !== null) counts.set(rank, (counts.get(rank) ?? 0) + times.get(answer)!)
    groups.set(r.family, [...(groups.get(r.family) ?? []), { name: c.name, read: r, counts, total: [...counts.values()].reduce((a, b) => a + b, 0), doubts }])
  }
  return [...groups].flatMap(([family, all]) => (family === 'número' ? [all] : apart(suspend(all))).flatMap((list): WordScale[] => {
    if (ranksOf(list.map((x) => x.read)).size < LEAST) return []
    const given = family === 'número'
    const at = given ? [] : places(list.map((x) => x.read))
    const levels = new Map(list.flatMap((x) => [...x.read.ranks].map(([answer, rank]) => [answer, rank === null || given ? rank : at.indexOf(rank) + 1] as const)))
    const doubts = new Map<string, Doubt>()
    for (const d of list.flatMap((x) => x.doubts)) if (!levels.has(d.answer)) doubts.set(d.answer, { ...d, count: d.count + (doubts.get(d.answer)?.count ?? 0) })
    return [{ columns: list.map((x) => x.name), levels: [...levels].sort(([, a], [, b]) => (a ?? Infinity) - (b ?? Infinity)), ...(given ? { given } : {}), ...(doubts.size ? { doubts: [...doubts.values()] } : {}) }]
  }))
}

/** O registro da troca, para a tela, o registro e o relatório. */
export const wordsReplaced = (columns: Column[], s: WordScale): Prepared => ({
  id: uid('p'), kind: 'numbers', made: [], from: s.columns,
  count: columns.reduce((n, c) => n + (s.columns.includes(c.name) ? (c.values as unknown[]).filter((v) => v !== null).length : 0), 0),
  how: s.levels.map(([answer, value]) => `${answer.replaceAll('; ', ', ')} → ${value ?? ''}`).join('; '),
})

/** As mesmas colunas, com números no lugar das palavras. */
export function toNumbers(columns: Column[], scales: WordScale[]): Column[] {
  const of = new Map(scales.flatMap((s) => { const m = new Map(s.levels); return s.columns.map((c) => [c, m] as const) }))
  return columns.map((c) => {
    const m = of.get(c.name)
    return m && c.kind === 'text' ? { ...c, kind: 'number' as const, values: c.values.map((v) => (v === null ? null : (m.get(v) ?? null))) } : c
  })
}
