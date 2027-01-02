import type { Arrows } from '../../stats/arrows.ts'
import { arcName } from '../../stats/arrows.report.ts'
import type { Forest } from '../../stats/forest.ts'
import { ranking, trend } from '../../stats/forest.report.ts'
import type { Lasso } from '../../stats/lasso.ts'
import { keptOf, lassoTerm } from '../../stats/lasso.report.ts'
import type { Mapping } from '../../stats/mapping.ts'
import { closest, seen, spotName } from '../../stats/mapping.report.ts'
import type { Range, Risk } from '../../stats/risk.ts'
import type { Step, Waves } from '../../stats/waves.ts'
import { holds } from '../../stats/waves.report.ts'
import type { Kit, Line } from './kit.ts'
import { cases, type Writer } from './writer.ts'

const limits = (k: Kit) => [k.t('IC 95% (limite inferior)', '95% CI (lower limit)'), k.t('IC 95% (limite superior)', '95% CI (upper limit)')]

export const risk: Writer<Risk> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, pv, ci, explain } = k
  const [count, main, each] = [`${s.key}#n`, `${s.key}#r`, `${s.key}#s`]
  const of = (v: Range) => `${f(v.value, 2)} (${ci(v.low, v.high, 2)})`
  const [a, b, c, d] = r.cells
  say(explain(r.rates ? 'incidence' : 'riskMeasures'))
  say(cases(k, r.n, r.excluded), t(`A exposição é ${r.exposure} = “${r.exposed}” (referência: “${r.other}”), e o desfecho, ${r.event} = “${r.happened}”.`, `The exposure is ${r.exposure} = “${r.exposed}” (reference: “${r.other}”), and the outcome is ${r.event} = “${r.happened}”.`))
  const x = r.risks
  if (x) say(t(`O desfecho ocorreu em ${pct(x.risks[0])} dos casos expostos (${n(a)} de ${n(a + b)}) e em ${pct(x.risks[1])} dos não expostos (${n(c)} de ${n(c + d)}), com razão de riscos de ${of(x.ratio)}${r.odds ? ` e razão de chances de ${of(r.odds)}` : ''}.`, `The outcome occurred in ${pct(x.risks[0])} of the exposed cases (${n(a)} of ${n(a + b)}) and in ${pct(x.risks[1])} of the unexposed (${n(c)} of ${n(c + d)}), with a risk ratio of ${of(x.ratio)}${r.odds ? ` and an odds ratio of ${of(r.odds)}` : ''}.`),
    r.test.exact ? t(`O teste exato de Fisher ${r.test.p < 0.05 ? 'indicou' : 'não indicou'} associação significativa (${pv(r.test.p)}).`, `Fisher’s exact test ${r.test.p < 0.05 ? 'indicated' : 'did not indicate'} a significant association (${pv(r.test.p)}).`) : t(`O teste qui-quadrado ${r.test.p < 0.05 ? 'indicou' : 'não indicou'} associação significativa (${stat.chi(r.test.stat, 1, r.test.p)}).`, `The chi-square test ${r.test.p < 0.05 ? 'indicated' : 'did not indicate'} a significant association (${stat.chi(r.test.stat, 1, r.test.p)}).`),
    t(`A diferença absoluta de risco foi de ${f(100 * x.gap.value, 1)} pontos percentuais (${ci(100 * x.gap.low, 100 * x.gap.high, 1)})`, `The absolute risk difference was ${f(100 * x.gap.value, 1)} percentage points (${ci(100 * x.gap.low, 100 * x.gap.high, 1)})`) + (r.test.p < 0.05 && Number.isFinite(x.needed) ? t(`, o que corresponde a um caso adicional${x.gap.value < 0 ? ' evitado' : ''} a cada ${f(x.needed, 1)} expostos.`, `, which corresponds to one additional case${x.gap.value < 0 ? ' prevented' : ''} for every ${f(x.needed, 1)} exposed.`) : '.'))
  else say(t('Uma das casas da tabela não tem casos, o que impede a estimação das razões.', 'One of the cells of the table has no cases, which prevents the estimation of the ratios.'))
  if (x?.due && r.test.p < 0.05) say(t(`A fração atribuível entre os expostos foi de ${pct(x.due.value)}, e a fração atribuível na população, de ${pct(x.population)}. Essas frações supõem que a associação seja causal.`, `The attributable fraction among the exposed was ${pct(x.due.value)}, and the population attributable fraction was ${pct(x.population)}. These fractions assume that the association is causal.`))
  const q = r.rates
  if (q) say(t(`Considerado o tempo de acompanhamento (${r.time}), a razão das taxas de incidência foi de ${of(q.ratio)} (${pv(q.p)}, teste exato).`, `Considering the follow-up time (${r.time}), the incidence rate ratio was ${of(q.ratio)} (${pv(q.p)}, exact test).`))
  const g = r.strata
  if (g) say(explain('mantel'), t(`Na análise estratificada por ${g.name}, a razão de chances de Mantel-Haenszel foi de ${of(g.odds)}, e a razão de riscos, de ${of(g.ratio)}, em contraste com os valores brutos de ${f(g.crude.odds, 2)} e ${f(g.crude.ratio, 2)} (${stat.chi(g.test.stat, 1, g.test.p)}).`, `In the analysis stratified by ${g.name}, the Mantel-Haenszel odds ratio was ${of(g.odds)}, and the risk ratio was ${of(g.ratio)}, in contrast to the crude values of ${f(g.crude.odds, 2)} and ${f(g.crude.ratio, 2)} (${stat.chi(g.test.stat, 1, g.test.p)}).`),
    g.same ? t(`O teste de homogeneidade ${g.same.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a hipótese de razão de chances igual entre os estratos (${stat.chi(g.same.stat, g.same.df, g.same.p)})${g.same.p < 0.05 ? ', de modo que o valor combinado deve ser interpretado com cautela' : ''}.`, `The homogeneity test ${g.same.p < 0.05 ? 'rejected' : 'did not reject'} the hypothesis of an equal odds ratio across the strata (${stat.chi(g.same.stat, g.same.df, g.same.p)})${g.same.p < 0.05 ? ', so the combined value should be interpreted with caution' : ''}.`) : '', t(`Os estratos constam ${see('@', each)}.`, `The strata are in ${see(each)}.`))
  if (r.hidden) say(explain('evalue'), t(`O valor E foi de ${f(r.hidden.value, 2)} para a estimativa e de ${f(r.hidden.edge, 2)} para o limite do intervalo mais próximo de 1.`, `The E-value was ${f(r.hidden.value, 2)} for the estimate and ${f(r.hidden.edge, 2)} for the interval limit closest to 1.`))
  say(t(`As frequências constam ${see('@', count)}, e as medidas de associação, ${see('@', main)}.`, `The frequencies are in ${see(count)}, and the measures of association in ${see(main)}.`))
  tab(count, t(`Ocorrência de ${r.event} conforme ${r.exposure}`, `Occurrence of ${r.event} by ${r.exposure}`), r.exposure, [r.happened, r.not, t('Total', 'Total'), t('Risco (%)', 'Risk (%)')], ([[r.exposed, a, b], [r.other, c, d]] as const).map(([h, v, w]): Line => [h, { v, digits: 0 }, { v: w, digits: 0 }, { v: v + w, digits: 0 }, { v: (100 * v) / (v + w), digits: 1 }]))
  const row = (name: string, v: Range | null | undefined): Line[] => (v ? [[name, v.value, v.low, v.high]] : [])
  if (x || r.odds || q) tab(main, t('Medidas de associação', 'Measures of association'), t('Medida', 'Measure'), [t('Estimativa', 'Estimate'), ...limits(k)], [...row(t('Razão de riscos', 'Risk ratio'), x?.ratio), ...row(t('Razão de chances', 'Odds ratio'), r.odds), ...row(t('Diferença de riscos', 'Risk difference'), x?.gap), ...row(t('Razão de taxas de incidência', 'Incidence rate ratio'), q?.ratio), ...row(t('Razão de chances de Mantel-Haenszel', 'Mantel-Haenszel odds ratio'), g?.odds), ...row(t('Razão de riscos de Mantel-Haenszel', 'Mantel-Haenszel risk ratio'), g?.ratio)])
  if (g) tab(each, t(`Associação em cada estrato de ${g.name}`, `Association in each stratum of ${g.name}`), g.name, ['n', t('Razão de chances', 'Odds ratio'), t('Razão de riscos', 'Risk ratio')], g.each.map((e): Line => [e.level, { v: e.cells.reduce((p, v) => p + v, 0), digits: 0 }, Number.isFinite(e.odds) ? e.odds : null, e.ratio]))
}

