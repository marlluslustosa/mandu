import { analysisIds, sectionOf, type AnalysisId } from '../analyses/compute.ts'
import type { Cover, Study } from '../audit/log.ts'
import { estimationName, intervalName, quote } from '../audit/phrases.ts'
import { detectable } from '../core/power.ts'
import { diagramLabels } from '../editor/labels.ts'
import type { Lang } from '../i18n.ts'
import { buildReport, significant } from '../report/build.ts'
import { figureSvg, sectionFigures } from '../report/figure.tsx'
import { reportFacts } from '../report/facts.ts'
import { inSentence, references, sortRefs, withoutLoneLetters, type RefKey } from '../report/references.ts'
import { cellText } from '../report/render.ts'
import type { Cell, Section, Status, Table } from '../report/types.ts'
import type { Results } from '../state/analysis.ts'
import type { Project } from '../state/project.ts'
import type { DataAnalysisId, DataRun } from '../stats/compute.ts'
import { describeColumns } from '../stats/describe.ts'
import { describeSection } from '../stats/describe.report.ts'
import { dataReport } from '../stats/index.ts'
import { flat, listing, marked, plain, type Block, type Doc, type Rich } from './blocks.ts'
import { acronyms, writer } from './build.ts'
import { cited, concepts, conceptsOf, type ConceptId } from './concepts.ts'
import { guide } from './guide.ts'
import { TOOL, toolName } from './tool.ts'
import { rewrites } from './rewrites.ts'

export interface AnalysisInput {
  project: Project
  results: Results
  cover: Cover
  lang: Lang
  now: Date
}
type Grade = 'ok' | 'warn' | 'bad' | 'none' | 'info'
interface Check { step: string; what: string; found: string; grade: Grade }

// Marcas que nenhum nome de coluna usa: viram chamadas e números de tabela no fim.
const [OPEN, SHUT] = ['\u0001', '\u0002']
/** Frases sobre a tela: não cabem em um relatório. */
const SCREEN = /Mais opções|More options|[Aa]nálise fatorial\.|Factor analysis\.|[Rr]efaça|calcule de novo|[Cc]alcule|redo it|run it again|calculate again|[Dd]iga isso|[Ss]ay so|[Ss]ay this|[Mm]ention this|Preparar os dados|Prepare the data|Só as mais seguras|Only the safest|(use|em) Comparar grupos|(use|in) Compare groups|desenhe o modelo: o PLS|draw the model: PLS|use essa ordem nas colunas|use that order in the columns/
const ORDERS: Record<Lang, RegExp> = {
  pt: /^(Se .*, (mude|use|inverta|trabalhe|reveja|relate|confira|escolha|informe|procure|desenhe|retire|prefira)\b|Não (use|tire|compare|diga|trate|retire|leia|mude|escreva|planeje|interprete)\b|Analise|Antes de |Aumente|Compare|Confira|Decida|Descarte|Descreva|Diga|Diminua|Dê|Escolha|Escreva|Explique|Garanta|Junte|Leia|Mantenha|Olhe|Para confirmar|Para isso, use|Prefira|Procure|Relate|Releia|Retire|Reveja|Tente|Teste|Tire|Trate|Use|Veja)/,
  en: /^(If .*, (change|use|reverse|work|review|report|check|choose|give|look|draw|remove|prefer)\b|Analyse|Before |Increase|Compare|Check|Decide|Discard|Describe|Do not|Say|State|Reduce|Give|Choose|Write|Explain|Make sure|Merge|Read|Keep|Look|To confirm|For that, use|Prefer|Report|Reread|Remove|Drop|Review|Try|Test|Treat|Use|See|Name|Secure)\b/,
}
/** Já dito nos limites de cada análise. */
const TOLD = /^(Andar junto não quer|Ligação não é causa|Confiabilidade alta não|Sem um grupo de comparação, a mudança|Moving together does not|A link is not|High reliability does not|Without a comparison group, the change)/
/** Uma recomendação solta perde a quem se refere: "Reveja o texto delas". */
const LOOSE: Record<Lang, RegExp> = {
  pt: /\b(d?el[ea]s?|n[ea]l[ea]s?|isso|disso|ess[ea]s|-[oa]s?|ambos)\b|-(o|a)\b/,
  en: /\b(them|their|it|those|this|these|both)\b/,
}
/** Separa, frase a frase, o que foi achado do que convém fazer. */
export function sortAdvice(advice: string[], lang: Lang): { found: string[]; next: string[] } {
  const all = advice.filter((a) => !TOLD.test(a)).map(impersonal).flatMap((a) => a.split(/(?<=[.!?])\s+(?=[\p{Lu}“])/u)).filter((s) => s && !SCREEN.test(s))
  return { found: all.filter((s) => !ORDERS[lang].test(s)), next: [...new Set(all.filter((s) => ORDERS[lang].test(s) && !LOOSE[lang].test(s)))] }
}
/** A tela fala com quem analisa; o relatório, com quem lê. */
const ADDRESS: [RegExp, string][] = [
  ...rewrites,
  [/, mas diga isso no trabalho/g, ', e o trabalho deve relatar esse ponto'], [/, but (say so|mention it|say this) in the paper/g, ', and the paper should report this point'],
  [/Não tire conclusões delas\./g, 'Elas não sustentam conclusões.'], [/Do not draw conclusions from them\./g, 'They do not support conclusions.'],
  [/, a seu pedido/g, ', por escolha de quem analisa'], [/ que você esperava/g, ' esperada'], [/; você diz\./g, '.'], [/algo que você não mediu/g, 'algo que não foi medido'], [/uma interpretação sua/g, 'uma interpretação'],
  [/, at your request/g, ', by the choice of the analyst'], [/the order you expected/g, 'the expected order'], [/; you do\./g, '.'], [/something you did not measure/g, 'something that was not measured'], [/ is your interpretation/g, ' is an interpretation'],
  [/what you would get/g, 'what one would get'], [/, if you can, /g, ', if possible, '], [/ you need support/g, ' one needs support'], [/^You can compare/g, 'It is possible to compare'], [/^Pode comparar/g, 'É possível comparar'],
]
const impersonal = (v: string) => ADDRESS.reduce((x, [a, b]) => x.replace(a, b), v)
/** O começo de cada parte da tela é um verbo solto; no relatório, ganha sujeito. */
const VERBS: Record<Lang, RegExp> = {
  pt: /^(Calcula|Compara|Explica|Junta|Lê|Mede|Mostra|Procura|Refaz|Resume|Separa|Testa|Traça|Verifica|Vê)\b/u,
  en: /^(Calculates|Checks|Compares|Draws|Explains|Finds|Gathers|Groups|Looks|Measures|Reads|Redoes|Searches|Sees|Separates|Shows|Splits|Summarizes|Tests)\b/,
}
const subject = (s: string, lang: Lang): string => {
  const [self, of] = lang === 'pt' ? ['Esta análise', 'mostra '] : ['This analysis', 'shows ']
  const low = s.charAt(0).toLowerCase() + s.slice(1)
  return /^(O que (explica|muda)|Por que caminho|Para quem|What (explains|changes)|Through which|For whom)/.test(s) ? `${self} ${of}${low}` : /^(Vê|Lê) /.test(s) || VERBS[lang].test(s) ? `${self} ${low}` : s
}
/** Listas longas ficam na tabela. */
const MOST = 6
const worst = (v: (Status | undefined)[]): Grade => (v.includes('bad') ? 'bad' : v.includes('warn') ? 'warn' : v.length ? 'ok' : 'none')

/**
 * O relatório de um estatístico, por regras. Não usa inteligência artificial:
 * cada frase pronta é escolhida pelos números das mesmas tabelas da tela, por
 * isso o texto e a tabela não se contradizem. Os nomes entram como a pessoa os
 * deu; o que eles significam fica para a teoria.
 */
