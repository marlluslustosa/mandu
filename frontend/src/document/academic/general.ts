import type { Chart } from '../../stats/chart.ts'
import type { Describe } from '../../stats/describe.ts'
import type { Reference } from '../../stats/reference.ts'
import type { Compare, Compared, Pair, Repeated } from '../../stats/compare.ts'
import type { Factor, Reliability } from '../../stats/factor.ts'
import type { Inspect } from '../../stats/inspect.ts'
import { LEAST_SCALES, type Careless, type IndexId } from '../../stats/careless.ts'
import { FEW_SCALES } from '../../stats/careless.report.ts'
import type { Agreement, Crosstab, Relate } from '../../stats/relate.ts'
import type { Kit, Line } from './kit.ts'
import { bayesText, cases, D, ETA, magnitude, R, type Writer } from './writer.ts'

const limits = (k: Kit): [string, string] => [k.t('IC 95% (limite inferior)', '95% CI (lower limit)'), k.t('IC 95% (limite superior)', '95% CI (upper limit)')]

// ------------------------------------------------------------------ descritivas
export const describe: Writer<Describe> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, pct, ref } = k
  const numeric = r.columns.filter((c) => c.whole.summary)
  const words = r.columns.filter((c) => c.levels && c.whole.answers && !c.whole.summary)
  const missing = r.columns.filter((c) => c.missing)
  if (numeric.length) say(k.explain('shape').split('. ').slice(1).join('. '))
  say(
    t(`${k.s(r.columns.length, 'Foi descrita', 'Foram descritas')} ${k.count(r.columns.length, 'variável', 'variáveis')} em ${k.count(r.n, 'caso', 'casos')}.`, `The description covers ${k.count(r.columns.length, 'variable', 'variables')} in ${k.count(r.n, 'case', 'cases')}.`),
    missing.length ? t(`Houve valores ausentes em ${list(missing.map((c) => `${c.name} (${pct(c.missing / r.n)})`))}; cada variável foi descrita com os casos disponíveis.`, `There were missing values in ${list(missing.map((c) => `${c.name} (${pct(c.missing / r.n)})`))}; each variable was described with the available cases.`) : t('Não houve valores ausentes.', 'There were no missing values.'),
  )
  if (numeric.length) {
    const line = (c: (typeof numeric)[number]) => { const v = c.whole.summary!; return t(`${c.name} apresentou média de ${f(v.mean, 2)} (DP = ${f(v.sd, 2)}) e mediana de ${f(v.median, 2)}`, `${c.name} had a mean of ${f(v.mean, 2)} (SD = ${f(v.sd, 2)}) and a median of ${f(v.median, 2)}`) }
    const bent = numeric.filter((c) => Math.abs(c.whole.summary!.skewness) > 2 || Math.abs(c.whole.summary!.kurtosis) > 2)
    say(`${numeric.map(line).join('; ')} (${see(`${s.key}#num`)}).`,
      bent.length ? t(`A assimetria ou a curtose ultrapassou ±2 em ${list(bent.map((c) => `${c.name} (${f(c.whole.summary!.skewness, 2)} e ${f(c.whole.summary!.kurtosis, 2)}, respectivamente)`))}, o que indica afastamento da normalidade ${ref('hair2022')}; nesse caso, a mediana representa melhor a tendência central.`, `Skewness or kurtosis exceeded ±2 in ${list(bent.map((c) => `${c.name} (${f(c.whole.summary!.skewness, 2)} and ${f(c.whole.summary!.kurtosis, 2)}, respectively)`))}, which indicates a departure from normality ${ref('hair2022')}; in this case, the median better represents central tendency.`)
        : t(`A assimetria e a curtose situaram-se entre −2 e +2 em ${numeric.length === 1 ? 'essa variável' : 'todas as variáveis numéricas'}, intervalo considerado aceitável ${ref('hair2022')}.`, `Skewness and kurtosis were between −2 and +2 in ${numeric.length === 1 ? 'this variable' : 'all numerical variables'}, a range considered acceptable ${ref('hair2022')}.`))
    tab(`${s.key}#num`, t('Estatística descritiva das variáveis numéricas', 'Descriptive statistics of the numerical variables'), t('Variável', 'Variable'),
      ['n', t('Média', 'Mean'), t('DP', 'SD'), t('Mínimo', 'Minimum'), t('1º quartil', '1st quartile'), t('Mediana', 'Median'), t('3º quartil', '3rd quartile'), t('Máximo', 'Maximum'), t('Assimetria', 'Skewness'), t('Curtose', 'Kurtosis')],
      numeric.map((c): Line => { const v = c.whole.summary!; return [c.name, { v: v.n, digits: 0 }, ...[v.mean, v.sd, v.min, v.q1, v.median, v.q3, v.max, v.skewness, v.kurtosis].map((x) => ({ v: x, digits: 2 }))] }),
      t('DP: desvio-padrão. A curtose é apresentada como excesso em relação à distribuição normal.', 'SD: standard deviation. Kurtosis is presented as excess relative to the normal distribution.'))
  }
  if (words.length) {
    const line = (c: (typeof words)[number]) => {
      const total = c.whole.answers!.reduce((a, b) => a + b, 0)
      return `${c.name}: ${c.levels!.map((x, i) => ({ x, v: c.whole.answers![i] })).sort((a, b) => b.v - a.v).map(({ x, v }) => `${x}, ${pct(v / total)} (n = ${n(v)})`).join('; ')}`
    }
    say(t(`${k.s(words.length, 'Na variável categórica', 'Nas variáveis categóricas')}, a distribuição foi a seguinte. ${words.map(line).join('. ')}.`, `In the categorical ${k.s(words.length, 'variable', 'variables')}, the distribution was as follows. ${words.map(line).join('. ')}.`))
    tab(`${s.key}#cat`, t('Distribuição de frequências das variáveis categóricas', 'Frequency distribution of the categorical variables'), t('Variável', 'Variable'), [t('Categoria', 'Category'), t('Frequência', 'Frequency'), '%'],
      words.flatMap((c) => { const total = c.whole.answers!.reduce((a, b) => a + b, 0); return c.levels!.map((x, i): Line => [c.name, x, { v: c.whole.answers![i], digits: 0 }, { v: (100 * c.whole.answers![i]) / total, digits: 1 }]) }))
  }
  if (r.group) {
    const g = r.group
    say(t(`As distribuições foram também examinadas segundo ${g.name}: ${g.levels.map((x, i) => `${x} (n = ${n(g.sizes[i])})`).join('; ')}.`, `The distributions were also examined by ${g.name}: ${g.levels.map((x, i) => `${x} (n = ${n(g.sizes[i])})`).join('; ')}.`),
      ...numeric.map((c) => t(`Em ${c.name}, as médias foram: ${c.parts.map((p, i) => `${g.levels[i]}, ${f(p.summary?.mean, 2)} (DP = ${f(p.summary?.sd, 2)})`).join('; ')}.`, `In ${c.name}, the means were: ${c.parts.map((p, i) => `${g.levels[i]}, ${f(p.summary?.mean, 2)} (SD = ${f(p.summary?.sd, 2)})`).join('; ')}.`)))
    if (numeric.length) tab(`${s.key}#group`, t(`Estatística descritiva por ${g.name}`, `Descriptive statistics by ${g.name}`), t('Variável', 'Variable'), [g.name, 'n', t('Média', 'Mean'), t('DP', 'SD'), t('Mediana', 'Median'), t('Mínimo', 'Minimum'), t('Máximo', 'Maximum')],
      numeric.flatMap((c) => c.parts.map((p, i): Line => [c.name, g.levels[i], { v: p.n, digits: 0 }, ...[p.summary?.mean, p.summary?.sd, p.summary?.median, p.summary?.min, p.summary?.max].map((x) => ({ v: x ?? null, digits: 2 }))])))
    if (words.length) tab(`${s.key}#groupcat`, t(`Distribuição das variáveis categóricas por ${g.name}`, `Distribution of the categorical variables by ${g.name}`), t('Variável', 'Variable'), [t('Categoria', 'Category'), ...g.levels.map((x) => `${x} (%)`)],
      words.flatMap((c) => c.levels!.map((x, j): Line => [c.name, x, ...c.parts.map((p) => { const total = p.answers?.reduce((a, b) => a + b, 0) ?? 0; return { v: total ? (100 * (p.answers?.[j] ?? 0)) / total : null, digits: 1 } })])), t('Percentuais calculados dentro de cada grupo.', 'Percentages calculated within each group.'))
  }
  k.figs(s.section, s.key)
}

export const chart: Writer<Chart> = (k, r, s) => {
  const { t, n, f, say, list } = k
  const kind = { hist: t('um histograma', 'a histogram'), rain: t('um raincloud, que reúne densidade, diagrama de caixa e casos', 'a raincloud, which combines density, box plot and cases'), bars: t('um gráfico de barras', 'a bar chart'), means: t('um gráfico de barras das médias', 'a bar chart of the means'), line: t('um gráfico de linhas das médias', 'a line chart of the means'), scatter: t('um diagrama de dispersão', 'a scatter plot') }[r.type]
  const what = r.y ? (r.type === 'scatter' ? t(`${r.y} em relação a ${r.x}`, `${r.y} in relation to ${r.x}`) : t(`${r.y} segundo ${r.x}`, `${r.y} by ${r.x}`)) : r.x
  say(t(`Apresenta-se ${kind} de ${what}${r.group ? `, com distinção por ${r.group}` : ''}.`, `The data are presented in ${kind} of ${what}${r.group ? `, distinguished by ${r.group}` : ''}.`),
    cases(k, r.n, r.excluded))
  const fits = r.cloud?.series.flatMap((x) => (x.fit ? [`${x.name ? `${x.name}, ` : ''}r = ${f(x.fit.r, 2)} (n = ${n(Math.round(x.fit.n))})`] : [])) ?? []
  if (fits.length) say(t(`A reta de mínimos quadrados corresponde a: ${list(fits)}.`, `The least squares line corresponds to: ${list(fits)}.`))
  if (r.means) say(t('As barras de erro representam o intervalo de confiança de 95% de cada média.', 'The error bars represent the 95% confidence interval of each mean.'))
  k.figs(s.section, s.key)
}