export const lasso: Writer<Lasso> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, explain, list } = k
  const main = `${s.key}#b`
  const kept = keptOf(r)
  const out = r.terms.length - kept.length
  const binary = !!r.levels
  say(explain('lasso'))
  say(cases(k, r.n, r.excluded), t(`Foram considerados ${n(r.terms.length)} termos para ${binary ? `a probabilidade de “${r.levels![1]}” em ` : ''}${r.outcome}, padronizados antes da estimação. Empregou-se ${r.mix === '1' ? 'a penalização lasso' : 'a rede elástica, com peso igual entre as duas penalizações'}.`, `A total of ${n(r.terms.length)} terms were considered for ${binary ? `the probability of “${r.levels![1]}” in ` : ''}${r.outcome}, standardized before estimation. The ${r.mix === '1' ? 'lasso penalty' : 'elastic net, with equal weight between the two penalties,'} was used.`),
    t(`A intensidade da penalização foi definida por validação cruzada em ${n(r.folds)} partes (semente ${r.seed}), ${r.size === 'lean' ? 'pela regra de um erro-padrão, que favorece o modelo mais simples' : 'pelo menor erro médio'}.`, `The strength of the penalty was set by ${n(r.folds)}-fold cross-validation (seed ${r.seed}), ${r.size === 'lean' ? 'by the one-standard-error rule, which favors the simpler model' : 'by the smallest mean error'}.`))
  say(kept.length ? t(`${k.s(kept.length, 'Permaneceu', 'Permaneceram')} no modelo ${k.count(kept.length, 'termo', 'termos')}: ${list(kept.map((x) => `${lassoTerm(x, t)} (${f(x.b)})`))}${out ? `; ${k.count(out, 'foi descartado', 'foram descartados')}` : ''}.`, `The model retained ${k.count(kept.length, 'term', 'terms')}: ${list(kept.map((x) => `${lassoTerm(x, t)} (${f(x.b)})`))}${out ? `; ${k.count(out, 'was', 'were')} discarded` : ''}.`) : t('Nenhum termo permaneceu no modelo.', 'No term remained in the model.'),
    t(`Em casos não utilizados na estimação, o modelo explicou ${pct(r.explained)} ${binary ? 'do desvio' : 'da variância'} do resultado.`, `In cases not used in the estimation, the model explained ${pct(r.explained)} of the ${binary ? 'deviance' : 'variance'} of the outcome.`))
  say(t('Os coeficientes são reduzidos em direção a zero pela penalização, razão pela qual não se apresentam valores-p nem intervalos de confiança.', 'The coefficients are shrunk toward zero by the penalty, which is why no p-values or confidence intervals are presented.'), kept.length ? t(`Eles constam ${see('@', main)}.`, `They are in ${see(main)}.`) : '')
  if (kept.length) tab(main, t(`Termos selecionados para ${r.outcome}`, `Terms selected for ${r.outcome}`), t('Termo', 'Term'), ['B', t('B por desvio-padrão', 'B per standard deviation')], kept.map((x): Line => [lassoTerm(x, t), x.b, x.std]))
  k.figs(s.section, s.key, (i) => (i ? t('Coeficientes conforme a intensidade da penalização', 'Coefficients by the strength of the penalty') : t('Erro em validação cruzada', 'Cross-validation error')))
}

