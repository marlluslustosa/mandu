import type { EngineSpec } from '../contract/engine.ts'
import type { T } from '../i18n.ts'
import type { EngineInput } from '../model/toEngine.ts'

/** Palavras que o R guarda para si. “NA” é também a sigla de afeto negativo. */
const RESERVED = /^(if|else|repeat|while|function|for|next|break|in|TRUE|FALSE|NULL|Inf|NaN|NA|NA_(integer|real|complex|character)_)$/
/** Nome seguro no R e no seminr: letras sem acento, números, ponto e sublinhado. */
export function safeNames(names: string[], taken: Set<string> = new Set()): string[] {
  return names.map((n) => {
    const plain = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_.]+/g, '_').replace(/^_+|_+$/g, '')
    const base = /^[A-Za-z]/.test(plain) && !RESERVED.test(plain) ? plain : `v_${plain}`
    let out = base
    for (let i = 2; taken.has(out.toLowerCase()); i++) out = `${base}_${i}`
    taken.add(out.toLowerCase())
    return out
  })
}

export interface Names {
  item: Map<string, string>
  construct: Map<string, string>
}
export function rNames(input: EngineInput): Names {
  const { spec, label } = input
  const cs = [...spec.constructs, ...(spec.dimensions ?? [])].map((c) => c.id)
  const constructs = safeNames(cs.map((id) => label[id]))
  // Item e constructo com o mesmo nome confundem o seminr; por isso `taken` é exato aqui.
  const used = new Set<string>()
  const items = safeNames(spec.indicators.map((id) => label[id]), used).map((n) => (constructs.includes(n) ? `${n}_item` : n))
  return { construct: new Map(cs.map((id, i) => [id, constructs[i]])), item: new Map(spec.indicators.map((id, i) => [id, items[i]])) }
}

/** Nomes dos objetos e arquivos do código R, no idioma da interface. */
export const rObjects = (t: T) => ({
  data: t('dados', 'mydata'),
  model: t('modelo', 'model'),
  measurement: t('mensuracao', 'measurement'),
  structure: t('estrutura', 'structure'),
  summary: t('resumo', 'results'),
  dataFile: t('dados.csv', 'mydata.csv'),
  scriptFile: t('modelo.R', 'model.R'),
})

/** As linhas de `constructs()` e de `relationships()` do seminr para um desenho. */
export function drawing(spec: EngineSpec, { item, construct }: Names): { measures: string[]; paths: string[]; name: (id: string) => string } {
  const q = (s: string) => `"${s}"`
  const vec = (v: string[]) => (v.length === 1 ? q(v[0]) : `c(${v.map(q).join(', ')})`)
  const term = new Map(spec.interactions.map((i) => [i.id, `${construct.get(i.iv)}*${construct.get(i.moderator)}`]))
  const name = (id: string) => construct.get(id) ?? term.get(id)!
  const sum = spec.method === 'sum'
  const measures = [
    ...[...(spec.dimensions ?? []), ...spec.constructs].map((c) => {
      if (construct.has(c.items[0])) return `  higher_composite(${q(construct.get(c.id)!)}, c(${c.items.map((i) => q(construct.get(i)!)).join(', ')}), method = two_stage, weights = ${sum ? 'unit_weights' : c.mode === 'B' ? 'mode_B' : 'mode_A'})`
      const items = c.items.map((i) => item.get(i)!)
      const what = items.length === 1 ? `single_item(${q(items[0])})` : `c(${items.map(q).join(', ')})`
      // reflective() faz o seminr aplicar o PLS consistente.
      if (spec.consistent && c.mode === 'A' && items.length > 1) return `  reflective(${q(construct.get(c.id)!)}, ${what})`
      return `  composite(${q(construct.get(c.id)!)}, ${what}, weights = ${sum && items.length > 1 ? 'unit_weights' : c.mode === 'B' && items.length > 1 ? 'mode_B' : 'mode_A'})`
    }),
    ...spec.interactions.map((i) => `  interaction_term(iv = ${q(construct.get(i.iv)!)}, moderator = ${q(construct.get(i.moderator)!)}, method = two_stage)`),
  ]
  // Um `paths()` por origem, na ordem do desenho.
  const targets = new Map<string, string[]>()
  for (const [a, b] of spec.paths) targets.set(a, [...(targets.get(a) ?? []), b])
  return { measures, name, paths: [...targets].map(([a, bs]) => `  paths(from = ${q(name(a))}, to = ${vec(bs.map(name))})`) }
}
