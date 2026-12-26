import type { Cover, Study } from '../../audit/log.ts'
import { estimationName, intervalName, settingValue } from '../../audit/phrases.ts'
import type { EngineInput } from '../../model/toEngine.ts'
import type { Estimate } from '../../contract/engine.ts'
import { detectable, requiredSample } from '../../core/power.ts'
import { diagramLabels } from '../../editor/labels.ts'
import { isMissing, type Dataset } from '../../model/types.ts'
import { correctP, significant } from '../../report/build.ts'
import { significantRanges } from '../../report/conditional.ts'
import { reportFacts } from '../../report/facts.ts'
import { figureSvg } from '../../report/figure.tsx'
import type { Section, Status, Table } from '../../report/types.ts'
import type { Results } from '../../state/analysis.ts'
import type { Project } from '../../state/project.ts'
import { describeSection } from '../../stats/describe.report.ts'
import { describeColumns } from '../../stats/describe.ts'
import { TOOL, toolName } from '../tool.ts'
import type { Kit, Line } from './kit.ts'
import { imputed } from './prepared.ts'

export type Grade = 'ok' | 'warn' | 'bad' | 'none' | 'info'
export interface Check { step: string; what: string; found: string; grade: Grade }
export interface PlsInput {
  k: Kit
  project: Project
  dataset: Dataset
  results: Results
  e: Estimate
  input: EngineInput
  study: Study
  cover: Cover
  /** Seções da tela, de onde saem as mesmas tabelas. */
  sections: Section[]
  /** Pesos que não vêm do algoritmo PLS. */
  foreign: boolean
}
const KENNY = { names: ['Kenny'], year: 2018 }
const worst = (v: (Status | undefined)[]): Grade => (v.includes('bad') ? 'bad' : v.includes('warn') ? 'warn' : v.length ? 'ok' : 'none')
type Stat = NonNullable<Results['bootstrap']>['paths'][number]['stat']

/**
 * O texto do modelo PLS, do exame da amostra às verificações complementares, na
 * ordem de Hair et al. (2021). Percorre todos os indicadores, constructos e
 * relações, sejam quantos forem; cada frase depende só do valor encontrado.
 */
