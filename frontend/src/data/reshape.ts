import { dataOrigin, uid, type Column, type Dataset, type Prepared } from '../model/types.ts'
import { split, typed, whole } from './prepare.ts'

type Value = number | string | null
export interface Part { name: string; columns: Column[]; rows: number }
export interface Shaped { dataset: Dataset; made: string[] }

/** A mesma pessoa escrita de outro jeito: “ 0123 ”, 123 e “123” valem o mesmo; maiúsculas não contam. */
const keyOf = (v: Value): string | null => {
  if (v === null) return null
  const s = String(v).trim().toLowerCase()
  return !s ? null : /^\d+$/.test(s) ? s.replace(/^0+(?=\d)/, '') : s
}
const free = (used: Set<string>, base: string): string => {
  let name = base
  for (let i = 2; used.has(name); i++) name = `${base}_${i}`
  used.add(name)
  return name
}
/** A base refeita; `from` diz de que linha antiga vem cada nova, para quem estava fora do cálculo continuar fora. */
function rebuilt(d: Dataset, columns: Column[], rows: number, from: number[], out: Set<number>, entry: Omit<Prepared, 'id'>): Dataset {
  const names = new Set(columns.map((c) => c.name))
  const { weight, split: by, ...rest } = d
  const next = { ...rest, columns, rows, ...(weight && names.has(weight.column) ? { weight } : {}), ...(by && names.has(by) ? { split: by } : {}) }
  return { ...split(next, new Set(from.flatMap((r, i) => (out.has(r) ? [i] : [])))), revision: `${dataOrigin(d)}~${uid('')}`, steps: undefined, prepared: [...(d.prepared ?? []), { id: uid('p'), ...entry }] }
}
const at = (d: { columns: Column[] }, name: string) => d.columns.find((c) => c.name === name)
/** Valores de uma coluna nas linhas pedidas; -1 fica em branco. */
const rowsOf = (c: Column, rows: number[]): Column => ({ ...c, values: rows.map((r) => (r < 0 ? null : c.values[r])) }) as Column