export const forest: Writer<Forest> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, explain } = k
  const [main, hits] = [`${s.key}#w`, `${s.key}#h`]
  const kinds = !!r.levels
  const score = kinds ? r.correct! : r.r2!
  const order = ranking(r)
  say(explain('forest', 'shap'))
  say(cases(k, r.n, r.excluded), t(`Foram construídas ${n(r.trees)} árvores para ${kinds ? 'classificar' : 'prever'} ${r.outcome}, com ${n(r.tries)} ${k.s(r.tries, 'variável sorteada', 'variáveis sorteadas')} em cada divisão e no mínimo ${n(r.least)} ${k.s(r.least, 'caso', 'casos')} por nó terminal (semente ${r.seed}).`, `A total of ${n(r.trees)} trees were grown to ${kinds ? 'classify' : 'predict'} ${r.outcome}, with ${n(r.tries)} ${k.s(r.tries, 'variable', 'variables')} drawn at each split and at least ${n(r.least)} ${k.s(r.least, 'case', 'cases')} per terminal node (seed ${r.seed}).`))
  say(kinds ? t(`Nos casos fora da amostra de cada árvore, a acurácia foi de ${pct(score)}, diante de ${pct(r.chance)} da classe mais frequente.`, `In the out-of-bag cases, the accuracy was ${pct(score)}, compared with ${pct(r.chance)} for the most frequent class.`) : t(`Nos casos fora da amostra de cada árvore, o modelo explicou ${pct(score)} da variância, com raiz do erro quadrático médio de ${f(r.rmse, 2)}.`, `In the out-of-bag cases, the model explained ${pct(score)} of the variance, with a root mean squared error of ${f(r.rmse, 2)}.`),
    r.rival === null ? '' : t(`A regressão convencional com as mesmas variáveis, em validação cruzada, obteve ${pct(r.rival)}.`, `Conventional regression with the same variables, in cross-validation, obtained ${pct(r.rival)}.`))
  const way = (j: number) => { const w = trend(r, j); return w === 'up' ? t(', com previsão crescente', ', with an increasing prediction') : w === 'down' ? t(', com previsão decrescente', ', with a decreasing prediction') : w === 'turns' ? t(', com relação não monotônica', ', with a non-monotonic relationship') : '' }
  if (score > (kinds ? r.chance! : 0) + 0.02) say(t(`As variáveis de maior contribuição foram ${order.slice(0, 3).map((o) => `${o.name} (${f(o.shap)}${way(o.j)})`).join('; ')}.`, `The variables with the largest contribution were ${order.slice(0, 3).map((o) => `${o.name} (${f(o.shap)}${way(o.j)})`).join('; ')}.`), t(`Os valores constam ${see('@', main)}${kinds ? `, e a matriz de confusão, ${see('@', hits)}` : ''}.`, `The values are in ${see(main)}${kinds ? `, and the confusion matrix in ${see(hits)}` : ''}.`))
  else say(t('Como o desempenho não superou o de uma previsão trivial, as contribuições das variáveis não foram interpretadas.', 'As the performance did not exceed that of a trivial prediction, the contributions of the variables were not interpreted.'))
  tab(main, t(`Importância das variáveis na previsão de ${r.outcome}`, `Variable importance in the prediction of ${r.outcome}`), t('Variável', 'Variable'), [t('SHAP médio absoluto', 'Mean absolute SHAP'), kinds ? t('Redução da acurácia', 'Decrease in accuracy') : t('Aumento do erro', 'Increase in error'), t('EP', 'SE')], order.map((o): Line => [o.name, o.shap, o.drop, o.se]), kinds ? t(`SHAP referente à probabilidade de “${r.about}”.`, `SHAP refers to the probability of “${r.about}”.`) : undefined)
  if (kinds) tab(hits, t('Classes observadas e previstas', 'Observed and predicted classes'), t('Observada', 'Observed'), r.levels!, r.levels!.map((l, i): Line => [l, ...r.hits![i].map((v) => ({ v, digits: 0 }))]))
  k.figs(s.section, s.key)
}

