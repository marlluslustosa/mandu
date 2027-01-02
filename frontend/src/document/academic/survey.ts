import { designWords, estimateName } from '../../stats/survey.report.ts'
import type { Survey } from '../../stats/survey.ts'
import type { Line as Effect } from '../../stats/likelihood.ts'
import type { Line } from './kit.ts'
import { cases, type Writer } from './writer.ts'

export const survey: Writer<Survey> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, pv, ci, explain } = k
  const d = r.design
  const [main, other] = [`${s.key}#b`, `${s.key}#two`]
  const limits = [t('IC 95% (limite inferior)', '95% CI (lower limit)'), t('IC 95% (limite superior)', '95% CI (upper limit)')]
  say(explain('complexSurvey'))
  say(cases(k, d.n, d.excluded), t(`A estimação incorporou o plano amostral (${designWords(r, t)}), com ${n(d.df)} ${k.s(d.df, 'grau', 'graus')} de liberdade.`, `The estimation incorporated the sampling design (${designWords(r, t)}), with ${n(d.df)} ${k.s(d.df, 'degree', 'degrees')} of freedom.`),
    d.alone ? t(`Em ${n(d.alone)} ${k.s(d.alone, 'estrato', 'estratos')} com unidade única, a variância foi calculada em relação à média geral.`, `In ${n(d.alone)} ${k.s(d.alone, 'stratum', 'strata')} with a single unit, the variance was calculated in relation to the overall mean.`) : '')
  const m = r.model
  if (m) {
    const odds = m.family === 'logistic'
    const name = (x: Effect) => (!x.variable ? t('(constante)', '(intercept)') : x.level ? t(`${x.variable}: ${x.level} (referência: ${x.reference})`, `${x.variable}: ${x.level} (reference: ${x.reference})`) : x.variable)
    const terms = m.lines.slice(1)
    const each = (x: Effect) => (odds ? `${name(x)} (${t('RC', 'OR')} = ${f(Math.exp(x.b))}; ${ci(Math.exp(x.low), Math.exp(x.high))}; ${pv(x.p)})` : `${name(x)} (B = ${f(x.b)}; ${ci(x.low, x.high)}; ${pv(x.p)})`)
    const [yes, no] = [terms.filter((x) => x.p < 0.05), terms.filter((x) => x.p >= 0.05)]
    say(odds ? t(`Estimou-se uma regressão logística ponderada para a probabilidade de “${m.yes}” em ${r.outcome}.`, `A weighted logistic regression was estimated for the probability of “${m.yes}” in ${r.outcome}.`) : t(`Estimou-se uma regressão linear ponderada de ${r.outcome}.`, `A weighted linear regression of ${r.outcome} was estimated.`),
      m.all ? t(`O modelo foi ${m.all.p < 0.05 ? '' : 'não '}significativo em conjunto (${stat.F(m.all.stat, m.all.df1, m.all.df2!, m.all.p)})${m.r2 === undefined ? '' : `, com R² de ${f(m.r2)}`}.`, `The model was ${m.all.p < 0.05 ? '' : 'not '}jointly significant (${stat.F(m.all.stat, m.all.df1, m.all.df2!, m.all.p)})${m.r2 === undefined ? '' : `, with R² of ${f(m.r2)}`}.`) : '')
    say(yes.length ? t(`${k.s(yes.length, 'Apresentou', 'Apresentaram')} associação significativa: ${yes.map(each).join('; ')}.`, `The following ${k.s(yes.length, 'was', 'were')} significantly associated: ${yes.map(each).join('; ')}.`) : '',
      no.length ? t(`${k.s(no.length, 'Não apresentou', 'Não apresentaram')} associação significativa: ${no.map(each).join('; ')}.`, `No significant association was found for: ${no.map(each).join('; ')}.`) : '',
      t(`Os coeficientes constam ${see('@', main)}, e a comparação com a estimação que ignora o plano, ${see('@', other)}.`, `The coefficients are in ${see(main)}, and the comparison with the estimation that ignores the design, in ${see(other)}.`))
    tab(main, t(`Regressão ponderada de ${r.outcome}`, `Weighted regression of ${r.outcome}`), t('Preditor', 'Predictor'), ['B', t('EP', 'SE'), ...(odds ? [t('RC', 'OR')] : []), ...limits, t('Valor-p', 'p-value')],
      m.lines.map((x): Line => { const g = odds ? Math.exp : (v: number) => v; return [name(x), { v: x.b, strong: !!x.variable && x.p < 0.05 }, x.se, ...(odds ? [x.variable ? Math.exp(x.b) : null] : []), ...(odds && !x.variable ? [null, null] : [g(x.low), g(x.high)]), { p: x.p }] }),
      `${t('EP: erro-padrão por linearização de Taylor', 'SE: standard error by Taylor linearization')}${odds ? t('; RC: razão de chances, à qual se refere o intervalo', '; OR: odds ratio, to which the interval refers') : ''}.`)
    tab(other, t('Estimativas com e sem o plano amostral', 'Estimates with and without the sampling design'), t('Preditor', 'Predictor'), [t('B (com o plano)', 'B (with the design)'), t('EP', 'SE'), t('B (sem o plano)', 'B (without the design)'), t('EP', 'SE')], terms.map((x, i): Line => [name(x), x.b, x.se, m.naive[i + 1].b, m.naive[i + 1].se]))
    return
  }
  const share = r.kind === 'share'
  const show = (v: number) => (share ? pct(v) : f(v, 2))
  const range = (a: number, b: number) => t(`IC 95% [${show(a)}; ${show(b)}]`, `95% CI [${show(a)}, ${show(b)}]`)
  const names = r.rows.map((x) => estimateName(r, x, t))
  const many = r.rows.length > 6
  const sorted = [...r.rows].sort((a, b) => b.value - a.value)
  const told = many ? [sorted[0], sorted.at(-1)!] : r.rows
  const one = share && new Set(r.rows.map((x) => x.level)).size === 1 ? r.rows[0].level : undefined
  const values = told.map((x) => `${(!r.group && !share) || (one && !r.group) ? '' : `${names[r.rows.indexOf(x)]}, `}${show(x.value)} (${range(x.low, x.high)})`).join('; ')
  say(t(`${!share ? 'A média estimada de' : one ? `A proporção estimada de “${one}” em` : 'A proporção estimada de'} ${r.outcome} na população foi: ${values}${many ? ', os valores extremos' : ''}.`, `The estimated ${!share ? 'mean of' : one ? `proportion of “${one}” in` : 'proportion of'} ${r.outcome} in the population was: ${values}${many ? ', the extreme values' : ''}.`),
    r.test ? t(`${r.test.kind === 'table' ? `O teste de ${k.inline('rao1984')}` : 'O teste F baseado no plano'} ${r.test.p < 0.05 ? 'indicou' : 'não indicou'} diferença significativa entre os grupos de ${r.group} (${stat.F(r.test.stat, r.test.df1, r.test.df2!, r.test.p)}).`, `${r.test.kind === 'table' ? `The test of ${k.inline('rao1984')}` : 'The design-based F test'} ${r.test.p < 0.05 ? 'indicated' : 'did not indicate'} a significant difference between the groups of ${r.group} (${stat.F(r.test.stat, r.test.df1, r.test.df2!, r.test.p)}).`) : '')
  const deff = r.rows.flatMap((x) => (x.deff === null ? [] : [x.deff]))
  if (deff.length) say(t(`O efeito do plano ${k.ranged(deff, 2, true)}, o que expressa a razão entre a variância obtida e a de uma amostra aleatória simples de mesmo tamanho.`, `The design effect ${k.ranged(deff, 2, true)}, which expresses the ratio between the variance obtained and that of a simple random sample of the same size.`), t(`Os valores constam ${see('@', main)}.`, `The values are in ${see(main)}.`))
  tab(main, t(`Estimativas populacionais de ${r.outcome}${r.group ? ` por ${r.group}` : ''}`, `Population estimates of ${r.outcome}${r.group ? ` by ${r.group}` : ''}`), r.group ? t('Grupo', 'Group') : t('Resposta', 'Answer'), ['n', share ? t('Proporção', 'Proportion') : t('Média', 'Mean'), t('EP', 'SE'), ...limits, t('Deff', 'Deff')], r.rows.map((x, i): Line => [names[i], { v: x.n, digits: 0 }, x.value, x.se, x.low, x.high, { v: x.deff, digits: 2 }]), t('EP: erro-padrão por linearização de Taylor; Deff: efeito do plano.', 'SE: standard error by Taylor linearization; Deff: design effect.'))
}
