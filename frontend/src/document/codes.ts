import { LONG_NAME } from '../report/brief.ts'
import type { Results } from '../state/analysis.ts'
import type { Project } from '../state/project.ts'
import { dataKey } from '../stats/columns.ts'

/** Havendo perguntas inteiras, as mais curtas também viram código: “V11, V12 e Qual é a sua idade?” não se lê. */
const SHORT = 20

export interface Coded {
  project: Project
  results: Results
  /** Código e nome das variáveis citadas no relatório, na ordem das colunas. */
  codes: [code: string, name: string][]
}

/**
 * Nas planilhas do Google Forms o nome da coluna é a pergunta inteira, e uma
 * frase com dez delas não se lê. Como em um relatório feito à mão, cada nome
 * comprido vira um código, a letra V e a posição da coluna, em tudo o que o
 * relatório lê: opções, resultados, modelo e figuras.
 */
export function coded(project: Project, results: Results): Coded {
  const { dataset } = project
  const names = dataset?.columns.map((c) => c.name) ?? []
  const constructs = new Set(project.models.flatMap((m) => m.constructs.map((c) => c.name)))
  if (!dataset || !names.some((x) => x.length > LONG_NAME)) return { project, results, codes: [] }
  // Um constructo com o nome da pergunta continua com o nome: trocar um trocaria o outro.
  const long = names.flatMap((name, i) => (name.length > SHORT && !constructs.has(name) ? [{ name, i }] : []))
  const used = new Set([...names, ...constructs])
  const letter = ['V', 'P', 'Q', 'X'].find((l) => long.every(({ i }) => !used.has(`${l}${i + 1}`))) ?? 'V_'
  const codes = long.map(({ name, i }): [string, string] => [`${letter}${i + 1}`, name])
  // Os mais compridos primeiro: um nome pode conter outro.
  const order = [...codes].sort(([, a], [, b]) => b.length - a.length)
  const cited = new Set<string>()
  const word = (s: string): string =>
    s.length <= SHORT ? s : order.reduce((x, [code, name]) => (x.length > SHORT && x.includes(name) ? (cited.add(name), x.replaceAll(name, code)) : x), s)
  const swap = <V>(v: V): V => {
    if (typeof v === 'string') return word(v) as V
    if (Array.isArray(v)) return v.map(swap) as V
    if (!v || typeof v !== 'object' || ArrayBuffer.isView(v) || v instanceof Map || v instanceof Set) return v
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [word(k), swap(x)])) as V
  }
  const { input, ...rest } = results
  const active = project.models.find((m) => m.id === project.activeModel)
  const models = project.models.map((m) => (m === active ? swap(m) : m))
  const columns = dataset.columns.map((c, i) => ({ ...c, name: codes.find(([, name]) => name === names[i])?.[0] ?? c.name }))
  const prepared = dataset.prepared?.map((p) => ({ ...p, made: swap(p.made), ...(p.from ? { from: swap(p.from) } : {}) }))
  const data = { ...dataset, columns, ...(prepared ? { prepared } : {}) }
  const runs = project.dataRuns?.map((run) => {
    // Uma análise de dados que já mudaram não entra no relatório.
    if (run.key !== dataKey(dataset, run.id, run.options)) return { ...run, key: '' }
    const options = swap(run.options)
    return { ...run, options, value: swap(run.value), ...(run.layout ? { layout: swap(run.layout) } : {}), key: dataKey(data, run.id, options) }
  })
  const shown = { input: input && { ...swap({ ...input, data: [] }), data: input.data }, ...swap(rest) }
  return { project: { ...project, dataset: data, models, ...(runs ? { dataRuns: runs } : {}) }, results: shown, codes: codes.filter(([, name]) => cited.has(name)) }
}
