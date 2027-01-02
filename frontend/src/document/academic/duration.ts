import type { Survival } from '../../stats/clinic.ts'
import { pace, risky, shapeName } from '../../stats/duration.report.ts'
import type { Line as Effect } from '../../stats/likelihood.ts'
import type { Kit, Line } from './kit.ts'

/** Modelo paramétrico de sobrevivência. */
export function parametric(k: Kit, of: Survival, key: string): void {
  const { t, f, n, say, see, list, tab, pct, pv, ci, explain } = k
  const r = of.duration!
  const risk = risky(r)
  const word = risk ? t('HR', 'HR') : t('RT', 'TR')
  const name = (x: Effect) => (x.level ? t(`${x.variable}: ${x.level} (referência: ${x.reference})`, `${x.variable}: ${x.level} (reference: ${x.reference})`) : x.variable!)
  const each = (x: Effect) => `${name(x)} (${word} = ${f(Math.exp(x.b))}; ${ci(Math.exp(x.low), Math.exp(x.high))}; ${pv(x.p)})`
  const sorted = [...r.models].sort((a, b) => a.aic - b.aic)
  const [yes, no] = [r.terms.filter((x) => x.p < 0.05), r.terms.filter((x) => x.p >= 0.05)]
  const shape = shapeName(r.shape, t)
  say(explain('parametricSurvival'), r.auto
    ? t(`Entre ${n(r.models.length)} distribuições, a de menor AIC foi a ${shape} (${f(sorted[0].aic, 1)}${sorted[1] ? `; a seguinte, ${shapeName(sorted[1].shape, t)}, obteve ${f(sorted[1].aic, 1)}` : ''}).`, `Among ${n(r.models.length)} distributions, the one with the lowest AIC was the ${shape} (${f(sorted[0].aic, 1)}${sorted[1] ? `; the next one, ${shapeName(sorted[1].shape, t)}, obtained ${f(sorted[1].aic, 1)}` : ''}).`)
    : t(`Adotou-se a distribuição ${shape} (AIC de ${f(r.models.find((x) => x.shape === r.shape)!.aic, 1)}).`, `The ${shape} distribution was adopted (AIC of ${f(r.models.find((x) => x.shape === r.shape)!.aic, 1)}).`), pace(r, t))
  if (r.terms.length) {
    say(yes.length ? t(`${k.s(yes.length, 'Apresentou', 'Apresentaram')} associação significativa com o tempo: ${yes.map(each).join('; ')}.`, `The following ${k.s(yes.length, 'was', 'were')} significantly associated with time: ${yes.map(each).join('; ')}.`) : '',
      no.length ? t(`${k.s(no.length, 'Não apresentou', 'Não apresentaram')} associação significativa: ${no.map(each).join('; ')}.`, `No significant association was found for: ${no.map(each).join('; ')}.`) : '')
  }
  const far = r.ahead.filter((x) => x.beyond)
  say(t(`Pelo modelo, a proporção sem o evento seria de ${list(far.map((x) => `${pct(x.s)} no tempo ${f(x.time, x.time % 1 ? 1 : 0)}`))}, extrapolação que pressupõe a manutenção da forma da curva após o período observado (${see(`${key}#dist`)}).`, `According to the model, the proportion without the event would be ${list(far.map((x) => `${pct(x.s)} at time ${f(x.time, x.time % 1 ? 1 : 0)}`))}, an extrapolation that assumes the shape of the curve holds after the observed period (${see(`${key}#dist`)}).`))
  tab(`${key}#param`, t(`Modelo ${shape} para o tempo até o evento`, `${shape} model for the time to the event`), t('Covariável', 'Covariate'), ['B', t('EP', 'SE'), word, t('IC 95% (limite inferior)', '95% CI (lower limit)'), t('IC 95% (limite superior)', '95% CI (upper limit)'), t('Valor-p', 'p-value')],
    [[t('Constante', 'Constant'), r.constant.b, r.constant.se, null, null, null, { p: r.constant.p }] as Line, ...r.terms.map((x): Line => [name(x), x.b, x.se, { v: Math.exp(x.b), strong: x.p < 0.05 }, Math.exp(x.low), Math.exp(x.high), { p: x.p }])],
    `${risk ? t('HR: razão de riscos', 'HR: hazard ratio') : t('RT: razão de tempos', 'TR: time ratio')}; ${t('EP: erro-padrão.', 'SE: standard error.')}${r.extra === null ? '' : ` ${risk ? 'γ' : 'σ'} = ${f(r.extra, risk ? 5 : 3)}.`}`)
  tab(`${key}#dist`, t('Ajuste das distribuições', 'Fit of the distributions'), t('Distribuição', 'Distribution'), [t('Log-verossimilhança', 'Log-likelihood'), 'AIC'], sorted.map((x): Line => [shapeName(x.shape, t), { v: x.logLik, digits: 2 }, { v: x.aic, digits: 1 }]))
}
