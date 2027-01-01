import { emMoments, predictMissing } from '../core/em.ts'
import { formatNumber, type Lang, type T } from '../i18n.ts'
import { dataOrigin, uid, type Column, type Dataset, type Prepared } from '../model/types.ts'
import { valuesOf } from '../stats/columns.ts'
import { calculate, FormulaError } from './formula.ts'
import { inspect, tidy, type Finding } from './tidy.ts'

/** O que o usuário pediu para fazer com as colunas. */
export type Recipe =
  | { kind: 'reverse'; columns: string[]; min: number; max: number }
  | { kind: 'combine'; columns: string[]; how: 'mean' | 'sum'; name: string }
  | { kind: 'formula'; text: string; name: string; lang: Lang }
  | { kind: 'recode'; column: string; name: string; map: [string, string][] }
  | { kind: 'cut'; column: string; name: string; limits: number[] }
  | { kind: 'fill'; columns: string[]; how: 'em' | 'mean' }
  | { kind: 'keep'; column: string; values?: string[]; range?: [number | null, number | null] }
  | { kind: 'drop'; cases: number[] }
  | { kind: 'restore' }
  | { kind: 'labels'; labels: Record<string, string> }
  | { kind: 'scores'; columns: { name: string; values: (number | null)[] }[] }

export type PrepareError = 'formula' | 'none' | 'empty' | 'all' | 'singular'
type Values = (number | string | null)[]

export const typed = (name: string, values: Values): Column =>
  values.every((v) => v === null || typeof v === 'number') ? { name, kind: 'number', values: values as (number | null)[] } : { name, kind: 'text', values: values.map((v) => (v === null ? null : String(v))) }

/** Nome que ainda não existe nos dados. */
export function freeName(d: Dataset, base: string): string {
  const used = new Set(d.columns.map((c) => c.name))
  let name = base
  for (let i = 2; used.has(name); i++) name = `${base}_${i}`
  return name
}

/** Todos os casos, com os que estão fora do cálculo de volta ao seu lugar. */
export function whole(d: Dataset): { d: Dataset; out: Set<number> } {
  const x = d.excluded
  if (!x) return { d, out: new Set() }
  const out = new Set(x.cases)
  const rows = d.rows + x.cases.length
  const columns = d.columns.map((c): Column => {
    const away = x.columns.find((k) => k.name === c.name)?.values
    let [i, j] = [0, 0]
    const values = Array.from({ length: rows }, (_, r) => (out.has(r) ? (away?.[j++] ?? null) : c.values[i++]))
    // Um texto entre os casos de fora mantém a coluna como texto.
    return { ...c, ...typed(c.name, values) }
  })
  return { d: { ...d, rows, columns, excluded: undefined }, out }
}
export function split(d: Dataset, out: Set<number>): Dataset {
  if (!out.size) return { ...d, excluded: undefined }
  const cases = [...out].sort((a, b) => a - b)
  const part = (inside: boolean) => d.columns.map((c) => ({ ...c, values: c.values.filter((_, r) => out.has(r) !== inside) }) as Column)
  return { ...d, rows: d.rows - cases.length, columns: part(true), excluded: { cases, columns: part(false) } }
}

