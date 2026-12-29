import { changeP, FEW_MOVES } from '../../stats/change.report.ts'
import type { Change } from '../../stats/change.ts'
import { SILHOUETTE } from '../../stats/clusters.report.ts'
import type { Clusters } from '../../stats/clusters.ts'
import { ODD_CELL, termName } from '../../stats/loglinear.report.ts'
import type { Loglinear } from '../../stats/loglinear.ts'
import { mainScore, MEMORY, WORTH } from '../../stats/neural.report.ts'
import type { Neural, Score } from '../../stats/neural.ts'
import { asks, outcomeOf, paths } from '../../stats/rules.report.ts'
import type { Rules } from '../../stats/rules.ts'
import type { Kit, Line, Value } from './kit.ts'
import { cases, type Writer } from './writer.ts'

// ------------------------------------------- mudança de resposta (McNemar, Bowker)
export const change: Writer<Change> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, ci, pv, pct, explain } = k
  const two = r.levels.length === 2
  const p = changeP(r)
  const real = p < 0.05
  const exact = r.exact !== undefined && r.moved < FEW_MOVES
  const [no, yes] = r.levels
  say(explain(two ? 'mcnemar' : 'bowker'))
  say(cases(k, r.n, r.excluded), r.moved ? t(`Entre ${r.before} e ${r.after}, ${k.count(r.moved, 'participante alterou', 'participantes alteraram')} a resposta (${pct(r.moved / r.n)}).`, `Between ${r.before} and ${r.after}, ${k.count(r.moved, 'participant', 'participants')} changed their response (${pct(r.moved / r.n)}).`)
    : t(`Nenhum participante alterou a resposta entre ${r.before} e ${r.after}, e o teste não se aplica.`, `No participant changed their response between ${r.before} and ${r.after}, and the test does not apply.`))
  if (r.moved) {
    if (exact) say(t(`Como o número de respostas alteradas é inferior a ${FEW_MOVES}, adotou-se o valor-p exato, obtido da distribuição binomial.`, `As the number of changed responses is below ${FEW_MOVES}, the exact p-value, obtained from the binomial distribution, was adopted.`))
    say(t(`A distribuição das respostas ${real ? 'diferiu' : 'não diferiu'} de forma estatisticamente significativa entre as duas medições (${stat.chi(r.stat, r.df, r.p)}${exact ? `; valor-p exato: ${pv(r.exact)}` : ''}; ${see(`${s.key}#1`)}).`, `The distribution of the responses ${real ? 'differed' : 'did not differ'} in a statistically significant way between the two measurements (${stat.chi(r.stat, r.df, r.p)}${exact ? `; exact p-value: ${pv(r.exact)}` : ''}; ${see(`${s.key}#1`)}).`),
      r.shift ? t(`A proporção de “${yes}” passou de ${pct(r.shift.before)} para ${pct(r.shift.after)}, diferença de ${f(100 * r.shift.difference, 1)} pontos percentuais (${ci(100 * r.shift.low, 100 * r.shift.high, 1)}): ${n(r.counts[0][1])} de “${no}” para “${yes}” e ${n(r.counts[1][0])} no sentido inverso.`, `The proportion of “${yes}” went from ${pct(r.shift.before)} to ${pct(r.shift.after)}, a difference of ${f(100 * r.shift.difference, 1)} percentage points (${ci(100 * r.shift.low, 100 * r.shift.high, 1)}): ${n(r.counts[0][1])} from “${no}” to “${yes}” and ${n(r.counts[1][0])} in the opposite direction.`) : '',
      r.odds && Number.isFinite(r.odds.value) && r.odds.value > 0 ? t(`A razão de chances condicional foi de ${f(r.odds.value, 2)} (${ci(r.odds.low, r.odds.high, 2)}).`, `The conditional odds ratio was ${f(r.odds.value, 2)} (${ci(r.odds.low, r.odds.high, 2)}).`) : '')
  }
  tab(`${s.key}#1`, t(`Respostas em ${r.before} e em ${r.after}`, `Responses in ${r.before} and in ${r.after}`), r.before, [...r.levels.map((l) => `${r.after}: ${l}`), t('Total', 'Total')], r.levels.map((l, i): Line => [l, ...r.counts[i].map((v, j) => ({ v, digits: 0, strong: i !== j && v > 0 })), { v: r.counts[i].reduce((a, b) => a + b, 0), digits: 0 }]), t('Em negrito, as respostas que se alteraram entre as medições.', 'In bold, the responses that changed between the measurements.'))
  if (r.moved) k.figs(s.section, s.key, () => t('Número de participantes que alteraram a resposta, por sentido da mudança', 'Number of participants who changed their response, by direction of the change'))
}

