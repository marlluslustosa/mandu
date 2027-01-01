import type { T } from '../i18n.ts'
import type { Column, Dataset } from '../model/types.ts'
import { answersOf, levelsOf } from '../stats/columns.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import type { DataOptions, Only } from '../stats/types.ts'
import { elsewhere, findWindow, findWord, windows } from './words.ts'

export interface Clock { time: string; event: string }
export type Plan =
  /** `by` repete em cada grupo; `notes` diz em que o cálculo difere do Stata ou o que foi deixado de lado. */
  | { do: 'run'; id: DataAnalysisId; options: DataOptions; notes: string[]; by?: string }
  | { do: 'open'; id: (typeof windows)[keyof typeof windows][0] }
  | { do: 'clock'; clock: Clock }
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

/** Separa as opções: `by(grupo) welch` vira `{ by: 'grupo', welch: '' }`. */
function options(s: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const p of pieces(s.replace(/([\w])\s+\(/g, '$1('))) {
    const m = /^([a-zA-Z_]\w*)(?:\((.*)\))?$/s.exec(p)
    out.set(m ? m[1].toLowerCase() : p, m?.[2]?.trim() ?? '')
  }
  return out
}

/** Lê uma linha no jeito do Stata. Lança `Refusal` quando não entende ou quando daria outro cálculo. */
export function parse(line: string, d: Dataset | null, t: T, clock?: Clock | null): Plan {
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
  const survival = (more: DataOptions['roles']) => {
    if (!clock) throw new Refusal(119, t('Diga antes qual é o tempo e qual é o acontecimento: stset tempo, failure(evento)', 'First say which is the time and which is the event: stset time, failure(event)'))
    return run('survival', { time: [clock.time], event: [clock.event], ...more }, { ties: has('efron') ? 'efron' : (has('breslow'), 'breslow') })
  }

  switch (word.name) {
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
    case 'regress': case 'logit': case 'logistic': case 'ologit': case 'mlogit': case 'poisson': {
      const [first, ...x] = pieces(body)
      if (!first || !x.length) throw usage()
      const y = one(first)
      const c = d.columns.find((v) => v.name === y)!
      const n = count(y)
      const predictors = terms(x.join(' '), 'c').map((v) => v.name)
      if (predictors.includes(y)) throw new Refusal(198, t(`${y} está dos dois lados do comando.`, `${y} is on both sides of the command.`))
      const two = word.name === 'logit' || word.name === 'logistic'
      if (word.name === 'regress') {
        if (c.kind === 'text') throw new Refusal(109, t(`${y} é texto, e a regressão linear pede um número. Use ${n === 2 ? 'logit' : 'mlogit'}.`, `${y} is text, and linear regression needs a number. Use ${n === 2 ? 'logit' : 'mlogit'}.`))
        if (n === 2) throw new Refusal(198, t(`${y} só tem dois valores. Para sim ou não, o Mandu usa a regressão logística: logit ${typed(y)} ${x.join(' ')}`, `${y} only has two values. For yes or no, Mandu uses logistic regression: logit ${typed(y)} ${x.join(' ')}`))
        if (has('vce', 'robust', 'r')) notes.push(t('O Mandu usa erros-padrão robustos (HC3) quando os seus dados pedem, e avisa no relatório. O Stata usa HC1.', 'Mandu uses robust standard errors (HC3) when your data call for them, and says so in the report. Stata uses HC1.'))
        has('beta')
      }
      if (two && n !== 2) throw new Refusal(2000, t(`${y} tem ${n} respostas diferentes, e a logística pede duas. Use ologit se elas têm ordem, ou mlogit.`, `${y} has ${n} different answers, and logistic regression needs two. Use ologit if they are ordered, or mlogit.`))
      if (!two && word.name !== 'regress' && word.name !== 'poisson' && n === 2) throw new Refusal(198, t(`${y} só tem duas respostas. Use logit.`, `${y} only has two answers. Use logit.`))
      has('or', 'rrr', 'irr')
      return run('regression', { outcome: [y], predictors }, { type: word.name === 'ologit' ? 'ordinal' : word.name === 'mlogit' ? 'multinomial' : word.name === 'poisson' ? 'count' : 'auto' })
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
    case 'mcc': { const c = some(body, 2); if (c.length !== 2) throw usage(); return run('change', { before: [c[0]], after: [c[1]] }) }
    case 'canon': { const m = /^\((.+?)\)\s*\((.+?)\)$/.exec(body); if (!m) throw usage(); return run('canonical', { first: some(m[1], 2), second: some(m[2], 2) }) }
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
      const blocks = body.match(/\([^()]*\)/g) ?? []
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
      if (o.blanks === 'multiple') return null
      const n = levels(r('outcome')[0])
      const text = d?.columns.some((c) => c.name === r('outcome')[0] && c.kind === 'text')
      const verb = o.type === 'count' ? 'poisson' : n === 2 ? 'logit' : o.type === 'ordinal' ? 'ologit' : o.type === 'multinomial' || text ? 'mlogit' : 'regress'
      return say(`${verb} ${all('outcome')} ${model('controls', 'predictors')}`)
    }
    case 'multilevel': return o.split === 'yes' ? null : say(`mixed ${all('outcome')} ${model('predictors')}`.trim()).concat(` || ${all('group')}:${r('slopes').length ? ` ${all('slopes')}` : ''}, reml`)
    case 'survival': return levels(r('event')[0]) !== 2 || o.target === 'first' || where ? null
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