/** O que há para arrumar em uma base já aberta, com os casos de fora também. */
export const inspectData = (d: Dataset): { columns: Column[]; findings: Finding[] } => {
  const { d: full, out } = whole(d)
  const apart = new Set((d.prepared ?? []).flatMap((p) => (p.kind === 'split' ? (p.from ?? []) : [])))
  const findings = inspect(full.columns, d.missingCodes).flatMap((f): Finding[] => {
    // O que já está na base só sai se a pessoa pedir.
    if (f.kind === 'out') return [{ ...f, keep: f.columns }]
    if (f.kind === 'many' && apart.has(f.columns[0])) return [{ ...f, on: false }]
    if (f.kind !== 'repeated') return [f]
    const rows = f.rows.filter((i) => !out.has(i))
    return rows.length ? [{ ...f, rows }] : []
  })
  return { columns: full.columns, findings }
}
/** Arruma uma base já aberta. As trocas valem também para os casos que estão fora do cálculo. */
export function tidyData(d: Dataset, findings: Finding[]): Dataset {
  const { d: full, out } = whole(d)
  const { columns, prepared, away } = tidy(full.columns, findings)
  if (!prepared.length) return d
  return { ...split({ ...full, columns }, new Set([...out, ...away])), steps: [...(d.steps ?? []), { do: 'tidy', findings: kept(findings) }], revision: `${dataOrigin(d)}~${uid('')}`, prepared: [...(d.prepared ?? []), ...prepared] }
}
/** Do que a ferramenta só leu, sem haver o que decidir, não é preciso lembrar. */
const kept = (f: Finding[]) => f.filter((x) => !['metric', 'text', 'constant'].includes(x.kind)).map((x) => { if (x.kind !== 'scale') return x; const { first: _, ...rest } = x; return rest })
/** A base que acabou de chegar, com as linhas repetidas fora do cálculo. */
export const tidyNew = (d: Dataset, findings: Finding[]): Dataset => {
  const { columns, prepared, away } = tidy(d.columns, findings)
  return { ...split({ ...d, columns }, new Set(away)), steps: [{ do: 'tidy', findings: kept(findings) }], ...(prepared.length ? { prepared } : {}) }
}

/** Menor e maior resposta destas perguntas. Um valor previsto no preenchimento, como 0,91, não faz parte da escala. */
export function scaleEnds(d: Dataset, names: string[]): [number, number] | null {
  const filled = new Set((d.prepared ?? []).flatMap((p) => (p.kind === 'fill' ? (p.from ?? []) : [])))
  let [min, max] = [Infinity, -Infinity]
  for (const c of d.columns) {
    if (!names.includes(c.name)) continue
    const all = valuesOf(d, c).filter((v): v is number => typeof v === 'number')
    const whole = filled.has(c.name) ? all.filter(Number.isInteger) : all
    for (const v of whole.length ? whole : all) { min = Math.min(min, v); max = Math.max(max, v) }
  }
  return min <= max ? [min, max] : null
}

/** O resultado de uma fórmula, com os casos de fora também, ou o que há de errado nela. */
export function calculated(d: Dataset, r: { text: string; lang: Lang }): ReturnType<typeof calculate> | FormulaError {
  const { d: full, out } = whole(d)
  try {
    return calculate(r.text, full.columns, (c) => valuesOf(full, c), full.rows, r.lang, out)
  } catch (e) {
    if (e instanceof FormulaError) return e
    throw e
  }
}