// ------------------------------------------------------------- exame dos dados
export const inspect: Writer<Inspect> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, pct, ref, stat, explain } = k
  const lost = r.columns.reduce((a, c) => a + c.missing, 0)
  const heavy = r.columns.filter((c) => c.missing / r.n > 0.05)
  const bent = r.columns.filter((c) => Math.abs(c.skewness) > 2 || Math.abs(c.kurtosis) > 2)
  say(
    t(`Foram examinados ${k.count(r.n, 'caso', 'casos')} e ${k.count(r.columns.length, 'variável', 'variáveis')} (${see(`${s.key}#1`)}).`, `The examination covered ${k.count(r.n, 'case', 'cases')} and ${k.count(r.columns.length, 'variable', 'variables')} (${see(`${s.key}#1`)}).`),
    lost ? t(`Os valores ausentes corresponderam a ${pct(lost / (r.n * r.columns.length))} das respostas, e ${n(r.whole)} casos (${pct(r.whole / r.n)}) estavam completos.`, `Missing values corresponded to ${pct(lost / (r.n * r.columns.length))} of the responses, and ${n(r.whole)} cases (${pct(r.whole / r.n)}) were complete.`) : t('Não houve valores ausentes.', 'There were no missing values.'),
    heavy.length ? t(`A proporção de ausentes excedeu 5% em ${list(heavy.map((c) => `${c.name} (${pct(c.missing / r.n)})`))} ${ref('hair2022')}.`, `The proportion of missing values exceeded 5% in ${list(heavy.map((c) => `${c.name} (${pct(c.missing / r.n)})`))} ${ref('hair2022')}.`) : '',
  )
  if (r.little) say(explain('little'), r.little.p < 0.05
    ? t(`A hipótese foi rejeitada (${stat.chi(r.little.stat, r.little.df, r.little.p)}): a ausência não é completamente aleatória, e a exclusão de casos ou a substituição pela média podem introduzir viés.`, `The hypothesis was rejected (${stat.chi(r.little.stat, r.little.df, r.little.p)}): the missingness is not completely at random, and case exclusion or mean replacement may introduce bias.`)
    : t(`A hipótese não foi rejeitada (${stat.chi(r.little.stat, r.little.df, r.little.p)}); o padrão de ausência é compatível com MCAR, embora o teste não o comprove.`, `The hypothesis was not rejected (${stat.chi(r.little.stat, r.little.df, r.little.p)}); the pattern of missingness is compatible with MCAR, although the test does not prove it.`))
  say(
    bent.length ? t(`A assimetria ou a curtose ultrapassou ±2 em ${list(bent.map((c) => c.name))} ${ref('hair2022')}.`, `Skewness or kurtosis exceeded ±2 in ${list(bent.map((c) => c.name))} ${ref('hair2022')}.`) : t(`A assimetria e a curtose situaram-se entre −2 e +2 em todas as variáveis ${ref('hair2022')}.`, `Skewness and kurtosis were between −2 and +2 in all variables ${ref('hair2022')}.`),
    r.columns.some((c) => c.p !== undefined) ? (() => {
      const tested = r.columns.filter((c) => c.p !== undefined), off = tested.filter((c) => c.p! < 0.05)
      return t(`O teste de ${k.inline('shapiro1965')} rejeitou a normalidade univariada em ${n(off.length)} de ${n(tested.length)} variáveis; em amostras grandes, o teste detecta também desvios sem relevância prática.`, `The test by ${k.inline('shapiro1965')} rejected univariate normality in ${n(off.length)} of ${n(tested.length)} variables; in large samples, the test also detects deviations of no practical relevance.`)
    })() : '',
  )
  if (r.mardia) say(explain('mardia'), t(`A assimetria multivariada foi de ${f(r.mardia.skewness, 2)} (${stat.chi(r.mardia.skewStat, r.mardia.skewDf, r.mardia.skewP)}), e a curtose multivariada, de ${f(r.mardia.kurtosis, 2)} (${stat.z(r.mardia.kurtStat, r.mardia.kurtP)}).`, `Multivariate skewness was ${f(r.mardia.skewness, 2)} (${stat.chi(r.mardia.skewStat, r.mardia.skewDf, r.mardia.skewP)}), and multivariate kurtosis was ${f(r.mardia.kurtosis, 2)} (${stat.z(r.mardia.kurtStat, r.mardia.kurtP)}).`),
    r.mardia.skewP < 0.05 || r.mardia.kurtP < 0.05 ? t('A normalidade multivariada foi rejeitada, o que recomenda métodos que não a pressuponham ou erros-padrão robustos.', 'Multivariate normality was rejected, which recommends methods that do not assume it or robust standard errors.') : t('A normalidade multivariada não foi rejeitada.', 'Multivariate normality was not rejected.'))
  if (r.far) say(r.far.length
    ? t(`Pela distância de Mahalanobis, com p < 0,001, identificaram-se ${k.count(r.far.length, 'caso atípico multivariado', 'casos atípicos multivariados')} (${see(`${s.key}#2`)}). Como essa distância é calculada com a média e a covariância de todos os casos, um grupo de atípicos pode mascarar a si próprio ${ref('leys2018')}.`, `By the Mahalanobis distance, with p < .001, ${k.count(r.far.length, 'multivariate outlier was', 'multivariate outliers were')} identified (${see(`${s.key}#2`)}). As this distance is calculated with the mean and covariance of all cases, a group of outliers may mask itself ${ref('leys2018')}.`)
    : t('Pela distância de Mahalanobis, com p < 0,001, não se identificaram casos atípicos multivariados.', 'By the Mahalanobis distance, with p < .001, no multivariate outliers were identified.'))
  if (r.flat.length) say(t(`Em ${k.count(r.flat.length, 'caso', 'casos')}, a resposta foi a mesma em todas as variáveis (${k.s(r.flat.length, 'linha', 'linhas')} ${list(r.flat.map(String))}), padrão que pode indicar resposta desatenta.`, `In ${k.count(r.flat.length, 'case', 'cases')}, the response was the same in all variables (${k.s(r.flat.length, 'row', 'rows')} ${list(r.flat.map(String))}), a pattern that may indicate careless responding.`))
  const w = r.columns.some((c) => c.w !== undefined)
  tab(`${s.key}#1`, t('Valores ausentes e distribuição das variáveis', 'Missing values and distribution of the variables'), t('Variável', 'Variable'), [t('Válidos', 'Valid'), t('Ausentes', 'Missing'), t('Ausentes (%)', 'Missing (%)'), t('Média', 'Mean'), t('DP', 'SD'), t('Assimetria', 'Skewness'), t('Curtose', 'Kurtosis'), ...(w ? ['W', t('Valor-p', 'p-value')] : [])],
    r.columns.map((c): Line => [c.name, { v: c.valid, digits: 0 }, { v: c.missing, digits: 0 }, { v: (100 * c.missing) / r.n, digits: 1 }, { v: c.mean, digits: 2 }, { v: c.sd, digits: 2 }, { v: c.skewness, digits: 2 }, { v: c.kurtosis, digits: 2 }, ...(w ? [c.w ?? null, { p: c.p ?? null }] : [])]), w ? t('DP: desvio-padrão. W: estatística de Shapiro-Wilk.', 'SD: standard deviation. W: Shapiro-Wilk statistic.') : t('DP: desvio-padrão.', 'SD: standard deviation.'))
  if (r.far?.length) tab(`${s.key}#2`, t('Casos atípicos multivariados', 'Multivariate outliers'), t('Linha dos dados', 'Row in the data'), [t('Distância de Mahalanobis ao quadrado', 'Squared Mahalanobis distance'), t('Valor-p', 'p-value')], r.far.map((x): Line => [String(x.row), { v: x.distance, digits: 2 }, { p: x.p }]))
}

// ------------------------------------------------------------- respostas sem atenção
export const careless: Writer<Careless> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, pct, ref, explain } = k
  const enough = r.scales.length >= LEAST_SCALES
  const signs = (x: Careless['suspects'][number]) => Number(x.incoherent) + Number(x.far) + Number(x.flat)
  const strong = r.suspects.filter((x) => signs(x) > 1 || x.flat)
  const [low, far, flat] = [r.suspects.filter((x) => x.incoherent), r.suspects.filter((x) => x.far), r.suspects.filter((x) => x.flat)]
  const index = (id: IndexId) => ({ resampled: t('Consistência pessoal reamostrada', 'Resampled personal reliability'), evenOdd: t('Consistência par-ímpar', 'Even-odd consistency'), distance: t('Distância de Mahalanobis', 'Mahalanobis distance'), twins: t('Sinônimos psicométricos', 'Psychometric synonyms'), run: t('Sequência máxima de respostas idênticas', 'Maximum long string'), spread: t('Variabilidade intraindividual das respostas', 'Intra-individual response variability') }[id])
  say(t(`Foram examinadas as respostas de ${k.count(r.n, 'participante', 'participantes')} a ${k.count(r.items, 'item', 'itens')}${r.scales.length ? `, dos quais se reconheceram ${k.count(r.scales.length, 'escala', 'escalas')} com dois itens ou mais` : ''}.`, `The responses of ${k.count(r.n, 'participant', 'participants')} to ${k.count(r.items, 'item', 'items')} were examined${r.scales.length ? `; ${k.count(r.scales.length, 'scale', 'scales')} with two or more items ${r.scales.length === 1 ? 'was' : 'were'} recognized` : ''}.`),
    t(`Conforme a recomendação de ${k.inline('goldammer2024a')}, combinaram-se um índice de consistência e um de distância.`, `Following the recommendation of ${k.inline('goldammer2024a')}, a consistency index and a distance index were combined.`),
    r.reversed.length ? t(`${k.s(r.reversed.length, 'O item', 'Os itens')} ${list(r.reversed)}, com sentido oposto ao dos demais da escala, ${k.s(r.reversed.length, 'foi recodificado', 'foram recodificados')} para o cálculo.`, `${k.s(r.reversed.length, 'Item', 'Items')} ${list(r.reversed)}, worded in the direction opposite to the others of the scale, ${k.s(r.reversed.length, 'was', 'were')} recoded for the calculation.`) : '')
  if (enough) say(explain('reliabilityWithin'), t(`Foram realizadas ${n(r.splits)} divisões (semente ${r.seed}). Identificou-se consistência inferior a ${f(r.cut, 2)} em ${k.count(low.length, 'participante', 'participantes')}, o que corresponde a ${pct(low.length / r.n)} da amostra; esse limite é um ponto de partida para o exame dos casos ${ref('desimone2015')}.`, `A total of ${n(r.splits)} divisions were performed (seed ${r.seed}). A consistency below ${f(r.cut, 2)} was identified in ${k.count(low.length, 'participant', 'participants')}, which corresponds to ${pct(low.length / r.n)} of the sample; this cutoff is a starting point for examining the cases ${ref('desimone2015')}.`),
    r.scales.length < FEW_SCALES ? t(`Como o instrumento tem ${k.count(r.scales.length, 'escala', 'escalas')}, o índice é pouco preciso e tende a sinalizar também participantes atentos ${ref('goldammer2024b')}.`, `As the instrument has ${k.count(r.scales.length, 'scale', 'scales')}, the index is imprecise and tends to flag attentive participants as well ${ref('goldammer2024b')}.`) : '')
  else say(t(`A consistência pessoal não foi calculada, porque requer ao menos ${n(LEAST_SCALES)} escalas.`, `Personal reliability was not calculated, because it requires at least ${n(LEAST_SCALES)} scales.`))
  if (r.measured.distance) say(far.length ? t(`Pela distância de Mahalanobis, com p < 0,001, ${k.count(far.length, 'participante apresentou', 'participantes apresentaram')} combinação de respostas atípica ${ref('leys2018')}.`, `By the Mahalanobis distance, with p < .001, ${k.count(far.length, 'participant had', 'participants had')} an atypical combination of responses ${ref('leys2018')}.`) : t(`Pela distância de Mahalanobis, com p < 0,001, nenhum participante apresentou combinação de respostas atípica ${ref('leys2018')}.`, `By the Mahalanobis distance, with p < .001, no participant had an atypical combination of responses ${ref('leys2018')}.`))
  say(flat.length ? t(`A mesma resposta em todos os itens foi assinalada por ${k.count(flat.length, 'participante', 'participantes')}.`, `The same response to all items was given by ${k.count(flat.length, 'participant', 'participants')}.`) : t('Nenhum participante assinalou a mesma resposta em todos os itens.', 'No participant gave the same response to all items.'),
    strong.length ? t(`Ao todo, ${k.count(strong.length, 'participante reuniu', 'participantes reuniram')} dois indícios ou resposta invariante (${pct(strong.length / r.n)} da amostra; ${see(`${s.key}#who`)}).`, `In all, ${k.count(strong.length, 'participant showed', 'participants showed')} two signs or invariant responding (${pct(strong.length / r.n)} of the sample; ${see(`${s.key}#who`)}).`) : t('Nenhum participante reuniu dois indícios.', 'No participant showed two signs.'))
  if (r.known) {
    const best = r.known.accuracy.find((a) => a.id === 'resampled')
    say(t(`A classificação conhecida dos participantes (${n(r.known.careless)} desatentos e ${n(r.known.attentive)} atentos) permitiu avaliar a exatidão dos índices (${see(`${s.key}#hit`)}).`, `The known classification of the participants (${n(r.known.careless)} careless and ${n(r.known.attentive)} attentive) made it possible to evaluate the accuracy of the indices (${see(`${s.key}#hit`)}).`),
      best ? t(`A consistência pessoal reamostrada obteve área sob a curva ROC de ${f(best.area)} e, com 5% de falsos positivos, sensibilidade de ${pct(best.found)}.`, `Resampled personal reliability obtained an area under the ROC curve of ${f(best.area)} and, at 5% false positives, a sensitivity of ${pct(best.found)}.`) : '')
  }
  if (r.suspects.length) tab(`${s.key}#who`, t('Participantes com indícios de resposta desatenta', 'Participants with signs of careless responding'), t('Linha dos dados', 'Row in the data'), [t('Indícios', 'Signs'), ...(enough ? [t('Consistência pessoal', 'Personal reliability')] : []), ...(r.measured.distance ? [t('Distância de Mahalanobis (valor-p)', 'Mahalanobis distance (p-value)')] : []), t('Sequência máxima', 'Maximum long string')],
    r.suspects.slice(0, 30).map((x): Line => [String(x.row), { v: signs(x), digits: 0 }, ...(enough ? [{ v: x.resampled, digits: 2 }] : []), ...(r.measured.distance ? [{ p: x.p }] : []), { v: x.run, digits: 0 }]), r.suspects.length > 30 ? t(`Apresentam-se os 30 primeiros de ${n(r.suspects.length)} participantes, em ordem decrescente de indícios.`, `The first 30 of ${n(r.suspects.length)} participants are presented, in decreasing order of signs.`) : undefined)
  if (r.known) tab(`${s.key}#hit`, t('Exatidão dos índices de resposta desatenta', 'Accuracy of the indices of careless responding'), t('Índice', 'Index'), [t('Área sob a curva ROC', 'Area under the ROC curve'), t('Sensibilidade (%)', 'Sensitivity (%)'), t('Ponto de corte', 'Cutoff')],
    r.known.accuracy.map((a): Line => [index(a.id), a.area, { v: 100 * a.found, digits: 1 }, { v: a.cut, digits: 2 }]), t('Sensibilidade e ponto de corte com 5% de falsos positivos.', 'Sensitivity and cutoff at 5% false positives.'))
}

// ----------------------------------------------------------------- confiabilidade
export const reliability: Writer<Reliability> = (k, r, s) => {
  const { t, f, say, see, list, tab, near, ci, explain, ref } = k
  const main = r.omega ?? r.alpha
  const name = r.omega === undefined ? t('O alfa', 'Alpha') : t('O ômega', 'Omega')
  const back = r.each.filter((e) => e.rest < 0)
  const weak = r.each.filter((e) => e.rest >= 0 && e.rest < 0.3)
  const better = r.each.filter((e) => e.dropped !== undefined && e.dropped > r.alpha + 0.01 && e.rest >= 0)
  const level = main < 0.6 ? t('insuficiente', 'insufficient') : main < 0.7 ? t('aceitável apenas em pesquisa exploratória', 'acceptable only in exploratory research') : main <= 0.95 ? t('satisfatória', 'satisfactory') : t('muito alta, o que sugere redundância entre os itens', 'very high, which suggests redundancy among the items')
  say(explain('alpha', 'omega'))
  say(
    t(`A escala é composta por ${k.count(r.items.length, 'item', 'itens')}: ${list(r.items)}.`, `The scale comprises ${k.count(r.items.length, 'item', 'items')}: ${list(r.items)}.`), cases(k, r.n, r.excluded),
  )
  say(
    t(`O alfa de Cronbach foi de ${near(r.alpha, 0.7)} (${ci(r.low, r.high)})${r.omega === undefined ? '' : `, e o ômega de McDonald, de ${near(r.omega, 0.7)}`} (${see(`${s.key}#1`)}).`, `Cronbach’s alpha was ${near(r.alpha, 0.7)} (${ci(r.low, r.high)})${r.omega === undefined ? '' : `, and McDonald’s omega was ${near(r.omega, 0.7)}`} (${see(`${s.key}#1`)}).`),
    back.length ? '' : t(`${name} indica consistência interna ${level} ${ref('hair2019')}.`, `${name} indicates internal consistency that is ${level} ${ref('hair2019')}.`),
    r.items.length === 2 ? t('Com dois itens, o ômega não é identificado, e o alfa equivale à correlação entre eles corrigida pela fórmula de Spearman-Brown quando as variâncias são iguais.', 'With two items, omega is not identified, and alpha equals the correlation between them corrected by the Spearman-Brown formula when the variances are equal.') : r.omega === undefined ? t('O modelo de um fator não teve solução admissível, e o ômega não foi calculado.', 'The one-factor model had no admissible solution, and omega was not calculated.') : '',
  )
  say(
    back.length ? t(`A correlação item-total corrigida foi negativa em ${list(back.map((e) => `${e.name} (${f(e.rest, 2)})`))}, o que sugere item redigido em sentido inverso e não recodificado. Nessa condição, os coeficientes de confiabilidade não são interpretáveis.`, `The corrected item-total correlation was negative in ${list(back.map((e) => `${e.name} (${f(e.rest, 2)})`))}, which suggests a reverse-worded item that was not recoded. In this condition, the reliability coefficients cannot be interpreted.`) : r.items.length === 2 ? t(`A correlação entre os dois itens foi de ${f(r.each[0].rest, 2)}.`, `The correlation between the two items was ${f(r.each[0].rest, 2)}.`) : t(`As correlações item-total corrigidas ${k.ranged(r.each.map((e) => e.rest), 2)}.`, `The corrected item-total correlations ${k.ranged(r.each.map((e) => e.rest), 2)}.`),
    weak.length ? t(`Foram inferiores a 0,30 em ${list(weak.map((e) => `${e.name} (${f(e.rest, 2)})`))}, o que indica baixa associação com o conjunto.`, `They were below 0.30 in ${list(weak.map((e) => `${e.name} (${f(e.rest, 2)})`))}, which indicates a low association with the set.`) : '',
    better.length && !back.length ? t(`A exclusão de ${better.map((e) => `${e.name} (alfa = ${f(e.dropped)})`).join(' ou de ')} elevaria o alfa em mais de 0,01; a decisão deve considerar a cobertura do conteúdo.`, `Excluding ${better.map((e) => `${e.name} (alpha = ${f(e.dropped)})`).join(' or ')} would raise alpha by more than 0.01; the decision should consider content coverage.`) : '',
  )
  tab(`${s.key}#1`, t('Estatísticas dos itens', 'Item statistics'), t('Item', 'Item'), [t('Média', 'Mean'), t('DP', 'SD'), t('Correlação item-total corrigida', 'Corrected item-total correlation'), ...(r.omega === undefined ? [] : [t('Carga', 'Loading')]), ...(r.items.length > 2 ? [t('Alfa sem o item', 'Alpha without the item')] : [])],
    r.each.map((e): Line => [e.name, { v: e.mean, digits: 2 }, { v: e.sd, digits: 2 }, { v: e.rest, digits: 2 }, ...(r.omega === undefined ? [] : [{ v: e.loading ?? null, digits: 2 }]), ...(r.items.length > 2 ? [e.dropped ?? null] : [])]),
    t(`Alfa = ${f(r.alpha)}; alfa padronizado = ${f(r.standardized)}${r.omega === undefined ? '' : `; ômega = ${f(r.omega)}`}. DP: desvio-padrão.`, `Alpha = ${f(r.alpha)}; standardized alpha = ${f(r.standardized)}${r.omega === undefined ? '' : `; omega = ${f(r.omega)}`}. SD: standard deviation.`))
}

// ----------------------------------------------------------------- análise fatorial
export const factor: Writer<Factor> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, pct, stat, explain, ref } = k
  const pca = r.extraction === 'pca'
  const [u, us] = pca ? [t('componente', 'component'), t('componentes', 'components')] : [t('fator', 'factor'), t('fatores', 'factors')]
  const U = u.replace(/^./, (x) => x.toUpperCase())
  const q = r.factors
  const F = (j: number) => t(`${U} ${j + 1}`, `${U} ${j + 1}`)
  const best = r.loadings.map((x) => x.reduce((a, v, j) => (Math.abs(v) > Math.abs(x[a]) ? j : a), 0))
  const top = (i: number) => r.loadings[i][best[i]]
  const order = r.items.map((_, i) => i).sort((a, b) => best[a] - best[b] || Math.abs(top(b)) - Math.abs(top(a)))
  const weak = order.filter((i) => Math.abs(top(i)) < 0.4)
  const torn = order.filter((i) => r.loadings[i].filter((v) => Math.abs(v) >= 0.4).length > 1)
  const poor = order.filter((i) => r.msa[i] < 0.5)
  const total = r.explained.reduce((a, b) => a + b, 0)
  const kmo = r.kmo < 0.5 ? t('inaceitável', 'unacceptable') : r.kmo < 0.6 ? t('muito baixo', 'miserable') : r.kmo < 0.7 ? t('medíocre', 'mediocre') : r.kmo < 0.8 ? t('mediano', 'middling') : r.kmo < 0.9 ? t('bom', 'meritorious') : t('excelente', 'marvelous')
  say(explain(pca ? 'components' : 'factors'))
  say(explain('adequacy'))
  say(cases(k, r.n, r.excluded),
    t(`O KMO foi de ${k.near(r.kmo, 0.5, 2)}, nível ${kmo}, e o teste de Bartlett ${r.bartlett.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a hipótese nula (${stat.chi(r.bartlett.stat, r.bartlett.df, r.bartlett.p)}).`, `The KMO was ${k.near(r.kmo, 0.5, 2)}, a ${kmo} level, and Bartlett’s test ${r.bartlett.p < 0.05 ? 'rejected' : 'did not reject'} the null hypothesis (${stat.chi(r.bartlett.stat, r.bartlett.df, r.bartlett.p)}).`),
    r.kmo >= 0.5 && r.bartlett.p < 0.05 ? t('Os dados foram considerados adequados à análise fatorial.', 'The data were considered suitable for factor analysis.') : t('Os dados não atendem às condições para a análise fatorial, e os resultados a seguir não devem fundamentar conclusões.', 'The data do not meet the conditions for factor analysis, and the following results should not support conclusions.'),
    poor.length ? t(`O índice por item foi inferior a 0,50 em ${list(poor.map((i) => `${r.items[i]} (${f(r.msa[i], 2)})`))}.`, `The index by item was below 0.50 in ${list(poor.map((i) => `${r.items[i]} (${f(r.msa[i], 2)})`))}.`) : '')
  say(explain('parallel'))
  say(
    r.suggested === 0 ? t(`Nenhum autovalor superou o percentil 95 dos dados aleatórios, o que não sustenta a retenção de ${us}; apresenta-se a solução de um ${u} apenas para exame (${see(`${s.key}!0`)}).`, `No eigenvalue exceeded the 95th percentile of the random data, which does not support the retention of ${us}; the one-${u} solution is presented for examination only (${see(`${s.key}!0`)}).`)
      : t(`A análise paralela indicou ${k.count(r.suggested, u, us)} (${see(`${s.key}!0`)})${q === r.suggested ? `, número adotado na solução` : `; por decisão prévia, a solução foi estimada com ${n(q)}`}.`, `Parallel analysis indicated ${k.count(r.suggested, u, us)} (${see(`${s.key}!0`)})${q === r.suggested ? ', the number adopted in the solution' : `; by prior decision, the solution was estimated with ${n(q)}`}.`),
    r.rotation === 'none' && q > 1 ? t(`A extração foi feita por ${pca ? 'componentes principais' : 'resíduos mínimos'}, sem rotação.`, `Extraction was performed by ${pca ? 'principal components' : 'minimum residuals'}, without rotation.`)
      : t(`A extração foi feita por ${pca ? 'componentes principais' : 'resíduos mínimos'}${q > 1 ? `, com rotação ${r.rotation === 'oblimin' ? `oblimin, que admite correlação entre os ${us} ${ref('fabrigar1999')}` : `varimax, que mantém os ${us} não correlacionados`}` : ''}.`, `Extraction was performed by ${pca ? 'principal components' : 'minimum residuals'}${q > 1 ? `, with ${r.rotation === 'oblimin' ? `oblimin rotation, which allows the ${us} to correlate ${ref('fabrigar1999')}` : `varimax rotation, which keeps the ${us} uncorrelated`}` : ''}.`),
  )
  const by = Array.from({ length: q }, (_, j) => order.filter((i) => best[i] === j && Math.abs(top(i)) >= 0.4))
  say(
    t(`${q === 1 ? `O ${u} explica` : `Os ${n(q)} ${us} explicam`} ${pct(total)} da variância dos itens (${see(`${s.key}#1`)}).`, `The ${q === 1 ? `${u} explains` : `${n(q)} ${us} explain`} ${pct(total)} of the variance of the items (${see(`${s.key}#1`)}).`),
    t('Consideraram-se salientes as cargas de valor absoluto igual ou superior a 0,40.', 'Loadings with an absolute value of 0.40 or above were considered salient.'),
    ...by.map((v, j) => (v.length ? t(`${F(j)} (${pct(r.explained[j])} da variância) reúne ${list(v.map((i) => `${r.items[i]} (${f(top(i), 2)})`))}.`, `${F(j)} (${pct(r.explained[j])} of the variance) gathers ${list(v.map((i) => `${r.items[i]} (${f(top(i), 2)})`))}.`) : t(`${F(j)} não apresentou cargas salientes.`, `${F(j)} had no salient loadings.`))),
  )
  const thin = by.flatMap((v, j) => (q > 1 && v.length < 3 ? [j] : []))
  say(
    weak.length ? t(`Não apresentaram carga saliente em nenhum ${u}: ${list(weak.map((i) => r.items[i]))}.`, `No salient loading on any ${u} was found for: ${list(weak.map((i) => r.items[i]))}.`) : '',
    torn.length ? t(`Apresentaram cargas salientes em mais de um ${u}: ${list(torn.map((i) => r.items[i]))}.`, `Salient loadings on more than one ${u} were found for: ${list(torn.map((i) => r.items[i]))}.`) : '',
    thin.length ? t(`${list(thin.map(F))} ${k.s(thin.length, 'é definido', 'são definidos')} por menos de três itens, condição associada a baixa estabilidade da solução em novas amostras.`, `${list(thin.map(F))} ${k.s(thin.length, 'is', 'are')} defined by fewer than three items, a condition associated with low stability of the solution in new samples.`) : '',
    r.phi ? (() => { const pairs = r.phi.flatMap((x, i) => x.slice(0, i).map((v, j) => t(`${F(j)} e ${F(i)}, ${f(v, 2)}`, `${F(j)} and ${F(i)}, ${f(v, 2)}`))); return t(`As correlações entre os ${us} foram: ${pairs.join('; ')}.`, `The correlations between the ${us} were: ${pairs.join('; ')}.`) })() : '',
    !pca && (r.items.length - q) ** 2 <= r.items.length + q ? t('Com esse número de itens, a solução não tem graus de liberdade, e o seu ajuste não pode ser avaliado.', 'With this number of items, the solution has no degrees of freedom, and its fit cannot be assessed.')
      : t(`A raiz da média dos resíduos ao quadrado (RMSR) foi de ${f(r.rmsr)}.`, `The root mean square of the residuals (RMSR) was ${f(r.rmsr)}.`),
  )
  tab(`${s.key}#1`, pca ? t('Cargas dos componentes', 'Component loadings') : t('Cargas fatoriais', 'Factor loadings'), t('Item', 'Item'), [...Array.from({ length: q }, (_, j) => F(j)), t('Comunalidade', 'Communality'), 'KMO'],
    [...order.map((i): Line => [r.items[i], ...r.loadings[i].map((v) => ({ v, digits: 2, strong: Math.abs(v) >= 0.4 })), { v: r.communality[i], digits: 2 }, { v: r.msa[i], digits: 2 }]), [t('Variância explicada', 'Explained variance'), ...r.explained.map((v) => pct(v)), pct(total), null]],
    t('Em negrito, as cargas de valor absoluto igual ou superior a 0,40.', 'In bold, loadings with an absolute value of 0.40 or above.'))
  k.figs(s.section, s.key, () => t('Autovalores observados e percentil 95 dos dados aleatórios', 'Observed eigenvalues and 95th percentile of the random data'))
}

// ------------------------------------------------------------- comparação de médias
const pairRows = (k: Kit, pairs: Pair[]): Line[] => pairs.map((x) => [`${x.a} − ${x.b}`, { v: x.diff, strong: x.holm < 0.05 }, x.low, x.high, `${k.deg(x.df)}`, { v: x.stat, digits: 2 }, { p: x.p }, { p: x.holm }, { v: x.effect, digits: 2 }])
const POST = { tukey: ['tukey1949', 'Tukey'], games: ['games1976', 'Games-Howell'], bonferroni: ['dunn1961', 'Bonferroni'] } as const
const pairTable = (k: Kit, key: string, title: string, pairs: Pair[], post?: keyof typeof POST) =>
  k.tab(key, title, k.t('Comparação', 'Comparison'), [k.t('Diferença', 'Difference'), ...limits(k), k.t('gl', 'df'), 't', k.t('Valor-p', 'p-value'), k.t('Valor-p ajustado', 'Adjusted p-value'), 'd'], pairRows(k, pairs),
    post ? k.t(`Valores-p e intervalos de confiança ajustados pelo procedimento de ${POST[post][1]}. Em negrito, as diferenças significativas após o ajuste. gl: graus de liberdade; d: d de Cohen.`, `p-values and confidence intervals adjusted by the ${POST[post][1]} procedure. In bold, the differences that are significant after the adjustment. df: degrees of freedom; d: Cohen’s d.`) : k.t('Valores-p ajustados pelo procedimento de Holm; intervalos de confiança sem ajuste. Em negrito, as diferenças significativas após o ajuste. gl: graus de liberdade; d: d de Cohen.', 'p-values adjusted by the Holm procedure; unadjusted confidence intervals. In bold, the differences that are significant after the adjustment. df: degrees of freedom; d: Cohen’s d.'))
const pairText = (k: Kit, pairs: Pair[], post?: keyof typeof POST): string[] => {
  const { t, f, pv, ci } = k
  const by = post ? { pt: `Após o ajuste de ${POST[post][1]} ${k.ref(POST[post][0])}`, en: `After the ${POST[post][1]} adjustment ${k.ref(POST[post][0])}` } : { pt: `Após o ajuste de ${k.inline('holm1979')}`, en: `After the adjustment of ${k.inline('holm1979')}` }
  const [real, not] = [pairs.filter((x) => x.holm < 0.05), pairs.filter((x) => x.holm >= 0.05)]
  return [
    real.length ? t(`${by.pt}, foram significativas as diferenças entre ${real.map((x) => `${x.a} e ${x.b} (Δ = ${f(x.diff, 2)}; ${ci(x.low, x.high, 2)}; ${pv(x.holm)}; d = ${f(x.effect, 2)})`).join('; ')}.`, `${by.en}, the differences between the following were significant: ${real.map((x) => `${x.a} and ${x.b} (Δ = ${f(x.diff, 2)}; ${ci(x.low, x.high, 2)}; ${pv(x.holm)}; d = ${f(x.effect, 2)})`).join('; ')}.`) : t(`${by.pt}, nenhuma comparação entre pares foi significativa.`, `${by.en}, no pairwise comparison was significant.`),
    real.length && not.length ? t(`Não foram significativas as demais: ${not.map((x) => `${x.a} e ${x.b} (${pv(x.holm)})`).join('; ')}.`, `The others were not significant: ${not.map((x) => `${x.a} and ${x.b} (${pv(x.holm)})`).join('; ')}.`) : '',
  ]
}
const one = (k: Kit, r: Compare, x: Compared, key: string) => {
  const { t, n, f, say, see, tab, stat, ci, list, ref, explain } = k
  const two = x.groups.length === 2
  const m = x.main
  const means = x.groups.map((g) => t(`${g.name} (M = ${f(g.mean, 2)}; DP = ${f(g.sd, 2)}; n = ${n(g.n)})`, `${g.name} (M = ${f(g.mean, 2)}; SD = ${f(g.sd, 2)}; n = ${n(g.n)})`))
  say(t(`Em ${x.outcome}, as médias observadas foram: ${means.join('; ')} (${see(`${key}#1`)}).`, `In ${x.outcome}, the observed means were: ${means.join('; ')} (${see(`${key}#1`)}).`))
  if (m) {
    say(explain(two ? (m.classic ? 'student' : 'ttest') : 'anova', ...(two || m.pooled ? [] : [m.classic ? 'homogeneous' as const : 'welch' as const])))
    const sig = m.p < 0.05
    const test = two ? stat.t(m.stat, m.df2, m.p) : stat.F(m.stat, m.df1, m.df2, m.p)
    if (two) {
      const [a, b] = x.groups
      const p = x.pairs[0]
      // A estatística t é do primeiro grupo menos o segundo; a diferença segue a mesma direção.
      const [d, low, high] = p.a === a.name ? [p.diff, p.low, p.high] : [-p.diff, -p.high, -p.low]
      const gap = t(`a diferença (${a.name} menos ${b.name}) foi de ${f(d, 2)} (${ci(low, high, 2)}; ${test})`, `the difference (${a.name} minus ${b.name}) was ${f(d, 2)} (${ci(low, high, 2)}; ${test})`)
      say(sig ? t(`${k.upper(gap)}, estatisticamente significativa: ${d > 0 ? a.name : b.name} apresentou média superior à de ${d > 0 ? b.name : a.name}.`, `${k.upper(gap)}, which is statistically significant: ${d > 0 ? a.name : b.name} had a higher mean than ${d > 0 ? b.name : a.name}.`)
        : t(`${k.upper(gap)}, estatisticamente não significativa.`, `${k.upper(gap)}, which is not statistically significant.`),
      t(`O tamanho do efeito, pelo g de Hedges ${ref('hedges1981')}, foi de ${f(m.effect, 2)} (${ci(m.effectLow!, m.effectHigh!, 2)}), magnitude ${magnitude(k, m.effect, D)} ${ref('cohen1988')}.`, `The effect size, by Hedges’ g ${ref('hedges1981')}, was ${f(m.effect, 2)} (${ci(m.effectLow!, m.effectHigh!, 2)}), a ${magnitude(k, m.effect, D)} magnitude ${ref('cohen1988')}.`))
    } else {
      say(sig ? t(`Houve diferença estatisticamente significativa entre as médias (${test}).`, `There was a statistically significant difference between the means (${test}).`) : t(`Não houve diferença estatisticamente significativa entre as médias (${test}).`, `There was no statistically significant difference between the means (${test}).`),
        m.pooled ? t('Como ao menos um grupo não apresentou variação, usou-se a ANOVA clássica.', 'As at least one group showed no variation, classic ANOVA was used.') : '',
        t(`O tamanho do efeito, pelo ômega ao quadrado, foi de ${f(m.effect)}, magnitude ${magnitude(k, m.effect, ETA)} ${ref('cohen1988')}.`, `The effect size, by omega squared, was ${f(m.effect)}, a ${magnitude(k, m.effect, ETA)} magnitude ${ref('cohen1988')}.`))
      if (sig) say(...pairText(k, x.pairs, x.post))
      else say(t('Como o teste global não foi significativo, as comparações entre pares são apresentadas na tabela apenas para referência.', 'As the omnibus test was not significant, the pairwise comparisons are presented in the table for reference only.'))
    }
    say(explain(two ? 'mann' : 'kruskal'), (() => {
      const q = x.ranks!
      const agree = q.p < 0.05 === sig
      const text = two ? `U = ${f(q.stat, 1)}; ${k.pv(q.p)}` : stat.chi(q.stat, q.df!, q.p).replace('χ²', 'H')
      const name = two ? 'Mann-Whitney' : 'Kruskal-Wallis'
      return agree ? t(`O teste de ${name} levou à mesma conclusão (${text}).`, `The ${name} test led to the same conclusion (${text}).`) : t(`O teste de ${name} levou a conclusão diferente (${text}), o que recomenda o exame de valores atípicos e da forma das distribuições antes da conclusão.`, `The ${name} test led to a different conclusion (${text}), which recommends examining outliers and the shape of the distributions before drawing a conclusion.`)
    })())
    say(explain('bayes'), Number.isFinite(m.bayes) ? bayesText(k, m.bayes) : '')
  } else {
    say(explain('factorial'))
    const cross = r.second ? x.terms!.at(-1)! : undefined
    const line = (e: NonNullable<Compared['terms']>[number]) => t(`${e.name} (${stat.F(e.stat, e.df1, e.df2, e.p)}; η² parcial = ${f(e.effect)}, magnitude ${magnitude(k, e.effect, ETA)})`, `${e.name} (${stat.F(e.stat, e.df1, e.df2, e.p)}; partial η² = ${f(e.effect)}, ${magnitude(k, e.effect, ETA)} magnitude)`)
    const [real, not] = [x.terms!.filter((e) => e.p < 0.05), x.terms!.filter((e) => e.p >= 0.05)]
    say(
      real.length ? t(`${k.s(real.length, 'Foi significativo o efeito de', 'Foram significativos os efeitos de')} ${real.map(line).join('; ')} (${see(`${key}#2`)}).`, `${k.s(real.length, 'The effect of the following was significant:', 'The effects of the following were significant:')} ${real.map(line).join('; ')} (${see(`${key}#2`)}).`) : '',
      not.length ? t(`${k.s(not.length, 'Não foi significativo o efeito de', 'Não foram significativos os efeitos de')} ${not.map(line).join('; ')}${real.length ? '' : ` (${see(`${key}#2`)})`}.`, `${k.s(not.length, 'The effect of the following was not significant:', 'The effects of the following were not significant:')} ${not.map(line).join('; ')}${real.length ? '' : ` (${see(`${key}#2`)})`}.`) : '',
      t(`O modelo explica ${k.pct(x.r2)} da variância de ${x.outcome}.`, `The model explains ${k.pct(x.r2)} of the variance of ${x.outcome}.`),
      cross ? (cross.p < 0.05 ? t(`Como a interação foi significativa, a diferença entre os grupos de ${r.group} depende de ${r.second}, e os efeitos principais não devem ser interpretados isoladamente.`, `As the interaction was significant, the difference between the groups of ${r.group} depends on ${r.second}, and the main effects should not be interpreted in isolation.`) : t(`Não se detectou interação entre ${r.group} e ${r.second}.`, `No interaction between ${r.group} and ${r.second} was detected.`)) : '',
    )
    say(t(`As médias ajustadas${r.covariates.length ? ` para o valor médio de ${list(r.covariates)}` : ''} foram: ${x.groups.map((g) => `${g.name}, ${f(g.adjusted, 2)}`).join('; ')}.`, `The adjusted means${r.covariates.length ? ` at the mean value of ${list(r.covariates)}` : ''} were: ${x.groups.map((g) => `${g.name}, ${f(g.adjusted, 2)}`).join('; ')}.`))
  }
  if (x.spread) say(x.spread.p < 0.05 ? t(`O teste de Levene rejeitou a homogeneidade das variâncias (${stat.F(x.spread.stat, x.spread.df1, x.spread.df2, x.spread.p)})${m && !m.pooled && !m.classic ? ', condição que não afeta a validade do teste de Welch' : ', e os valores-p próximos do nível de significância devem ser interpretados com cautela'} ${m && !m.pooled && !m.classic ? ref('delacre2017') : ''}`.trim() + '.', `Levene’s test rejected homogeneity of variances (${stat.F(x.spread.stat, x.spread.df1, x.spread.df2, x.spread.p)})${m && !m.pooled && !m.classic ? ', a condition that does not affect the validity of the Welch test' : ', and p-values close to the significance level should be interpreted with caution'} ${m && !m.pooled && !m.classic ? ref('delacre2017') : ''}`.trim() + '.')
    : t(`O teste de Levene não rejeitou a homogeneidade das variâncias (${stat.F(x.spread.stat, x.spread.df1, x.spread.df2, x.spread.p)}).`, `Levene’s test did not reject homogeneity of variances (${stat.F(x.spread.stat, x.spread.df1, x.spread.df2, x.spread.p)}).`))
  if (x.ordered) {
    const chain = (x.ordered.order === 'up' ? x.groups : [...x.groups].reverse()).map((g) => g.name).join(' ≤ ')
    const [a, b] = [x.ordered.a.p < 0.05, x.ordered.b.p < 0.05]
    say(t(`Testou-se ainda a hipótese ordenada ${chain}, pelo teste F-barra ${ref('vanbrabant2015')}. No teste A, a hipótese nula de igualdade ${a ? 'foi rejeitada' : 'não foi rejeitada'} em favor da ordem (F̄ = ${f(x.ordered.a.stat, 2)}; ${k.pv(x.ordered.a.p)}). No teste B, a hipótese de que a ordem se mantém ${b ? 'foi rejeitada' : 'não foi rejeitada'} (F̄ = ${f(x.ordered.b.stat, 2)}; ${k.pv(x.ordered.b.p)}). ${b ? 'Os dados contrariam a ordem prevista.' : a ? 'Os resultados apoiam a ordem prevista.' : 'Os resultados não fornecem evidência da ordem prevista.'} O teste pressupõe que a ordem tenha sido definida antes do exame dos dados.`,
      `The ordered hypothesis ${chain} was also tested, by the F-bar test ${ref('vanbrabant2015')}. In test A, the null hypothesis of equality ${a ? 'was rejected' : 'was not rejected'} in favor of the order (F̄ = ${f(x.ordered.a.stat, 2)}; ${k.pv(x.ordered.a.p)}). In test B, the hypothesis that the order holds ${b ? 'was rejected' : 'was not rejected'} (F̄ = ${f(x.ordered.b.stat, 2)}; ${k.pv(x.ordered.b.p)}). ${b ? 'The data contradict the predicted order.' : a ? 'The results support the predicted order.' : 'The results provide no evidence of the predicted order.'} The test assumes that the order was defined before examining the data.`))
  }
  const small = x.groups.filter((g) => g.n < 30)
  if (small.length) say(t(`${list(small.map((g) => `${g.name} (n = ${n(g.n)})`))} ${k.s(small.length, 'tem', 'têm')} menos de 30 casos, o que reduz o poder estatístico e a robustez a desvios da normalidade.`, `${list(small.map((g) => `${g.name} (n = ${n(g.n)})`))} ${k.s(small.length, 'has', 'have')} fewer than 30 cases, which reduces statistical power and robustness to departures from normality.`))
  tab(`${key}#1`, t(`Estatísticas de ${x.outcome} por ${r.group}`, `Statistics of ${x.outcome} by ${r.group}`), r.group, ['n', t('Média', 'Mean'), ...(x.terms ? [t('Média ajustada', 'Adjusted mean')] : []), t('DP', 'SD'), t('Mediana', 'Median'), ...limits(k)],
    x.groups.map((g): Line => [g.name, { v: g.n, digits: 0 }, { v: g.mean, digits: 2 }, ...(x.terms ? [{ v: g.adjusted ?? null, digits: 2 }] : []), { v: g.sd, digits: 2 }, { v: g.median, digits: 2 }, { v: g.low, digits: 2 }, { v: g.high, digits: 2 }]), t('Intervalos de confiança da média observada. DP: desvio-padrão.', 'Confidence intervals of the observed mean. SD: standard deviation.'))
  if (x.terms) tab(`${key}#2`, t(`Análise de variância de ${x.outcome}`, `Analysis of variance of ${x.outcome}`), t('Fonte', 'Source'), ['F', t('gl do efeito', 'Effect df'), t('gl do erro', 'Error df'), t('Valor-p', 'p-value'), t('η² parcial', 'Partial η²')], x.terms.map((e): Line => [e.name, { v: e.stat, digits: 2 }, { v: e.df1, digits: 0 }, { v: e.df2, digits: 0 }, { p: e.p }, e.effect]), t('Somas de quadrados do tipo II. gl: graus de liberdade.', 'Type II sums of squares. df: degrees of freedom.'))
  if (m?.classic && x.anova) tab(`${key}#4`, t(`Análise de variância de ${x.outcome}`, `Analysis of variance of ${x.outcome}`), t('Fonte', 'Source'), [t('Soma dos quadrados', 'Sum of squares'), t('gl', 'df'), t('Quadrado médio', 'Mean square'), 'F', t('Valor-p', 'p-value')], [
    [t('Entre grupos', 'Between groups'), x.anova.between, { v: x.anova.df1, digits: 0 }, x.anova.between / x.anova.df1, { v: x.anova.stat, digits: 2 }, { p: x.anova.p }],
    [t('Dentro dos grupos', 'Within groups'), x.anova.within, { v: x.anova.df2, digits: 0 }, x.anova.within / x.anova.df2, null, null],
    [t('Total', 'Total'), x.anova.between + x.anova.within, { v: x.anova.df1 + x.anova.df2, digits: 0 }, null, null, null],
  ], t('gl: graus de liberdade.', 'df: degrees of freedom.'))
  if (m && !two) pairTable(k, `${key}#3`, t(`Comparações entre pares em ${x.outcome}`, `Pairwise comparisons in ${x.outcome}`), x.pairs, x.post)
}
export const compare: Writer<Compare> = (k, r, s) => {
  const { t, f, say, stat, list } = k
  say(t(`Compararam-se os grupos de ${r.group}${r.second ? `, com ${r.second} como segundo fator` : ''}${r.covariates.length ? ` e controle de ${list(r.covariates)}` : ''}.`, `The groups of ${r.group} were compared${r.second ? `, with ${r.second} as a second factor` : ''}${r.covariates.length ? ` and controlling for ${list(r.covariates)}` : ''}.`), cases(k, r.n, r.excluded))
  if (r.manova) say(t(`Com ${r.outcomes.length} variáveis dependentes, realizou-se primeiro a análise multivariada de variância (MANOVA). O traço de Pillai foi de ${f(r.manova.stat)} (${stat.F(r.manova.f, r.manova.df1, r.manova.df2, r.manova.p)}), ${r.manova.p < 0.05 ? 'o que indica diferença entre os grupos no conjunto das variáveis' : 'sem evidência de diferença entre os grupos no conjunto das variáveis'}.`, `With ${r.outcomes.length} dependent variables, a multivariate analysis of variance (MANOVA) was performed first. Pillai’s trace was ${f(r.manova.stat)} (${stat.F(r.manova.f, r.manova.df1, r.manova.df2, r.manova.p)}), ${r.manova.p < 0.05 ? 'which indicates a difference between the groups in the set of variables' : 'with no evidence of a difference between the groups in the set of variables'}.`))
  r.outcomes.forEach((x, i) => one(k, r, x, `${s.key}.${i}`))
  if (r.outcomes.length > 1) say(t('Os testes foram realizados separadamente para cada variável dependente, sem ajuste entre elas.', 'The tests were performed separately for each dependent variable, with no adjustment across them.'))
}

// ------------------------------------------------------- valor de referência
export const reference: Writer<Reference> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, ci, pv, pct, ref, explain } = k
  const goal = `${f(r.value, Math.min(6, (String(r.value).split('.')[1] ?? '').length))}${r.shares ? '%' : ''}`
  if (r.means) {
    say(explain('onesample'))
    for (const x of r.means) say(t(`A média de ${x.name} foi de ${f(x.mean, 2)} (DP = ${f(x.sd, 2)}; n = ${n(x.n)}) e ${x.p < 0.05 ? 'diferiu' : 'não diferiu'} de forma estatisticamente significativa do valor de referência, ${goal} (diferença de ${f(x.diff, 2)}; ${ci(x.low, x.high, 2)}; ${stat.t(x.stat, x.df, x.p)}). O d de Cohen foi de ${f(x.effect, 2)}, magnitude ${magnitude(k, x.effect, D)} ${ref('cohen1988')}.`, `The mean of ${x.name} was ${f(x.mean, 2)} (SD = ${f(x.sd, 2)}; n = ${n(x.n)}) and ${x.p < 0.05 ? 'differed' : 'did not differ'} in a statistically significant way from the reference value, ${goal} (difference of ${f(x.diff, 2)}; ${ci(x.low, x.high, 2)}; ${stat.t(x.stat, x.df, x.p)}). Cohen’s d was ${f(x.effect, 2)}, a ${magnitude(k, x.effect, D)} magnitude ${ref('cohen1988')}.`))
    const odd = r.means.filter((x) => x.p < 0.05 !== x.ranks.p < 0.05)
    say(explain('wilcoxon'), odd.length ? t(`O teste de Wilcoxon levou a conclusão diferente em ${k.list(odd.map((x) => `${x.name} (${pv(x.ranks.p)})`))}, o que recomenda o exame de valores atípicos antes da conclusão.`, `The Wilcoxon test led to a different conclusion in ${k.list(odd.map((x) => `${x.name} (${pv(x.ranks.p)})`))}, which recommends examining outliers before drawing a conclusion.`) : t('O teste de Wilcoxon levou à mesma conclusão.', 'The Wilcoxon test led to the same conclusion.'))
    if (r.means.length === 1 && Number.isFinite(r.means[0].bayes)) say(explain('bayes'), bayesText(k, r.means[0].bayes))
  } else {
    say(explain('binomial'))
    for (const x of r.shares!) say(t(`Em ${x.name}, ${n(x.count)} de ${n(x.n)} participantes (${pct(x.share)}; ${ci(100 * x.low, 100 * x.high, 1)}) responderam “${x.level}”, proporção que ${x.p < 0.05 ? 'diferiu' : 'não diferiu'} de forma estatisticamente significativa do valor de referência, ${goal} (${pv(x.p)}). O h de Cohen foi de ${f(x.effect, 2)}, magnitude ${magnitude(k, x.effect, D)} ${ref('cohen1988')}.`, `In ${x.name}, ${n(x.count)} of ${n(x.n)} participants (${pct(x.share)}; ${ci(100 * x.low, 100 * x.high, 1)}) answered “${x.level}”, a proportion that ${x.p < 0.05 ? 'differed' : 'did not differ'} in a statistically significant way from the reference value, ${goal} (${pv(x.p)}). Cohen’s h was ${f(x.effect, 2)}, a ${magnitude(k, x.effect, D)} magnitude ${ref('cohen1988')}.`))
  }
  const list = r.means ?? r.shares!
  if (list.length > 1) say(t(`Os resultados constam na ${see(`${s.key}#1`)}. Os testes foram realizados separadamente para cada variável, sem ajuste entre elas.`, `The results are in ${see(`${s.key}#1`)}. The tests were performed separately for each variable, with no adjustment across them.`))
  if (r.means) tab(`${s.key}#1`, t(`Comparação das médias com o valor de referência (${goal})`, `Comparison of the means with the reference value (${goal})`), t('Variável', 'Variable'), ['n', t('Média', 'Mean'), t('DP', 'SD'), t('Diferença', 'Difference'), ...limits(k), 't', t('gl', 'df'), t('Valor-p', 'p-value'), 'd'],
    r.means.map((x): Line => [x.name, { v: x.n, digits: 0 }, { v: x.mean, digits: 2 }, { v: x.sd, digits: 2 }, { v: x.diff, digits: 2 }, { v: x.low, digits: 2 }, { v: x.high, digits: 2 }, { v: x.stat, digits: 2 }, { v: x.df, digits: 0 }, { p: x.p }, { v: x.effect, digits: 2 }]), t('Intervalos de confiança da diferença. DP: desvio-padrão; gl: graus de liberdade; d: d de Cohen.', 'Confidence intervals of the difference. SD: standard deviation; df: degrees of freedom; d: Cohen’s d.'))
  else tab(`${s.key}#1`, t(`Comparação das proporções com o valor de referência (${goal})`, `Comparison of the proportions with the reference value (${goal})`), t('Resposta', 'Answer'), [t('Casos', 'Cases'), 'n', '%', ...limits(k), t('Valor-p', 'p-value'), 'h'],
    r.shares!.map((x): Line => [`${x.name}: ${x.level}`, { v: x.count, digits: 0 }, { v: x.n, digits: 0 }, { v: 100 * x.share, digits: 1 }, { v: 100 * x.low, digits: 1 }, { v: 100 * x.high, digits: 1 }, { p: x.p }, { v: x.effect, digits: 2 }]), t('Intervalos de confiança da proporção, em porcentagem. h: h de Cohen.', 'Confidence intervals of the proportion, in percent. h: Cohen’s h.'))
}
export const repeated: Writer<Repeated> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, ci, ref, explain } = k
  const two = r.measures.length === 2
  say(two && !r.group ? explain('paired') : explain('moments'), r.group ? explain('mixed') : '')
  say(cases(k, r.n, r.excluded), t(`As médias foram: ${r.measures.map((m) => `${m.name} (M = ${f(m.mean, 2)}; DP = ${f(m.sd, 2)})`).join('; ')} (${see(`${s.key}#1`)}).`, `The means were: ${r.measures.map((m) => `${m.name} (M = ${f(m.mean, 2)}; SD = ${f(m.sd, 2)})`).join('; ')} (${see(`${s.key}#1`)}).`),
    r.group ? t(`Por ${r.group.name}, as médias foram: ${r.group.levels.map((x, i) => `${x} (n = ${n(r.group!.sizes[i])}), ${r.measures.map((m, j) => `${f(r.group!.means[i][j], 2)} em ${m.name}`).join(', ')}`).join('; ')}.`, `By ${r.group.name}, the means were: ${r.group.levels.map((x, i) => `${x} (n = ${n(r.group!.sizes[i])}), ${r.measures.map((m, j) => `${f(r.group!.means[i][j], 2)} at ${m.name}`).join(', ')}`).join('; ')}.`) : '')
  if (two && !r.group) {
    const p = r.pairs[0]
    say(t(`A diferença média entre ${p.a} e ${p.b} foi de ${f(p.diff, 2)} (${ci(p.low, p.high, 2)}) e ${p.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativa (${stat.t(p.stat, p.df, p.p)}). O d de Cohen, calculado pelo desvio-padrão das diferenças, foi de ${f(p.effect, 2)}, magnitude ${magnitude(k, p.effect, D)} ${ref('cohen1988')}.`, `The mean difference between ${p.a} and ${p.b} was ${f(p.diff, 2)} (${ci(p.low, p.high, 2)}) and ${p.p < 0.05 ? 'was' : 'was not'} statistically significant (${stat.t(p.stat, p.df, p.p)}). Cohen’s d, calculated with the standard deviation of the differences, was ${f(p.effect, 2)}, a ${magnitude(k, p.effect, D)} magnitude ${ref('cohen1988')}.`))
    if (r.bayes !== undefined && Number.isFinite(r.bayes)) say(explain('bayes'), bayesText(k, r.bayes))
  } else {
    const [time, cross, between] = r.group ? [r.tests[0], r.tests[1], r.tests[2]] : [r.tests[0]]
    const eff = (e: typeof time) => t(`${stat.F(e.stat, e.df1, e.df2, e.corrected)}; η² parcial = ${f(e.effect)}`, `${stat.F(e.stat, e.df1, e.df2, e.corrected)}; partial η² = ${f(e.effect)}`)
    say(
      t(`O efeito do momento ${time.corrected < 0.05 ? 'foi' : 'não foi'} estatisticamente significativo (${eff(time)}).`, `The effect of occasion ${time.corrected < 0.05 ? 'was' : 'was not'} statistically significant (${eff(time)}).`),
      cross ? t(`A interação entre momento e ${r.group!.name} ${cross.corrected < 0.05 ? 'foi significativa, o que indica que a mudança difere entre os grupos' : 'não foi significativa, sem evidência de que a mudança difira entre os grupos'} (${eff(cross)}).`, `The interaction between occasion and ${r.group!.name} ${cross.corrected < 0.05 ? 'was significant, which indicates that change differs between the groups' : 'was not significant, with no evidence that change differs between the groups'} (${eff(cross)}).`) : '',
      between ? t(`A diferença geral entre os grupos ${between.p < 0.05 ? 'foi' : 'não foi'} significativa (${stat.F(between.stat, between.df1, between.df2, between.p)}; η² parcial = ${f(between.effect)}).`, `The overall difference between the groups ${between.p < 0.05 ? 'was' : 'was not'} significant (${stat.F(between.stat, between.df1, between.df2, between.p)}; partial η² = ${f(between.effect)}).`) : '',
      r.measures.length > 2 ? t(`O épsilon de Greenhouse-Geisser foi de ${f(r.epsilon)}, e os valores-p apresentados já incorporam a correção.`, `The Greenhouse-Geisser epsilon was ${f(r.epsilon)}, and the p-values presented already incorporate the correction.`) : '',
    )
    if (!two) say(...pairText(k, r.pairs))
    if (!two) pairTable(k, `${s.key}#2`, t('Comparações entre pares de momentos', 'Pairwise comparisons between occasions'), r.pairs)
  }
  if (!r.group) say(explain(two ? 'wilcoxon' : 'friedman'), t(`O teste de ${two ? 'Wilcoxon' : 'Friedman'} levou ${(r.ranks.p < 0.05) === ((two ? r.pairs[0].p : r.tests[0].corrected) < 0.05) ? 'à mesma conclusão' : 'a conclusão diferente'} (${two ? `V = ${f(r.ranks.stat, 1)}; ${k.pv(r.ranks.p)}` : stat.chi(r.ranks.stat, r.ranks.df!, r.ranks.p)}).`, `The ${two ? 'Wilcoxon' : 'Friedman'} test led to ${(r.ranks.p < 0.05) === ((two ? r.pairs[0].p : r.tests[0].corrected) < 0.05) ? 'the same conclusion' : 'a different conclusion'} (${two ? `V = ${f(r.ranks.stat, 1)}; ${k.pv(r.ranks.p)}` : stat.chi(r.ranks.stat, r.ranks.df!, r.ranks.p)}).`))
  tab(`${s.key}#1`, t('Estatísticas por momento', 'Statistics by occasion'), t('Momento', 'Occasion'), [t('Média', 'Mean'), t('DP', 'SD'), t('Mediana', 'Median'), ...limits(k), ...(r.group ? r.group.levels.map((x) => t(`Média (${x})`, `Mean (${x})`)) : [])],
    r.measures.map((m, j): Line => [m.name, { v: m.mean, digits: 2 }, { v: m.sd, digits: 2 }, { v: m.median, digits: 2 }, { v: m.low, digits: 2 }, { v: m.high, digits: 2 }, ...(r.group ? r.group.means.map((v) => ({ v: v[j], digits: 2 })) : [])]), t('DP: desvio-padrão.', 'SD: standard deviation.'))
}

// ------------------------------------------------------------------- correlação
export const relate: Writer<Relate> = (k, r, s) => {
  const { t, n, f, say, list, tab, pv, ci, ref, explain } = k
  const several = r.links.length > 1
  const sorted = [...r.links].sort((a, b) => Math.abs(b.r) - Math.abs(a.r))
  const sym = r.method === 'pearson' ? 'r' : r.method === 'spearman' ? 'ρ' : 'τ'
  const p = (l: (typeof sorted)[number]) => (several ? l.holm : l.p)
  const [real, not] = [sorted.filter((l) => p(l) < 0.05), sorted.filter((l) => p(l) >= 0.05)]
  const sized = r.method !== 'kendall'
  const each = (l: (typeof sorted)[number]) => t(`${l.a} e ${l.b} (${sym} = ${f(l.r, 2)}${l.low !== undefined && l.high !== undefined ? `; ${ci(l.low, l.high, 2)}` : ''}; ${pv(p(l))}${sized && p(l) < 0.05 ? `; magnitude ${magnitude(k, l.r, R)}` : ''})`, `${l.a} and ${l.b} (${sym} = ${f(l.r, 2)}${l.low !== undefined && l.high !== undefined ? `; ${ci(l.low, l.high, 2)}` : ''}; ${pv(p(l))}${sized && p(l) < 0.05 ? `; ${magnitude(k, l.r, R)} magnitude` : ''})`)
  const ns = r.links.map((l) => l.n)
  const [lo, hi] = [Math.min(...ns), Math.max(...ns)]
  say(explain(r.method))
  say(
    t(`Foram examinadas ${k.count(r.variables.length, 'variável', 'variáveis')}, que formam ${k.count(r.links.length, 'par', 'pares')}`, `The analysis examined ${k.count(r.variables.length, 'variable', 'variables')}, forming ${k.count(r.links.length, 'pair', 'pairs')}`) + (lo === hi ? t(`, com ${n(lo)} casos.`, `, with ${n(lo)} cases.`) : t(`; cada par utiliza os casos disponíveis, de ${n(lo)} a ${n(hi)}.`, `; each pair uses the available cases, from ${n(lo)} to ${n(hi)}.`)),
    r.controls.length ? t(`Os coeficientes são parciais, com controle de ${list(r.controls)}.`, `The coefficients are partial, controlling for ${list(r.controls)}.`) : '',
    several ? t(`Os valores-p foram ajustados para múltiplos testes pelo procedimento de ${k.inline('holm1979')}.`, `The p-values were adjusted for multiple tests by the procedure of ${k.inline('holm1979')}.`) : '',
    sized ? t(`Valores absolutos de 0,10, 0,30 e 0,50 foram tomados como limites de magnitude pequena, média e grande ${ref('cohen1988')}.`, `Absolute values of 0.10, 0.30 and 0.50 were taken as thresholds for small, medium and large magnitude ${ref('cohen1988')}.`) : '',
  )
  const [up, down] = [real.filter((l) => l.r > 0), real.filter((l) => l.r < 0)]
  say(
    up.length ? t(`${k.s(up.length, 'Houve associação positiva e significativa', 'Houve associações positivas e significativas')} entre ${up.map(each).join('; ')}.`, `There ${k.s(up.length, 'was a positive and significant association', 'were positive and significant associations')} between ${up.map(each).join('; ')}.`) : '',
    down.length ? t(`${k.s(down.length, 'Houve associação negativa e significativa', 'Houve associações negativas e significativas')} entre ${down.map(each).join('; ')}.`, `There ${k.s(down.length, 'was a negative and significant association', 'were negative and significant associations')} between ${down.map(each).join('; ')}.`) : '',
    not.length ? t(`Não se detectou associação significativa entre ${not.map(each).join('; ')}.`, `No significant association was detected between ${not.map(each).join('; ')}.`) : '',
    k.where(t('Os coeficientes completos constam', 'The complete coefficients are'), ...(r.variables.length > 2 ? [`${s.key}#1`] : []), `${s.key}#2`),
  )
  const same = sorted.filter((l) => Math.abs(l.r) >= 0.9)
  if (same.length) say(t(`Coeficientes de valor absoluto igual ou superior a 0,90, como em ${same.map((l) => `${l.a} e ${l.b}`).join('; ')}, sugerem sobreposição entre as medidas.`, `Coefficients with an absolute value of 0.90 or above, as in ${same.map((l) => `${l.a} and ${l.b}`).join('; ')}, suggest overlap between the measures.`))
  const bayes = sorted.filter((l) => l.bayes !== undefined)
  if (bayes.length) say(explain('bayes'), bayes.length === 1 && !several ? bayesText(k, bayes[0].bayes!) : '', not.some((l) => (l.bayes ?? 1) < 1 / 3) ? t(`Entre os pares sem associação significativa, o fator de Bayes favorece a hipótese nula (BF₁₀ < 1/3) em ${not.filter((l) => (l.bayes ?? 1) < 1 / 3).map((l) => `${l.a} e ${l.b}`).join('; ')}.`, `Among the pairs with no significant association, the Bayes factor favors the null hypothesis (BF₁₀ < 1/3) in ${not.filter((l) => (l.bayes ?? 1) < 1 / 3).map((l) => `${l.a} and ${l.b}`).join('; ')}.`) : '')
  const at = (a: string, b: string) => r.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))!
  if (r.variables.length > 2) tab(`${s.key}#1`, t('Matriz de correlações', 'Correlation matrix'), t('Variável', 'Variable'), r.variables.slice(0, -1), r.variables.slice(1).map((v, i): Line => [v, ...r.variables.slice(0, -1).map((w, j) => (j <= i ? { v: at(v, w).r, digits: 2, strong: p(at(v, w)) < 0.05 } : { v: '' }))]), t('Em negrito, os coeficientes significativos após o ajuste.', 'In bold, the coefficients that are significant after the adjustment.'))
  const ranged = sorted.some((l) => l.low !== undefined)
  tab(`${s.key}#2`, t('Coeficientes de correlação', 'Correlation coefficients'), t('Par', 'Pair'), [sym, ...(ranged ? limits(k) : []), t('Valor-p', 'p-value'), ...(several ? [t('Valor-p ajustado', 'Adjusted p-value')] : []), ...(bayes.length ? ['BF₁₀'] : []), 'n'],
    sorted.map((l): Line => [`${l.a} – ${l.b}`, l.r, ...(ranged ? [l.low ?? null, l.high ?? null] : []), { p: l.p }, ...(several ? [{ p: l.holm }] : []), ...(bayes.length ? [l.bayes === undefined ? null : l.bayes > 1000 ? t('> 1.000', '> 1,000') : { v: l.bayes, digits: 2 }] : []), { v: l.n, digits: 0 }]))
}

// ----------------------------------------------------------------- tabela cruzada
export const crosstab: Writer<Crosstab> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, ci, pv, pct, ref, explain } = k
  const p = r.exact?.p ?? r.p
  const q = Math.min(r.rows.length, r.columns.length) - 1
  const cuts = [0.1, 0.3, 0.5].map((v) => v / Math.sqrt(q)) as [number, number, number]
  const total = r.counts.map((x) => x.reduce((a, b) => a + b, 0))
  const cells = r.residuals.flatMap((x, i) => x.map((v, j) => ({ v, i, j })))
  const [more, less] = [cells.filter((c) => c.v >= 2).sort((a, b) => b.v - a.v), cells.filter((c) => c.v <= -2).sort((a, b) => a.v - b.v)]
  const name = (c: (typeof cells)[number]) => t(`${r.rows[c.i]} e ${r.columns[c.j]} (${pct(r.counts[c.i][c.j] / total[c.i])}; resíduo = ${f(c.v, 2)})`, `${r.rows[c.i]} and ${r.columns[c.j]} (${pct(r.counts[c.i][c.j] / total[c.i])}; residual = ${f(c.v, 2)})`)
  say(explain('chisquare'))
  say(cases(k, r.n, r.excluded), r.small > 0 ? t(`A frequência esperada é inferior a 5 em ${pct(r.small)} das células.`, `The expected frequency is below 5 in ${pct(r.small)} of the cells.`) : t('Nenhuma célula tem frequência esperada inferior a 5.', 'No cell has an expected frequency below 5.'))
  if (r.exact) say(r.exact.simulated ? t('Por esse motivo, o valor-p foi obtido por simulação de Monte Carlo, com 10.000 tabelas de mesmas margens.', 'For this reason, the p-value was obtained by Monte Carlo simulation, with 10,000 tables with the same margins.') : explain('exact'))
  say(
    t(`A associação entre ${r.row} e ${r.column} ${p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativa (${stat.chi(r.stat, r.df, r.exact ? r.p : p)}${r.exact ? `; valor-p ${r.exact.simulated ? 'simulado' : 'exato'}: ${pv(r.exact.p)}` : ''}; ${see(`${s.key}#1`)}).`, `The association between ${r.row} and ${r.column} ${p < 0.05 ? 'was' : 'was not'} statistically significant (${stat.chi(r.stat, r.df, r.exact ? r.p : p)}${r.exact ? `; ${r.exact.simulated ? 'simulated' : 'exact'} p-value: ${pv(r.exact.p)}` : ''}; ${see(`${s.key}#1`)}).`),
    t(`O V de Cramér foi de ${f(r.v, 2)}, magnitude ${magnitude(k, r.v, cuts)} para uma tabela com essas dimensões ${ref('cohen1988')}.`, `Cramér’s V was ${f(r.v, 2)}, a ${magnitude(k, r.v, cuts)} magnitude for a table with these dimensions ${ref('cohen1988')}.`),
    r.odds ? t(`A razão de chances foi de ${f(r.odds.value, 2)} (${ci(r.odds.low, r.odds.high, 2)}).`, `The odds ratio was ${f(r.odds.value, 2)} (${ci(r.odds.low, r.odds.high, 2)}).`) : '',
  )
  if (p < 0.05 && (more.length || less.length)) say(
    t('Os resíduos ajustados indicam as combinações que mais se afastam da independência (valor absoluto igual ou superior a 2).', 'The adjusted residuals indicate the combinations that deviate most from independence (absolute value of 2 or above).'),
    more.length ? t(`Foram mais frequentes que o esperado: ${more.map(name).join('; ')}.`, `More frequent than expected were: ${more.map(name).join('; ')}.`) : '',
    less.length ? t(`Foram menos frequentes que o esperado: ${less.map(name).join('; ')}.`, `Less frequent than expected were: ${less.map(name).join('; ')}.`) : '',
  )
  tab(`${s.key}#1`, t(`Distribuição de ${r.column} segundo ${r.row}`, `Distribution of ${r.column} by ${r.row}`), r.row, [...r.columns.map((c) => `${c}: n (%)`), t('Total', 'Total')], r.rows.map((x, i): Line => [x, ...r.counts[i].map((v, j) => ({ v: `${n(v)} (${pct(v / total[i])})`, strong: Math.abs(r.residuals[i][j]) >= 2 })), { v: total[i], digits: 0 }]), t('Percentuais por linha. Em negrito, as células com resíduo ajustado de valor absoluto igual ou superior a 2.', 'Row percentages. In bold, the cells with an adjusted residual of absolute value 2 or above.'))
}

// ------------------------------------------------------------------- concordância
export const agreement: Writer<Agreement> = (k, r, s) => {
  const { t, f, say, see, tab, ci, pv, pct, ref, explain, list, stat } = k
  const who = t(`Compararam-se ${k.count(r.raters.length, 'avaliação', 'avaliações')} dos mesmos casos: ${list(r.raters)}.`, `The comparison involved ${k.count(r.raters.length, 'rating', 'ratings')} of the same cases: ${list(r.raters)}.`)
  if (r.icc) {
    const pick = (type: string) => r.icc!.find((x) => x.type === type)!
    const word = (v: number) => (v < 0.5 ? t('fraco', 'poor') : v < 0.75 ? t('moderado', 'moderate') : v < 0.9 ? t('bom', 'good') : t('excelente', 'excellent'))
    const [single, mean] = [pick('ICC2'), pick('ICC2k')]
    const range = (x: typeof single) => (word(x.low) === word(x.high) ? t(`no nível ${word(x.low)}`, word(x.low)) : t(`entre os níveis ${word(x.low)} e ${word(x.high)}`, `between ${word(x.low)} and ${word(x.high)}`))
    say(explain('icc'))
    say(who, cases(k, r.n, r.excluded),
      t(`Adotou-se o modelo de efeitos aleatórios de dois fatores, com concordância absoluta. O ICC(2,1), relativo a um único avaliador, foi de ${f(single.value)} (${ci(single.low, single.high)}; ${stat.F(single.f, single.df1, single.df2, single.p)}), e o ICC(2,k), relativo à média dos avaliadores, de ${f(mean.value)} (${ci(mean.low, mean.high)}) (${see(`${s.key}#1`)}).`, `A two-way random-effects model with absolute agreement was adopted. The ICC(2,1), concerning a single rater, was ${f(single.value)} (${ci(single.low, single.high)}; ${stat.F(single.f, single.df1, single.df2, single.p)}), and the ICC(2,k), concerning the mean of the raters, was ${f(mean.value)} (${ci(mean.low, mean.high)}) (${see(`${s.key}#1`)}).`),
      t(`Considerado o intervalo de confiança, como recomendam ${k.inline('koo2016')}, a confiabilidade de um único avaliador situa-se ${range(single)}, e a da média, ${range(mean)} (limites de 0,50, 0,75 e 0,90).`, `Considering the confidence interval, as recommended by ${k.inline('koo2016')}, the reliability of a single rater is ${range(single)}, and that of the mean is ${range(mean)} (thresholds of 0.50, 0.75 and 0.90).`))
    if (r.bland) {
      const b = r.bland
      say(explain('bland'))
      say(t(`A diferença média (${r.raters[0]} menos ${r.raters[1]}) foi de ${f(b.bias)}, com limites de concordância de ${f(b.low)} a ${f(b.high)}; ${k.count(b.outside, 'caso ficou', 'casos ficaram')} fora deles (${pct(b.outside / r.n)}) (${see(`${s.key}!0`)}).`, `The mean difference (${r.raters[0]} minus ${r.raters[1]}) was ${f(b.bias)}, with limits of agreement from ${f(b.low)} to ${f(b.high)}; ${k.count(b.outside, 'case was', 'cases were')} outside them (${pct(b.outside / r.n)}) (${see(`${s.key}!0`)}).`),
        b.slopeP < 0.05 ? t(`A diferença correlaciona-se com a magnitude da medida (r = ${f(b.slope, 2)}; ${pv(b.slopeP)}), o que indica viés proporcional, e os limites não se aplicam igualmente a toda a escala.`, `The difference correlates with the magnitude of the measure (r = ${f(b.slope, 2)}; ${pv(b.slopeP)}), which indicates proportional bias, and the limits do not apply equally across the scale.`) : t(`Não se detectou viés proporcional (r = ${f(b.slope, 2)}; ${pv(b.slopeP)}).`, `No proportional bias was detected (r = ${f(b.slope, 2)}; ${pv(b.slopeP)}).`),
        t('A aceitabilidade desses limites depende da finalidade da medida, e não de critério estatístico.', 'Whether these limits are acceptable depends on the purpose of the measure, not on a statistical criterion.'))
    }
    const names: Record<string, string> = { ICC1: 'ICC(1,1)', ICC1k: 'ICC(1,k)', ICC2: 'ICC(2,1)', ICC2k: 'ICC(2,k)', ICC3: 'ICC(3,1)', ICC3k: 'ICC(3,k)' }
    tab(`${s.key}#1`, t('Coeficientes de correlação intraclasse', 'Intraclass correlation coefficients'), t('Forma', 'Form'), ['ICC', ...limits(k), 'F', t('Valor-p', 'p-value')], r.icc.map((x): Line => [names[x.type] ?? x.type, x.value, x.low, x.high, { v: x.f, digits: 2 }, { p: x.p }]), t('ICC(1): efeitos aleatórios de um fator; ICC(2): dois fatores, concordância absoluta; ICC(3): dois fatores, consistência.', 'ICC(1): one-way random effects; ICC(2): two-way, absolute agreement; ICC(3): two-way, consistency.'))
    if (r.bland) k.figs(s.section, s.key, () => t('Diferenças em função da média das duas medidas (Bland-Altman)', 'Differences as a function of the mean of the two measures (Bland-Altman)'))
  }
  if (r.kappa) {
    const q = r.kappa
    const level = q.value < 0 ? t('inferior ao casual', 'below chance') : q.value <= 0.2 ? t('leve', 'slight') : q.value <= 0.4 ? t('razoável', 'fair') : q.value <= 0.6 ? t('moderado', 'moderate') : q.value <= 0.8 ? t('substancial', 'substantial') : t('quase perfeito', 'almost perfect')
    say(explain('kappa', ...(q.weighted ? ['weighted' as const] : []), ...(q.fleiss ? ['fleiss' as const] : [])))
    say(who, cases(k, r.n, r.excluded),
      t(`A concordância observada foi de ${pct(q.observed)}, e o kappa, de ${f(q.value)} (${ci(q.low, q.high)}; ${pv(q.p)}), nível classificado como ${level} ${ref('landis1977')}.`, `The observed agreement was ${pct(q.observed)}, and kappa was ${f(q.value)} (${ci(q.low, q.high)}; ${pv(q.p)}), a level classified as ${level} ${ref('landis1977')}.`),
      t('O kappa depende da distribuição das categorias, e valores de estudos com prevalências diferentes não são diretamente comparáveis.', 'Kappa depends on the distribution of the categories, and values from studies with different prevalences are not directly comparable.'))
    if (q.table) tab(`${s.key}#2`, t(`Classificações de ${r.raters[0]} e ${r.raters[1]}`, `Ratings by ${r.raters[0]} and ${r.raters[1]}`), r.raters[0], q.levels.map((x) => `${r.raters[1]}: ${x}`), q.levels.map((x, i): Line => [x, ...q.table![i].map((v, j) => ({ v, digits: 0, strong: i === j }))]), t('Em negrito, as classificações concordantes.', 'In bold, the concordant ratings.'))
  }
}