export function buildAnalysis({ project, results, cover, lang, now }: AnalysisInput): Doc {
  const w = writer({ project, lang, now })
  const { t, n, f, and } = w
  const { dataset, settings } = project
  const model = project.models.find((m) => m.id === project.activeModel)!
  const { estimate: e, input, bootstrap: b, prediction } = results
  const study: Study = cover.study ?? {}
  /** Pesos que não vêm do algoritmo PLS. */
  const foreign = ['gsca', 'pca', 'sum'].includes(settings.estimation)
  const body: Block[] = []
  const labels = new Map<string, string>()
  const checks: Check[] = []
  const pending: { block: { text: Rich }; raw: string }[] = []
  /** Parágrafo do parecer, que se repete no resumo. */
  let opinion: { text: Rich } | null = null

  const ref = (key: RefKey, page?: string) => `${OPEN}ref|${key}|${page ?? ''}${SHUT}`
  const see = (...keys: string[]) => `${OPEN}see|${keys.join('|')}${SHUT}`
  const say = (...parts: (string | false | null | undefined)[]) => {
    const raw = parts.filter(Boolean).join(' ')
    if (!raw) return
    const block = { kind: 'p' as const, text: [] as Rich }
    pending.push({ block, raw })
    body.push(block)
  }
  const told = new Set<ConceptId>()
  /** Explica cada conceito uma só vez no documento inteiro. */
  const explain = (...ids: ConceptId[]): string =>
    ids.filter((id) => !told.has(id) && told.add(id)).map((id) => cited(t(...concepts[id]), (k, p) => `${OPEN}inline|${k}|${p ?? ''}${SHUT}`, ref)).join(' ')
  let [chapter, part] = [0, 0]
  const h1 = (id: string, text: string) => { part = 0; body.push({ kind: 'heading', level: 1, number: String(++chapter), text, id: chapter === 1 ? 'introducao' : id }) }
  const h2 = (id: string, text: string) => body.push({ kind: 'heading', level: 2, number: `${chapter}.${++part}`, text, id })
  const names = (v: string[], most = MOST) => (v.length > most ? t(`${v.slice(0, most).join(', ')} e mais ${v.length - most}`, `${v.slice(0, most).join(', ')} and ${v.length - most} more`) : listing(v, and))
  const s = (k: number, one: string, many: string) => (k === 1 ? one : many)
  /** Um valor que o arredondamento faria parecer igual ao corte ganha mais casas. */
  const near = (v: number | null, cut: number, d = 3): string => {
    if (v === null) return f(v)
    let k = d
    while (k < 6 && v !== cut && f(v, k) === f(cut, k)) k++
    return f(v, k)
  }
  /** "0,81 a 0,92", ou só o valor quando não há intervalo. */
  const span = (v: (number | null)[], d = 3): string => {
    const k = v.filter((x): x is number => x !== null).sort((x, y) => x - y)
    return !k.length ? '–' : f(k[0], d) === f(k.at(-1)!, d) ? f(k[0], d) : t(`${f(k[0], d)} a ${f(k.at(-1)!, d)}`, `${f(k[0], d)} to ${f(k.at(-1)!, d)}`)
  }
  const ranged = (v: (number | null)[]): string => {
    const text = span(v)
    return / (a|to) /.test(text) ? t(`de ${text}`, `ranged from ${text}`) : t(text, `was ${text}`)
  }
  const values = (v: (number | null)[]) => (ranged(v) === t(span(v), `was ${span(v)}`) ? t('O valor foi ', 'The value ') : t('Os valores foram ', 'The values ')) + ranged(v)
  const pv = (v: number | null) => (v === null ? '–' : v < 0.001 ? t('p < 0,001', 'p < .001') : t(`p = ${f(v)}`, `p = ${f(v).replace(/^0/, '')}`))
  const number = (c: Cell | undefined) => (typeof c?.v === 'number' ? c.v : null)

  // ---------------------------------------------------------- partes do relatório
  const own = e && input && dataset ? buildReport({ model, facts: reportFacts(model, dataset, input), settings, results, lang }) : { sections: [], missing: [] }
  const free = dataReport(project.dataRuns ?? [], dataset, t)
  const sec = (id: string) => own.sections.find((x) => x.id === id)
  const show = (key: string, tb: Table, title: string) => {
    const g = w.reportTable({ ...tb, title: tb.title && impersonal(tb.title), columns: tb.columns.map(impersonal) }, title)
    labels.set(key, g[0].label)
    body.push(...g)
  }
  const table = (id: string, i = 0) => { const x = sec(id); if (x?.tables[i]) show(`${id}#${i}`, x.tables[i], x.title) }
  const draw = (key: string, title: string, fig: { svg: string; width: number; height: number }) => {
    const g = w.figure(title, fig)
    if (g.kind === 'figure') labels.set(key, g.label)
    body.push(g)
  }
  const figures = (x: Section, key: string) => sectionFigures(x, lang).forEach((g, i) => draw(`${key}!${i}`, g.title, g))

  // ------------------------------------------------------------------ 1 Os dados
  h1('dados', t('Dados e método', 'Data and method'))
  say(
    study.goal ? t(`Objetivo da análise, conforme informado: ${study.goal.trim().replace(/\.$/, '')}.`, `Aim of the analysis, as provided: ${study.goal.trim().replace(/\.$/, '')}.`) : '',
    t(
      'Este relatório descreve a análise dos dados e o que cada resultado permite afirmar. As variáveis aparecem com o nome que têm no arquivo. O sentido de cada uma, e o motivo de esperar uma relação entre elas, vêm da teoria do estudo, e não dos números.',
      'This report describes the analysis of the data and what each result allows one to claim. The variables appear with the name they have in the file. The meaning of each one, and the reason to expect a relationship between them, come from the theory of the study, not from the numbers.'),
  )
  if (dataset) {
    h2('amostra', t('Dados e amostra', 'Data and sample'))
    say(
      study.who ? t(`Participantes, conforme informado: ${study.who.trim().replace(/\.$/, '')}.`, `Participants, as provided: ${study.who.trim().replace(/\.$/, '')}.`) : '',
      study.how ? t(`Coleta, conforme informada: ${study.how.trim().replace(/\.$/, '')}.`, `Collection, as provided: ${study.how.trim().replace(/\.$/, '')}.`) : '',
      dataset.matrix
        ? t(`A base ${quote(dataset.name)} foi reconstruída a partir de uma matriz de correlações. Os casos são fictícios, com as mesmas correlações da matriz.`, `The data ${quote(dataset.name)} were rebuilt from a correlation matrix. The cases are fictitious, with the same correlations as the matrix.`)
        : t(`A base ${quote(dataset.name)} tem ${n(dataset.rows)} casos e ${n(dataset.columns.length)} variáveis.`, `The data ${quote(dataset.name)} have ${n(dataset.rows)} cases and ${n(dataset.columns.length)} variables.`),
      dataset.excluded?.cases.length ? t(`${s(dataset.excluded.cases.length, 'Um caso foi retirado', `${n(dataset.excluded.cases.length)} casos foram retirados`)} antes do cálculo.`, `${s(dataset.excluded.cases.length, 'One case was removed', `${n(dataset.excluded.cases.length)} cases were removed`)} before the calculation.`) : '',
    )
  }

  if (!e && free.sections.length) say(t(`As análises foram feitas no ${toolName(t)}, versão ${TOOL.version} (${TOOL.call}, ${TOOL.year}). A menos que se diga o contrário, o nível de significância é de 5%: um valor-p abaixo de 0,05 indica um resultado que o acaso dificilmente produziria sozinho.`, `The analyses were done in ${toolName(t)}, version ${TOOL.version} (${TOOL.call}, ${TOOL.year}). Unless otherwise stated, the significance level is 5%: a p-value below .05 indicates a result that chance alone would hardly produce.`))
  if (e && input && dataset) modelParts()
  else if (model.constructs.length)
    say(t('Há um modelo desenhado neste projeto, mas ele ainda não foi calculado. Este relatório cobre só as análises feitas com os dados.', 'There is a model drawn in this project, but it has not been calculated yet. This report covers only the analyses done with the data.'))

  function modelParts() {
    if (!e || !input || !dataset) return
    const { spec } = input
    const L = (id: string) => input.label[id] ?? id
    const at = (id: string) => e.ids.indexOf(id)
    const measured = spec.constructs
    const dims = spec.dimensions ?? []
    const isDim = new Set(dims.map((d) => d.id))
    const terms = new Map(spec.interactions.map((i) => [i.id, i]))
    const endogenous = e.ids.filter((id) => spec.paths.some(([, to]) => to === id))
    const plain_ = spec.paths.filter(([a]) => !terms.has(a))
    const formative = [...measured, ...dims].filter((c) => c.mode === 'B' && c.items.length > 1)
    const single = [...measured, ...dims].filter((c) => c.items.length === 1)
    const higher = measured.filter((c) => isDim.has(c.items[0]))
    const facts = reportFacts(model, dataset, input)

    // ---- amostra
    const cellsUsed = facts.rows * spec.indicators.length
    const lost = cellsUsed ? facts.lost / cellsUsed : 0
    const least = detectable(e.n)
    say(
      t(`O modelo usou ${n(e.n)} casos e ${n(spec.indicators.length)} indicadores.`, `The model used ${n(e.n)} cases and ${n(spec.indicators.length)} indicators.`),
      !facts.lost
        ? t('Não havia respostas em branco nesses indicadores.', 'There were no blank answers in these indicators.')
        : t(`Faltavam ${n(facts.lost)} respostas nesses indicadores (${f(100 * lost, 1)}% do total), e o tratamento foi ${settings.missing === 'mean' ? 'a substituição pela média da variável' : 'a exclusão dos casos incompletos'}.`, `${n(facts.lost)} answers were missing in these indicators (${f(100 * lost, 1)}% of the total), and they were handled by ${settings.missing === 'mean' ? 'replacement with the mean of the variable' : 'excluding the incomplete cases'}.`)
          + (lost > 0.05 ? t(` A proporção passa de 5%, faixa em que o tratamento escolhido pode pesar no resultado ${ref('hair2021', '18')}.`, ` The proportion exceeds 5%, a range in which the chosen treatment may affect the result ${ref('hair2021', '18')}.`) : ''),
    )
    say(explain('power'))
    say(
      t(`Com ${n(e.n)} casos, um caminho de ${f(least, 2)} ou mais tem 80% de chance de aparecer como significativo a 5%, em teste unicaudal (${see('sample#0')}).`,
        `With ${n(e.n)} cases, a path of ${f(least, 2)} or more has an 80% chance of showing up as significant at 5%, in a one-tailed test (${see('sample#0')}).`),
      t('Um efeito menor que esse pode existir e passar despercebido.', 'An effect smaller than this may exist and go unnoticed.'),
    )
    table('sample')

    // ---- descritivas
    const items = [...measured, ...dims].flatMap((c) => c.items).filter((x) => !isDim.has(x))
    const described = (() => {
      try {
        return describeSection(describeColumns.finish(undefined as never, items.map((x) => input.data[spec.indicators.indexOf(x)]), { roles: {}, variables: items.map((x) => ({ name: L(x), role: 'columns' })) }), t)
      } catch {
        return null
      }
    })()
    if (described?.tables[0]) {
      const [main, form] = described.tables
      const by = (tb: Table, i: number) => tb.rows.map((r) => ({ name: r.head, v: number(r.cells[i]), status: r.cells[i].status })).filter((x) => x.v !== null).sort((a, z) => a.v! - z.v!)
      const [means, sds] = [by(main, 1), by(main, 2)]
      const bent = form.rows.filter((r) => r.cells.some((c) => c.status === 'warn')).map((r) => r.head)
      h2('descritivas', t('Descrição dos indicadores', 'Description of the indicators'))
      say(explain('shape'))
      say(
        t(`As médias dos indicadores foram de ${f(means[0].v, 2)} (${means[0].name}) a ${f(means.at(-1)!.v, 2)} (${means.at(-1)!.name}), e os desvios-padrão, de ${f(sds[0].v, 2)} (${sds[0].name}) a ${f(sds.at(-1)!.v, 2)} (${sds.at(-1)!.name}) (${see('describe#0')}).`,
          `The means of the indicators ranged from ${f(means[0].v, 2)} (${means[0].name}) to ${f(means.at(-1)!.v, 2)} (${means.at(-1)!.name}), and the standard deviations from ${f(sds[0].v, 2)} (${sds[0].name}) to ${f(sds.at(-1)!.v, 2)} (${sds.at(-1)!.name}) (${see('describe#0')}).`),
        described.stacks?.length ? '' : t('Médias de variáveis com escalas diferentes não se comparam entre si.', 'Means of variables with different scales cannot be compared with each other.'),
        bent.length
          ? t(`A distribuição é muito assimétrica ou concentrada, com assimetria ou curtose além de ±2, em ${names(bent)} ${ref('hair2022')}. O método não exige dados normais, mas distribuições assim podem alargar os intervalos de confiança.`, `The distribution is very skewed or peaked, with skewness or kurtosis beyond ±2, in ${names(bent)} ${ref('hair2022')}. The method does not require normal data, but distributions like these may widen the confidence intervals.`)
          : t(`A assimetria e a curtose ficaram entre −2 e +2 em todos os indicadores, faixa considerada aceitável ${ref('hair2022')}.`, `Skewness and kurtosis stayed between −2 and +2 in all indicators, a range considered acceptable ${ref('hair2022')}.`),
      )
      show('describe#0', main, t('Descritivas dos indicadores', 'Descriptives of the indicators'))
      sectionFigures({ ...described, shapes: [] }, lang).forEach((g, i) => draw(`describe!${i}`, g.title, g))
    }

    // ---- método
    h2('metodo', t('Método de análise', 'Method of analysis'))
    say(explain('sem'))
    say(
      foreign
        ? t(`As relações entre as variáveis foram estimadas por um modelo de equações estruturais baseado em componentes, no ${toolName(t)}, versão ${TOOL.version} (${TOOL.call}, ${TOOL.year}). Os pesos dos indicadores vieram de outro método, e não do algoritmo PLS: ${estimationName(settings.estimation, t)}.`, `The relationships between the variables were estimated by a component-based structural equation model, in ${toolName(t)}, version ${TOOL.version} (${TOOL.call}, ${TOOL.year}). The weights of the indicators came from another method, not from the PLS algorithm: ${estimationName(settings.estimation, t)}.`)
        : t(`As relações entre as variáveis foram estimadas por modelagem de equações estruturais por mínimos quadrados parciais (PLS-SEM), no ${toolName(t)}, versão ${TOOL.version} (${TOOL.call}, ${TOOL.year}).`, `The relationships between the variables were estimated by partial least squares structural equation modeling (PLS-SEM), in ${toolName(t)}, version ${TOOL.version} (${TOOL.call}, ${TOOL.year}).`),
      settings.estimation !== 'pls' && !foreign ? t(`O estimador foi ${estimationName(settings.estimation, t)}.`, `The estimator was ${estimationName(settings.estimation, t)}.`) : '',
    )
    if (!foreign) say(explain('pls'))
    const pure = endogenous.filter((id) => !spec.paths.some(([a]) => a === id))
    say(
      t(`O modelo tem ${measured.length} constructos e ${plain_.length} ${s(plain_.length, 'caminho', 'caminhos')}${terms.size ? `, além de ${terms.size} ${s(terms.size, 'termo de moderação', 'termos de moderação')}` : ''} (${see('modelo', 'model!0')}).`, `The model has ${measured.length} constructs and ${plain_.length} ${s(plain_.length, 'path', 'paths')}${terms.size ? `, plus ${terms.size} ${s(terms.size, 'moderation term', 'moderation terms')}` : ''} (${see('modelo', 'model!0')}).`),
      pure.length ? t(`${s(pure.length, 'O resultado final é', 'Os resultados finais são')} ${names(pure.map(L))}.`, `${s(pure.length, 'The final outcome is', 'The final outcomes are')} ${names(pure.map(L))}.`) : '',
      higher.length ? t(`${names(higher.map((c) => L(c.id)))} ${s(higher.length, 'é medido', 'são medidos')} por outros constructos, as dimensões, e a estimação ocorreu em dois estágios ${ref('sarstedt2019')}.`, `${names(higher.map((c) => L(c.id)))} ${s(higher.length, 'is', 'are')} measured by other constructs, the dimensions, and the estimation took place in two stages ${ref('sarstedt2019')}.`) : '',
      t('O sentido de cada seta é uma hipótese de quem desenhou o modelo. A análise mede a força da relação, mas não prova qual constructo vem primeiro: esse ponto se sustenta na teoria e no desenho da pesquisa.', 'The direction of each arrow is a hypothesis of whoever drew the model. The analysis measures the strength of the relationship but does not prove which construct comes first: this point rests on theory and on the research design.'),
    )
    show('modelo', {
      corner: t('Constructo', 'Construct'), columns: [t('Papel no modelo', 'Role in the model'), t('Mensuração', 'Measurement'), t('Medido por', 'Measured by')],
      rows: [...measured, ...dims].map((c) => {
        const [out, into] = [spec.paths.some(([a]) => a === c.id), endogenous.includes(c.id)]
        const role = isDim.has(c.id) ? t('dimensão', 'dimension') : out && into ? t('explica e é explicado', 'explains and is explained') : into ? t('é explicado', 'is explained') : spec.interactions.some((i) => i.moderator === c.id) ? t('modera', 'moderates') : t('explica', 'explains')
        return { head: L(c.id), cells: [{ v: role }, { v: c.items.length === 1 ? t('item único', 'single item') : c.mode === 'A' ? t('reflexiva', 'reflective') : t('formativa', 'formative') }, { v: c.items.map(L).join(', ') }] }
      }),
    }, t('Constructos do modelo', 'Constructs of the model'))
    draw('model!0', t('Modelo estimado', 'Estimated model'), figureSvg(model, diagramLabels(results, { edge: 'coefP', node: 'r2', item: 'loading' }, lang), input))
    const level = b ? Math.round((1 - (b.tails === 2 ? b.alpha : 2 * b.alpha)) * 100) : 95
    if (b) say(explain('bootstrap'))
    say(b
      ? t(`Nesta análise, a significância foi avaliada por bootstrapping, com ${n(b.samples)} subamostras. O teste foi ${b.tails === 2 ? 'bicaudal' : 'unicaudal'}, a ${f(b.alpha * 100, 0)}%, com ${intervalName(b.interval, t)}.`, `In this analysis, significance was assessed by bootstrapping, with ${n(b.samples)} subsamples. The test was ${b.tails === 2 ? 'two' : 'one'}-tailed, at ${f(b.alpha * 100, 0)}%, with the ${intervalName(b.interval, t)}.`)
        + (b.samples < 5000 ? t(` O número de subamostras serve para uma leitura intermediária; no resultado final, recomendam-se 10.000 ${ref('hair2021', '65')}.`, ` The number of subsamples suits an intermediate reading; for the final result, 10,000 are recommended ${ref('hair2021', '65')}.`) : '')
      : t('A significância dos caminhos não foi avaliada, porque o bootstrapping não foi executado ou deixou de valer depois de uma mudança. Sem ele, os coeficientes descrevem a amostra, mas não permitem decidir sobre as hipóteses.', 'The significance of the paths was not assessed, because bootstrapping was not run or stopped being valid after a change. Without it, the coefficients describe the sample but do not allow a decision on the hypotheses.'))
    // ---- roteiro: só as etapas que este modelo tem
    const reflective = [...measured, ...dims].some((c) => c.mode === 'A' && c.items.length > 1)
    const chained = spec.paths.some(([, m]) => spec.paths.some(([a]) => a === m))
    h2('etapas', t('Etapas da avaliação', 'Stages of the assessment'))
    say(
      t(`Validar um modelo de equações estruturais exige vários passos, em uma ordem que não é arbitrária: cada etapa só faz sentido se a anterior se sustenta. Este relatório segue a sequência descrita por ${OPEN}inline|hair2021|${SHUT}. Primeiro se avalia a mensuração, isto é, se as perguntas medem bem os conceitos. Depois se avalia o modelo estrutural, isto é, se as relações propostas aparecem nos dados.`, `Validating a structural equation model requires several steps, in an order that is not arbitrary: each stage only makes sense if the previous one holds. This report follows the sequence described by ${OPEN}inline|hair2021|${SHUT}. First, the measurement is assessed, that is, whether the questions measure the concepts well. Then the structural model is assessed, that is, whether the proposed relationships appear in the data.`),
      t(`O ${see('etapas')} resume o que cada passo pergunta e que medida responde. Cada um é explicado na sua seção, antes do resultado.`, `${see('etapas')} summarizes what each step asks and which measure answers it. Each one is explained in its section, before the result.`),
    )
    const [first_, second_, other_] = [t('Mensuração', 'Measurement'), t('Estrutural', 'Structural'), t('Complementar', 'Complementary')]
    const steps: [string, string, string, string][] = [
      ...(reflective ? [
        [first_, t('Confiabilidade do indicador', 'Indicator reliability'), t('Cada pergunta reflete o seu constructo?', 'Does each question reflect its construct?'), t('Carga', 'Loading')],
        [first_, t('Consistência interna', 'Internal consistency'), t('As perguntas de um constructo concordam entre si?', 'Do the questions of a construct agree with each other?'), t('Alfa, ρA e ρC', 'Alpha, ρA and ρC')],
        [first_, t('Validade convergente', 'Convergent validity'), t('Elas convergem para o mesmo conceito?', 'Do they converge on the same concept?'), 'AVE'],
        [first_, t('Validade discriminante', 'Discriminant validity'), t('Cada constructo é distinto dos outros?', 'Is each construct distinct from the others?'), 'HTMT'],
      ] as [string, string, string, string][] : []),
      ...(formative.length ? [
        [first_, t('Validade convergente (formativa)', 'Convergent validity (formative)'), t('As partes cobrem o conceito inteiro?', 'Do the parts cover the whole concept?'), t('Redundância', 'Redundancy')],
        [first_, t('Colinearidade dos indicadores', 'Collinearity of the indicators'), t('Os indicadores se repetem?', 'Do the indicators repeat each other?'), 'VIF'],
        [first_, t('Contribuição dos indicadores', 'Contribution of the indicators'), t('Cada parte faz diferença?', 'Does each part make a difference?'), t('Pesos e cargas', 'Weights and loadings')],
      ] as [string, string, string, string][] : []),
      [second_, t('Colinearidade', 'Collinearity'), t('Os preditores repetem informação?', 'Do the predictors repeat information?'), 'VIF'],
      [second_, t('Relações', 'Relationships'), t('Cada relação existe, e com que força?', 'Does each relationship exist, and how strongly?'), t('β e bootstrapping', 'β and bootstrapping')],
      [second_, t('Poder explicativo', 'Explanatory power'), t('Quanto o modelo explica?', 'How much does the model explain?'), 'R² e f²'.replace(' e ', t(' e ', ' and '))],
      [second_, t('Poder preditivo', 'Predictive power'), t('O modelo acerta em casos novos?', 'Is the model right about new cases?'), 'PLSpredict'],
      ...(sec('mediation') || (chained && !b) ? [[second_, t('Mediação', 'Mediation'), t('Por que caminho o efeito acontece?', 'Through which path does the effect happen?'), t('Efeito indireto', 'Indirect effect')] as [string, string, string, string]] : []),
      ...(terms.size ? [[second_, t('Moderação', 'Moderation'), t('Para quem, ou quando, o efeito muda?', 'For whom, or when, does the effect change?'), t('Termo de interação', 'Interaction term')] as [string, string, string, string]] : []),
      ...(sec('fit') ? [[other_, t('Ajuste', 'Fit'), t('O modelo reproduz as correlações?', 'Does the model reproduce the correlations?'), 'SRMR'] as [string, string, string, string]] : []),
      ...(sec('bias') ? [[other_, t('Viés do método comum', 'Common method bias'), t('O modo de coletar inflou as relações?', 'Did the way of collecting inflate the relationships?'), t('VIF completo', 'Full VIF')] as [string, string, string, string]] : []),
    ]
    show('etapas', { corner: t('Modelo', 'Model'), columns: [t('Etapa', 'Stage'), t('Pergunta', 'Question'), t('Medida', 'Measure')], rows: steps.map(([a, ...c]) => ({ head: a, cells: c.map((v) => ({ v })) })) }, t('Etapas da avaliação do modelo', 'Stages of the assessment of the model'))

    // ------------------------------------------------------------ 2 Mensuração
    const measurement = t('Mensuração', 'Measurement')
    h1('mensuracao', t('Modelo de mensuração', 'Measurement model'))
    say(explain('measurement'))
    if (reflective) say(explain('reflective'))
    const loadings = [
      ...(sec('loadings')?.tables[0].rows ?? []).filter((r) => r.cells[2].status).map((r) => ({ name: r.head, owner: String(r.cells[0].v), v: number(r.cells[2]), status: r.cells[2].status })),
      ...(sec('dimensions')?.tables[0].rows ?? []).filter((r) => r.cells[2].status).map((r) => ({ name: r.head, owner: String(r.cells[0].v), v: number(r.cells[2]), status: r.cells[2].status })),
    ]
    if (loadings.length) {
      h2('cargas', t('Confiabilidade dos indicadores', 'Indicator reliability'))
      say(explain('loading'))
      const [weak, poor] = [loadings.filter((x) => x.status === 'warn'), loadings.filter((x) => x.status === 'bad')]
      const each = (v: typeof loadings) => names(v.map((x) => `${x.name} (${near(x.v, 0.708)})`))
      say(
        t(`As cargas foram ${ranged(loadings.map((x) => x.v))} (${see('loadings#0', ...(dims.length ? ['dimensions#0'] : []))}).`, `The loadings ${ranged(loadings.map((x) => x.v))} (${see('loadings#0', ...(dims.length ? ['dimensions#0'] : []))}).`),
        !weak.length && !poor.length ? t('Todos os indicadores atenderam ao critério.', 'All indicators met the criterion.') : t(`Atenderam ao critério ${loadings.length - weak.length - poor.length} dos ${loadings.length} indicadores.`, `The criterion was met by ${loadings.length - weak.length - poor.length} of the ${loadings.length} indicators.`),
      )
      say(
        weak.length ? t(`Ficaram entre 0,40 e 0,708: ${each(weak)}. Nessa faixa, a retirada só se justifica quando melhora a confiabilidade ou a variância extraída do constructo e não empobrece o conteúdo medido, o que se decide também pela teoria.`, `Between 0.40 and 0.708 were: ${each(weak)}. In this range, removal is justified only when it improves the reliability or the variance extracted of the construct and does not impoverish the content measured, which is also decided on theory.`) : '',
        poor.length ? t(`Ficaram abaixo de 0,40: ${each(poor)}. Indicadores assim quase não acompanham o constructo, e a recomendação é retirá-los e refazer a análise.`, `Below 0.40 were: ${each(poor)}. Indicators like these hardly follow the construct, and the recommendation is to remove them and redo the analysis.`) : '',
      )
      table('loadings')
      if (dims.length) table('dimensions', 0)
      checks.push({ step: measurement, what: t('Cargas dos indicadores', 'Indicator loadings'), found: t(`${loadings.length - weak.length - poor.length} de ${loadings.length} com 0,708 ou mais`, `${loadings.length - weak.length - poor.length} of ${loadings.length} at 0.708 or more`), grade: worst(loadings.map((x) => x.status)) })
    }

    const relTables = [sec('reliability')?.tables[0], sec('dimensions')?.tables.find((x) => x.columns.includes('ρC'))]
    const rel = relTables.flatMap((tb) => (tb?.rows ?? []).filter((r) => typeof r.cells[2].v === 'number').map((r) => ({ name: r.head, alpha: r.cells[0], rhoA: r.cells[1], rhoC: r.cells[2], ave: r.cells[3] })))
    if (rel.length) {
      h2('confiabilidade', t('Consistência interna', 'Internal consistency'))
      say(explain('consistency', 'alpha'))
      say(explain('composite'))
      const [low, high] = [rel.filter((x) => (number(x.rhoC) ?? 1) < 0.7), rel.filter((x) => (number(x.rhoC) ?? 0) > 0.95)]
      const alpha = rel.filter((x) => (number(x.alpha) ?? 1) < 0.7 && !low.includes(x))
      const thin = rel.filter((x) => x.ave.status === 'bad')
      const dimAt = sec('dimensions')?.tables.findIndex((x) => x.columns.includes('ρC')) ?? -1
      say(
        t(`O alfa de Cronbach foi ${ranged(rel.map((x) => number(x.alpha)))} e a confiabilidade composta (ρC), ${ranged(rel.map((x) => number(x.rhoC)))} (${see('reliability#0', ...(dimAt >= 0 ? [`dimensions#${dimAt}`] : []))}).`, `Cronbach’s alpha ${ranged(rel.map((x) => number(x.alpha)))} and composite reliability (ρC) ${ranged(rel.map((x) => number(x.rhoC)))} (${see('reliability#0', ...(dimAt >= 0 ? [`dimensions#${dimAt}`] : []))}).`),
        low.length ? t(`A confiabilidade composta ficou abaixo do mínimo em ${names(low.map((x) => `${x.name} (${near(number(x.rhoC), 0.7)})`))}, o que indica respostas pouco coerentes entre os indicadores.`, `Composite reliability was below the minimum in ${names(low.map((x) => `${x.name} (${near(number(x.rhoC), 0.7)})`))}, which indicates answers that are not very consistent across the indicators.`) : t('Todos os constructos atingiram o mínimo na confiabilidade composta.', 'All constructs reached the minimum in composite reliability.'),
        alpha.length ? t(`O alfa ficou abaixo de 0,70 em ${names(alpha.map((x) => x.name))}, mas ele é o limite inferior da confiabilidade, e o ρC desses constructos atende ao critério.`, `Alpha was below 0.70 in ${names(alpha.map((x) => x.name))}, but it is the lower bound of reliability, and the ρC of these constructs meets the criterion.`) : '',
        high.length ? t(`Acima de 0,95 ${s(high.length, 'ficou', 'ficaram')} ${names(high.map((x) => x.name))}, sinal de perguntas quase repetidas.`, `Above 0.95 ${s(high.length, 'was', 'were')} ${names(high.map((x) => x.name))}, a sign of nearly repeated questions.`) : '',
      )
      table('reliability')
      if (dimAt >= 0) table('dimensions', dimAt)
      h2('convergente', t('Validade convergente', 'Convergent validity'))
      say(explain('convergent'))
      say(
        t(`A AVE dos constructos foi ${ranged(rel.map((x) => number(x.ave)))} (${see('reliability#0', ...(dimAt >= 0 ? [`dimensions#${dimAt}`] : []))}).`, `The AVE of the constructs ${ranged(rel.map((x) => number(x.ave)))} (${see('reliability#0', ...(dimAt >= 0 ? [`dimensions#${dimAt}`] : []))}).`),
        thin.length ? t(`Não atingiram o mínimo: ${names(thin.map((x) => `${x.name} (${near(number(x.ave), 0.5)})`))}. Nesses casos, há mais erro que conteúdo comum, e a validade convergente não foi sustentada.`, `The minimum was not reached by: ${names(thin.map((x) => `${x.name} (${near(number(x.ave), 0.5)})`))}. In these cases, there is more error than common content, and convergent validity was not supported.`) : t('A validade convergente foi sustentada em todos eles.', 'Convergent validity was supported in all of them.'),
      )
      checks.push(
        { step: measurement, what: t('Confiabilidade composta', 'Composite reliability'), found: span(rel.map((x) => number(x.rhoC))), grade: worst(rel.map((x) => x.rhoC.status)) },
        { step: measurement, what: t('Validade convergente (AVE)', 'Convergent validity (AVE)'), found: span(rel.map((x) => number(x.ave))), grade: worst(rel.map((x) => x.ave.status)) })
    }

    const matrix = (id: string, title: string) => {
      const x = sec(id)
      const i = x?.tables.findIndex((y) => y.title === title) ?? -1
      if (!x || i < 0) return { i, pairs: [] }
      const tb = x.tables[i]
      return { i, pairs: tb.rows.flatMap((r) => r.cells.map((c, k) => ({ a: r.head, b: tb.columns[k], v: number(c), status: c.status }))).filter((y) => y.v !== null) }
    }
    const [disc, dimDisc] = [matrix('discriminant', 'HTMT'), matrix('dimensions', 'HTMT')]
    const pairs = [...disc.pairs, ...dimDisc.pairs].sort((a, z) => z.v! - a.v!)
    if (pairs.length) {
      h2('discriminante', t('Validade discriminante', 'Discriminant validity'))
      say(explain('discriminant'))
      const [mid, over] = [pairs.filter((x) => x.status === 'warn'), pairs.filter((x) => x.status === 'bad')]
      const each = (v: typeof pairs) => names(v.map((x) => t(`${x.b} e ${x.a} (${near(x.v, x.status === 'bad' ? 0.9 : 0.85)})`, `${x.b} and ${x.a} (${near(x.v, x.status === 'bad' ? 0.9 : 0.85)})`).replaceAll(',', '\u0003'))).replaceAll('\u0003', ',')
      const bounds = sec('boot-htmt')?.tables[0].rows ?? []
      const loose = bounds.filter((r) => r.cells[4].status === 'bad').map((r) => r.head)
      say(
        t(`O maior HTMT foi ${f(pairs[0].v)}, entre ${pairs[0].b} e ${pairs[0].a} (${see(...(disc.i >= 0 ? [`discriminant#${disc.i}`] : []), ...(dimDisc.i >= 0 ? [`dimensions#${dimDisc.i}`] : []))}).`, `The highest HTMT was ${f(pairs[0].v)}, between ${pairs[0].b} and ${pairs[0].a} (${see(...(disc.i >= 0 ? [`discriminant#${disc.i}`] : []), ...(dimDisc.i >= 0 ? [`dimensions#${dimDisc.i}`] : []))}).`),
        !mid.length && !over.length ? t('Todos os pares ficaram abaixo de 0,85, e os constructos se distinguem uns dos outros.', 'All pairs stayed below 0.85, and the constructs are distinct from one another.') : '',
        mid.length ? t(`Entre 0,85 e 0,90 ${s(mid.length, 'ficou o par', 'ficaram os pares')}: ${each(mid)}. O valor só é aceitável se a teoria tratar esses constructos como próximos.`, `Between 0.85 and 0.90 ${s(mid.length, 'was the pair', 'were the pairs')}: ${each(mid)}. The value is acceptable only if theory treats these constructs as close.`) : '',
        over.length ? t(`Chegaram a 0,90 ou mais: ${each(over)}. Para os dados, esses constructos quase não se separam, e efeitos atribuídos a um podem pertencer ao outro.`, `At 0.90 or more were: ${each(over)}. For the data, these constructs are hardly separable, and effects attributed to one may belong to the other.`) : '',
      )
      if (bounds.length) say(loose.length
        ? t(`No bootstrapping, o limite superior do HTMT passou de 0,90 em ${names(loose)}, e a distinção entre eles não está garantida.`, `In bootstrapping, the upper bound of the HTMT exceeded 0.90 in ${names(loose)}, and the distinction between them is not assured.`)
        : t('No bootstrapping, o limite superior do HTMT ficou abaixo de 0,90 em todos os pares, o que confirma a leitura.', 'In bootstrapping, the upper bound of the HTMT stayed below 0.90 in all pairs, which confirms the reading.'))
      if (disc.i >= 0) table('discriminant', disc.i)
      if (dimDisc.i >= 0) table('dimensions', dimDisc.i)
      checks.push({ step: measurement, what: t('Validade discriminante (HTMT)', 'Discriminant validity (HTMT)'), found: t(`maior valor de ${f(pairs[0].v)}`, `highest value of ${f(pairs[0].v)}`), grade: worst([...pairs.map((x) => x.status), ...(loose.length ? ['warn' as const] : [])]) })
    }

    if (formative.length) {
      h2('formativos', t('Constructos formativos', 'Formative constructs'))
      const mine = new Set(formative.map((c) => L(c.id)))
      const vifs = [...(sec('vif')?.tables[1].rows ?? []).filter((r) => mine.has(String(r.cells[0].v)) && r.cells[1].status).map((r) => ({ name: r.head, c: r.cells[1] })), ...(sec('dimensions')?.tables[0].rows ?? []).filter((r) => mine.has(String(r.cells[0].v)) && r.cells[4].status).map((r) => ({ name: r.head, c: r.cells[4] }))]
      const tooHigh = vifs.filter((x) => x.c.status === 'bad')
      const weights = (sec('boot-measurement')?.tables[0].rows ?? []).filter((r) => [...mine].some((m) => r.head.endsWith(`(${m})`)))
      const not = weights.filter((r) => number(r.cells[4]) === null || number(r.cells[4])! >= (b?.alpha ?? 0.05))
      const held = not.map((r) => ({ head: r.head, v: number(sec('loadings')?.tables[0].rows.find((x) => `${x.head} (${String(x.cells[0].v)})` === r.head)?.cells[2]), p: number(sec('boot-measurement')?.tables[1].rows.find((x) => x.head === r.head)?.cells[4]) }))
      const stays = (x: { v: number | null; p: number | null }) => (x.v ?? 0) >= 0.5 && x.p !== null && x.p < (b?.alpha ?? 0.05)
      const [firm, soft] = [held.filter(stays), held.filter((x) => x.v !== null && !stays(x))]
      const low = (firm.length ? t(` A carga é significativa, chega a 0,50 e justifica manter ${names(firm.map((x) => `${x.head} (${f(x.v)})`.replaceAll(',', '\u0003'))).replaceAll('\u0003', ',')}.`, ` The loading is significant, reaches 0.50 and justifies keeping ${names(firm.map((x) => `${x.head} (${f(x.v)})`))}.`) : '')
        + (soft.length ? t(` Têm carga menor ou não significativa ${names(soft.map((x) => `${x.head} (${f(x.v)})`.replaceAll(',', '\u0003'))).replaceAll('\u0003', ',')}: só devem ficar se a teoria os considerar parte indispensável do conceito.`, ` Loadings are lower or not significant in ${names(soft.map((x) => `${x.head} (${f(x.v)})`))}: they should stay only if theory considers them an indispensable part of the concept.`) : '')
      say(t(`Em ${names([...mine])}, os indicadores formam o constructo, em vez de refleti-lo.`, `In ${names([...mine])}, the indicators form the construct instead of reflecting it.`), explain('formative'))
      const red = sec('redundancy')
      const reach = red?.tables[0].rows.find((r) => [...mine].some((m) => r.head.startsWith(`${m} → `)))
      const wide = number(reach?.cells[0])
      say(explain('redundancy'))
      say(reach && wide !== null
        ? t(`O caminho ${reach.head} foi de ${near(wide, 0.7)}. ${wide >= 0.7 ? 'A validade convergente foi sustentada nesse constructo.' : 'O valor não chega ao mínimo, e pode faltar uma parte do conceito nesses indicadores.'}`, `The path ${reach.head} was ${near(wide, 0.7)}. ${wide >= 0.7 ? 'Convergent validity was supported in this construct.' : 'The value does not reach the minimum, and part of the concept may be missing from these indicators.'}`)
          + (mine.size > 1 ? t(' Os demais constructos formativos não passaram por essa análise.', ' The other formative constructs did not go through this analysis.') : '')
        : t('Essa etapa não foi avaliada, porque depende de uma pergunta geral sobre o mesmo conceito, prevista no questionário, e da análise de redundância. Sem ela, a cobertura do conceito se apoia só na teoria.', 'This step was not assessed, because it depends on a global question about the same concept, planned in the questionnaire, and on redundancy analysis. Without it, the coverage of the concept rests on theory alone.'))
      if (vifs.length) {
        say(explain('vif'))
        say(t(`Entre os indicadores formativos, o VIF foi ${ranged(vifs.map((x) => number(x.c)))}; `, `Among the formative indicators, the VIF ${ranged(vifs.map((x) => number(x.c)))}; `) + (tooHigh.length ? t(`chegaram a 5 ou mais ${names(tooHigh.map((x) => x.name))}, com informação repetida.`, `at 5 or more were ${names(tooHigh.map((x) => x.name))}, with repeated information.`) : t('nenhum indicador chegou a 5, o limite crítico.', 'no indicator reached 5, the critical limit.')))
      }
      say(explain('weight'))
      say(!weights.length ? t('A significância dos pesos não foi avaliada, por falta do bootstrapping.', 'The significance of the weights was not assessed, for lack of bootstrapping.')
        : not.length ? t(`Não foram significativos os pesos de ${names(not.map((r) => r.head))} (${see('pesos')}).`, `The weights of ${names(not.map((r) => r.head))} were not significant (${see('pesos')}).`) + low
          : t(`Todos os pesos foram significativos (${see('pesos')}).`, `All weights were significant (${see('pesos')}).`))
      if (weights.length) show('pesos', { ...sec('boot-measurement')!.tables[0], rows: weights }, t('Pesos dos indicadores formativos', 'Weights of the formative indicators'))
      checks.push({ step: measurement, what: t('Validade convergente formativa', 'Formative convergent validity'), ...(wide === null ? { found: t('não avaliada', 'not assessed'), grade: 'none' as const } : { found: near(wide, 0.7), grade: wide >= 0.7 ? 'ok' as const : 'bad' as const }) })
      checks.push({ step: measurement, what: t('Indicadores formativos', 'Formative indicators'), found: !weights.length ? t('pesos não testados', 'weights not tested') : t(`${weights.length - not.length} de ${weights.length} pesos significativos`, `${weights.length - not.length} of ${weights.length} weights significant`), grade: tooHigh.length ? 'bad' : !weights.length ? 'none' : not.length ? 'warn' : 'ok' })
    }
    if (single.length) h2('unico', t('Constructos de item único', 'Single-item constructs'))
    if (single.length) say(t(`${names(single.map((c) => L(c.id)))} ${s(single.length, 'tem um só indicador', 'têm um só indicador cada')}. Nesse caso, não há como medir confiabilidade nem validade, e a qualidade da medida depende da pergunta usada.`, `${names(single.map((c) => L(c.id)))} ${s(single.length, 'has a single indicator', 'have a single indicator each')}. In this case, reliability and validity cannot be measured, and the quality of the measure depends on the question used.`))

    const stage = checks.filter((c) => c.step === measurement)
    const failing = stage.filter((c) => c.grade === 'bad')
    h2('sintese-mensuracao', t('Síntese da mensuração', 'Summary of the measurement'))
    say(failing.length
      ? t(`A mensuração não atendeu a estes critérios: ${names(failing.map((c) => c.what.toLowerCase().replace('ave', 'AVE').replace('htmt', 'HTMT')))}. As relações apresentadas a seguir dependem dessas medidas e devem ser lidas com essa reserva.`, `The measurement did not meet these criteria: ${names(failing.map((c) => c.what.toLowerCase().replace('ave', 'AVE').replace('htmt', 'HTMT')))}. The relationships presented below depend on these measures and must be read with this caveat.`)
      : stage.some((c) => c.grade === 'warn' || c.grade === 'none')
        ? t('A mensuração sustenta a etapa seguinte, com os pontos de atenção indicados acima.', 'The measurement supports the next stage, with the points of attention indicated above.')
        : stage.length ? t('Os indicadores medem os constructos de forma adequada, e as relações entre eles podem ser examinadas.', 'The indicators measure the constructs adequately, and the relationships between them can be examined.') : '')

    // ------------------------------------------------------------ 3 Estrutural
    const structural = t('Relações', 'Relationships')
    h1('estrutural', t('Modelo estrutural', 'Structural model'))
    say(explain('structural'))
    h2('colinearidade', t('Colinearidade entre os preditores', 'Collinearity among the predictors'))
    const inner = (sec('vif')?.tables[0].rows ?? []).map((r) => ({ name: r.head, c: r.cells[0] }))
    const [tight, risky] = [inner.filter((x) => x.c.status === 'bad'), inner.filter((x) => x.c.status === 'warn')]
    say(told.has('vif') ? t('A mesma verificação feita entre os indicadores formativos é repetida aqui entre os constructos que explicam um mesmo resultado.', 'The same check made among the formative indicators is repeated here among the constructs that explain the same outcome.') : explain('vif'))
    say(
      t(`Entre os preditores do modelo, o VIF foi ${ranged(inner.map((x) => number(x.c)))}.`, `Among the predictors of the model, the VIF ${ranged(inner.map((x) => number(x.c)))}.`),
      tight.length ? t(`Há colinearidade crítica em ${names(tight.map((x) => x.name))}, e esses coeficientes não devem ser interpretados isoladamente.`, `There is critical collinearity in ${names(tight.map((x) => x.name))}, and these coefficients should not be interpreted in isolation.`)
        : risky.length ? t(`Entre 3 e 5 ${s(risky.length, 'ficou', 'ficaram')} ${names(risky.map((x) => x.name))}, faixa em geral não crítica.`, `Between 3 and 5 ${s(risky.length, 'was', 'were')} ${names(risky.map((x) => x.name))}, a range that is usually not critical.`) : t('Não há sinal de colinearidade entre os preditores.', 'There is no sign of collinearity among the predictors.'),
    )
    checks.push({ step: structural, what: t('Colinearidade (VIF)', 'Collinearity (VIF)'), found: span(inner.map((x) => number(x.c))), grade: worst(inner.map((x) => x.c.status)) })

    h2('hipoteses', t('Relações entre os constructos', 'Relationships between the constructs'))
    const row = (a: string, c: string) => b?.paths.find((r) => r.from === a && r.to === c)?.stat
    const value = (a: string, c: string) => e.paths[at(a)][at(c)] ?? 0
    const f2 = (a: string, c: string) => sec('f2')?.tables[0].rows[spec.paths.findIndex(([x, y]) => x === a && y === c)]?.cells
    const code = (i: number) => `H${i + 1}`
    const crossed = (x: { low: number; high: number }) => x.low <= 0 && x.high >= 0
    const decision = (a: string, c: string): 'yes' | 'no' | 'edge' | 'none' => { const x = row(a, c); return !x || x.p === null ? 'none' : significant(x, b!.alpha) === crossed(x) ? 'edge' : significant(x, b!.alpha) ? 'yes' : 'no' }
    const word = { yes: t('apoiada', 'supported'), no: t('não apoiada', 'not supported'), edge: t('limítrofe', 'borderline'), none: t('não testada', 'not tested') }
    const all = spec.paths.map(([a, c], i) => ({ a, c, i, d: decision(a, c), v: value(a, c), stat: row(a, c) }))
    const yes = all.filter((x) => x.d === 'yes')
    say(explain('path'))
    say(
      all.length === 1 ? t('A seta do modelo corresponde a uma hipótese, H1.', 'The arrow of the model corresponds to one hypothesis, H1.') : t(`Cada seta do modelo corresponde a uma hipótese, numerada de ${code(0)} a ${code(all.length - 1)}.`, `Each arrow of the model corresponds to a hypothesis, numbered from ${code(0)} to ${code(all.length - 1)}.`),
      b ? t(`Uma hipótese foi considerada apoiada quando o coeficiente difere de zero no bootstrapping. Isso ocorreu em ${yes.length} de ${all.length} (${see('hipoteses')}). A direção esperada de cada uma vem da teoria: um efeito significativo com o sinal contrário ao previsto não apoia a hipótese.`, `A hypothesis was considered supported when the coefficient differs from zero in bootstrapping. This happened in ${yes.length} of ${all.length} (${see('hipoteses')}). The expected direction of each one comes from theory: a significant effect with the sign opposite to that predicted does not support the hypothesis.`)
        : t(`Sem o bootstrapping, os coeficientes da ${see('hipoteses')} apenas descrevem a amostra.`, `Without bootstrapping, the coefficients in ${see('hipoteses')} only describe the sample.`),
    )
    show('hipoteses', {
      corner: t('Hipótese', 'Hypothesis'),
      columns: [t('Relação', 'Relationship'), 'β', ...(b ? ['t', t('Valor-p', 'P-value'), t(`IC ${level}% inferior`, `CI ${level}% lower`), t(`IC ${level}% superior`, `CI ${level}% upper`)] : []), 'f²', ...(b ? [t('Decisão', 'Decision')] : [])],
      rows: all.map((x) => ({ head: code(x.i), cells: [{ v: `${L(x.a)} → ${L(x.c)}` }, { v: x.v }, ...(b ? [{ v: x.stat?.t ?? null, digits: 2 }, { v: x.stat?.p ?? null, p: true }, { v: x.stat?.low ?? null }, { v: x.stat?.high ?? null }] : []), { v: number(f2(x.a, x.c)?.[0]) }, ...(b ? [{ v: word[x.d], strong: x.d === 'yes' }] : [])] })),
    }, t('Hipóteses do modelo', 'Hypotheses of the model'))
    const paths = sec('boot-paths')
    if (paths?.bars) figures({ ...paths, scatters: [], plots: [], bars: paths.bars.map((x) => ({ ...x, title: x.title.split(':')[0] })) }, 'boot-paths')
    if (paths?.bars) say(t('Na figura, o intervalo que cruza a linha do zero indica um efeito não significativo.', 'In the figure, an interval that crosses the zero line indicates an effect that is not significant.'))

    /** O que o número quer dizer, sem supor o que as variáveis são. */
    const meaning = (x: (typeof all)[number], full: boolean) => {
      const [X, Y] = [L(x.a), L(x.c)]
      const term = terms.get(x.a)
      if (term) return ''
      const others = full && spec.paths.filter(([a, c]) => c === x.c && a !== x.a).length > 0
      const moderated = spec.interactions.find((i) => (i.iv === x.a || i.moderator === x.a) && spec.paths.some(([a, c]) => a === i.id && c === x.c))
      const r = e.constructCorrelations[at(x.a)][at(x.c)] ?? 0
      return [
        t(`Casos com valores mais altos em ${X} tendem a ter valores mais ${x.v > 0 ? 'altos' : 'baixos'} em ${Y}${others ? `, mantidos iguais os demais preditores de ${Y}` : ''}.`, `Cases with higher values in ${X} tend to have ${x.v > 0 ? 'higher' : 'lower'} values in ${Y}${others ? `, holding the other predictors of ${Y} equal` : ''}.`),
        moderated ? t(`Como o modelo prevê moderação nessa relação, o número vale para quem está na média de ${L(moderated.iv === x.a ? moderated.moderator : moderated.iv)}.`, `As the model includes moderation in this relationship, the number applies to those at the mean of ${L(moderated.iv === x.a ? moderated.moderator : moderated.iv)}.`) : '',
        x.v * r < 0 && Math.abs(x.v) >= 0.1 ? t(`O sinal é o contrário do da correlação simples entre os dois (${f(r)}). Isso costuma ocorrer quando outro preditor interfere, e o sinal não deve ser interpretado antes de verificar essa interferência.`, `The sign is opposite to that of the simple correlation between the two (${f(r)}). This usually happens when another predictor interferes, and the sign should not be interpreted before checking this interference.`) : '',
      ].filter(Boolean).join(' ')
    }
    const stats = (x: (typeof all)[number]) => (x.stat ? `(β = ${f(x.v)}; t = ${f(x.stat.t, 2)}; ${pv(x.stat.p)}; ${t(`IC ${level}%`, `${level}% CI`)} [${f(x.stat.low)}; ${f(x.stat.high)}])` : `(β = ${f(x.v)})`)
    const size = (x: (typeof all)[number]) => {
      const c = f2(x.a, x.c)
      const v = number(c?.[0])
      return v === null || typeof c?.[1].v !== 'string' ? '' : c[1].v === t('sem efeito', 'no effect') ? t(`O tamanho do efeito é desprezível (f² = ${f(v)}).`, `The effect size is negligible (f² = ${f(v)}).`) : t(`O tamanho do efeito é ${c[1].v} (f² = ${f(v)}).`, `The effect size is ${c[1].v} (f² = ${f(v)}).`)
    }
    for (const to of endogenous) {
      const into = all.filter((x) => x.c === to)
      const leading = into.find((x) => !terms.has(x.a) && x.d !== 'no' && x.d !== 'edge')
      for (const x of into) {
        const [X, Y] = [L(x.a), L(x.c)]
        if (terms.has(x.a)) continue
        if (x.d === 'yes') say(t(`${code(x.i)} foi apoiada: ${X} tem efeito ${x.v > 0 ? 'positivo' : 'negativo'} e significativo em ${Y} ${stats(x)}.`, `${code(x.i)} was supported: ${X} has a ${x.v > 0 ? 'positive' : 'negative'} and significant effect on ${Y} ${stats(x)}.`), meaning(x, x === leading))
        else if (x.d === 'no') say(
          t(`${code(x.i)} não foi apoiada: não se detectou efeito de ${X} em ${Y} ${stats(x)}.`, `${code(x.i)} was not supported: no effect of ${X} on ${Y} was detected ${stats(x)}.`),
          Math.abs(x.v) < least ? t(`O coeficiente está abaixo do que esta amostra consegue perceber (${f(least, 2)}). O resultado não prova que a relação não exista.`, `The coefficient is below what this sample can detect (${f(least, 2)}). The result does not prove that the relationship does not exist.`) : t('Isso não prova que a relação não exista, e sim que os dados não permitem afirmá-la.', 'This does not prove that the relationship does not exist, only that the data do not allow it to be claimed.'))
        else if (x.d === 'edge') say(t(`${code(x.i)} ficou no limite: o valor-p e o intervalo de confiança divergem no efeito de ${X} em ${Y} ${stats(x)}. Convém não tratá-la como apoiada antes de repetir o bootstrapping com mais subamostras.`, `${code(x.i)} was borderline: the p-value and the confidence interval disagree on the effect of ${X} on ${Y} ${stats(x)}. It should not be treated as supported before repeating bootstrapping with more subsamples.`))
        else say(t(`${X} e ${Y}: ${stats(x).slice(1, -1)}.`, `${X} and ${Y}: ${stats(x).slice(1, -1)}.`), meaning(x, x === leading))
      }
    }
    checks.push({ step: structural, what: t('Hipóteses apoiadas', 'Supported hypotheses'), found: b ? t(`${yes.length} de ${all.length}`, `${yes.length} of ${all.length}`) : t('não avaliadas', 'not assessed'), grade: b ? 'info' : 'none' })

    // ---- poder explicativo
    h2('explicacao', t('Poder explicativo', 'Explanatory power'))
    say(explain('r2'))
    say(explain('f2'))
    endogenous.forEach((to, i) => {
      const into = all.filter((x) => x.c === to && !terms.has(x.a))
      const r2 = sec('r2')?.tables[0].rows.find((r) => r.head === L(to))
      const q = number(r2?.cells[0])
      if (q === null) return
      const sized = into.map((x) => ({ x, v: number(f2(x.a, x.c)?.[0]), size: String(f2(x.a, x.c)?.[1].v ?? '') })).filter((k) => k.v !== null && k.size).sort((x, y) => y.v! - x.v!)
      say(
        t(`${into.length === 1 ? 'O preditor explica' : 'Os preditores explicam'} ${f(100 * q, 1)}% da variação de ${L(to)} (R² = ${f(q)}), nível ${String(r2!.cells[2].v)}${i ? '' : ' pelos cortes gerais'}. Os outros ${f(100 - 100 * q, 1)}% ficam por conta do que o modelo não inclui.`, `The ${into.length === 1 ? 'predictor explains' : 'predictors explain'} ${f(100 * q, 1)}% of the variation of ${L(to)} (R² = ${f(q)}), a ${String(r2!.cells[2].v)} level${i ? '' : ' by the general cutoffs'}. The other ${f(100 - 100 * q, 1)}% is due to what the model does not include.`),
        q >= 0.9 ? t('Um valor assim tão alto pode indicar que os constructos medem quase a mesma coisa.', 'Such a high value may indicate that the constructs measure almost the same thing.') : '',
        sized.length ? t(`Tamanho do efeito: ${sized.map((k) => `${L(k.x.a)}, ${k.size} (f² = ${f(k.v)})`).join('; ')}.`, `Effect size: ${sized.map((k) => `${L(k.x.a)}, ${k.size} (f² = ${f(k.v)})`).join('; ')}.`) : '',
      )
    })
    table('r2')
    checks.push({ step: structural, what: t('Variação explicada (R²)', 'Variation explained (R²)'), found: span(endogenous.map((id) => e.r2[at(id)])), grade: 'info' })

    // ---- predição
    const pred = sec('predict-items')
    h2('predicao', t('Poder preditivo', 'Predictive power'))
    say(explain('predict'))
    if (!pred || !prediction) {
      say(t('Essa etapa não foi avaliada, porque o PLSpredict não foi executado ou deixou de valer depois de uma mudança. O que se pode afirmar do modelo se limita, por enquanto, a esta amostra.', 'This stage was not assessed, because PLSpredict was not run or stopped being valid after a change. What can be claimed about the model is limited, for now, to this sample.'))
      checks.push({ step: t('Previsão', 'Prediction'), what: t('Previsão fora da amostra', 'Out-of-sample prediction'), found: t('não avaliada', 'not assessed'), grade: 'none' })
    } else {
      const tb = pred.tables[0]
      say(explain('q2'))
      say(
t(`Foram usados ${prediction.folds} grupos e ${prediction.reps} ${s(prediction.reps, 'repetição', 'repetições')}, e os resultados estão na ${see('predict-items#0')}.`, `${prediction.folds} folds and ${prediction.reps} ${s(prediction.reps, 'repetition', 'repetitions')} were used, and the results are in ${see('predict-items#0')}.`),
      )
      for (const r of tb.rows) {
        const q2 = number(r.cells[2])
        const judged = r.cells[1].status
        say(judged
          ? t(`${r.head}: o modelo errou menos que a regressão em ${String(r.cells[0].v)} indicadores. Poder preditivo: ${String(r.cells[1].v)}.`, `${r.head}: the model erred less than the regression in ${String(r.cells[0].v)} indicators. Predictive power: ${String(r.cells[1].v)}.`)
          : t(`${r.head}: Q²predict de ${f(q2)}, ${(q2 ?? 0) > 0 ? 'melhor que usar a média' : 'sem ganho sobre a média'}.`, `${r.head}: Q²predict of ${f(q2)}, ${(q2 ?? 0) > 0 ? 'better than using the mean' : 'with no gain over the mean'}.`))
      }
      show('predict-items#0', tb, t('Previsão fora da amostra', 'Out-of-sample prediction'))
      const grades = tb.rows.map((r) => r.cells[1].status ?? r.cells[2].status)
      checks.push({ step: t('Previsão', 'Prediction'), what: t('Previsão fora da amostra', 'Out-of-sample prediction'), found: tb.rows.map((r) => `${r.head}: ${typeof r.cells[1].v === 'string' && r.cells[1].status ? r.cells[1].v.split(':')[0] : f(number(r.cells[2]))}`).slice(0, 3).join('; '), grade: worst(grades.map((x) => (x === 'bad' ? 'warn' : x))) })
    }

    if (sec('models')) {
      h2('rivais', t('Comparação de modelos', 'Model comparison'))
      say(t('A última etapa, opcional, confronta o modelo com alternativas que a teoria também admite. O resultado está nas análises complementares.', 'The last stage, which is optional, sets the model against alternatives that theory also admits. The result is in the additional analyses.'))
    }

    // ---- mediação
    const med = sec('mediation')
    if (med) {
      h2('mediacao', t('Efeitos indiretos e mediação', 'Indirect effects and mediation'))
      say(explain('mediation'))
      const rows = med.tables[0].rows.map((r) => ({ name: r.head, v: number(r.cells[0]) ?? 0, p: number(r.cells[1]), vaf: r.cells[4].v, type: String(r.cells[5].v), about: String(r.cells[6].v) }))
      const real = rows.filter((r) => r.p !== null && r.p < b!.alpha).sort((x, y) => Math.abs(y.v) - Math.abs(x.v))
      say(
        real.length ? t(`Dos ${rows.length} trajetos indiretos do modelo, ${real.length} ${s(real.length, 'foi significativo', 'foram significativos')} (${see('mediation#0')}).`, `${real.length} of ${rows.length} routes ${s(real.length, 'was', 'were')} significant (${see('mediation#0')}).`) : t(`${rows.length === 1 ? 'O único trajeto indireto do modelo não foi significativo' : `Nenhum dos ${rows.length} trajetos indiretos do modelo foi significativo`} (${see('mediation#0')}): não há indício de mediação.`, `${rows.length === 1 ? 'The only indirect route of the model was not significant' : `None of the ${rows.length} indirect routes of the model was significant`} (${see('mediation#0')}): there is no evidence of mediation.`),
      )
      const kept = real.slice(0, MOST)
      const one = (r: (typeof rows)[number]) => `${r.name} (${f(r.v)}; ${pv(r.p)})`
      for (const about of new Set(kept.map((r) => r.about))) {
        const same = kept.filter((r) => r.about === about)
        if (same.length > 1) say(t(`Tiveram efeito indireto significativo: ${same.map(one).join('; ')}. ${about}`, `These routes had a significant indirect effect: ${same.map(one).join('; ')}. ${about}`))
        else say(t(`${same[0].name}: efeito indireto de ${f(same[0].v)} (${pv(same[0].p)}). ${about}`, `${same[0].name}: indirect effect of ${f(same[0].v)} (${pv(same[0].p)}). ${about}`), typeof same[0].vaf === 'string' ? t(`Por esse trajeto passam ${same[0].vaf} do efeito.`, `${same[0].vaf} of the effect goes through this route.`) : '')
      }
      if (real.length > MOST) say(t('Os demais trajetos significativos, mais fracos, estão na tabela.', 'The remaining significant routes, which are weaker, are in the table.'))
      say(real.length ? t('A ordem entre os três constructos é uma suposição do modelo. Com dados colhidos em um só momento, a mediação é compatível com os números, mas não fica demonstrada.', 'The order among the three constructs is an assumption of the model. With data collected at a single moment, mediation is compatible with the numbers but is not demonstrated.') : '')
      show('mediation#0', { ...med.tables[0], columns: med.tables[0].columns.slice(0, 6), rows: med.tables[0].rows.map((r) => ({ ...r, cells: r.cells.slice(0, 6) })) }, med.title)
    }

    // ---- moderação
    const mod = sec('moderation')
    if (mod) {
      h2('moderacao', t('Moderação', 'Moderation'))
      say(explain('moderation'))
      for (const x of all.filter((y) => terms.has(y.a))) {
        const { iv, moderator } = terms.get(x.a)!
        const lines = mod.plots?.find((k) => k.x === L(iv) && k.y === L(x.c) && k.moderator === L(moderator))?.lines
        const slopes = lines ? t(`O efeito de ${L(iv)} em ${L(x.c)} é ${f(lines[0].slope)} para quem está um desvio-padrão abaixo da média de ${L(moderator)}, ${f(lines[1].slope)} na média e ${f(lines[2].slope)} um desvio-padrão acima.`, `The effect of ${L(iv)} on ${L(x.c)} is ${f(lines[0].slope)} for those one standard deviation below the mean of ${L(moderator)}, ${f(lines[1].slope)} at the mean and ${f(lines[2].slope)} one standard deviation above.`) : ''
        say(
          x.d === 'yes' ? t(`${code(x.i)} foi apoiada: ${L(moderator)} modera a relação entre ${L(iv)} e ${L(x.c)} ${stats(x)}. Quanto maior ${L(moderator)}, mais ${x.v > 0 ? 'alto' : 'baixo'} o coeficiente dessa relação.`, `${code(x.i)} was supported: ${L(moderator)} moderates the relationship between ${L(iv)} and ${L(x.c)} ${stats(x)}. The higher ${L(moderator)}, the ${x.v > 0 ? 'higher' : 'lower'} the coefficient of this relationship.`)
            : x.d === 'none' ? t(`A moderação de ${L(moderator)} entre ${L(iv)} e ${L(x.c)} não foi testada ${stats(x)}.`, `The moderation of ${L(moderator)} between ${L(iv)} and ${L(x.c)} was not tested ${stats(x)}.`)
              : t(`${code(x.i)} ${x.d === 'edge' ? 'ficou no limite' : 'não foi apoiada'}: não se pode afirmar que ${L(moderator)} mude a relação entre ${L(iv)} e ${L(x.c)} ${stats(x)}.`, `${code(x.i)} was ${x.d === 'edge' ? 'borderline' : 'not supported'}: it cannot be claimed that ${L(moderator)} changes the relationship between ${L(iv)} and ${L(x.c)} ${stats(x)}.`),
          x.d === 'yes' ? slopes : '', x.d === 'yes' ? size(x) : '',
        )
      }
      figures({ ...mod, scatters: [] }, 'moderation')
    }

    // ---- ajuste
    const fit = sec('fit')
    if (fit) {
      h2('ajuste', t('Verificação complementar: ajuste do modelo', 'Additional check: model fit'))
      say(explain('srmr'))
      const [sat, est] = fit.tables[0].rows[0].cells
      const ok = est.status === 'ok'
      say(
        t(`O SRMR foi ${near(number(est), 0.08)} no modelo estimado e ${near(number(sat), 0.08)} no saturado.`, `The SRMR was ${near(number(est), 0.08)} in the estimated model and ${near(number(sat), 0.08)} in the saturated one.`),
        ok ? t('O modelo reproduz bem as correlações.', 'The model reproduces the correlations well.')
          : sat.status !== 'ok' ? t('O limite foi ultrapassado já no modelo saturado, o que aponta para a mensuração, e não para os caminhos.', 'The limit was already exceeded in the saturated model, which points to the measurement and not to the paths.')
            : t('A mensuração se ajusta, mas o modelo estimado passa do limite. Pode faltar algum caminho entre os constructos, a ser incluído apenas se a teoria o justificar.', 'The measurement fits, but the estimated model exceeds the limit. Some path between the constructs may be missing, to be included only if theory justifies it.'),
      )
      checks.push({ step: structural, what: t('Ajuste (SRMR)', 'Fit (SRMR)'), found: near(number(est), 0.08), grade: ok ? 'ok' : 'warn' })
    }

    // ---- viés
    const bias = sec('bias')
    if (bias) {
      h2('vies', t('Verificação complementar: viés do método comum', 'Additional check: common method bias'))
      say(explain('bias'))
      const over = bias.tables[0].rows.filter((r) => r.cells[0].status === 'warn')
      say(
        over.length ? t(`O limite foi ultrapassado em ${names(over.map((r) => `${r.head} (${near(number(r.cells[0]), 3.3)})`))}. O valor também sobe quando os constructos são apenas parecidos, e a forma de coleta ajuda a separar os dois casos.`, `The limit was exceeded in ${names(over.map((r) => `${r.head} (${near(number(r.cells[0]), 3.3)})`))}. The value also rises when the constructs are merely similar, and the form of collection helps separate the two cases.`)
          : t(`${values(bias.tables[0].rows.map((r) => number(r.cells[0])))}, sem sinal desse viés.`, `${values(bias.tables[0].rows.map((r) => number(r.cells[0])))}, with no sign of this bias.`),
      )
      checks.push({ step: t('Coleta', 'Collection'), what: t('Viés do método comum', 'Common method bias'), found: span(bias.tables[0].rows.map((r) => number(r.cells[0]))), grade: over.length ? 'warn' : 'ok' })
    }

    // ---- análises pedidas à parte
    const more = analysisIds.flatMap((id) => own.sections.filter((x) => x.id === sectionOf[id] || x.id.startsWith(`${sectionOf[id]}-`)).map((x, i) => ({ x, id, first: !i })))
    if (more.length) {
      h1('complementares', t('Análises complementares', 'Additional analyses'))
      more.forEach(({ x, id, first }) => extra(x, id, undefined, first))
    }
  }

  // ------------------------------------------------- análises feitas só com os dados
  /** Números de uma linha, na ordem da tabela: "B = 0,32; p < 0,001; IC 95% [0,10; 0,54]". */
  function numbersOf(tb: Table, i: number): string {
    const out: string[] = []
    const { cells } = tb.rows[i]
    // Com valor-p comum e ajustado, vale o ajustado, que vem depois.
    const last = cells.findLastIndex((c) => c.p && c.v !== null)
    const edge = (k: number) => (/^\d+([.,]\d+)?%$/.test(tb.columns[k] ?? '') ? Number(tb.columns[k].replace('%', '').replace(',', '.')) : null)
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k]
      if (c.v === null || c.v === '' || c.v === '–' || (typeof c.v === 'string' && /\p{L}{3}/u.test(c.v))) continue
      if (c.p && k !== last) continue
      const [low, high] = [edge(k), edge(k + 1)]
      if (low !== null && high !== null && cells[k + 1].v !== null) out.push(`${t(`IC ${f(high - low, 0)}%`, `${f(high - low, 0)}% CI`)} [${cellText(c, lang)}; ${cellText(cells[++k], lang)}]`)
      else if (c.p && typeof c.v === 'number') out.push(pv(c.v))
      else out.push(`${/^(Cohen|Cook|Bayes)|^\p{Lu}(\p{Lu}|\d|²|$| de | d)/u.test(tb.columns[k]) ? tb.columns[k] : tb.columns[k].charAt(0).toLowerCase() + tb.columns[k].slice(1)}: ${cellText(c, lang)}`)
    }
    return out.join('; ')
  }
  /** O que os pares e os efeitos querem dizer, pelo nome das variáveis. */
  function meanings(id: DataAnalysisId | AnalysisId, x: Section, options?: DataRun['options']): string[] {
    if (id === 'relate') {
      const tb = x.tables.find((y) => y.rows.some((r) => r.cells.some((c) => c.p)))
      if (!tb) return []
      const at = tb.columns.findLastIndex((_, k) => tb.rows.some((r) => r.cells[k].p))
      const rows = tb.rows.map((r) => ({ pair: r.head, v: number(r.cells[0]) ?? 0, p: number(r.cells[at]) ?? 1 }))
      const [up, down, none] = [rows.filter((r) => r.p < 0.05 && r.v > 0), rows.filter((r) => r.p < 0.05 && r.v < 0), rows.filter((r) => r.p >= 0.05)]
      const each = (v: typeof rows) => names(v.map((r) => r.pair))
      return [
        up.length ? t(`Andam juntas, no mesmo sentido: ${each(up)}. Quem tem valores mais altos em uma tende a ter valores mais altos na outra.`, `These go together, in the same direction: ${each(up)}. Those with higher values in one tend to have higher values in the other.`) : '',
        down.length ? t(`Andam em sentidos opostos: ${each(down)}. Quem tem valores mais altos em uma tende a ter valores mais baixos na outra.`, `These go in opposite directions: ${each(down)}. Those with higher values in one tend to have lower values in the other.`) : '',
        none.length ? t(`Não se detectou relação em: ${each(none)}.`, `No relationship was detected in: ${each(none)}.`) : '',
      ].filter(Boolean)
    }
    const [table] = x.tables
    const mean = table?.columns.findIndex((c) => /^(Média|Mean)$/.test(c)) ?? -1
    if ((id === 'compare' || id === 'repeated') && mean >= 0 && table.rows.length <= MOST) {
      const each = listing(table.rows.map((r) => `${f(number(r.cells[mean]), 2)} (${r.head})`), and)
      return [t(`Médias observadas: ${each}.`, `Observed means: ${each}.`)]
    }
    const [middle, spread] = [/^(Mediana|Median)$/, /^(Desvio-padrão|Standard deviation)$/].map((k) => table?.columns.findIndex((c) => k.test(c)) ?? -1)
    if (id === 'describe' && mean >= 0 && middle >= 0) {
      const line = (r: Table['rows'][number]) => {
        const [m, md, sd] = [mean, middle, spread].map((k) => f(number(r.cells[k]), 2))
        return t(`${r.head}: média de ${m} (desvio-padrão de ${sd}) e mediana de ${md}`, `${r.head}: mean of ${m} (standard deviation of ${sd}) and median of ${md}`)
      }
      return [`${table.rows.slice(0, MOST).map(line).join('; ')}.`, table.rows.length > MOST ? t('As demais colunas estão na tabela.', 'The other columns are in the table.') : '',
        t('A metade dos casos fica abaixo da mediana, e a outra metade, acima.', 'Half of the cases lie below the median and the other half above.')].filter(Boolean)
    }
    if (id === 'factor' && table) {
      const by = table.columns.map((c, k) => ({ c, items: table.rows.filter((r) => r.cells[k].strong).map((r) => r.head) })).filter((v) => v.items.length)
      return by.length ? [by.map(({ c, items }) => t(`${c} reúne ${names(items, 10)}.`, `${c} gathers ${names(items, 10)}.`)).join(' ')] : []
    }
    if (id === 'types' && table) {
      const about = table.columns.length - 1
      return [table.rows.map((r) => `${r.head}: ${cellText(r.cells[0], lang)} ${t('das pessoas', 'of the people')} (${cellText(r.cells[about], lang)})`).join('; ') + '.']
    }
    const outcome = options?.roles.outcome?.[0]
    const tb = id === 'regression' || id === 'multilevel' ? x.tables.find((y) => /^(Coeficiente|Coefficient)$/.test(y.columns[0])) : undefined
    if (outcome && id === 'regression') { const odds = ratios(x, outcome); if (odds.length) return odds }
    if (!outcome || !tb) return []
    const at = tb.columns.findIndex((_, k) => tb.rows.some((r) => r.cells[k].p))
    const rows = tb.rows.filter((r) => !/^\((constante|constant|intercept)/i.test(r.head)).map((r) => ({ name: r.head, v: number(r.cells[0]) ?? 0, p: number(r.cells[at]) }))
    const real = rows.filter((r) => r.p !== null && r.p < 0.05)
    const [groups, slopes] = [real.filter((r) => /\((em relação a|in relation to|relative to|compared)/.test(r.name)), real.filter((r) => !/\((em relação a|in relation to|relative to|compared)|×| x /.test(r.name))]
    const none = rows.filter((r) => r.p !== null && r.p >= 0.05)
    return [
      ...slopes.slice(0, MOST).map((r) => t(`Casos com valores mais altos em ${r.name} tendem a ter valores mais ${r.v > 0 ? 'altos' : 'baixos'} em ${outcome}: cada unidade a mais acompanha, em média, ${r.v > 0 ? 'um aumento' : 'uma queda'} de ${f(Math.abs(r.v))}.`, `Cases with higher values in ${r.name} tend to have ${r.v > 0 ? 'higher' : 'lower'} values in ${outcome}: each extra unit goes with an average ${r.v > 0 ? 'increase' : 'decrease'} of ${f(Math.abs(r.v))}.`)),
      ...groups.slice(0, MOST).map((r) => t(`${r.name}: média de ${outcome} ${f(Math.abs(r.v))} ${r.v > 0 ? 'maior' : 'menor'}, descontadas as demais variáveis.`, `${r.name}: mean of ${outcome} ${f(Math.abs(r.v))} ${r.v > 0 ? 'higher' : 'lower'}, net of the other variables.`)),
      none.length ? t(`Não se detectou efeito de ${names(none.map((r) => r.name))}, o que não prova que ele não exista.`, `No effect was detected for ${names(none.map((r) => r.name))}, which does not prove that there is none.`) : '',
    ].filter(Boolean)
  }
  /** Análises em que a coluna Leitura da primeira tabela já é a conclusão de cada linha. */
  function readings(id: string, { tables: [tb] }: Section): string[] {
    const at = ['pcm', 'cta', 'exactFit', 'invariance', 'copula'].includes(id) ? tb.columns.findIndex((c) => /^(Leitura|Reading)$/.test(c)) : -1
    const rows = at < 0 ? [] : tb.rows.filter((x) => x.cells[at].v !== null)
    return rows.length ? [`${tb.title ? `${tb.title.replace(/:$/, '')}${tb.title.endsWith('?') ? ' ' : ': '}` : ''}${rows.slice(0, 8).map((x) => `${x.head}, ${cellText(x.cells[at], lang)}`).join('; ')}.`] : []
  }
  /** Razões (logística, ordinal, multinomial e contagem): quantas vezes a chance ou a contagem muda. */
  function ratios(x: Section, outcome: string): string[] {
    const single = !/multinomial/i.test(x.lead)
    const lines = x.tables.flatMap((tb) => {
      if (!/^(Razão|Razão de chances|Ratio|Odds ratio)$/.test(tb.columns[0])) return []
      const [, one] = x.lead.match(/“([^”]*)”/) ?? []
      const what = /^(Razão|Ratio)$/.test(tb.columns[0]) ? t(`a contagem média de ${outcome}`, `the mean count of ${outcome}`)
        : one !== undefined ? t(`a chance de ${outcome} ser “${one}”`, `the odds of ${outcome} being “${one}”`)
          : /ordinal/i.test(x.lead) ? t(`a chance de respostas mais altas em ${outcome}`, `the odds of higher answers in ${outcome}`)
            : t(`a chance de ${outcome} ser ${tb.title}`, `the odds of ${outcome} being ${tb.title}`)
      const at = tb.columns.findIndex((_, k) => tb.rows.some((r) => r.cells[k].p))
      const rows = tb.rows.filter((r) => !/^\((constante|intercept)/i.test(r.head) && number(r.cells[at]) !== null)
      const none = rows.filter((r) => number(r.cells[at])! >= 0.05)
      return [
        ...rows.filter((r) => number(r.cells[at])! < 0.05 && number(r.cells[0])).map((r) => {
          const v = number(r.cells[0])!
          const level = /\((em relação a|compared with) /.test(r.head)
          return level ? t(`${r.head}: multiplica por ${f(v, 2)} ${what}, descontadas as demais variáveis.`, `${r.head}: multiplies ${what} by ${f(v, 2)}, net of the other variables.`)
            : t(`Quanto maior ${r.head}, ${v > 1 ? 'maior' : 'menor'} ${what}: cada unidade a mais multiplica esse valor por ${f(v, 2)}.`, `The higher ${r.head}, the ${v > 1 ? 'higher' : 'lower'} ${what}: each extra unit multiplies this value by ${f(v, 2)}.`)
        }),
        none.length && single ? t(`Não se detectou efeito de ${names(none.map((r) => r.head))} sobre ${what}, o que não prova que ele não exista.`, `No effect of ${names(none.map((r) => r.head))} on ${what} was detected, which does not prove that there is none.`) : '',
      ].filter(Boolean)
    })
    if (single) return lines
    const rest = lines.length > MOST ? t('As demais comparações estão nas tabelas.', 'The other comparisons are in the tables.') : t('Nas comparações não citadas, não se detectou efeito, o que não prova que ele não exista.', 'In the comparisons not mentioned, no effect was detected, which does not prove that there is none.')
    return x.tables.some((tb) => /^(Razão de chances|Odds ratio)$/.test(tb.columns[0])) ? [...lines.slice(0, MOST), rest] : []
  }
  function extra(x: Section, id: DataAnalysisId | AnalysisId, options?: DataRun['options'], first = true) {
    h2(`parte-${x.id}`, x.title)
    const keys = x.tables.map((_, i) => `${x.id}#${i}`)
    const main = x.criteria.filter((c) => !c.other)
    const k = lang === 'pt' ? 0 : 1
    say(first && guide[id].ask[k])
    say(explain(...conceptsOf(id, x)))
    say(subject(impersonal(x.lead), lang), keys.length ? t(`Os números estão ${see('@', ...keys)}.`, `The numbers are ${see('@', ...keys)}.`) : '')
    const { found, next } = sortAdvice(x.advice, lang)
    say(...meanings(id, x, options), ...readings(id, x))
    say(found.join(' '))
    const tested = x.tables.map((tb, i) => ({ tb, i })).filter(({ tb }) => tb.rows.some((r) => r.cells.some((c) => c.p && c.v !== null)))
    for (const { tb, i } of tested.filter(({ tb }) => tb.columns.filter((_, j) => tb.rows.some((r) => r.cells[j].p)).length < 3 && !tb.columns.some((c) => /\((valor-p|p-value)\)/.test(c))).slice(0, 2)) {
      const rows = tb.rows.map((r, j) => ({ r, j })).filter(({ r }) => r.cells.some((c) => c.p && c.v !== null) && !/^\((constante|constant|intercept)/i.test(r.head))
      if (rows.length && rows.length <= 4) say(`${tb.title ? `${tb.title.replace(/:$/, '')}${tb.title.endsWith('?') ? ' ' : ': '}` : ''}${rows.map(({ r, j }) => `${r.head} (${numbersOf(tb, j)})`).join('; ')} (${see(keys[i])}).`)
    }
    if (main.length) say(t('Critérios de leitura:', 'Reading criteria:'), main.map((c) => (c.ref ? `${c.text.replace(/\.$/, '')} ${ref(c.ref, c.page)}.` : c.text)).join(' '))
    if (next.length) say(t('Recomendações:', 'Recommendations:'), next.join(' '))
    if (first) say(guide[id].limit[k])
    x.tables.forEach((tb, i) => show(keys[i], tb, x.title))
    figures(x, x.id)
  }
  if (free.sections.length) {
    h1('outras', e ? t('Outras análises dos dados', 'Other analyses of the data') : t('Resultados', 'Results'))
    const seen = new Set<string>()
    for (const run of project.dataRuns ?? []) for (const x of dataReport([run], dataset, t).sections) {
      extra(x, run.id as DataAnalysisId, run.options, !seen.has(run.id))
      seen.add(run.id)
    }
  }

  // ------------------------------------------------------------------ síntese
  if (checks.length) {
    h1('sintese', t('Síntese e limites', 'Summary and limitations'))
    h2('avaliacao', t('Avaliação do modelo', 'Assessment of the model'))
    const grade: Record<Grade, string> = { ok: t('atende', 'met'), warn: t('atende com ressalvas', 'met with caveats'), bad: t('não atende', 'not met'), none: t('não avaliado', 'not assessed'), info: t('informativo', 'informative') }
    const [bad, warn, none] = (['bad', 'warn', 'none'] as const).map((k) => checks.filter((c) => c.grade === k))
    const verdict = bad.length ? 'bad' : !b ? 'none' : warn.length || none.length ? 'warn' : 'ok'
    const what = (v: Check[]) => names(v.map((c) => /^\p{Lu}\p{Ll}/u.test(c.what) ? c.what.charAt(0).toLowerCase() + c.what.slice(1) : c.what), 8)
    say(
      verdict === 'ok' ? t(`O modelo atendeu a todos os critérios avaliados (${see('avaliacao')}). As medidas são adequadas, e os resultados podem ser interpretados.`, `The model met all the criteria assessed (${see('avaliacao')}). The measures are adequate, and the results can be interpreted.`)
        : verdict === 'warn' ? t(`O modelo atende aos critérios com ressalvas (${see('avaliacao')}). Os resultados podem ser interpretados, desde que o trabalho relate os pontos a seguir.`, `The model meets the criteria with caveats (${see('avaliacao')}). The results can be interpreted, provided that the paper reports the points that follow.`)
          : verdict === 'none' ? t(`Ainda não é possível concluir sobre o modelo (${see('avaliacao')}): falta testar a significância das relações por bootstrapping.`, `It is not yet possible to conclude on the model (${see('avaliacao')}): the significance of the relationships still has to be tested by bootstrapping.`)
            : t(`O modelo, como está, não atende a todos os critérios (${see('avaliacao')}). Antes de discutir as hipóteses, convém resolver o que não foi atendido e refazer a análise.`, `The model, as it stands, does not meet all the criteria (${see('avaliacao')}). Before discussing the hypotheses, it is advisable to solve what was not met and redo the analysis.`),
      bad.length ? t(`Não atendido: ${what(bad)}.`, `Not met: ${what(bad)}.`) : '',
      warn.length ? t(`Com ressalvas: ${what(warn)}.`, `With caveats: ${what(warn)}.`) : '',
      none.length ? t(`Não avaliado: ${what(none)}.`, `Not assessed: ${what(none)}.`) : '',
    )
    opinion = pending.at(-1)!.block
    show('avaliacao', { corner: t('Etapa', 'Stage'), columns: [t('Critério', 'Criterion'), t('Resultado', 'Result'), t('Situação', 'Status')], rows: checks.map((c) => ({ head: c.step, cells: [{ v: c.what }, { v: c.found }, { v: grade[c.grade], strong: c.grade === 'bad' }] })) }, t('Avaliação do modelo', 'Assessment of the model'))
    h2('limites', t('O que os números não dizem', 'What the numbers do not say'))
  } else h1('limites', t('Limites da análise', 'Limitations of the analysis'))
  say(t(
    'Uma relação estatística não é prova de causa. Se os dados foram colhidos em um só momento e sem sorteio de grupos, eles são compatíveis com o sentido proposto, mas também podem ser com o inverso ou com a influência de algo que não foi medido.',
    'A statistical relationship is not proof of cause. If the data were collected at a single moment and without random assignment, they are compatible with the proposed direction, but may also be compatible with the reverse or with the influence of something that was not measured.'))
  say(t(
    'A análise também não julga o conteúdo. Cabe à teoria dizer por que cada relação é esperada, se o sinal encontrado faz sentido, se os indicadores representam o conceito e a que população o resultado se aplica.',
    'Nor does the analysis judge the content. It is up to theory to say why each relationship is expected, whether the sign found makes sense, whether the indicators represent the concept and to which population the result applies.'))
  const undone = [...own.missing, ...free.missing].filter((m) => m.stale).map((m) => m.title)
  if (undone.length) say(t(`Ficaram fora deste relatório, por estarem desatualizadas: ${names([...new Set(undone)], 8)}.`, `Left out of this report, for being out of date: ${names([...new Set(undone)], 8)}.`))

  // --------------------------------------------------------------- acabamento
  const resolve = (raw: string): Rich => raw.split(OPEN).flatMap((piece, i): Rich => {
    if (!i) return plain(piece)
    const [mark, rest] = piece.split(SHUT)
    const [kind, ...args] = mark.split('|')
    if (kind === 'inline') { w.used.add(args[0] as RefKey); return [...marked(inSentence(args[0] as RefKey, lang, args[1] || undefined)), ...plain(rest)] }
    if (kind === 'ref') return [...w.cite([args[0] as RefKey, args[1] || undefined]), ...plain(rest)]
    const inside = args[0] === '@'
    const found = args.flatMap((k) => labels.get(k) ?? [])
    return plain(`${found.length ? (inside ? w.where(found) : listing(found, and)) : t('no texto', 'in the text')}${rest}`)
  }).filter((x) => x.text)
  for (const { block, raw } of pending) block.text = resolve(raw)

  h2('citar', t('Como citar esta ferramenta', 'How to cite this tool'))
  const access = (url: string) => t(` Disponível em: ${url}. Acesso em: ${w.accessed}.`, ` Available at: ${url}. Accessed on: ${w.accessed}.`)
  const toolRef: Rich = [{ text: `${TOOL.author}. ` }, { text: toolName(t), bold: true }, { text: `. ${t('Versão', 'Version')} ${TOOL.version}. [S. l.], ${TOOL.year}.${access(TOOL.url)}` }]
  body.push({ kind: 'p', text: plain(t('Se os resultados forem usados em um trabalho, inclua a ferramenta na lista de referências:', 'If the results are used in a paper, include the tool in the reference list:')) }, { kind: 'ref', text: toolRef })
  body.push({ kind: 'heading', level: 1, text: t('Referências', 'References'), id: 'referencias' })
  const entries = sortRefs(w.used).map((k): [string, Rich] => {
    const { full, link } = references[k]
    return [full.replaceAll('**', ''), marked(full + (link && !full.includes('DOI') ? access(link) : ''))]
  })
  for (const [, text] of [...entries, [flat(toolRef), toolRef] as [string, Rich]].sort((a, z) => a[0].localeCompare(z[0], 'pt'))) body.push({ kind: 'ref', text })

  const text = body.map((q) => ('text' in q ? (typeof q.text === 'string' ? q.text : flat(q.text)) : q.kind === 'grid' ? [q.caption, ...q.head, ...q.rows.flat()].join(' ') : '')).join('\n')
  const pls = !!e
  return {
    lang, ...cover, title: cover.report || t('Relatório de análise de dados', 'Data analysis report'), subtitle: pls ? model.name : project.name, year: cover.year || String(now.getFullYear()),
    nature: t(`Relatório de análise de dados gerado com a ferramenta ${toolName(t)}, versão ${TOOL.version}.`, `Data analysis report generated with the tool ${toolName(t)}, version ${TOOL.version}.`),
    abstract: plain([
      dataset ? t(`Este relatório analisa a base ${quote(dataset.name)}, com ${n(dataset.rows)} casos.`, `This report analyses the data ${quote(dataset.name)}, with ${n(dataset.rows)} cases.`) : '',
      pls ? t(`O modelo ${quote(model.name)} foi estimado ${foreign ? 'por componentes' : 'por PLS-SEM'}.`, `The model ${quote(model.name)} was estimated by ${foreign ? 'components' : 'PLS-SEM'}.`) : '',
      opinion ? flat((opinion as { text: Rich }).text).replace(/ \((Quadro|Tabela|Chart|Table) \d+\)/, '') : '',
      free.sections.length ? t(`${e ? 'Também traz' : 'Traz'} ${free.sections.length} ${s(free.sections.length, 'análise feita', 'análises feitas')} só com os dados.`, `It ${e ? 'also brings' : 'brings'} ${free.sections.length} ${s(free.sections.length, 'analysis', 'analyses')} done with the data only.`) : '',
    ].filter(Boolean).join(' ')),
    keywords: pls ? [t('análise de dados', 'data analysis'), t('modelagem de equações estruturais', 'structural equation modeling'), 'PLS-SEM'] : [t('análise de dados', 'data analysis'), t('estatística', 'statistics')],
    acronyms: acronyms(lang).filter(([k]) => new RegExp(`(^|[^\\p{L}\\p{N}])${k}(?![\\p{L}\\p{N}-])`, 'u').test(text.replaceAll(toolName(t), ''))),
    body: withoutLoneLetters(body.map((x) => (x.kind === 'heading' && x.level === 1 ? { ...x, newPage: true } : x)), w.used),
  }
}
