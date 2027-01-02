import type { T } from '../i18n.ts'
import type { Column, Dataset } from '../model/types.ts'
import { answersOf, levelsOf } from '../stats/columns.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import type { DataOptions, Only } from '../stats/types.ts'
import { elsewhere, findWindow, findWord, windows } from './words.ts'

export interface Clock { time: string; event: string }
/** O que o `xtset` guarda. */
export interface Panel { group: string; time?: string }
/** O que o `svyset` guarda. */
export interface Design { weight?: string; strata?: string; cluster?: string; population?: string }
export type Plan =
  /** `by` repete em cada grupo; `notes` diz em que o cálculo difere do Stata ou o que foi deixado de lado. */
  | { do: 'run'; id: DataAnalysisId; options: DataOptions; notes: string[]; by?: string }
  | { do: 'open'; id: (typeof windows)[keyof typeof windows][0] }
  | { do: 'clock'; clock: Clock }
  | { do: 'panel'; panel: Panel }
  | { do: 'design'; design: Design }
  /** Um modelo escrito no estilo do lavaan, para desenhar e calcular. */
  | { do: 'model'; text: string }

/** Diz o que impediu o comando. O número é o do Stata para o mesmo problema. */
export class Refusal extends Error {
  readonly code: number
  constructor(code: number, message: string) { super(message); this.code = code }
}

/** Corta em `by` só fora de aspas e parênteses. */
function cut(s: string, by: RegExp): string[] {
  const out: string[] = []
  let [depth, quoted, from] = [0, false, 0]
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '"') quoted = !quoted
    else if (!quoted && s[i] === '(') depth++
    else if (!quoted && s[i] === ')') depth--
    if (quoted || depth) continue
    const m = by.exec(s.slice(i))
    if (m?.index !== 0) continue
    out.push(s.slice(from, i))
    i += m[0].length - 1
    from = i + 1
  }
  return [...out, s.slice(from)].map((x) => x.trim())
}
const pieces = (s: string) => cut(s, /\s+/).filter(Boolean)
const bare = (s: string) => s.replace(/^"(.*)"$/, '$1')
/** O nome como se digita: entre aspas quando tem espaço ou sinal que o comando leria de outro jeito. */
export const typed = (name: string) => (/^[\p{L}\p{N}_.]+$/u.test(name) && !/^(if|in)$/.test(name) ? name : `"${name}"`)

/** Uma coluna ou várias: nome inteiro, começo do nome, `q*`, `q1-q5` e `_all`. */
export function columnsOf(word: string, d: Dataset, t: T): Column[] {
  const name = bare(word)
  const exact = d.columns.find((c) => c.name === name)
  if (exact) return [exact]
  if (word === '_all' || word === '*') return d.columns
  if (/[*?]/.test(word)) {
    const shape = new RegExp(`^${word.replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*').replaceAll('?', '.')}$`, 'i')
    const all = d.columns.filter((c) => shape.test(c.name))
    if (all.length) return all
  }
  for (let i = word.indexOf('-'); i > 0; i = word.indexOf('-', i + 1)) {
    const [a, b] = [word.slice(0, i), word.slice(i + 1)].map((x) => d.columns.findIndex((c) => c.name.toLowerCase() === bare(x).toLowerCase()))
    if (a >= 0 && b >= a) return d.columns.slice(a, b + 1)
  }
  const low = name.toLowerCase()
  const same = d.columns.filter((c) => c.name.toLowerCase() === low)
  if (same.length === 1) return same
  const start = d.columns.filter((c) => c.name.toLowerCase().startsWith(low))
  if (start.length === 1) return start
  if (start.length) throw new Refusal(111, t(`“${name}” pode ser ${start.slice(0, 4).map((c) => c.name).join(', ')}. Escreva mais letras.`, `“${name}” may be ${start.slice(0, 4).map((c) => c.name).join(', ')}. Type more letters.`))
  const near = low.length > 2 ? d.columns.filter((c) => c.name.toLowerCase().includes(low)) : []
  throw new Refusal(111, near.length
    ? t(`Não há coluna “${name}”. Será ${near.slice(0, 3).map((c) => typed(c.name)).join(' ou ')}?`, `There is no column “${name}”. Could it be ${near.slice(0, 3).map((c) => typed(c.name)).join(' or ')}?`)
    : t(`Não há coluna “${name}”. Nomes com espaço vão entre aspas.`, `There is no column “${name}”. Names with spaces go between quotes.`))
}