// ------------------------------------------------------------- modelo log-linear
export const loglinear: Writer<Loglinear> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, explain, list } = k
  const m = r.final
  const full = m.df === 0
  const odd = r.cells.filter((c) => Math.abs(c.residual) >= ODD_CELL).sort((a, b) => Math.abs(b.residual) - Math.abs(a.residual))
  const cell = (c: Loglinear['cells'][number]) => c.at.map((v, i) => `${r.names[i]}: ${r.levels[i][v]}`).join(', ')
  const top = Math.max(1, ...r.links.map((l) => l.term.length))
  say(explain('loglinear'))
  say(cases(k, r.n, r.excluded), t(`As variáveis são ${list(r.names)}, com ${n(r.cells.length)} combinações de categorias.`, `The variables are ${list(r.names)}, with ${n(r.cells.length)} combinations of categories.`),
    r.search ? t('O modelo foi obtido por eliminação regressiva a partir do modelo saturado, com retirada, a cada etapa, do termo de maior ordem de menor contribuição (critério de permanência: p < 0,05).', 'The model was obtained by backward elimination from the saturated model, removing at each step the highest-order term with the smallest contribution (criterion for retention: p < .05).') : '',
    r.small > 0 ? t(`A frequência esperada é inferior a 5 em ${pct(r.small)} das combinações${r.small > 0.2 ? ', o que reduz a precisão dos valores-p' : ''}.`, `The expected frequency is below 5 in ${pct(r.small)} of the combinations${r.small > 0.2 ? ', which reduces the precision of the p-values' : ''}.`) : '')
  say(r.links.length ? t(`O modelo final contém ${k.count(r.links.length, 'termo de associação', 'termos de associação')}: ${r.links.map((l) => termName(r, l.term)).join('; ')} (${see(`${s.key}#1`)}).`, `The final model contains ${k.count(r.links.length, 'association term', 'association terms')}: ${r.links.map((l) => termName(r, l.term)).join('; ')} (${see(`${s.key}#1`)}).`) : t('O modelo final não contém termos de associação, o que corresponde à independência entre as variáveis.', 'The final model contains no association terms, which corresponds to independence among the variables.'),
    full ? t('Trata-se do modelo saturado, que reproduz exatamente as frequências observadas e não tem graus de liberdade para o teste de ajuste.', 'This is the saturated model, which reproduces the observed frequencies exactly and has no degrees of freedom for the fit test.')
      : t(`O ajuste às frequências observadas ${m.p >= 0.05 ? 'foi adequado' : 'foi insatisfatório'} (razão de verossimilhança: ${stat.chi(m.g2, m.df, m.p)}).`, `The fit to the observed frequencies ${m.p >= 0.05 ? 'was adequate' : 'was unsatisfactory'} (likelihood ratio: ${stat.chi(m.g2, m.df, m.p)}).`),
    top > 2 ? t('A presença de termo de ordem superior indica que a associação entre duas variáveis varia conforme as categorias de outra, de modo que as associações duas a duas não devem ser interpretadas isoladamente.', 'The presence of a higher-order term indicates that the association between two variables varies with the categories of another, so the pairwise associations should not be interpreted in isolation.') : '')
  if (r.odds.length) say(t(`As razões de chances condicionais estimadas pelo modelo foram: ${r.odds.map((o) => `${r.names[o.a]} e ${r.names[o.b]}, ${f(o.value, 2)}`).join('; ')}.`, `The conditional odds ratios estimated by the model were: ${r.odds.map((o) => `${r.names[o.a]} and ${r.names[o.b]}, ${f(o.value, 2)}`).join('; ')}.`))
  if (odd.length) say(t(`As combinações com maior afastamento em relação ao modelo foram: ${odd.slice(0, 3).map((c) => `${cell(c)} (resíduo = ${f(c.residual, 2)})`).join('; ')}.`, `The combinations with the largest deviation from the model were: ${odd.slice(0, 3).map((c) => `${cell(c)} (residual = ${f(c.residual, 2)})`).join('; ')}.`))
  if (r.links.length) tab(`${s.key}#1`, t('Termos de associação do modelo log-linear', 'Association terms of the log-linear model'), t('Termo', 'Term'), ['G²', t('Graus de liberdade', 'Degrees of freedom'), t('Valor-p', 'p-value')], r.links.map((l): Line => [termName(r, l.term), l.g2 === undefined ? null : { v: l.g2, digits: 2 }, l.df === undefined ? null : { v: l.df, digits: 0 }, { p: l.p ?? null }]), t('G²: perda de ajuste com a retirada do termo. Sem valor, o termo integra outro de ordem superior.', 'G²: loss of fit when the term is removed. Without a value, the term is part of a higher-order one.'))
  if (r.cells.length <= 64) tab(`${s.key}#2`, t('Frequências observadas e esperadas pelo modelo', 'Observed frequencies and those expected by the model'), t('Combinação', 'Combination'), [t('Observada', 'Observed'), t('Esperada', 'Expected'), t('Resíduo de Pearson', 'Pearson residual')], r.cells.map((c): Line => [cell(c), { v: c.observed, digits: 0 }, { v: c.expected, digits: 1 }, { v: c.residual, digits: 2, strong: Math.abs(c.residual) >= ODD_CELL }]))
}

