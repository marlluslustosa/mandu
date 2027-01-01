import type { Rare } from '../../stats/rare.compute.ts'
import type { Jump } from '../../stats/rare.ts'
import { modelName } from '../../stats/rare.report.ts'
import type { Line as Effect, Special } from '../../stats/special.ts'
import { specialSection } from '../../stats/special.report.ts'
import type { Kit, Line } from './kit.ts'
import { cases, type Writer } from './writer.ts'

interface Parts {
  name(x: Effect): string
  slopes(v: Effect[]): Effect[]
  ends: string[]
  main: string
  table(key: string, title: string, v: Effect[], note: string): void
  told(v: Effect[], show: (x: Effect) => string, key: string): void
  about(v: string[]): string
  each(x: Effect): string
  se(kind?: string): string
}
/** Os métodos para estruturas menos comuns: zeros em excesso, conjuntos, proporções, gama, grupos, painel dinâmico e corte. */
export function rare(k: Kit, r: Special, s: Parameters<Writer<Special>>[2], x: Rare, p: Parts): void {
  const { t, n, f, say, see, list, tab, stat, pct, pv, ci, explain } = k
  const { name, main } = p
  const ratio = (word: string) => (l: Effect) => `${name(l)} (${word} = ${f(Math.exp(l.b))}; ${ci(Math.exp(l.low), Math.exp(l.high))}; ${pv(l.p)})`
  const ratios = (key: string, title: string, word: string, v: Effect[], note: string) => tab(key, title, t('Preditor', 'Predictor'), ['B', t('EP', 'SE'), t('Valor-p', 'p-value'), word, t('IC 95% (limite inferior)', '95% CI (lower limit)'), t('IC 95% (limite superior)', '95% CI (upper limit)')],
    v.map((l): Line => [name(l), l.b, l.se, { p: l.p }, { v: Math.exp(l.b), strong: !!l.variable && l.p < 0.05 }, Math.exp(l.low), Math.exp(l.high)]), note)
  const se = t('EP: erro-padrão.', 'SE: standard error.')
  const [OR, oddsNote] = [t('RC', 'OR'), t(`B: coeficiente na escala logarítmica; RC: razão de chances; ${se}`, `B: coefficient on the log scale; OR: odds ratio; ${se}`)]
  const [RR, rateNote] = [t('RT', 'RR'), t(`B: coeficiente na escala logarítmica; RT: razão de taxas; ${se}`, `B: coefficient on the log scale; RR: rate ratio; ${se}`)]
  const predictors = p.about(r.predictors)

  if (x.kind === 'mixed') {
    const yes = x.family === 'logit'
    const both = `${s.key}#two`
    say(explain('mixedDiscrete'))
    say(predictors, yes ? t(`Modelou-se a chance de ${r.outcome} assumir o valor “${r.levels![1]}”, por regressão logística multinível.`, `The odds of ${r.outcome} taking the value “${r.levels![1]}” were modeled by multilevel logistic regression.`) : t(`A contagem de ${r.outcome} foi modelada por regressão de Poisson multinível.`, `The count of ${r.outcome} was modeled by multilevel Poisson regression.`), cases(k, r.n, r.excluded), t(`Os casos distribuem-se em ${n(x.groups)} grupos de ${x.group}.`, `The cases are distributed in ${n(x.groups)} groups of ${x.group}.`))
    say(t(`O desvio-padrão do intercepto entre os grupos foi de ${f(x.sigma)}${x.icc === undefined ? '' : `, o que corresponde a um coeficiente de correlação intraclasse de ${f(x.icc)}`}. O teste da razão de verossimilhança ${x.test.p < 0.05 ? 'indicou' : 'não indicou'} diferença entre os grupos (${stat.chi(x.test.stat, 1, x.test.p)}, unilateral). Os coeficientes sem o efeito dos grupos, para comparação, estão ${see('@', both)}.`, `The standard deviation of the intercept between groups was ${f(x.sigma)}${x.icc === undefined ? '' : `, which corresponds to an intraclass correlation coefficient of ${f(x.icc)}`}. The likelihood ratio test ${x.test.p < 0.05 ? 'indicated' : 'did not indicate'} a difference between the groups (${stat.chi(x.test.stat, 1, x.test.p)}, one-sided). The coefficients without the group effect, for comparison, are in ${see(both)}.`))
    p.told(r.terms, ratio(yes ? OR : RR), main)
    ratios(main, t(`Regressão multinível de ${r.outcome}`, `Multilevel regression of ${r.outcome}`), yes ? OR : RR, r.terms, yes ? oddsNote : rateNote)
    tab(both, t('Coeficientes com e sem o efeito dos grupos', 'Coefficients with and without the group effect'), t('Preditor', 'Predictor'), [t('B (multinível)', 'B (multilevel)'), t('Valor-p', 'p-value'), t('B (sem grupos)', 'B (without groups)'), t('Valor-p', 'p-value')], r.terms.map((l, i): Line => [name(l), l.b, { p: l.p }, x.plain[i].b, { p: x.plain[i].p }]), t('B: coeficiente na escala logarítmica.', 'B: coefficient on the log scale.'))
  } else if (x.kind === 'matched') {
    say(explain('conditionalLogit'))
    say(predictors, t(`Modelou-se a chance de ${r.outcome} assumir o valor “${r.levels![1]}” entre os casos do mesmo conjunto, definido por ${x.group}.`, `The odds of ${r.outcome} taking the value “${r.levels![1]}” were modeled among cases in the same set, defined by ${x.group}.`), cases(k, r.n, r.excluded),
      t(`Contribuíram para a estimativa ${n(x.sets)} conjuntos, com ${n(x.rows)} casos${x.idle ? `; em outros ${n(x.idle)}, o resultado não variou` : ''}.`, `${n(x.sets)} sets, with ${n(x.rows)} cases, contributed to the estimate${x.idle ? `; in another ${n(x.idle)}, the outcome did not vary` : ''}.`))
    say(t(`O modelo ${r.test!.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativo (${stat.chi(r.test!.stat, r.test!.df1, r.test!.p)}), com pseudo-R² de McFadden de ${f(r.r2)}.`, `The model ${r.test!.p < 0.05 ? 'was' : 'was not'} statistically significant (${stat.chi(r.test!.stat, r.test!.df1, r.test!.p)}), with a McFadden pseudo-R² of ${f(r.r2)}.`), x.fixed.length ? t(`${list(x.fixed)} não ${k.s(x.fixed.length, 'varia', 'variam')} dentro dos conjuntos e não ${k.s(x.fixed.length, 'pôde ser estimada', 'puderam ser estimadas')}.`, `${list(x.fixed)} ${k.s(x.fixed.length, 'does', 'do')} not vary within the sets and could not be estimated.`) : '')
    p.told(r.terms, ratio(OR), main)
    ratios(main, t(`Regressão logística condicional de ${r.outcome}`, `Conditional logistic regression of ${r.outcome}`), OR, r.terms, oddsNote)
  } else if (x.kind === 'zeros') {
    const [gate, fitted] = [`${s.key}#zero`, `${s.key}#fit`]
    const own = x.models.find((m) => m.id === (x.family === 'poisson' ? 'zip' : 'zinb'))!
    const plain = x.models.filter((m) => m.id === 'poisson' || m.id === 'negbin').sort((a, b) => a.aic - b.aic)[0]
    say(explain('excessZeros'))
    say(predictors, x.causes.length ? t(`A equação dos zeros em excesso inclui ${list(x.causes)}.`, `The excess-zero equation includes ${list(x.causes)}.`) : t('A equação dos zeros em excesso inclui os mesmos preditores.', 'The excess-zero equation includes the same predictors.'), cases(k, r.n, r.excluded), t(`O resultado foi zero em ${n(x.seen)} deles (${pct(x.seen / r.n)}).`, `The outcome was zero in ${n(x.seen)} of them (${pct(x.seen / r.n)}).`),
      x.family === 'poisson' ? t('A contagem segue a distribuição de Poisson.', 'The count follows the Poisson distribution.') : t(`A contagem segue a distribuição binomial negativa (θ = ${f(x.theta)}).`, `The count follows the negative binomial distribution (θ = ${f(x.theta)}).`))
    say(t(`O AIC do modelo foi de ${f(own.aic, 1)}, ante ${f(plain.aic, 1)} da contagem sem excesso de zeros (${modelName(plain.id, t)}), ${own.aic < plain.aic - 2 ? 'o que favorece o modelo com zeros em excesso' : 'sem vantagem para o modelo com zeros em excesso'}. O ajuste dos modelos está ${see('@', fitted)}.`, `The AIC of the model was ${f(own.aic, 1)}, against ${f(plain.aic, 1)} for the count without excess zeros (${modelName(plain.id, t)}), ${own.aic < plain.aic - 2 ? 'which favors the model with excess zeros' : 'with no advantage for the model with excess zeros'}. The fit of the models is in ${see(fitted)}.`))
    p.told(r.terms, ratio(RR), main)
    const never = p.slopes(x.always).filter((l) => l.p < 0.05)
    say(never.length ? t(`Na equação dos zeros em excesso, ${k.s(never.length, 'foi significativo', 'foram significativos')}: ${never.map(ratio(OR)).join('; ')} (${see(gate)}).`, `In the excess-zero equation, the following ${k.s(never.length, 'was', 'were')} significant: ${never.map(ratio(OR)).join('; ')} (${see(gate)}).`) : t(`Na equação dos zeros em excesso, nenhum preditor foi significativo (${see(gate)}).`, `In the excess-zero equation, no predictor was significant (${see(gate)}).`))
    ratios(main, t(`Equação de contagem: ${r.outcome}`, `Count equation: ${r.outcome}`), RR, r.terms, rateNote)
    ratios(gate, t('Equação dos zeros em excesso', 'Excess-zero equation'), OR, x.always, oddsNote)
    tab(fitted, t('Ajuste dos modelos de contagem', 'Fit of the count models'), t('Modelo', 'Model'), ['AIC', t('Zeros esperados', 'Expected zeros')], x.models.map((m): Line => [modelName(m.id, t), { v: m.aic, digits: 1 }, { v: m.zeros, digits: 1 }]), t(`Zeros observados: ${n(x.seen)}.`, `Observed zeros: ${n(x.seen)}.`))
  } else if (x.kind === 'share') {
    const points = (l: Effect) => `${name(l)} (${l.b > 0 ? '+' : ''}${f(100 * l.b, 1)} p.p.; ${ci(100 * l.low, 100 * l.high)}; ${pv(l.p)})`
    say(explain('fractional'))
    say(predictors, cases(k, r.n, r.excluded), x.none + x.all ? t(`Estavam nos limites ${n(x.none)} casos em 0% e ${n(x.all)} em 100%.`, `At the limits there were ${n(x.none)} cases at 0% and ${n(x.all)} at 100%.`) : '')
    p.told(r.margins!, points, main)
    tab(main, t(`Efeitos marginais médios em ${r.outcome}`, `Average marginal effects on ${r.outcome}`), t('Preditor', 'Predictor'), [t('Efeito (p.p.)', 'Effect (p.p.)'), t('EP', 'SE'), ...p.ends],
      r.margins!.map((l): Line => [name(l), { v: 100 * l.b, digits: 2, strong: l.p < 0.05 }, { v: 100 * l.se, digits: 2 }, { p: l.p }, { v: 100 * l.low, digits: 2 }, { v: 100 * l.high, digits: 2 }]), t('p.p.: pontos percentuais; EP: erro-padrão robusto.', 'p.p.: percentage points; SE: robust standard error.'))
    p.table(`${s.key}#coef`, t('Coeficientes do modelo para proporções', 'Coefficients of the model for proportions'), r.terms, t('B: coeficiente na escala logit; EP: erro-padrão robusto.', 'B: coefficient on the logit scale; SE: robust standard error.'))
  } else if (x.kind === 'positive') {
    const change = (l: Effect) => `${name(l)} (${l.b > 0 ? '+' : ''}${f(100 * Math.expm1(l.b), 1)}%; ${ci(100 * Math.expm1(l.low), 100 * Math.expm1(l.high), 1)}; ${pv(l.p)})`
    say(explain('gammaModel'))
    say(predictors, cases(k, r.n, r.excluded), t(`O modelo explica ${pct(r.r2)} do desvio (dispersão: ${f(x.dispersion)}).`, `The model explains ${pct(r.r2)} of the deviance (dispersion: ${f(x.dispersion)}).`))
    p.told(r.terms, change, main)
    tab(main, t(`Regressão gama de ${r.outcome}`, `Gamma regression of ${r.outcome}`), t('Preditor', 'Predictor'), ['B', t('EP', 'SE'), ...p.ends, t('Variação (%)', 'Change (%)')], r.terms.map((l): Line => [name(l), { v: l.b, strong: !!l.variable && l.p < 0.05 }, l.se, { p: l.p }, l.low, l.high, l.variable ? { v: 100 * Math.expm1(l.b), digits: 1 } : null]), t(`B: coeficiente na escala logarítmica; ${se}`, `B: coefficient on the log scale; ${se}`))
  } else if (x.kind === 'dynamic') {
    const [check, long] = [`${s.key}#tests`, `${s.key}#long`]
    say(explain('dynamicPanel'))
    say(predictors, t(`O valor de ${r.outcome} no momento anterior também integra o modelo. Foram consideradas ${n(x.units)} unidades de ${x.group}, com ${n(x.rows)} diferenças entre momentos sucessivos de ${x.time}, e ${n(x.instruments)} instrumentos.`, `The value of ${r.outcome} at the previous moment is also part of the model. ${n(x.units)} units of ${x.group} were considered, with ${n(x.rows)} differences between successive moments of ${x.time}, and ${n(x.instruments)} instruments.`))
    say(
      x.hansen ? t(`O teste de Hansen ${x.hansen.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a validade conjunta dos instrumentos (${stat.chi(x.hansen.stat, x.hansen.df1, x.hansen.p)}).`, `The Hansen test ${x.hansen.p < 0.05 ? 'rejected' : 'did not reject'} the joint validity of the instruments (${stat.chi(x.hansen.stat, x.hansen.df1, x.hansen.p)}).`) : '',
      x.ar2 ? t(`${x.ar2.p < 0.05 ? 'Há' : 'Não há'} evidência de autocorrelação de segunda ordem (${stat.z(x.ar2.stat, x.ar2.p)})${x.ar2.p < 0.05 ? ', o que invalida os instrumentos' : ''}.`, `There is ${x.ar2.p < 0.05 ? '' : 'no '}evidence of second-order autocorrelation (${stat.z(x.ar2.stat, x.ar2.p)})${x.ar2.p < 0.05 ? ', which invalidates the instruments' : ''}.`) : '',
      t(`Os testes constam ${see('@', check)}.`, `The tests are in ${see(check)}.`),
    )
    p.told(r.terms, p.each, main)
    p.table(main, t(`Painel dinâmico de ${r.outcome}`, `Dynamic panel of ${r.outcome}`), r.terms, p.se(t('robusto, com a correção de Windmeijer', 'robust, Windmeijer-corrected')))
    tab(check, t('Testes de especificação', 'Specification tests'), t('Teste', 'Test'), [t('Estatística', 'Statistic'), t('GL', 'df'), t('Valor-p', 'p-value')], [
      ...(x.hansen ? [['Hansen', { v: x.hansen.stat, digits: 2 }, { v: x.hansen.df1, digits: 0 }, { p: x.hansen.p }] as Line] : []),
      ...([['AR(1)', x.ar1], ['AR(2)', x.ar2]] as const).flatMap(([head, v]): Line[] => (v ? [[head, { v: v.stat, digits: 2 }, null, { p: v.p }]] : [])),
    ], t('GL: graus de liberdade; AR: autocorrelação dos erros diferenciados.', 'df: degrees of freedom; AR: autocorrelation of the differenced errors.'))
    if (x.long.length) p.table(long, t('Efeitos de longo prazo', 'Long-run effects'), x.long, p.se(t('pelo método delta', 'by the delta method')))
  } else {
    const [wide, steady] = [`${s.key}#wide`, `${s.key}#steady`]
    const at = f(x.cut, Number.isInteger(x.cut) ? 0 : 2)
    const told = (j: Jump) => `${f(j.effect)}; ${ci(j.low, j.high)}; ${pv(j.p)}`
    const jumps = (key: string, title: string, v: [string, Jump][]) => tab(key, title, t('Estimativa', 'Estimate'), [t('Salto', 'Jump'), t('EP', 'SE'), ...p.ends], v.map(([head, j]): Line => [head, { v: j.effect, strong: j.p < 0.05 }, j.se, { p: j.p }, j.low, j.high]), t('EP, valor-p e IC robustos, corrigidos pelo viés.', 'SE, p-value and CI are robust and bias-corrected.'))
    say(explain('discontinuity'))
    say(t(`A variável de atribuição é ${x.running}, com corte em ${at}, e o resultado é ${r.outcome}.`, `The running variable is ${x.running}, with a cutoff at ${at}, and the outcome is ${r.outcome}.`), cases(k, r.n, r.excluded), t(`A janela selecionada foi de ${f(x.h)} de cada lado, com ${n(x.inside[0])} casos abaixo e ${n(x.inside[1])} acima do corte.`, `The selected bandwidth was ${f(x.h)} on each side, with ${n(x.inside[0])} cases below and ${n(x.inside[1])} above the cutoff.`),
      x.treated ? t(`Como nem todos seguiram a regra, utilizou-se o desenho difuso: o salto no resultado foi dividido pelo salto na probabilidade de ${x.treated} (${told(x.first!)}).`, `As not everyone followed the rule, the fuzzy design was used: the jump in the outcome was divided by the jump in the probability of ${x.treated} (${told(x.first!)}).`) : '')
    say(t(`O efeito estimado no corte foi de ${told(x.jump)}, ${x.jump.p < 0.05 ? 'estatisticamente significativo' : 'sem significância estatística'}. A sensibilidade à janela consta ${see('@', wide)}.`, `The estimated effect at the cutoff was ${told(x.jump)}, ${x.jump.p < 0.05 ? 'statistically significant' : 'not statistically significant'}. The sensitivity to the bandwidth is in ${see(wide)}.`),
      x.crowd ? t(`O teste de densidade ${x.crowd.p < 0.05 ? 'indicou' : 'não indicou'} descontinuidade na distribuição de ${x.running} no corte (diferença logarítmica de ${f(x.crowd.log)}; EP = ${f(x.crowd.se)}; ${pv(x.crowd.p)})${x.crowd.p < 0.05 ? ', o que põe em dúvida o desenho' : ''}.`, `The density test ${x.crowd.p < 0.05 ? 'indicated' : 'did not indicate'} a discontinuity in the distribution of ${x.running} at the cutoff (log difference of ${f(x.crowd.log)}; SE = ${f(x.crowd.se)}; ${pv(x.crowd.p)})${x.crowd.p < 0.05 ? ', which casts doubt on the design' : ''}.`) : '')
    const moved = x.steady.filter((v) => v.jump.p < 0.05)
    if (x.steady.length) say(moved.length ? t(`Entre as variáveis anteriores à regra, ${k.s(moved.length, 'apresentou', 'apresentaram')} salto no corte ${list(moved.map((v) => v.name))} (${see(steady)}).`, `Among the variables prior to the rule, ${list(moved.map((v) => v.name))} jumped at the cutoff (${see(steady)}).`) : t(`Nenhuma das variáveis anteriores à regra apresentou salto no corte (${see(steady)}).`, `None of the variables prior to the rule jumped at the cutoff (${see(steady)}).`))
    say(t('A estimativa refere-se aos casos próximos do corte e não deve ser estendida aos demais.', 'The estimate refers to the cases near the cutoff and should not be extended to the others.'))
    jumps(wide, t('Efeito no corte, conforme a janela', 'Effect at the cutoff, by bandwidth'), [...x.wider.map((v) => ({ times: v.times, jump: v.jump })), { times: 1, jump: x.jump }].sort((a, b) => a.times - b.times).map((v): [string, Jump] => [t(`${f(x.h * v.times)} de cada lado${v.times === 1 ? ' (selecionada)' : ''}`, `${f(x.h * v.times)} on each side${v.times === 1 ? ' (selected)' : ''}`), v.jump]))
    if (x.steady.length) jumps(steady, t('Variáveis anteriores à regra', 'Variables prior to the rule'), x.steady.map((v): [string, Jump] => [v.name, v.jump]))
    k.figs({ scatters: specialSection(r, t).scatters }, `${s.key}#fig`)
  }
}