// ------------------------------------------------------------- juntar arquivos
/** Colunas que podem identificar cada pessoa nos dois arquivos; a primeira é a mais provável. */
export function keys(a: Part, b: Part): [string, string][] {
  const read = (p: Part) => p.columns.map((c) => { const v = c.values.map(keyOf); return { name: c.name, set: new Set(v.filter((x) => x !== null)), n: v.filter((x) => x !== null).length } })
  const [left, right] = [read(a), read(b)]
  return left.flatMap((x) => right.map((y) => {
    let same = 0
    for (const v of y.set) if (x.set.has(v)) same++
    const alike = x.name.trim().toLowerCase() === y.name.trim().toLowerCase()
    // Vale mais quem tem valores que não se repetem e quem combina nos dois arquivos.
    const alone = Math.max(x.set.size / Math.max(1, x.n), y.set.size / Math.max(1, y.n))
    const both = same / Math.max(1, Math.min(x.set.size, y.set.size))
    return { pair: [x.name, y.name] as [string, string], score: same > 2 && alone > 0.9 ? both * alone + (alike ? 0.5 : 0) : 0 }
  })).filter((x) => x.score > 0.3).sort((p, q) => q.score - p.score).map((x) => x.pair)
}
export interface Match { both: number; onlyFirst: number; onlySecond: number; repeatedFirst: number; repeatedSecond: number }
const index = (c: Column) => {
  const m = new Map<string, number[]>()
  c.values.forEach((v, i) => { const k = keyOf(v); if (k !== null) m.set(k, [...(m.get(k) ?? []), i]) })
  return m
}
/** Como os dois arquivos combinam, para a pessoa conferir antes de juntar. */
export function matching(d: Dataset, b: Part, on: [string, string]): Match {
  const { d: full } = whole(d)
  const [x, y] = [index(at(full, on[0])!), index(at(b, on[1])!)]
  const count = (m: Map<string, number[]>, o: Map<string, number[]>) => [...m.keys()].filter((k) => o.has(k)).length
  const both = count(x, y)
  const more = (m: Map<string, number[]>) => [...m.values()].filter((v) => v.length > 1).length
  return { both, onlyFirst: x.size - both, onlySecond: y.size - both, repeatedFirst: more(x), repeatedSecond: more(y) }
}
/** Traz as colunas do segundo arquivo. `stay`: quem fica quando só está em um deles. */
export function joinData(d: Dataset, b: Part, on: [string, string], stay: 'first' | 'both' | 'all'): Shaped | 'repeated' | 'none' {
  const { d: full, out } = whole(d)
  const [x, y] = [index(at(full, on[0])!), index(at(b, on[1])!)]
  const m = matching(d, b, on)
  if (!m.both) return 'none'
  // Com repetição dos dois lados, não dá para saber que linha combina com qual.
  if ([...y].some(([k, v]) => v.length > 1 && (x.get(k)?.length ?? 0) > 1)) return 'repeated'
  const pairs: [number, number][] = []
  at(full, on[0])!.values.forEach((v, i) => {
    const k = keyOf(v)
    const mates = k === null ? undefined : y.get(k)
    if (mates) for (const j of mates) pairs.push([i, j])
    else if (stay !== 'both') pairs.push([i, -1])
  })
  if (stay === 'all') at(b, on[1])!.values.forEach((v, j) => { const k = keyOf(v); if (k === null || !x.has(k)) pairs.push([-1, j]) })
  const [first, second] = [pairs.map((p) => p[0]), pairs.map((p) => p[1])]
  const used = new Set(full.columns.map((c) => c.name))
  const made: string[] = []
  const brought = b.columns.filter((c) => c.name !== on[1]).map((c) => { const name = free(used, c.name); made.push(name); return { ...rowsOf(c, second), name } as Column })
  if (!made.length) return 'none'
  const columns = full.columns.map((c) => {
    const own = rowsOf(c, first)
    if (c.name !== on[0] || stay !== 'all') return own
    const other = at(b, on[1])!
    return { ...own, ...typed(c.name, pairs.map(([i, j]): Value => (i < 0 ? other.values[j] : c.values[i]))) } as Column
  })
  return { dataset: rebuilt(d, [...columns, ...brought], pairs.length, first, out, { kind: 'join', made, count: m.both, from: [on[0]], how: b.name }), made }
}
/** Mais casos com as mesmas perguntas, um arquivo embaixo do outro. */
export function appendData(d: Dataset, b: Part): Shaped | 'none' {
  const { d: full, out } = whole(d)
  const plain = (s: string) => s.trim().toLowerCase()
  const other = new Map(b.columns.map((c) => [plain(c.name), c]))
  if (!full.columns.some((c) => other.has(plain(c.name)))) return 'none'
  const blank = (n: number): Value[] => Array.from({ length: n }, () => null)
  const join = (c: Column, v: Value[]) => ({ ...c, ...typed(c.name, v) }) as Column
  const columns = full.columns.map((c) => { const o = other.get(plain(c.name)); other.delete(plain(c.name)); return join(o?.answers && !c.answers ? { ...c, answers: o.answers } : c, [...c.values, ...(o?.values ?? blank(b.rows))]) })
  const extra = [...other.values()].map((c) => join(c, [...blank(full.rows), ...c.values]))
  const from = Array.from({ length: full.rows + b.rows }, (_, i) => (i < full.rows ? i : -1))
  return { dataset: rebuilt(d, [...columns, ...extra], full.rows + b.rows, from, out, { kind: 'append', made: extra.map((c) => c.name), count: b.rows, how: b.name }), made: extra.map((c) => c.name) }
}