export function plsText({ k, project, dataset, results, e, input, sections, foreign }: PlsInput): { checks: Check[]; closing: string[] } {
  const { t, n, f, say, see, ref, explain, told, h1, h2, list, s, count, pct, near, span, ranged, pv, ci, show, tab, draw, figs } = k
  const { settings } = project
  const model = project.models.find((m) => m.id === project.activeModel)!
  const { bootstrap: b, prediction } = results
  const { spec } = input
  const checks: Check[] = []
  const sec = (id: string) => sections.find((x) => x.id === id)
  const L = (id: string) => input.label[id] ?? id
  const at = (id: string) => e.ids.indexOf(id)
  const measured = spec.constructs
  const dims = spec.dimensions ?? []
  const isDim = new Set(dims.map((d) => d.id))
  const terms = new Map(spec.interactions.map((i) => [i.id, i]))
  const endogenous = e.ids.filter((id) => spec.paths.some(([, to]) => to === id))
  const direct = spec.paths.filter(([a]) => !terms.has(a))
  const everyone = [...measured, ...dims]
  const formative = everyone.filter((c) => c.mode === 'B' && c.items.length > 1)
  const single = everyone.filter((c) => c.items.length === 1)
  const higher = measured.filter((c) => isDim.has(c.items[0]))
  const reflective = everyone.filter((c) => c.mode === 'A' && c.items.length > 1)
  const facts = reportFacts(model, dataset, input)
  const alpha = b?.alpha ?? 0.05
  const level = b ? Math.round((1 - (b.tails === 2 ? b.alpha : 2 * b.alpha)) * 100) : 95
  const one = b ? (b.tails === 2 ? b.alpha / 2 : b.alpha) : 0.025
  const number = (v: unknown) => (typeof v === 'number' ? v : null)
  const inferior = (c: string) => t(`IC ${level}% (limite ${c === 'low' ? 'inferior' : 'superior'})`, `${level}% CI (${c === 'low' ? 'lower' : 'upper'} limit)`)

  // ------------------------------------------------------------------ amostra
  const total = facts.rows * spec.indicators.length
  const lost = total ? facts.lost / total : 0
  const used = new Set(model.constructs.flatMap((c) => c.items))
  const gaps = dataset.columns.filter((c) => c.kind === 'number' && used.has(c.name))
    .map((c) => ({ name: c.name, v: (c.values as (number | null)[]).filter((v) => isMissing(v, dataset.missingCodes)).length / dataset.rows })).sort((p, q) => q.v - p.v)
  /** 4,97% não pode aparecer como 5,0% ao lado do limite de 5%. */
  const part = (v: number) => `${near(100 * v, 5, 1)}%`
  const heavy = gaps.filter((g) => g.v >= 0.05)
  say(
    t(`A estimação do modelo utilizou ${count(e.n, 'caso', 'casos')} e ${count(spec.indicators.length, 'indicador', 'indicadores')}.`, `The estimation of the model used ${count(e.n, 'case', 'cases')} and ${count(spec.indicators.length, 'indicator', 'indicators')}.`),
    !facts.lost
      ? imputed(dataset, used) ? t('Após a substituição descrita acima, não restaram valores ausentes nesses indicadores.', 'After the replacement described above, no missing values remained in these indicators.')
      : t('Não houve valores ausentes nesses indicadores.', 'There were no missing values in these indicators.')
      : t(`Os valores ausentes somaram ${n(facts.lost)} (${pct(lost)} do total de respostas) e foram tratados por ${settings.missing === 'mean' ? 'substituição pela média do indicador' : 'exclusão dos casos incompletos'}.`, `Missing values amounted to ${n(facts.lost)} (${pct(lost)} of all responses) and were handled by ${settings.missing === 'mean' ? 'replacement with the indicator mean' : 'excluding incomplete cases'}.`),
    // O limite do livro é por indicador, e não sobre o total de respostas.
    !facts.lost ? '' : heavy.length
      ? t(`A proporção de ausentes atingiu ou excedeu 5% em ${list(heavy.map((g) => `${g.name} (${part(g.v)})`))}; nessa condição, o tratamento adotado pode influenciar as estimativas ${ref('hair2021', '18')}.`, `The proportion of missing values reached or exceeded 5% in ${list(heavy.map((g) => `${g.name} (${part(g.v)})`))}; in this condition, the treatment adopted may influence the estimates ${ref('hair2021', '18')}.`)
      : t(`O maior percentual em um mesmo indicador foi de ${part(gaps[0].v)} (${gaps[0].name}), inferior ao limite de referência de 5%${settings.missing === 'mean' ? ', condição em que a substituição pela média tende a alterar pouco as estimativas' : ''} ${ref('hair2021', '18')}.`, `The highest percentage in a single indicator was ${part(gaps[0].v)} (${gaps[0].name}), below the reference limit of 5%${settings.missing === 'mean' ? ', a condition in which mean replacement tends to change the estimates only slightly' : ''} ${ref('hair2021', '18')}.`),
    facts.lost && settings.missing !== 'mean'
      ? t(`A exclusão de casos reduz a variabilidade dos dados e pode introduzir viés quando os ausentes se concentram em determinados grupos ${ref('hair2021', '18')}.`, `Excluding cases reduces the variation in the data and may introduce bias when the missing values are concentrated in certain groups ${ref('hair2021', '18')}.`) : '',
  )
  const least = detectable(e.n, one)
  const tails = b?.tails === 1 ? t('unicaudal', 'one-tailed') : t('bicaudal', 'two-tailed')
  say(explain('power'))
  say(
    t(`Com ${count(e.n, 'caso', 'casos')} e teste ${tails} com nível de significância de ${f(alpha * 100, 0)}%, o menor coeficiente detectável com poder de 80% é de ${f(least, 2)} em valor absoluto. Efeitos populacionais menores teriam probabilidade de detecção inferior a 80%. A ${see('sample')} apresenta o tamanho de amostra requerido para diferentes coeficientes.`,
      `With ${count(e.n, 'case', 'cases')} and a ${tails} test at a significance level of ${f(alpha * 100, 0)}%, the smallest coefficient detectable with a power of 80% is ${f(least, 2)} in absolute value. Smaller population effects would have a probability of detection below 80%. ${see('sample')} shows the sample size required for different coefficients.`),
  )
  tab('sample', t('Tamanho de amostra requerido, com poder de 80%', 'Required sample size, with a power of 80%'), t('Coeficiente de caminho a detectar', 'Path coefficient to be detected'), [t('Casos requeridos', 'Cases required'), t('Amostra disponível', 'Available sample')],
    [0.1, 0.15, 0.2, 0.25, 0.3, 0.4].map((v): Line => { const need = requiredSample(v, one).inverse; return [f(v, 2), { v: need, digits: 0 }, e.n >= need ? t('suficiente', 'sufficient') : t('insuficiente', 'insufficient')] }),
    t(`Método da raiz quadrada inversa, teste ${tails}, nível de significância de ${f(alpha * 100, 0)}%.`, `Inverse square root method, ${tails} test, significance level of ${f(alpha * 100, 0)}%.`))

  // -------------------------------------------------------------- descritivas
  const items = everyone.flatMap((c) => c.items).filter((x) => !isDim.has(x))
  const described = (() => {
    try {
      const value = describeColumns.finish(undefined as never, items.map((x) => input.data[spec.indicators.indexOf(x)]), { roles: {}, variables: items.map((x) => ({ name: L(x), role: 'columns' })) })
      return { value, section: describeSection(value, t) }
    } catch {
      return null
    }
  })()
  const rows = described?.value.columns.flatMap((c) => (c.whole.summary ? [{ name: c.name, ...c.whole.summary }] : [])) ?? []
  if (described && rows.length) {
    const by = (key: 'mean' | 'sd') => [...rows].sort((x, y) => x[key] - y[key])
    const [means, sds] = [by('mean'), by('sd')]
    const bent = rows.filter((r) => Math.abs(r.skewness) > 2 || Math.abs(r.kurtosis) > 2)
    const flat = rows.filter((r) => r.sd === 0)
    h2('descritivas', t('Estatística descritiva dos indicadores', 'Descriptive statistics of the indicators'))
    say(explain('shape'))
    say(
      rows.length === 1
        ? t(`O indicador ${rows[0].name} apresentou média de ${f(rows[0].mean, 2)} e desvio-padrão de ${f(rows[0].sd, 2)} (${see('describe')}).`, `The indicator ${rows[0].name} had a mean of ${f(rows[0].mean, 2)} and a standard deviation of ${f(rows[0].sd, 2)} (${see('describe')}).`)
        : t(`As médias variaram de ${f(means[0].mean, 2)} (${means[0].name}) a ${f(means.at(-1)!.mean, 2)} (${means.at(-1)!.name}), e os desvios-padrão, de ${f(sds[0].sd, 2)} (${sds[0].name}) a ${f(sds.at(-1)!.sd, 2)} (${sds.at(-1)!.name}) (${see('describe')}).`,
          `The means ranged from ${f(means[0].mean, 2)} (${means[0].name}) to ${f(means.at(-1)!.mean, 2)} (${means.at(-1)!.name}), and the standard deviations from ${f(sds[0].sd, 2)} (${sds[0].name}) to ${f(sds.at(-1)!.sd, 2)} (${sds.at(-1)!.name}) (${see('describe')}).`),
      flat.length ? t(`Não apresentaram variação: ${list(flat.map((r) => r.name))}.`, `The following showed no variation: ${list(flat.map((r) => r.name))}.`) : '',
      bent.length
        ? t(`A assimetria ou a curtose ultrapassou ±2 em ${list(bent.map((r) => `${r.name} (assimetria = ${f(r.skewness, 2)}; curtose = ${f(r.kurtosis, 2)})`))}, o que indica afastamento da normalidade ${ref('hair2022')}. O PLS-SEM não pressupõe normalidade, mas distribuições muito assimétricas podem aumentar os erros-padrão obtidos por bootstrapping.`,
          `Skewness or kurtosis exceeded ±2 in ${list(bent.map((r) => `${r.name} (skewness = ${f(r.skewness, 2)}; kurtosis = ${f(r.kurtosis, 2)})`))}, which indicates a departure from normality ${ref('hair2022')}. PLS-SEM does not assume normality, but highly skewed distributions may inflate bootstrap standard errors.`)
        : t(`A assimetria e a curtose situaram-se entre −2 e +2 em ${rows.length === 1 ? 'esse indicador' : 'todos os indicadores'}, intervalo considerado aceitável ${ref('hair2022')}.`, `Skewness and kurtosis were between −2 and +2 in ${rows.length === 1 ? 'this indicator' : 'all indicators'}, a range considered acceptable ${ref('hair2022')}.`),
    )
    tab('describe', t('Estatística descritiva dos indicadores', 'Descriptive statistics of the indicators'), t('Indicador', 'Indicator'),
      ['n', t('Média', 'Mean'), t('Desvio-padrão', 'Standard deviation'), t('Mínimo', 'Minimum'), t('Mediana', 'Median'), t('Máximo', 'Maximum'), t('Assimetria', 'Skewness'), t('Curtose', 'Kurtosis')],
      rows.map((r): Line => [r.name, { v: r.n, digits: 0 }, { v: r.mean, digits: 2 }, { v: r.sd, digits: 2 }, { v: r.min, digits: 2 }, { v: r.median, digits: 2 }, { v: r.max, digits: 2 }, { v: r.skewness, digits: 2 }, { v: r.kurtosis, digits: 2 }]),
      t('A curtose é apresentada como excesso em relação à distribuição normal, cujo valor é zero.', 'Kurtosis is presented as excess relative to the normal distribution, whose value is zero.'))
    if (described.section.stacks?.length) figs({ stacks: described.section.stacks }, 'describe', () => t('Distribuição das respostas por indicador', 'Distribution of responses by indicator'))
  }

  // ------------------------------------------------------------------- método
  h2('metodo', t('Método de análise', 'Method of analysis'))
  say(explain('sem'))
  say(
    foreign
      ? t(`As relações foram estimadas por um modelo de equações estruturais baseado em componentes, no ${toolName(t)}, versão ${TOOL.version} (${TOOL.call}, ${TOOL.year}). Os pesos dos indicadores não foram obtidos pelo algoritmo PLS, e sim por outro método: ${estimationName(settings.estimation, t)}. Por isso, os critérios de avaliação do PLS-SEM são usados aqui como referência.`,
        `The relationships were estimated by a component-based structural equation model, in ${toolName(t)}, version ${TOOL.version} (${TOOL.call}, ${TOOL.year}). The indicator weights were not obtained by the PLS algorithm but by another method: ${estimationName(settings.estimation, t)}. The PLS-SEM assessment criteria are therefore used here as a reference.`)
      : t(`As relações foram estimadas por modelagem de equações estruturais por mínimos quadrados parciais (PLS-SEM), no ${toolName(t)}, versão ${TOOL.version} (${TOOL.call}, ${TOOL.year}), com esquema de ponderação por ${settingValue('scheme', settings.scheme, t)}.`,
        `The relationships were estimated by partial least squares structural equation modeling (PLS-SEM), in ${toolName(t)}, version ${TOOL.version} (${TOOL.call}, ${TOOL.year}), with the ${settingValue('scheme', settings.scheme, t)} weighting scheme.`),
    settings.estimation === 'plsc' ? t(`Utilizou-se o PLS consistente (PLSc), que corrige as correlações dos constructos reflexivos pela atenuação decorrente do erro de medida ${ref('dijkstra2015')}.`, `Consistent PLS (PLSc) was used, which corrects the correlations of the reflective constructs for the attenuation caused by measurement error ${ref('dijkstra2015')}.`)
      : settings.estimation !== 'pls' && !foreign ? t(`O estimador adotado foi ${estimationName(settings.estimation, t)}.`, `The estimator adopted was ${estimationName(settings.estimation, t)}.`) : '',
  )
  if (!foreign) say(explain('pls'))
  const role = (id: string) => {
    const [out, into] = [spec.paths.some(([a]) => a === id), endogenous.includes(id)]
    return isDim.has(id) ? t('dimensão', 'dimension') : out && into ? t('endógeno, também preditor', 'endogenous, also a predictor') : into ? t('endógeno', 'endogenous') : spec.interactions.some((i) => i.moderator === id) ? t('exógeno e moderador', 'exogenous and moderator') : t('exógeno', 'exogenous')
  }
  const [exo, endo] = [measured.filter((c) => !endogenous.includes(c.id)), measured.filter((c) => endogenous.includes(c.id))]
  say(
    t(`O modelo compreende ${count(measured.length, 'constructo', 'constructos')} e ${count(direct.length, 'relação estrutural', 'relações estruturais')}${terms.size ? `, além de ${count(terms.size, 'termo de interação', 'termos de interação')}` : ''} (${see('modelo', 'model!0')}).`,
      `The model comprises ${count(measured.length, 'construct', 'constructs')} and ${count(direct.length, 'structural relationship', 'structural relationships')}${terms.size ? `, in addition to ${count(terms.size, 'interaction term', 'interaction terms')}` : ''} (${see('modelo', 'model!0')}).`),
    exo.length && endo.length ? t(`${s(exo.length, 'É exógeno, isto é, não explicado por outro constructo do modelo,', 'São exógenos, isto é, não explicados por outros constructos do modelo,')} ${list(exo.map((c) => L(c.id)))}; ${s(endo.length, 'é endógeno', 'são endógenos')} ${list(endo.map((c) => L(c.id)))}.`,
      `The exogenous ${s(exo.length, 'construct, that is, the one', 'constructs, that is, those')} not explained by others in the model, ${s(exo.length, 'is', 'are')} ${list(exo.map((c) => L(c.id)))}; the endogenous ${s(endo.length, 'construct is', 'constructs are')} ${list(endo.map((c) => L(c.id)))}.`) : '',
    higher.length ? t(`${list(higher.map((c) => L(c.id)))} ${s(higher.length, 'é um constructo', 'são constructos')} de ordem superior, com mensuração por dimensões, estimado${s(higher.length, '', 's')} pela abordagem de dois estágios ${ref('sarstedt2019')}.`, `${list(higher.map((c) => L(c.id)))} ${s(higher.length, 'is a higher-order construct', 'are higher-order constructs')}, measured by dimensions and estimated by the two-stage approach ${ref('sarstedt2019')}.`) : '',
    t('A direção de cada relação é uma hipótese do modelo, cujo fundamento é teórico; a estimação quantifica a relação, mas não demonstra a precedência entre os constructos.', 'The direction of each relationship is a hypothesis of the model, whose foundation is theoretical; the estimation quantifies the relationship but does not demonstrate precedence between the constructs.'),
  )
  show('modelo', {
    corner: t('Constructo', 'Construct'), columns: [t('Posição no modelo', 'Position in the model'), t('Mensuração', 'Measurement'), t('Indicadores', 'Indicators')],
    rows: everyone.map((c) => ({ head: L(c.id), cells: [{ v: role(c.id) }, { v: c.items.length === 1 ? t('item único', 'single item') : c.mode === 'A' ? t('reflexiva', 'reflective') : t('formativa', 'formative') }, { v: c.items.map(L).join(', ') }] })),
  }, t('Constructos do modelo', 'Constructs of the model'))
  draw('model!0', t('Modelo estimado', 'Estimated model'), figureSvg(model, diagramLabels(results, { edge: 'coefP', node: 'r2', item: 'loading' }, k.lang), input))
  if (b) say(explain('bootstrap'))
  say(b
    ? t(`Foram utilizadas ${n(b.samples)} subamostras, teste ${tails}, nível de significância de ${f(b.alpha * 100, 0)}% e ${intervalName(b.interval, t)}.`, `A total of ${n(b.samples)} subsamples were used, with a ${tails} test, a significance level of ${f(b.alpha * 100, 0)}% and the ${intervalName(b.interval, t)}.`)
      + (b.tails === 1 ? t(' O teste unicaudal pressupõe que a direção de cada efeito tenha sido definida antes da análise.', ' The one-tailed test assumes that the direction of each effect was defined before the analysis.') : '')
      + (b.failed ? t(` Em ${count(b.failed, 'subamostra', 'subamostras')}, o modelo não teve solução, e o resultado foi descartado.`, ` In ${count(b.failed, 'subsample', 'subsamples')}, the model had no solution, and the result was discarded.`) : '')
      + (b.samples < 10000 ? t(` Para resultados definitivos, recomendam-se 10.000 subamostras ${ref('hair2021', '65')}.`, ` For final results, 10,000 subsamples are recommended ${ref('hair2021', '65')}.`) : '')
    : t('A significância estatística não foi avaliada, porque não há resultado de bootstrapping válido para este modelo. Os coeficientes apresentados descrevem a amostra e não permitem inferência sobre as hipóteses.', 'Statistical significance was not assessed, because there is no valid bootstrapping result for this model. The coefficients presented describe the sample and do not allow inference about the hypotheses.'))

  // ----------------------------------- roteiro: só as etapas que este modelo tem
  const chained = spec.paths.some(([a, m]) => !terms.has(a) && spec.paths.some(([c]) => c === m))
  h2('etapas', t('Etapas da avaliação', 'Stages of the assessment'))
  say(t(`A avaliação segue a sequência descrita por ${k.inline('hair2021')}, na qual cada etapa pressupõe a adequação da anterior: examina-se primeiro o modelo de mensuração e, em seguida, o modelo estrutural. O ${see('etapas')} resume as etapas aplicáveis a este modelo, as medidas e os critérios adotados.`,
    `The assessment follows the sequence described by ${k.inline('hair2021')}, in which each stage presupposes the adequacy of the previous one: the measurement model is examined first and then the structural model. ${see('etapas')} summarizes the stages applicable to this model, the measures and the criteria adopted.`))
  const [first_, second_, other_] = [t('Mensuração', 'Measurement'), t('Estrutural', 'Structural'), t('Complementar', 'Complementary')]
  const crit = t(`p < ${f(alpha, 2)}; IC sem o zero`, `p < ${f(alpha, 2)}; CI excluding zero`)
  const steps: string[][] = [
    ...(reflective.length ? [
      [first_, t('Confiabilidade do indicador', 'Indicator reliability'), t('Carga', 'Loading'), t('≥ 0,708', '≥ 0.708')],
      [first_, t('Consistência interna', 'Internal consistency'), t('α, ρA e ρC', 'α, ρA and ρC'), t('0,70 a 0,95', '0.70 to 0.95')],
      [first_, t('Validade convergente', 'Convergent validity'), 'AVE', t('≥ 0,50', '≥ 0.50')],
      ...(reflective.length > 1 ? [[first_, t('Validade discriminante', 'Discriminant validity'), 'HTMT', t('< 0,85 ou < 0,90', '< 0.85 or < 0.90')]] : []),
    ] : []),
    ...(formative.length ? [
      [first_, t('Validade convergente (formativa)', 'Convergent validity (formative)'), t('Análise de redundância', 'Redundancy analysis'), t('β ≥ 0,70', 'β ≥ 0.70')],
      [first_, t('Colinearidade dos indicadores', 'Collinearity of the indicators'), 'VIF', '< 5'],
      [first_, t('Contribuição dos indicadores', 'Contribution of the indicators'), t('Peso e carga', 'Weight and loading'), t('peso significativo ou carga ≥ 0,50', 'significant weight or loading ≥ 0.50')],
    ] : []),
    [second_, t('Colinearidade dos preditores', 'Collinearity of the predictors'), 'VIF', '< 5'],
    [second_, t('Significância e relevância', 'Significance and relevance'), t('β e bootstrapping', 'β and bootstrapping'), crit],
    [second_, t('Poder explicativo', 'Explanatory power'), t('R² e f²', 'R² and f²'), t('conforme a área; f² ≥ 0,02', 'depends on the field; f² ≥ 0.02')],
    [second_, t('Poder preditivo', 'Predictive power'), 'PLSpredict', t('Q²predict > 0; erro menor que o do LM', 'Q²predict > 0; error below that of the LM')],
    ...(chained ? [[second_, t('Mediação', 'Mediation'), t('Efeito indireto', 'Indirect effect'), crit]] : []),
    ...(terms.size ? [[second_, t('Moderação', 'Moderation'), t('Termo de interação', 'Interaction term'), crit]] : []),
    ...(sec('fit') ? [[other_, t('Ajuste aproximado', 'Approximate fit'), 'SRMR', t('≤ 0,08', '≤ 0.08')]] : []),
    ...(sec('bias') ? [[other_, t('Viés do método comum', 'Common method bias'), t('VIF de colinearidade completa', 'Full collinearity VIF'), t('≤ 3,3', '≤ 3.3')]] : []),
  ]
  show('etapas', { corner: t('Modelo', 'Model'), columns: [t('Etapa', 'Stage'), t('Medida', 'Measure'), t('Critério', 'Criterion')], rows: steps.map(([a, ...c]) => ({ head: a, cells: c.map((v) => ({ v })) })) }, t('Etapas, medidas e critérios da avaliação', 'Stages, measures and criteria of the assessment'))

  // ============================================================== 2 Mensuração
  const measurement = t('Mensuração', 'Measurement')
  h1('mensuracao', t('Modelo de mensuração', 'Measurement model'))
  say(explain('measurement'))
  if (reflective.length) say(explain('reflective'))
  const relTables = [sec('reliability')?.tables[0], sec('dimensions')?.tables.find((x) => x.columns.includes('ρC'))]
  const rel = relTables.flatMap((tb) => (tb?.rows ?? []).filter((r) => typeof r.cells[2].v === 'number').map((r) => ({ name: r.head, alpha: number(r.cells[0].v), rhoA: number(r.cells[1].v), rhoC: number(r.cells[2].v), ave: number(r.cells[3].v), rs: r.cells[2].status, as: r.cells[3].status })))
  const loadings = [sec('loadings')?.tables[0], sec('dimensions')?.tables[0]].flatMap((tb) => (tb?.rows ?? []).filter((r) => r.cells[2].status).map((r) => ({ name: r.head, owner: String(r.cells[0].v), v: number(r.cells[2].v), status: r.cells[2].status })))
  if (loadings.length) {
    h2('cargas', t('Confiabilidade dos indicadores', 'Indicator reliability'))
    say(explain('loading'))
    const [weak, low] = [loadings.filter((x) => x.status === 'warn'), loadings.filter((x) => x.status === 'bad')]
    // Carga negativa e forte não é item fraco: é item no sentido contrário ao dos demais.
    const [poor, turned] = [low.filter((x) => (x.v ?? 0) > -0.4), low.filter((x) => (x.v ?? 0) <= -0.4)]
    const good = loadings.length - weak.length - low.length
    const each = (v: typeof loadings) => list(v.map((x) => t(`${x.name}, de ${x.owner} (${near(x.v, 0.708)})`, `${x.name}, of ${x.owner} (${near(x.v, 0.708)})`)).map((x) => x.replaceAll(', ', '\u0003'))).replaceAll('\u0003', ', ')
    say(
      t(`As cargas ${ranged(loadings.map((x) => x.v))} (${see('loadings')}).`, `The loadings ${ranged(loadings.map((x) => x.v))} (${see('loadings')}).`),
      !weak.length && !low.length ? t('Todos os indicadores atenderam ao critério, o que sustenta a confiabilidade individual.', 'All indicators met the criterion, which supports individual reliability.')
        : t(`O critério de 0,708 foi atendido por ${n(good)} dos ${n(loadings.length)} indicadores.`, `The criterion of 0.708 was met by ${n(good)} of the ${n(loadings.length)} indicators.`),
    )
    if (weak.length) {
      const owners = [...new Set(weak.map((x) => x.owner))]
      const short = owners.filter((o) => { const r = rel.find((x) => x.name === o); return !!r && ((r.ave ?? 1) < 0.5 || (r.rhoC ?? 1) < 0.7) })
      const fine = owners.filter((o) => !short.includes(o))
      say(
        t(`${s(weak.length, 'Situou-se', 'Situaram-se')} entre 0,40 e 0,708: ${each(weak)}. Nesse intervalo, a exclusão do indicador é indicada apenas quando eleva a consistência interna ou a AVE do constructo acima do mínimo recomendado, sem prejuízo da validade de conteúdo ${ref('hair2021', '77')}.`, `Between 0.40 and 0.708 ${s(weak.length, 'was', 'were')}: ${each(weak)}. In this range, removal of the indicator is indicated only when it raises the internal consistency or the AVE of the construct above the recommended minimum, without harming content validity ${ref('hair2021', '77')}.`),
        fine.length ? t(`Em ${list(fine)}, a confiabilidade composta e a AVE já atendem aos critérios, o que permite manter ${s(weak.filter((x) => fine.includes(x.owner)).length, 'o indicador', 'os indicadores')}.`, `In ${list(fine)}, composite reliability and the AVE already meet the criteria, which allows ${s(weak.filter((x) => fine.includes(x.owner)).length, 'the indicator', 'the indicators')} to be retained.`) : '',
        short.length ? t(`Em ${list(short)}, ao menos uma dessas medidas é inferior ao mínimo, e a exclusão deve ser examinada.`, `In ${list(short)}, at least one of these measures is below the minimum, and removal should be examined.`) : '',
      )
    }
    if (turned.length) say(t(`${s(turned.length, 'Teve carga negativa', 'Tiveram carga negativa')} ${each(turned)}, padrão compatível com item de sentido contrário ao dos demais do constructo. A codificação das respostas deve ser verificada antes de qualquer exclusão.`, `${s(turned.length, 'A negative loading was', 'Negative loadings were')} found for ${each(turned)}, a pattern compatible with an item worded in the opposite direction to the others in the construct. The coding of the responses should be verified before any removal.`))
    if (poor.length) say(t(`${s(poor.length, 'Ficou', 'Ficaram')} abaixo de 0,40: ${each(poor)}. Recomenda-se a exclusão de indicadores nessa condição, com reestimação do modelo ${ref('hair2021', '77')}.`, `Below 0.40 ${s(poor.length, 'was', 'were')}: ${each(poor)}. Removal of indicators in this condition is recommended, with re-estimation of the model ${ref('hair2021', '77')}.`))
    const source = (tb: Table | undefined) => tb?.rows.map((r) => ({ ...r, cells: r.cells.slice(0, 3) })) ?? []
    show('loadings', { corner: t('Indicador', 'Indicator'), columns: [t('Constructo', 'Construct'), t('Mensuração', 'Measurement'), t('Carga', 'Loading')], rows: [...source(sec('loadings')?.tables[0]), ...source(sec('dimensions')?.tables[0])] }, t('Cargas dos indicadores', 'Indicator loadings'))
    checks.push({ step: measurement, what: t('Cargas dos indicadores', 'Indicator loadings'), found: t(`${good} de ${loadings.length} iguais ou superiores a 0,708`, `${good} of ${loadings.length} at 0.708 or above`), grade: worst(loadings.map((x) => x.status)) })
  }

  if (rel.length) {
    h2('confiabilidade', t('Consistência interna', 'Internal consistency'))
    say(explain('consistency', 'alpha'))
    say(explain('composite'))
    const named = (v: typeof rel, key: 'alpha' | 'rhoC' | 'ave', cut: number) => list(v.map((x) => `${x.name} (${near(x[key], cut)})`))
    const low = rel.filter((x) => (x.rhoC ?? 1) < 0.7)
    const high = rel.filter((x) => (x.rhoC ?? 0) > 0.95)
    const odd = rel.filter((x) => x.rhoA !== null && (x.rhoA < 0 || x.rhoA > 1))
    const lowAlpha = rel.filter((x) => (x.alpha ?? 1) < 0.7 && !low.includes(x))
    say(
      rel.length === 1 ? t(`O alfa de Cronbach foi de ${f(rel[0].alpha)}, o ρA, de ${f(rel[0].rhoA)}, e a confiabilidade composta (ρC), de ${f(rel[0].rhoC)} (${see('reliability')}).`, `Cronbach’s alpha was ${f(rel[0].alpha)}, ρA was ${f(rel[0].rhoA)}, and composite reliability (ρC) was ${f(rel[0].rhoC)} (${see('reliability')}).`)
        : t(`O alfa de Cronbach variou de ${span(rel.map((x) => x.alpha))}; o ρA, de ${span(rel.map((x) => x.rhoA))}; e a confiabilidade composta (ρC), de ${span(rel.map((x) => x.rhoC))} (${see('reliability')}).`, `Cronbach’s alpha ranged from ${span(rel.map((x) => x.alpha))}; ρA, from ${span(rel.map((x) => x.rhoA))}; and composite reliability (ρC), from ${span(rel.map((x) => x.rhoC))} (${see('reliability')}).`),
      low.length ? t(`A confiabilidade composta foi inferior a 0,70 em ${named(low, 'rhoC', 0.7)}. ${low.every((x) => (x.rhoC ?? 0) >= 0.6) ? 'Valores entre 0,60 e 0,70 são aceitáveis apenas em pesquisa exploratória.' : 'Valores inferiores a 0,60 indicam consistência interna insuficiente.'}`, `Composite reliability was below 0.70 in ${named(low, 'rhoC', 0.7)}. ${low.every((x) => (x.rhoC ?? 0) >= 0.6) ? 'Values between 0.60 and 0.70 are acceptable only in exploratory research.' : 'Values below 0.60 indicate insufficient internal consistency.'}`)
        : t(`${rel.length === 1 ? 'O constructo atingiu' : 'Todos os constructos atingiram'} o mínimo de 0,70 na confiabilidade composta.`, `${rel.length === 1 ? 'The construct' : 'All constructs'} reached the minimum of 0.70 in composite reliability.`),
      lowAlpha.length ? t(`O alfa foi inferior a 0,70 em ${named(lowAlpha, 'alpha', 0.7)}; como o coeficiente tende a subestimar a confiabilidade e o ρC atende ao critério, a consistência interna foi considerada satisfatória.`, `Alpha was below 0.70 in ${named(lowAlpha, 'alpha', 0.7)}; as the coefficient tends to underestimate reliability and ρC meets the criterion, internal consistency was considered satisfactory.`) : '',
      odd.length ? t(`O ρA situou-se fora do intervalo admissível, de 0 a 1, em ${list(odd.map((x) => `${x.name} (${f(x.rhoA)})`))} e não é interpretável, o que costuma ocorrer com indicadores fracamente correlacionados entre si.`, `ρA fell outside the admissible range, from 0 to 1, in ${list(odd.map((x) => `${x.name} (${f(x.rhoA)})`))} and cannot be interpreted, which tends to occur with indicators that are weakly correlated with one another.`) : '',
      high.length ? t(`O ρC excedeu 0,95 em ${named(high, 'rhoC', 0.95)}, o que sugere redundância de conteúdo entre os indicadores.`, `ρC exceeded 0.95 in ${named(high, 'rhoC', 0.95)}, which suggests content redundancy among the indicators.`) : '',
    )
    show('reliability', { corner: t('Constructo', 'Construct'), columns: [t('Alfa de Cronbach', 'Cronbach’s alpha'), 'ρA', 'ρC', 'AVE'], rows: relTables.flatMap((tb) => (tb?.rows ?? []).filter((r) => typeof r.cells[2].v === 'number').map((r) => ({ head: r.head, cells: r.cells.slice(0, 4) }))) }, t('Consistência interna e validade convergente', 'Internal consistency and convergent validity'))
    h2('convergente', t('Validade convergente', 'Convergent validity'))
    say(explain('convergent'))
    const thin = rel.filter((x) => x.as === 'bad')
    say(
      t(`A AVE ${ranged(rel.map((x) => x.ave), 3, true)} (${see('reliability')}).`, `The AVE ${ranged(rel.map((x) => x.ave), 3, true)} (${see('reliability')}).`),
      thin.length ? t(`O mínimo de 0,50 não foi atingido por ${named(thin, 'ave', 0.5)}. ${s(thin.length, 'Nesse constructo', 'Nesses constructos')}, a variância do erro supera a variância explicada nos indicadores, e a validade convergente não foi sustentada.`, `The minimum of 0.50 was not reached by ${named(thin, 'ave', 0.5)}. In ${s(thin.length, 'this construct', 'these constructs')}, the error variance exceeds the variance explained in the indicators, and convergent validity was not supported.`)
        : t(`A validade convergente foi sustentada em ${rel.length === 1 ? L(reflective[0].id) : rel.length === 2 ? 'ambos os constructos' : rel.length === 3 ? 'todos os constructos' : `todos os ${n(rel.length)} constructos`}.`, `Convergent validity was supported in ${rel.length === 1 ? L(reflective[0].id) : rel.length === 2 ? 'both constructs' : `all ${n(rel.length)} constructs`}.`),
    )
    checks.push(
      { step: measurement, what: t('Confiabilidade composta', 'Composite reliability'), found: span(rel.map((x) => x.rhoC)), grade: worst(rel.map((x) => x.rs)) },
      { step: measurement, what: t('Validade convergente (AVE)', 'Convergent validity (AVE)'), found: span(rel.map((x) => x.ave)), grade: worst(rel.map((x) => x.as)) })
  }

  const matrix = (id: string) => {
    const tb = sec(id)?.tables.find((y) => y.title === 'HTMT')
    return { tb, pairs: (tb?.rows ?? []).flatMap((r) => r.cells.map((c, i) => ({ a: r.head, b: tb!.columns[i], v: number(c.v), status: c.status }))).filter((y) => y.v !== null) }
  }
  const [disc, dimDisc] = [matrix('discriminant'), matrix('dimensions')]
  const pairs = [...disc.pairs, ...dimDisc.pairs].sort((x, y) => y.v! - x.v!)
  /** Par de constructos sem validade discriminante, com o HTMT. */
  const blur = (a: string, c: string) => pairs.find((x) => x.status === 'bad' && [L(a), L(c)].includes(x.a) && [L(a), L(c)].includes(x.b))
  if (pairs.length) {
    h2('discriminante', t('Validade discriminante', 'Discriminant validity'))
    say(explain('discriminant'))
    const [mid, over] = [pairs.filter((x) => x.status === 'warn'), pairs.filter((x) => x.status === 'bad')]
    const each = (v: typeof pairs) => v.map((x) => t(`${x.b} e ${x.a} (${near(x.v, x.status === 'bad' ? 0.9 : 0.85)})`, `${x.b} and ${x.a} (${near(x.v, x.status === 'bad' ? 0.9 : 0.85)})`)).join('; ')
    const tests = (b?.htmt ?? []).filter((r) => [r.from, r.to].every((id) => reflective.some((c) => c.id === id)))
    const bounds = tests.map((r) => ({ pair: t(`${L(r.from)} e ${L(r.to)}`, `${L(r.from)} and ${L(r.to)}`), v: r.upper ?? r.stat.high }))
    const loose = bounds.filter((x) => x.v >= 0.9)
    const keys = [...(disc.pairs.length ? ['htmt'] : []), ...(dimDisc.pairs.length ? ['htmt2'] : [])]
    say(
      pairs.length === 1 ? t(`O HTMT entre ${pairs[0].b} e ${pairs[0].a} foi de ${near(pairs[0].v, 0.85)} (${see(...keys)}).`, `The HTMT between ${pairs[0].b} and ${pairs[0].a} was ${near(pairs[0].v, 0.85)} (${see(...keys)}).`)
        : t(`Nos ${n(pairs.length)} pares de constructos, o HTMT variou de ${span(pairs.map((x) => x.v))}, com o maior valor entre ${pairs[0].b} e ${pairs[0].a} (${see(...keys)}).`, `Across the ${n(pairs.length)} pairs of constructs, the HTMT ranged from ${span(pairs.map((x) => x.v))}, with the highest value between ${pairs[0].b} and ${pairs[0].a} (${see(...keys)}).`),
      !mid.length && !over.length ? t(`${pairs.length === 1 ? 'O valor é inferior' : 'Todos os valores são inferiores'} a 0,85${loose.length ? '' : ', o que sustenta a validade discriminante'}.`, `${pairs.length === 1 ? 'The value is' : 'All values are'} below 0.85${loose.length ? '' : ', which supports discriminant validity'}.`) : '',
      mid.length ? t(`${s(mid.length, 'Situou-se', 'Situaram-se')} entre 0,85 e 0,90: ${each(mid)}. ${s(mid.length, 'O valor é aceitável', 'Esses valores são aceitáveis')} somente se os constructos forem conceitualmente próximos.`, `Between 0.85 and 0.90 ${s(mid.length, 'was', 'were')}: ${each(mid)}. ${s(mid.length, 'The value is', 'These values are')} acceptable only if the constructs are conceptually similar.`) : '',
      over.length ? t(`${s(over.length, 'Foi igual ou superior', 'Foram iguais ou superiores')} a 0,90: ${each(over)}. A validade discriminante não foi sustentada ${s(over.length, 'nesse par', 'nesses pares')}: os constructos não se distinguem empiricamente, e os coeficientes atribuídos a um podem refletir o outro.`, `${s(over.length, 'A value of 0.90 or above was', 'Values of 0.90 or above were')} found for: ${each(over)}. Discriminant validity was not supported for ${s(over.length, 'this pair', 'these pairs')}: the constructs are not empirically distinct, and the coefficients attributed to one may reflect the other.`) : '',
    )
    if (bounds.length) {
      const limit = Math.max(...bounds.map((x) => x.v))
      say(loose.length
        ? t(`${over.length ? 'No teste por bootstrapping' : 'No teste por bootstrapping, porém'}, o limite superior unicaudal de ${f(100 * (1 - alpha), 0)}% do HTMT foi igual ou superior a 0,90 em ${loose.map((x) => `${x.pair} (${near(x.v, 0.9)})`).join('; ')}. Para ${s(loose.length, 'esse par', 'esses pares')}, não se rejeita a hipótese de falta de validade discriminante ${ref('hair2021', '79')}${over.length ? '' : ', e a evidência de distinção é insuficiente'}.`, `In the bootstrap test, ${over.length ? '' : 'however, '}the one-tailed ${f(100 * (1 - alpha), 0)}% upper bound of the HTMT was 0.90 or above for ${loose.map((x) => `${x.pair} (${near(x.v, 0.9)})`).join('; ')}. For ${s(loose.length, 'this pair', 'these pairs')}, the hypothesis of a lack of discriminant validity is not rejected ${ref('hair2021', '79')}${over.length ? '' : ', and the evidence of distinctness is insufficient'}.`)
        : t(`No teste por bootstrapping, o limite superior unicaudal de ${f(100 * (1 - alpha), 0)}% do HTMT foi inferior a ${limit < 0.85 ? '0,85' : '0,90'} em ${bounds.length === 1 ? 'todas as condições avaliadas' : 'todos os pares'}, com máximo de ${near(limit, limit < 0.85 ? 0.85 : 0.9)}, o que corrobora o resultado ${ref('hair2021', '79')}.`, `In the bootstrap test, the one-tailed ${f(100 * (1 - alpha), 0)}% upper bound of the HTMT was below ${limit < 0.85 ? '0.85' : '0.90'} for ${bounds.length === 1 ? 'the pair' : 'all pairs'}, with a maximum of ${near(limit, limit < 0.85 ? 0.85 : 0.9)}, which corroborates the result ${ref('hair2021', '79')}.`))
    }
    if (disc.pairs.length) show('htmt', { ...disc.tb!, title: undefined, corner: t('Constructo', 'Construct'), note: undefined }, 'HTMT')
    if (dimDisc.pairs.length) show('htmt2', { ...dimDisc.tb!, title: undefined, corner: t('Dimensão', 'Dimension'), note: undefined }, t('HTMT das dimensões', 'HTMT of the dimensions'))
    checks.push({ step: measurement, what: t('Validade discriminante (HTMT)', 'Discriminant validity (HTMT)'), found: t(`máximo de ${near(pairs[0].v, 0.85)}`, `maximum of ${near(pairs[0].v, 0.85)}`), grade: worst([...pairs.map((x) => x.status), ...(loose.length ? ['warn' as const] : [])]) })
  }

  if (formative.length) {
    h2('formativos', t('Constructos formativos', 'Formative constructs'))
    const mine = new Set(formative.map((c) => L(c.id)))
    say(t(`${s(mine.size, 'Foi especificado como formativo', 'Foram especificados como formativos')} ${list([...mine])}.`, `${list([...mine])} ${s(mine.size, 'was specified as formative', 'were specified as formative')}.`), explain('formative'))
    say(explain('redundancy'))
    const red = sec('redundancy')
    const reach = red?.tables[0].rows.find((r) => [...mine].some((m) => r.head.startsWith(`${m} → `)))
    const wide = number(reach?.cells[0].v)
    const tested = reach ? [...mine].find((m) => reach.head.startsWith(`${m} → `))! : ''
    say(reach && wide !== null
      ? t(`Para ${tested}, o coeficiente do caminho ${reach.head} foi de ${near(wide, 0.7)}. ${wide >= 0.7 ? 'A validade convergente foi sustentada.' : 'O valor é inferior a 0,70, o que indica cobertura insuficiente do conceito pelos indicadores formativos.'}`, `For ${tested}, the coefficient of the path ${reach.head} was ${near(wide, 0.7)}. ${wide >= 0.7 ? 'Convergent validity was supported.' : 'The value is below 0.70, which indicates insufficient coverage of the concept by the formative indicators.'}`)
        + (mine.size > 1 ? t(` A análise não foi realizada para ${list([...mine].filter((m) => m !== tested))}.`, ` The analysis was not performed for ${list([...mine].filter((m) => m !== tested))}.`) : '')
      : t('A análise de redundância não foi realizada, pois requer uma medida global do conceito, prevista no instrumento de coleta. A validade convergente, portanto, não foi avaliada empiricamente e se apoia na fundamentação teórica dos indicadores.', 'Redundancy analysis was not performed, because it requires a global measure of the concept, planned in the data collection instrument. Convergent validity was therefore not empirically assessed and rests on the theoretical foundation of the indicators.'))
    const vifs = [
      ...(sec('vif')?.tables[1].rows ?? []).filter((r) => mine.has(String(r.cells[0].v)) && r.cells[1].status).map((r) => ({ name: r.head, v: number(r.cells[1].v), status: r.cells[1].status })),
      ...(sec('dimensions')?.tables[0].rows ?? []).filter((r) => mine.has(String(r.cells[0].v)) && r.cells[4].status).map((r) => ({ name: r.head, v: number(r.cells[4].v), status: r.cells[4].status })),
    ]
    const tooHigh = vifs.filter((x) => x.status === 'bad')
    const watch = vifs.filter((x) => x.status === 'warn')
    if (vifs.length) {
      say(explain('vif'))
      say(
        t(`Entre os indicadores formativos, os valores de VIF ${ranged(vifs.map((x) => x.v))}.`, `Among the formative indicators, the VIF values ${ranged(vifs.map((x) => x.v))}.`),
        tooHigh.length ? t(`Há colinearidade crítica em ${list(tooHigh.map((x) => `${x.name} (${near(x.v, 5)})`))}, e os respectivos pesos não são interpretáveis isoladamente.`, `There is critical collinearity in ${list(tooHigh.map((x) => `${x.name} (${near(x.v, 5)})`))}, and the respective weights cannot be interpreted in isolation.`) : t('Nenhum indicador atingiu o limite crítico de 5.', 'No indicator reached the critical limit of 5.'),
        watch.length ? t(`Situaram-se entre 3 e 5: ${list(watch.map((x) => `${x.name} (${near(x.v, 3)})`))}.`, `Between 3 and 5 were: ${list(watch.map((x) => `${x.name} (${near(x.v, 3)})`))}.`) : '',
      )
    }
    say(explain('weight'))
    const owners = new Map(formative.flatMap((c) => c.items.map((x) => [x, c.id] as const)))
    const pair = (r: { from: string; to: string }) => (owners.has(r.from) ? r.from : r.to)
    const weights = (b?.weights ?? []).filter((r) => owners.has(pair(r)))
    const loadingOf = (item: string) => b?.loadings.find((r) => r.from === item || r.to === item)?.stat
    const mineRows = weights.map((r) => ({ item: pair(r), name: `${L(pair(r))} (${L(owners.get(pair(r))!)})`, w: r.stat, l: loadingOf(pair(r)) }))
    const not = mineRows.filter((r) => !significant(r.w, alpha))
    const stays = not.filter((r) => r.l && Math.abs(r.l.original) >= 0.5 && significant(r.l, alpha))
    const goes = not.filter((r) => r.l && !stays.includes(r))
    if (!weights.length) say(t('A significância dos pesos não foi avaliada, por não haver resultado de bootstrapping para esses indicadores.', 'The significance of the weights was not assessed, because there is no bootstrapping result for these indicators.'))
    else {
      const each = (v: typeof mineRows) => list(v.map((r) => t(`${r.name} (peso = ${f(r.w.original)}; ${pv(r.w.p)}; carga = ${f(r.l?.original)})`, `${r.name} (weight = ${f(r.w.original)}; ${pv(r.w.p)}; loading = ${f(r.l?.original)})`).replaceAll(',', '\u0003'))).replaceAll('\u0003', ',')
      say(
        not.length ? t(`Dos ${n(mineRows.length)} pesos, ${n(mineRows.length - not.length)} ${s(mineRows.length - not.length, 'foi significativo', 'foram significativos')} (${see('pesos')}).`, `Of the ${n(mineRows.length)} weights, ${n(mineRows.length - not.length)} ${s(mineRows.length - not.length, 'was', 'were')} significant (${see('pesos')}).`) : t(`Todos os ${n(mineRows.length)} pesos foram significativos (${see('pesos')}).`, `All ${n(mineRows.length)} weights were significant (${see('pesos')}).`),
        stays.length ? t(`A manutenção se justifica pela contribuição absoluta em ${each(stays)}.`, `Retention is justified by the absolute contribution in ${each(stays)}.`) : '',
        goes.length ? t(`O critério de contribuição absoluta não foi atendido por ${each(goes)}; a manutenção requer justificativa teórica.`, `The criterion of absolute contribution was not met by ${each(goes)}; retention requires theoretical justification.`) : '',
      )
      tab('pesos', t('Pesos e cargas dos indicadores formativos', 'Weights and loadings of the formative indicators'), t('Indicador', 'Indicator'), [t('Peso', 'Weight'), 't', t('Valor-p', 'p-value'), inferior('low'), inferior('high'), t('Carga', 'Loading'), t('Valor-p da carga', 'p-value of the loading')],
        mineRows.map((r): Line => [r.name, r.w.original, { v: r.w.t, digits: 2 }, { p: r.w.p }, r.w.low, r.w.high, r.l?.original ?? null, { p: r.l?.p ?? null }]))
    }
    checks.push({ step: measurement, what: t('Validade convergente formativa', 'Formative convergent validity'), ...(wide === null ? { found: t('não avaliada', 'not assessed'), grade: 'none' as const } : { found: near(wide, 0.7), grade: wide >= 0.7 ? 'ok' as const : 'bad' as const }) })
    checks.push({ step: measurement, what: t('Indicadores formativos', 'Formative indicators'), found: !weights.length ? t('pesos não testados', 'weights not tested') : t(`${mineRows.length - not.length} de ${mineRows.length} pesos significativos`, `${mineRows.length - not.length} of ${mineRows.length} weights significant`), grade: tooHigh.length ? 'bad' : !weights.length ? 'none' : goes.length ? 'warn' : 'ok' })
  }
  if (single.length) {
    h2('unico', t('Constructos de item único', 'Single-item constructs'))
    say(t(`${list(single.map((c) => L(c.id)))} ${s(single.length, 'foi medido', 'foram medidos, cada um,')} por um único indicador. Nessa condição, a carga é igual a 1 por definição, e a confiabilidade e a validade convergente não podem ser estimadas.`, `${list(single.map((c) => L(c.id)))} ${s(single.length, 'was measured by a single indicator', 'were each measured by a single indicator')}. In this condition, the loading equals 1 by definition, and reliability and convergent validity cannot be estimated.`))
  }
  const lower = (v: string) => (/^\p{Lu}\p{Ll}/u.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v)
  const stage = checks.filter((c) => c.step === measurement)
  const failing = stage.filter((c) => c.grade === 'bad')
  const partial = stage.filter((c) => c.grade === 'warn')
  const unseen = stage.filter((c) => c.grade === 'none')
  if (stage.length) {
    h2('sintese-mensuracao', t('Síntese da mensuração', 'Summary of the measurement'))
    say(
      failing.length
        ? t(`O modelo de mensuração não atendeu aos critérios relativos a: ${list(failing.map((c) => lower(c.what)))}. As relações estruturais dependem dessas medidas, e a sua interpretação fica condicionada a essa limitação.`, `The measurement model did not meet the criteria concerning: ${list(failing.map((c) => lower(c.what)))}. The structural relationships depend on these measures, and their interpretation is conditional on this limitation.`)
        : partial.length || unseen.length ? t('O modelo de mensuração atendeu aos critérios essenciais, o que permite prosseguir para a avaliação do modelo estrutural.', 'The measurement model met the essential criteria, which allows proceeding to the assessment of the structural model.')
          : t('O modelo de mensuração atendeu a todos os critérios avaliados, o que permite prosseguir para a avaliação do modelo estrutural.', 'The measurement model met all the criteria assessed, which allows proceeding to the assessment of the structural model.'),
      partial.length ? t(`Há ressalvas quanto a: ${list(partial.map((c) => lower(c.what)))}.`, `There are caveats concerning: ${list(partial.map((c) => lower(c.what)))}.`) : '',
      unseen.length ? t(`Não foi avaliado: ${list(unseen.map((c) => lower(c.what)))}.`, `Not assessed: ${list(unseen.map((c) => lower(c.what)))}.`) : '',
    )
  }

  // ============================================================== 3 Estrutural
  const structural = t('Estrutural', 'Structural')
  h1('estrutural', t('Modelo estrutural', 'Structural model'))
  say(explain('structural'))
  h2('colinearidade', t('Colinearidade entre os preditores', 'Collinearity among the predictors'))
  const inner = (sec('vif')?.tables[0].rows ?? []).map((r) => ({ name: r.head, v: number(r.cells[0].v), status: r.cells[0].status })).filter((x) => x.v !== null)
  const shared = endogenous.filter((id) => spec.paths.filter(([, c]) => c === id).length > 1)
  say(told.has('vif') ? t('O critério aplicado aos indicadores formativos é estendido aos preditores de cada constructo endógeno.', 'The criterion applied to the formative indicators is extended to the predictors of each endogenous construct.') : explain('vif'))
  if (!shared.length) say(t('Cada constructo endógeno do modelo tem um único preditor, de modo que não há colinearidade a avaliar.', 'Each endogenous construct in the model has a single predictor, so there is no collinearity to assess.'))
  else {
    const [tight, risky] = [inner.filter((x) => x.status === 'bad'), inner.filter((x) => x.status === 'warn')]
    const each = (v: typeof inner, cut: number) => list(v.map((x) => `${x.name} (${near(x.v, cut)})`))
    say(
      t(`Os valores de VIF ${ranged(inner.map((x) => x.v))} (${see('vif')}).`, `The VIF values ${ranged(inner.map((x) => x.v))} (${see('vif')}).`),
      tight.length ? t(`Há colinearidade crítica em ${each(tight, 5)}, e os respectivos coeficientes não devem ser interpretados isoladamente.`, `There is critical collinearity in ${each(tight, 5)}, and the respective coefficients should not be interpreted in isolation.`) : '',
      risky.length ? t(`${s(risky.length, 'Situou-se', 'Situaram-se')} entre 3 e 5, faixa em geral tolerável: ${each(risky, 3)}.`, `Between 3 and 5, a generally tolerable range, ${s(risky.length, 'was', 'were')}: ${each(risky, 3)}.`) : '',
      !tight.length && !risky.length ? t('Todos são inferiores a 3, sem indicação de colinearidade.', 'All are below 3, with no indication of collinearity.') : '',
    )
    tab('vif', t('Colinearidade entre os preditores', 'Collinearity among the predictors'), t('Relação', 'Relationship'), ['VIF'], inner.map((x): Line => [x.name, { v: x.v, status: x.status }]))
  }
  checks.push({ step: structural, what: t('Colinearidade (VIF)', 'Collinearity (VIF)'), found: shared.length ? span(inner.map((x) => x.v)) : t('não se aplica', 'not applicable'), grade: shared.length ? worst(inner.map((x) => x.status)) : 'info' })

  // ---- hipóteses, na ordem em que o texto as apresenta: por constructo endógeno e, ao final, as interações
  const row = (a: string, c: string): Stat | undefined => b?.paths.find((r) => r.from === a && r.to === c)?.stat
  const f2Of = (a: string, c: string) => number(e.f2[at(a)]?.[at(c)])
  const crossed = (x: { low: number; high: number }) => x.low <= 0 && x.high >= 0
  type Decision = 'yes' | 'no' | 'edge' | 'none'
  const decide = (x: Stat | undefined): Decision => (!x || x.p === null ? 'none' : significant(x, alpha) === crossed(x) ? 'edge' : significant(x, alpha) ? 'yes' : 'no')
  const word: Record<Decision, string> = { yes: t('apoiada', 'supported'), no: t('não apoiada', 'not supported'), edge: t('inconclusiva', 'inconclusive'), none: t('não testada', 'not tested') }
  const ordered = [...endogenous.flatMap((to) => direct.filter(([, c]) => c === to)), ...spec.paths.filter(([a]) => terms.has(a))]
  const all = ordered.map(([a, c], i) => ({ a, c, code: `H${i + 1}`, v: e.paths[at(a)][at(c)] ?? 0, stat: row(a, c), d: decide(row(a, c)), f2: f2Of(a, c) }))
  type Hypothesis = (typeof all)[number]
  const yes = all.filter((x) => x.d === 'yes')
  h2('hipoteses', t('Relações estruturais e teste das hipóteses', 'Structural relationships and hypothesis testing'))
  say(explain('path'))
  say(
    all.length === 1 ? t('A relação do modelo corresponde a uma hipótese, designada H1.', 'The relationship in the model corresponds to one hypothesis, designated H1.') : t(`As ${n(all.length)} relações do modelo correspondem às hipóteses H1 ${all.length === 2 ? 'e' : 'a'} H${all.length}.`, `The ${n(all.length)} relationships in the model correspond to hypotheses H1 ${all.length === 2 ? 'and' : 'to'} H${all.length}.`),
    b ? t(`Considerou-se apoiada a hipótese cujo coeficiente difere significativamente de zero (p < ${f(alpha, 2)} e intervalo de confiança que não contém o zero). ${yes.length === all.length ? all.length === 2 ? 'Ambas as hipóteses foram apoiadas' : s(all.length, 'A hipótese foi apoiada', `Todas as ${n(all.length)} hipóteses foram apoiadas`) : !yes.length ? s(all.length, 'A hipótese não foi apoiada', `Nenhuma das ${n(all.length)} hipóteses foi apoiada`) : `${s(yes.length, 'Foi apoiada', 'Foram apoiadas')} ${n(yes.length)} das ${n(all.length)} hipóteses`} (${see('hipoteses')}). A coerência entre o sinal de cada coeficiente e a direção prevista pela teoria deve ser verificada, pois um efeito significativo de sinal contrário ao previsto não apoia a hipótese.`,
      `A hypothesis was considered supported when its coefficient differs significantly from zero (p < ${f(alpha, 2)} and a confidence interval that does not contain zero). ${yes.length === all.length ? all.length === 2 ? 'Both hypotheses were supported' : s(all.length, 'The hypothesis was supported', `All ${n(all.length)} hypotheses were supported`) : !yes.length ? all.length === 2 ? 'Neither hypothesis was supported' : s(all.length, 'The hypothesis was not supported', `None of the ${n(all.length)} hypotheses was supported`) : `Of the ${n(all.length)} hypotheses, ${n(yes.length)} ${s(yes.length, 'was', 'were')} supported`} (${see('hipoteses')}). The consistency between the sign of each coefficient and the direction predicted by theory must be verified, because a significant effect with a sign opposite to that predicted does not support the hypothesis.`)
      : t(`Na ausência do bootstrapping, os coeficientes da ${see('hipoteses')} têm caráter descritivo.`, `In the absence of bootstrapping, the coefficients in ${see('hipoteses')} are descriptive.`),
  )
  tab('hipoteses', t('Coeficientes de caminho e teste das hipóteses', 'Path coefficients and hypothesis testing'), t('Hipótese', 'Hypothesis'),
    [t('Relação', 'Relationship'), 'β', ...(b ? [t('Erro-padrão', 'Standard error'), 't', t('Valor-p', 'p-value'), inferior('low'), inferior('high')] : []), 'f²', ...(b ? [t('Decisão', 'Decision')] : [])],
    all.map((x): Line => [x.code, `${L(x.a)} → ${L(x.c)}`, x.v, ...(b ? [x.stat?.sd ?? null, { v: x.stat?.t ?? null, digits: 2 }, { p: x.stat?.p ?? null }, x.stat?.low ?? null, x.stat?.high ?? null] : []), x.f2, ...(b ? [{ v: word[x.d], strong: x.d === 'yes' }] : [])]),
    all.some((x) => x.f2 === null) ? t('O f² não é calculado para o preditor e o moderador que compõem um termo de interação na mesma equação.', 'The f² is not calculated for the predictor and the moderator that make up an interaction term in the same equation.') : undefined)
  const forest = sec('boot-paths')?.bars
  if (forest) figs({ bars: forest }, 'boot-paths', () => t(`Coeficientes de caminho e intervalos de confiança de ${level}%`, `Path coefficients and ${level}% confidence intervals`))

  const stats = (x: { v: number; stat?: Stat }) => (x.stat ? `(β = ${f(x.v)}; t = ${f(x.stat.t, 2)}; ${pv(x.stat.p)}; ${ci(x.stat.low, x.stat.high, 3, level)})` : `(β = ${f(x.v)})`)
  const effect = (v: number, term = false) => {
    const [a, m, l] = term ? [0.005, 0.01, 0.025] : [0.02, 0.15, 0.35]
    return v >= l ? t('grande', 'large') : v >= m ? t('médio', 'medium') : v >= a ? t('pequeno', 'small') : t('desprezível', 'negligible')
  }
  const sentence = (x: Hypothesis) => {
    const [X, Y] = [L(x.a), L(x.c)]
    const sign = x.v > 0 ? t('positivo', 'positive') : t('negativo', 'negative')
    if (x.d === 'yes') return t(`${x.code} foi apoiada: ${X} apresentou efeito ${sign} e estatisticamente significativo sobre ${Y} ${stats(x)}.`, `${x.code} was supported: ${X} had a ${sign} and statistically significant effect on ${Y} ${stats(x)}.`)
    if (x.d === 'no') return t(`${x.code} não foi apoiada: o efeito de ${X} sobre ${Y} não foi estatisticamente significativo ${stats(x)}.`, `${x.code} was not supported: the effect of ${X} on ${Y} was not statistically significant ${stats(x)}.`)
    if (x.d === 'edge') return t(`O teste de ${x.code} foi inconclusivo: o valor-p e o intervalo de confiança levam a decisões diferentes quanto ao efeito de ${X} sobre ${Y} ${stats(x)}, e a hipótese não foi considerada apoiada.`, `The test of ${x.code} was inconclusive: the p-value and the confidence interval lead to different decisions about the effect of ${X} on ${Y} ${stats(x)}, and the hypothesis was not considered supported.`)
    return t(`Na relação entre ${X} e ${Y}, o coeficiente foi de ${f(x.v)}.`, `In the relationship between ${X} and ${Y}, the coefficient was ${f(x.v)}.`)
  }
  for (const to of endogenous) {
    const into = all.filter((x) => x.c === to && !terms.has(x.a))
    if (!into.length) continue
    const Y = L(to)
    const real = into.filter((x) => x.d === 'yes' || x.d === 'none')
    const moderated = spec.interactions.filter((i) => spec.paths.some(([a, c]) => a === i.id && c === to))
    const change = (x: Hypothesis) => t(`${x.v > 0 ? 'um aumento' : 'uma redução'} médi${x.v > 0 ? 'o' : 'a'} de ${f(Math.abs(x.v))} desvio-padrão`, `an average ${x.v > 0 ? 'increase' : 'decrease'} of ${f(Math.abs(x.v))} standard deviation`)
    const lead = [...real].sort((x, y) => Math.abs(y.v) - Math.abs(x.v))
    say(...into.map(sentence))
    say(
      real.length ? t(`${into.length > 1 || moderated.length ? 'Mantidos constantes os demais preditores, o' : 'O'} aumento de um desvio-padrão em ${real.map((x, i) => (i ? `em ${L(x.a)}, a ${change(x)}` : `${L(x.a)} associa-se a ${change(x)} em ${Y}`)).join('; ')}.`, `${into.length > 1 || moderated.length ? 'Holding the other predictors constant, an' : 'An'} increase of one standard deviation in ${real.map((x, i) => (i ? `in ${L(x.a)}, with ${change(x)}` : `${L(x.a)} is associated with ${change(x)} in ${Y}`)).join('; ')}.`) : '',
      lead.length > 1 ? t(`Em valor absoluto, o maior coeficiente foi o de ${L(lead[0].a)}, comparação de caráter descritivo, já que a diferença entre os coeficientes não foi testada.`, `In absolute value, the largest coefficient was that of ${L(lead[0].a)}, a descriptive comparison, since the difference between the coefficients was not tested.`) : '',
      ...moderated.map((i) => t(`Como o modelo inclui a interação entre ${L(i.iv)} e ${L(i.moderator)}, o coeficiente de cada um desses constructos refere-se ao valor médio do outro.`, `As the model includes the interaction between ${L(i.iv)} and ${L(i.moderator)}, the coefficient of each of these constructs refers to the mean value of the other.`)),
    )
    for (const x of into) {
      const pair = blur(x.a, to)
      if (pair) say(t(`A validade discriminante entre ${L(x.a)} e ${Y} não foi sustentada (HTMT = ${near(pair.v, 0.9)}). O coeficiente dessa relação pode, portanto, expressar em parte a sobreposição das medidas, e não uma relação entre conceitos distintos.`, `Discriminant validity between ${L(x.a)} and ${Y} was not supported (HTMT = ${near(pair.v, 0.9)}). The coefficient of this relationship may therefore partly express the overlap between the measures rather than a relationship between distinct concepts.`))
    }
    const mixed = into.flatMap((x, i) => into.slice(i + 1).flatMap((y) => (blur(x.a, y.a) ? [t(`${L(x.a)} e ${L(y.a)}`, `${L(x.a)} and ${L(y.a)}`)] : [])))
    if (mixed.length) say(t(`Entre os preditores de ${Y}, não se sustentou a validade discriminante de ${mixed.join('; ')}, de modo que a separação dos respectivos efeitos é incerta.`, `Among the predictors of ${Y}, discriminant validity was not supported for ${mixed.join('; ')}, so the separation of the respective effects is uncertain.`))
    for (const x of into) {
      const r = e.constructCorrelations[at(x.a)][at(x.c)] ?? 0
      if (x.v * r < 0 && Math.abs(x.v) >= 0.1) say(t(`O coeficiente de ${L(x.a)} sobre ${Y} (${f(x.v)}) tem sinal oposto ao da correlação entre os dois constructos (${f(r)}), padrão compatível com supressão estatística ou colinearidade. O sinal deve ser interpretado com cautela.`, `The coefficient of ${L(x.a)} on ${Y} (${f(x.v)}) has a sign opposite to that of the correlation between the two constructs (${f(r)}), a pattern compatible with statistical suppression or collinearity. The sign should be interpreted with caution.`))
    }
  }
  if (all.some((x) => x.d === 'no')) say(t('A não rejeição da hipótese nula não demonstra a ausência de relação: os intervalos de confiança indicam os valores compatíveis com os dados.', 'Failure to reject the null hypothesis does not demonstrate the absence of a relationship: the confidence intervals indicate the values compatible with the data.'))
  if (b && all.length > 1 && yes.length) {
    const { holm } = correctP(all.map((x) => x.stat?.p ?? null))
    const falls = yes.filter((x) => (holm[all.indexOf(x)] ?? 1) >= alpha)
    say(t(`Como verificação de robustez, os valores-p foram ajustados para ${n(all.length)} comparações pelo procedimento de ${k.inline('holm1979')}.`, `As a robustness check, the p-values were adjusted for ${n(all.length)} comparisons by the procedure of ${k.inline('holm1979')}.`),
      falls.length ? t(`Após o ajuste, ${s(falls.length, 'deixa de ser significativa a hipótese', 'deixam de ser significativas as hipóteses')} ${list(falls.map((x) => `${x.code} (${pv(holm[all.indexOf(x)])})`))}, cujo apoio deve ser considerado menos robusto.`, `After the adjustment, ${s(falls.length, 'hypothesis', 'hypotheses')} ${list(falls.map((x) => `${x.code} (${pv(holm[all.indexOf(x)])})`))} ${s(falls.length, 'is', 'are')} no longer significant, and ${s(falls.length, 'its', 'their')} support should be considered less robust.`)
        : t(`${s(yes.length, 'A hipótese apoiada permaneceu significativa', 'Todas as hipóteses apoiadas permaneceram significativas')} após o ajuste.`, `${s(yes.length, 'The supported hypothesis remained', 'All supported hypotheses remained')} significant after the adjustment.`))
  }
  checks.push({ step: structural, what: t('Hipóteses apoiadas', 'Supported hypotheses'), found: b ? t(`${yes.length} de ${all.length}`, `${yes.length} of ${all.length}`) : t('não avaliadas', 'not assessed'), grade: b ? 'info' : 'none' })

  // ---------------------------------------------------------- poder explicativo
  h2('explicacao', t('Poder explicativo', 'Explanatory power'))
  say(explain('r2'))
  say(explain('f2'))
  const r2s = endogenous.map((id) => ({ id, v: number(e.r2[at(id)]), adj: number(e.r2adj[at(id)]), stat: b?.r2.find((r) => r.to === id)?.stat })).filter((x) => x.v !== null)
  const grade = (q: number) => (q >= 0.75 ? t('substancial', 'substantial') : q >= 0.5 ? t('moderado', 'moderate') : q >= 0.25 ? t('fraco', 'weak') : t('inferior ao limite de 0,25', 'below the threshold of 0.25'))
  r2s.forEach(({ id, v, adj, stat }) => {
    const into = all.filter((x) => x.c === id)
    const sized = into.filter((x) => x.f2 !== null && !terms.has(x.a)).sort((x, y) => y.f2! - x.f2!)
    /** "grande para A (f² = 0,40); pequeno para B (f² = 0,13) e C (f² = 0,02)". */
    const sizes = (to: string) => [...new Set(sized.map((x) => effect(x.f2!)))].map((g) => `${g} ${to} ${list(sized.filter((x) => effect(x.f2!) === g).map((x) => `${L(x.a)} (f² = ${near(x.f2, [0.02, 0.15, 0.35].find((c) => f(c) === f(x.f2)) ?? -1)})`))}`).join('; ')
    say(
      t(`${into.length === 1 ? `${L(into[0].a)} explica` : 'Os preditores explicam, em conjunto,'} ${pct(v)} da variância de ${L(id)} (R² = ${f(v)}; R² ajustado = ${f(adj)}${stat ? `; ${ci(stat.low, stat.high, 3, level)}` : ''}), valor ${v! >= 0.25 ? 'considerado ' : ''}${grade(v!)}.`, `${into.length === 1 ? `${L(into[0].a)} explains` : 'Together, the predictors explain'} ${pct(v)} of the variance of ${L(id)} (R² = ${f(v)}; adjusted R² = ${f(adj)}${stat ? `; ${ci(stat.low, stat.high, 3, level)}` : ''}), a value ${v! >= 0.25 ? 'considered ' : ''}${grade(v!)}.`),
      into.some((x) => blur(x.a, id)) ? t(`Parte dessa variância pode decorrer da sobreposição, já indicada, entre ${L(id)} e ${list(into.filter((x) => blur(x.a, id)).map((x) => L(x.a)))}.`, `Part of this variance may stem from the overlap, already noted, between ${L(id)} and ${list(into.filter((x) => blur(x.a, id)).map((x) => L(x.a)))}.`) : '',
      v! >= 0.9 ? t(`Um R² dessa magnitude sugere sobreajuste ou sobreposição conceitual entre os constructos ${ref('hair2021', '118-119')}.`, `An R² of this magnitude suggests overfitting or conceptual overlap between the constructs ${ref('hair2021', '118-119')}.`) : '',
      sized.length ? t(`O tamanho do efeito foi ${sizes('para')}.`, `The effect size was ${sizes('for')}.`) : '',
    )
  })
  tab('r2', t('Coeficiente de determinação dos constructos endógenos', 'Coefficient of determination of the endogenous constructs'), t('Constructo', 'Construct'), ['R²', t('R² ajustado', 'Adjusted R²'), ...(b?.r2.length ? [inferior('low'), inferior('high')] : [])],
    r2s.map((x): Line => [L(x.id), x.v, x.adj, ...(b?.r2.length ? [x.stat?.low ?? null, x.stat?.high ?? null] : [])]))
  checks.push({ step: structural, what: t('Variância explicada (R²)', 'Explained variance (R²)'), found: span(r2s.map((x) => x.v)), grade: 'info' })

  // ------------------------------------------------------------------- predição
  h2('predicao', t('Poder preditivo', 'Predictive power'))
  say(explain('predict'))
  const step = t('Predição', 'Prediction')
  if (!prediction || !prediction.constructs.length) {
    say(t('O poder preditivo não foi avaliado, porque não há resultado válido do PLSpredict para este modelo. As conclusões restringem-se, portanto, ao poder explicativo na amostra.', 'Predictive power was not assessed, because there is no valid PLSpredict result for this model. The conclusions are therefore restricted to in-sample explanatory power.'))
    checks.push({ step, what: t('Poder preditivo fora da amostra', 'Out-of-sample predictive power'), found: t('não avaliado', 'not assessed'), grade: 'none' })
  } else {
    const p = prediction
    say(explain('q2'))
    say(t(`Utilizaram-se ${n(p.folds)} grupos e ${count(p.reps, 'repetição', 'repetições')} (${see('predict')}). O erro foi medido pela raiz do erro quadrático médio (RMSE); o erro absoluto médio (MAE) é apresentado como alternativa para distribuições de erro muito assimétricas.`, `The procedure used ${n(p.folds)} folds and ${count(p.reps, 'repetition', 'repetitions')} (${see('predict')}). The error was measured by the root mean squared error (RMSE); the mean absolute error (MAE) is presented as an alternative for highly skewed error distributions.`))
    const grades: Grade[] = []
    const found: string[] = []
    const targets = [...new Set([...p.items.map((i) => i.construct), ...p.constructs.map((c) => c.construct)])]
    for (const c of targets) {
      const own = p.items.filter((i) => i.construct === c)
      const q2 = p.constructs.find((x) => x.construct === c)?.q2 ?? null
      const fits = own.filter((i) => i.plsRmse !== null && i.lmRmse !== null)
      const wins = fits.filter((i) => i.plsRmse! < i.lmRmse!).length
      const above = own.filter((i) => (i.q2 ?? 0) > 0).length
      const power = !fits.length ? null : !above ? 'none' : wins === fits.length ? 'high' : wins >= fits.length / 2 ? 'medium' : wins ? 'low' : 'none'
      const names = { high: t('alto', 'high'), medium: t('médio', 'medium'), low: t('baixo', 'low'), none: t('ausente', 'absent') }
      if (power) { grades.push(power === 'high' || power === 'medium' ? 'ok' : 'warn'); found.push(`${L(c)}: ${names[power]}`) } else { grades.push((q2 ?? 0) > 0 ? 'ok' : 'warn'); found.push(`${L(c)}: Q² = ${f(q2)}`) }
      const total = own.length
      const [m, k2] = [n(total), n(fits.length)]
      const positive = total === 1 ? t(`o Q²predict do único indicador ${above ? 'foi' : 'não foi'} positivo`, `the Q²predict of the single indicator was ${above ? '' : 'not '}positive`)
        : t(`o Q²predict ${!above ? `não foi positivo em nenhum dos ${m} indicadores` : `foi positivo em ${above === total ? (total === 2 ? 'ambos os indicadores' : `todos os ${m} indicadores`) : `${n(above)} dos ${m} indicadores`}`}`, `Q²predict was positive in ${!above ? `none of the ${m} indicators` : above === total ? (total === 2 ? 'both indicators' : `all ${m} indicators`) : `${n(above)} of the ${m} indicators`}`)
      const smaller = fits.length === 1 ? t(`o RMSE do PLS-SEM ${wins ? 'foi' : 'não foi'} menor que o do LM`, `the RMSE of PLS-SEM was ${wins ? '' : 'not '}smaller than that of the LM`)
        : t(`o RMSE do PLS-SEM ${!wins ? 'não foi menor que o do LM em nenhum deles' : `foi menor que o do LM em ${wins === fits.length ? (wins === 2 ? 'ambos' : 'todos eles') : `${n(wins)} dos ${k2}`}`}`, `the RMSE of PLS-SEM was smaller than that of the LM in ${!wins ? 'none of them' : wins === fits.length ? (wins === 2 ? 'both' : 'all of them') : `${n(wins)} of the ${k2}`}`)
      say(own.length
        ? t(`Para ${L(c)}, ${positive}${fits.length ? `, e ${smaller}` : ''}.${power ? ` ${!above ? 'Como a predição não superou a média dos indicadores, o' : 'O'} poder preditivo foi classificado como ${names[power]}.` : ''}`, `For ${L(c)}, ${positive}${fits.length ? `, and ${smaller}` : ''}.${power ? ` ${!above ? 'As the prediction did not outperform the indicator means, predictive' : 'Predictive'} power was classified as ${names[power]}.` : ''}`)
        : t(`Para ${L(c)}, constructo de ordem superior, avaliou-se apenas o Q²predict do escore (${f(q2)}), ${(q2 ?? 0) > 0 ? 'superior a zero' : 'não superior a zero'}.`, `For ${L(c)}, a higher-order construct, only the Q²predict of the score was assessed (${f(q2)}), which is ${(q2 ?? 0) > 0 ? 'above zero' : 'not above zero'}.`))
    }
    if (p.cvpat?.length) {
      const verdict = (c: NonNullable<typeof p.cvpat>[number]) => {
        const side = (other: number, q: number | null) => (q !== null && q < 0.05 ? (c.pls < other ? 'less' as const : 'more' as const) : 'same' as const)
        const [mean, lm] = [side(c.mean, c.pMean), side(c.lm, c.pLm)]
        const told = { less: t('foi significativamente menor que a', 'was significantly smaller than that'), more: t('foi significativamente maior que a', 'was significantly larger than that'), same: t('não diferiu significativamente da', 'did not differ significantly from that') }
        const next = lm !== mean ? `${mean === 'same' ? t(', mas', ', but') : t(' e', ' and')} ${told[lm]}` : lm === 'same' ? t(' nem da', ' or from that') : t(' e que a', ' and than that')
        return t(`${c.construct ? `Para ${L(c.construct)}` : 'No modelo como um todo'}, a perda média do PLS-SEM (${f(c.pls)}) ${told[mean]} obtida com a média dos indicadores (${f(c.mean)}; ${pv(c.pMean)})${next} obtida com o LM (${f(c.lm)}; ${pv(c.pLm)}).`,
          `${c.construct ? `For ${L(c.construct)}` : 'For the model as a whole'}, the average loss of PLS-SEM (${f(c.pls)}) ${told[mean]} obtained with the indicator means (${f(c.mean)}; ${pv(c.pMean)})${next} obtained with the LM (${f(c.lm)}; ${pv(c.pLm)}).`)
      }
      say(t(`O teste da capacidade preditiva por validação cruzada (CVPAT) avalia se a perda preditiva média, isto é, o erro quadrático médio, difere entre o modelo e as mesmas referências ${ref('sharma2023')}.`, `The cross-validated predictive ability test (CVPAT) evaluates whether the average predictive loss, that is, the mean squared error, differs between the model and the same benchmarks ${ref('sharma2023')}.`), ...p.cvpat.map(verdict))
    }
    if (dims.length) say(t('Como o modelo inclui constructo de ordem superior, o LM utiliza os indicadores das dimensões; não se identificou procedimento publicado do PLSpredict específico para essa situação, e o resultado deve ser considerado aproximado.', 'As the model includes a higher-order construct, the LM uses the indicators of the dimensions; no published PLSpredict procedure specific to this situation was identified, and the result should be considered approximate.'))
    if (p.items.length) tab('predict', t('Predição fora da amostra', 'Out-of-sample prediction'), t('Indicador', 'Indicator'), ['Q²predict', 'RMSE (PLS-SEM)', 'RMSE (LM)', t('Diferença de RMSE', 'RMSE difference'), 'MAE (PLS-SEM)', 'MAE (LM)'],
      p.items.map((i): Line => [L(i.indicator), i.q2, i.plsRmse, i.lmRmse, i.plsRmse !== null && i.lmRmse !== null ? i.plsRmse - i.lmRmse : null, i.plsMae, i.lmMae]), t('Diferenças negativas de RMSE indicam erro menor do PLS-SEM.', 'Negative RMSE differences indicate a smaller error of PLS-SEM.'))
    checks.push({ step, what: t('Poder preditivo fora da amostra', 'Out-of-sample predictive power'), found: found.join('; '), grade: grades.includes('warn') ? 'warn' : 'ok' })
  }

  // ------------------------------------------------------------------- mediação
  const routes = (b?.specific ?? []).filter((r) => !terms.has(r.from))
  if (routes.length) {
    h2('mediacao', t('Efeitos indiretos e mediação', 'Indirect effects and mediation'))
    say(explain('mediation'))
    const typed = routes.map((r) => {
      const d = row(r.from, r.to)
      const [ind, dir] = [decide(r.stat) === 'yes', d ? decide(d) === 'yes' : null]
      const type = !ind ? (decide(r.stat) === 'edge' ? 'edge' : 'none') : dir === null ? 'alone' : !dir ? 'full' : d!.original * r.stat.original > 0 ? 'same' : 'against'
      return { name: [r.from, ...(r.via ?? []), r.to].map(L).join(' → '), stat: r.stat, d, type }
    })
    type Kind = (typeof typed)[number]['type']
    const label: Record<string, string> = { full: t('total (somente indireta)', 'full (indirect-only)'), same: t('parcial complementar', 'complementary partial'), against: t('parcial competitiva', 'competitive partial'), alone: t('efeito indireto, sem relação direta no modelo', 'indirect effect, with no direct relationship in the model'), none: t('não detectada', 'not detected'), edge: t('inconclusiva', 'inconclusive') }
    const real = typed.filter((r) => r.type !== 'none' && r.type !== 'edge')
    const each = (v: typeof typed) => v.map((r) => `${r.name} (β = ${f(r.stat.original)}; ${pv(r.stat.p)}; ${ci(r.stat.low, r.stat.high, 3, level)})`).join('; ')
    const of = (type: Kind) => typed.filter((r) => r.type === type)
    const part = typed.length === 1 ? real.length ? t('que foi significativo', 'which was significant') : t('que não foi significativo', 'which was not significant')
      : !real.length ? t('dos quais nenhum foi significativo', 'none of which was significant') : real.length === typed.length ? t('todos significativos', 'all of which were significant')
        : t(`dos quais ${n(real.length)} ${s(real.length, 'foi significativo', 'foram significativos')}`, `of which ${n(real.length)} ${s(real.length, 'was', 'were')} significant`)
    say(t(`O modelo contém ${count(typed.length, 'efeito indireto específico', 'efeitos indiretos específicos')}, ${part} (${see('mediacao')}).`, `The model contains ${count(typed.length, 'specific indirect effect', 'specific indirect effects')}, ${part} (${see('mediacao')}).`))
    if (of('full').length) say(t(`Caracterizou-se mediação total, com efeito indireto significativo e efeito direto não significativo, em: ${each(of('full'))}. A denominação refere-se ao padrão de significância; a ausência de efeito direto na população não fica demonstrada.`, `Full mediation, with a significant indirect effect and a nonsignificant direct effect, was found in: ${each(of('full'))}. The label refers to the pattern of significance; the absence of a direct effect in the population is not demonstrated.`))
    if (of('same').length) say(t(`Caracterizou-se mediação parcial complementar, com efeitos direto e indireto significativos e de mesmo sinal, em: ${each(of('same'))}.`, `Complementary partial mediation, with significant direct and indirect effects of the same sign, was found in: ${each(of('same'))}.`))
    if (of('against').length) say(t(`Caracterizou-se mediação parcial competitiva, com efeitos direto e indireto significativos e de sinais opostos, em: ${each(of('against'))}.`, `Competitive partial mediation, with significant direct and indirect effects of opposite signs, was found in: ${each(of('against'))}.`))
    if (of('alone').length) say(t(`O efeito indireto foi significativo em ${of('alone').length === 1 ? 'um trajeto cujo modelo não inclui' : 'trajetos cujo modelo não inclui'} a relação direta correspondente, de modo que não é possível classificar a mediação como total ou parcial: ${each(of('alone'))}.`, `The indirect effect was significant in ${of('alone').length === 1 ? 'a route for which' : 'routes for which'} the model does not include the corresponding direct relationship, so it is not possible to classify the mediation as full or partial: ${each(of('alone'))}.`))
    if (of('edge').length) say(t(`O teste foi inconclusivo, com divergência entre o valor-p e o intervalo de confiança, em: ${each(of('edge'))}.`, `The test was inconclusive, with disagreement between the p-value and the confidence interval, in: ${each(of('edge'))}.`))
    if (of('none').length) say(t(`Não se detectou efeito indireto significativo em: ${each(of('none'))}.`, `No significant indirect effect was detected in: ${each(of('none'))}.`))
    if (real.length) say(t('A ordem causal entre preditor, mediador e resultado é um pressuposto do modelo; em dados transversais, a mediação é compatível com os resultados, mas não fica demonstrada.', 'The causal order among predictor, mediator and outcome is an assumption of the model; in cross-sectional data, mediation is compatible with the results but is not demonstrated.'))
    tab('mediacao', t('Efeitos indiretos específicos', 'Specific indirect effects'), t('Trajeto', 'Route'), [t('Efeito indireto', 'Indirect effect'), 't', t('Valor-p', 'p-value'), inferior('low'), inferior('high'), t('Efeito direto', 'Direct effect'), t('Valor-p do direto', 'p-value of the direct'), t('Mediação', 'Mediation')],
      typed.map((r): Line => [r.name, r.stat.original, { v: r.stat.t, digits: 2 }, { p: r.stat.p }, r.stat.low, r.stat.high, r.d?.original ?? null, { p: r.d?.p ?? null }, label[r.type]]))
    // Efeitos totais: só onde a soma difere do efeito direto.
    const sums = (b?.totals ?? []).filter((r) => !terms.has(r.from) && routes.some((x) => x.from === r.from && x.to === r.to))
    if (sums.length) {
      const ends = [...new Set(sums.map((r) => r.to))]
      const strongest = (to: string) => (b?.totals ?? []).filter((r) => r.to === to && !terms.has(r.from)).sort((x, y) => Math.abs(y.stat.original) - Math.abs(x.stat.original))
      say(t(`O efeito total reúne o efeito direto e os indiretos e oferece uma visão mais abrangente das relações ${ref('hair2021', '118')}.`, `The total effect combines the direct and indirect effects and offers a more comprehensive view of the relationships ${ref('hair2021', '118')}.`),
        ...ends.map((to) => t(`Sobre ${L(to)}, os efeitos totais foram, em ordem decrescente de valor absoluto: ${strongest(to).map((r) => `${L(r.from)} (${f(r.stat.original)}; ${pv(r.stat.p)})`).join('; ')}.`, `On ${L(to)}, the total effects were, in descending order of absolute value: ${strongest(to).map((r) => `${L(r.from)} (${f(r.stat.original)}; ${pv(r.stat.p)})`).join('; ')}.`)))
      tab('totais', t('Efeitos totais', 'Total effects'), t('Relação', 'Relationship'), [t('Efeito total', 'Total effect'), 't', t('Valor-p', 'p-value'), inferior('low'), inferior('high')],
        ends.flatMap(strongest).map((r): Line => [`${L(r.from)} → ${L(r.to)}`, r.stat.original, { v: r.stat.t, digits: 2 }, { p: r.stat.p }, r.stat.low, r.stat.high]))
    }
  } else if (chained && !b) {
    h2('mediacao', t('Efeitos indiretos e mediação', 'Indirect effects and mediation'))
    say(explain('mediation'))
    say(t('O modelo contém efeitos indiretos, mas a sua significância não foi avaliada, por ausência do bootstrapping.', 'The model contains indirect effects, but their significance was not assessed, in the absence of bootstrapping.'))
  }

  // ------------------------------------------------------------------ moderação
  const mod = sec('moderation')
  if (terms.size && mod) {
    h2('moderacao', t('Moderação', 'Moderation'))
    say(explain('moderation'))
    say(t(`Os termos de interação foram estimados pela abordagem de dois estágios, com o produto dos escores padronizados. Para o tamanho do efeito de interação, adotam-se limites próprios, de 0,005 (pequeno), 0,01 (médio) e 0,025 (grande) ${ref('hair2021', '162', KENNY)}.`, `The interaction terms were estimated by the two-stage approach, with the product of the standardized scores. For the size of the interaction effect, specific thresholds are adopted: 0.005 (small), 0.01 (medium) and 0.025 (large) ${ref('hair2021', '162', KENNY)}.`))
    const slopes = b?.conditional?.slopes ?? []
    for (const x of all.filter((y) => terms.has(y.a))) {
      const { iv, moderator } = terms.get(x.a)!
      const [X, W, Y] = [L(iv), L(moderator), L(x.c)]
      const mine = slopes.find((y) => y.term === x.a && y.to === x.c)
      const lines = mod.plots?.find((q) => q.x === X && q.y === Y && q.moderator === W)?.lines
      const size = x.f2 === null ? '' : t(`O tamanho do efeito de interação é ${effect(x.f2, true)} (f² = ${f(x.f2)}).`, `The size of the interaction effect is ${effect(x.f2, true)} (f² = ${f(x.f2)}).`)
      say(
        x.d === 'yes' ? t(`${x.code} foi apoiada: ${W} modera a relação entre ${X} e ${Y} ${stats(x)}. A cada aumento de um desvio-padrão em ${W}, o coeficiente de ${X} sobre ${Y} varia em ${x.v > 0 ? '+' : ''}${f(x.v)}.`, `${x.code} was supported: ${W} moderates the relationship between ${X} and ${Y} ${stats(x)}. For each increase of one standard deviation in ${W}, the coefficient of ${X} on ${Y} changes by ${x.v > 0 ? '+' : ''}${f(x.v)}.`)
          : x.d === 'none' ? t(`O efeito moderador de ${W} na relação entre ${X} e ${Y} foi de ${f(x.v)} e não foi testado.`, `The moderating effect of ${W} on the relationship between ${X} and ${Y} was ${f(x.v)} and was not tested.`)
            : x.d === 'edge' ? t(`O teste de ${x.code} foi inconclusivo: o valor-p e o intervalo de confiança levam a decisões diferentes quanto ao efeito moderador de ${W} na relação entre ${X} e ${Y} ${stats(x)}.`, `The test of ${x.code} was inconclusive: the p-value and the confidence interval lead to different decisions about the moderating effect of ${W} on the relationship between ${X} and ${Y} ${stats(x)}.`)
              : t(`${x.code} não foi apoiada: o efeito moderador de ${W} na relação entre ${X} e ${Y} não foi estatisticamente significativo ${stats(x)}.`, `${x.code} was not supported: the moderating effect of ${W} on the relationship between ${X} and ${Y} was not statistically significant ${stats(x)}.`),
        size,
      )
      if (x.d === 'yes' && mine) {
        const [lo, md, hi] = mine.levels
        const one_ = (y: Stat) => `β = ${f(y.original)}; ${pv(y.p)}; ${ci(y.low, y.high, 3, level)}`
        const seen = facts.products[x.a]?.range ?? [-2, 2]
        const range: [number, number] = [Math.max(seen[0], -4), Math.min(seen[1], 4)]
        const parts = significantRanges(mine.curve, range)
        const g = (v: number) => f(v, 2)
        const where = !parts.length ? t('em nenhum ponto do intervalo observado', 'at no point of the observed range')
          : parts.length === 1 && parts[0][0] <= range[0] && parts[0][1] >= range[1] ? t('em todo o intervalo observado', 'over the entire observed range')
            : list(parts.map(([a, z]) => (a <= range[0] ? t(`para valores até ${g(z)} desvio-padrão em relação à média`, `for values up to ${g(z)} standard deviations from the mean`) : z >= range[1] ? t(`para valores a partir de ${g(a)} desvio-padrão em relação à média`, `for values from ${g(a)} standard deviations from the mean`) : t(`para valores entre ${g(a)} e ${g(z)} desvio-padrão em relação à média`, `for values between ${g(a)} and ${g(z)} standard deviations from the mean`))))
        say(
          t(`O efeito condicional de ${X} sobre ${Y} é de ${f(lo.original)} um desvio-padrão abaixo da média de ${W} (${one_(lo)}), de ${f(md.original)} na média (${one_(md)}) e de ${f(hi.original)} um desvio-padrão acima (${one_(hi)}).`, `The conditional effect of ${X} on ${Y} is ${f(lo.original)} at one standard deviation below the mean of ${W} (${one_(lo)}), ${f(md.original)} at the mean (${one_(md)}) and ${f(hi.original)} at one standard deviation above (${one_(hi)}).`),
          t(`Pela técnica de Johnson-Neyman ${ref('spiller2013')}, esse efeito é estatisticamente significativo ${where} de ${W}.`, `By the Johnson-Neyman technique ${ref('spiller2013')}, this effect is statistically significant ${where} of ${W}.`),
        )
      } else if (x.d === 'yes' && lines) say(t(`O efeito de ${X} sobre ${Y} é de ${f(lines[0].slope)} um desvio-padrão abaixo da média de ${W}, de ${f(lines[1].slope)} na média e de ${f(lines[2].slope)} um desvio-padrão acima.`, `The effect of ${X} on ${Y} is ${f(lines[0].slope)} at one standard deviation below the mean of ${W}, ${f(lines[1].slope)} at the mean and ${f(lines[2].slope)} at one standard deviation above.`))
    }
    if (slopes.length) tab('inclinacoes', t('Efeitos condicionais do preditor, por nível do moderador', 'Conditional effects of the predictor, by level of the moderator'), t('Relação e nível do moderador', 'Relationship and level of the moderator'), [t('Efeito', 'Effect'), 't', t('Valor-p', 'p-value'), inferior('low'), inferior('high')],
      slopes.flatMap((y) => y.levels.map((v, i): Line => [`${L(y.from)} → ${L(y.to)}; ${L(y.moderator)} ${[t('a −1 DP', 'at −1 SD'), t('na média', 'at the mean'), t('a +1 DP', 'at +1 SD')][i]}`, v.original, { v: v.t, digits: 2 }, { p: v.p }, v.low, v.high])), t('DP: desvio-padrão do moderador.', 'SD: standard deviation of the moderator.'))
    const guided = b?.conditional?.indirect ?? []
    if (guided.length) {
      const yesIndex = (r: (typeof guided)[number]) => !!r.index && !crossed(r.index)
      const name = (r: (typeof guided)[number]) => r.route.map(L).join(' → ')
      say(t(`A dependência dos efeitos indiretos em relação ao moderador foi avaliada pelo índice de mediação moderada ${ref('hayes2015')}, que indica mediação moderada quando o intervalo de confiança não contém o zero.`, `The dependence of the indirect effects on the moderator was assessed by the index of moderated mediation ${ref('hayes2015')}, which indicates moderated mediation when the confidence interval does not contain zero.`),
        ...guided.map((r) => (r.index
          ? t(`No trajeto ${name(r)}, com ${L(r.moderator)} como moderador, o índice foi de ${f(r.index.original)} (${ci(r.index.low, r.index.high, 3, level)}), ${yesIndex(r) ? 'o que evidencia mediação moderada' : 'sem evidência de mediação moderada'}.`, `In the route ${name(r)}, with ${L(r.moderator)} as the moderator, the index was ${f(r.index.original)} (${ci(r.index.low, r.index.high, 3, level)}), ${yesIndex(r) ? 'which is evidence of moderated mediation' : 'with no evidence of moderated mediation'}.`)
          : t(`No trajeto ${name(r)}, ${L(r.moderator)} modera mais de uma relação, e o índice não se aplica; os efeitos indiretos foram de ${f(r.levels[0].original)}, ${f(r.levels[1].original)} e ${f(r.levels[2].original)} a −1, 0 e +1 desvio-padrão do moderador.`, `In the route ${name(r)}, ${L(r.moderator)} moderates more than one relationship, and the index does not apply; the indirect effects were ${f(r.levels[0].original)}, ${f(r.levels[1].original)} and ${f(r.levels[2].original)} at −1, 0 and +1 standard deviation of the moderator.`))))
      tab('mediacao-moderada', t('Efeitos indiretos condicionais', 'Conditional indirect effects'), t('Trajeto', 'Route'), [t('Moderador', 'Moderator'), t('−1 DP', '−1 SD'), t('Média', 'Mean'), t('+1 DP', '+1 SD'), t('Índice', 'Index'), inferior('low'), inferior('high')],
        guided.map((r): Line => [name(r), L(r.moderator), ...r.levels.map((v) => ({ v: v.original, strong: !crossed(v) })), r.index?.original ?? null, r.index?.low ?? null, r.index?.high ?? null]), t('Em negrito, os efeitos cujo intervalo de confiança não contém o zero.', 'In bold, the effects whose confidence interval does not contain zero.'))
    }
    figs({ plots: mod.plots }, 'moderation', (_, own) => own)
  }

  // --------------------------------------------------------------------- ajuste
  const fit = e.fit
  if (fit && sec('fit')) {
    h2('ajuste', t('Verificação complementar: ajuste do modelo', 'Additional check: model fit'))
    say(explain('srmr'))
    const [sat, est] = [number(fit.saturated.srmr), number(fit.estimated.srmr)]
    const ok = (v: number | null) => v !== null && v <= 0.08
    const same = est !== null && sat !== null && Math.abs(est - sat) < 5e-6
    say(
      same ? t(`O SRMR foi de ${near(est, 0.08)}. O modelo estrutural não impõe restrições às correlações entre os constructos, de modo que os modelos estimado e saturado têm o mesmo ajuste.`, `The SRMR was ${near(est, 0.08)}. The structural model imposes no restrictions on the correlations between the constructs, so the estimated and saturated models have the same fit.`)
        : near(est, 0.08) === near(sat, 0.08) ? t(`O SRMR foi de ${near(est, 0.08)} tanto no modelo estimado quanto no modelo saturado, no qual todos os constructos são livremente correlacionados.`, `The SRMR was ${near(est, 0.08)} both in the estimated model and in the saturated model, in which all constructs are freely correlated.`)
        : t(`O SRMR foi de ${near(est, 0.08)} no modelo estimado e de ${near(sat, 0.08)} no modelo saturado, no qual todos os constructos são livremente correlacionados.`, `The SRMR was ${near(est, 0.08)} in the estimated model and ${near(sat, 0.08)} in the saturated model, in which all constructs are freely correlated.`),
      ok(est) ? t('O valor do modelo estimado não excede 0,08, o que indica ajuste aproximado satisfatório.', 'The value of the estimated model does not exceed 0.08, which indicates satisfactory approximate fit.')
        : same ? t('O valor excede 0,08, e a discrepância tem origem, portanto, no modelo de mensuração.', 'The value exceeds 0.08, and the discrepancy therefore originates in the measurement model.')
        : !ok(sat) ? t('Ambos excedem 0,08. Como o modelo saturado não impõe restrições ao modelo estrutural, a discrepância tem origem no modelo de mensuração.', 'Both exceed 0.08. As the saturated model imposes no restrictions on the structural model, the discrepancy originates in the measurement model.')
          : t('Apenas o modelo estimado excede 0,08, o que sugere que a discrepância decorre das restrições do modelo estrutural, como a omissão de relações entre constructos. A inclusão de novas relações requer justificativa teórica.', 'Only the estimated model exceeds 0.08, which suggests that the discrepancy stems from the restrictions of the structural model, such as the omission of relationships between constructs. The inclusion of new relationships requires theoretical justification.'),
    )
    checks.push({ step: t('Complementar', 'Complementary'), what: t('Ajuste aproximado (SRMR)', 'Approximate fit (SRMR)'), found: near(est, 0.08), grade: ok(est) ? 'ok' : 'warn' })
  }

  // ----------------------------------------------------------------------- viés
  const bias = sec('bias')
  if (bias) {
    h2('vies', t('Verificação complementar: viés do método comum', 'Additional check: common method bias'))
    say(explain('bias'))
    const vifs = bias.tables[0].rows.map((r) => ({ name: r.head, v: number(r.cells[0].v), status: r.cells[0].status }))
    const over = vifs.filter((x) => x.status === 'warn')
    say(
      t(`Os valores ${ranged(vifs.map((x) => x.v))}.`, `The values ${ranged(vifs.map((x) => x.v))}.`),
      over.length ? t(`O limite de 3,3 foi excedido em ${list(over.map((x) => `${x.name} (${near(x.v, 3.3)})`))}. O resultado é compatível com viés do método comum, mas também com constructos fortemente correlacionados por razões substantivas; as características da coleta de dados devem orientar a interpretação.`, `The threshold of 3.3 was exceeded in ${list(over.map((x) => `${x.name} (${near(x.v, 3.3)})`))}. The result is compatible with common method bias but also with constructs that are strongly correlated for substantive reasons; the characteristics of data collection should guide the interpretation.`)
        : t('Nenhum excede 3,3, e o procedimento não indica a presença desse viés. O teste estatístico não substitui os cuidados com o delineamento da coleta.', 'None exceeds 3.3, and the procedure does not indicate the presence of this bias. The statistical test does not replace procedural care in the design of data collection.'),
    )
    checks.push({ step: t('Complementar', 'Complementary'), what: t('Viés do método comum', 'Common method bias'), found: span(vifs.map((x) => x.v)), grade: over.length ? 'warn' : 'ok' })
  }
  // ------------------------------------------------------------------- síntese
  /** Para cada constructo endógeno, o que o modelo explica e por que via cada antecedente atua. */
  const closing = !b ? [] : [...endogenous.map((to) => {
    const Y = L(to)
    const into = all.filter((x) => x.c === to && !terms.has(x.a)).sort((x, y) => Math.abs(y.v) - Math.abs(x.v))
    const far = [...new Set(b.totals.filter((r) => r.to === to && !terms.has(r.from) && !into.some((y) => y.a === r.from)).map((r) => r.from))]
    /** Mediadores dos trajetos significativos entre dois constructos. */
    const by = (id: string) => [...new Set(routes.filter((r) => r.from === id && r.to === to && decide(r.stat) === 'yes').flatMap((r) => r.via ?? []))].map(L)
    const [real, edge, quiet] = [into.filter((y) => y.d === 'yes'), into.filter((y) => y.d === 'edge'), into.filter((y) => y.d === 'no')]
    const sum = (id: string) => {
      const stat = b.totals.find((r) => r.from === id && r.to === to)?.stat
      const sure = decide(stat) === 'yes'
      return { sure, text: stat ? t(`efeito total de ${f(stat.original)}, ${sure ? 'significativo' : 'não significativo'}`, `a ${sure ? 'significant' : 'nonsignificant'} total effect of ${f(stat.original)}`) : '' }
    }
    /** Sem efeito direto significativo, ou sem relação direta: atua por via indireta, só na soma, ou não se detectou nada. */
    const seenBy = (id: string, only: boolean) => {
      const [via, whole] = [by(id), sum(id)]
      const X = L(id)
      if (via.length) return only ? t(`${X} atua sobre ${Y} apenas por via indireta, por meio de ${list(via)}, com ${whole.text}.`, `${X} acts on ${Y} only indirectly, through ${list(via)}, with ${whole.text}.`)
        : t(`${X} não apresentou efeito direto significativo, mas o efeito indireto por meio de ${list(via)} foi significativo, com ${whole.text}.`, `${X} had no significant direct effect, but the indirect effect through ${list(via)} was significant, with ${whole.text}.`)
      return whole.sure ? t(`${X} apresentou ${whole.text}, embora nenhum dos efeitos que o compõem tenha sido significativo isoladamente.`, `${X} had ${whole.text}, although none of the effects that compose it was significant on its own.`) : ''
    }
    const nothing = [...quiet.map((y) => y.a).filter((id) => !seenBy(id, false)), ...far.filter((id) => !seenBy(id, true))]
    const v = number(e.r2[at(to)])
    const names = (x: Hypothesis[]) => list(x.map((y) => L(y.a)))
    return [
      v === null ? '' : t(`O modelo explica ${pct(v)} da variância de ${Y}.`, `The model explains ${pct(v)} of the variance of ${Y}.`),
      real.length ? t(`${s(real.length, 'Apresentou efeito direto significativo', 'Apresentaram efeito direto significativo')} ${list(real.map((x) => `${L(x.a)} (β = ${f(x.v)})`))}.`, `${s(real.length, 'A significant direct effect was', 'Significant direct effects were')} found for ${list(real.map((x) => `${L(x.a)} (β = ${f(x.v)})`))}.`)
        : into.length ? t('Nenhum preditor apresentou efeito direto significativo.', 'No predictor had a significant direct effect.') : '',
      ...quiet.map((y) => seenBy(y.a, false)),
      ...far.map((id) => seenBy(id, true)),
      edge.length ? t(`O teste do efeito direto de ${names(edge)} foi inconclusivo.`, `The test of the direct effect of ${names(edge)} was inconclusive.`) : '',
      nothing.length && (real.length || far.length) ? t(`Não se detectou efeito significativo de ${list(nothing.map(L))}.`, `No significant effect was detected for ${list(nothing.map(L))}.`) : '',
    ].filter(Boolean).join(' ')
  }), all.filter((x) => terms.has(x.a)).map((x) => {
    const i = terms.get(x.a)!
    const link = t(`a relação entre ${L(i.iv)} e ${L(x.c)}`, `the relationship between ${L(i.iv)} and ${L(x.c)}`)
    return x.d === 'yes' ? t(`${L(i.moderator)} modera ${link} (β = ${f(x.v)}).`, `${L(i.moderator)} moderates ${link} (β = ${f(x.v)}).`) : x.d === 'edge' ? t(`O teste da moderação de ${L(i.moderator)} sobre ${link} foi inconclusivo.`, `The test of the moderation of ${link} by ${L(i.moderator)} was inconclusive.`) : t(`Não se detectou moderação de ${L(i.moderator)} sobre ${link}.`, `No moderation of ${link} by ${L(i.moderator)} was detected.`)
  }).join(' ')].filter(Boolean)
  return { checks, closing }
}
