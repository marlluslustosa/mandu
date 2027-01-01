import { ModelError } from '../src/core/model.ts'
import { EngineError } from '../src/engines/types.ts'
import { translator, type Lang } from '../src/i18n.ts'
import { defaultSettings, type Column, type Dataset } from '../src/model/types.ts'
import { dataKey, gather, levelsOf } from '../src/stats/columns.ts'
import { anyCompute, type DataAnalysisId } from '../src/stats/compute.ts'
import { dataDefinition, fits, rolesFor } from '../src/stats/index.ts'
import type { DataOptions } from '../src/stats/types.ts'
import type { Section } from '../src/report/types.ts'
import type { Block, Doc } from '../src/document/blocks.ts'
import { fromFile, toFile } from '../src/state/fileText.ts'
import type { Results } from '../src/state/analysis.ts'
import type { Project } from '../src/state/project.ts'

/** Sorteios com semente: o mesmo número repete o mesmo caso. */
export class Dice {
  private a: number
  constructor(seed: number) { this.a = (seed * 2654435761) | 0 }
  u() { this.a = (this.a + 0x6d2b79f5) | 0; let x = Math.imul(this.a ^ (this.a >>> 15), 1 | this.a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  z() { return Math.sqrt(-2 * Math.log(this.u() || 1e-9)) * Math.cos(2 * Math.PI * this.u()) }
  int(lo: number, hi: number) { return lo + Math.floor(this.u() * (hi - lo + 1)) }
  one<T>(list: readonly T[]): T { return list[Math.floor(this.u() * list.length)] }
  yes(p: number) { return this.u() < p }
  shuffle<T>(list: readonly T[]): T[] { const v = [...list]; for (let i = v.length - 1; i > 0; i--) { const j = this.int(0, i); [v[i], v[j]] = [v[j], v[i]] } return v }
}

const NAMES = ['idade', 'q1', 'q2', 'q3', 'q10', 'Q_1', 'item 4', 'São Paulo', 'nota (final)', 'R$ gasto', '%acerto', '1ª vez', 'constructor', '__proto__', 'toString', 'length', 'a"b', "d'água", 'x\\y', 'a`b', '=1+1', '<b>x</b>', 'a|b', 'a;b', 'a,b', 'Tempo de espera, em minutos, até o primeiro atendimento da semana', 'x*y', 'x~y', 'TRUE', 'if', 'ção', '日本', '😀', 'a\nb', 'a.b', 'V1', 'escola', 'renda_mensal', 'T1', 'T2', 'T3', '-x', '_x', '.x', '2024', 'c1', 'x1', 'i1']
const WORDS = ['São Paulo', 'Fortaleza', 'a "b"', "d'água", '=1+1', '<b>x</b>', 'sim', 'não', 'NA', '__proto__', 'constructor', 'x, y', 'x;y', 'TRUE', '1', '10', 'Grupo de controle com nome bem comprido, que não cabe em lugar nenhum', 'a|b', 'á', 'Z', '\\n', '100%']

/** Uma tabela como as que chegam de verdade: escalas, códigos, textos, repetidas, quase constantes, em branco. */
export function drawData(d: Dice, max = 300, calm = false): Dataset {
  const rows = Math.min(max, d.one(!calm && d.yes(0.3) ? [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50] : [60, 80, 100, 120, 150, 200, 300]))
  const factors = [0, 1].map(() => Array.from({ length: rows }, () => d.z()))
  const names = d.shuffle(NAMES)
  const columns: Column[] = []
  const holes = d.one([0, 0, 0, 0.02, 0.05, 0.1, 0.4])
  const code = d.yes(0.15)
  const numbers = () => columns.filter((c): c is Extract<Column, { kind: 'number' }> => c.kind === 'number')
  const kinds = ['likert5', 'likert5', 'likert5', 'likert7', 'zero10', 'bin', 'binText', 'catText', 'catCode', 'normal', 'normal', 'skew', 'count', 'huge', 'tiny', 'copy', 'sum', 'near', 'const', 'idText', 'cluster', 'clusterNum', 'time', 'year', 'share', 'negative', 'whole'] as const
  // Um caso calmo é o de uma pesquisa comum: escalas, notas, grupos, sem colunas estranhas.
  const usual = ['likert5', 'likert5', 'likert7', 'zero10', 'bin', 'binText', 'catText', 'normal', 'normal', 'count', 'cluster', 'time', 'share'] as const
  const width = d.int(calm ? 10 : 4, 18)
  while (columns.length < width) {
    const kind = columns.length < 3 ? d.one(['likert5', 'likert7', 'normal', 'bin'] as const) : d.one(calm ? usual : kinds)
    const name = names[columns.length]
    const [load, f, sign] = [d.one([0, 0.4, 0.7, 0.9]), d.one(factors), d.yes(0.2) ? -1 : 1]
    const latent = (r: number) => sign * load * f[r] + Math.sqrt(1 - load * load) * d.z()
    const scale = (lo: number, hi: number) => (r: number) => Math.min(hi, Math.max(lo, Math.round((lo + hi) / 2 + ((hi - lo) / 4) * latent(r))))
    const words = d.shuffle(WORDS)
    const groups = Math.max(2, Math.floor(rows / d.int(2, 10)))
    const [a, b] = [d.one(numbers().length ? numbers() : [null]), d.one(numbers().length ? numbers() : [null])]
    let make: (r: number) => number | string | null
    switch (kind) {
      case 'likert5': make = scale(1, 5); break
      case 'likert7': make = scale(1, 7); break
      case 'zero10': make = scale(0, 10); break
      case 'bin': make = (r) => (latent(r) > 0 ? 1 : 0); break
      case 'binText': make = (r) => words[latent(r) > 0 ? 1 : 0]; break
      case 'catText': { const k = d.int(3, 6); make = (r) => words[Math.min(k - 1, Math.max(0, Math.floor(k / 2 + latent(r))))]; break }
      case 'catCode': { const k = d.int(3, 5); make = () => d.int(1, k); break }
      case 'normal': make = (r) => 50 + 10 * latent(r); break
      case 'skew': make = (r) => Math.exp(1.5 * latent(r)); break
      case 'count': make = (r) => Math.max(0, Math.floor(2 + 2 * latent(r))); break
      case 'huge': make = (r) => 1e9 * (3 + latent(r)); break
      case 'tiny': make = (r) => 1e-9 * latent(r); break
      case 'copy': make = (r) => a?.values[r] ?? null; break
      case 'sum': make = (r) => (a && b && a.values[r] !== null && b.values[r] !== null ? a.values[r] + b.values[r] : null); break
      case 'near': make = (r) => (r === 0 ? 2 : 1); break
      case 'const': make = () => 7; break
      case 'idText': make = (r) => `p${r}`; break
      case 'cluster': make = () => `turma ${d.int(1, groups)}`; break
      case 'clusterNum': make = () => d.int(1, groups); break
      case 'time': make = (r) => Math.round(100 * Math.exp(0.8 * latent(r))) / 10; break
      case 'year': make = (r) => 1990 + r; break
      case 'share': make = (r) => 1 / (1 + Math.exp(latent(r))); break
      case 'negative': make = (r) => -5 + latent(r); break
      case 'whole': make = (r) => Math.round(1000 * latent(r)); break
    }
    const blank = d.yes(0.5) ? holes : 0
    const values = Array.from({ length: rows }, (_, r) => { const v = make(r); return blank && d.yes(blank) ? (code && typeof v === 'number' ? -99 : null) : v })
    const text = kind === 'binText' || kind === 'catText' || kind === 'idText' || kind === 'cluster'
    columns.push({ name, kind: text ? 'text' : 'number', values } as Column)
  }
  return { revision: 'd1', name: 'sorteio', rows, columns, missingCodes: code ? [-99] : [] }
}

/** Preenche a janela como uma pessoa faria: só o que ela deixa escolher. Nulo quando os dados não servem. */
export function drawOptions(id: DataAnalysisId, data: Dataset, d: Dice): DataOptions | null {
  const def = dataDefinition(id, translator('pt'))
  const left = new Set(data.columns.map((c) => c.name))
  const count = new Map(data.columns.map((c) => [c.name, levelsOf(data, c).length]))
  const roles: Record<string, string[]> = {}
  const o: DataOptions = { ...def.defaults, roles }
  for (const c of (def.choices ?? []).filter((x) => x.first)) o[c.key] = d.one(c.options).value
  for (const role of rolesFor(def, o)) {
    const free = d.shuffle(data.columns.filter((c) => left.has(c.name) && fits(role, c, count.get(c.name)!)).map((c) => c.name))
    if (free.length < role.min) return null
    const top = Math.min(role.max, free.length, d.one([role.min, role.min + 1, 3, 5, 9]))
    roles[role.key] = role.min === 0 && d.yes(0.5) ? [] : free.slice(0, Math.max(role.min, top))
    for (const n of roles[role.key]) left.delete(n)
  }
  for (const c of (def.choices ?? []).filter((x) => !x.first)) {
    // Algumas escolhas saem das respostas da coluna escolhida, e podem não ter nenhuma.
    const values = c.list?.(o, data) ?? c.options
    if (values.length && d.yes(0.7)) o[c.key] = d.one(values).value
  }
  for (const f of def.fields) {
    if (f.key === 'seed') { o.seed = d.int(1, 2e9); continue }
    if (f.key === 'samples') { o.samples = d.one([f.min, Math.min(f.max, Math.max(f.min, 60)), Math.min(f.max, Math.max(f.min, 101))]); continue }
    o[f.key] = d.one([o[f.key], o[f.key], f.min, f.max, d.int(f.min, Math.min(f.max, f.min + 10))])
  }
  const codes = (def.categories ?? []).flatMap((k) => roles[k] ?? []).filter((n) => data.columns.find((c) => c.name === n)!.kind === 'number' && count.get(n)! > 2 && count.get(n)! <= 12)
  if (codes.length && d.yes(0.5)) o.categorical = codes.filter(() => d.yes(0.6))
  if (def.blocks && d.yes(0.5)) o.blocks = Object.fromEntries(data.columns.filter(() => d.yes(0.7)).map((c) => [c.name, d.one(['Constructo A', 'Constructo B', '__proto__'])]))
  return o
}

interface Runner { total(o: unknown): number; chunk(s: unknown, d: unknown, o: unknown, a: number, b: number): Float64Array; finish(s: unknown, d: unknown, o: unknown, r: Float64Array): unknown }
const BAD = /NaN|undefined|Infinity|\[object|function Object|native code|(?<![\w"“`.]|be |the |not )null(?![\w"”`]| hypoth| or even)/
/** Percorre o que vai à tela: texto com sobra de programa e número que não existe. */
export function flaws(v: unknown, at = ''): string[] {
  if (typeof v === 'string') return BAD.test(v) ? [`${at}: “${v.slice(Math.max(0, v.search(BAD) - 60), v.search(BAD) + 40)}”`] : []
  if (typeof v === 'number') return Number.isFinite(v) || (/\.cells\[\d+\]\.v$/.test(at) && !Number.isNaN(v)) ? [] : [`${at}: número ${v}`]
  if (Array.isArray(v)) return v.flatMap((x, i) => flaws(x, `${at}[${i}]`))
  return v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => flaws(x, `${at}.${k}`)) : []
}
/** Ajuda de quem chama: a frase que a pessoa lê quando o cálculo não é possível. */
export type Explain = (e: unknown, lang: Lang) => string
export type Write = (p: Project, r: Results, lang: Lang) => Doc
export interface Outcome { state: 'feito' | 'recusado' | 'impossível'; problems: string[]; value?: unknown; script?: string; sections?: Section[]; reason?: string }

const say = (b: Block): string => {
  const flat = (r: unknown): string => (Array.isArray(r) ? r.map((x: { text: string }) => x.text).join('') : String(r))
  return b.kind === 'p' || b.kind === 'ref' ? flat(b.text) : b.kind === 'heading' ? b.text : b.kind === 'grid' ? [b.label, b.caption, b.head.join('|'), ...b.rows.map((r) => r.join('|')), b.note].join('\n') : ''
}
const none = { input: null, estimate: null, failure: null, staleBootstrap: false, stalePrediction: false, bootstrap: null, prediction: null } as Results
export const dataProject = (data: Dataset, id: DataAnalysisId, options: DataOptions, value: unknown): Project => ({
  format: 'plsweb', version: 1, id: 'p', name: 'Projeto', updatedAt: 1, dataset: data, models: [{ id: 'm', name: 'Modelo 1', constructs: [], paths: [], moderations: [], notes: [] }], activeModel: 'm',
  settings: defaultSettings, results: {}, audit: { entries: [], snapshots: {} }, dataRuns: [{ uid: 'd1', id, key: dataKey(data, id, options), options, value }],
}) as unknown as Project

/** Faz a análise como o navegador: em blocos, com o resultado guardado e relido, nos dois idiomas. */
export function runData(id: DataAnalysisId, data: Dataset, o: DataOptions, d: Dice, explain: Explain, write?: Write): Outcome {
  const problems: string[] = []
  const note = (where: string, list: string[]) => { for (const x of list.slice(0, 3)) problems.push(`${where} ${x}`) }
  for (const lang of ['pt', 'en'] as const) {
    const plan = dataDefinition(id, translator(lang)).plan?.(o, data)
    if (plan) note(`aviso da janela (${lang})`, flaws(plan.text))
    if (plan?.blocked) return { state: 'recusado', problems, reason: plan.text }
  }
  const { variables, data: columns } = gather(data, o)
  const f = anyCompute(id) as unknown as Runner
  const full = { ...o, variables }
  let value: unknown
  try {
    const total = f.total(full)
    if (!Number.isInteger(total) || total < 0) problems.push(`total ${total}`)
    const rows = f.chunk(null, columns, full, 1, total)
    if (total > 1) {
      const cut = d.int(1, total - 1)
      const [a, b] = [f.chunk(null, columns, full, 1, cut), f.chunk(null, columns, full, cut + 1, total)]
      if (a.length + b.length !== rows.length || !rows.every((v, i) => Object.is(v, i < a.length ? a[i] : b[i - a.length]))) problems.push(`em blocos (${cut} de ${total}) dá outro resultado`)
    }
    value = f.finish(null, columns, full, rows)
  } catch (e) {
    if (!(e instanceof ModelError)) return { state: 'impossível', problems: [...problems, `EXCEÇÃO ${e instanceof Error ? `${e.name}: ${e.message} ${(e.stack ?? '').split('\n').slice(1, 4).map((l) => l.trim()).join(' < ')}` : String(e)}`] }
    const said = explain(new EngineError(e.code, e.message), 'pt')
    if (said.startsWith('Não foi possível calcular')) problems.push(`sem explicação para ${e.code}`)
    return { state: 'impossível', problems, reason: `${e.code}: ${e.message}` }
  }
  const kept = fromFile(toFile(value))
  let script = ''
  let sections: Section[] = []
  for (const lang of ['pt', 'en'] as const) {
    const def = dataDefinition(id, translator(lang))
    try {
      const s = def.sections(value)
      if (lang === 'pt') sections = s
      note(`relatório (${lang})`, flaws(s))
      if (JSON.stringify(def.sections(structuredClone(value))) !== JSON.stringify(s)) problems.push(`relatório (${lang}) muda ao montar de novo`)
      let again = ''
      try { again = JSON.stringify(def.sections(kept)) } catch (e) { problems.push(`do arquivo salvo (${lang}): ${String(e)}`) }
      if (again && again !== JSON.stringify(s)) problems.push(`do arquivo salvo (${lang}), o relatório sai diferente`)
      note(`título (${lang})`, flaws(def.title(o)))
      script = def.script(value, o, lang === 'pt' ? 'todos' : 'alldata')
      note(`código R (${lang})`, flaws(script))
      if (write) {
        const doc = write(dataProject(data, id, o, value), none, lang)
        note(`documento (${lang})`, flaws(doc.body.map(say).join('\n')))
      }
    } catch (e) {
      problems.push(`EXCEÇÃO no relatório (${lang}) ${e instanceof Error ? `${e.name}: ${e.message} ${(e.stack ?? '').split('\n').slice(1, 4).map((l) => l.trim()).join(' < ')}` : String(e)}`)
    }
  }
  return { state: 'feito', problems, value, script, sections }
}

/** Os valores-p da tela, na ordem em que aparecem. */
const pvalues = (s: Section[]) => s.flatMap((x) => x.tables.flatMap((t) => t.rows.flatMap((r) => r.cells.flatMap((c, i) => (c.p ? [{ at: `${t.title} / ${r.head} / ${t.columns[i]}`, v: c.v }] : [])))))
/** Muda a unidade ou a ordem dos dados e compara os valores-p, que não deveriam sentir a mudança. */
export function steady(id: DataAnalysisId, data: Dataset, o: DataOptions, change: (d: Dataset) => Dataset): string[] {
  const f = anyCompute(id) as unknown as Runner
  const solve = (d: Dataset): { at: string; v: unknown }[] | string => {
    const { variables, data: columns } = gather(d, o)
    const full = { ...o, variables }
    try { const total = f.total(full); return pvalues(dataDefinition(id, translator('pt')).sections(f.finish(null, columns, full, f.chunk(null, columns, full, 1, total)))) } catch (e) { return e instanceof ModelError ? e.code : `EXCEÇÃO ${String(e)}` }
  }
  const [a, b] = [solve(data), solve(change(data))]
  if (typeof a === 'string' || typeof b === 'string') return typeof a === 'string' && a === b ? [] : [`antes ${typeof a === 'string' ? a : 'resolvia'}, depois ${typeof b === 'string' ? b : 'resolve'}`]
  if (a.length !== b.length) return [`${a.length} valores-p viraram ${b.length}`]
  return a.flatMap((x, i) => {
    const y = b[i]
    if (typeof x.v !== 'number' || typeof y.v !== 'number') return x.v === y.v ? [] : [`${x.at}: ${String(x.v)} virou ${String(y.v)}`]
    const far = Math.abs(x.v - y.v)
    return far > 1e-4 && far > 1e-2 * Math.min(x.v, y.v) ? [`${x.at}: p de ${x.v.toPrecision(4)} para ${y.v.toPrecision(4)}`] : []
  })
}
export const scaled = (k: number) => (d: Dataset): Dataset => ({ ...d, missingCodes: d.missingCodes.map((v) => v * k), columns: d.columns.map((c) => (c.kind === 'number' ? { ...c, values: c.values.map((v) => (v === null ? null : v * k)) } : c)) })
export const shuffled = (dice: Dice) => (d: Dataset): Dataset => { const at = dice.shuffle(Array.from({ length: d.rows }, (_, r) => r)); return { ...d, columns: d.columns.map((c) => ({ ...c, values: at.map((r) => c.values[r]) }) as Column) } }
export const shifted = (k: number) => (d: Dataset): Dataset => ({ ...d, missingCodes: d.missingCodes.map((v) => v + k), columns: d.columns.map((c) => (c.kind === 'number' ? { ...c, values: c.values.map((v) => (v === null ? null : v + k)) } : c)) })