/** Refaz a base com o pedido. Colunas novas não mudam os resultados do modelo; trocar valores ou casos, sim. */
export function prepareData(d: Dataset, r: Recipe): { dataset: Dataset; made: string[]; count: number } | PrepareError {
  const used = (r.kind === 'formula' && calculated(d, r)) || null
  if (used instanceof FormulaError) return 'formula'
  const { d: full, out } = whole(d)
  const get = (name: string) => valuesOf(full, full.columns.find((c) => c.name === name)!)
  const made: Column[] = []
  let [next, away, count] = [full, out, 0]
  const add = (base: string, values: Values, label?: string) => {
    const c = typed(freeName({ ...full, columns: [...full.columns, ...made] }, base), values)
    made.push(label ? { ...c, label } : c)
  }
  switch (r.kind) {
    case 'reverse':
      for (const name of r.columns) {
        const { label, answers } = full.columns.find((c) => c.name === name)!
        add(`${name}_inv`, get(name).map((v) => (v === null ? null : r.min + r.max - (v as number))), label)
        // O nome acompanha a resposta: o 1 “discordo” passa a ser o 5 “discordo”.
        if (answers) made[made.length - 1].answers = Object.fromEntries(Object.entries(answers).map(([code, text]) => [String(r.min + r.max - Number(code)), text]))
      }
      break
    case 'combine': {
      const all = r.columns.map(get) as (number | null)[][]
      add(r.name, all[0].map((_, i) => {
        const v = all.flatMap((c) => (c[i] === null ? [] : [c[i]!]))
        // A soma de respostas incompletas ficaria menor sem motivo; a média aceita até metade em branco.
        if (r.how === 'sum' ? v.length < all.length : v.length * 2 < all.length || !v.length) return null
        const s = v.reduce((a, b) => a + b, 0)
        return r.how === 'sum' ? s : s / v.length
      }))
      break
    }
    case 'formula':
      add(r.name, (used as { values: Values }).values)
      break
    case 'recode': {
      const to = new Map(r.map)
      const values = get(r.column).map((v) => (v === null ? null : (to.get(String(v))?.trim() ?? String(v)) || null))
      const numeric = values.every((v) => v === null || /^[-+]?\d+([.,]\d+)?$/.test(v))
      add(r.name, numeric ? values.map((v) => (v === null ? null : Number(v.replace(',', '.')))) : values)
      break
    }
    case 'cut': {
      const limits = [...new Set(r.limits)].sort((a, b) => a - b)
      const name = (k: number) => (k === 0 ? `≤ ${limits[0]}` : k === limits.length ? `> ${limits[k - 1]}` : `${limits[k - 1]} < x ≤ ${limits[k]}`)
      add(r.name, get(r.column).map((v) => { if (v === null) return null; const k = limits.findIndex((x) => (v as number) <= x); return `${(k < 0 ? limits.length : k) + 1}: ${name(k < 0 ? limits.length : k)}` }))
      break
    }
    case 'scores':
      for (const s of r.columns) {
        let i = 0
        add(s.name, Array.from({ length: full.rows }, (_, k) => (out.has(k) ? null : s.values[i++])))
      }
      break
    case 'labels':
      next = { ...full, columns: full.columns.map((c) => { if (!(c.name in r.labels)) return c; const { label: _, ...rest } = c; const text = r.labels[c.name].trim(); return (text ? { ...rest, label: text } : rest) as Column }) }
      count = next.columns.filter((c, i) => c.label !== full.columns[i].label).length
      if (!count) return 'none'
      break
    case 'fill': {
      // Só os casos que estão no cálculo ensinam o preenchimento.
      const own = r.columns.map((n) => get(n).filter((_, i) => !out.has(i)) as (number | null)[])
      count = own.reduce((s, c) => s + c.filter((v) => v === null).length, 0)
      if (!count) return 'none'
      if (own.some((c) => c.every((v) => v === null))) return 'empty'
      let filled: (number | null)[][] | null
      if (r.how === 'mean') filled = own.map((c) => { const v = c.filter((x) => x !== null); const m = v.reduce((a, b) => a + b, 0) / v.length; return c.map((x) => x ?? m) })
      else {
        const m = own.length > 1 ? emMoments(own, 1e-6, 1000) : null
        filled = m ? predictMissing(own, m) : null
        if (!filled) return 'singular'
      }
      const left = filled.reduce((s, c) => s + c.filter((v) => v === null).length, 0)
      count -= left
      if (!count) return 'none'
      next = { ...full, columns: full.columns.map((c) => {
        const k = r.columns.indexOf(c.name)
        if (k < 0) return c
        let i = 0
        return { ...c, values: c.values.map((v, row) => { if (out.has(row)) return v; const x = filled[k][i++]; return x ?? v }) } as Column
      }) }
      break
    }
    case 'keep': {
      const values = get(r.column)
      const [lo, hi] = r.range ?? [null, null]
      away = new Set(out)
      values.forEach((v, i) => {
        const stays = v !== null && (r.values ? r.values.includes(String(v)) : (lo === null || (v as number) >= lo) && (hi === null || (v as number) <= hi))
        if (!stays) away.add(i)
      })
      break
    }
    case 'drop': {
      // Os números são os que a tela mostra agora.
      const shown = Array.from({ length: full.rows }, (_, i) => i).filter((i) => !out.has(i))
      away = new Set([...out, ...r.cases.flatMap((c) => (shown[c - 1] === undefined ? [] : [shown[c - 1]]))])
      break
    }
    case 'restore':
      away = new Set()
  }
  if (r.kind === 'keep' || r.kind === 'drop' || r.kind === 'restore') {
    count = Math.abs(away.size - out.size)
    if (!count) return 'none'
    if (full.rows - away.size < 3) return 'all'
  }
  if (made.length) next = { ...full, columns: [...full.columns, ...made] }
  const changes = count > 0 && r.kind !== 'labels'
  const done = split(next, away)
  const names = made.map((c) => c.name)
  const entry: Prepared = { id: uid('p'), kind: r.kind, made: names, count, ...detail(r), ...(used ? { from: (used as { from: string[] }).from } : {}) }
  // Linhas tiradas pelo número e escores do modelo não servem para outra planilha.
  const again = r.kind === 'drop' || r.kind === 'restore' || r.kind === 'scores' ? {} : { steps: [...(d.steps ?? []), { do: 'recipe', recipe: r }] }
  return { dataset: { ...done, ...again, ...(changes ? { revision: `${dataOrigin(d)}~${uid('')}` } : {}), prepared: [...(d.prepared ?? []), entry] }, made: names, count }
}