export const mapping: Writer<Mapping> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, explain, list } = k
  const main = `${s.key}#m`
  const people = r.map === 'cases'
  say(explain(people ? 'scaling' : 'correspondence'))
  say(cases(k, r.n, r.excluded), people ? (r.distance === 'ready' ? t('As distâncias foram fornecidas diretamente.', 'The distances were provided directly.') : t(`As distâncias ${r.distance === 'city' ? 'de Manhattan' : 'euclidianas'} foram calculadas com ${list(r.names)}, em valores padronizados.`, `The ${r.distance === 'city' ? 'Manhattan' : 'Euclidean'} distances were computed from ${list(r.names)}, in standardized values.`)) : t(`Foram analisadas as respostas de ${list(r.names)}, com ${n(r.spots.length)} categorias.`, `The responses to ${list(r.names)} were analyzed, with ${n(r.spots.length)} categories.`),
    r.test ? t(`As variáveis ${r.test.p < 0.05 ? 'apresentaram' : 'não apresentaram'} associação significativa (${stat.chi(r.test.stat, r.test.df, r.test.p)}).`, `The variables ${r.test.p < 0.05 ? 'showed' : 'did not show'} a significant association (${stat.chi(r.test.stat, r.test.df, r.test.p)}).`) : '')
  say(people ? t(`A solução em duas dimensões representa ${pct(seen(r))} da variação, com estresse de ${f(r.stress)}.`, `The two-dimensional solution represents ${pct(seen(r))} of the variation, with a stress of ${f(r.stress)}.`) : t(`As duas primeiras dimensões representam ${pct(seen(r))} da inércia${r.map === 'many' ? ' ajustada' : ''}.`, `The first two dimensions represent ${pct(seen(r))} of the ${r.map === 'many' ? 'adjusted ' : ''}inertia.`),
    !r.test || r.test.p < 0.05 ? (closest(r).length ? t(`As maiores proximidades foram observadas entre ${closest(r).map(([a, b]) => `“${spotName(r, a)}” e “${spotName(r, b)}”`).join('; ')}.`, `The closest proximities were observed between ${closest(r).map(([a, b]) => `“${spotName(r, a)}” and “${spotName(r, b)}”`).join('; ')}.`) : '') : '')
  if (!people) { const lead = [0, 1].map((z) => [...r.spots].sort((a, b) => b.share![z] - a.share![z]).slice(0, 2).map((x) => `“${spotName(r, x)}” (${pct(x.share![z])})`)); say(t(`Contribuíram mais para a primeira dimensão ${list(lead[0])}, e para a segunda, ${list(lead[1])}.`, `The largest contributions to the first dimension came from ${list(lead[0])}, and to the second from ${list(lead[1])}.`), t(`As coordenadas constam ${see('@', main)}.`, `The coordinates are in ${see(main)}.`)) }
  if (!people || r.spots.length <= 40) tab(main, people ? t('Coordenadas dos casos', 'Coordinates of the cases') : t('Coordenadas das categorias', 'Coordinates of the categories'), people ? t('Caso', 'Case') : t('Categoria', 'Category'), [t('Dimensão 1', 'Dimension 1'), t('Dimensão 2', 'Dimension 2'), ...(people ? [] : [t('Massa (%)', 'Mass (%)'), t('Contribuição 1 (%)', 'Contribution 1 (%)'), t('Contribuição 2 (%)', 'Contribution 2 (%)'), 'cos²'])], r.spots.map((x): Line => [spotName(r, x), x.at[0], x.at[1], ...(people ? [] : [{ v: 100 * x.mass!, digits: 1 }, { v: 100 * x.share![0], digits: 1 }, { v: 100 * x.share![1], digits: 1 }, x.shown!])]), people ? undefined : t('cos²: qualidade da representação nas duas dimensões.', 'cos²: quality of the representation in the two dimensions.'))
  k.figs(s.section, s.key, () => (people ? t('Mapa perceptual dos casos', 'Perceptual map of the cases') : t('Mapa de correspondência', 'Correspondence map')))
}

