import type { Line as Effect, Special } from '../../stats/special.ts'
import type { Kit, Line, Value } from './kit.ts'
import { rare } from './rare.ts'
import { PAST } from '../../stats/rare.compute.ts'
import { cases, type Writer } from './writer.ts'

const limits = (k: Kit): [string, string] => [k.t('IC 95% (limite inferior)', '95% CI (lower limit)'), k.t('IC 95% (limite superior)', '95% CI (upper limit)')]

export const special: Writer<Special> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, stat, pct, pv, ci, explain } = k
  const name = (x: Effect) => (!x.variable ? t('(constante)', '(intercept)') : x.variable === PAST ? t(`${r.outcome} no momento anterior`, `${r.outcome} at the previous moment`) : x.level ? t(`${x.variable}: ${x.level} (referência: ${x.reference})`, `${x.variable}: ${x.level} (reference: ${x.reference})`) : x.variable)
  const slopes = (v: Effect[]) => v.filter((x) => x.variable)
  const ends = [t('Valor-p', 'p-value'), ...limits(k)]
  const main = `${s.key}#b`
  const line = (x: Effect): Line => [name(x), { v: x.b, strong: !!x.variable && x.p < 0.05 }, x.se, { p: x.p }, x.low, x.high]
  const table = (key: string, title: string, v: Effect[], note: string) => tab(key, title, t('Preditor', 'Predictor'), ['B', t('EP', 'SE'), ...ends], v.map(line), note)
  const se = (kind = '') => t(`B: coeficiente não padronizado; EP: erro-padrão${kind && ` ${kind}`}.`, `B: unstandardized coefficient; SE: ${kind && `${kind} `}standard error.`)
  /** Os coeficientes ao lado dos da regressão comum. */
  const beside = (key: string, title: string, a: [string, Effect[]], b: [string, Effect[]]) => tab(key, title, t('Preditor', 'Predictor'), [`B (${a[0]})`, t('Valor-p', 'p-value'), `B (${b[0]})`, t('Valor-p', 'p-value')],
    slopes(a[1]).map((x): Line => { const y = b[1].find((z) => z.variable === x.variable && z.level === x.level); return [name(x), { v: x.b, strong: x.p < 0.05 }, { p: x.p }, y ? { v: y.b, strong: y.p < 0.05 } : null, y ? { p: y.p } : null] }), t('B: coeficiente não padronizado.', 'B: unstandardized coefficient.'))
  /** Quem se associa, e quem não, com os números. */
  const told = (v: Effect[], show: (x: Effect) => string, key: string) => {
    const [yes, not] = [slopes(v).filter((x) => x.p < 0.05), slopes(v).filter((x) => x.p >= 0.05)]
    say(
      yes.length ? t(`${k.s(yes.length, 'Apresentou efeito estatisticamente significativo', 'Apresentaram efeito estatisticamente significativo')}: ${yes.map(show).join('; ')}.`, `${k.s(yes.length, 'The following predictor had a statistically significant effect', 'The following predictors had statistically significant effects')}: ${yes.map(show).join('; ')}.`) : '',
      not.length ? t(`${k.s(not.length, 'Não apresentou efeito significativo', 'Não apresentaram efeito significativo')}: ${not.map(show).join('; ')}.`, `${k.s(not.length, 'The following predictor had no significant effect', 'The following predictors had no significant effect')}: ${not.map(show).join('; ')}.`) : '',
      t(`Os coeficientes completos constam ${see('@', key)}.`, `The complete coefficients are in ${see(key)}.`),
    )
  }
  const each = (x: Effect) => `${name(x)} (B = ${f(x.b)}; ${ci(x.low, x.high)}; ${pv(x.p)})`
  const plain = t('regressão comum', 'ordinary regression')
  const about = (v: string[]) => t(`A variável dependente é ${r.outcome}, e ${k.s(v.length, 'o preditor é', 'os preditores são')} ${list(v)}.`, `The dependent variable is ${r.outcome}, and the ${k.s(v.length, 'predictor is', 'predictors are')} ${list(v)}.`)
  const moved = (a: Effect[], b: Effect[]) => slopes(a).filter((x) => { const y = b.find((z) => z.variable === x.variable && z.level === x.level); return y && (x.p < 0.05) !== (y.p < 0.05) })
  const change = (v: Effect[], key: string) => say(v.length
    ? t(`Em relação à regressão comum, ${k.s(v.length, 'muda a conclusão sobre', 'mudam as conclusões sobre')} ${list(v.map(name))} (${see(key)}).`, `Compared with the ordinary regression, the ${k.s(v.length, 'conclusion', 'conclusions')} about ${list(v.map(name))} ${k.s(v.length, 'changes', 'change')} (${see(key)}).`)
    : t(`As conclusões são as mesmas da regressão comum (${see(key)}).`, `The conclusions are the same as those of the ordinary regression (${see(key)}).`))

  if (r.rare) rare(k, r, s, r.rare, { name, slopes, ends, main, table, told, about, each, se })
  else if (r.panel) {
    const p = r.panel
    const fixed = p.chosen === 'fixed'
    const shown = `${s.key}#two`
    say(explain('panelEffects', ...(p.errors === 'cluster' ? ['clustered' as const] : [])))
    say(about(r.predictors), cases(k, r.n, r.excluded), t(`As observações referem-se a ${n(p.groups)} unidades de ${p.group}, ${p.least === p.most ? `com ${n(p.least)} medidas cada uma` : `com ${n(p.least)} a ${n(p.most)} medidas por unidade`}.`, `The observations refer to ${n(p.groups)} units of ${p.group}, ${p.least === p.most ? `with ${n(p.least)} measures each` : `with ${n(p.least)} to ${n(p.most)} measures per unit`}.`),
      p.time ? t(`Incluíram-se efeitos fixos de ${p.time}.`, `Fixed effects of ${p.time} were included.`) : '', p.errors === 'cluster' ? t(`Os erros-padrão foram agrupados por ${p.group}.`, `Standard errors were clustered by ${p.group}.`) : '')
    say(
      p.hausman ? t(`O teste de Hausman ${p.hausman.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a equivalência entre os dois modelos (${stat.chi(p.hausman.stat, p.hausman.df1, p.hausman.p)})${p.asked ? `. Por decisão prévia, adotaram-se` : ', e adotaram-se'} os efeitos ${fixed ? 'fixos' : 'aleatórios'}.`, `The Hausman test ${p.hausman.p < 0.05 ? 'rejected' : 'did not reject'} the equivalence of the two models (${stat.chi(p.hausman.stat, p.hausman.df1, p.hausman.p)})${p.asked ? `. By prior decision, the` : ', and the'} ${fixed ? 'fixed' : 'random'} effects were adopted.`)
        : p.asked ? t(`O teste de Hausman não teve solução com estes dados. Por decisão prévia, adotaram-se os efeitos ${fixed ? 'fixos' : 'aleatórios'}.`, `The Hausman test had no solution with these data. By prior decision, the ${fixed ? 'fixed' : 'random'} effects were adopted.`)
        : t('O teste de Hausman não teve solução com estes dados; por cautela, adotaram-se os efeitos fixos.', 'The Hausman test had no solution with these data; as a precaution, the fixed effects were adopted.'),
      t(`${p.same.p < 0.05 ? 'Há' : 'Não há'} diferença significativa entre as unidades (${stat.F(p.same.stat, p.same.df1, p.same.df2!, p.same.p)}), que respondem por ${pct(p.rho)} da variância residual.`, `There is ${p.same.p < 0.05 ? 'a' : 'no'} significant difference between the units (${stat.F(p.same.stat, p.same.df1, p.same.df2!, p.same.p)}), which account for ${pct(p.rho)} of the residual variance.`),
      t(`O modelo de efeitos fixos explica ${pct(p.within)} da variação dentro das unidades.`, `The fixed effects model explains ${pct(p.within)} of the variation within units.`),
    )
    told(r.terms, each, main)
    say(t(`A comparação entre os dois modelos está ${see('@', shown)}.`, `The comparison between the two models is in ${see(shown)}.`),
      p.dropped.length && fixed ? t(`${list(p.dropped)} não ${k.s(p.dropped.length, 'varia', 'variam')} no tempo, e os efeitos fixos não ${k.s(p.dropped.length, 'a estimam', 'as estimam')}.`, `${list(p.dropped)} ${k.s(p.dropped.length, 'does', 'do')} not vary over time and ${k.s(p.dropped.length, 'is', 'are')} not estimated by the fixed effects.`) : '')
    table(main, fixed ? t(`Efeitos fixos sobre ${r.outcome}`, `Fixed effects on ${r.outcome}`) : t(`Efeitos aleatórios sobre ${r.outcome}`, `Random effects on ${r.outcome}`), r.terms, se(p.errors === 'cluster' ? t('agrupado', 'clustered') : ''))
    beside(shown, t('Efeitos fixos e efeitos aleatórios', 'Fixed effects and random effects'), [t('fixos', 'fixed'), p.fixed], [t('aleatórios', 'random'), p.random])
  } else if (r.instrument) {
    const i = r.instrument
    const [check, both] = [`${s.key}#iv`, `${s.key}#two`]
    const weak = i.first.filter((x) => x.stat < 10)
    say(explain('instrumental'))
    say(t(`Estimou-se o efeito de ${list(i.endogenous)} em ${r.outcome}, com ${list(i.instruments)} como ${k.s(i.instruments.length, 'instrumento', 'instrumentos')}${r.predictors.filter((x) => !i.endogenous.includes(x)).length ? ` e controle de ${list(r.predictors.filter((x) => !i.endogenous.includes(x)))}` : ''}.`, `The effect of ${list(i.endogenous)} on ${r.outcome} was estimated, with ${list(i.instruments)} as ${k.s(i.instruments.length, 'the instrument', 'instruments')}${r.predictors.filter((x) => !i.endogenous.includes(x)).length ? `, controlling for ${list(r.predictors.filter((x) => !i.endogenous.includes(x)))}` : ''}.`), cases(k, r.n, r.excluded))
    say(
      t(`No primeiro estágio, ${i.first.map((x) => `a estatística F para ${x.variable} foi ${weak.includes(x) ? 'inferior' : 'superior'} a 10 (${stat.F(x.stat, x.df1, x.df2!, x.p)})`).join('; ')}${weak.length ? ', o que indica instrumento fraco e impede conclusões seguras' : ''}.`, `In the first stage, ${i.first.map((x) => `the F statistic for ${x.variable} was ${weak.includes(x) ? 'below' : 'above'} 10 (${stat.F(x.stat, x.df1, x.df2!, x.p)})`).join('; ')}${weak.length ? ', which indicates a weak instrument and prevents safe conclusions' : ''}.`),
      t(`O teste de Wu-Hausman ${i.wu.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a exogeneidade (${stat.F(i.wu.stat, i.wu.df1, i.wu.df2!, i.wu.p)})${i.wu.p < 0.05 ? '' : '; nesse caso, a regressão comum também é consistente, e mais precisa'}.`, `The Wu-Hausman test ${i.wu.p < 0.05 ? 'rejected' : 'did not reject'} exogeneity (${stat.F(i.wu.stat, i.wu.df1, i.wu.df2!, i.wu.p)})${i.wu.p < 0.05 ? '' : '; in that case, ordinary regression is also consistent, and more precise'}.`),
      i.sargan ? t(`O teste de ${k.inline('sargan1958')} ${i.sargan.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a validade conjunta dos instrumentos (${stat.chi(i.sargan.stat, i.sargan.df1, i.sargan.p)}).`, `The test of ${k.inline('sargan1958')} ${i.sargan.p < 0.05 ? 'rejected' : 'did not reject'} the joint validity of the instruments (${stat.chi(i.sargan.stat, i.sargan.df1, i.sargan.p)}).`)
        : t('Com tantos instrumentos quantas causas, a exogeneidade dos instrumentos não pode ser testada e deve ser sustentada teoricamente.', 'With as many instruments as causes, the exogeneity of the instruments cannot be tested and must be supported theoretically.'),
      t(`Os testes estão reunidos ${see('@', check)}.`, `The tests are gathered in ${see(check)}.`),
    )
    told(r.terms, each, main)
    change(moved(r.terms, i.ols), both)
    table(main, t(`Regressão de ${r.outcome} em dois estágios`, `Two-stage regression of ${r.outcome}`), r.terms, se())
    tab(check, t('Testes dos instrumentos', 'Tests of the instruments'), t('Teste', 'Test'), [t('Estatística', 'Statistic'), t('GL', 'df'), t('Valor-p', 'p-value')], [
      ...i.first.map((x): Line => [t(`F do primeiro estágio: ${x.variable}`, `First-stage F: ${x.variable}`), { v: x.stat, digits: 2 }, `${x.df1}; ${x.df2}`, { p: x.p }]),
      ['Wu-Hausman', { v: i.wu.stat, digits: 2 }, `${i.wu.df1}; ${i.wu.df2}`, { p: i.wu.p }],
      ...(i.sargan ? [['Sargan', { v: i.sargan.stat, digits: 2 }, String(i.sargan.df1), { p: i.sargan.p }] as Line] : []),
    ], t('GL: graus de liberdade.', 'df: degrees of freedom.'))
    beside(both, t('Dois estágios e regressão comum', 'Two stages and ordinary regression'), [t('dois estágios', 'two stages'), r.terms], [plain, i.ols])
  } else if (r.margins) {
    const coefs = `${s.key}#coef`
    const points = (x: Effect) => `${name(x)} (${x.b > 0 ? '+' : ''}${f(100 * x.b, 1)} p.p.; ${ci(100 * x.low, 100 * x.high)}; ${pv(x.p)})`
    say(explain('probit'))
    say(about(r.predictors), t(`Modelou-se a probabilidade de ${r.outcome} assumir o valor “${r.levels![1]}”.`, `The probability of ${r.outcome} taking the value “${r.levels![1]}” was modeled.`), cases(k, r.n, r.excluded))
    say(t(`O modelo ${r.test!.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativo (${stat.chi(r.test!.stat, r.test!.df1, r.test!.p)}), com pseudo-R² de McFadden de ${f(r.r2)}.`, `The model ${r.test!.p < 0.05 ? 'was' : 'was not'} statistically significant (${stat.chi(r.test!.stat, r.test!.df1, r.test!.p)}), with a McFadden pseudo-R² of ${f(r.r2)}.`))
    told(r.margins, points, main)
    tab(main, t(`Efeitos marginais médios na probabilidade de ${r.outcome}: ${r.levels![1]}`, `Average marginal effects on the probability of ${r.outcome}: ${r.levels![1]}`), t('Preditor', 'Predictor'), [t('Efeito (p.p.)', 'Effect (p.p.)'), t('EP', 'SE'), ...ends],
      r.margins.map((x): Line => [name(x), { v: 100 * x.b, digits: 2, strong: x.p < 0.05 }, { v: 100 * x.se, digits: 2 }, { p: x.p }, { v: 100 * x.low, digits: 2 }, { v: 100 * x.high, digits: 2 }]), t('p.p.: pontos percentuais; EP: erro-padrão.', 'p.p.: percentage points; SE: standard error.'))
    table(coefs, t('Coeficientes do modelo probit', 'Coefficients of the probit model'), r.terms, t('B: coeficiente na escala da distribuição normal; EP: erro-padrão.', 'B: coefficient on the scale of the normal distribution; SE: standard error.'))
  } else if (r.limit) {
    const l = r.limit
    const both = `${s.key}#two`
    say(explain('tobit'))
    say(about(r.predictors), cases(k, r.n, r.excluded),
      l.low === undefined ? '' : t(`No limite inferior (${f(l.low, Number.isInteger(l.low) ? 0 : 2)}), ${k.count(l.below, 'caso foi tratado como censurado', 'casos foram tratados como censurados')} (${pct(l.below / r.n)}).`, `At the lower limit (${f(l.low, Number.isInteger(l.low) ? 0 : 2)}), ${k.count(l.below, 'case was', 'cases were')} treated as censored (${pct(l.below / r.n)}).`),
      l.high === undefined ? '' : t(`No limite superior (${f(l.high, Number.isInteger(l.high) ? 0 : 2)}), ${k.count(l.above, 'caso foi tratado como censurado', 'casos foram tratados como censurados')} (${pct(l.above / r.n)}).`, `At the upper limit (${f(l.high, Number.isInteger(l.high) ? 0 : 2)}), ${k.count(l.above, 'case was', 'cases were')} treated as censored (${pct(l.above / r.n)}).`))
    told(r.terms, each, main)
    change(moved(r.terms, l.ols), both)
    table(main, t(`Modelo tobit de ${r.outcome}`, `Tobit model of ${r.outcome}`), r.terms, t(`B: efeito sobre a variável latente; EP: erro-padrão. Desvio-padrão do erro: ${f(l.sigma)}.`, `B: effect on the latent variable; SE: standard error. Standard deviation of the error: ${f(l.sigma)}.`))
    beside(both, t('Tobit e regressão comum', 'Tobit and ordinary regression'), ['tobit', r.terms], [plain, l.ols])
  } else if (r.quantile) {
    const q = r.quantile
    const all = `${s.key}#all`
    const at = q.tau === 0.5 ? t('da mediana', 'of the median') : t(`do quantil ${f(q.tau, 2)}`, `of the ${f(q.tau, 2)} quantile`)
    say(explain('quantiles'))
    say(about(r.predictors), cases(k, r.n, r.excluded), t(`Estimou-se o efeito dos preditores no ponto ${at} de ${r.outcome}.`, `The effect of the predictors was estimated at the point ${at} of ${r.outcome}.`),
      q.kernel ? t('Como há muitas respostas repetidas, os erros-padrão foram estimados por núcleo.', 'As there are many repeated answers, the standard errors were estimated by kernel.') : t(`Os erros-padrão admitem erros não idênticos ${k.ref('hendricks1992')}.`, `The standard errors allow for non-identical errors ${k.ref('hendricks1992')}.`))
    told(r.terms, each, main)
    say(t(`Os efeitos ao longo da distribuição estão ${see('@', all)}.`, `The effects along the distribution are in ${see(all)}.`))
    table(main, t(`Regressão ${at} de ${r.outcome}`, `Regression ${at} of ${r.outcome}`), r.terms, se())
    tab(all, t('Coeficientes em cinco pontos da distribuição', 'Coefficients at five points of the distribution'), t('Preditor', 'Predictor'), q.all.map((x) => f(x.tau, 2)), r.terms.map((x, i): Line => [name(x), ...q.all.map((y): Value => y.b[i])]), t('Cada coluna é um quantil; 0,50 é a mediana.', 'Each column is a quantile; 0.50 is the median.'))
  } else if (r.selection) {
    const q = r.selection
    const [who, both] = [`${s.key}#who`, `${s.key}#two`]
    say(explain('selectivity'))
    say(about(r.predictors), cases(k, r.n, r.excluded), t(`O resultado foi observado em ${n(q.seen)} deles (${pct(q.seen / r.n)}). A equação de seleção inclui os mesmos preditores e também ${list(q.extra)}, que não ${k.s(q.extra.length, 'entra', 'entram')} na equação de resultado.`, `The outcome was observed for ${n(q.seen)} of them (${pct(q.seen / r.n)}). The selection equation includes the same predictors and also ${list(q.extra)}, which ${k.s(q.extra.length, 'does', 'do')} not enter the outcome equation.`))
    say(t(`A correlação entre os erros das duas equações foi de ${f(q.rho.b)} (${ci(q.rho.low, q.rho.high)}), e o teste da razão de verossimilhança ${q.test.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a independência entre elas (${stat.chi(q.test.stat, q.test.df1, q.test.p)})${q.test.p < 0.05 ? ', o que indica viés de seleção na regressão restrita aos casos observados' : ', sem evidência de viés de seleção'}.`, `The correlation between the errors of the two equations was ${f(q.rho.b)} (${ci(q.rho.low, q.rho.high)}), and the likelihood ratio test ${q.test.p < 0.05 ? 'rejected' : 'did not reject'} their independence (${stat.chi(q.test.stat, q.test.df1, q.test.p)})${q.test.p < 0.05 ? ', which indicates selection bias in the regression restricted to the observed cases' : ', with no evidence of selection bias'}.`))
    told(r.terms, each, main)
    change(moved(r.terms, q.ols), both)
    say(t(`A equação de seleção está ${see('@', who)}.`, `The selection equation is in ${see(who)}.`))
    table(main, t(`Equação de resultado: ${r.outcome}`, `Outcome equation: ${r.outcome}`), r.terms, se())
    table(who, t(`Equação de seleção: ter ${r.outcome}`, `Selection equation: having ${r.outcome}`), q.equation, t('B: coeficiente probit; EP: erro-padrão.', 'B: probit coefficient; SE: standard error.'))
    beside(both, t('Com e sem correção da seleção', 'With and without correction for selection'), [t('com correção', 'corrected'), r.terms], [plain, q.ols])
  } else if (r.cluster) {
    const c = r.cluster
    const both = `${s.key}#two`
    say(explain('clustered'))
    say(about(r.predictors), r.levels ? t(`Por regressão logística, modelou-se a chance de ${r.outcome} assumir o valor “${r.levels[1]}”.`, `By logistic regression, the odds of ${r.outcome} taking the value “${r.levels[1]}” were modeled.`) : '', cases(k, r.n, r.excluded),
      t(`Os erros-padrão foram agrupados por ${c.group}, com ${n(c.groups)} grupos${c.groups < 20 ? ', número reduzido para essa correção, cuja validade é assintótica' : ''}.`, `Standard errors were clustered by ${c.group}, with ${n(c.groups)} groups${c.groups < 20 ? ', a small number for this correction, whose validity is asymptotic' : ''}.`))
    told(r.terms, each, main)
    say(t(`Os erros-padrão usuais estão ${see('@', both)}, para comparação.`, `The usual standard errors are in ${see(both)}, for comparison.`), (() => { const v = moved(r.terms, c.usual); return v.length ? t(`Com a correção, ${k.s(v.length, 'muda a conclusão sobre', 'mudam as conclusões sobre')} ${list(v.map(name))}.`, `With the correction, the ${k.s(v.length, 'conclusion', 'conclusions')} about ${list(v.map(name))} ${k.s(v.length, 'changes', 'change')}.`) : '' })())
    table(main, t(`Regressão de ${r.outcome} com erros-padrão agrupados`, `Regression of ${r.outcome} with clustered standard errors`), r.terms, r.levels ? t('B: coeficiente na escala logarítmica da chance; EP: erro-padrão agrupado.', 'B: coefficient on the log-odds scale; SE: clustered standard error.') : se(t('agrupado', 'clustered')))
    tab(both, t('Erros-padrão agrupados e usuais', 'Clustered and usual standard errors'), t('Preditor', 'Predictor'), [t('EP agrupado', 'Clustered SE'), t('Valor-p', 'p-value'), t('EP usual', 'Usual SE'), t('Valor-p', 'p-value')], slopes(r.terms).map((x): Line => { const y = c.usual.find((z) => z.variable === x.variable && z.level === x.level)!; return [name(x), x.se, { p: x.p }, y.se, { p: y.p }] }), t('EP: erro-padrão.', 'SE: standard error.'))
  }
}