/** Casa um formato com parênteses sem olhar o que está entre aspas: um nome pode ser "Renda (mil)". */
function shaped(s: string, form: RegExp): (string | undefined)[] | null {
  const kept: string[] = []
  const m = form.exec(s.replace(/"[^"]*"/g, (x) => `\uE000${kept.push(x) - 1}\uE001`))
  return m && [...m].map((x) => x?.replace(/\uE000(\d+)\uE001/g, (_, i) => kept[Number(i)]))
}

/** Separa as opções: `by(grupo) welch` vira `{ by: 'grupo', welch: '' }`. */
function options(s: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const p of pieces(s.replace(/"[^"]*"|(\w)\s+\(/g, (x, w?: string) => (w ? `${w}(` : x)))) {
    const m = /^([a-zA-Z_]\w*)(?:\((.*)\))?$/s.exec(p)
    out.set(m ? m[1].toLowerCase() : p, m?.[2]?.trim() ?? '')
  }
  return out
}

/** Lê uma linha no jeito do Stata. Lança `Refusal` quando não entende ou quando daria outro cálculo. */
export function parse(line: string, d: Dataset | null, t: T, clock?: Clock | null, panel?: Panel | null, design?: Design | null): Plan {
  let s = line.trim().replace(/^\.\s+/, '').replace(/\s*\/\/.*$/, '')
  const notes: string[] = []
  let byWord: string | undefined
  for (;;) {
    const before = /^(?:qui(?:etly)?|noi(?:sily)?|cap(?:ture)?|xi)\s*:?\s+/.exec(s)
    const group = /^(?:bysort|bys|by)\s+((?:"[^"]*"|[^:"])+?)(?:\s*,\s*sort)?\s*:\s*/.exec(s)
    if (group) byWord = group[1].trim()
    const m = before ?? group
    if (!m) break
    s = s.slice(m[0].length)
  }
  const verb = /^[a-zA-Z_]\w*/.exec(s)?.[0] ?? ''
  const key = verb.toLowerCase()
  const word = findWord(key)
  const window = word ? undefined : findWindow(key)
  if (window) return { do: 'open', id: windows[window][0] }
  if (!word) {
    if (elsewhere[key]) throw new Refusal(199, t(elsewhere[key].pt, elsewhere[key].en))
    throw new Refusal(199, t(`O Mandu não conhece o comando “${verb || s}”. Digite help para ver os que ele entende, ou use os menus.`, `Mandu does not know the command “${verb || s}”. Type help to see those it understands, or use the menus.`))
  }
  if (!d) throw new Refusal(3, t('Ainda não há dados. Importe o seu arquivo primeiro.', 'There are no data yet. Import your file first.'))
  const usage = () => new Refusal(198, t(`Escreva assim: ${word.form.pt}`, `Type it like this: ${word.form.en}`))

  const [head, ...rest] = cut(s.slice(verb.length).trim(), /,/)
  const o = options(rest.join(' '))
  let body = head
  let weighted: string | undefined
  if (word.name === 'svyset') body = body.replace(/\[\s*p(?:w|weight)\s*=\s*([^\]]+)\]/, (_, x: string) => { weighted = x.trim(); return '' }).trim()
  if (/\[\s*(?:[fapi]w|[fapi]weight|weight)\s*=/.test(body)) throw new Refusal(101, t('O peso vale para todas as análises: escolha a coluna em Dados, Ponderar casos.', 'The weight applies to all analyses: choose the column in Data, Weight cases.'))
  if (/(^|\s)in\s+[\d-]+\s*(\/\s*\S+)?$/.test(body)) throw new Refusal(198, t('Para usar só uma parte das linhas, use Dados, Selecionar casos.', 'To use only part of the rows, use Data, Select cases.'))
  let only: Only | undefined
  const where = cut(` ${body}`, /\sif\s+/)
  if (where.length > 1) {
    // No multinível, a condição vem antes do ||.
    const [condition, ...random] = where[1].split(/\s*\|\|/)
    only = onlyOf(condition.trim(), d, t)
    body = [where[0], ...random].join(' || ')
  }

  const used = new Set<string>()
  const has = (...names: string[]) => names.some((n) => { if (o.has(n)) used.add(n); return o.has(n) })
  const value = (...names: string[]) => { const n = names.find((x) => o.has(x)); if (n) used.add(n); return n ? o.get(n) : undefined }
  const cols = (text: string) => [...new Set(pieces(text).flatMap((p) => columnsOf(p, d, t)).map((c) => c.name))]
  const one = (text: string | undefined): string => { const c = text ? cols(text) : []; if (c.length !== 1) throw usage(); return c[0] }
  const count = (name: string) => levelsOf(d, d.columns.find((c) => c.name === name)!).length
  const categorical: string[] = []
  /** Colunas de um modelo, com `i.` para categorias e `c.` para números. */
  const terms = (text: string, sign: 'i' | 'c'): { name: string; kind: 'i' | 'c' }[] => {
    const all = pieces(text).flatMap((p) => {
      const m = /^(i|c|ib[^.]*|b\d+)\.(.+)$/.exec(p)
      if (/#/.test(p) && !/^"/.test(p)) throw new Refusal(198, t('Aqui não se escreve interação com #. Para ver se uma coluna muda o efeito de outra, use Mediação e moderação, no menu Estatísticas.', 'Interactions are not written with # here. To see whether one column changes the effect of another, use Mediation and moderation, in the Statistics menu.'))
      const kind = m ? (m[1] === 'c' ? 'c' : 'i') : sign
      if (m && /\d/.test(m[1])) notes.push(t('A categoria de referência é a primeira, e não a que você indicou.', 'The reference category is the first one, not the one you chose.'))
      return columnsOf(m?.[2] ?? p, d, t).map((c) => ({ name: c.name, kind: kind as 'i' | 'c' }))
    }).filter((x, i, a) => a.findIndex((y) => y.name === x.name) === i)
    for (const x of all) if (x.kind === 'i' && d.columns.some((c) => c.name === x.name && c.kind === 'number')) {
      if (count(x.name) > 12) throw new Refusal(198, t(`${x.name} tem ${count(x.name)} valores diferentes, demais para categorias. Escreva sem o i.`, `${x.name} has ${count(x.name)} different values, too many for categories. Write it without the i.`))
      categorical.push(x.name)
    }
    return all
  }
  const run = (id: DataAnalysisId, roles: DataOptions['roles'], more: Record<string, unknown> = {}): Plan => {
    const unused = [...o.keys()].filter((k) => !used.has(k))
    if (unused.length) notes.push(t(`Sem efeito aqui: ${unused.join(', ')}.`, `No effect here: ${unused.join(', ')}.`))
    let by: string | undefined
    if (byWord) {
      by = one(byWord)
      if (only) throw new Refusal(190, t('Use by ou if, e não os dois juntos.', 'Use by or if, not both together.'))
      // Nas descritivas, os grupos já saem lado a lado.
      if (id === 'describe' && !roles.group) { roles = { ...roles, group: [by] }; by = undefined }
    }
    return { do: 'run', id, options: { roles, ...more, ...(categorical.length ? { categorical } : {}), ...(only ? { only } : {}) }, notes, ...(by ? { by } : {}) }
  }
  const some = (text: string, least: number) => { const c = cols(text); if (c.length < least) throw usage(); return c }
  /** `antes == depois` ou `y == 5`. */
  const pair = () => { const p = cut(body, /==?/); return p.length === 2 && p[0] && p[1] ? p : null }
  const survival = (more: DataOptions['roles'], form = 'cox') => {
    if (!clock) throw new Refusal(119, t('Diga antes qual é o tempo e qual é o acontecimento: stset tempo, failure(evento)', 'First say which is the time and which is the event: stset time, failure(event)'))
    return run('survival', { time: [clock.time], event: [clock.event], ...more }, form !== 'cox' ? { form } : { ties: has('efron') ? 'efron' : (has('breslow'), 'breslow') })
  }

  /** `vce(robust)`, `vce(hc1)` ou `robust`; os outros tipos não existem aqui. */
  const robust = (): boolean => {
    const v = value('vce')
    if (v && !/^(r(obust)?|hc1|ols|oim|conventional)$/.test(v)) throw new Refusal(198, t(`O Mandu não calcula vce(${v}). Use vce(robust) ou vce(cluster grupo).`, `Mandu does not calculate vce(${v}). Use vce(robust) or vce(cluster group).`))
    return has('robust', 'r') || /^(r|hc1)/.test(v ?? '')
  }
  /** `vce(cluster grupo)` ou `cluster(grupo)`. */
  const clusterOf = (): string | undefined => {
    const v = /^cl(?:uster)?\s+(.+)$/.exec(o.get('vce') ?? '')?.[1]
    if (v) used.add('vce')
    const c = v ?? value('cluster', 'cl')
    return c === undefined ? undefined : one(c)
  }
  /** Resultado e explicações de um modelo. */
  const model = (text: string) => {
    const [first, ...x] = pieces(text)
    if (!first) throw usage()
    const y = one(first)
    const predictors = terms(x.join(' '), 'c').map((v) => v.name)
    if (predictors.includes(y)) throw new Refusal(198, t(`${y} está dos dois lados do comando.`, `${y} is on both sides of the command.`))
    return { y, predictors }
  }

  switch (word.name) {
    case 'xtset': {
      const c = some(body, 1)
      if (c.length > 2) throw usage()
      return { do: 'panel', panel: { group: c[0], ...(c[1] ? { time: c[1] } : {}) } }
    }
    case 'svyset': {
      if (/\|\|/.test(body)) throw new Refusal(198, t('O Mandu usa só o primeiro estágio do sorteio: apague o que vem depois do ||.', 'Mandu uses only the first stage of the draw: delete what comes after the ||.'))
      const unit = /^(_n)?$/.test(body) ? undefined : one(body)
      const [strata, population] = [value('strata', 'str'), value('fpc')]
      has('vce'); has('singleunit')
      const design = { ...(weighted ? { weight: one(weighted) } : {}), ...(strata ? { strata: one(strata) } : {}), ...(unit ? { cluster: unit } : {}), ...(population ? { population: one(population) } : {}) }
      if (!design.weight && !design.strata && !design.cluster) throw usage()
      return { do: 'design', design }
    }
    case 'svy': {
      if (!design) throw new Refusal(119, t('Diga antes como a amostra foi sorteada: svyset conglomerado [pweight=peso], strata(estrato)', 'First say how the sample was drawn: svyset cluster [pweight=weight], strata(stratum)'))
      const [, command, text] = /^:\s*([a-z]+)\s+(.*)$/s.exec(body) ?? []
      if (!command) throw usage()
      const plan = Object.fromEntries((['weight', 'strata', 'cluster', 'population'] as const).flatMap((k) => (design[k] ? [[k, [design[k]]]] : [])))
      const own = (group: string[], y: string, predictors?: string[]) => run('survey', { outcome: [y], ...(predictors ? { predictors } : { group }), ...plan }, { ask: predictors ? 'model' : 'mean' })
      if (/^(mean|prop(ortion)?)$/.test(command)) {
        const by = value('over')
        return own(by ? [one(by)] : [], one(text))
      }
      if (/^ta(b(u(l(a(t(e)?)?)?)?)?)?$/.test(command)) { const c = some(text, 1); if (c.length > 2) throw usage(); return own(c[1] ? [c[0]] : [], c[1] ?? c[0]) }
      if (/^(reg(r(e(ss?)?)?)?|logit|logis(t(i(c)?)?)?)$/.test(command)) {
        const { y, predictors } = model(text)
        if (!predictors.length) throw usage()
        if (!/^reg/.test(command) && count(y) !== 2) throw new Refusal(198, t(`${y} tem ${count(y)} respostas, e o ${command} pede duas.`, `${y} has ${count(y)} answers, and ${command} asks for two.`))
        if (/^reg/.test(command) && count(y) === 2) notes.push(t(`${y} tem duas respostas, e por isso o Mandu usa a regressão logística.`, `${y} has two answers, so Mandu uses logistic regression.`))
        has('or')
        return own([], y, predictors)
      }
      throw new Refusal(198, t('Depois de svy, o Mandu aceita mean, proportion, tabulate, regress, logit e logistic.', 'After svy, Mandu accepts mean, proportion, tabulate, regress, logit and logistic.'))
    }
    case 'xtreg': {
      if (!panel) throw new Refusal(459, t('Diga antes quem se repete e em que momento: xtset pessoa ano', 'First say who repeats and at which moment: xtset person year'))
      // O momento não vira coluna do modelo: tem lugar próprio na janela.
      const years = new RegExp(`(^|\\s)i\\.${panel.time ? typed(panel.time).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '\\b\\B'}(?=\\s|$)`)
      const time = years.test(body)
      const { y, predictors } = model(body.replace(years, ' '))
      if (!predictors.length) throw usage()
      const fixed = has('fe')
      if (has('be', 'mle', 'pa')) throw new Refusal(198, t('O Mandu calcula fe e re.', 'Mandu calculates fe and re.'))
      has('re')
      const grouped = clusterOf()
      if (grouped && grouped !== panel.group) throw new Refusal(198, t(`No painel, os erros são agrupados por ${panel.group}.`, `In the panel, the errors are grouped by ${panel.group}.`))
      return run('special', { outcome: [y], predictors, group: [panel.group], time: time ? [panel.time!] : [] }, { method: 'panel', effects: fixed ? 'fixed' : 'random', errors: grouped || robust() ? 'cluster' : 'usual' })
    }
    case 'ivregress': {
      const m = shaped(body, /^(?:(\w+)\s+)?(.*?)\(\s*(.+?)\s*=\s*(.+?)\s*\)(.*)$/)
      if (!m) throw usage()
      if (m[1] !== '2sls') throw new Refusal(198, t('O Mandu calcula ivregress 2sls.', 'Mandu calculates ivregress 2sls.'))
      const { y, predictors } = model(`${m[2]} ${m[5]}`)
      if (!has('small')) notes.push(t('Os valores-p usam a distribuição t, como no Stata com a opção small.', 'The p-values use the t distribution, as in Stata with the small option.'))
      has('first')
      return run('special', { outcome: [y], endogenous: cols(m[3]!), instruments: terms(m[4]!, 'c').map((v) => v.name), controls: predictors }, { method: 'instrument' })
    }
    case 'probit': {
      const { y, predictors } = model(body)
      if (!predictors.length) throw usage()
      if (count(y) !== 2) throw new Refusal(2000, t(`${y} tem ${count(y)} respostas diferentes, e o probit pede duas.`, `${y} has ${count(y)} different answers, and the probit needs two.`))
      return run('special', { outcome: [y], predictors }, { method: 'binary' })
    }
    case 'tobit': {
      const { y, predictors } = model(body)
      if (!predictors.length) throw usage()
      const v = d.columns.find((c) => c.name === y)!
      const numbers = v.values.filter((x): x is number => typeof x === 'number')
      const ends = { ll: numbers.reduce((a, x) => Math.min(a, x), Infinity), ul: numbers.reduce((a, x) => Math.max(a, x), -Infinity) }
      const [low, high] = (['ll', 'ul'] as const).map((k) => {
        if (!has(k)) return false
        const at = o.get(k)
        if (at && Number(at) !== ends[k]) throw new Refusal(198, t(`O limite aqui é o ${k === 'll' ? 'menor' : 'maior'} valor de ${y}, ${ends[k]}. Escreva só ${k}.`, `The limit here is the ${k === 'll' ? 'lowest' : 'highest'} value of ${y}, ${ends[k]}. Type just ${k}.`))
        return true
      })
      if (!low && !high) throw usage()
      return run('special', { outcome: [y], predictors }, { method: 'limit', side: low && high ? 'both' : low ? 'low' : 'high' })
    }
    case 'qreg': {
      const { y, predictors } = model(body)
      if (!predictors.length) throw usage()
      const q = Number(value('quantile', 'q') ?? 0.5)
      const tau = String(q > 1 ? q / 100 : q)
      if (!['0.1', '0.25', '0.5', '0.75', '0.9'].includes(tau)) throw new Refusal(198, t('O Mandu calcula os pontos .1, .25, .5, .75 e .9.', 'Mandu calculates the points .1, .25, .5, .75 and .9.'))
      robust()
      notes.push(t('Os erros-padrão aceitam variação desigual; os do Stata, sem vce(robust), não. Os coeficientes são os mesmos.', 'The standard errors accept unequal spread; those of Stata, without vce(robust), do not. The coefficients are the same.'))
      return run('special', { outcome: [y], predictors }, { method: 'quantile', tau })
    }
    case 'zip': case 'zinb': {
      const { y, predictors } = model(body)
      const z = value('inflate', 'inf')
      if (!predictors.length) throw usage()
      const always = !z || z === '_cons' ? [] : terms(z, 'c').map((v) => v.name)
      if (z === '_cons' || !z) notes.push(t('Na equação dos zeros entram as mesmas explicações. Para escolher outras, use inflate().', 'The zero equation uses the same explanations. To choose others, use inflate().'))
      has('irr', 'vuong', 'zip')
      return run('special', { outcome: [y], predictors, always: always.length === predictors.length && always.every((v) => predictors.includes(v)) ? [] : always }, { method: 'zeros', counts: word.name === 'zip' ? 'poisson' : 'negbin' })
    }
    case 'fracreg': {
      const [kind, ...x] = pieces(body)
      if (kind !== 'logit') throw new Refusal(198, t('O Mandu calcula fracreg logit.', 'Mandu calculates fracreg logit.'))
      const { y, predictors } = model(x.join(' '))
      if (!predictors.length) throw usage()
      robust()
      return run('special', { outcome: [y], predictors }, { method: 'share' })
    }
    case 'glm': {
      const { y, predictors } = model(body)
      const [family, link] = [value('family', 'f'), value('link', 'l')]
      if (!/^gam/.test(family ?? '') || link !== 'log') throw new Refusal(198, t('Aqui, o glm é o gama com ligação log: family(gamma) link(log). Para os outros, use regress, logit ou poisson.', 'Here, glm is the gamma with a log link: family(gamma) link(log). For the others, use regress, logit or poisson.'))
      if (!predictors.length) throw usage()
      has('eform')
      notes.push(t('Os valores-p usam a distribuição t, como no R; o Stata usa a normal.', 'The p-values use the t distribution, as in R; Stata uses the normal.'))
      return run('special', { outcome: [y], predictors }, { method: 'positive' })
    }
    case 'clogit': {
      const { y, predictors } = model(body)
      const g = value('group', 'strata')
      if (!g || !predictors.length) throw usage()
      has('or')
      return run('special', { outcome: [y], predictors, group: [one(g)] }, { method: 'matched' })
    }
    case 'melogit': case 'mepoisson': {
      const m = shaped(body, /^(.*?)\s*\|\|\s*(.+?)\s*:\s*(.*)$/)
      if (!m) throw usage()
      if (m[3]) throw new Refusal(198, t('Aqui cada grupo tem o seu ponto de partida, mas o mesmo efeito. Deixe vazio depois dos dois-pontos.', 'Here each group has its own starting point, but the same effect. Leave it empty after the colon.'))
      const { y, predictors } = model(m[1]!)
      if (!predictors.length) throw usage()
      has('or', 'irr')
      const k = value('intpoints', 'intp')
      if (k !== '15') notes.push(t('O Mandu usa 15 pontos de integração; o Stata usa 7 quando não se diz nada.', 'Mandu uses 15 integration points; Stata uses 7 when nothing is said.'))
      const two = count(y) === 2
      if (two !== (word.name === 'melogit')) throw new Refusal(198, two ? t(`${y} tem duas respostas: use melogit.`, `${y} has two answers: use melogit.`) : t(`${y} tem ${count(y)} respostas diferentes, e o melogit pede duas.`, `${y} has ${count(y)} different answers, and melogit needs two.`))
      return run('special', { outcome: [y], predictors, group: [one(m[2])] }, { method: 'mixed' })
    }
    case 'rdrobust': {
      const c = some(body, 2)
      if (c.length !== 2) throw usage()
      const at = value('c')
      if (at !== undefined && !Number.isFinite(Number(at))) throw usage()
      const got = value('fuzzy')
      for (const k of ['kernel', 'bwselect', 'p', 'h', 'b', 'covs', 'masspoints']) if (o.has(k) && !(k === 'p' && o.get(k) === '1') && !(k === 'kernel' && /^tri/.test(o.get(k)!)) && !(k === 'bwselect' && o.get(k) === 'mserd')) throw new Refusal(198, t(`O Mandu usa os padrões do rdrobust; ${k}() não muda aqui.`, `Mandu uses the rdrobust defaults; ${k}() does not change here.`))
      for (const k of ['kernel', 'bwselect', 'p', 'all']) has(k)
      return run('special', { outcome: [c[0]], running: [c[1]], treated: got ? [one(got)] : [] }, { method: 'cutoff', cut: Number(at ?? 0) })
    }
    case 'xtlogit': case 'xtpoisson': case 'xtabond': {
      if (!panel) throw new Refusal(459, t('Diga antes quem se repete e em que momento: xtset pessoa ano', 'First say who repeats and at which moment: xtset person year'))
      const { y, predictors } = model(body)
      if (!predictors.length) throw usage()
      if (word.name === 'xtabond') {
        if (!panel.time) throw new Refusal(459, t('O xtabond precisa do momento: xtset pessoa ano', 'xtabond needs the moment: xtset person year'))
        const lags = value('lags', 'lag', 'l')
        if (lags && lags !== '1') throw new Refusal(198, t('O Mandu usa um momento anterior: lags(1).', 'Mandu uses one previous moment: lags(1).'))
        if (!has('twostep', 'two')) notes.push(t('O relatório traz dois passos, e um passo para comparar.', 'The report brings two steps, and one step to compare.'))
        if (!has('noconstant')) notes.push(t('O Mandu não inclui a constante; no Stata, é a opção noconstant.', 'Mandu does not include the constant; in Stata, it is the noconstant option.'))
        robust()
        return run('special', { outcome: [y], predictors, group: [panel.group], moment: [panel.time] }, { method: 'dynamic' })
      }
      if (word.name === 'xtpoisson' && !has('normal')) throw new Refusal(198, t('O Mandu calcula xtpoisson com a opção normal.', 'Mandu calculates xtpoisson with the normal option.'))
      const fixed = has('fe')
      if (fixed && word.name === 'xtpoisson') throw usage()
      has('re', 'or'); has('irr'); has('or')
      if (!fixed) notes.push(t('O Mandu usa 15 pontos de integração; o Stata usa 12.', 'Mandu uses 15 integration points; Stata uses 12.'))
      return run('special', { outcome: [y], predictors, group: [panel.group] }, { method: fixed ? 'matched' : 'mixed' })
    }
    case 'heckman': {
      const { y, predictors } = model(body)
      const s = value('select', 'sel')
      if (!s || !predictors.length) throw usage()
      if (has('twostep')) notes.push(t('O Mandu calcula as duas equações juntas, por máxima verossimilhança, como o Stata sem a opção twostep.', 'Mandu calculates the two equations together, by maximum likelihood, like Stata without the twostep option.'))
      const all = terms(s.replace(/^[^=]*=/, ''), 'c').map((v) => v.name)
      const own = all.filter((v) => !predictors.includes(v))
      if (!own.length) throw new Refusal(198, t('Falta em select() ao menos uma coluna que não esteja na equação do resultado.', 'select() needs at least one column that is not in the outcome equation.'))
      if (predictors.some((v) => !all.includes(v))) notes.push(t('As explicações do resultado entram também na equação de seleção.', 'The explanations of the outcome also enter the selection equation.'))
      return run('special', { outcome: [y], predictors, select: own }, { method: 'selection' })
    }
    case 'pca': {
      const k = value('components', 'comp', 'c')
      return run('factor', { items: some(body, 3) }, { extraction: 'pca', rotation: 'none', ...(k ? { factors: Number(k) || 0 } : {}) })
    }
    case 'summarize': has('detail', 'd'); return run('describe', { columns: body ? cols(body) : d.columns.map((c) => c.name) })
    case 'inspect': return run('inspect', { columns: body ? cols(body) : d.columns.filter((c) => c.kind === 'number').map((c) => c.name) })
    case 'tabulate': {
      const c = some(body, 1)
      if (c.length > 2) throw usage()
      if (has('summarize', 'sum')) throw new Refusal(198, t('Para a média em cada grupo, escreva: bysort grupo: summarize coluna', 'For the mean in each group, type: bysort group: summarize column'))
      for (const k of ['chi2', 'chi', 'exact', 'v', 'row', 'col', 'column', 'cell', 'expected', 'missing', 'm', 'all', 'gamma', 'taub']) has(k)
      return c.length === 1 ? run('describe', { columns: c }) : run('crosstab', { row: [c[0]], column: [c[1]] })
    }
    case 'ttest': {
      const p = pair()
      if (p) {
        if (!Number.isNaN(Number(p[1]))) return run('reference', { columns: [one(p[0])] }, { measure: 'mean', value: Number(p[1]) })
        if (has('unpaired', 'unp')) throw new Refusal(198, t('Com os dois grupos em colunas separadas, junte antes: uma coluna com o número e outra com o grupo. Use Dados, Reestruturar.', 'With the two groups in separate columns, stack them first: one column with the number and another with the group. Use Data, Restructure.'))
        return run('repeated', { measures: [one(p[0]), one(p[1])] })
      }
      const group = one(value('by'))
      const [y, n] = [one(body), count(group)]
      if (n !== 2) throw new Refusal(420, t(`${group} tem ${n} grupos, e o teste t compara dois. Use: oneway ${typed(y)} ${typed(group)}`, `${group} has ${n} groups, and the t-test compares two. Use: oneway ${typed(y)} ${typed(group)}`))
      return run('compare', { outcomes: [y], group: [group] }, { test: has('unequal', 'une', 'welch', 'w') ? 'welch' : 'classic' })
    }
    case 'ranksum': case 'kwallis': {
      const group = one(value('by'))
      if (word.name === 'ranksum' && count(group) !== 2) throw new Refusal(420, t(`${group} tem ${count(group)} grupos. Para mais de dois, use kwallis.`, `${group} has ${count(group)} groups. For more than two, use kwallis.`))
      return run('compare', { outcomes: [one(body)], group: [group] }, { test: 'classic' })
    }
    case 'signrank': { const p = pair(); if (!p) throw usage(); return run('repeated', { measures: [one(p[0]), one(p[1])] }) }
    case 'oneway': {
      const c = some(body, 2)
      if (c.length !== 2) throw usage()
      has('tabulate', 't')
      return run('compare', { outcomes: [c[0]], group: [c[1]] }, { test: 'classic', ...(has('bonferroni', 'b') ? { post: 'bonferroni' } : {}) })
    }
    case 'anova': {
      const [y, ...x] = pieces(body.replace(/\s*(##?)\s*/g, '$1'))
      if (!y || !x.length) throw usage()
      const crossed = x.filter((p) => p.includes('#'))
      const all = terms(x.flatMap((p) => p.split(/##?/)).join(' '), 'i')
      const groups = all.filter((v) => v.kind === 'i').map((v) => v.name)
      if (!groups.length || groups.length > 2) throw new Refusal(198, t('O Mandu compara um ou dois agrupamentos por vez. Escreva c. antes do que for número, como c.idade.', 'Mandu compares one or two groupings at a time. Write c. before what is a number, such as c.age.'))
      if (crossed.some((p) => p.includes('c.'))) throw new Refusal(198, t('A interação com um número não entra aqui. Use Mediação e moderação, no menu Estatísticas.', 'The interaction with a number does not enter here. Use Mediation and moderation, in the Statistics menu.'))
      if (groups.length === 2 && !crossed.length) notes.push(t('Com dois agrupamentos, o Mandu sempre calcula também a interação entre eles.', 'With two groupings, Mandu always calculates the interaction between them too.'))
      categorical.length = 0
      return run('compare', { outcomes: [one(y)], group: [groups[0]], second: groups.slice(1), covariates: all.filter((v) => v.kind === 'c').map((v) => v.name) }, { test: 'classic' })
    }
    case 'correlate': case 'pwcorr': case 'spearman': case 'ktau':
      for (const k of ['sig', 'obs', 'star', 'print', 'listwise', 'casewise', 'stats', 'pw']) has(k)
      if (word.name === 'correlate' && pieces(body).length > 2) notes.push(t('Cada par usa todos os casos que tem, como no pwcorr.', 'Each pair uses all the cases it has, as in pwcorr.'))
      return run('relate', { columns: some(body, 2) }, { method: word.name === 'spearman' ? 'spearman' : word.name === 'ktau' ? 'kendall' : 'pearson' })
    case 'regress': case 'logit': case 'logistic': case 'ologit': case 'mlogit': case 'poisson': case 'nbreg': {
      const [first, ...x] = pieces(body)
      if (!first || !x.length) throw usage()
      const y = one(first)
      const c = d.columns.find((v) => v.name === y)!
      const n = count(y)
      const predictors = terms(x.join(' '), 'c').map((v) => v.name)
      if (predictors.includes(y)) throw new Refusal(198, t(`${y} está dos dois lados do comando.`, `${y} is on both sides of the command.`))
      const two = word.name === 'logit' || word.name === 'logistic'
      const grouped = clusterOf()
      if (word.name === 'regress') {
        if (c.kind === 'text') throw new Refusal(109, t(`${y} é texto, e a regressão linear pede um número. Use ${n === 2 ? 'logit' : 'mlogit'}.`, `${y} is text, and linear regression needs a number. Use ${n === 2 ? 'logit' : 'mlogit'}.`))
        if (n === 2) throw new Refusal(198, t(`${y} só tem dois valores. Para sim ou não, o Mandu usa a regressão logística: logit ${typed(y)} ${x.join(' ')}`, `${y} only has two values. For yes or no, Mandu uses logistic regression: logit ${typed(y)} ${x.join(' ')}`))
        has('beta')
      }
      if (two && n !== 2) throw new Refusal(2000, t(`${y} tem ${n} respostas diferentes, e a logística pede duas. Use ologit se elas têm ordem, ou mlogit.`, `${y} has ${n} different answers, and logistic regression needs two. Use ologit if they are ordered, or mlogit.`))
      if (!two && ['ologit', 'mlogit'].includes(word.name) && n === 2) throw new Refusal(198, t(`${y} só tem duas respostas. Use logit.`, `${y} only has two answers. Use logit.`))
      for (const k of ['or', 'rrr', 'irr']) has(k)
      if (grouped && (word.name === 'regress' || two)) return run('special', { outcome: [y], predictors, group: [grouped] }, { method: 'cluster' })
      if (grouped) throw new Refusal(198, t('Os erros por grupo valem para regress e logit.', 'Errors by group work with regress and logit.'))
      if (word.name === 'poisson' || word.name === 'nbreg') notes.push(t('O Mandu confere a variação das contagens: se for maior que a da Poisson, usa a binomial negativa; se não, a Poisson.', 'Mandu checks the variation of the counts: if larger than that of the Poisson, it uses the negative binomial; otherwise, the Poisson.'))
      if (word.name === 'regress') return run('regression', { outcome: [y], predictors }, { type: 'auto', errors: robust() ? 'hc1' : 'usual' })
      return run('regression', { outcome: [y], predictors }, { type: word.name === 'ologit' ? 'ordinal' : word.name === 'mlogit' ? 'multinomial' : word.name === 'poisson' || word.name === 'nbreg' ? 'count' : 'auto' })
    }
    case 'mixed': {
      const [fixed, random, ...deep] = cut(body, /\|\|/)
      const m = /^("[^"]*"|[^:\s]+)\s*:\s*(.*)$/.exec(random ?? '')
      const [first, ...x] = pieces(fixed)
      if (!first || !m) throw usage()
      if (deep.length) throw new Refusal(198, t('O Mandu calcula dois níveis, com um grupo por vez.', 'Mandu calculates two levels, with one group at a time.'))
      const slopes = m[2] ? cols(m[2]) : []
      const predictors = terms(x.join(' '), 'c').map((v) => v.name)
      const lost = slopes.find((v) => !predictors.includes(v))
      if (lost) throw new Refusal(198, t(`${lost} varia entre os grupos, mas falta também antes do ||.`, `${lost} varies between groups, but is missing before the ||.`))
      if (!has('reml')) notes.push(t('O Mandu estima por REML; o Stata, por ML, a não ser com a opção reml.', 'Mandu estimates by REML; Stata, by ML, unless you use the reml option.'))
      return run('multilevel', { outcome: [one(first)], group: [one(m[1])], predictors, slopes })
    }
    case 'stset': {
      const failure = value('failure', 'f')
      if (!failure) throw usage()
      const e = /^(.+?)\s*==\s*1$/.exec(failure)?.[1] ?? failure
      if (/=/.test(e)) throw new Refusal(198, t('Aqui, o acontecimento é uma coluna com 0 e 1, sendo 1 quando aconteceu.', 'Here, the event is a column with 0 and 1, where 1 means it happened.'))
      const event = one(e)
      if (count(event) !== 2) throw new Refusal(198, t(`${event} tem ${count(event)} respostas. Para mais de um desfecho, use Sobrevivência, no menu Estatísticas.`, `${event} has ${count(event)} answers. For more than one outcome, use Survival, in the Statistics menu.`))
      return { do: 'clock', clock: { time: one(body), event } }
    }
    case 'stcox': { const x = terms(body, 'c').map((v) => v.name); if (!x.length) throw usage(); has('hr'); return survival({ covariates: x }) }
    case 'streg': {
      const x = terms(body, 'c').map((v) => v.name)
      const kinds: [string, RegExp][] = [['exponential', /^e/], ['weibull', /^w/], ['gompertz', /^gom/], ['lognormal', /^(lognormal|ln)/], ['loglogistic', /^(loglogistic|ll)/]]
      const form = kinds.find(([, at]) => at.test(value('distribution', 'dist', 'd') ?? ''))?.[0]
      if (!x.length || !form) throw new Refusal(198, t('Escreva assim: streg x1 x2, dist(weibull) time. As formas são exponential, weibull, gompertz, lognormal e loglogistic.', 'Type it like this: streg x1 x2, dist(weibull) time. The shapes are exponential, weibull, gompertz, lognormal and loglogistic.'))
      const time = has('time', 'tr')
      has('hr'); has('tr')
      if (!time && (form === 'weibull' || form === 'exponential')) notes.push(t('O Mandu mostra a razão de tempo, como o Stata com as opções time e tr. Sem elas, o Stata mostra a razão de risco.', 'Mandu shows the time ratio, like Stata with the time and tr options. Without them, Stata shows the hazard ratio.'))
      return survival({ covariates: x }, form)
    }
    case 'arima': {
      const y = one(body)
      const order = value('arima')?.split(',').map(Number)
      const cycle = value('sarima')?.split(',').map(Number)
      if ((order && (order.length !== 3 || order.some(Number.isNaN))) || (cycle && (cycle.length !== 4 || cycle.some(Number.isNaN)))) throw usage()
      if (!order && !cycle) { notes.push(t('Sem a ordem, o Mandu escolhe a melhor pelos dados.', 'Without the order, Mandu chooses the best one from the data.')); return run('series', { value: [y] }, { model: 'arima', order: 'auto' }) }
      const p = order ?? [0, 0, 0]
      return run('series', { value: [y] }, { model: 'arima', order: 'own', p: p[0], d: p[1], q: p[2], P: cycle?.[0] ?? 0, D: cycle?.[1] ?? 0, Q: cycle?.[2] ?? 0, period: cycle?.[3] ?? 0 })
    }
    case 'dfuller': {
      const y = one(body)
      for (const k of ['lags', 'trend', 'regress', 'drift', 'noconstant']) has(k)
      notes.push(t('O teste vem na tabela “A série tem um nível estável?”, junto com o ARIMA.', 'The test comes in the table “Does the series have a stable level?”, along with ARIMA.'))
      return run('series', { value: [y] }, { model: 'arima', order: 'auto' })
    }
    case 'arch': {
      const y = one(body)
      if (value('arch') !== '1' || value('garch') !== '1') throw new Refusal(198, t('O Mandu calcula arch(1) garch(1).', 'Mandu calculates arch(1) garch(1).'))
      return run('series', { value: [y] }, { model: 'garch', change: 'no' })
    }
    case 'var': {
      const c = some(body, 2)
      if (c.length > 5) throw new Refusal(198, t('O Mandu aceita de duas a cinco séries.', 'Mandu accepts from two to five series.'))
      const lags = /^(?:1\/)?(\d)$/.exec(value('lags', 'lag') ?? '1/2')
      if (!lags || (o.get('lags') ?? '1/2').replace(/^1$/, '1/1').indexOf('/') < 0) throw new Refusal(198, t('Escreva as defasagens desde a primeira: lags(1/2).', 'Write the lags from the first one: lags(1/2).'))
      return run('series', { value: [c[0]], others: c.slice(1) }, { model: 'var', change: 'no', lags: Number(lags[1]) })
    }
    case 'vec':
    case 'vecrank': {
      const c = some(body, 2)
      if (c.length > 5) throw new Refusal(198, t('O Mandu aceita de duas a cinco séries.', 'Mandu accepts from two to five series.'))
      const [lags, trend, rank] = [Number(value('lags') ?? 2), value('trend') ?? 'constant', word.name === 'vec' ? Number(value('rank') ?? 1) : 0]
      if (!/^r?c(onstant)?$/.test(trend)) throw new Refusal(198, t('O Mandu calcula trend(constant) e trend(rconstant).', 'Mandu calculates trend(constant) and trend(rconstant).'))
      if (!(lags >= 1 && lags <= 8)) throw new Refusal(198, t('As defasagens vão de 1 a 8.', 'The lags go from 1 to 8.'))
      if (word.name === 'vec' && !(rank >= 1 && rank < c.length)) throw new Refusal(198, t(`Com ${c.length} séries, rank() vai de 1 a ${c.length - 1}.`, `With ${c.length} series, rank() goes from 1 to ${c.length - 1}.`))
      return run('series', { value: [c[0]], others: c.slice(1) }, { model: 'vec', drift: trend.startsWith('r') ? 'no' : 'yes', scale: 'level', lags, rank })
    }
    case 'sts': {
      const [what, ...x] = pieces(body)
      const by = value('by')
      if (what && !/^(graph|g|list|test)$/.test(what)) throw usage()
      const group = by ?? x.join(' ')
      if (what === 'test' && !group) throw usage()
      return survival(group ? { group: [one(group)] } : {})
    }
    case 'alpha': for (const k of ['item', 'i', 'std', 's', 'detail']) has(k); return run('reliability', { items: some(body, 2) })
    case 'factor': {
      const k = value('factors', 'fa')
      if (!has('minres')) notes.push(t('O Mandu extrai os fatores por resíduos mínimos e gira com oblimin; o Stata usa fatores principais e deixa o giro para o rotate.', 'Mandu extracts the factors by minimum residuals and rotates with oblimin; Stata uses principal factors and leaves rotation to rotate.'))
      return run('factor', { items: some(body, 3) }, k ? { factors: Number(k) || 0 } : {})
    }
    case 'irt': {
      const [model, ...x] = pieces(body)
      const own = { '1pl': 'same', '2pl': 'own' }[model?.toLowerCase() ?? '']
      if (!own) throw new Refusal(198, t('O Mandu calcula irt 1pl e irt 2pl. Para perguntas com mais de duas respostas, use Teoria de resposta ao item, no menu Estatísticas.', 'Mandu calculates irt 1pl and irt 2pl. For questions with more than two answers, use Item response theory, in the Statistics menu.'))
      const items = some(x.join(' '), 3)
      const many = items.find((v) => count(v) !== 2)
      if (many) throw new Refusal(198, t(`${many} tem ${count(many)} respostas, e este modelo pede certo ou errado.`, `${many} has ${count(many)} answers, and this model needs right or wrong.`))
      return run('items', { items }, { model: own })
    }
    case 'kap': if (has('wgt')) throw new Refusal(198, t('Para o kappa com pesos, use Concordância, no menu Estatísticas, e diga que as respostas têm ordem.', 'For the weighted kappa, use Agreement, in the Statistics menu, and say that the answers are ordered.')); return run('agreement', { raters: some(body, 2) }, { scale: 'category' })
    case 'roctab': case 'roccomp': { const c = some(body, 2); has('graph', 'summary', 'detail'); return run('roc', { outcome: [c[0]], tests: c.slice(1) }) }
    case 'dca': { const c = some(body, 2); return run('roc', { outcome: [c[0]], tests: c.slice(1) }) }
    case 'cs': case 'cc': case 'ir': {
      const c = some(body, 2)
      if (c.length !== (word.name === 'ir' ? 3 : 2)) throw usage()
      const by = value('by')
      has('or', 'exact', 'woolf')
      return run('risk', { event: [c[0]], exposure: [c[1]], strata: by ? [one(by)] : [], time: c[2] ? [c[2]] : [] }, { target: 'last', side: 'last' })
    }
    case 'teffects': {
      const m = shaped(body, /^(psmatch|ipw|aipw)\s*\((.+?)\)\s*\((.+?)\)$/)
      if (!m) throw /^(ra|nnmatch|ipwra)\b/.test(body) ? new Refusal(198, t('O Mandu tem teffects ipw, aipw e psmatch.', 'Mandu has teffects ipw, aipw and psmatch.')) : usage()
      has('ate')
      if (m[1] !== 'psmatch' && o.has('atet')) throw new Refusal(198, t('O Mandu calcula o efeito em todos, e não só em quem participou. Apague o atet.', 'Mandu calculates the effect in everyone, not only in those who participated. Delete atet.'))
      const [treated, ...x] = pieces(m[3]!)
      const covariates = terms(x.join(' '), 'c').map((v) => v.name)
      if (!covariates.length) throw usage()
      const [y, ...own] = pieces(m[2]!)
      if (own.length && terms(own.join(' '), 'c').some((v) => !covariates.includes(v.name))) notes.push(t('As mesmas características entram nas duas contas: as do segundo parêntese.', 'The same characteristics enter both calculations: those in the second parenthesis.'))
      if (m[1] === 'psmatch') notes.push(t('Aqui cada caso entra em um par só, e o efeito é o de quem participou; no Stata, um caso pode se repetir, e o padrão é o efeito em todos.', 'Here each case enters a single pair, and the effect is that of those who participated; in Stata, a case may repeat, and the default is the effect in everyone.'))
      return run('causal', { outcome: [one(y)], treatment: [one(treated)], covariates }, { how: m[1] === 'psmatch' ? 'pairs' : m[1] === 'ipw' ? 'ipw' : 'both', target: 'last' })
    }
    case 'csdid': {
      const [y, ...x] = pieces(body)
      if (x.length) throw new Refusal(198, t('O csdid daqui não leva outras explicações: escreva só o resultado.', 'The csdid here takes no other explanations: write only the outcome.'))
      const way = value('method')
      if (way && !/^(dripw|drimp|reg|stdipw|ipw)$/.test(way)) throw usage()
      return run('waves', { outcome: [one(y)], unit: [one(value('ivar'))], time: [one(value('time'))], start: [one(value('gvar'))] }, { against: has('notyet') ? 'later' : 'never' })
    }
    case 'synth': {
      if (!panel?.time) throw new Refusal(459, t('Diga antes quem se repete e em que momento: xtset estado ano', 'First say who repeats and at which moment: xtset state year'))
      const [y, ...x] = pieces(body.replace(/\(\s*[\d()&\s]*\)/g, ''))
      const outcome = one(y)
      const covariates = x.length ? cols(x.join(' ')).filter((v) => v !== outcome) : []
      if (/\(/.test(body)) notes.push(t('O Mandu usa a média de cada característica em todo o período antes da mudança, e não só nos anos entre parênteses.', 'Mandu uses the mean of each characteristic over the whole period before the change, and not only in the years in parentheses.'))
      if (o.has('counit')) throw new Refusal(198, t('Para tirar lugares da comparação, use a janela do Controle sintético, em Mais opções.', 'To take places out of the comparison, use the Synthetic control window, in More options.'))
      const said = (k: string) => bare((value(k) ?? '').trim())
      const levels = (name: string) => { const c = d.columns.find((x) => x.name === name)!; return levelsOf(d, c).map((l) => answersOf(c)?.[l] ?? l) }
      const [place, since] = [said('trunit'), said('trperiod')]
      if (!place || !since) throw usage()
      if (!levels(panel.group).includes(place)) throw new Refusal(198, t(`${panel.group} não tem “${place}”.`, `${panel.group} has no “${place}”.`))
      if (!levels(panel.time).includes(since)) throw new Refusal(198, t(`${panel.time} não tem ${since}.`, `${panel.time} has no ${since}.`))
      has('nested', 'figure')
      return run('synthetic', { outcome: [outcome], unit: [panel.group], time: [panel.time], covariates }, { place, since, apart: [] })
    }
    case 'lasso': case 'elasticnet': {
      const [kind, ...x] = pieces(body)
      if (!/^(linear|logit)$/.test(kind ?? '')) throw usage()
      const { y, predictors } = model(x.join(' '))
      const two = count(y) === 2
      if ((kind === 'logit') !== two) throw new Refusal(198, two ? t(`${y} tem duas respostas: use ${word.name} logit.`, `${y} has two answers: use ${word.name} logit.`) : t(`${y} não tem só duas respostas: use ${word.name} linear.`, `${y} does not have only two answers: use ${word.name} linear.`))
      const pick = value('selection')
      if (pick && !/^cv/.test(pick)) throw new Refusal(198, t('O Mandu escolhe por validação cruzada: selection(cv).', 'Mandu chooses by cross-validation: selection(cv).'))
      const [folds, seed, alpha] = [value('folds'), value('rseed'), value('alpha', 'alphas')]
      if (word.name === 'elasticnet' && Number(alpha ?? 0.5) !== 0.5) throw new Refusal(198, t('Na rede elástica, o Mandu usa alpha(.5).', 'In the elastic net, Mandu uses alpha(.5).'))
      return run('lasso', { outcome: [y], predictors }, { mix: word.name === 'lasso' ? '1' : '0.5', size: /serule/.test(pick ?? '') ? 'lean' : 'best', ...(folds ? { folds: Number(folds) } : {}), ...(seed ? { seed: Number(seed) } : {}) })
    }
    case 'rforest': {
      const { y, predictors } = model(body)
      const [trees, least, seed] = [value('iterations', 'iter'), value('lsize'), value('seed')]
      if (value('type') === 'class' && d.columns.some((c) => c.name === y && c.kind === 'number') && count(y) > 2) categorical.push(y)
      return run('forest', { outcome: [y], predictors }, { ...(trees ? { trees: Number(trees) } : {}), ...(least ? { least: Number(least) } : {}), ...(seed ? { seed: Number(seed) } : {}) })
    }
    case 'ca': { const c = some(body, 2); if (c.length !== 2) throw usage(); return run('mapping', { pair: c }, { map: 'pair' }) }
    case 'mca': return run('mapping', { items: some(body, 3) }, { map: 'many' })
    case 'mds': {
      const c = some(body, 2)
      const [id, measure] = [value('id'), value('measure')]
      if (measure && !/^(L2|L1|euclidean|manhattan|cityblock)$/i.test(measure)) throw new Refusal(198, t('O Mandu mede a distância em linha reta, measure(L2), ou somando as diferenças, measure(L1).', 'Mandu measures the distance in a straight line, measure(L2), or adding up the differences, measure(L1).'))
      if (!has('std')) notes.push(t('O Mandu padroniza as colunas antes, como na opção std.', 'Mandu standardizes the columns first, as in the std option.'))
      return run('mapping', { numbers: c, label: id ? [one(id)] : [] }, { map: 'cases', distance: /^(L1|manhattan|cityblock)$/i.test(measure ?? '') ? 'city' : 'euclid' })
    }
    case 'mcc': { const c = some(body, 2); if (c.length !== 2) throw usage(); return run('change', { before: [c[0]], after: [c[1]] }) }
    case 'canon': { const m = shaped(body, /^\((.+?)\)\s*\((.+?)\)$/); if (!m) throw usage(); return run('canonical', { first: some(m[1]!, 2), second: some(m[2]!, 2) }) }
    case 'discrim': { const [kind, ...x] = pieces(body); if (kind !== 'lda') throw usage(); return run('discriminant', { group: [one(value('group', 'g'))], predictors: some(x.join(' '), 1) }) }
    case 'cluster': {
      const [kind, ...x] = pieces(body)
      const method = /^k(means)?$/.test(kind ?? '') ? 'kmeans' : /^ward/.test(kind ?? '') ? 'ward' : /^av/.test(kind ?? '') ? 'average' : /^complete/.test(kind ?? '') ? 'complete' : null
      if (!method) throw usage()
      const k = value('k')
      if (k && !(Number(k) >= 2 && Number(k) <= 8)) throw new Refusal(198, t('O número de grupos vai de 2 a 8.', 'The number of groups goes from 2 to 8.'))
      return run('clusters', { items: some(x.join(' '), 1) }, { method, scale: 'raw', ...(k ? { groups: k } : {}) })
    }
    case 'histogram': for (const k of ['normal', 'frequency', 'freq', 'percent', 'density']) has(k); return run('chart', { x: [one(body)] }, { type: 'hist' })
    case 'scatter': { const c = some(body, 2); if (c.length !== 2) throw usage(); return run('chart', { x: [c[1]], y: [c[0]] }, { type: 'scatter', trend: 'none' }) }
    case 'graph': {
      const [kind, ...x] = pieces(body)
      if (kind === 'twoway' && x[0] === 'scatter') return parse(`scatter ${x.slice(1).join(' ')}`, d, t)
      const over = value('over')
      if (kind !== 'bar' || !over) throw new Refusal(198, t('O Mandu entende graph bar y, over(grupo). Para os outros desenhos, use o menu Gráficos.', 'Mandu understands graph bar y, over(group). For the other drawings, use the Graphics menu.'))
      return run('chart', { x: [one(over)], y: [one(x.join(' ').replace(/^\(mean\)\s*/, ''))] }, { type: 'means' })
    }
    case 'plssem': {
      const quoted = (name: string) => `"${bare(name)}"`
      const blocks = body.match(/\((?:"[^"]*"|[^()"])*\)/g) ?? []
      const paths = value('structural', 'struct', 'str')
      if (!blocks.length || !paths) throw usage()
      const measured = blocks.map((b) => {
        const m = /^\(\s*("[^"]*"|[^<>\s]+)\s*([<>])\s*(.+?)\s*\)$/.exec(b)
        if (!m) throw usage()
        return `${quoted(m[1])} ${m[2] === '>' ? '=~' : '<~'} ${cols(m[3]).map(quoted).join(' + ')}`
      })
      const arrows = cut(paths, /,/).map((p) => { const [to, ...from] = pieces(p); if (!to || !from.length) throw usage(); return `${quoted(to)} ~ ${from.map(quoted).join(' + ')}` })
      return { do: 'model', text: [...measured, ...arrows].join('\n') }
    }
  }
  throw usage()
}

/** `if grupo == 1` ou `if sexo == "Feminino"`. */
function onlyOf(text: string, d: Dataset, t: T): Only {
  const m = /^("[^"]*"|[^=!<>&|\s]+)\s*==\s*("[^"]*"|[^\s&|]+)$/.exec(text)
  if (!m) throw new Refusal(198, t('Aqui, o if aceita uma igualdade, como if grupo == 1. Para outras condições, use Dados, Selecionar casos.', 'Here, if accepts one equality, such as if group == 1. For other conditions, use Data, Select cases.'))
  const [c] = columnsOf(m[1], d, t)
  const names = answersOf(c)
  const levels = levelsOf(d, c)
  const want = bare(m[2])
  const level = levels.find((l) => l === want || (c.kind === 'number' && Number(l) === Number(want))) ?? levels.find((l) => names?.[l] === want)
  if (!level) throw new Refusal(2000, t(`Nenhum caso tem ${c.name} igual a ${want}.`, `No case has ${c.name} equal to ${want}.`))
  return { column: c.name, value: level, label: names?.[level] ?? level }
}

/** A análise como comando, para o histórico. Nulo quando o Stata não tem um comando igual. */
export function commandOf(id: DataAnalysisId, o: DataOptions, d: Dataset | null): string | null {
  if (o.blanks === 'multiple') return null
  const r = (key: string) => o.roles[key] ?? []
  const all = (key: string) => r(key).map(typed).join(' ')
  const levels = (name?: string) => { const c = d?.columns.find((x) => x.name === name); return c && d ? levelsOf(d, c).length : 0 }
  const model = (...keys: string[]) => keys.flatMap(r).map((n) => `${o.categorical?.includes(n) || d?.columns.some((c) => c.name === n && c.kind === 'text') ? 'i.' : ''}${typed(n)}`).join(' ')
  const where = o.only ? ` if ${typed(o.only.column)} == ${d?.columns.some((c) => c.name === o.only!.column && c.kind === 'number') ? o.only.value : `"${o.only.value}"`}` : ''
  const say = (body: string, options = '') => `${body}${where}${options ? `, ${options}` : ''}`
  switch (id) {
    case 'describe': return r('group').length ? (where ? null : `bysort ${all('group')}: summarize ${all('columns')}`) : say(`summarize ${all('columns')}`)
    case 'inspect': return say(`inspect ${all('columns')}`)
    case 'crosstab': return say(`tabulate ${all('row')} ${all('column')}`, 'chi2')
    case 'reference': return o.measure === 'mean' && r('columns').length === 1 ? say(`ttest ${all('columns')} == ${String(o.value)}`) : null
    case 'repeated': return r('measures').length === 2 && !r('group').length ? say(`ttest ${typed(r('measures')[0])} == ${typed(r('measures')[1])}`) : null
    case 'compare': {
      if (r('outcomes').length !== 1) return null
      const two = levels(r('group')[0]) === 2
      if (r('second').length || r('covariates').length) return o.test === 'classic' ? say(`anova ${all('outcomes')} ${[...r('group'), ...r('second')].map(typed).join('##')}${r('covariates').map((n) => ` c.${typed(n)}`).join('')}`) : null
      if (two) return say(`ttest ${all('outcomes')}`, `by(${all('group')})${o.test === 'classic' ? '' : ' welch'}`)
      return o.test === 'classic' ? say(`oneway ${all('outcomes')} ${all('group')}`, o.post === 'bonferroni' ? 'bonferroni' : '') : null
    }
    case 'relate': return r('controls').length ? null : say(`${{ spearman: 'spearman', kendall: 'ktau' }[String(o.method)] ?? 'pwcorr'} ${all('columns')}`, o.method === 'pearson' ? 'sig' : '')
    case 'regression': {
      const n = levels(r('outcome')[0])
      const text = d?.columns.some((c) => c.name === r('outcome')[0] && c.kind === 'text')
      const verb = o.type === 'count' ? 'poisson' : n === 2 ? 'logit' : o.type === 'ordinal' ? 'ologit' : o.type === 'multinomial' || text ? 'mlogit' : 'regress'
      return say(`${verb} ${all('outcome')} ${model('controls', 'predictors')}`, verb === 'regress' && o.errors === 'hc1' ? 'vce(robust)' : '')
    }
    case 'factor': return o.extraction === 'pca' ? (o.rotation === 'none' ? say(`pca ${all('items')}`, Number(o.factors) ? `components(${Number(o.factors)})` : '') : null) : o.rotation === 'oblimin' ? say(`factor ${all('items')}`, Number(o.factors) ? `factors(${Number(o.factors)})` : '') : null
    case 'special': {
      const y = `${all('outcome')} ${model('predictors')}`
      switch (o.method) {
        case 'panel': return o.effects === 'auto' || !o.effects ? null : say(`xtreg ${y}${r('time').length ? ` i.${typed(r('time')[0])}` : ''}`, `${o.effects === 'random' ? 're' : 'fe'}${o.errors === 'usual' ? '' : ' vce(robust)'}`)
        case 'cluster': return say(`${levels(r('outcome')[0]) === 2 ? 'logit' : 'regress'} ${y}`, `vce(cluster ${all('group')})`)
        case 'instrument': return say(`ivregress 2sls ${all('outcome')}${r('controls').length ? ` ${model('controls')}` : ''} (${all('endogenous')} = ${model('instruments')})`, 'small')
        case 'binary': return say(`probit ${y}`)
        case 'limit': return say(`tobit ${y}`, o.side === 'both' ? 'll ul' : o.side === 'high' ? 'ul' : 'll')
        case 'quantile': return say(`qreg ${y}`, `quantile(${String(o.tau).replace(/^0/, '')})`)
        case 'zeros': return o.counts === 'auto' || !o.counts ? null : say(`${o.counts === 'poisson' ? 'zip' : 'zinb'} ${y}`, `inflate(${r('always').length ? model('always') : model('predictors')})`)
        case 'share': return say(`fracreg logit ${y}`)
        case 'positive': return say(`glm ${y}`, 'family(gamma) link(log)')
        case 'matched': return say(`clogit ${y}`, `group(${all('group')}) or`)
        case 'mixed': return `${say(`${levels(r('outcome')[0]) === 2 ? 'melogit' : 'mepoisson'} ${y}`)} || ${all('group')}:, intpoints(15)`
        case 'dynamic': return null
        case 'cutoff': return say(`rdrobust ${all('outcome')} ${all('running')}`, `c(${String(o.cut)})${r('treated').length ? ` fuzzy(${all('treated')})` : ''}`)
        default: return say(`heckman ${y}`, `select(${model('select', 'predictors')})`)
      }
    }
    case 'survey': {
      const y = d?.columns.find((c) => c.name === r('outcome')[0])
      const two = levels(y?.name) === 2
      if (o.ask === 'model') return say(`svy: ${two ? 'logit' : 'regress'} ${all('outcome')} ${model('predictors')}`)
      return two || y?.kind === 'text' ? say(`svy: tabulate ${all('group')}${r('group').length ? ' ' : ''}${all('outcome')}`) : say(`svy: mean ${all('outcome')}`, r('group').length ? `over(${all('group')})` : '')
    }
    case 'risk': return o.target === 'first' || o.side === 'first' || (r('time').length && r('strata').length) ? null : r('time').length ? say(`ir ${all('event')} ${all('exposure')} ${all('time')}`) : say(`cs ${all('event')} ${all('exposure')}`, r('strata').length ? `by(${all('strata')})` : '')
    case 'causal': return o.target === 'first' || (o.how ?? 'pairs') === 'pairs' ? null : say(`teffects ${o.how === 'ipw' ? `ipw (${all('outcome')})` : `aipw (${all('outcome')} ${model('covariates')})`} (${all('treatment')} ${model('covariates')})`)
    case 'waves': return o.against === 'auto' ? null : say(`csdid ${all('outcome')}`, `ivar(${all('unit')}) time(${all('time')}) gvar(${all('start')})${o.against === 'never' ? '' : ' notyet'}`)
    case 'synthetic': return (o.apart as string[] | undefined)?.length || !o.place || !o.since ? null : say(`synth ${all('outcome')}${r('covariates').length ? ` ${all('covariates')}` : ''}`, `trunit(${/^[\p{L}\p{N}_.-]+$/u.test(String(o.place)) ? String(o.place) : `"${String(o.place)}"`}) trperiod(${String(o.since)})`)
    case 'lasso': return say(`${o.mix === '1' ? 'lasso' : 'elasticnet'} ${levels(r('outcome')[0]) === 2 ? 'logit' : 'linear'} ${all('outcome')} ${model('predictors')}`, `selection(cv${o.size === 'lean' ? ', serule' : ''}) folds(${String(o.folds)}) rseed(${String(o.seed)})`)
    case 'forest': return say(`rforest ${all('outcome')} ${model('predictors')}`, `type(${levels(r('outcome')[0]) === 2 || o.categorical?.includes(r('outcome')[0]) || d?.columns.some((c) => c.name === r('outcome')[0] && c.kind === 'text') ? 'class' : 'reg'}) iterations(${String(o.trees)}) lsize(${String(o.least)}) seed(${String(o.seed)})`)
    case 'mapping': return o.map === 'cases' ? (o.distance === 'ready' ? null : say(`mds ${all('numbers')}`, `${r('label').length ? `id(${all('label')}) ` : ''}std${o.distance === 'city' ? ' measure(L1)' : ''}`)) : say(`${o.map === 'pair' ? 'ca' : 'mca'} ${all(o.map === 'pair' ? 'pair' : 'items')}`)
    case 'multilevel': return o.split === 'yes' ? null : say(`mixed ${all('outcome')} ${model('predictors')}`.trim()).concat(` || ${all('group')}:${r('slopes').length ? ` ${all('slopes')}` : ''}, reml`)
    case 'series': {
      if (o.model === 'var') return o.change !== 'no' || !Number(o.lags) ? null : say(`var ${all('value')} ${all('others')}`, `lags(1/${Number(o.lags)})`)
      if (o.model === 'vec') return o.scale === 'log' || !Number(o.lags) ? null : say(`${Number(o.rank) ? 'vec' : 'vecrank'} ${all('value')} ${all('others')}`, `${o.drift === 'no' ? 'trend(rconstant) ' : ''}lags(${Number(o.lags)})${Number(o.rank) ? ` rank(${Number(o.rank)})` : ''}`)
      if (o.model === 'garch') return o.change !== 'no' ? null : say(`arch ${all('value')}`, 'arch(1) garch(1)')
      if (o.model !== 'arima' || o.order !== 'own' || o.scale === 'log') return null
      const s = Number(o.period) > 1 ? ` sarima(${[o.P, o.D, o.Q, o.period].join(',')})` : ''
      return say(`arima ${all('value')}`, `arima(${[o.p, o.d, o.q].join(',')})${s}`)
    }
    case 'survival': return levels(r('event')[0]) !== 2 || o.target === 'first' || where ? null
      : r('covariates').length && !r('group').length && o.form && o.form !== 'cox' ? (o.form === 'auto' ? null : `streg ${model('covariates')}, dist(${String(o.form)}) time`)
      : r('covariates').length && !r('group').length ? `stcox ${model('covariates')}${o.ties === 'breslow' ? '' : ', efron'}` : r('covariates').length ? null : r('group').length ? `sts test ${all('group')}` : 'sts graph'
    case 'reliability': return say(`alpha ${all('items')}`)
    case 'items': return o.model === 'auto' || r('items').some((n) => levels(n) !== 2) ? null : say(`irt ${o.model === 'same' ? '1pl' : '2pl'} ${all('items')}`)
    case 'agreement': return o.scale === 'category' ? say(`kap ${all('raters')}`) : null
    case 'roc': return o.target === 'first' ? null : say(`${r('tests').length > 1 ? 'roccomp' : 'roctab'} ${all('outcome')} ${all('tests')}`)
    case 'change': return say(`mcc ${all('before')} ${all('after')}`)
    case 'canonical': return say(`canon (${all('first')}) (${all('second')})`)
    case 'discriminant': return say(`discrim lda ${all('predictors')}`, `group(${all('group')})`)
    case 'clusters': return o.scale === 'raw' && o.groups !== 'auto' ? say(`cluster ${{ kmeans: 'kmeans', ward: 'wardslinkage', average: 'averagelinkage', complete: 'completelinkage' }[String(o.method)]} ${all('items')}`, `k(${String(o.groups)})`) : null
    case 'chart': {
      if (r('group').length) return null
      if (o.type === 'hist') return say(`histogram ${all('x')}`)
      if (o.type === 'scatter') return say(`scatter ${all('y')} ${all('x')}`)
      return o.type === 'means' ? say(`graph bar ${all('y')}`, `over(${all('x')})`) : null
    }
    default: return null
  }
}

/** O que cabe no fim do que está escrito: comandos no começo, colunas depois. */
export function complete(text: string, d: Dataset | null, commands: string[]): { from: number; list: string[] } {
  const from = text.search(/(?:"[^"]*|[^\s(),:="]*)$/)
  const last = text.slice(from).replace(/^"/, '').toLowerCase()
  const clean = last.replace(/^(i|c)\./, '')
  const start = /^\s*(?:(?:bysort|bys|by)\s+[^:]+:\s*)?$/.test(text.slice(0, from))
  if (!last || (start && /^"/.test(text.slice(from)))) return { from, list: [] }
  const mark = last !== clean ? text.slice(from, from + 2) : ''
  const list = start ? commands.filter((c) => c.startsWith(last) && c !== last) : (d?.columns ?? []).map((c) => c.name).filter((n) => clean && n.toLowerCase().startsWith(clean) && n.toLowerCase() !== clean).map((n) => mark + typed(n))
  return { from, list: list.slice(0, 6) }
}