export const arrows: Writer<Arrows> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, explain, list } = k
  const main = `${s.key}#a`
  const numbers = r.kind === 'numbers'
  const [firm, open] = [r.arcs.filter((a) => a.strength >= 0.85), r.arcs.filter((a) => !a.sure)]
  say(explain('bayesnet'))
  say(cases(k, r.n, r.excluded), t(`A estrutura foi buscada pelo algoritmo de subida de encosta, com o critério BIC para dados ${numbers ? 'gaussianos' : 'multinomiais'}, entre ${list(r.names)}.`, `The structure was searched by the hill-climbing algorithm, with the BIC criterion for ${numbers ? 'Gaussian' : 'multinomial'} data, among ${list(r.names)}.`),
    r.first.length ? t(`Por hipótese, nenhuma variável antecede ${list(r.first)}.`, `By assumption, no variable precedes ${list(r.first)}.`) : '', r.last.length ? t(`Nenhuma variável sucede a ${list(r.last)}.`, `No variable follows ${list(r.last)}.`) : '',
    r.cut.length ? t(`As variáveis numéricas (${list(r.cut)}) foram divididas em tercis.`, `The numeric variables (${list(r.cut)}) were divided into tertiles.`) : '',
    t(`A estabilidade das ligações foi avaliada em ${n(r.samples)} reamostragens (semente ${r.seed}).`, `The stability of the links was assessed in ${n(r.samples)} resamples (seed ${r.seed}).`))
  if (!r.arcs.length) { say(t('Nenhuma ligação melhorou o critério, e as variáveis foram tratadas como independentes.', 'No link improved the criterion, and the variables were treated as independent.')); return }
  say(t(`A rede obtida tem ${k.count(r.arcs.length, 'ligação', 'ligações')} (BIC = ${f(r.score, 1)}; rede vazia: ${f(r.empty, 1)}).`, `The resulting network has ${k.count(r.arcs.length, 'link', 'links')} (BIC = ${f(r.score, 1)}; empty network: ${f(r.empty, 1)}).`),
    firm.length ? t(`${k.s(firm.length, 'Esteve presente', 'Estiveram presentes')} em ao menos 85% das reamostragens: ${firm.map((a) => `${arcName(r, a)} (${pct(a.strength, 0)})`).join('; ')}.`, `Present in at least 85% of the resamples: ${firm.map((a) => `${arcName(r, a)} (${pct(a.strength, 0)})`).join('; ')}.`) : t('Nenhuma ligação esteve presente em 85% das reamostragens.', 'No link was present in 85% of the resamples.'),
    open.length ? t(`Em ${k.count(open.length, 'ligação', 'ligações')}, indicadas por um traço, o sentido não é identificado, pois as duas direções são estatisticamente equivalentes.`, `In ${k.count(open.length, 'link', 'links')}, shown by a dash, the direction is not identified, as both directions are statistically equivalent.`) : '', t(`Os valores constam ${see('@', main)}.`, `The values are in ${see(main)}.`))
  tab(main, t('Ligações da rede bayesiana', 'Links of the Bayesian network'), t('Ligação', 'Link'), [t('Força (%)', 'Strength (%)'), t('Direção (%)', 'Direction (%)'), ...(numbers ? [t('Coeficiente padronizado', 'Standardized coefficient')] : [])], r.arcs.map((a): Line => [arcName(r, a), { v: 100 * a.strength, digits: 0 }, { v: 100 * a.direction, digits: 0 }, ...(numbers ? [a.b ?? null] : [])]), t('Força: proporção de reamostragens com a ligação. Direção: proporção, entre elas, com o sentido indicado.', 'Strength: proportion of resamples with the link. Direction: proportion, among these, with the direction shown.'))
  k.figs(s.section, s.key, () => t('Estrutura da rede bayesiana', 'Structure of the Bayesian network'))
}