// ------------------------------------------------------------------ agrupamentos
export const clusters: Writer<Clusters> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, ref, explain, list } = k
  const pick = r.fits.find((x) => x.k === r.chosen)!
  const best = r.fits.reduce((a, x) => (x.silhouette > a.silhouette ? x : a))
  const name = (i: number) => t(`Grupo ${i + 1}`, `Group ${i + 1}`)
  const v = pick.silhouette
  const means = r.method === 'kmeans'
  say(explain(means ? 'kmeans' : r.method === 'ward' ? 'ward' : 'linkage', 'silhouette'))
  say(cases(k, r.n, r.excluded), t(`${k.s(r.names.length, 'A variável de agrupamento é', 'As variáveis de agrupamento são')} ${list(r.names)}, ${k.s(r.names.length, r.standard ? 'padronizada' : 'mantida na escala original', r.standard ? 'padronizadas para que tenham o mesmo peso' : 'mantidas na escala original')}, com distância euclidiana.`, `The clustering ${k.s(r.names.length, 'variable is', 'variables are')} ${list(r.names)}, ${r.standard ? `standardized${r.names.length > 1 ? ' so as to have equal weight' : ''}` : 'kept on the original scale'}, with Euclidean distance.`),
    means ? t(`Para cada número de grupos, realizaram-se ${k.count(r.starts, 'inicialização aleatória', 'inicializações aleatórias')} (semente ${r.seed}), com retenção da solução de menor soma de quadrados interna.`, `For each number of groups, ${k.count(r.starts, 'random start was', 'random starts were')} performed (seed ${r.seed}), retaining the solution with the smallest within-group sum of squares.`)
      : r.method === 'ward' ? '' : r.method === 'average' ? t('A distância entre dois grupos é a média das distâncias entre os seus casos.', 'The distance between two groups is the mean of the distances between their cases.') : t('A distância entre dois grupos é a maior distância entre os seus casos.', 'The distance between two groups is the largest distance between their cases.'))
  say(r.automatic ? t(`Entre as soluções com ${n(r.fits[0].k)} a ${n(r.fits.at(-1)!.k)} grupos, a de maior silhueta média foi a de ${n(r.chosen)} grupos (${see(`${s.key}#fits`)}).`, `Among the solutions with ${n(r.fits[0].k)} to ${n(r.fits.at(-1)!.k)} groups, the one with the highest mean silhouette was that with ${n(r.chosen)} groups (${see(`${s.key}#fits`)}).`)
    : t(`Adotou-se, por decisão prévia, a solução com ${n(r.chosen)} grupos${best.k === r.chosen ? ', que também é a de maior silhueta média' : `; a maior silhueta média corresponde à de ${n(best.k)} grupos (${f(best.silhouette, 2)})`} (${see(`${s.key}#fits`)}).`, `The solution with ${n(r.chosen)} groups was adopted by prior decision${best.k === r.chosen ? ', which is also the one with the highest mean silhouette' : `; the highest mean silhouette corresponds to that with ${n(best.k)} groups (${f(best.silhouette, 2)})`} (${see(`${s.key}#fits`)}).`),
    t(`A silhueta média foi de ${f(v, 2)}, valor que ${v <= SILHOUETTE[0] ? 'não indica estrutura de grupos substancial' : v <= SILHOUETTE[1] ? 'indica estrutura fraca, possivelmente artificial' : v <= SILHOUETTE[2] ? 'indica estrutura razoável' : 'indica estrutura forte'} ${ref('kaufman1990')}.`, `The mean silhouette was ${f(v, 2)}, a value that ${v <= SILHOUETTE[0] ? 'does not indicate a substantial group structure' : v <= SILHOUETTE[1] ? 'indicates a weak structure, possibly artificial' : v <= SILHOUETTE[2] ? 'indicates a reasonable structure' : 'indicates a strong structure'} ${ref('kaufman1990')}.`),
    t(`As diferenças entre os grupos correspondem a ${pct(pick.between)} da variação total.`, `The differences between the groups correspond to ${pct(pick.between)} of the total variation.`),
    r.sampled ? t(`A silhueta foi calculada em uma amostra aleatória de ${n(r.sampled)} casos.`, `The silhouette was calculated on a random sample of ${n(r.sampled)} cases.`) : '')
  r.groups.forEach((g, i) => say(t(`O ${name(i).toLowerCase()} reúne ${k.count(g.n, 'caso', 'casos')} (${pct(g.n / r.n)}), com as seguintes médias${i ? '' : ', seguidas do afastamento em relação à média geral em desvios-padrão'}: ${r.names.map((x, j) => `${x}, ${f(g.means[j], 2)} (${g.gaps[j] > 0 ? '+' : ''}${f(g.gaps[j], 2)})`).join('; ')}.`, `${name(i)} comprises ${k.count(g.n, 'case', 'cases')} (${pct(g.n / r.n)}), with the following means${i ? '' : ', followed by the deviation from the overall mean in standard deviations'}: ${r.names.map((x, j) => `${x}, ${f(g.means[j], 2)} (${g.gaps[j] > 0 ? '+' : ''}${f(g.gaps[j], 2)})`).join('; ')}.`)))
  tab(`${s.key}#fits`, t('Comparação das soluções por número de grupos', 'Comparison of the solutions by number of groups'), t('Número de grupos', 'Number of groups'), [t('Silhueta média', 'Mean silhouette'), t('Variação entre os grupos (%)', 'Variation between groups (%)'), t('Menor grupo (n)', 'Smallest group (n)')], r.fits.map((x): Line => [String(x.k), { v: x.silhouette, strong: x === best }, { v: 100 * x.between, digits: 1 }, { v: x.smallest, digits: 0 }]), t('Em negrito, a maior silhueta média.', 'In bold, the highest mean silhouette.'))
  tab(`${s.key}#own`, t('Médias por grupo', 'Means by group'), t('Variável', 'Variable'), [...r.groups.map((_, i) => name(i)), t('Total', 'Total')], r.names.map((x, j): Line => [x, ...r.groups.map((g) => ({ v: g.means[j], digits: 2 })), { v: r.overall[j].mean, digits: 2 }]))
  k.figs(s.section, s.key, (_, own) => (own.includes('dendrogram') ? t('Dendrograma, com a linha tracejada no nível de corte', 'Dendrogram, with the dashed line at the cutting level') : t('Médias padronizadas por grupo', 'Standardized means by group')))
  say(t('Diferenças entre os grupos nas próprias variáveis de agrupamento decorrem do procedimento e não constituem evidência independente da existência de tipos.', 'Differences between the groups on the clustering variables themselves follow from the procedure and do not constitute independent evidence of the existence of types.'))
}

// -------------------------------------------------------------- árvore de decisão
const hitsTable = (k: Kit, key: string, hits: number[][], levels: string[]) => k.tab(key, k.t('Classificação na validação cruzada', 'Classification in cross-validation'), k.t('Categoria observada', 'Observed category'), [...levels.map((l) => k.t(`Classificado em ${l}`, `Classified as ${l}`)), k.t('Acerto (%)', 'Correct (%)')], hits.map((h, i): Line => [levels[i], ...h.map((v, j) => ({ v, digits: 0, strong: i === j })), { v: (100 * h[i]) / h.reduce((a, b) => a + b, 0), digits: 1 }]))
export const rules: Writer<Rules> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, explain, list } = k
  const none = r.nodes.length === 1
  const step = r.steps[r.chosen]
  const ends = paths(r, t)
  const order = r.names.map((name, i) => ({ name, v: r.importance[i] })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)
  say(explain('cart'))
  say(cases(k, r.n, r.excluded), t(`O resultado é ${r.outcome}, e ${k.s(r.names.length, 'a variável explicativa é', 'as variáveis explicativas são')} ${list(r.names)}. Cada nó terminal reúne ao menos ${k.count(r.least, 'caso', 'casos')}.`, `The outcome is ${r.outcome}, and the explanatory ${k.s(r.names.length, 'variable is', 'variables are')} ${list(r.names)}. Each terminal node comprises at least ${k.count(r.least, 'case', 'cases')}.`),
    t(`A árvore foi podada pelo erro na validação cruzada com ${n(r.folds)} partes (semente ${r.seed}), ${r.size === 'best' ? 'com adoção da árvore de menor erro' : 'com adoção da menor árvore cujo erro não excede em mais de um erro-padrão o mínimo'}.`, `The tree was pruned by the error in ${n(r.folds)}-fold cross-validation (seed ${r.seed}), ${r.size === 'best' ? 'adopting the tree with the lowest error' : 'adopting the smallest tree whose error does not exceed the minimum by more than one standard error'}.`))
  if (none) return void say(t('Nenhuma divisão reduziu o erro de predição em casos não utilizados na construção, de modo que a árvore final contém apenas o nó inicial.', 'No split reduced the prediction error in cases not used in the construction, so the final tree contains only the root node.'))
  say(t(`A árvore final tem ${k.count(step.splits, 'divisão', 'divisões')} e ${k.count(ends.length, 'nó terminal', 'nós terminais')} (${see(`${s.key}#1`, `${s.key}!0`)}). A primeira divisão é ${asks(r, r.nodes[0].split!, t)}.`, `The final tree has ${k.count(step.splits, 'split', 'splits')} and ${k.count(ends.length, 'terminal node', 'terminal nodes')} (${see(`${s.key}#1`, `${s.key}!0`)}). The first split is ${asks(r, r.nodes[0].split!, t)}.`),
    order.length > 1 ? t(`Na importância relativa, que soma 100%, as variáveis de maior contribuição foram ${list(order.slice(0, 3).map((x) => `${x.name} (${pct(x.v)})`))}.`, `In the relative importance, which adds up to 100%, the variables with the largest contribution were ${list(order.slice(0, 3).map((x) => `${x.name} (${pct(x.v)})`))}.`) : '')
  say(r.levels ? t(`Na validação cruzada, ${pct(r.correct!)} dos casos foram classificados corretamente, ante ${pct(r.chance!)} obtidos pela atribuição de todos à categoria mais frequente${r.correct! <= r.chance! ? '; a árvore não supera essa referência' : ''}.`, `In cross-validation, ${pct(r.correct!)} of the cases were classified correctly, against ${pct(r.chance!)} obtained by assigning all of them to the most frequent category${r.correct! <= r.chance! ? '; the tree does not outperform this reference' : ''}.`)
    : t(`Na validação cruzada, a árvore predisse ${pct(r.r2!)} da variância de ${r.outcome}, com raiz do erro quadrático médio de ${f(r.rmse!, 2)}.`, `In cross-validation, the tree predicted ${pct(r.r2!)} of the variance of ${r.outcome}, with a root mean squared error of ${f(r.rmse!, 2)}.`))
  tab(`${s.key}#1`, t('Nós terminais da árvore de decisão', 'Terminal nodes of the decision tree'), t('Condições', 'Conditions'), r.levels ? [t('Categoria predita', 'Predicted category'), t('Casos na categoria (%)', 'Cases in the category (%)'), 'n'] : [t('Média', 'Mean'), t('Desvio-padrão', 'Standard deviation'), 'n'], ends.map(({ node, when }): Line => r.levels ? [when, outcomeOf(r, node, t), { v: (100 * node.counts![node.value]) / node.n, digits: 1 }, { v: node.n, digits: 0 }] : [when, { v: node.value, digits: 2 }, { v: node.sd!, digits: 2 }, { v: node.n, digits: 0 }]))
  k.figs(s.section, s.key, (i) => (i ? t('Importância relativa das variáveis (%)', 'Relative importance of the variables (%)') : t(`Árvore de decisão para ${r.outcome}; à esquerda, os casos que atendem à condição`, `Decision tree for ${r.outcome}; on the left, the cases that meet the condition`)))
  if (r.hits) hitsTable(k, `${s.key}#hits`, r.hits, r.levels!)
}