// ------------------------------------------------------------ formato da tabela
export interface Series { name: string; columns: string[] }
const LAST = /\d+(?=\D*$)/
/** Colunas da mesma pergunta em momentos diferentes: nota_1, nota_2, nota_3. */
export function seriesIn(names: string[]): { series: Series[]; moments: string[] } | null {
  const groups = new Map<string, { column: string; moment: string }[]>()
  for (const column of names) {
    const moment = LAST.exec(column)?.[0]
    if (moment === undefined) return null
    const stem = column.replace(LAST, '')
    groups.set(stem, [...(groups.get(stem) ?? []), { column, moment }])
  }
  const all = [...groups.values()]
  if (!all.length || all[0].length < 2) return null
  const moments = all[0].map((x) => x.moment).sort((a, b) => Number(a) - Number(b))
  // Todas as perguntas precisam ter os mesmos momentos.
  if (new Set(moments).size !== moments.length || !all.every((g) => g.length === moments.length && moments.every((m) => g.some((x) => x.moment === m)))) return null
  return { moments, series: [...groups].map(([stem, g]) => ({ name: stem.replace(/[\s_.\-–(]+$/, '').replace(/^[\s_.\-–]+/, '') || g[0].column, columns: moments.map((m) => g.find((x) => x.moment === m)!.column) })) }
}
/** As colunas numéricas que parecem ser a mesma pergunta repetida no tempo. */
export function repeatedColumns(d: Dataset): string[] {
  const stems = new Map<string, string[]>()
  for (const c of d.columns) if (LAST.test(c.name)) { const stem = c.name.replace(LAST, ''); stems.set(stem, [...(stems.get(stem) ?? []), c.name]) }
  return [...stems.values()].filter((v) => v.length > 1).flat()
}
/** De uma linha por pessoa para uma linha por momento. */
export function toLong(d: Dataset, columns: string[], words: { value: string; moment: string; id: string }): Shaped | 'none' {
  if (columns.length < 2) return 'none'
  const { d: full, out } = whole(d)
  const found = seriesIn(columns)
  const order = full.columns.map((c) => c.name).filter((n) => columns.includes(n))
  const { series, moments } = found ?? { series: [{ name: words.value, columns: order }], moments: order }
  const k = moments.length
  const used = new Set(full.columns.filter((c) => !columns.includes(c.name)).map((c) => c.name))
  const from = Array.from({ length: full.rows * k }, (_, i) => Math.floor(i / k))
  const kept = full.columns.filter((c) => !columns.includes(c.name)).map((c) => rowsOf(c, from))
  // Sem isto, não se saberia mais que linhas são da mesma pessoa.
  const known = kept.length > 0 && full.columns.some((c) => { const v = c.values.map(keyOf); return !columns.includes(c.name) && v.every((x) => x !== null) && new Set(v).size === full.rows })
  const id = known ? [] : [typed(free(used, words.id), from.map((r) => r + 1))]
  const moment = typed(free(used, words.moment), from.map((_, i) => (found ? Number(moments[i % k]) : moments[i % k])))
  const values = series.map((s): Column => {
    const all = s.columns.map((n) => at(full, n)!)
    const first = all[0]
    // Os nomes das respostas só seguem se valerem para todos os momentos.
    const answers = all.every((c) => JSON.stringify(c.answers) === JSON.stringify(first.answers)) ? first.answers : undefined
    return { ...typed(free(used, s.name), from.map((r, i) => all[i % k].values[r])), ...(answers ? { answers } : {}) } as Column
  })
  const made = [...id, moment, ...values].map((c) => c.name)
  return { dataset: rebuilt(d, [...id, ...kept, moment, ...values], from.length, from, out, { kind: 'long', made, count: k, from: columns }), made }
}
/** De uma linha por momento para uma linha por pessoa. Sem `moment`, vale a ordem das linhas. */
export function toWide(d: Dataset, id: string, moment?: string): Shaped | { repeated: number } | 'none' | 'many' {
  // Quem está fora do cálculo não entra: a linha nova misturaria momentos de dentro e de fora.
  const people = index(at(d, id)!)
  const when = moment ? at(d, moment)! : null
  const turn = new Map<number, string>()
  let repeated = 0
  for (const rows of people.values()) {
    const seen = new Set<string>()
    rows.forEach((r, i) => {
      const m = when ? when.values[r] : i + 1
      if (m === null) return
      if (seen.has(String(m))) repeated++
      seen.add(String(m))
      turn.set(r, String(m))
    })
  }
  if (repeated) return { repeated }
  const moments = [...new Set(turn.values())].sort((a, b) => (when?.kind === 'text' ? a.localeCompare(b) : Number(a) - Number(b)))
  if (moments.length < 2 || people.size === d.rows) return 'none'
  if (moments.length > 60) return 'many'
  const groups = [...people.values()]
  const used = new Set<string>()
  const made: string[] = []
  const columns = d.columns.filter((c) => c.name !== moment).flatMap((c): Column[] => {
    const fixed = c.name === id || groups.every((rows) => new Set(rows.map((r) => c.values[r]).filter((v) => v !== null)).size <= 1)
    if (fixed) return [{ ...c, name: free(used, c.name), values: groups.map((rows) => rows.map((r) => c.values[r]).find((v) => v !== null) ?? null) } as Column]
    return moments.map((m) => {
      const name = free(used, `${c.name}_${m}`)
      made.push(name)
      return { ...c, ...typed(name, groups.map((rows) => { const r = rows.find((x) => turn.get(x) === m); return r === undefined ? null : c.values[r] })) } as Column
    })
  })
  if (!made.length) return 'none'
  return { dataset: rebuilt({ ...d, excluded: undefined }, columns, groups.length, groups.map((g) => g[0]), new Set(), { kind: 'wide', made, count: moments.length, from: [id, ...(moment ? [moment] : [])] }), made }
}
