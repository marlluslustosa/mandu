import type { Cell } from '../../report/types.ts'
import type { Filled, FilledRow, FillId } from '../../stats/filled.ts'
import { concluding, rowName, turned } from '../../stats/filled.report.ts'
import type { Kit, Line } from './kit.ts'
import type { Writer } from './writer.ts'

/** Como os ausentes foram tratados, na regressão e nas outras análises. */
export const imputedText = (k: Kit, m: Pick<Filled, 'n' | 'blanks' | 'copies' | 'turns'> & { helpers?: string[]; compatible?: boolean }, lead = true): string => {
  const { t, n, pct, ref, list } = k
  const blanks = m.blanks.map((x) => `${x.variable}: ${n(x.count)}, ${pct(x.count / m.n)}`).join('; ')
  const helped = m.helpers?.length ? t(` e das variáveis auxiliares ${list(m.helpers)}`, ` and the auxiliary variables ${list(m.helpers)}`) : ''
  const how = m.compatible
    ? t(`Como o modelo inclui um termo de interação, os valores foram sorteados de forma compatível com ele ${ref('bartlett2015')}, entre os valores observados, com base nas variáveis do modelo${helped}.`, `As the model includes an interaction term, the values were drawn in a way compatible with it ${ref('bartlett2015')}, among the observed values, based on the variables in the model${helped}.`)
    : t(`As variáveis numéricas foram imputadas por correspondência com a média predita, e as categóricas, por regressão logística ou multinomial, com base nas variáveis do modelo${helped}.`, `Numeric variables were imputed by predictive mean matching, and categorical variables by logistic or multinomial regression, based on the variables in the model${helped}.`)
  return (lead ? t(`Foram analisados ${n(m.n)} casos. `, `A total of ${n(m.n)} cases were analyzed. `) : '')
    + t(`Os valores ausentes (${blanks}) foram tratados por imputação múltipla com equações encadeadas ${ref('buuren2011')}, com ${n(m.copies)} conjuntos imputados${m.turns > 1 ? ` e ${m.turns} iterações` : ''}. ${how} As estimativas foram combinadas pelas regras de Rubin ${ref('rubin1987')}, o que pressupõe ausência aleatória condicionada a essas variáveis.`, `Missing values (${blanks}) were handled by multiple imputation with chained equations ${ref('buuren2011')}, with ${n(m.copies)} imputed data sets${m.turns > 1 ? ` and ${m.turns} iterations` : ''}. ${how} The estimates were combined with Rubin’s rules ${ref('rubin1987')}, which assumes that values are missing at random given these variables.`)
}

/** Acrescenta ao texto da análise os resultados com os ausentes imputados. */
export const filledWriter = <R extends object>(id: FillId, base: Writer<R>): Writer<R & { filled?: Filled }> => (k, r, s) => {
  base(k, r, s)
  const f = r.filled
  if (!f) return
  const { t, n, f: num, say, see, list, tab, pct, stat, pv, ci } = k
  const main = concluding(f)
  const name = (x: FilledRow) => (x.outcome ? `${x.outcome}, ` : '') + rowName(x, r as never, t)
  const moved = turned(f)
  const [tests, rest] = [main.filter((x) => x.f), main.filter((x) => !x.f)]
  say(t(`Os resultados anteriores consideram ${id === 'relate' ? 'os casos disponíveis em cada par de variáveis' : 'apenas os casos completos'}. Em análise complementar, com os ${n(f.n)} casos, a perda de informação foi considerada explicitamente.`, `The previous results consider ${id === 'relate' ? 'the cases available for each pair of variables' : 'complete cases only'}. In a complementary analysis, with all ${n(f.n)} cases, the loss of information was considered explicitly.`), imputedText(k, f, false))
  say(
    ...tests.map((x) => t(`${k.upper(name(x))}: ${stat.F(x.value, x.f![0], Math.round(x.f![1]), x.p!)} nos dados imputados${x.alone?.p === undefined ? '' : ` (sem imputação, ${pv(x.alone.p)})`}.`, `${k.upper(name(x))}: ${stat.F(x.value, x.f![0], Math.round(x.f![1]), x.p!)} in the imputed data${x.alone?.p === undefined ? '' : ` (without imputation, ${pv(x.alone.p)})`}.`)),
    ...rest.filter((x) => x.block === 'alpha' || x.block === 'omega').map((x) => t(`${rowName(x, r as never, t)} foi de ${num(x.value)}${x.low === undefined ? '' : `, ${ci(x.low, x.high!)}`}, nos dados imputados.`, `${rowName(x, r as never, t)} was ${num(x.value)}${x.low === undefined ? '' : `, ${ci(x.low, x.high!)}`}, in the imputed data.`)),
    moved.length ? t(`A imputação alterou a decisão estatística em ${list([...new Set(moved.map(name))])}, o que recomenda cautela: a conclusão depende do tratamento dado aos ausentes (${see(`${s.key}#filled`)}).`, `Imputation changed the statistical decision in ${list([...new Set(moved.map(name))])}, which calls for caution: the conclusion depends on how missing values are treated (${see(`${s.key}#filled`)}).`)
      : id === 'reliability' ? t(`Os valores constam na ${see(`${s.key}#filled`)}.`, `The values are in ${see(`${s.key}#filled`)}.`)
      : t(`As decisões estatísticas foram as mesmas com e sem imputação (${see(`${s.key}#filled`)}).`, `The statistical decisions were the same with and without imputation (${see(`${s.key}#filled`)}).`),
  )
  const all = [...rest, ...f.rows.filter((x) => x.block === 'groups')]
  const many = all.some((x) => x.holm !== undefined)
  const p = (v: number | undefined): Cell => ({ v: v ?? null, p: true })
  tab(`${s.key}#filled`, t('Estimativas combinadas após imputação múltipla', 'Pooled estimates after multiple imputation'), t('Estimativa', 'Estimate'),
    [t('Valor', 'Value'), t('IC 95% (limite inferior)', '95% CI (lower limit)'), t('IC 95% (limite superior)', '95% CI (upper limit)'), t('Valor-p', 'p-value'), ...(many ? [t('Valor-p ajustado (Holm)', 'Adjusted p-value (Holm)')] : []), t('Informação perdida', 'Missing information'), t('Sem imputação', 'Without imputation')],
    all.map((x): Line => [(x.block === 'groups' ? t('Média: ', 'Mean: ') : '') + name(x), x.value, x.low ?? null, x.high ?? null, p(x.p), ...(many ? [p(x.holm)] : []), x.lost === undefined ? null : pct(x.lost), x.alone?.value ?? null]),
    f.draws ? t(`Intervalos dos efeitos indiretos obtidos de ${n(f.draws)} subamostras de bootstrapping, reunidas entre os conjuntos imputados.`, `Intervals of the indirect effects obtained from ${n(f.draws)} bootstrap subsamples, gathered across the imputed data sets.`) : undefined)
}