export const waves: Writer<Waves> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pv, ci, explain } = k
  const [main, path] = [`${s.key}#e`, `${s.key}#p`]
  const row = (head: string, x: Step): Line => [head, { v: x.b, strong: x.p < 0.05 }, x.se, x.low, x.high, { p: x.p }]
  const heads = [t('Efeito', 'Effect'), t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value')]
  const o = r.overall
  const h = holds(r)
  say(explain('staggered'))
  say(t(`Foram analisadas ${n(r.n)} unidades (${r.unit}) em ${n(r.moments.length)} períodos (${r.moments[0]} a ${r.moments.at(-1)}), das quais ${n(r.never)} nunca ${k.s(r.never, 'recebeu', 'receberam')} a intervenção.`, `The analysis included ${n(r.n)} units (${r.unit}) in ${n(r.moments.length)} periods (${r.moments[0]} to ${r.moments.at(-1)}), of which ${n(r.never)} never received the intervention.`),
    r.partial ? t(`${k.s(r.partial, 'Foi excluída', 'Foram excluídas')} ${k.count(r.partial, 'unidade', 'unidades')} sem observação em todos os períodos.`, `Excluded were ${k.count(r.partial, 'unit', 'units')} without an observation in all periods.`) : '', r.early ? t(`${k.s(r.early, 'Foi excluída', 'Foram excluídas')} ${k.count(r.early, 'unidade já exposta', 'unidades já expostas')} no primeiro período.`, `Excluded were ${k.count(r.early, 'unit', 'units')} already exposed in the first period.`) : '',
    r.alone ? t(`${k.s(r.alone, 'Foi excluída', 'Foram excluídas')} ainda ${k.count(r.alone, 'unidade', 'unidades')} sem outra na mesma coorte, situação em que a incerteza não é estimável.`, `Also excluded ${k.s(r.alone, 'was', 'were')} ${k.count(r.alone, 'unit', 'units')} with no other in the same cohort, a situation in which uncertainty cannot be estimated.`) : '',
    t(`O grupo de comparação foi formado pelas unidades ${r.against === 'never' ? 'nunca expostas' : 'ainda não expostas em cada período'}.`, `The comparison group was formed by the units ${r.against === 'never' ? 'never exposed' : 'not yet exposed in each period'}.`))
  say(t(`O efeito médio sobre ${r.outcome} foi de ${f(o.b)} (${ci(o.low, o.high)}; ${stat.z(o.b / o.se, o.p)}), estatisticamente ${o.p < 0.05 ? 'significativo' : 'não significativo'}.`, `The average effect on ${r.outcome} was ${f(o.b)} (${ci(o.low, o.high)}; ${stat.z(o.b / o.se, o.p)}), statistically ${o.p < 0.05 ? 'significant' : 'non-significant'}.`),
    t(`O estimador convencional de efeitos fixos, com um único coeficiente, resultaria em ${f(r.plain.b)} (${pv(r.plain.p)}).`, `The conventional fixed-effects estimator, with a single coefficient, would result in ${f(r.plain.b)} (${pv(r.plain.p)}).`),
    t(`Os efeitos por coorte constam ${see('@', main)}, e os efeitos conforme o tempo de exposição, ${see('@', path)}.`, `The effects by cohort are in ${see(main)}, and the effects by length of exposure in ${see(path)}.`))
  say(r.parallel ? t(`O teste conjunto dos períodos anteriores à intervenção ${r.parallel.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a hipótese de tendências paralelas (${stat.chi(r.parallel.stat, r.parallel.df, r.parallel.p)})${r.parallel.p < 0.05 ? ', o que compromete a interpretação causal do efeito' : ''}.`, `The joint test of the periods before the intervention ${r.parallel.p < 0.05 ? 'rejected' : 'did not reject'} the hypothesis of parallel trends (${stat.chi(r.parallel.stat, r.parallel.df, r.parallel.p)})${r.parallel.p < 0.05 ? ', which compromises the causal interpretation of the effect' : ''}.`) : r.path.some((x) => x.at < 0) ? t('O número de unidades é insuficiente para um teste conjunto das tendências anteriores à intervenção, que devem ser examinadas pelas estimativas de cada período.', 'The number of units is insufficient for a joint test of the trends before the intervention, which should be examined through the estimates of each period.') : t('Não há períodos anteriores à intervenção que permitam avaliar as tendências paralelas.', 'There are no periods before the intervention that would allow parallel trends to be assessed.'),
    h ? t(`O efeito no período de entrada deixaria de ser significativo diante de um desvio equivalente a ${f(h.times, 1)} ${h.times >= 2 ? 'vezes' : 'vez'} o maior observado antes da intervenção, verificação de sensibilidade simplificada, na linha de ${k.inline('rambachan2023')}.`, `The effect in the period of entry would cease to be significant given a deviation equivalent to ${f(h.times, 1)} times the largest observed before the intervention, a simplified sensitivity check along the lines of ${k.inline('rambachan2023')}.`) : '')
  tab(main, t(`Efeito médio sobre ${r.outcome}, por coorte`, `Average effect on ${r.outcome}, by cohort`), t('Coorte de entrada', 'Entry cohort'), [...heads, 'n'], [...r.cohorts.map((c): Line => [...row(String(c.start), c), { v: c.n, digits: 0 }] as Line), [...row(t('Todas', 'All'), o), { v: r.cohorts.reduce((a, c) => a + c.n, 0), digits: 0 }] as Line])
  tab(path, t(`Efeito sobre ${r.outcome} conforme o tempo de exposição`, `Effect on ${r.outcome} by length of exposure`), t('Períodos desde a entrada', 'Periods since entry'), heads, r.path.map((x) => row(x.at > 0 ? `+${x.at}` : String(x.at).replace('-', '−'), x)), t('EP: erro-padrão agrupado por unidade.', 'SE: standard error clustered by unit.'))
  k.figs(s.section, s.key, () => t('Estudo de evento', 'Event study'))
}
