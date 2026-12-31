import type { Balance, Causal, Did, Effect } from '../../stats/causal.ts'
import type { Hazard, Roc, Survival } from '../../stats/clinic.ts'
import type { Canonical, Discriminant } from '../../stats/discriminant.ts'
import type { Coefficient, Process } from '../../stats/process.ts'
import type { Regression, Term } from '../../stats/regression.ts'
import type { Kit, Line, Value } from './kit.ts'
import { perUnits } from '../../stats/text.ts'
import { bayesText, cases, type Writer } from './writer.ts'

const limits = (k: Kit): [string, string] => [k.t('IC 95% (limite inferior)', '95% CI (lower limit)'), k.t('IC 95% (limite superior)', '95% CI (upper limit)')]
/** Razão que sairia como 1,00 por unidade: a frase a dá por 10, 100… unidades, e a tabela continua por unidade. */
const unitOf = ({ t, n }: Kit, x: { b: number; p: number; level?: string; span?: number }): { k: number; text: string } => {
  const by = x.level || x.p >= 0.05 ? 1 : perUnits(x.b, x.span).k
  return { k: by, text: by > 1 ? t(` a cada ${n(by)} unidades`, ` per ${n(by)} units`) : '' }
}
const holds = (e: { low: number; high: number }) => e.low > 0 || e.high < 0