// ------------------------------------------------------------------- rede neural
export const neural: Writer<Neural> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, ref, explain, list } = k
  const words = !!r.levels
  const [net, reg] = [mainScore(r.network), mainScore(r.regression)]
  const plain = words ? t(r.levels!.length > 2 ? 'regressão logística multinomial' : 'regressão logística', r.levels!.length > 2 ? 'multinomial logistic regression' : 'logistic regression') : t('regressão linear', 'linear regression')
  const what = words ? t('a proporção de acertos', 'the proportion of correct classifications') : t('a variância predita', 'the predicted variance')
  const order = r.names.map((name, i) => ({ name, v: r.importance[i] })).sort((a, b) => b.v - a.v)
  say(explain('neural'))
  say(cases(k, r.n, r.excluded), t(`O resultado é ${r.outcome}, e ${k.s(r.names.length, 'a variável de entrada é', 'as variáveis de entrada são')} ${list(r.names)}. A rede tem ${k.count(r.hidden, 'neurônio', 'neurônios')} na camada oculta e ${n(r.weights)} pesos, com penalização de ${f(r.decay, 2)} ${ref('venables2002')}.`, `The outcome is ${r.outcome}, and the input ${k.s(r.names.length, 'variable is', 'variables are')} ${list(r.names)}. The network has ${k.count(r.hidden, 'neuron', 'neurons')} in the hidden layer and ${n(r.weights)} weights, with a penalty of ${f(r.decay, 2)} ${ref('venables2002')}.`),
    t(`O desempenho foi estimado por validação cruzada com ${n(r.folds)} partes e ${k.count(r.starts, 'inicialização', 'inicializações')} por ajuste (semente ${r.seed}), e comparado, nas mesmas partes, ao da ${plain}.`, `Performance was estimated by ${n(r.folds)}-fold cross-validation with ${k.count(r.starts, 'start', 'starts')} per fit (seed ${r.seed}), and compared, on the same folds, with that of ${plain}.`),
    r.n < 10 * r.weights ? t('O número de casos é pequeno em relação ao de pesos, e os resultados têm caráter exploratório.', 'The number of cases is small relative to the number of weights, and the results are exploratory.') : '')
  say(t(`Em casos não utilizados no ajuste, ${what} foi de ${pct(net)} na rede e de ${pct(reg)} na ${plain} (${see(`${s.key}#1`)}). ${net - reg > WORTH ? 'A rede superou a regressão, o que sugere relações não lineares ou interações não especificadas nesta.' : 'A rede não superou de modo relevante a regressão, que é preferível por ser interpretável.'}`, `In cases not used in the fit, ${what} was ${pct(net)} for the network and ${pct(reg)} for ${plain} (${see(`${s.key}#1`)}). ${net - reg > WORTH ? 'The network outperformed the regression, which suggests nonlinear relationships or interactions not specified in the latter.' : 'The network did not materially outperform the regression, which is preferable for being interpretable.'}`),
    words ? t(`A atribuição de todos os casos à categoria mais frequente acertaria ${pct(r.chance!)}.`, `Assigning all cases to the most frequent category would be correct for ${pct(r.chance!)}.`) : '',
    mainScore(r.training) - net > MEMORY ? t(`Nos casos do ajuste, o valor foi de ${pct(mainScore(r.training))}, diferença que indica sobreajuste.`, `In the cases used in the fit, the value was ${pct(mainScore(r.training))}, a difference that indicates overfitting.`) : '')
  say(t(`A importância de cada variável, medida pela redução do desempenho com a permutação dos seus valores ${ref('breiman2001')}, foi, em pontos percentuais: ${order.map((x) => `${x.name}, ${f(100 * x.v, 1)}`).join('; ')}.`, `The importance of each variable, measured by the reduction in performance when its values are permuted ${ref('breiman2001')}, was, in percentage points: ${order.map((x) => `${x.name}, ${f(100 * x.v, 1)}`).join('; ')}.`))
  const row = (x: Score): Value[] => (words ? [{ v: 100 * x.correct!, digits: 1 }, x.loss ?? null, ...(r.network.auc === undefined ? [] : [x.auc ?? null])] : [x.r2 ?? null, { v: x.rmse!, digits: 2 }])
  tab(`${s.key}#1`, t('Desempenho preditivo na validação cruzada', 'Predictive performance in cross-validation'), t('Modelo', 'Model'), words ? [t('Acerto (%)', 'Correct (%)'), t('Entropia cruzada', 'Cross-entropy'), ...(r.network.auc === undefined ? [] : [t('Área sob a curva ROC', 'Area under the ROC curve')])] : ['R²', t('Raiz do erro quadrático médio', 'Root mean squared error')], [[t('Rede neural', 'Neural network'), ...row(r.network)], [k.upper(plain), ...row(r.regression)]])
  if (r.hits) hitsTable(k, `${s.key}#hits`, r.hits, r.levels!)
  k.figs(s.section, s.key, () => t('Redução do desempenho com a permutação de cada variável (pontos percentuais)', 'Reduction in performance with the permutation of each variable (percentage points)'))
}
