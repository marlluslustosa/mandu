import { isMissing, type Column, type Dataset } from '../model/types.ts'
import { scoped } from './scope.ts'
import type { DataOptions, Variable } from './types.ts'

const text = (v: string | number | null) => (typeof v === 'string' ? v.trim() || null : v)
/** Valores de uma coluna, com os códigos de ausente e os textos em branco já trocados. */
export const valuesOf = (d: Dataset, c: Column): (number | string | null)[] =>
  c.values.map((v) => (typeof v === 'number' && isMissing(v, d.missingCodes) ? null : text(v)))
/** Valores diferentes, em ordem numérica ou alfabética. */
export const levelsOf = (d: Dataset, c: Column): string[] => {
  const seen = [...new Set(valuesOf(d, c).filter((v) => v !== null))]
  return (c.kind === 'number' ? (seen as number[]).sort((a, b) => a - b) : (seen as string[]).sort((a, b) => a.localeCompare(b))).map(String)
}

/** Casos com alguma resposta em branco nas colunas da análise; as que só ajudam a preencher não contam. */
export function blankRows(o: DataOptions, d: Dataset): number {
  const own = d.columns.filter((c) => Object.entries(o.roles).some(([role, v]) => role !== 'helpers' && v.includes(c.name))).map((c) => valuesOf(d, c))
  let n = 0
  for (let r = 0; r < d.rows; r++) if (own.some((v) => v[r] === null)) n++
  return n
}
/** Nomes das respostas, sem dois iguais: o repetido leva o código ao lado. */
export function answersOf(c: Column): Record<string, string> | undefined {
  if (!c.answers) return undefined
  const all = Object.entries(c.answers)
  const times = new Map<string, number>()
  for (const [, name] of all) times.set(name, (times.get(name) ?? 0) + 1)
  // Um nome igual ao código de outra resposta também confundiria.
  return Object.fromEntries(all.map(([code, name]) => [code, times.get(name)! > 1 || (name !== code && name in c.answers!) ? `${name} (${code})` : name]))
}
/** Como `levelsOf`, com o nome de cada resposta no lugar do código. */
export const shownLevels = (d: Dataset, c: Column): string[] => {
  const names = answersOf(c)
  return levelsOf(d, c).map((l) => names?.[l] ?? l)
}
/** Papéis em que as colunas trazem as mesmas respostas, comparadas entre si pelo código. */
const PAIRED = ['before', 'after', 'raters']
/** Os nomes que servem para todas estas colunas; nenhum quando elas não combinam. */
function commonAnswers(columns: Column[]): Record<string, string> | undefined {
  const out: Record<string, string> = {}
  for (const c of columns) for (const [code, name] of Object.entries(c.answers ?? {})) {
    if (code in out && out[code] !== name) return undefined
    out[code] = name
  }
  return Object.keys(out).length ? answersOf({ name: '', kind: 'text', values: [], answers: out }) : undefined
}
const pairedAnswers = (d: Dataset, o: DataOptions) => commonAnswers(d.columns.filter((c) => PAIRED.some((k) => o.roles[k]?.includes(c.name))))

/** O pedido do cálculo: as colunas escolhidas, com as categorias trocadas pela posição na lista. */
export function gather(whole: Dataset, o: DataOptions): { variables: Variable[]; data: (number | null)[][]; more: { w?: number[]; at?: number[] } } {
  const { d, ...more } = scoped(whole, o)
  const variables: Variable[] = []
  const data: (number | null)[][] = []
  const common = pairedAnswers(d, o)
  for (const [role, names] of Object.entries(o.roles)) for (const name of names) {
    const c = d.columns.find((x) => x.name === name)
    if (!c) throw new Error(name)
    const values = valuesOf(d, c)
    const paired = PAIRED.includes(role)
    const names = paired ? common : answersOf(c)
    const named = names ? { names } : {}
    if (c.kind === 'text' || o.categorical?.includes(name)) {
      const levels = levelsOf(d, c)
      const at = new Map(levels.map((v, i) => [v, i]))
      variables.push(paired ? { name, role, levels, ...named } : { name, role, levels: levels.map((l) => names?.[l] ?? l) })
      data.push(values.map((v) => (v === null ? null : at.get(String(v))!)))
    } else {
      variables.push({ name, role, ...named })
      data.push(values as (number | null)[])
    }
  }
  return { variables, data, more }
}
/** Revisão dos dados, códigos e opções: é o que pode mudar o resultado. A ordem das opções não conta: abrir um projeto pode trocá-la. */
export const dataKey = (d: Dataset, id: string, o: DataOptions): string =>
  JSON.stringify([d.revision, d.missingCodes, id, Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), ...namesIn(d, o)])
/** Os nomes das respostas usadas também mudam o que o resultado mostra. */
function namesIn(d: Dataset, o: DataOptions): unknown[] {
  const used = new Set(Object.values(o.roles).flat())
  const names = d.columns.flatMap((c) => (c.answers && used.has(c.name) ? [[c.name, Object.entries(c.answers)]] : []))
  return names.length ? [names] : []
}

/** As colunas que esta análise mostra pelo nome das respostas viram fator no R, na ordem dos códigos. O arquivo de dados guarda os códigos. */
export function namedInR(d: Dataset, o: DataOptions, category: (role: string, column: Column) => boolean, from: string, to: string): string {
  const common = pairedAnswers(d, o)
  const lines = Object.entries(o.roles).flatMap(([role, names]) => names.flatMap((name) => {
    const c = d.columns.find((x) => x.name === name)
    if (!c || !(c.kind === 'text' || o.categorical?.includes(name) || category(role, c))) return []
    const answers = PAIRED.includes(role) ? common : answersOf(c)
    const levels = levelsOf(d, c)
    if (!answers || !levels.some((l) => l in answers)) return []
    return [`${to}[[${text2r(name)}]] <- factor(${to}[[${text2r(name)}]], levels = ${c.kind === 'number' ? `c(${levels.join(', ')})` : list2r(levels)}, labels = ${list2r(levels.map((l) => answers[l] ?? l))})`]
  }))
  return lines.length ? `${to} <- ${from}\n${lines.join('\n')}\n` : ''
}

// ------------------------------------------------------------------ código R
/** Nome de coluna em uma fórmula do R. */
export const tick = (name: string): string => `\`${name.replace(/\\/g, '\\\\').replace(/`/g, '\\`')}\``
export const text2r = (s: string): string => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`
export const list2r = (v: string[]): string => `c(${v.map(text2r).join(', ')})`
/** Todas as colunas em CSV, como o script as lê. */
export function allData(d: Dataset): string {
  const quote = (s: string) => `"${s.replaceAll('"', '""')}"`
  const columns = d.columns.map((c) => valuesOf(d, c))
  return [d.columns.map((c) => quote(c.name)).join(','), ...Array.from({ length: d.rows }, (_, r) => columns.map((c) => { const v = c[r]; return v === null ? '' : typeof v === 'number' ? String(v) : quote(v) }).join(','))].join('\n') + '\n'
}