// ------------------------------------------------------------------- regressão
export const regression: Writer<Regression> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, stat, pct, pv, ci, ref, explain, near } = k
  const linear = r.family === 'linear'
  const counts = r.family === 'poisson' || r.family === 'negbin'
  const uneven = !!r.checks.spread && r.checks.spread.p < 0.05
  const read = (x: Term) => (uneven && x.robust ? x.robust : x)
  const name = (x: Term) => (!x.variable ? t('(constante)', '(intercept)') : x.level ? t(`${x.variable}: ${x.level} (referência: ${x.reference})`, `${x.variable}: ${x.level} (reference: ${x.reference})`) : x.variable)
  const ratio = counts ? t('RCM', 'RMC') : t('RC', 'OR')
  const g = r.fit
  say(explain(({ linear: 'galton', logistic: 'logistic', ordinal: 'ordinal', multinomial: 'multinomial', poisson: 'count', negbin: 'count' } as const)[r.family]))
  say(
    t(`A variável dependente é ${r.outcome}, e os preditores são ${list(r.predictors)}${r.controls.length ? `, com ${list(r.controls)} como ${k.s(r.controls.length, 'variável', 'variáveis')} de controle` : ''}.`, `The dependent variable is ${r.outcome}, and the predictors are ${list(r.predictors)}${r.controls.length ? `, with ${list(r.controls)} as control ${k.s(r.controls.length, 'variable', 'variables')}` : ''}.`),
    r.family === 'logistic' ? t(`Modelou-se a chance de ${r.outcome} assumir o valor “${r.levels![1]}”, tomando “${r.levels![0]}” como referência.`, `The odds of ${r.outcome} taking the value “${r.levels![1]}” were modeled, with “${r.levels![0]}” as the reference.`) : '',
    r.family === 'multinomial' ? t(`A categoria de referência é “${r.levels![0]}”.`, `The reference category is “${r.levels![0]}”.`) : '',
    r.family === 'negbin' ? t(`Como a variância das contagens excede a prevista pelo modelo de Poisson (razão de dispersão de ${f(r.checks.dispersion?.ratio, 2)}; ${pv(r.checks.dispersion?.p)}), adotou-se a regressão binomial negativa ${ref('cameron2013')}.`, `As the variance of the counts exceeds that predicted by the Poisson model (dispersion ratio of ${f(r.checks.dispersion?.ratio, 2)}; ${pv(r.checks.dispersion?.p)}), negative binomial regression was adopted ${ref('cameron2013')}.`) : '',
    r.family === 'poisson' && r.checks.dispersion ? t(`A razão de dispersão foi de ${f(r.checks.dispersion.ratio, 2)} (${pv(r.checks.dispersion.p)}), sem indicação de sobredispersão, o que sustenta o uso da regressão de Poisson.`, `The dispersion ratio was ${f(r.checks.dispersion.ratio, 2)} (${pv(r.checks.dispersion.p)}), with no indication of overdispersion, which supports the use of Poisson regression.`) : '',
    cases(k, r.n, r.excluded),
    r.bootstrap ? t(`Os coeficientes foram também avaliados por bootstrapping, com ${n(r.bootstrap.samples)} subamostras${r.bootstrap.failed ? `, das quais ${n(r.bootstrap.failed)} não tiveram solução e foram descartadas` : ''}.`, `The coefficients were also assessed by bootstrapping, with ${n(r.bootstrap.samples)} subsamples${r.bootstrap.failed ? `, of which ${n(r.bootstrap.failed)} had no solution and were discarded` : ''}.`) : '',
  )
  const fitted = linear ? stat.F(g.stat, g.df1, g.df2!, g.p) : stat.chi(g.stat, g.df1, g.p)
  say(
    linear
      ? g.p < 0.05 ? t(`O modelo foi estatisticamente significativo (${fitted}) e explica ${pct(g.r2)} da variância de ${r.outcome} (R² ajustado = ${f(g.adjusted)}).`, `The model was statistically significant (${fitted}) and explains ${pct(g.r2)} of the variance of ${r.outcome} (adjusted R² = ${f(g.adjusted)}).`)
        : t(`O modelo não foi estatisticamente significativo (${fitted}; R² = ${f(g.r2)}; R² ajustado = ${f(g.adjusted)}): o conjunto dos preditores não explica a variável dependente além do esperado ao acaso.`, `The model was not statistically significant (${fitted}; R² = ${f(g.r2)}; adjusted R² = ${f(g.adjusted)}): the set of predictors does not explain the dependent variable beyond what is expected by chance.`)
      : t(`O teste da razão de verossimilhança, em relação ao modelo sem preditores, ${g.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativo (${fitted}). O pseudo-R² de ${k.inline('nagelkerke1991')} foi de ${f(g.nagelkerke)}; esse índice varia de 0 a 1, mas não expressa proporção de variância explicada.`, `The likelihood ratio test, relative to the model without predictors, ${g.p < 0.05 ? 'was' : 'was not'} statistically significant (${fitted}). The pseudo-R² of ${k.inline('nagelkerke1991')} was ${f(g.nagelkerke)}; this index ranges from 0 to 1 but does not express a proportion of explained variance.`),
    r.added ? t(`A inclusão dos preditores ao modelo que continha apenas os controles elevou o ${linear ? 'R²' : 'pseudo-R²'} de ${f(r.added.before)} para ${f(r.added.after)}, acréscimo ${r.added.p < 0.05 ? '' : 'não '}significativo (${linear ? stat.F(r.added.stat, r.added.df1, r.added.df2!, r.added.p) : stat.chi(r.added.stat, r.added.df1, r.added.p)}).`, `Adding the predictors to the model that contained only the controls raised the ${linear ? 'R²' : 'pseudo-R²'} from ${f(r.added.before)} to ${f(r.added.after)}, ${r.added.p < 0.05 ? 'a significant' : 'a non-significant'} increase (${linear ? stat.F(r.added.stat, r.added.df1, r.added.df2!, r.added.p) : stat.chi(r.added.stat, r.added.df1, r.added.p)}).`) : '',
    uneven ? t(`O teste de Breusch-Pagan rejeitou a homocedasticidade (${stat.chi(r.checks.spread!.stat, r.checks.spread!.df, r.checks.spread!.p)}); por isso, os erros-padrão, os valores-p e os intervalos de confiança apresentados são robustos à heterocedasticidade (HC3) ${ref('hayes2007')}.`, `The Breusch-Pagan test rejected homoscedasticity (${stat.chi(r.checks.spread!.stat, r.checks.spread!.df, r.checks.spread!.p)}); therefore, the standard errors, p-values and confidence intervals presented are heteroscedasticity-robust (HC3) ${ref('hayes2007')}.`) : '',
  )
  r.equations.forEach((e, i) => {
    const key = `${s.key}#e${i}`
    const slopes = e.terms.filter((x) => x.variable)
    const each = (x: Term) => { const [q, u] = [read(x), unitOf(k, x)]; return linear ? `${name(x)} (B = ${f(x.b)}${x.beta === undefined || x.beta === null ? '' : `; β = ${f(x.beta)}`}; ${ci(q.low, q.high)}; ${pv(q.p)})` : `${name(x)} (${ratio} = ${f(Math.exp(x.b * u.k), 2)}${u.text}; ${ci(Math.exp(x.low * u.k), Math.exp(x.high * u.k), 2)}; ${pv(x.p)})` }
    const [up, down, not] = [slopes.filter((x) => read(x).p < 0.05 && x.b > 0), slopes.filter((x) => read(x).p < 0.05 && x.b < 0), slopes.filter((x) => !(read(x).p < 0.05))]
    const lead = e.level ? t(`Na comparação de “${e.level}” com “${r.levels![0]}”, `, `In the comparison of “${e.level}” with “${r.levels![0]}”, `) : ''
    const what = linear ? t(`${r.outcome}`, `${r.outcome}`) : counts ? t(`a contagem média de ${r.outcome}`, `the mean count of ${r.outcome}`) : r.family === 'ordinal' ? t(`a chance de categorias mais altas de ${r.outcome}`, `the odds of higher categories of ${r.outcome}`) : t(`a chance de “${e.level ?? r.levels![1]}”`, `the odds of “${e.level ?? r.levels![1]}”`)
    const many = (v: Term[], one: string, more: string) => k.s(v.length, one, more)
    const to = what.startsWith('a ') ? `à ${what.slice(2)}` : `a ${what}`
    say(
      up.length ? t(`${lead}${lead ? many(up, 'associou-se', 'associaram-se') : many(up, 'Associou-se', 'Associaram-se')} positivamente ${to}${slopes.length > 1 ? ', com controle dos demais preditores' : ''}: ${up.map(each).join('; ')}.`, `${lead}${lead ? 'the following' : 'The following'} ${many(up, 'was', 'were')} positively associated with ${what}${slopes.length > 1 ? ', controlling for the other predictors' : ''}: ${up.map(each).join('; ')}.`) : '',
      down.length ? t(`${up.length ? '' : lead}${up.length || !lead ? many(down, 'Associou-se', 'Associaram-se') : many(down, 'associou-se', 'associaram-se')} negativamente ${to}: ${down.map(each).join('; ')}.`, `${up.length ? '' : lead}${up.length || !lead ? 'The following' : 'the following'} ${many(down, 'was', 'were')} negatively associated with ${what}: ${down.map(each).join('; ')}.`) : '',
      not.length ? t(`${up.length || down.length ? '' : lead}${up.length || down.length || !lead ? 'Não' : 'não'} ${many(not, 'apresentou associação significativa', 'apresentaram associação significativa')}: ${not.map(each).join('; ')}.`, `${up.length || down.length ? '' : lead}${up.length || down.length || !lead ? 'No' : 'no'} significant association was found for: ${not.map(each).join('; ')}.`) : '',
      t(`Os coeficientes completos constam ${see('@', key)}.`, `The complete coefficients are in ${see(key)}.`),
    )
    if (linear) {
      const ranked = slopes.filter((x) => read(x).p < 0.05 && x.beta !== undefined && x.beta !== null).sort((a, b) => Math.abs(b.beta!) - Math.abs(a.beta!))
      if (ranked.length > 1) say(t(`Entre os preditores significativos, ${name(ranked[0])} tem o maior coeficiente padronizado em valor absoluto (β = ${f(ranked[0].beta)}).`, `Among the significant predictors, ${name(ranked[0])} has the largest standardized coefficient in absolute value (β = ${f(ranked[0].beta)}).`))
    }
    if (r.bootstrap) {
      const odd = slopes.filter((x) => x.boot && (x.boot.low > 0 || x.boot.high < 0) !== read(x).p < 0.05)
      say(odd.length ? t(`Os intervalos por bootstrapping divergem do teste paramétrico em ${list(odd.map((x) => `${name(x)} (${ci(x.boot!.low, x.boot!.high)})`))}; nesses casos, a conclusão deve ser tratada com cautela.`, `The bootstrap intervals diverge from the parametric test for ${list(odd.map((x) => `${name(x)} (${ci(x.boot!.low, x.boot!.high)})`))}; in these cases, the conclusion should be treated with caution.`) : t('Os intervalos por bootstrapping levaram às mesmas conclusões do teste paramétrico.', 'The bootstrap intervals led to the same conclusions as the parametric test.'))
    }
    const boot = (x: Term, fn: (v: number) => number): Value[] => (r.bootstrap ? [x.boot ? fn(x.boot.low) : null, x.boot ? fn(x.boot.high) : null] : [])
    const more = r.bootstrap ? [t('Bootstrap (inferior)', 'Bootstrap (lower)'), t('Bootstrap (superior)', 'Bootstrap (upper)')] : []
    tab(key, e.level ? t(`Coeficientes da regressão: “${e.level}” em relação a “${r.levels![0]}”`, `Regression coefficients: “${e.level}” relative to “${r.levels![0]}”`) : t(`Coeficientes da regressão de ${r.outcome}`, `Coefficients of the regression of ${r.outcome}`), t('Preditor', 'Predictor'),
      linear ? ['B', t('EP', 'SE'), 'β', ...limits(k), t('Valor-p', 'p-value'), 'VIF', ...more] : ['B', t('EP', 'SE'), ratio, ...limits(k), t('Valor-p', 'p-value'), ...more],
      e.terms.map((x): Line => { const q = read(x); return linear ? [name(x), { v: x.b, strong: !!x.variable && q.p < 0.05 }, q.se, x.beta ?? null, q.low, q.high, { p: q.p }, x.vif === undefined || x.vif === null ? null : { v: x.vif, digits: 2 }, ...boot(x, (v) => v)] : [name(x), x.b, x.se, { v: Math.exp(x.b), strong: !!x.variable && x.p < 0.05 }, Math.exp(x.low), Math.exp(x.high), { p: x.p }, ...boot(x, Math.exp)] }),
      linear ? t(`B: coeficiente não padronizado; EP: erro-padrão${uneven ? ' robusto (HC3)' : ''}; β: coeficiente padronizado; VIF: fator de inflação da variância.`, `B: unstandardized coefficient; SE: ${uneven ? 'robust (HC3) ' : ''}standard error; β: standardized coefficient; VIF: variance inflation factor.`)
        : t(`B: coeficiente na escala logarítmica; EP: erro-padrão; ${ratio}: ${counts ? 'razão entre contagens médias' : 'razão de chances'}. Os intervalos referem-se à ${ratio}.`, `B: coefficient on the logarithmic scale; SE: standard error; ${ratio}: ${counts ? 'ratio of mean counts' : 'odds ratio'}. The intervals refer to the ${ratio}.`))
  })
  if (r.importance) {
    const v = [...r.importance].sort((a, b) => b.share - a.share)
    say(t(`A importância relativa foi estimada pela dominância geral ${ref('azen2003')}, que reparte o R² pela contribuição média de cada variável em todos os submodelos: ${v.map((x) => `${x.variable}, ${f(x.share)} (${pct(x.share / g.r2!)} do R²)`).join('; ')}.`, `Relative importance was estimated by general dominance ${ref('azen2003')}, which divides the R² by the mean contribution of each variable across all submodels: ${v.map((x) => `${x.variable}, ${f(x.share)} (${pct(x.share / g.r2!)} of the R²)`).join('; ')}.`))
  }
  if (r.bayes !== undefined && Number.isFinite(r.bayes)) say(explain('bayes'), bayesText(k, r.bayes, t('hipótese nula de que nenhum preditor contribui', 'null hypothesis that no predictor contributes')))
  const c = r.checks
  const vif = r.equations[0].terms.filter((x) => x.variable && x.vif !== undefined)
  const high = vif.filter((x) => (x.vif ?? Infinity) >= 5)
  say(
    vif.length ? high.length ? t(`O fator de inflação da variância atingiu ou excedeu 5 em ${list(high.map((x) => `${name(x)} (${x.vif === null ? '∞' : f(x.vif, 2)})`))}, o que indica colinearidade e torna imprecisos os respectivos coeficientes.`, `The variance inflation factor reached or exceeded 5 for ${list(high.map((x) => `${name(x)} (${x.vif === null ? '∞' : f(x.vif, 2)})`))}, which indicates collinearity and makes the respective coefficients imprecise.`) : t(`O maior fator de inflação da variância foi de ${near(Math.max(...vif.map((x) => x.vif ?? 0)), 5, 2)}, inferior a 5, sem indicação de colinearidade crítica.`, `The largest variance inflation factor was ${near(Math.max(...vif.map((x) => x.vif ?? 0)), 5, 2)}, below 5, with no indication of critical collinearity.`) : '',
    c.spread && !uneven ? t(`O teste de Breusch-Pagan não rejeitou a homocedasticidade (${stat.chi(c.spread.stat, c.spread.df, c.spread.p)}).`, `The Breusch-Pagan test did not reject homoscedasticity (${stat.chi(c.spread.stat, c.spread.df, c.spread.p)}).`) : '',
    c.normal ? c.normal.p < 0.05 ? t(`O teste de Shapiro-Wilk rejeitou a normalidade dos resíduos (W = ${f(c.normal.w)}; ${pv(c.normal.p)})${r.n >= 100 ? '; com esta amostra, a inferência sobre os coeficientes é pouco sensível a esse desvio' : '; como a amostra é pequena, a inferência deve ser confirmada por bootstrapping'}.`, `The Shapiro-Wilk test rejected the normality of the residuals (W = ${f(c.normal.w)}; ${pv(c.normal.p)})${r.n >= 100 ? '; with this sample, inference on the coefficients is not very sensitive to this departure' : '; as the sample is small, inference should be confirmed by bootstrapping'}.`) : t(`O teste de Shapiro-Wilk não rejeitou a normalidade dos resíduos (W = ${f(c.normal.w)}; ${pv(c.normal.p)}).`, `The Shapiro-Wilk test did not reject the normality of the residuals (W = ${f(c.normal.w)}; ${pv(c.normal.p)}).`) : '',
    c.cook ? c.cook.max >= 1 ? t(`A maior distância de Cook foi de ${f(c.cook.max, 2)}, na linha ${c.cook.row} dos dados, valor que indica um caso influente ${ref('cook1977')}; recomenda-se verificar a sua influência nos coeficientes.`, `The largest Cook’s distance was ${f(c.cook.max, 2)}, in row ${c.cook.row} of the data, a value that indicates an influential case ${ref('cook1977')}; verifying its influence on the coefficients is recommended.`) : t(`A maior distância de Cook foi de ${near(c.cook.max, 1)}, inferior a 1, sem indicação de casos influentes ${ref('cook1977')}.`, `The largest Cook’s distance was ${near(c.cook.max, 1)}, below 1, with no indication of influential cases ${ref('cook1977')}.`) : '',
    c.durbinWatson !== undefined ? t(`A estatística de Durbin-Watson foi de ${f(c.durbinWatson, 2)}; ela só é informativa quando os casos seguem ordem temporal.`, `The Durbin-Watson statistic was ${f(c.durbinWatson, 2)}; it is informative only when the cases follow a temporal order.`) : '',
    r.family === 'ordinal' ? t('O pressuposto de chances proporcionais não foi testado formalmente.', 'The proportional odds assumption was not formally tested.') : '',
    r.sizes && Math.min(...r.sizes) < (10 * r.equations[0].terms.filter((x) => x.variable).length) ? t(`A categoria menos frequente tem ${n(Math.min(...r.sizes))} casos, menos de dez por coeficiente, o que reduz a precisão das estimativas.`, `The least frequent category has ${n(Math.min(...r.sizes))} cases, fewer than ten per coefficient, which reduces the precision of the estimates.`) : '',
  )
  if (c.hits) {
    const h = c.hits
    const right = (h.counts[0][0] + h.counts[1][1]) / r.n
    const word = h.auc < 0.7 ? t('inferior a 0,70, limite da discriminação aceitável', 'below 0.70, the threshold of acceptable discrimination') : h.auc < 0.8 ? t('discriminação aceitável', 'acceptable discrimination') : h.auc < 0.9 ? t('discriminação excelente', 'excellent discrimination') : t('discriminação excepcional', 'outstanding discrimination')
    say(t(`A área sob a curva ROC foi de ${near(h.auc, 0.7)}, ${word} ${ref('hosmer2013')}. Com ponto de corte de 50%, o modelo classificou corretamente ${pct(right)} dos casos: ${h.counts.map((x, i) => `${pct(x[i] / (x[0] + x[1]))} dos casos “${r.levels![i]}”`).join(' e ')}. A classificação foi avaliada nos mesmos dados usados na estimação e tende a ser otimista.`, `The area under the ROC curve was ${near(h.auc, 0.7)}, ${word} ${ref('hosmer2013')}. With a cutoff of 50%, the model correctly classified ${pct(right)} of the cases: ${h.counts.map((x, i) => `${pct(x[i] / (x[0] + x[1]))} of the “${r.levels![i]}” cases`).join(' and ')}. Classification was assessed on the same data used for estimation and tends to be optimistic.`))
  }
  if (r.cuts) tab(`${s.key}#cuts`, t('Limiares entre as categorias', 'Thresholds between the categories'), t('Limiar', 'Threshold'), [t('Estimativa', 'Estimate'), t('EP', 'SE')], r.cuts.map((x): Line => [`${x.reference} | ${x.level}`, x.b, x.se]), t('EP: erro-padrão.', 'SE: standard error.'))
}