/** O que basta para contar depois o que foi feito, sem guardar os dados de novo. */
function detail(r: Recipe): Pick<Prepared, 'from' | 'how'> {
  switch (r.kind) {
    case 'reverse': return { from: r.columns, how: `${r.min};${r.max}` }
    case 'combine': case 'fill': return { from: r.columns, how: r.how }
    case 'formula': return { how: r.text.replace(/\s+/g, ' ').trim() }
    case 'recode': return { from: [r.column], how: r.map.filter(([a, b]) => a !== b.trim()).map(([a, b]) => `${a} → ${b.trim()}`).join('; ') }
    case 'cut': return { from: [r.column], how: r.limits.join('; ') }
    case 'keep': return { from: [r.column], how: r.values ? r.values.join('; ') : `${r.range![0] ?? ''} … ${r.range![1] ?? ''}`.trim() }
    case 'drop': return { how: r.cases.join(', ') }
    default: return {}
  }
}

/** Uma frase por preparo, para a tela, o registro e o documento. */
export function preparedText(p: Prepared, t: T): string {
  const lang = t('pt', 'en') as Lang
  const from = (p.from ?? []).join(', ')
  const made = p.made.join(', ')
  const n = formatNumber(p.count, lang, 0)
  const how = p.how ?? ''
  const shown = how.replace(/ → (?=;|$)/g, t(' → em branco', ' → blank'))
  switch (p.kind) {
    case 'reverse': return t(`Escala invertida: ${from} (${p.made.length === 1 ? 'nova coluna' : 'novas colunas'} ${made}; escala de ${how.replace(';', ' a ')})`, `Reversed scale: ${from} (${p.made.length === 1 ? 'new column' : 'new columns'} ${made}; scale from ${how.replace(';', ' to ')})`)
    case 'combine': return how === 'sum' ? t(`${made}: soma de ${from}`, `${made}: sum of ${from}`) : t(`${made}: média de ${from}, com até metade das respostas em branco`, `${made}: mean of ${from}, with up to half of the answers blank`)
    case 'formula': return `${made} = ${how}`
    case 'recode': return t(`${made}: ${from} com valores trocados (${how})`, `${made}: ${from} with changed values (${how})`)
    case 'cut': return t(`${made}: ${from} dividida em faixas nos limites ${how}`, `${made}: ${from} split into ranges at ${how}`)
    case 'fill': return how === 'mean' ? t(`${n} respostas em branco preenchidas com a média da coluna, em ${from}`, `${n} blank answers filled with the column mean, in ${from}`) : t(`${n} respostas em branco preenchidas com o valor previsto pelas outras respostas do mesmo caso, em ${from}`, `${n} blank answers filled with the value predicted from the other answers of the same case, in ${from}`)
    case 'keep': return t(`${n} ${p.count === 1 ? 'caso deixado' : 'casos deixados'} de fora; ficaram os casos com ${from} em: ${how}`, `${n} ${p.count === 1 ? 'case' : 'cases'} left out; the remaining cases have ${from} in: ${how}`)
    case 'drop': return t(`${n} ${p.count === 1 ? 'caso deixado' : 'casos deixados'} de fora, pelo número da linha: ${how}`, `${n} ${p.count === 1 ? 'case' : 'cases'} left out, by row number: ${how}`)
    case 'restore': return t(`${n} ${p.count === 1 ? 'caso' : 'casos'} de volta ao cálculo`, `${n} ${p.count === 1 ? 'case' : 'cases'} back in the calculation`)
    case 'labels': return t(`Texto da pergunta escrito em ${n} ${p.count === 1 ? 'coluna' : 'colunas'}`, `Question text written in ${n} ${p.count === 1 ? 'column' : 'columns'}`)
    case 'numbers': return t(`Respostas em palavras trocadas por números em ${from} (${shown})`, `Answers in words changed to numbers in ${from} (${shown})`)
    case 'scores': return t(`Escores dos constructos guardados nas colunas ${made}`, `Construct scores stored in the columns ${made}`)
    case 'rescale': return t(`Escala refeita em ${from} (${shown})`, `Scale redone in ${from} (${shown})`)
    case 'units': return t(`Texto em volta dos números retirado em ${from}${how ? ` (${shown})` : ''}`, `Text around the numbers removed in ${from}${how ? ` (${shown})` : ''}`)
    case 'thousands': return t(`Ponto lido como separador de milhar em ${from}`, `Dot read as the thousands separator in ${from}`)
    case 'fix': return t(`Grafias da mesma resposta reunidas em ${from} (${shown})`, `Spellings of the same answer merged in ${from} (${shown})`)
    case 'named': return t(`Nomes das respostas em ${from}: ${how}`, `Names of the answers in ${from}: ${how}`)
    case 'merged': return t(`${n} ${p.count === 1 ? 'célula em branco recebeu' : 'células em branco receberam'} o nome do grupo escrito acima, em ${from}`, `${n} blank ${p.count === 1 ? 'cell' : 'cells'} received the name of the group written above, in ${from}`)
    case 'split': return t(`${from}, com várias respostas na mesma célula, separada em 0 e 1: ${made}`, `${from}, with several answers in the same cell, split into 0 and 1: ${made}`)
    case 'left': return t(`${p.count === 1 ? 'Coluna deixada' : 'Colunas deixadas'} de fora: ${from}`, `${p.count === 1 ? 'Column' : 'Columns'} left out: ${from}`)
    case 'absent': return t(`Respostas que o arquivo declara como ausentes, deixadas em branco: ${how}`, `Answers that the file declares as missing, left blank: ${how}`)
    case 'frame': return t(`Linhas do arquivo que não são respostas, deixadas de fora: ${how}`, `Rows of the file that are not answers, left out: ${how}`)
    case 'join': return t(`Colunas do arquivo ${how} juntadas por ${from}: ${made}`, `Columns of the file ${how} joined by ${from}: ${made}`)
    case 'append': return t(`${n} ${p.count === 1 ? 'caso acrescentado' : 'casos acrescentados'} do arquivo ${how}`, `${n} ${p.count === 1 ? 'case added' : 'cases added'} from the file ${how}`)
    case 'long': return t(`Uma linha por momento: ${from} em ${made}`, `One row per moment: ${from} into ${made}`)
    case 'wide': return t(`Uma linha por pessoa: ${from}, com uma coluna por momento (${made})`, `One row per person: ${from}, with one column per moment (${made})`)
    default: return p.kind
  }
}

/** O preparo como comentário no script do R: o arquivo de dados já vai arrumado. */
export function preparedNote(d: Dataset | null | undefined, t: T): string {
  if (!d?.prepared?.length) return ''
  return [`# ${t('Preparo feito no Mandu. O arquivo de dados já está assim:', 'Preparation done in Mandu. The data file is already like this:')}`, ...d.prepared.map((p) => `# - ${preparedText(p, t).replace(/\s+/g, ' ')}`), '', ''].join('\n')
}