// --------------------------------------------------------- mediação e moderação
export const process: Writer<Process> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, pv, ci, ref, explain, list, inline } = k
  const [x, y, w] = [r.predictor, r.outcome, r.moderator!]
  const med = r.mediators.length > 0
  const moves = !!r.where && r.where !== 'direct'
  const path = (via: string[]) => [x, ...via, y].join(' → ')
  const term = (c: Coefficient) => (!c.of.length ? t('(constante)', '(intercept)') : c.level ? `${c.of[0]}: ${c.level}` : c.of.join(' × '))
  const at = (p: Process['probes'][number]) => (p.name ? `${w}: ${p.name}` : t(`${w} ${{ [-1]: 'um desvio-padrão abaixo da média', 0: 'na média', 1: 'um desvio-padrão acima da média' }[p.at!]} (${f(p.value, 2)})`, `${w} ${{ [-1]: 'one standard deviation below the mean', 0: 'at the mean', 1: 'one standard deviation above the mean' }[p.at!]} (${f(p.value, 2)})`))
  say(explain(...(med ? ['indirect' as const] : []), ...(r.moderator ? ['condition' as const] : [])))
  say(
    t(`O modelo examina o efeito de ${x} em ${y}${med ? `, com ${list(r.mediators)} como ${k.s(r.mediators.length, 'mediador', `mediadores em ${r.order === 'serial' ? 'série' : 'paralelo'}`)}` : ''}${r.moderator ? `${med ? ' e' : ', com'} ${w} como moderador${med ? ` ${{ direct: 'do efeito direto', first: 'da primeira etapa do efeito indireto', second: 'da segunda etapa do efeito indireto' }[r.where!]}` : ''}` : ''}${r.controls.length ? `, controlado por ${list(r.controls)}` : ''}.`,
      `The model examines the effect of ${x} on ${y}${med ? `, with ${list(r.mediators)} as ${k.s(r.mediators.length, 'mediator', `${r.order === 'serial' ? 'serial' : 'parallel'} mediators`)}` : ''}${r.moderator ? `${med ? ' and' : ', with'} ${w} as a moderator${med ? ` of ${{ direct: 'the direct effect', first: 'the first stage of the indirect effect', second: 'the second stage of the indirect effect' }[r.where!]}` : ''}` : ''}${r.controls.length ? `, controlling for ${list(r.controls)}` : ''}.`),
    cases(k, r.n, r.excluded),
    med ? t(`Os intervalos dos efeitos indiretos foram obtidos com ${n(r.samples)} subamostras (percentil; semente ${r.seed})${r.failed ? `, das quais ${n(r.failed)} não tiveram solução` : ''}.`, `The intervals of the indirect effects were obtained with ${n(r.samples)} subsamples (percentile; seed ${r.seed})${r.failed ? `, of which ${n(r.failed)} had no solution` : ''}.`) : '',
    r.moderator ? t('Os coeficientes do preditor e do moderador, quando há termo de produto, são efeitos condicionais ao valor zero da outra variável, e não efeitos principais.', 'When there is a product term, the coefficients of the predictor and of the moderator are effects conditional on the value zero of the other variable, not main effects.') : '',
  )
  say(t(`As equações explicam ${r.equations.map((e) => `${pct(e.r2)} da variância de ${e.target}`).join(' e ')} (${see(...r.equations.map((_, i) => `${s.key}#q${i}`))}).`, `The equations explain ${r.equations.map((e) => `${pct(e.r2)} of the variance of ${e.target}`).join(' and ')} (${see(...r.equations.map((_, i) => `${s.key}#q${i}`))}).`))
  const products = r.equations.flatMap((e) => e.terms.filter((c) => c.of.length === 2).map((c) => ({ ...c, target: e.target })))
  if (products.length) {
    const each = (c: (typeof products)[number]) => t(`${term(c)} em ${c.target} (B = ${f(c.b)}; ${ci(c.low, c.high)}; ${pv(c.p)})`, `${term(c)} on ${c.target} (B = ${f(c.b)}; ${ci(c.low, c.high)}; ${pv(c.p)})`)
    const [real, not] = [products.filter((c) => c.p < 0.05), products.filter((c) => c.p >= 0.05)]
    say(
      real.length ? t(`${k.s(real.length, 'Foi significativo o termo de interação', 'Foram significativos os termos de interação')} ${real.map(each).join('; ')}: o efeito depende do nível de ${w}.`, `The following interaction ${k.s(real.length, 'term was', 'terms were')} significant: ${real.map(each).join('; ')}; the effect depends on the level of ${w}.`) : '',
      not.length ? t(`${k.s(not.length, 'Não foi significativo o termo de interação', 'Não foram significativos os termos de interação')} ${not.map(each).join('; ')}, sem evidência de moderação por ${w}.`, `The following interaction ${k.s(not.length, 'term was', 'terms were')} not significant: ${not.map(each).join('; ')}, with no evidence of moderation by ${w}.`) : '',
    )
  }
  if (r.where === 'direct') {
    say(t(`Os efeitos condicionais de ${x} em ${y} foram: ${r.direct.map((e, i) => `${at(r.probes[i])}, B = ${f(e.b)} (${ci(e.low, e.high)}; ${pv(e.p)})`).join('; ')}.`, `The conditional effects of ${x} on ${y} were: ${r.direct.map((e, i) => `${at(r.probes[i])}, B = ${f(e.b)} (${ci(e.low, e.high)}; ${pv(e.p)})`).join('; ')}.`))
    tab(`${s.key}#cond`, t(`Efeitos condicionais de ${x} em ${y}`, `Conditional effects of ${x} on ${y}`), t('Nível do moderador', 'Level of the moderator'), ['B', t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value')], r.direct.map((e, i): Line => [at(r.probes[i]), { v: e.b, strong: e.p < 0.05 }, e.se, e.low, e.high, { p: e.p }]), t('EP: erro-padrão.', 'SE: standard error.'))
  }
  if (r.region) {
    const edges = [r.region.range[0], ...r.region.limits, r.region.range[1]]
    const yes = r.region.significant.flatMap((ok, i) => (ok ? [t(`de ${f(edges[i], 2)} a ${f(edges[i + 1], 2)}`, `from ${f(edges[i], 2)} to ${f(edges[i + 1], 2)}`)] : []))
    say(t(`Pela técnica de Johnson-Neyman ${ref('spiller2013')}, no intervalo observado de ${w} (${f(edges[0], 2)} a ${f(edges.at(-1), 2)}), o efeito ${yes.length ? `é significativo ${list(yes)}, onde se situam ${pct(r.region.share)} dos casos` : 'não é significativo em nenhum valor'}.`, `By the Johnson-Neyman technique ${ref('spiller2013')}, in the observed range of ${w} (${f(edges[0], 2)} to ${f(edges.at(-1), 2)}), the effect ${yes.length ? `is significant ${list(yes)}, where ${pct(r.region.share)} of the cases are located` : 'is not significant at any value'}.`))
  }
  if (r.routes.length) {
    const direct = r.where !== 'direct' ? r.direct[0] : undefined
    if (!moves) {
      const est = (e: { value: number; low: number; high: number }) => `ab = ${f(e.value)}; ${ci(e.low, e.high)}`
      const [real, not] = [r.routes.filter((q) => holds(q.effects[0])), r.routes.filter((q) => !holds(q.effects[0]))]
      say(
        r.total ? t(`O efeito total de ${x} em ${y} foi de ${f(r.total.b)} (${ci(r.total.low, r.total.high)}; ${pv(r.total.p)}).`, `The total effect of ${x} on ${y} was ${f(r.total.b)} (${ci(r.total.low, r.total.high)}; ${pv(r.total.p)}).`) : '',
        direct ? t(`O efeito direto, controlados os mediadores, foi de ${f(direct.b)} (${ci(direct.low, direct.high)}; ${pv(direct.p)}).`, `The direct effect, controlling for the mediators, was ${f(direct.b)} (${ci(direct.low, direct.high)}; ${pv(direct.p)}).`) : '',
        real.length ? t(`${k.s(real.length, 'Foi significativo o efeito indireto', 'Foram significativos os efeitos indiretos')} ${real.map((q) => `${path(q.via)} (${est(q.effects[0])}${q.standardized === undefined ? '' : `; padronizado = ${f(q.standardized)}`})`).join('; ')}.`, `The following indirect ${k.s(real.length, 'effect was', 'effects were')} significant: ${real.map((q) => `${path(q.via)} (${est(q.effects[0])}${q.standardized === undefined ? '' : `; standardized = ${f(q.standardized)}`})`).join('; ')}.`) : '',
        not.length ? t(`${k.s(not.length, 'Não foi significativo o efeito indireto', 'Não foram significativos os efeitos indiretos')} ${not.map((q) => `${path(q.via)} (${est(q.effects[0])})`).join('; ')}.`, `The following indirect ${k.s(not.length, 'effect was', 'effects were')} not significant: ${not.map((q) => `${path(q.via)} (${est(q.effects[0])})`).join('; ')}.`) : '',
        r.indirect ? t(`O efeito indireto total foi de ${f(r.indirect[0].value)} (${ci(r.indirect[0].low, r.indirect[0].high)}).`, `The total indirect effect was ${f(r.indirect[0].value)} (${ci(r.indirect[0].low, r.indirect[0].high)}).`) : '',
        k.where(t('As estimativas constam', 'The estimates are'), `${s.key}#route`),
      )
      if (direct) {
        const d = direct.p < 0.05
        const kind = (v: number) => (!d ? t('indireta apenas (completa)', 'indirect-only (full)') : Math.sign(v) === Math.sign(direct.b) ? t('complementar (parcial)', 'complementary (partial)') : t('competitiva (parcial)', 'competitive (partial)'))
        say(real.length ? t(`Segundo a tipologia de ${inline('zhao2010')}, a mediação é ${real.length === 1 ? kind(real[0].effects[0].value) : real.map((q) => `${kind(q.effects[0].value)} por ${list(q.via)}`).join('; ')}. A significância do efeito total não é condição para a mediação.`, `According to the typology of ${inline('zhao2010')}, the mediation is ${real.length === 1 ? kind(real[0].effects[0].value) : real.map((q) => `${kind(q.effects[0].value)} through ${list(q.via)}`).join('; ')}. The significance of the total effect is not a condition for mediation.`)
          : t(`Não há evidência de mediação${d ? ', e o efeito é apenas direto' : ', e o efeito direto também não foi significativo'} ${ref('zhao2010')}.`, `There is no evidence of mediation${d ? ', and the effect is direct only' : ', and the direct effect was not significant either'} ${ref('zhao2010')}.`))
      }
      const scale = r.routes[0].standardized! / r.routes[0].effects[0].value
      const beta = (b: number): Value => (Number.isFinite(scale) ? b * scale : null)
      tab(`${s.key}#route`, t(`Efeitos de ${x} em ${y}`, `Effects of ${x} on ${y}`), t('Efeito', 'Effect'), ['B', t('Padronizado', 'Standardized'), ...limits(k), t('Valor-p', 'p-value')], [
        ...(r.total ? [[t('Total', 'Total'), { v: r.total.b, strong: r.total.p < 0.05 }, beta(r.total.b), r.total.low, r.total.high, { p: r.total.p }] as Line] : []),
        ...(direct ? [[t('Direto', 'Direct'), { v: direct.b, strong: direct.p < 0.05 }, beta(direct.b), direct.low, direct.high, { p: direct.p }] as Line] : []),
        ...r.routes.map((q): Line => [t(`Indireto: ${path(q.via)}`, `Indirect: ${path(q.via)}`), { v: q.effects[0].value, strong: holds(q.effects[0]) }, beta(q.effects[0].value), q.effects[0].low, q.effects[0].high, null]),
        ...(r.indirect ? [[t('Indireto total', 'Total indirect'), { v: r.indirect[0].value, strong: holds(r.indirect[0]) }, beta(r.indirect[0].value), r.indirect[0].low, r.indirect[0].high, null] as Line] : []),
      ], t('Os efeitos indiretos são avaliados pelo intervalo de confiança por bootstrapping, sem valor-p. Em negrito, os efeitos significativos.', 'Indirect effects are assessed by the bootstrap confidence interval, with no p-value. In bold, the significant effects.'))
    } else {
      if (direct) say(t(`O efeito direto de ${x} em ${y}, controlados os mediadores, foi de ${f(direct.b)} (${ci(direct.low, direct.high)}; ${pv(direct.p)}).`, `The direct effect of ${x} on ${y}, controlling for the mediators, was ${f(direct.b)} (${ci(direct.low, direct.high)}; ${pv(direct.p)}).`))
      for (const q of r.routes) say(
        t(`No trajeto ${path(q.via)}, os efeitos indiretos condicionais foram: ${q.effects.map((e, i) => `${at(r.probes[i])}, ${f(e.value)} (${ci(e.low, e.high)})`).join('; ')}.`, `In the path ${path(q.via)}, the conditional indirect effects were: ${q.effects.map((e, i) => `${at(r.probes[i])}, ${f(e.value)} (${ci(e.low, e.high)})`).join('; ')}.`),
        q.index ? t(`O índice de mediação moderada foi de ${f(q.index.value)} (${ci(q.index.low, q.index.high)}); ${holds(q.index) ? 'como o intervalo não contém zero, há evidência de mediação moderada' : 'como o intervalo contém zero, não há evidência de mediação moderada'} ${ref('hayes2015')}.`, `The index of moderated mediation was ${f(q.index.value)} (${ci(q.index.low, q.index.high)}); ${holds(q.index) ? 'as the interval does not contain zero, there is evidence of moderated mediation' : 'as the interval contains zero, there is no evidence of moderated mediation'} ${ref('hayes2015')}.`) : '',
      )
      if (r.indirect) say(t(`A soma dos efeitos indiretos foi: ${r.indirect.map((e, i) => `${at(r.probes[i])}, ${f(e.value)} (${ci(e.low, e.high)})`).join('; ')}.`, `The sum of the indirect effects was: ${r.indirect.map((e, i) => `${at(r.probes[i])}, ${f(e.value)} (${ci(e.low, e.high)})`).join('; ')}.`))
      tab(`${s.key}#route`, t('Efeitos indiretos condicionais', 'Conditional indirect effects'), t('Trajeto', 'Path'), [t('Nível do moderador', 'Level of the moderator'), t('Efeito', 'Effect'), ...limits(k)], r.routes.flatMap((q) => q.effects.map((e, i): Line => [path(q.via), at(r.probes[i]), { v: e.value, strong: holds(e) }, e.low, e.high])), t('Em negrito, os efeitos cujo intervalo não contém zero.', 'In bold, the effects whose interval does not contain zero.'))
    }
  }
  r.equations.forEach((e, i) => tab(`${s.key}#q${i}`, t(`Regressão de ${e.target}`, `Regression of ${e.target}`), t('Preditor', 'Predictor'), ['B', t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value')], e.terms.map((c): Line => [term(c), { v: c.b, strong: !!c.of.length && c.p < 0.05 }, c.se, c.low, c.high, { p: c.p }]), t(`R² = ${f(e.r2)}. B: coeficiente não padronizado; EP: erro-padrão.`, `R² = ${f(e.r2)}. B: unstandardized coefficient; SE: standard error.`)))
  k.figs(s.section, s.key)
}

// ------------------------------------------------------- pareamento e mudança
const effectRow = (name: string, e: Effect, mark = true): Line => [name, { v: e.b, strong: mark && e.p < 0.05 }, e.se, e.low, e.high, { p: e.p }]
const effectColumns = (k: Kit) => [k.t('Diferença', 'Difference'), k.t('EP', 'SE'), ...limits(k), k.t('Valor-p', 'p-value')]
const label = (b: { name: string; level?: string }) => (b.level ? `${b.name}: ${b.level}` : b.name)
export const causal: Writer<Causal> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, pv, ci, ref, explain, list, stat } = k
  const [far, off] = [r.balance.filter((b) => Math.abs(b.gapBefore) >= 0.1), r.balance.filter((b) => Math.abs(b.gapAfter) >= 0.1)]
  const m = r.matched
  const share = r.pairs / r.n[0]
  say(explain('propensity'))
  say(
    t(`A condição estudada é “${r.treated}” (n = ${n(r.n[0])}), comparada com “${r.control}” (n = ${n(r.n[1])}) na variável ${r.treatment}; o resultado é ${r.outcome}.`, `The condition studied is “${r.treated}” (n = ${n(r.n[0])}), compared with “${r.control}” (n = ${n(r.n[1])}) in the variable ${r.treatment}; the outcome is ${r.outcome}.`),
    r.excluded ? t(`${k.s(r.excluded, 'Foi excluído', 'Foram excluídos')} ${k.count(r.excluded, 'caso', 'casos')} por valores ausentes.`, `Because of missing values, ${k.count(r.excluded, 'case was', 'cases were')} excluded.`) : '',
    t(`O escore de propensão foi estimado por regressão logística com ${list(r.covariates)}. O pareamento foi de um para um, sem reposição, com calibre de 0,2 desvio-padrão do logito do escore ${ref('austin2011')}.`, `The propensity score was estimated by logistic regression with ${list(r.covariates)}. Matching was one-to-one, without replacement, with a caliper of 0.2 standard deviations of the logit of the score ${ref('austin2011')}.`),
    t(`Formaram-se ${n(r.pairs)} pares, que incluem ${pct(share)} dos casos “${r.treated}”${share < 1 ? '; o efeito estimado refere-se a esses casos, e não a todo o grupo' : ''}.`, `Matching formed ${n(r.pairs)} pairs, which include ${pct(share)} of the “${r.treated}” cases${share < 1 ? '; the estimated effect refers to these cases, not to the whole group' : ''}.`),
  )
  say(
    t(`Tomou-se a diferença média padronizada inferior a 0,10 em valor absoluto como indicação de equilíbrio ${ref('austin2009')} (${see(`${s.key}#bal`)}).`, `A standardized mean difference below 0.10 in absolute value was taken as an indication of balance ${ref('austin2009')} (${see(`${s.key}#bal`)}).`),
    far.length ? t(`Antes do pareamento, havia desequilíbrio em ${list(far.map((b) => `${label(b)} (${f(b.gapBefore, 2)})`))}.`, `Before matching, there was imbalance in ${list(far.map((b) => `${label(b)} (${f(b.gapBefore, 2)})`))}.`) : t('Antes do pareamento, as covariáveis já estavam equilibradas.', 'Before matching, the covariates were already balanced.'),
    off.length ? t(`Após o pareamento, permaneceu desequilíbrio em ${list(off.map((b) => `${label(b)} (${f(b.gapAfter, 2)})`))}, ajustado no modelo de regressão estimado nos pares.`, `After matching, imbalance remained in ${list(off.map((b) => `${label(b)} (${f(b.gapAfter, 2)})`))}, adjusted for in the regression model estimated on the pairs.`) : t('Após o pareamento, todas as covariáveis ficaram equilibradas.', 'After matching, all covariates were balanced.'),
  )
  say(
    t(`Nos pares, a diferença de ${r.outcome} entre “${r.treated}” e “${r.control}” foi de ${f(m.b)} (${ci(m.low, m.high)}; ${stat.t(m.b / m.se, m.df, m.p)}), estatisticamente ${m.p < 0.05 ? 'significativa' : 'não significativa'} (${see(`${s.key}#eff`)}).`, `In the pairs, the difference in ${r.outcome} between “${r.treated}” and “${r.control}” was ${f(m.b)} (${ci(m.low, m.high)}; ${stat.t(m.b / m.se, m.df, m.p)}), statistically ${m.p < 0.05 ? 'significant' : 'non-significant'} (${see(`${s.key}#eff`)}).`),
    t(`A diferença bruta, com todos os casos, foi de ${f(r.raw.b)} (${ci(r.raw.low, r.raw.high)}; ${pv(r.raw.p)}), e a ajustada pelas covariáveis, de ${f(r.adjusted.b)} (${ci(r.adjusted.low, r.adjusted.high)}; ${pv(r.adjusted.p)}).`, `The crude difference, with all cases, was ${f(r.raw.b)} (${ci(r.raw.low, r.raw.high)}; ${pv(r.raw.p)}), and the covariate-adjusted difference was ${f(r.adjusted.b)} (${ci(r.adjusted.low, r.adjusted.high)}; ${pv(r.adjusted.p)}).`),
    (r.raw.p < 0.05) !== (m.p < 0.05) || Math.sign(r.raw.b) !== Math.sign(m.b) ? t('A conclusão difere entre a comparação bruta e a pareada, o que indica que parte da diferença bruta se associa às covariáveis, ou à menor precisão da amostra pareada.', 'The conclusion differs between the crude and the matched comparisons, which indicates that part of the crude difference is associated with the covariates, or with the lower precision of the matched sample.') : '',
  )
  const h = r.hidden
  const flips = h.benchmarks.filter((b) => Number.isFinite(b.left) && Math.sign(b.left) !== Math.sign(r.adjusted.b))
  say(
    t(`A sensibilidade a covariáveis não observadas foi avaliada pelo valor de robustez ${ref('cinelli2020')}, na estimativa ajustada com todos os casos: uma variável omitida teria de explicar ${pct(h.value)} da variância residual tanto da condição quanto do resultado para anular o efeito${h.significant ? `, e ${pct(h.significant)} para que ele deixasse de ser significativo` : ''}.`, `Sensitivity to unobserved covariates was assessed by the robustness value ${ref('cinelli2020')}, on the estimate adjusted with all cases: an omitted variable would have to explain ${pct(h.value)} of the residual variance of both the condition and the outcome to nullify the effect${h.significant ? `, and ${pct(h.significant)} for it to cease to be significant` : ''}.`),
    h.benchmarks.length ? flips.length ? t(`Uma variável omitida com associação equivalente à de ${list(flips.map(label))} seria suficiente para inverter o sinal do efeito.`, `An omitted variable with an association equivalent to that of ${list(flips.map(label))} would be sufficient to reverse the sign of the effect.`) : t('Nenhuma variável omitida com associação equivalente à das covariáveis medidas inverteria o sinal do efeito.', 'No omitted variable with an association equivalent to that of the measured covariates would reverse the sign of the effect.') : '',
  )
  tab(`${s.key}#eff`, t(`Diferença de ${r.outcome} entre as condições`, `Difference in ${r.outcome} between the conditions`), t('Estimativa', 'Estimate'), effectColumns(k), [effectRow(t('Pareada por escore de propensão', 'Propensity score matched'), m), effectRow(t('Ajustada pelas covariáveis (todos os casos)', 'Covariate-adjusted (all cases)'), r.adjusted), effectRow(t('Bruta (todos os casos)', 'Crude (all cases)'), r.raw)], t(`Diferença: “${r.treated}” menos “${r.control}”. EP: erro-padrão robusto.`, `Difference: “${r.treated}” minus “${r.control}”. SE: robust standard error.`))
  tab(`${s.key}#bal`, t('Equilíbrio das covariáveis antes e depois do pareamento', 'Covariate balance before and after matching'), t('Covariável', 'Covariate'), [t('DMP antes', 'SMD before'), t('DMP depois', 'SMD after'), t(`Média em “${r.treated}”`, `Mean in “${r.treated}”`), t(`Média em “${r.control}”, antes`, `Mean in “${r.control}”, before`), t(`Média em “${r.control}”, depois`, `Mean in “${r.control}”, after`)], r.balance.map((b: Balance): Line => [label(b), { v: b.gapBefore, digits: 2 }, { v: b.gapAfter, digits: 2 }, b.treated, b.before, b.after]), t('DMP: diferença média padronizada. Em covariáveis categóricas, a média é a proporção de casos na categoria.', 'SMD: standardized mean difference. For categorical covariates, the mean is the proportion of cases in the category.'))
  if (h.benchmarks.length) tab(`${s.key}#hid`, t('Sensibilidade a uma variável omitida tão forte quanto uma covariável medida', 'Sensitivity to an omitted variable as strong as a measured covariate'), t('Covariável de referência', 'Benchmark covariate'), [t('R² parcial com a condição (%)', 'Partial R² with the condition (%)'), t('R² parcial com o resultado (%)', 'Partial R² with the outcome (%)'), t('Efeito ajustado', 'Adjusted effect')], h.benchmarks.map((b): Line => [label(b), { v: 100 * b.treatment, digits: 1 }, { v: 100 * b.outcome, digits: 1 }, Number.isFinite(b.left) ? b.left : null]))
}
export const did: Writer<Did> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, ci, ref, explain, list, pv } = k
  const e = r.effect
  const last = r.before.at(-1)!
  const sig = e.p < 0.05
  say(explain('difference'))
  say(
    t(`Compararam-se “${r.treated}” (n = ${n(r.n[0])}) e “${r.control}” (n = ${n(r.n[1])}) na variável ${r.treatment}, com ${k.count(r.before.length, 'medida anterior', 'medidas anteriores')} (${list(r.before)}) e ${k.count(r.after.length, 'medida posterior', 'medidas posteriores')} (${list(r.after)}).`, `“${r.treated}” (n = ${n(r.n[0])}) and “${r.control}” (n = ${n(r.n[1])}) were compared in the variable ${r.treatment}, with ${k.count(r.before.length, 'pre-intervention measure', 'pre-intervention measures')} (${list(r.before)}) and ${k.count(r.after.length, 'post-intervention measure', 'post-intervention measures')} (${list(r.after)}).`),
    r.excluded ? t(`${k.s(r.excluded, 'Foi excluído', 'Foram excluídos')} ${k.count(r.excluded, 'caso', 'casos')} por valores ausentes.`, `Because of missing values, ${k.count(r.excluded, 'case was', 'cases were')} excluded.`) : '',
    r.covariates.length ? t(`A estimativa foi ajustada por ${list(r.covariates)}.`, `The estimate was adjusted for ${list(r.covariates)}.`) : '',
    t('Usaram-se erros-padrão robustos à heterocedasticidade (HC3).', 'Heteroscedasticity-robust standard errors (HC3) were used.'),
  )
  say(
    t(`A mudança média foi de ${f(r.change.treated)} em “${r.treated}” e de ${f(r.change.control)} em “${r.control}” (${see(`${s.key}#means`)}).`, `The mean change was ${f(r.change.treated)} in “${r.treated}” and ${f(r.change.control)} in “${r.control}” (${see(`${s.key}#means`)}).`),
    t(`O estimador de diferenças em diferenças foi de ${f(e.b)} (${ci(e.low, e.high)}; ${stat.t(e.b / e.se, e.df, e.p)}), ${sig ? 'estatisticamente significativo' : 'sem evidência de que os grupos tenham mudado de forma diferente'}, e equivale a ${f(r.size, 2)} desvio-padrão do grupo de comparação antes da intervenção.`, `The difference-in-differences estimator was ${f(e.b)} (${ci(e.low, e.high)}; ${stat.t(e.b / e.se, e.df, e.p)}), ${sig ? 'statistically significant' : 'with no evidence that the groups changed differently'}, equivalent to ${f(r.size, 2)} standard deviations of the comparison group before the intervention.`),
  )
  say(r.parallel
    ? r.parallel.p < 0.05 ? t(`O teste conjunto dos momentos anteriores rejeitou a hipótese de tendências paralelas (${stat.F(r.parallel.stat, r.parallel.df1, r.parallel.df2, r.parallel.p)}): os grupos já evoluíam de forma distinta antes da intervenção, e o estimador não sustenta interpretação causal.`, `The joint test of the pre-intervention periods rejected the hypothesis of parallel trends (${stat.F(r.parallel.stat, r.parallel.df1, r.parallel.df2, r.parallel.p)}): the groups were already evolving differently before the intervention, and the estimator does not support a causal interpretation.`)
      : t(`O teste conjunto dos momentos anteriores não rejeitou a hipótese de tendências paralelas (${stat.F(r.parallel.stat, r.parallel.df1, r.parallel.df2, r.parallel.p)}), resultado compatível com o pressuposto, embora não o comprove.`, `The joint test of the pre-intervention periods did not reject the hypothesis of parallel trends (${stat.F(r.parallel.stat, r.parallel.df1, r.parallel.df2, r.parallel.p)}), a result compatible with the assumption, although it does not prove it.`)
    : t(`Com um único momento anterior à intervenção, o pressuposto de tendências paralelas não pode ser examinado ${ref('angrist2009')}.`, `With a single pre-intervention period, the assumption of parallel trends cannot be examined ${ref('angrist2009')}.`))
  if (r.path.length > 2) {
    const other = r.path.filter((p) => p.name !== last)
    say(t(`Em relação a ${last}, a diferença entre os grupos foi: ${other.map((p) => `${p.name}, ${f(p.b)} (${ci(p.low, p.high)}; ${pv(p.p)})`).join('; ')}.`, `Relative to ${last}, the difference between the groups was: ${other.map((p) => `${p.name}, ${f(p.b)} (${ci(p.low, p.high)}; ${pv(p.p)})`).join('; ')}.`))
  }
  tab(`${s.key}#means`, t('Médias por grupo e momento', 'Means by group and period'), t('Grupo', 'Group'), ['n', ...r.means.map((m) => m.name), t('Mudança', 'Change')], [[r.treated, { v: r.n[0], digits: 0 }, ...r.means.map((m) => m.treated), r.change.treated], [r.control, { v: r.n[1], digits: 0 }, ...r.means.map((m) => m.control), r.change.control]], t('Mudança: média dos momentos posteriores menos média dos momentos anteriores.', 'Change: mean of the post-intervention periods minus mean of the pre-intervention periods.'))
  k.figs(s.section, s.key, () => t(`Médias de “${r.treated}” e “${r.control}” e trajetória esperada sob tendências paralelas`, `Means of “${r.treated}” and “${r.control}” and expected trajectory under parallel trends`))
}

// ------------------------------------------------------ discriminante e canônica
export const discriminant: Writer<Discriminant> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, stat, explain, list } = k
  const F = (j: number) => t(`Função ${j + 1}`, `Function ${j + 1}`)
  const real = r.functions.filter((x) => x.p < 0.05).length
  say(explain('linear'))
  say(t(`Os grupos são os de ${r.group}: ${r.levels.map((x, i) => `${x} (n = ${n(r.sizes[i])})`).join('; ')}. ${k.s(r.variables.length, 'A variável discriminante é', 'As variáveis discriminantes são')} ${list(r.variables)}.`, `The groups are those of ${r.group}: ${r.levels.map((x, i) => `${x} (n = ${n(r.sizes[i])})`).join('; ')}. The discriminating ${k.s(r.variables.length, 'variable is', 'variables are')} ${list(r.variables)}.`), cases(k, r.n, r.excluded))
  const tests = r.functions.map((x, j) => t(`${r.functions.length === 1 ? 'para a função' : j ? `da ${j + 1}ª função em diante` : 'para o conjunto das funções'}, Λ = ${f(x.wilks)}; ${stat.chi(x.stat, x.df, x.p)}`, `${r.functions.length === 1 ? 'for the function' : j ? `from function ${j + 1} onwards` : 'for the set of functions'}, Λ = ${f(x.wilks)}; ${stat.chi(x.stat, x.df, x.p)}`))
  say(t(`O lambda de Wilks (Λ), que testa a igualdade das médias dos grupos nas funções, resultou em: ${tests.join('; ')}. ${real ? `${k.s(real, 'Foi significativa', 'Foram significativas')} ${k.count(real, 'função', 'funções')}` : 'Nenhuma função foi significativa, e os coeficientes não devem ser interpretados'} (${see(`${s.key}#coef`)}).`, `Wilks’ lambda (Λ), which tests the equality of the group means on the functions, resulted in: ${tests.join('; ')}. ${real ? `Statistical significance was found for ${k.count(real, 'function', 'functions')}` : 'No function was significant, and the coefficients should not be interpreted'} (${see(`${s.key}#coef`)}).`))
  r.functions.slice(0, real).forEach((x, j) => {
    const order = r.variables.map((v, i) => ({ v, c: x.structure[i] })).sort((a, b) => Math.abs(b.c) - Math.abs(a.c))
    say(t(`${r.functions.length === 1 ? 'A função' : `A ${j + 1}ª função`} responde por ${pct(x.share)} da variabilidade entre os grupos (correlação canônica = ${f(x.correlation)}). As correlações das variáveis com ela são: ${order.map((o) => `${o.v}, ${f(o.c, 2)}`).join('; ')}. Os centroides dos grupos são: ${r.levels.map((l, i) => `${l}, ${f(x.centroids[i], 2)}`).join('; ')}.`, `${r.functions.length === 1 ? 'The function' : `Function ${j + 1}`} accounts for ${pct(x.share)} of the between-group variability (canonical correlation = ${f(x.correlation)}). The correlations of the variables with it are: ${order.map((o) => `${o.v}, ${f(o.c, 2)}`).join('; ')}. The group centroids are: ${r.levels.map((l, i) => `${l}, ${f(x.centroids[i], 2)}`).join('; ')}.`))
  })
  say(t(`Na validação cruzada com exclusão de um caso por vez, ${pct(r.correct)} dos casos foram classificados corretamente, ante ${pct(r.chance)} obtidos pela atribuição de todos ao maior grupo${r.correct <= r.chance ? '; a classificação não supera essa referência' : ''}. Por grupo, a proporção de acertos foi: ${r.levels.map((l, i) => `${l}, ${pct(r.hits[i][i] / r.hits[i].reduce((a, b) => a + b, 0))}`).join('; ')}.`, `In leave-one-out cross-validation, ${pct(r.correct)} of the cases were correctly classified, against ${pct(r.chance)} obtained by assigning all cases to the largest group${r.correct <= r.chance ? '; the classification does not exceed this reference' : ''}. By group, the proportion of correct classifications was: ${r.levels.map((l, i) => `${l}, ${pct(r.hits[i][i] / r.hits[i].reduce((a, b) => a + b, 0))}`).join('; ')}.`))
  tab(`${s.key}#coef`, t('Funções discriminantes', 'Discriminant functions'), t('Variável', 'Variable'), r.functions.flatMap((_, j) => [t(`${F(j)}: coeficiente padronizado`, `${F(j)}: standardized coefficient`), t(`${F(j)}: correlação`, `${F(j)}: correlation`)]), r.variables.map((v, i): Line => [v, ...r.functions.flatMap((x) => [x.coefficients[i], x.structure[i]])]), t('Correlação: entre a variável e a função (matriz de estrutura).', 'Correlation: between the variable and the function (structure matrix).'))
  tab(`${s.key}#hits`, t('Classificação na validação cruzada', 'Classification in cross-validation'), t('Grupo observado', 'Observed group'), r.levels.map((l) => t(`Classificado em ${l}`, `Classified as ${l}`)), r.levels.map((l, i): Line => [l, ...r.hits[i].map((v, j) => ({ v, digits: 0, strong: i === j }))]))
  k.figs(s.section, s.key)
}
export const canonical: Writer<Canonical> = (k, r, s) => {
  const { t, f, say, see, tab, pct, stat, explain, list } = k
  const real = r.pairs.filter((x) => x.p < 0.05).length
  say(explain('canonical'))
  say(t(`O primeiro conjunto é formado por ${list(r.first)}, e o segundo, por ${list(r.second)}.`, `The first set comprises ${list(r.first)}, and the second comprises ${list(r.second)}.`), cases(k, r.n, r.excluded))
  say(t(`As correlações canônicas foram: ${r.pairs.map((x, i) => `par ${i + 1}, ${f(x.r)}`).join('; ')}. O lambda de Wilks (Λ), testado sequencialmente, resultou em: ${r.pairs.map((x, i) => `${i ? `do par ${i + 1} em diante` : 'todos os pares'}, Λ = ${f(x.wilks)}; ${stat.F(x.f, x.df1, x.df2, x.p)}`).join('; ')}. ${real ? `${k.s(real, 'Foi significativo', 'Foram significativos')} ${k.count(real, 'par', 'pares')}` : 'Nenhum par foi significativo, sem evidência de associação linear entre os conjuntos'} (${see(`${s.key}#1`, `${s.key}#2`)}).`, `The canonical correlations were: ${r.pairs.map((x, i) => `pair ${i + 1}, ${f(x.r)}`).join('; ')}. Wilks’ lambda (Λ), tested sequentially, resulted in: ${r.pairs.map((x, i) => `${i ? `from pair ${i + 1} onwards` : 'all pairs'}, Λ = ${f(x.wilks)}; ${stat.F(x.f, x.df1, x.df2, x.p)}`).join('; ')}. ${real ? `Statistical significance was found for ${k.count(real, 'pair', 'pairs')}` : 'No pair was significant, with no evidence of a linear association between the sets'} (${see(`${s.key}#1`, `${s.key}#2`)}).`))
  r.pairs.slice(0, real).forEach((x, i) => say(t(`No par ${i + 1}, as correlações das variáveis com a respectiva combinação são, no primeiro conjunto: ${r.first.map((v, j) => `${v}, ${f(x.first[j], 2)}`).join('; ')}; e, no segundo: ${r.second.map((v, j) => `${v}, ${f(x.second[j], 2)}`).join('; ')}.`, `In pair ${i + 1}, the correlations of the variables with the respective combination are, in the first set: ${r.first.map((v, j) => `${v}, ${f(x.first[j], 2)}`).join('; ')}; and, in the second: ${r.second.map((v, j) => `${v}, ${f(x.second[j], 2)}`).join('; ')}.`)))
  say(t(`Pelo índice de redundância, o segundo conjunto explica ${pct(r.redundancy.first)} da variância do primeiro, e o primeiro, ${pct(r.redundancy.second)} da variância do segundo.`, `By the redundancy index, the second set explains ${pct(r.redundancy.first)} of the variance of the first, and the first explains ${pct(r.redundancy.second)} of the variance of the second.`))
  const heads = r.pairs.map((_, i) => t(`Par ${i + 1}`, `Pair ${i + 1}`))
  tab(`${s.key}#1`, t('Correlações do primeiro conjunto com as combinações canônicas', 'Correlations of the first set with the canonical variates'), t('Variável', 'Variable'), heads, r.first.map((v, j): Line => [v, ...r.pairs.map((x) => x.first[j])]))
  tab(`${s.key}#2`, t('Correlações do segundo conjunto com as combinações canônicas', 'Correlations of the second set with the canonical variates'), t('Variável', 'Variable'), heads, r.second.map((v, j): Line => [v, ...r.pairs.map((x) => x.second[j])]))
}

// -------------------------------------------------------- curva ROC e sobrevivência
export const roc: Writer<Roc> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, pv, ci, ref, explain } = k
  const word = (v: number) => (v < 0.7 ? t('inferior ao limite de discriminação aceitável', 'below the threshold of acceptable discrimination') : v < 0.8 ? t('aceitável', 'acceptable') : v < 0.9 ? t('excelente', 'excellent') : t('excepcional', 'outstanding'))
  say(explain('roc', 'youden'))
  say(
    t(`A condição de interesse é ${r.outcome} = “${r.positive}” (n = ${n(r.sizes[0])}), em contraste com “${r.negative}” (n = ${n(r.sizes[1])}).`, `The condition of interest is ${r.outcome} = “${r.positive}” (n = ${n(r.sizes[0])}), in contrast to “${r.negative}” (n = ${n(r.sizes[1])}).`),
    r.excluded ? t(`${k.s(r.excluded, 'Foi excluído', 'Foram excluídos')} ${k.count(r.excluded, 'caso', 'casos')} por valores ausentes.`, `Because of missing values, ${k.count(r.excluded, 'case was', 'cases were')} excluded.`) : '',
    t(`Os intervalos de confiança seguem ${k.inline('delong1988')}. Áreas a partir de 0,70 são consideradas aceitáveis, a partir de 0,80, excelentes, e a partir de 0,90, excepcionais ${ref('hosmer2013')}.`, `The confidence intervals follow ${k.inline('delong1988')}. Areas from 0.70 are considered acceptable, from 0.80 excellent, and from 0.90 outstanding ${ref('hosmer2013')}.`),
  )
  for (const c of r.curves) say(
    t(`Para ${c.name}, a AUC foi de ${k.near(c.auc, 0.7)} (${ci(c.low, c.high)}; ${pv(c.p)}), ${c.p < 0.05 ? `discriminação ${word(c.auc)}` : 'sem evidência de discriminação superior ao acaso'}${c.inverted ? '; valores menores da variável indicam a condição' : ''}.`, `For ${c.name}, the AUC was ${k.near(c.auc, 0.7)} (${ci(c.low, c.high)}; ${pv(c.p)}), ${c.p < 0.05 ? (c.auc < 0.7 ? `a discrimination ${word(c.auc)}` : `${word(c.auc)} discrimination`) : 'with no evidence of discrimination better than chance'}${c.inverted ? '; lower values of the variable indicate the condition' : ''}.`),
    t(`O ponto de corte ${c.inverted ? '≤' : '≥'} ${f(c.cut.value, 2)} apresenta sensibilidade de ${pct(c.cut.sensitivity)}, especificidade de ${pct(c.cut.specificity)}, valor preditivo positivo de ${pct(c.cut.ppv)} e negativo de ${pct(c.cut.npv)}.`, `The cutoff ${c.inverted ? '≤' : '≥'} ${f(c.cut.value, 2)} has a sensitivity of ${pct(c.cut.sensitivity)}, a specificity of ${pct(c.cut.specificity)}, a positive predictive value of ${pct(c.cut.ppv)} and a negative predictive value of ${pct(c.cut.npv)}.`),
  )
  if (r.difference) say(t(`A diferença entre as áreas foi de ${f(r.difference.value)} e ${r.difference.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativa (${pv(r.difference.p)}).`, `The difference between the areas was ${f(r.difference.value)} and ${r.difference.p < 0.05 ? 'was' : 'was not'} statistically significant (${pv(r.difference.p)}).`))
  say(t('Os valores preditivos dependem da prevalência observada na amostra.', 'The predictive values depend on the prevalence observed in the sample.'), `${t('Os resultados completos constam ', 'The complete results are in ')}${see(...(t('p', 'e') === 'p' ? ['@'] : []), `${s.key}#1`)}.`)
  tab(`${s.key}#1`, t('Área sob a curva ROC e desempenho no ponto de corte', 'Area under the ROC curve and performance at the cutoff'), t('Variável', 'Variable'), ['AUC', ...limits(k), t('Valor-p', 'p-value'), t('Corte', 'Cutoff'), t('Sensibilidade (%)', 'Sensitivity (%)'), t('Especificidade (%)', 'Specificity (%)')], r.curves.map((c): Line => [c.name, c.auc, c.low, c.high, { p: c.p }, `${c.inverted ? '≤' : '≥'} ${f(c.cut.value, 2)}`, { v: 100 * c.cut.sensitivity, digits: 1 }, { v: 100 * c.cut.specificity, digits: 1 }]), t('Valor-p da hipótese nula de AUC igual a 0,50.', 'p-value for the null hypothesis of AUC equal to 0.50.'))
  k.figs(s.section, s.key, () => t('Curvas ROC', 'ROC curves'))
}
export const survival: Writer<Survival> = (k, r, s) => {
  const { t, n, f, say, see, list, tab, stat, pct, pv, ci, explain } = k
  const name = (h: Hazard) => (h.level ? t(`${h.name}: ${h.level} (referência: ${h.reference})`, `${h.name}: ${h.level} (reference: ${h.reference})`) : h.name)
  const median = (c: Survival['curves'][number]) => (c.median === null ? t('mediana não atingida', 'median not reached') : t(`mediana de ${f(c.median, 2)}${c.low === null ? '' : ` (${c.high === null ? `limite inferior do IC 95%: ${f(c.low, 2)}` : ci(c.low, c.high, 2)})`}`, `median of ${f(c.median, 2)}${c.low === null ? '' : ` (${c.high === null ? `lower limit of the 95% CI: ${f(c.low, 2)}` : ci(c.low, c.high, 2)})`}`))
  const rival = r.competing
  const others = rival?.others.map((x) => `“${x.name}” (n = ${n(x.n)})`).join('; ')
  say(explain(rival ? 'competing' : 'survival'))
  say(t(`O tempo é medido por ${r.time}, e o evento corresponde a ${r.event} = “${r.eventLevel}”.`, `Time is measured by ${r.time}, and the event corresponds to ${r.event} = “${r.eventLevel}”.`), cases(k, r.n, r.excluded),
    t(`Ocorreram ${n(r.events)} eventos (${pct(r.events / r.n)})${rival ? `. Foram tratados como eventos competitivos: ${others}. ${rival.none ? `Os casos em “${rival.none}” foram censurados.` : 'Não houve censura.'}` : '; os demais casos foram censurados.'}`, `A total of ${n(r.events)} events occurred (${pct(r.events / r.n)})${rival ? `. The following were treated as competing events: ${others}. ${rival.none ? `Cases in “${rival.none}” were censored.` : 'There was no censoring.'}` : '; the remaining cases were censored.'}`))
  if (rival) {
    const all = rival.curves
    const at = (c: (typeof all)[number]) => { const x = c.steps.at(-1)!; return `${pct(x.f)} (${t(`IC 95%: ${pct(x.low)} a ${pct(x.high)}`, `95% CI: ${pct(x.low)} to ${pct(x.high)}`)})` }
    say(t(`Ao fim do acompanhamento, a incidência acumulada do evento ${all.length > 1 ? `por ${r.group} foi: ` : 'foi de '}${all.map((c) => (all.length > 1 ? `${c.name} (n = ${n(c.n)}), ${at(c)}` : at(c))).join('; ')} (${see(`${s.key}!0`)}).`, `At the end of follow-up, the cumulative incidence of the event ${all.length > 1 ? `by ${r.group} was: ` : 'was '}${all.map((c) => (all.length > 1 ? `${c.name} (n = ${n(c.n)}), ${at(c)}` : at(c))).join('; ')} (${see(`${s.key}!0`)}).`),
      rival.gray ? t(`O teste de Gray ${rival.gray.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a hipótese nula de igualdade entre as incidências (${stat.chi(rival.gray.stat, rival.gray.df, rival.gray.p)}).`, `Gray’s test ${rival.gray.p < 0.05 ? 'rejected' : 'did not reject'} the null hypothesis of equality between the incidences (${stat.chi(rival.gray.stat, rival.gray.df, rival.gray.p)}).`) : '')
  } else say(t(`O tempo de sobrevivência ${r.curves.length > 1 ? `por ${r.group} foi: ` : 'apresentou '}${r.curves.map((c) => `${r.curves.length > 1 ? `${c.name} (n = ${n(c.n)}; ${n(c.events)} eventos), ` : ''}${median(c)}`).join('; ')} (${see(`${s.key}!0`)}).`, `Survival time ${r.curves.length > 1 ? `by ${r.group} was: ` : 'had a '}${r.curves.map((c) => `${r.curves.length > 1 ? `${c.name} (n = ${n(c.n)}; ${n(c.events)} events), ` : ''}${median(c)}`).join('; ')} (${see(`${s.key}!0`)}).`),
    r.logrank ? t(`O teste de log-rank ${r.logrank.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a hipótese nula de igualdade entre as curvas (${stat.chi(r.logrank.stat, r.logrank.df, r.logrank.p)}).`, `The log-rank test ${r.logrank.p < 0.05 ? 'rejected' : 'did not reject'} the null hypothesis of equality between the curves (${stat.chi(r.logrank.stat, r.logrank.df, r.logrank.p)}).`) : '')
  if (rival?.model) {
    const m = rival.model
    say(explain('subhazard'), t(`O modelo ${m.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativo (${stat.chi(m.stat, m.df, m.p)}).`, `The model ${m.p < 0.05 ? 'was' : 'was not'} statistically significant (${stat.chi(m.stat, m.df, m.p)}).`),
      t('Como complemento, a regressão de Cox a seguir estima o risco específico do evento, em que os eventos competitivos entram como censura.', 'As a complement, the Cox regression below estimates the cause-specific hazard of the event, in which competing events enter as censoring.'))
    tab(`${s.key}#fg`, t('Modelo de Fine e Gray para a incidência acumulada', 'Fine and Gray model for the cumulative incidence'), t('Covariável', 'Covariate'), ['B', t('EP', 'SE'), 'SHR', ...limits(k), t('Valor-p', 'p-value')], m.terms.map((h): Line => [name(h), h.b, h.se, { v: h.ratio, strong: h.p < 0.05 }, h.low, h.high, { p: h.p }]), t('SHR: razão de riscos da subdistribuição; EP: erro-padrão. Os intervalos referem-se à SHR.', 'SHR: subdistribution hazard ratio; SE: standard error. The intervals refer to the SHR.'))
  }
  if (r.cox) {
    const c = r.cox
    const each = (h: Hazard) => { const u = unitOf(k, h); return `${name(h)} (HR = ${f(Math.exp(h.b * u.k), 2)}${u.text}; ${ci(Math.exp(Math.log(h.low) * u.k), Math.exp(Math.log(h.high) * u.k), 2)}; ${pv(h.p)})` }
    const [up, down, not] = [c.terms.filter((h) => h.p < 0.05 && h.b > 0), c.terms.filter((h) => h.p < 0.05 && h.b < 0), c.terms.filter((h) => h.p >= 0.05)]
    say(explain('hazard'), c.ties ? t(`Os empates no tempo foram tratados pelo método de ${c.ties === 'breslow' ? 'Breslow' : 'Efron'}.`, `Ties in time were handled by the ${c.ties === 'breslow' ? 'Breslow' : 'Efron'} method.`) : '', t(`O modelo ${c.p < 0.05 ? 'foi' : 'não foi'} estatisticamente significativo (${stat.chi(c.stat, c.df, c.p)}), com índice de concordância de ${f(c.concordance)} (0,50 corresponde ao acaso).`, `The model ${c.p < 0.05 ? 'was' : 'was not'} statistically significant (${stat.chi(c.stat, c.df, c.p)}), with a concordance index of ${f(c.concordance)} (0.50 corresponds to chance).`))
    say(
      up.length ? t(`${k.s(up.length, 'Associou-se', 'Associaram-se')} a maior risco do evento: ${up.map(each).join('; ')}.`, `The following ${k.s(up.length, 'was', 'were')} associated with a higher risk of the event: ${up.map(each).join('; ')}.`) : '',
      down.length ? t(`${k.s(down.length, 'Associou-se', 'Associaram-se')} a menor risco do evento: ${down.map(each).join('; ')}.`, `The following ${k.s(down.length, 'was', 'were')} associated with a lower risk of the event: ${down.map(each).join('; ')}.`) : '',
      not.length ? t(`${k.s(not.length, 'Não apresentou', 'Não apresentaram')} associação significativa com o risco: ${not.map(each).join('; ')}.`, `No significant association with the risk was found for: ${not.map(each).join('; ')}.`) : '',
      c.steady ? `${explain('steady')} ${c.steady.all.p < 0.05 || c.steady.each.some((x) => x.p < 0.05)
        ? t(`Houve indício de violação (teste global: ${stat.chi(c.steady.all.stat, c.steady.all.df, c.steady.all.p)})${c.steady.each.some((x) => x.p < 0.05) ? `, associado a ${list(c.steady.each.filter((x) => x.p < 0.05).map((x) => `${x.name} (${pv(x.p)})`))}` : ''}; nesses casos, a HR deve ser lida como uma média ao longo do acompanhamento.`, `There was evidence of violation (global test: ${stat.chi(c.steady.all.stat, c.steady.all.df, c.steady.all.p)})${c.steady.each.some((x) => x.p < 0.05) ? `, associated with ${list(c.steady.each.filter((x) => x.p < 0.05).map((x) => `${x.name} (${pv(x.p)})`))}` : ''}; in these cases, the HR should be read as an average over the follow-up.`)
        : t(`Não houve evidência de violação (teste global: ${stat.chi(c.steady.all.stat, c.steady.all.df, c.steady.all.p)}).`, `There was no evidence of violation (global test: ${stat.chi(c.steady.all.stat, c.steady.all.df, c.steady.all.p)}).`)}` : t('O pressuposto de riscos proporcionais não pôde ser testado nestes dados.', 'The proportional hazards assumption could not be tested in these data.'),
    )
    tab(`${s.key}#cox`, t('Modelo de riscos proporcionais de Cox', 'Cox proportional hazards model'), t('Covariável', 'Covariate'), ['B', t('EP', 'SE'), 'HR', ...limits(k), t('Valor-p', 'p-value')], c.terms.map((h): Line => [name(h), h.b, h.se, { v: h.ratio, strong: h.p < 0.05 }, h.low, h.high, { p: h.p }]), t('HR: razão de riscos; EP: erro-padrão. Os intervalos referem-se à HR.', 'HR: hazard ratio; SE: standard error. The intervals refer to the HR.'))
  }
  if (rival) tab(`${s.key}#km`, t('Incidência acumulada do evento', 'Cumulative incidence of the event'), r.group ?? t('Amostra', 'Sample'), ['n', t('Eventos', 'Events'), t('Incidência (%)', 'Incidence (%)'), ...limits(k)], rival.curves.map((c): Line => { const x = c.steps.at(-1)!; return [c.name || t('Total', 'Total'), { v: c.n, digits: 0 }, { v: c.events, digits: 0 }, ...[x.f, x.low, x.high].map((v) => ({ v: 100 * v, digits: 1 }))] as Line }))
  else tab(`${s.key}#km`, t('Tempo de sobrevivência', 'Survival time'), r.group ?? t('Amostra', 'Sample'), ['n', t('Eventos', 'Events'), t('Mediana', 'Median'), ...limits(k)], r.curves.map((c): Line => [c.name || t('Total', 'Total'), { v: c.n, digits: 0 }, { v: c.events, digits: 0 }, c.median === null ? t('não atingida', 'not reached') : { v: c.median, digits: 2 }, c.low === null ? null : { v: c.low, digits: 2 }, c.high === null ? null : { v: c.high, digits: 2 }]))
  k.figs(s.section, s.key, () => (rival ? t('Incidência acumulada, com o número de casos em risco', 'Cumulative incidence, with the number of cases at risk') : t('Curvas de sobrevivência de Kaplan-Meier, com o número de casos em risco', 'Kaplan-Meier survival curves, with the number at risk')))
}
