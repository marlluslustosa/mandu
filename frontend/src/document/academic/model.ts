import type { Estimate } from '../../contract/engine.ts'
import { productItems } from '../../core/semChecks.ts'
import type { Cbsem } from '../../analyses/cbsem.ts'
import type { Copula } from '../../analyses/copula.ts'
import type { Cta } from '../../analyses/cta.ts'
import type { Curves } from '../../analyses/curves.ts'
import type { ExactFit } from '../../analyses/exactFit.ts'
import type { Fimix } from '../../analyses/fimix.ts'
import type { Groups } from '../../analyses/groups.ts'
import type { Invariance } from '../../analyses/invariance.ts'
import type { Models } from '../../analyses/models.ts'
import { BEYOND, LEVELS, type Nca } from '../../analyses/nca.ts'
import { isNecessary } from '../../analyses/nca.report.ts'
import { changes, type Nested } from '../../analyses/nested.ts'
import type { Change, Neighbor, Plausibility } from '../../analyses/plausibility.ts'
import { strength } from '../../analyses/plausibility.report.ts'
import type { Pcm } from '../../analyses/pcm.ts'
import type { Pos } from '../../analyses/pos.ts'
import type { Qca, Recipe } from '../../analyses/qca.ts'
import type { Redundancy } from '../../analyses/redundancy.ts'
import type { Simulation } from '../../analyses/simulation.ts'
import type { Tree } from '../../analyses/tree.ts'
import type { Kit, Line, Value } from './kit.ts'
import { stepsText } from './latent.ts'
import type { Subject, Writer } from './writer.ts'

const limits = (k: Kit): [string, string] => [k.t('IC 95% (limite inferior)', '95% CI (lower limit)'), k.t('IC 95% (limite superior)', '95% CI (upper limit)')]
const arrowOf = (s: Subject) => (p: { from: string; to: string }) => `${s.L(p.from)} → ${s.L(p.to)}`
/** Subamostras, falhas e semente, em uma frase. */
const draws = (k: Kit, r: { samples: number; failed?: number; seed: number }, pt: string, en: string) =>
  k.t(`${pt} com ${k.n(r.samples)} subamostras (semente ${r.seed})${r.failed ? `; ${k.count(r.failed, 'não teve', 'não tiveram')} solução e ${k.s(r.failed, 'foi descartada', 'foram descartadas')}` : ''}.`, `${en} with ${k.n(r.samples)} subsamples (seed ${r.seed})${r.failed ? `; ${k.count(r.failed, 'had', 'had')} no solution and ${k.s(r.failed, 'was', 'were')} discarded` : ''}.`)
const standard = (k: Kit, plain?: boolean) => (plain ? k.t('A análise usou os escores do PLS-SEM padrão, porque o PLS consistente não produz escores próprios.', 'The analysis used the scores of standard PLS-SEM, because consistent PLS does not produce scores of its own.') : '')

export const exactFit: Writer<ExactFit> = (k, r, s) => {
  const { t, f, say, see, tab, ref, explain, list } = k
  const names = { srmr: 'SRMR', dUls: 'd_ULS', dG: 'd_G' } as const
  const keys = ['srmr', 'dUls', 'dG'] as const
  const line = (x: 'saturated' | 'estimated') => keys.filter((m) => r[x][m].value !== null).map((m) => t(`${names[m]} = ${f(r[x][m].value)} (quantil de 95% = ${f(r[x][m].hi95)}; de 99% = ${f(r[x][m].hi99)})`, `${names[m]} = ${f(r[x][m].value)} (95% quantile = ${f(r[x][m].hi95)}; 99% = ${f(r[x][m].hi99)})`)).join('; ')
  const over = (x: 'saturated' | 'estimated', q: 'hi95' | 'hi99') => keys.filter((m) => r[x][m].value !== null && r[x][m].value! > r[x][m][q])
  const verdict = (x: 'saturated' | 'estimated') => { const [a, b] = [over(x, 'hi95'), over(x, 'hi99')]; return !a.length ? t('Nenhuma medida excedeu o quantil de 95%, e a hipótese de ajuste exato não foi rejeitada.', 'No measure exceeded the 95% quantile, and the hypothesis of exact fit was not rejected.') : t(`A hipótese de ajuste exato foi rejeitada a 5%${a.length === b.length ? ' e a 1%' : ''} por ${list(a.map((m) => names[m]))}${a.length === b.length ? '' : b.length ? ` e, a 1%, por ${list(b.map((m) => names[m]))}` : ', mas não a 1%'}.`, `The hypothesis of exact fit was rejected at 5%${a.length === b.length ? ' and at 1%' : ''} by ${list(a.map((m) => names[m]))}${a.length === b.length ? '' : b.length ? ` and, at 1%, by ${list(b.map((m) => names[m]))}` : ', but not at 1%'}.`) }
  // Sem restrição estrutural, os dois modelos são o mesmo, e a frase não se repete.
  const alike = keys.every((m) => Math.abs((r.saturated[m].value ?? 0) - (r.estimated[m].value ?? 0)) < 5e-6)
  say(explain('exact2'), draws(k, r, 'A distribuição de referência foi obtida', 'The reference distribution was obtained'))
  say(t(`No modelo saturado, em que todos os constructos são correlacionados livremente e apenas a mensuração é testada, como na análise confirmatória de compósitos ${ref('schuberth2018')}, obteve-se: ${line('saturated')} (${see(`${s.key}#1`)}).`, `In the saturated model, in which all constructs are freely correlated and only the measurement is tested, as in confirmatory composite analysis ${ref('schuberth2018')}, the results were: ${line('saturated')} (${see(`${s.key}#1`)}).`), verdict('saturated'))
  if (alike) say(t('O modelo estrutural não impõe restrições às correlações entre os constructos, de modo que o modelo estimado tem o mesmo ajuste do saturado.', 'The structural model imposes no restrictions on the correlations between the constructs, so the estimated model has the same fit as the saturated one.'))
  else say(t(`No modelo estimado, que inclui as restrições do modelo estrutural, obteve-se: ${line('estimated')}.`, `In the estimated model, which includes the restrictions of the structural model, the results were: ${line('estimated')}.`), verdict('estimated'),
    !over('saturated', 'hi95').length && over('estimated', 'hi95').length ? t('Como apenas o modelo estimado foi rejeitado, o desajuste concentra-se na parte estrutural.', 'As only the estimated model was rejected, the misfit is concentrated in the structural part.') : '')
  tab(`${s.key}#1`, t('Teste de ajuste exato', 'Exact fit test'), t('Medida', 'Measure'), [t('Modelo', 'Model'), t('Valor', 'Value'), t('Quantil de 95%', '95% quantile'), t('Quantil de 99%', '99% quantile')], (alike ? (['saturated'] as const) : (['saturated', 'estimated'] as const)).flatMap((x) => keys.map((m): Line => [names[m], alike ? t('saturado e estimado', 'saturated and estimated') : x === 'saturated' ? t('saturado', 'saturated') : t('estimado', 'estimated'), { v: r[x][m].value, strong: (r[x][m].value ?? 0) > r[x][m].hi95 }, r[x][m].hi95, r[x][m].hi99])), t('Em negrito, os valores acima do quantil de 95%.', 'In bold, the values above the 95% quantile.'))
}

export const redundancy: Writer<Redundancy> = (k, r, s) => {
  const { t, say, see, tab, ref, explain, near, ci, n, pct } = k
  const v = r.path.original
  const good = v >= 0.7
  say(explain('redundancy'), t(`Uma medida de item único que sintetize o conceito é suficiente como critério ${ref('cheah2018')}.`, `A single-item measure that summarizes the concept is sufficient as a criterion ${ref('cheah2018')}.`))
  say(t(`O constructo ${s.L(r.construct)} foi usado para predizer ${r.column}, com ${n(r.n)} casos.`, `The construct ${s.L(r.construct)} was used to predict ${r.column}, with ${n(r.n)} cases.`), draws(k, r, 'O intervalo de confiança foi obtido', 'The confidence interval was obtained'),
    t(`O coeficiente de caminho foi de ${near(v, 0.7)} (${ci(r.path.low!, r.path.high!)}), o que corresponde a ${pct(v * v)} de variância comum (${see(`${s.key}#1`)}). ${good ? 'O valor atinge a referência de 0,70 e sustenta a validade convergente do constructo.' : `O valor é inferior à referência de 0,70, e a validade convergente do constructo não foi sustentada${v < 0 ? '; o sinal negativo sugere que o critério está codificado em sentido oposto ao dos indicadores' : ''}.`}`, `The path coefficient was ${near(v, 0.7)} (${ci(r.path.low!, r.path.high!)}), which corresponds to ${pct(v * v)} of shared variance (${see(`${s.key}#1`)}). ${good ? 'The value reaches the reference of 0.70 and supports the convergent validity of the construct.' : `The value is below the reference of 0.70, and the convergent validity of the construct was not supported${v < 0 ? '; the negative sign suggests that the criterion is coded in the opposite direction to the indicators' : ''}.`}`))
  tab(`${s.key}#1`, t('Análise de redundância', 'Redundancy analysis'), t('Relação', 'Relationship'), [t('Coeficiente', 'Coefficient'), ...limits(k), 'R²'], [[`${s.L(r.construct)} → ${r.column}`, v, r.path.low!, r.path.high!, v * v]])
}

export const cta: Writer<Cta> = (k, r, s) => {
  const { t, n, say, tab, pv, ref, explain, list, inline } = k
  const names = (v: string[]) => list(v.map(s.L))
  type C = Cta['constructs'][number]
  const label = (y: C['tetrads'][number]) => {
    const [a, b, c, d] = y.items.map(s.L)
    return y.kind === 1 ? `${a}·${b} × ${c}·${d} − ${a}·${c} × ${b}·${d}` : y.kind === 2 ? `${a}·${b} × ${c}·${d} − ${a}·${d} × ${b}·${c}` : `${a}·${c} × ${b}·${d} − ${a}·${d} × ${b}·${c}`
  }
  say(explain('tetrads'), t(`A rejeição de ao menos uma tétrade nula contraria a mensuração reflexiva; a ausência de rejeição é compatível com ela, mas não a comprova. O teste complementa, e não substitui, a justificativa teórica do modo de mensuração ${ref('bollen2000')}.`, `The rejection of at least one vanishing tetrad contradicts reflective measurement; the absence of rejection is compatible with it, but does not prove it. The test complements, and does not replace, the theoretical justification of the measurement mode ${ref('bollen2000')}.`))
  say(draws(k, r, 'Os testes foram feitos', 'The tests were performed'), t(`Os valores-p foram ajustados pelo procedimento de ${inline('benjamini1995')}.`, `The p-values were adjusted by the procedure of ${inline('benjamini1995')}.`),
    ...r.constructs.map((c) => {
      const real = c.tetrads.filter((y) => y.adjusted <= 0.05)
      const mode = c.mode === 'A' ? t('reflexivo', 'reflective') : t('formativo', 'formative')
      const with_ = c.donor ? t(`, testado com ${names(c.borrowed)}, de ${s.L(c.donor)}, para completar quatro indicadores`, `, tested with ${names(c.borrowed)}, from ${s.L(c.donor)}, to complete four indicators`) : ''
      const what = !real.length ? c.mode === 'A' ? t('o resultado é compatível com a especificação', 'the result is compatible with the specification') : t('o resultado não contraria a mensuração reflexiva, e a especificação formativa se apoia apenas na teoria', 'the result does not contradict reflective measurement, and the formative specification rests on theory alone')
        : c.mode === 'A' ? c.donor ? t('o resultado contraria a mensuração reflexiva, embora a rejeição possa decorrer dos indicadores emprestados', 'the result contradicts reflective measurement, although the rejection may stem from the borrowed indicators') : t('o resultado contraria a mensuração reflexiva, e a especificação deve ser reexaminada à luz da teoria', 'the result contradicts reflective measurement, and the specification should be re-examined in light of theory')
          : t('o resultado é compatível com a especificação', 'the result is compatible with the specification')
      return t(`${s.L(c.construct)}, especificado como ${mode}${with_}, apresentou ${n(real.length)} de ${n(c.tetrads.length)} tétrades significativas${real.length ? ` (menor valor-p ajustado: ${pv(Math.min(...real.map((y) => y.adjusted)))})` : ''}: ${what}.`, `${s.L(c.construct)}, specified as ${mode}${with_}, had ${n(real.length)} of ${n(c.tetrads.length)} significant tetrads${real.length ? ` (smallest adjusted p-value: ${pv(Math.min(...real.map((y) => y.adjusted)))})` : ''}: ${what}.`)
    }),
    r.skipped.length ? t(`Não foi possível testar ${names(r.skipped)}, por falta de indicadores.`, `It was not possible to test ${names(r.skipped)}, for lack of indicators.`) : '',
    r.higher.length ? t(`Em ${names(r.higher)}, o teste foi aplicado às dimensões, e não ao constructo de ordem superior.`, `In ${names(r.higher)}, the test was applied to the dimensions, not to the higher-order construct.`) : '',
    r.constructs.length ? k.where(t('Os valores constam', 'The values are'), `${s.key}#1`) : '')
  if (r.constructs.length) tab(`${s.key}#1`, t('Análise confirmatória de tétrades', 'Confirmatory tetrad analysis'), t('Constructo', 'Construct'), [t('Tétrade', 'Tetrad'), t('Valor', 'Value'), ...limits(k), t('Valor-p', 'p-value'), t('Valor-p ajustado', 'Adjusted p-value')], r.constructs.flatMap((c) => c.tetrads.map((y): Line => [s.L(c.construct), label(y), { v: y.value, strong: y.adjusted <= 0.05 }, y.low, y.high, { p: y.p }, { p: y.adjusted }])))
}

export const copula: Writer<Copula> = (k, r, s) => {
  const { t, n, f, say, tab, pv, ref, explain, list, ci } = k
  const arrow = arrowOf(s)
  type P = Copula['single'][number]
  const found = (p: P) => (p.term.p ?? 1) < 0.05
  const strong = (p: P) => r.sources.find((x) => x.id === p.from)?.power === 'enough'
  const [ok, weak] = [r.sources.filter((x) => x.power === 'enough'), r.sources.filter((x) => x.power !== 'enough')]
  const src = (x: Copula['sources'][number]) => t(`${s.L(x.id)} (assimetria = ${f(x.skewness, 2)}; ${n(x.values)} valores distintos)`, `${s.L(x.id)} (skewness = ${f(x.skewness, 2)}; ${n(x.values)} distinct values)`)
  const each = (p: P) => t(`${arrow(p)} (termo da cópula = ${f(p.term.original)}; ${pv(p.term.p)}; coeficiente original = ${f(p.original)}; corrigido = ${f(p.corrected.original)})`, `${arrow(p)} (copula term = ${f(p.term.original)}; ${pv(p.term.p)}; original coefficient = ${f(p.original)}; corrected = ${f(p.corrected.original)})`)
  say(explain('copula'), t(`O poder do método depende da assimetria do preditor e do tamanho da amostra ${ref('becker2022')}, e adotou-se a forma ajustada do termo da cópula, com menor viés em modelos com intercepto ${ref('liengaard2025')}.`, `The power of the method depends on the skewness of the predictor and on the sample size ${ref('becker2022')}, and the adjusted form of the copula term was adopted, with less bias in models with an intercept ${ref('liengaard2025')}.`))
  say(draws(k, r, 'As equações foram estimadas com os escores do modelo e avaliadas por bootstrapping', 'The equations were estimated with the scores of the model and assessed by bootstrapping'), standard(k, r.plain),
    ok.length ? t(`Com ${n(r.n)} casos, as condições de aplicação foram atendidas em ${list(ok.map(src))}.`, `With ${n(r.n)} cases, the conditions for application were met for ${list(ok.map(src))}.`) : '',
    weak.length ? t(`${ok.length ? 'Essas condições' : `Com ${n(r.n)} casos, as condições de aplicação`} não foram plenamente atendidas em ${list(weak.map(src))}, para ${k.s(weak.length, 'o qual', 'os quais')} o teste tem pouco poder e o termo da cópula deve ser interpretado com cautela.`, `${ok.length ? 'These conditions' : `With ${n(r.n)} cases, the conditions for application`} were not fully met for ${list(weak.map(src))}, for which the test has low power and the copula term should be interpreted with caution.`) : '')
  const edge = r.single.filter((p) => found(p) && p.term.low != null && p.term.high != null && p.term.low <= 0 && p.term.high >= 0)
  const [bad, clear, mute] = [r.single.filter(found), r.single.filter((p) => !found(p) && strong(p)), r.single.filter((p) => !found(p) && !strong(p))]
  say(
    bad.length ? t(`Houve indicação de endogeneidade em ${bad.map(each).join('; ')}.`, `There was an indication of endogeneity in ${bad.map(each).join('; ')}.`) : '',
    edge.length ? t(`Em ${edge.map((p) => `${arrow(p)} (${ci(p.term.low!, p.term.high!)})`).join('; ')}, porém, o intervalo de confiança do termo contém o zero, e a evidência é limítrofe.`, `For ${edge.map((p) => `${arrow(p)} (${ci(p.term.low!, p.term.high!)})`).join('; ')}, however, the confidence interval of the term contains zero, and the evidence is borderline.`) : '',
    clear.length ? t(`Não houve indicação de endogeneidade em ${clear.map(each).join('; ')}.`, `There was no indication of endogeneity in ${clear.map(each).join('; ')}.`) : '',
    mute.length ? t(`O teste foi inconclusivo em ${mute.map(each).join('; ')}, em que a endogeneidade não pode ser descartada com base nesses dados.`, `The test was inconclusive for ${mute.map(each).join('; ')}, for which endogeneity cannot be ruled out on the basis of these data.`) : '',
    k.where(t('As estimativas constam', 'The estimates are'), `${s.key}#1`),
  )
  if (r.joint.length) {
    const j = r.joint.filter(found)
    say(t(`Com os termos de todos os preditores incluídos em conjunto, ${j.length ? `foram significativos os de ${j.map((p) => `${arrow(p)} (${pv(p.term.p)})`).join('; ')}` : 'nenhum foi significativo'}.`, `With the terms of all predictors included jointly, ${j.length ? `those of ${j.map((p) => `${arrow(p)} (${pv(p.term.p)})`).join('; ')} were significant` : 'none was significant'}.`))
  }
  if (r.hausman) say(t(`Como verificação adicional, aplicou-se o teste de Hausman ${ref('hausman1978')}, com os demais constructos exógenos como instrumentos; estatísticas F do primeiro estágio inferiores a 10 indicam instrumentos fracos ${ref('staiger1997')}. Os resultados foram: ${r.hausman.map((p) => `${arrow(p)}, F = ${f(p.strength, 1)}${p.strength < 10 ? ' (instrumentos fracos, teste não interpretado)' : `, ${pv(p.term.p)}, ${found(p) ? 'com indicação de endogeneidade' : 'sem indicação de endogeneidade'}`}`).join('; ')}. A validade do teste supõe que os instrumentos afetem o constructo endógeno apenas por meio do preditor.`, `As an additional check, the Hausman test was applied ${ref('hausman1978')}, with the other exogenous constructs as instruments; first-stage F statistics below 10 indicate weak instruments ${ref('staiger1997')}. The results were: ${r.hausman.map((p) => `${arrow(p)}, F = ${f(p.strength, 1)}${p.strength < 10 ? ' (weak instruments, test not interpreted)' : `, ${pv(p.term.p)}, ${found(p) ? 'with an indication of endogeneity' : 'with no indication of endogeneity'}`}`).join('; ')}. The validity of the test assumes that the instruments affect the endogenous construct only through the predictor.`))
  if (r.skipped.length) say(t(`O teste não se aplica a ${list(r.skipped.map(s.L))}, que ${k.s(r.skipped.length, 'tem', 'têm')} apenas dois valores.`, `The test does not apply to ${list(r.skipped.map(s.L))}, which ${k.s(r.skipped.length, 'has', 'have')} only two values.`))
  tab(`${s.key}#1`, t('Teste de endogeneidade por cópula gaussiana', 'Gaussian copula endogeneity test'), t('Relação', 'Relationship'), [t('Coeficiente original', 'Original coefficient'), t('Coeficiente corrigido', 'Corrected coefficient'), t('Termo da cópula', 'Copula term'), ...limits(k), t('Valor-p', 'p-value')], r.single.map((p): Line => [arrow(p), p.original, p.corrected.original, { v: p.term.original, strong: found(p) }, p.term.low ?? null, p.term.high ?? null, { p: p.term.p ?? null }]), t('Um termo de cópula por vez. Intervalo e valor-p do termo da cópula.', 'One copula term at a time. Interval and p-value of the copula term.'))
}

export const pcm: Writer<Pcm> = (k, r, s) => {
  const { t, n, say, see, tab, pct, ref, explain } = k
  const route = (x: Pcm['routes'][number]) => `${s.L(x.from)} → ${s.L(x.via)} → ${s.L(x.to)}`
  const word = (v: number) => (v < 0 ? t('negativa: o mediador reduz a capacidade preditiva', 'negative: the mediator reduces predictive power') : v < 0.05 ? t('fraca', 'weak') : v <= 0.1 ? t('moderada', 'moderate') : t('forte', 'strong'))
  say(explain('mediatorGain'), t(`Valores de até 5% indicam contribuição fraca; de 5% a 10%, moderada; e acima de 10%, forte ${ref('danks2021')}.`, `Values up to 5% indicate a weak contribution; from 5% to 10%, moderate; and above 10%, strong ${ref('danks2021')}.`))
  say(t(`O erro foi medido pela raiz do erro quadrático médio (RMSE), em validação cruzada com ${n(r.folds)} partições e ${k.count(r.samples, 'repetição', 'repetições')} (semente ${r.seed}). As contribuições foram: ${r.routes.map((x) => `${route(x)}, ${pct(x.pcm)} (${word(x.pcm)})`).join('; ')} (${see(`${s.key}#1`)}).`, `The error was measured by the root mean square error (RMSE), in cross-validation with ${n(r.folds)} folds and ${k.count(r.samples, 'repetition', 'repetitions')} (seed ${r.seed}). The contributions were: ${r.routes.map((x) => `${route(x)}, ${pct(x.pcm)} (${word(x.pcm)})`).join('; ')} (${see(`${s.key}#1`)}).`),
    r.skipped ? t('Trajetos com constructos de ordem superior não foram avaliados.', 'Paths with higher-order constructs were not assessed.') : '')
  tab(`${s.key}#1`, t('Erro de predição sem e com o mediador', 'Prediction error without and with the mediator'), t('Trajeto', 'Path'), [t('Indicador', 'Indicator'), t('RMSE sem o mediador', 'RMSE without the mediator'), t('RMSE com o mediador', 'RMSE with the mediator'), 'PCM (%)'], r.routes.flatMap((x) => [...x.items.map((i): Line => [route(x), s.L(i.indicator), i.without, i.using, { v: (100 * (i.without - i.using)) / i.without, digits: 1 }]), [route(x), t('Total', 'Overall'), null, null, { v: 100 * x.pcm, digits: 1, strong: true }]]))
}

// ------------------------------------------------------- heterogeneidade não observada
type Segmented = { paths: [string, string][]; targets: string[]; segments: { n: number; r2: number[]; paths: number[] }[] }
const segmentTable = (k: Kit, key: string, title: string, r: Segmented, s: Subject, names: string[], whole?: { n: number; r2: number[]; paths: number[] }) => {
  const all = [...(whole ? [whole] : []), ...r.segments]
  k.tab(key, title, k.t('Estimativa', 'Estimate'), [...(whole ? [k.t('Amostra total', 'Full sample')] : []), ...names], [
    ...r.paths.map(([a, b], i): Line => [`${s.L(a)} → ${s.L(b)}`, ...all.map((x) => x.paths[i])]),
    ...r.targets.map((id, i): Line => [k.t(`R² de ${s.L(id)}`, `R² of ${s.L(id)}`), ...all.map((x) => x.r2[i])]),
    [k.t('Casos', 'Cases'), ...all.map((x) => ({ v: x.n, digits: 0 }))],
  ])
}
const segmentText = (k: Kit, r: Segmented, s: Subject, names: string[]) => {
  const { t, f, pct } = k
  return [
    t(`Os coeficientes por segmento foram: ${r.paths.map(([a, b], i) => `${s.L(a)} → ${s.L(b)}, ${r.segments.map((x) => f(x.paths[i])).join(' / ')}`).join('; ')} (na ordem ${names.join(' / ')}).`, `The coefficients by segment were: ${r.paths.map(([a, b], i) => `${s.L(a)} → ${s.L(b)}, ${r.segments.map((x) => f(x.paths[i])).join(' / ')}`).join('; ')} (in the order ${names.join(' / ')}).`),
    t(`O R² por segmento foi: ${r.targets.map((id, i) => `${s.L(id)}, ${r.segments.map((x) => pct(x.r2[i])).join(' / ')}`).join('; ')}.`, `The R² by segment was: ${r.targets.map((id, i) => `${s.L(id)}, ${r.segments.map((x) => pct(x.r2[i])).join(' / ')}`).join('; ')}.`),
  ]
}
const small = (k: Kit, r: Segmented & { minimum: number }, names: string[]) => { const v = r.segments.flatMap((x, i) => (x.n < r.minimum ? [`${names[i]} (n = ${k.n(x.n)})`] : [])); return v.length ? k.t(`${k.list(v)} ${k.s(v.length, 'tem', 'têm')} menos casos que o mínimo de ${k.n(r.minimum)} recomendado para o modelo, e os seus coeficientes não devem ser interpretados.`, `${k.list(v)} ${k.s(v.length, 'has', 'have')} fewer cases than the minimum of ${k.n(r.minimum)} recommended for the model, and its coefficients should not be interpreted.`) : '' }
const profileText = (k: Kit, r: Pick<Pos, 'profiles'>, key: string, names: string[]) => {
  const { t, f, tab, list, see } = k
  if (!r.profiles.length) return t('Não havia variáveis descritivas para caracterizar os segmentos.', 'There were no descriptive variables to characterize the segments.')
  tab(`${key}#who`, t('Associação das variáveis descritivas com os segmentos', 'Association of the descriptive variables with the segments'), t('Variável', 'Variable'), [t('V de Cramér', 'Cramér’s V'), ...names.map((x) => t(`${x}: categoria mais frequente`, `${x}: most frequent category`))], r.profiles.map((p): Line => [p.column, { v: p.v, digits: 2 }, ...p.share.map((v) => { const at = v.indexOf(Math.max(...v)); return `${p.names[at]} (${k.pct(v[at])})` })]))
  const good = r.profiles.filter((p) => p.v >= 0.3)
  return good.length ? t(`Entre as variáveis descritivas, ${list(good.map((p) => `${p.column} (V = ${f(p.v, 2)})`))} ${k.s(good.length, 'associou-se', 'associaram-se')} aos segmentos em magnitude ao menos moderada e ${k.s(good.length, 'é candidata', 'são candidatas')} a explicar a heterogeneidade (${see(`${key}#who`)}).`, `Among the descriptive variables, ${list(good.map((p) => `${p.column} (V = ${f(p.v, 2)})`))} ${k.s(good.length, 'was', 'were')} associated with the segments with at least moderate magnitude and ${k.s(good.length, 'is a candidate', 'are candidates')} to explain the heterogeneity (${see(`${key}#who`)}).`)
    : t(`Nenhuma variável descritiva associou-se aos segmentos em magnitude ao menos moderada (maior V = ${f(Math.max(...r.profiles.map((p) => p.v)), 2)}; ${see(`${key}#who`)}), o que limita a sua identificação prática.`, `No descriptive variable was associated with the segments with at least moderate magnitude (largest V = ${f(Math.max(...r.profiles.map((p) => p.v)), 2)}; ${see(`${key}#who`)}), which limits their practical identification.`)
}
const segmentNames = (k: Kit, v: unknown[]) => v.map((_, i) => k.t(`Segmento ${i + 1}`, `Segment ${i + 1}`))

export const pos: Writer<Pos> = (k, r, s) => {
  const { t, n, say, see, ref, explain, pct, list } = k
  const names = segmentNames(k, r.segments)
  say(r.method === 'rebus' ? t(`A segmentação usou o algoritmo REBUS-PLS ${ref('espositovinzi2008')}, que aloca cada caso ao modelo local ao qual se ajusta melhor, considerando os resíduos dos modelos de mensuração e estrutural.`, `The segmentation used the REBUS-PLS algorithm ${ref('espositovinzi2008')}, which assigns each case to the local model it fits best, considering the residuals of the measurement and structural models.`) : explain('pos'))
  say(t(`Estimaram-se ${n(r.segments.length)} segmentos com ${k.count(r.samples, 'inicialização', 'inicializações')} (semente ${r.seed})${r.failed ? `, das quais ${n(r.failed)} não tiveram solução` : ''}; a melhor solução foi obtida em ${n(r.same)} delas.`, `The procedure estimated ${n(r.segments.length)} segments with ${k.count(r.samples, 'start', 'starts')} (seed ${r.seed})${r.failed ? `, of which ${n(r.failed)} had no solution` : ''}; the best solution was reached in ${n(r.same)} of them.`),
    r.same < 2 ? t('Como apenas uma inicialização a alcançou, não se descarta um ótimo local.', 'As only one start reached it, a local optimum cannot be ruled out.') : '',
    t(`O número de casos é de ${list(names.map((x, i) => `${n(r.segments[i].n)} no ${x}`))}.`, `The number of cases is ${list(names.map((x, i) => `${n(r.segments[i].n)} in ${x}`))}.`), standard(k, r.plain), r.dropped ? t('Os termos de interação não foram considerados neste procedimento.', 'The interaction terms were not considered in this procedure.') : '')
  say(...segmentText(k, r, s, names), t(`Na amostra total, o R² foi: ${r.targets.map((id, i) => `${s.L(id)}, ${pct(r.whole.r2[i])}`).join('; ')} (${see(`${s.key}#1`)}).`, `In the full sample, the R² was: ${r.targets.map((id, i) => `${s.L(id)}, ${pct(r.whole.r2[i])}`).join('; ')} (${see(`${s.key}#1`)}).`), small(k, r, names))
  segmentTable(k, `${s.key}#1`, t('Coeficientes e R² por segmento', 'Coefficients and R² by segment'), r, s, names, { n: r.n, ...r.whole })
  say(profileText(k, r, s.key, names))
}
export const fimix: Writer<Fimix> = (k, r, s) => {
  const { t, n, f, say, see, tab, ref, explain } = k
  const keys = ['aic3', 'aic4', 'bic', 'caic', 'mdl5'] as const
  const label = { aic3: 'AIC3', aic4: 'AIC4', bic: 'BIC', caic: 'CAIC', mdl5: 'MDL5' }
  const least = (q: (typeof keys)[number]) => r.fits.reduce((a, b) => (b[q] < a[q] ? b : a)).k
  const one = r.chosen === 1
  const sol = r.fits.find((x) => x.k === r.chosen)
  const doubt: [string, string][] = [...(r.agree ? [] : [['os critérios de informação divergem', 'the information criteria diverge'] as [string, string]]), ...(sol?.entropy != null && sol.entropy <= 0.5 ? [['a separação entre os segmentos é insuficiente', 'the separation between the segments is insufficient'] as [string, string]] : [])]
  const names = segmentNames(k, r.segments)
  say(explain('fimix'), t(`O número de segmentos foi avaliado por critérios de informação. Quando o AIC3 e o CAIC indicam o mesmo número, esse resultado tende a ser correto ${ref('sarstedt2011')}. Valores de entropia acima de 0,50 indicam segmentos bem separados ${ref('hair2016fimix')}.`, `The number of segments was assessed by information criteria. When AIC3 and CAIC indicate the same number, this result tends to be correct ${ref('sarstedt2011')}. Entropy values above 0.50 indicate well-separated segments ${ref('hair2016fimix')}.`))
  say(t(`Estimaram-se soluções com ${n(Math.min(...r.fits.map((x) => x.k)))} a ${n(Math.max(...r.fits.map((x) => x.k)))} segmentos, com ${k.count(r.samples, 'inicialização', 'inicializações')} cada (semente ${r.seed}). O menor valor ocorreu em: ${keys.map((q) => `${label[q]}, ${k.count(least(q), 'segmento', 'segmentos')}`).join('; ')} (${see(`${s.key}#fit`)}).`, `Solutions with ${n(Math.min(...r.fits.map((x) => x.k)))} to ${n(Math.max(...r.fits.map((x) => x.k)))} segments were estimated, with ${k.count(r.samples, 'start', 'starts')} each (seed ${r.seed}). The lowest value occurred at: ${keys.map((q) => `${label[q]}, ${k.count(least(q), 'segment', 'segments')}`).join('; ')} (${see(`${s.key}#fit`)}).`), standard(k, r.plain),
    one ? r.agree ? t('O AIC3 e o CAIC concordaram em um único segmento, sem indicação de heterogeneidade não observada.', 'AIC3 and CAIC agreed on a single segment, with no indication of unobserved heterogeneity.') : t('Como o AIC3 e o CAIC divergiram, adotou-se o número indicado pelo BIC, de um segmento; a divergência não permite descartar heterogeneidade não observada.', 'As AIC3 and CAIC diverged, the number indicated by the BIC, one segment, was adopted; the divergence does not allow unobserved heterogeneity to be ruled out.')
      : t(`${r.agree ? 'O AIC3 e o CAIC concordaram em' : 'O AIC3 e o CAIC divergiram, e adotou-se o número indicado pelo BIC, de'} ${n(r.chosen)} segmentos${sol?.entropy == null ? '' : `, com entropia de ${f(sol.entropy, 2)}${sol.entropy <= 0.5 ? ', que indica separação insuficiente' : ''}`}. ${doubt.length ? `O resultado sugere heterogeneidade não observada, mas não é conclusivo, porque ${doubt.map((x) => x[0]).join(' e ')}. Se confirmada, os` : 'O resultado indica heterogeneidade não observada, e os'} coeficientes da amostra total podem não representar nenhum dos segmentos.`, `${r.agree ? 'AIC3 and CAIC agreed on' : 'AIC3 and CAIC diverged, and the number adopted was the one indicated by the BIC,'} ${n(r.chosen)} segments${sol?.entropy == null ? '' : `, with an entropy of ${f(sol.entropy, 2)}${sol.entropy <= 0.5 ? ', which indicates insufficient separation' : ''}`}. ${doubt.length ? `The result suggests unobserved heterogeneity but is not conclusive, because ${doubt.map((x) => x[1]).join(' and ')}. If confirmed, the` : 'The result indicates unobserved heterogeneity, and the'} coefficients of the full sample may not represent any of the segments.`))
  tab(`${s.key}#fit`, t('Critérios de informação por número de segmentos', 'Information criteria by number of segments'), t('Segmentos', 'Segments'), [...keys.map((q) => label[q]), t('Entropia', 'Entropy')], r.fits.map((x): Line => [String(x.k), ...keys.map((q) => ({ v: x[q], digits: 1, strong: least(q) === x.k })), x.entropy === null ? null : { v: x.entropy, digits: 2 }]), t('Em negrito, o menor valor de cada critério.', 'In bold, the lowest value of each criterion.'))
  if (one || r.segments.length < 2) return
  say(t(`As proporções estimadas dos segmentos são: ${names.map((x, i) => `${x}, ${k.pct(r.segments[i].share)}`).join('; ')}. Com cada caso atribuído ao segmento mais provável, o número de casos é de ${k.list(names.map((x, i) => `${n(r.segments[i].n)} no ${x}`))}.`, `The estimated proportions of the segments are: ${names.map((x, i) => `${x}, ${k.pct(r.segments[i].share)}`).join('; ')}. With each case assigned to the most likely segment, the number of cases is ${k.list(names.map((x, i) => `${n(r.segments[i].n)} in ${x}`))}.`), ...segmentText(k, r, s, names), small(k, r, names))
  segmentTable(k, `${s.key}#1`, t('Coeficientes e R² por segmento', 'Coefficients and R² by segment'), r, s, names)
  say(profileText(k, r, s.key, names))
}
export const tree: Writer<Tree> = (k, r, s) => {
  const { t, n, f, say, see, tab, explain, list, pv } = k
  const arrow = (i: number) => `${s.L(r.paths[i][0])} → ${s.L(r.paths[i][1])}`
  const all = t('amostra total', 'full sample')
  const side = (x: Tree['candidates'][number], i: 0 | 1) => `${list(x.sides[i])} (n = ${n(x.n[i])})`
  say(explain('tree'), t(`Os valores-p foram ajustados pela correção de Bonferroni para o número de divisões testadas em cada nó. A árvore teve profundidade máxima de ${n(r.depth)} e mínimo de ${n(r.least)} casos por grupo.`, `The p-values were adjusted by the Bonferroni correction for the number of splits tested at each node. The tree had a maximum depth of ${n(r.depth)} and a minimum of ${n(r.least)} cases per group.`), standard(k, r.plain), r.dropped ? t('Os termos de interação não foram considerados neste procedimento.', 'The interaction terms were not considered in this procedure.') : '')
  if (!r.splits.length) say(r.candidates.length ? t(`Nenhuma divisão foi significativa: não há evidência de que os coeficientes difiram segundo ${list(r.candidates.map((c) => c.column))} (${see(`${s.key}#all`)}).`, `No split was significant: there is no evidence that the coefficients differ by ${list(r.candidates.map((c) => c.column))} (${see(`${s.key}#all`)}).`) : t('Não havia variáveis descritivas com casos suficientes por categoria para formar divisões.', 'There were no descriptive variables with enough cases per category to form splits.'))
  else {
    say(...r.splits.map((x) => t(`${x.path.length ? `Em ${x.path.join(' e ')}` : `Na ${all}`}, a divisão por ${x.column} separou ${side(x, 0)} de ${side(x, 1)} (F = ${f(x.f, 2)}; ${pv(x.adjusted)}); o coeficiente que mais difere é o de ${arrow(x.arrow.index)}.`, `In ${x.path.length ? x.path.join(' and ') : `the ${all}`}, the split by ${x.column} separated ${side(x, 0)} from ${side(x, 1)} (F = ${f(x.f, 2)}; ${pv(x.adjusted)}); the coefficient that differs most is that of ${arrow(x.arrow.index)}.`)), t(`Formaram-se ${n(r.segments.length)} grupos (${see(`${s.key}#1`)}). A melhor divisão de cada variável consta ${see('@', `${s.key}#all`)}.`, `The procedure formed ${n(r.segments.length)} groups (${see(`${s.key}#1`)}). The best split of each variable is in ${see(`${s.key}#all`)}.`), small(k, r, r.segments.map((x) => x.name)),
      t('Como as divisões foram escolhidas nos mesmos dados, a diferença entre os grupos deve ser confirmada por análise multigrupo, com teste de invariância.', 'As the splits were chosen on the same data, the difference between the groups should be confirmed by multigroup analysis, with invariance testing.'))
    segmentTable(k, `${s.key}#1`, t('Coeficientes e R² por grupo da árvore', 'Coefficients and R² by tree group'), r, s, r.segments.map((x) => x.name), r.whole)
  }
  if (r.candidates.length) tab(`${s.key}#all`, t('Melhor divisão de cada variável na amostra total', 'Best split of each variable in the full sample'), t('Variável', 'Variable'), [t('Grupo 1', 'Group 1'), t('Grupo 2', 'Group 2'), 'F', t('Valor-p ajustado', 'Adjusted p-value')], r.candidates.map((x): Line => [x.column, side(x, 0), side(x, 1), { v: x.f, digits: 2 }, { p: x.adjusted }]))
}

export const curves: Writer<Curves> = (k, r, s) => {
  const { t, f, say, tab, pv, ref, explain, ci } = k
  const arrow = arrowOf(s)
  const bent = (p: Curves['paths'][number]) => (p.quadratic.p ?? 1) < 0.05
  const [yes, no] = [r.paths.filter(bent), r.paths.filter((p) => !bent(p))]
  const each = (p: Curves['paths'][number]) => t(`${arrow(p)} (coeficiente quadrático = ${f(p.quadratic.original)}; ${pv(p.quadratic.p)}; f² = ${f(p.f2)})`, `${arrow(p)} (quadratic coefficient = ${f(p.quadratic.original)}; ${pv(p.quadratic.p)}; f² = ${f(p.f2)})`)
  say(explain('square'), t(`Esse exame integra as verificações de robustez recomendadas para o modelo estrutural ${ref('sarstedt2020')}.`, `This examination is part of the robustness checks recommended for the structural model ${ref('sarstedt2020')}.`), draws(k, r, 'Cada relação foi testada separadamente', 'Each relationship was tested separately'), standard(k, r.plain))
  say(
    no.length ? t(`O termo quadrático não foi significativo em ${no.map(each).join('; ')}, o que sustenta a especificação linear ${yes.length ? 'dessas relações' : 'do modelo'}.`, `The quadratic term was not significant for ${no.map(each).join('; ')}, which supports the linear specification of ${yes.length ? 'these relationships' : 'the model'}.`) : '',
    ...yes.map((p) => t(`O termo quadrático foi significativo em ${each(p)}: ${p.turn !== null ? `a relação muda de sentido em cerca de ${f(p.turn, 2)} desvio-padrão de ${s.L(p.from)}` : `dentro do intervalo observado, a relação mantém o sentido, e a sua intensidade ${p.quadratic.original * p.straight > 0 ? 'aumenta' : 'diminui'} com ${s.L(p.from)}`}.`, `The quadratic term was significant for ${each(p)}: ${p.turn !== null ? `the relationship changes direction at about ${f(p.turn, 2)} standard deviations of ${s.L(p.from)}` : `within the observed range, the relationship keeps its direction, and its strength ${p.quadratic.original * p.straight > 0 ? 'increases' : 'decreases'} with ${s.L(p.from)}`}.`)),
    ...yes.filter((p) => p.quadratic.low != null && p.quadratic.high != null && p.quadratic.low <= 0 && p.quadratic.high >= 0).map((p) => t(`Em ${arrow(p)}, porém, o intervalo de confiança do termo (${ci(p.quadratic.low!, p.quadratic.high!)}) contém o zero, e a evidência de não linearidade é limítrofe.`, `For ${arrow(p)}, however, the confidence interval of the term (${ci(p.quadratic.low!, p.quadratic.high!)}) contains zero, and the evidence of nonlinearity is borderline.`)),
    yes.length && r.paths.length > 1 ? t(`Os ${r.paths.length} testes não foram ajustados para comparações múltiplas.`, `The ${r.paths.length} tests were not adjusted for multiple comparisons.`) : '',
    r.skipped.length ? t(`Não se aplica o teste a ${r.skipped.map(([a, b]) => arrow({ from: a, to: b })).join('; ')}, cujo preditor tem apenas dois valores.`, `The test does not apply to ${r.skipped.map(([a, b]) => arrow({ from: a, to: b })).join('; ')}, whose predictor has only two values.`) : '',
    k.where(t('Os resultados constam', 'The results are'), `${s.key}#1`),
  )
  tab(`${s.key}#1`, t('Teste de efeitos quadráticos', 'Test of quadratic effects'), t('Relação', 'Relationship'), [t('Linear (modelo linear)', 'Linear (linear model)'), t('Linear (modelo com termo quadrático)', 'Linear (model with quadratic term)'), t('Quadrático', 'Quadratic'), ...limits(k), t('Valor-p', 'p-value'), 'f²'], r.paths.map((p): Line => [arrow(p), p.straight, p.linear, { v: p.quadratic.original, strong: bent(p) }, p.quadratic.low ?? null, p.quadratic.high ?? null, { p: p.quadratic.p ?? null }, p.f2]), t('Intervalo e valor-p do termo quadrático.', 'Interval and p-value of the quadratic term.'))
  const drawn = yes.length ? yes : [...r.paths].sort((a, b) => Math.abs(b.quadratic.t ?? 0) - Math.abs(a.quadratic.t ?? 0)).slice(0, 1)
  k.figs(s.section, s.key, (i) => (drawn[i] ? t(`${arrow(drawn[i])}: ajuste linear e quadrático`, `${arrow(drawn[i])}: linear and quadratic fit`) : null), { curva: 'ajuste quadrático', reta: 'ajuste linear', curve: 'quadratic fit', 'straight line': 'linear fit', line: 'linear fit' })
}

export const models: Writer<Models> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, pv, ref, explain } = k
  const arrow = arrowOf(s)
  const table = r.outcomes.length > 0
  say(explain('bic'))
  if (table) say(t(`O modelo atual foi comparado com ${k.count(r.rivals.length, 'modelo rival', 'modelos rivais')} (${k.list(r.rivals.map((x) => `“${x.name}”`))}), todos estimados nos mesmos ${n(r.n)} casos. O BIC tem bom desempenho nessa escolha ${ref('sharma2019')}. Os pesos de Akaike expressam a verossimilhança relativa de cada modelo entre os comparados, e a sua distribuição por mais de um modelo indica incerteza na escolha ${ref('danks2020')}, que deve considerar também a teoria. A capacidade preditiva foi comparada pelo CVPAT ${ref('liengaard2021')}, com 10 partições e ${k.count(r.samples, 'repetição', 'repetições')} (semente ${r.seed}).`, `The current model was compared with ${k.count(r.rivals.length, 'rival model', 'rival models')} (${k.list(r.rivals.map((x) => `“${x.name}”`))}), all estimated on the same ${n(r.n)} cases. The BIC performs well in this choice ${ref('sharma2019')}. Akaike weights express the relative likelihood of each model among those compared, and their distribution over more than one model indicates uncertainty in the choice ${ref('danks2020')}, which should also consider theory. Predictive power was compared by the CVPAT ${ref('liengaard2021')}, with 10 folds and ${k.count(r.samples, 'repetition', 'repetitions')} (seed ${r.seed}).`))
  r.outcomes.forEach((o, i) => {
    const best = o.models.reduce((a, b) => ((b.bic ?? Infinity) < (a.bic ?? Infinity) ? b : a))
    const rest = o.models.slice(1).filter((m) => m.p !== null && m.loss !== null)
    say(
      t(`Para ${s.L(o.construct)}, o menor BIC foi o de “${best.name}” (BIC = ${f(best.bic, 1)}; peso de ${pct(best.bicWeight)}). Nos demais: ${o.models.filter((m) => m !== best).map((m) => `“${m.name}”, BIC = ${f(m.bic, 1)} e peso de ${pct(m.bicWeight)}`).join('; ')} (${see(`${s.key}#${i}`)}).`, `For ${s.L(o.construct)}, the lowest BIC was that of “${best.name}” (BIC = ${f(best.bic, 1)}; weight of ${pct(best.bicWeight)}). For the others: ${o.models.filter((m) => m !== best).map((m) => `“${m.name}”, BIC = ${f(m.bic, 1)} and weight of ${pct(m.bicWeight)}`).join('; ')} (${see(`${s.key}#${i}`)}).`),
      rest.length ? t(`Quanto à predição, em relação ao modelo atual: ${rest.map((m) => `“${m.name}”, ${m.p! < 0.05 ? (m.loss! < o.models[0].loss! ? 'erro significativamente menor' : 'erro significativamente maior') : 'sem diferença significativa'} (${pv(m.p)})`).join('; ')}.`, `Regarding prediction, relative to the current model: ${rest.map((m) => `“${m.name}”, ${m.p! < 0.05 ? (m.loss! < o.models[0].loss! ? 'significantly lower error' : 'significantly higher error') : 'no significant difference'} (${pv(m.p)})`).join('; ')}.`) : '',
    )
    tab(`${s.key}#${i}`, t(`Comparação dos modelos para ${s.L(o.construct)}`, `Model comparison for ${s.L(o.construct)}`), t('Modelo', 'Model'), [t('Preditores', 'Predictors'), t('R² ajustado', 'Adjusted R²'), 'AIC', 'BIC', t('Peso BIC (%)', 'BIC weight (%)'), t('Perda preditiva', 'Predictive loss'), t('Valor-p (CVPAT)', 'p-value (CVPAT)')], o.models.map((m): Line => [m.name, { v: m.predictors, digits: 0 }, m.r2adj, { v: m.aic, digits: 1 }, { v: m.bic, digits: 1, strong: m === best }, m.bicWeight === null ? null : { v: 100 * m.bicWeight, digits: 1 }, m.loss, { p: m.p }]), t('Em negrito, o menor BIC. O valor-p compara a perda preditiva com a do modelo atual.', 'In bold, the lowest BIC. The p-value compares predictive loss with that of the current model.'))
  })
  const q = r.search
  if (q) {
    const name = (c: (typeof q.changes)[number]) => t(`${c.kind === 'add' ? 'inclusão' : 'exclusão'} de ${arrow(c)}`, `${c.kind === 'add' ? 'inclusion' : 'exclusion'} of ${arrow(c)}`)
    const word = (g: number) => (g <= -10 ? t('muito forte', 'very strong') : g <= -6 ? t('forte', 'strong') : t('positiva', 'positive'))
    say(t(`Em caráter exploratório, avaliou-se o efeito de ${k.count(q.tried, 'alteração isolada', 'alterações isoladas')} do modelo sobre o BIC. Reduções de 2 a 6 constituem evidência positiva; de 6 a 10, forte; e acima de 10, muito forte ${ref('raftery1995')}.`, `On an exploratory basis, the effect of ${k.count(q.tried, 'single change', 'single changes')} to the model on the BIC was assessed. Reductions of 2 to 6 constitute positive evidence; from 6 to 10, strong; and above 10, very strong ${ref('raftery1995')}.`),
      q.changes.length ? t(`Reduziram o BIC em ao menos 2 unidades: ${q.changes.map((c) => `${name(c)} (ΔBIC = ${f(c.gain, 1)}; evidência ${word(c.gain)})`).join('; ')}. Modificações orientadas pelos dados podem refletir particularidades da amostra ${ref('maccallum1992')}; só se justificam com fundamento teórico e requerem confirmação em amostra independente.`, `The BIC was reduced by at least 2 units by: ${q.changes.map((c) => `${name(c)} (ΔBIC = ${f(c.gain, 1)}; ${word(c.gain)} evidence)`).join('; ')}. Data-driven modifications may reflect peculiarities of the sample ${ref('maccallum1992')}; they are justified only on theoretical grounds and require confirmation in an independent sample.`) : t('Nenhuma reduziu o BIC em 2 unidades ou mais.', 'None reduced the BIC by 2 units or more.'),
      q.reversible.length ? t(`${k.s(q.reversible.length, 'A relação', 'As relações')} ${q.reversible.map(([a, b]) => arrow({ from: a, to: b })).join('; ')} ${k.s(q.reversible.length, 'pode ser invertida', 'podem ser invertidas')} sem alterar o ajuste do modelo ${ref('lee1990')}; a sua direção se apoia, portanto, na teoria ou no delineamento, e não nos dados.`, `The ${k.s(q.reversible.length, 'relationship', 'relationships')} ${q.reversible.map(([a, b]) => arrow({ from: a, to: b })).join('; ')} can be reversed without changing the fit of the model ${ref('lee1990')}; ${k.s(q.reversible.length, 'its', 'their')} direction therefore rests on theory or design, not on the data.`) : '')
  }
}

// ------------------------------------------------------- necessidade e suficiência
export const nca: Writer<Nca> = (k, r, s) => {
  const { t, n, f, say, see, tab, pv, ref, explain } = k
  const arrow = arrowOf(s)
  type P = Nca['pairs'][number]
  const size = (d: number) => (d < 0.1 ? t('pequeno', 'small') : d < 0.3 ? t('médio', 'medium') : d < 0.5 ? t('grande', 'large') : t('muito grande', 'very large'))
  const each = (p: P) => t(`${arrow(p)} (d = ${k.near(p.ce.d, 0.1)}, efeito ${size(p.ce.d ?? 0)}; ${pv(p.ce.p)})`, `${arrow(p)} (d = ${k.near(p.ce.d, 0.1)}, ${size(p.ce.d ?? 0)} effect; ${pv(p.ce.p)})`)
  const direct = r.pairs.filter((p) => p.direct)
  const indirect = r.pairs.filter((p) => !p.direct)
  const split = (v: P[]) => [v.filter(isNecessary), v.filter((p) => !isNecessary(p) && (p.ce.p ?? 1) < 0.05), v.filter((p) => !isNecessary(p) && !((p.ce.p ?? 1) < 0.05))]
  const [yes, tiny, no] = split(direct)
  const differ = direct.filter((p) => p.cr.d !== null && p.cr.p !== null && isNecessary(p) !== (p.cr.d >= 0.1 && p.cr.p < 0.05))
  say(explain('nca'), t(`O tamanho do efeito (d) corresponde à proporção da área sem observações acima da linha-teto: valores abaixo de 0,1 são pequenos; de 0,1 a 0,3, médios; de 0,3 a 0,5, grandes; e a partir de 0,5, muito grandes ${ref('dul2016')}. A significância foi avaliada por teste de permutação ${ref('dul2020')}.`, `The effect size (d) corresponds to the proportion of the area without observations above the ceiling line: values below 0.1 are small; from 0.1 to 0.3, medium; from 0.3 to 0.5, large; and 0.5 or above, very large ${ref('dul2016')}. Significance was assessed by a permutation test ${ref('dul2020')}.`))
  say(t(`A análise usou os escores dos constructos, expressos em percentual da amplitude observada, com a linha-teto CE-FDH e ${n(r.samples)} permutações (semente ${r.seed}). Considerou-se necessária a condição com d a partir de 0,1 e p < 0,05, desde que haja sustentação teórica ${ref('richter2020')}.`, `The analysis used the construct scores, expressed as a percentage of the observed range, with the CE-FDH ceiling line and ${n(r.samples)} permutations (seed ${r.seed}). A condition was considered necessary with d of at least 0.1 and p < .05, provided there is theoretical support ${ref('richter2020')}.`))
  say(
    yes.length ? t(`Atenderam aos critérios de condição necessária: ${yes.map(each).join('; ')}.`, `The criteria for a necessary condition were met by: ${yes.map(each).join('; ')}.`) : t('Nenhuma relação direta atendeu aos critérios de condição necessária.', 'No direct relationship met the criteria for a necessary condition.'),
    tiny.length ? t(`Foi significativo, mas de magnitude pequena, o efeito em ${tiny.map(each).join('; ')}, o que não caracteriza condição necessária relevante.`, `The effect was significant but small in ${tiny.map(each).join('; ')}, which does not characterize a relevant necessary condition.`) : '',
    no.length ? t(`Não houve evidência de necessidade em ${no.map(each).join('; ')}.`, `There was no evidence of necessity in ${no.map(each).join('; ')}.`) : '',
    k.where(t('Os efeitos constam', 'The effects are'), `${s.key}#1`),
    differ.length ? t(`A conclusão muda com a linha-teto CR-FDH em ${differ.map((p) => `${arrow(p)} (d = ${f(p.cr.d)}; ${pv(p.cr.p)})`).join('; ')}, o que indica sensibilidade à forma do teto.`, `The conclusion changes with the CR-FDH ceiling line in ${differ.map((p) => `${arrow(p)} (d = ${f(p.cr.d)}; ${pv(p.cr.p)})`).join('; ')}, which indicates sensitivity to the shape of the ceiling.`) : t('A linha-teto CR-FDH levou às mesmas conclusões.', 'The CR-FDH ceiling line led to the same conclusions.'),
  )
  if (indirect.length) { const [a, b, c] = split(indirect); say(t(`Entre as relações apenas indiretas, ${a.length ? `atenderam aos critérios: ${a.map(each).join('; ')}` : 'nenhuma atendeu aos critérios'}${[...b, ...c].length && a.length ? `; e não atenderam: ${[...b, ...c].map(each).join('; ')}` : a.length ? '' : `: ${[...b, ...c].map(each).join('; ')}`}.`, `Among the relationships that are only indirect, ${a.length ? `the criteria were met by: ${a.map(each).join('; ')}` : 'none met the criteria'}${[...b, ...c].length && a.length ? `; and not met by: ${[...b, ...c].map(each).join('; ')}` : a.length ? '' : `: ${[...b, ...c].map(each).join('; ')}`}.`)) }
  tab(`${s.key}#1`, t('Tamanho do efeito de necessidade', 'Necessity effect size'), t('Condição → resultado', 'Condition → outcome'), [t('Relação', 'Relationship'), 'd (CE-FDH)', t('Valor-p', 'p-value'), 'd (CR-FDH)', t('Valor-p', 'p-value')], [...direct, ...indirect].map((p): Line => [arrow(p), p.direct ? t('direta', 'direct') : t('indireta', 'indirect'), { v: p.ce.d, strong: isNecessary(p) }, { p: p.ce.p }, p.cr.d, { p: p.cr.p }]), t('Em negrito, as condições que atendem aos critérios de necessidade.', 'In bold, the conditions that meet the necessity criteria.'))
  const targets = [...new Set(direct.map((p) => p.to))]
  const cell = (v: number | null): Value => (v === null ? 'NN' : v === BEYOND ? 'NA' : { v, digits: 1 })
  for (const to of targets) {
    const must = direct.filter((p) => p.to === to && isNecessary(p))
    if (!must.length) continue
    const at = (l: number) => LEVELS.indexOf(l)
    say(t(`Segundo a tabela de gargalos (${see(`${s.key}#b-${to}`)}), para que ${s.L(to)} atinja 50% da sua amplitude, os níveis mínimos das condições necessárias são: ${must.map((p) => { const x = p.ce.minimum[at(50)]; return `${s.L(p.from)}, ${x === null ? 'nenhum nível mínimo' : x === BEYOND ? 'nível acima do observado' : `ao menos ${f(x, 1)}%`}` }).join('; ')}. Para 100%: ${must.map((p) => { const x = p.ce.minimum[at(100)]; return `${s.L(p.from)}, ${x === null ? 'nenhum nível mínimo' : x === BEYOND ? 'nível acima do observado' : `ao menos ${f(x, 1)}%`}` }).join('; ')}.`, `According to the bottleneck table (${see(`${s.key}#b-${to}`)}), for ${s.L(to)} to reach 50% of its range, the minimum levels of the necessary conditions are: ${must.map((p) => { const x = p.ce.minimum[at(50)]; return `${s.L(p.from)}, ${x === null ? 'no minimum level' : x === BEYOND ? 'a level above the observed' : `at least ${f(x, 1)}%`}` }).join('; ')}. For 100%: ${must.map((p) => { const x = p.ce.minimum[at(100)]; return `${s.L(p.from)}, ${x === null ? 'no minimum level' : x === BEYOND ? 'a level above the observed' : `at least ${f(x, 1)}%`}` }).join('; ')}.`))
    tab(`${s.key}#b-${to}`, t(`Tabela de gargalos para ${s.L(to)} (CE-FDH)`, `Bottleneck table for ${s.L(to)} (CE-FDH)`), t(`${s.L(to)} (%)`, `${s.L(to)} (%)`), must.map((p) => `${s.L(p.from)} (%)`), LEVELS.map((l, i): Line => [String(l), ...must.map((p) => cell(p.ce.minimum[i]))]), t('Nível mínimo da condição para cada nível do resultado, em percentual da amplitude observada. NN: não necessária nesse nível; NA: acima do máximo observado.', 'Minimum level of the condition for each level of the outcome, as a percentage of the observed range. NN: not necessary at this level; NA: above the observed maximum.'))
  }
  const drawn = yes.length ? yes : [...direct].sort((a, b) => (b.ce.d ?? 0) - (a.ce.d ?? 0)).slice(0, 1)
  k.figs(s.section, s.key, (i) => (drawn[i] ? t(`${arrow(drawn[i])}: dispersão e linhas-teto`, `${arrow(drawn[i])}: scatter plot and ceiling lines`) : null), { 'teto em escada (CE-FDH)': 'CE-FDH', 'teto em reta (CR-FDH)': 'CR-FDH', 'stepped ceiling (CE-FDH)': 'CE-FDH', 'straight ceiling (CR-FDH)': 'CR-FDH' })
}
export const qca: Writer<Qca> = (k, r, s) => {
  const { t, n, f, say, see, tab, explain, list, pct } = k
  const out = s.L(r.outcome)
  const names = r.conditions.map(s.L)
  const text = (x: Recipe) => list(x.terms.flatMap((v, j) => (v === null ? [] : [v ? names[j] : t(`ausência de ${names[j]}`, `absence of ${names[j]}`)]))) || t('qualquer caso', 'any case')
  const kept = r.rows.reduce((a, x) => a + x.n, 0) / r.n
  const need = r.necessity.flatMap((x) => [...(x.present[0] > 0.9 && x.present[1] > 0.6 ? [t(`presença de ${s.L(x.id)} (consistência = ${f(x.present[0])}; cobertura = ${f(x.present[1])})`, `presence of ${s.L(x.id)} (consistency = ${f(x.present[0])}; coverage = ${f(x.present[1])})`)] : []), ...(x.absent[0] > 0.9 && x.absent[1] > 0.6 ? [t(`ausência de ${s.L(x.id)} (consistência = ${f(x.absent[0])}; cobertura = ${f(x.absent[1])})`, `absence of ${s.L(x.id)} (consistency = ${f(x.absent[0])}; coverage = ${f(x.absent[1])})`)] : [])])
  say(explain('qca'))
  say(t(`Os escores dos ${n(r.n)} casos foram calibrados em conjuntos difusos pelos percentis 95 (pertinência plena), 50 (ponto de máxima ambiguidade) e 5 (não pertinência plena); presença e ausência são, portanto, relativas a esta amostra. Seguindo ${k.inline('cangialosi2023')}, exigiram-se, de cada configuração, consistência de ao menos ${f(r.cut.consistency, 2)}, redução proporcional da inconsistência (PRI) de ao menos ${f(r.cut.pri, 2)} e ${n(r.cut.cases)} casos ou mais (${see(`${s.key}#truth`)}), o que manteve ${pct(kept)} dos casos.`, `The scores of the ${n(r.n)} cases were calibrated into fuzzy sets by the 95th (full membership), 50th (crossover point) and 5th (full non-membership) percentiles; presence and absence are therefore relative to this sample. Following ${k.inline('cangialosi2023')}, each configuration was required to have a consistency of at least ${f(r.cut.consistency, 2)}, a proportional reduction in inconsistency (PRI) of at least ${f(r.cut.pri, 2)} and ${n(r.cut.cases)} cases or more (${see(`${s.key}#truth`)}), which retained ${pct(kept)} of the cases.`), standard(k, r.plain), kept < 0.8 ? t('Essa proporção é inferior aos 80% recomendados.', 'This proportion is below the recommended 80%.') : '')
  say(need.length ? t(`Na análise de necessidade (consistência acima de 0,90 e cobertura acima de 0,60), destacaram-se, para a presença de ${out}: ${need.join('; ')} (${see(`${s.key}#need`)}).`, `In the necessity analysis (consistency above 0.90 and coverage above 0.60), the following stood out for the presence of ${out}: ${need.join('; ')} (${see(`${s.key}#need`)}).`) : t(`Nenhuma condição isolada foi necessária para a presença de ${out}, pelos critérios de consistência acima de 0,90 e cobertura acima de 0,60 (${see(`${s.key}#need`)}).`, `No single condition was necessary for the presence of ${out}, by the criteria of consistency above 0.90 and coverage above 0.60 (${see(`${s.key}#need`)}).`))
  const solution = (x: Qca['high'], high: boolean) => {
    const what = high ? t(`a presença de ${out}`, `the presence of ${out}`) : t(`a ausência de ${out}`, `the absence of ${out}`)
    const key = `${s.key}#${high ? 'high' : 'low'}`
    if (!x.recipes.length) { say(t(`Nenhuma configuração atingiu os critérios de suficiência para ${what}.`, `No configuration met the sufficiency criteria for ${what}.`)); return }
    say(t(`Para ${what}, ${k.count(x.recipes.length, 'configuração suficiente foi identificada', 'configurações suficientes foram identificadas')}: ${x.recipes.map((c, i) => `(${i + 1}) ${text(c)} (consistência = ${f(c.consistency)}; cobertura = ${f(c.coverage)}${x.recipes.length > 1 ? `; cobertura única = ${f(c.unique)}` : ''})`).join('; ')}. A solução tem consistência de ${f(x.consistency)} e cobertura de ${f(x.coverage)} (${see(key)}).`, `For ${what}, ${k.count(x.recipes.length, 'sufficient configuration was identified', 'sufficient configurations were identified')}: ${x.recipes.map((c, i) => `(${i + 1}) ${text(c)} (consistency = ${f(c.consistency)}; coverage = ${f(c.coverage)}${x.recipes.length > 1 ? `; unique coverage = ${f(c.unique)}` : ''})`).join('; ')}. The solution has a consistency of ${f(x.consistency)} and a coverage of ${f(x.coverage)} (${see(key)}).`))
    tab(key, high ? t(`Configurações suficientes para a presença de ${out}`, `Sufficient configurations for the presence of ${out}`) : t(`Configurações suficientes para a ausência de ${out}`, `Sufficient configurations for the absence of ${out}`), t('Configuração', 'Configuration'), [...names, t('Consistência', 'Consistency'), 'PRI', t('Cobertura', 'Coverage'), t('Cobertura única', 'Unique coverage')], [...x.recipes.map((c, i): Line => [String(i + 1), ...c.terms.map((v, j): Value => (v === null ? null : { v: `${v ? t('presente', 'present') : t('ausente', 'absent')}`, strong: c.core[j] })), c.consistency, c.pri, c.coverage, c.unique]), [t('Solução', 'Solution'), ...names.map(() => null), x.consistency, null, x.coverage, null]], t('Solução complexa. Em negrito, as condições centrais, presentes também na solução parcimoniosa; as demais são periféricas. Travessão: condição indiferente.', 'Complex solution. In bold, the core conditions, also present in the parsimonious solution; the others are peripheral. Dash: indifferent condition.'))
  }
  solution(r.high, true)
  solution(r.low, false)
  if (r.tied) say(t('Houve mais de uma solução mínima equivalente, e apresenta-se uma delas.', 'There was more than one equivalent minimal solution, and one of them is presented.'))
  tab(`${s.key}#need`, t(`Condições necessárias para a presença de ${out}`, `Necessary conditions for the presence of ${out}`), t('Condição', 'Condition'), [t('Presença: consistência', 'Presence: consistency'), t('Presença: cobertura', 'Presence: coverage'), t('Ausência: consistência', 'Absence: consistency'), t('Ausência: cobertura', 'Absence: coverage')], r.necessity.map((x): Line => [s.L(x.id), x.present[0], x.present[1], x.absent[0], x.absent[1]]))
  tab(`${s.key}#truth`, t('Tabela-verdade', 'Truth table'), t('Configuração', 'Configuration'), [...names, t('Casos', 'Cases'), t('Consistência', 'Consistency'), 'PRI', t(`Suficiente para ${out}`, `Sufficient for ${out}`)], r.rows.map((x, i): Line => [String(i + 1), ...names.map((_, j) => (x.bits & (1 << j) ? '1' : '0')), { v: x.n, digits: 0 }, x.consistency, x.pri, x.out ? t('sim', 'yes') : t('não', 'no')]), t('1: presença; 0: ausência.', '1: presence; 0: absence.'))
}

// ------------------------------------------------------------------ plausibilidade
export const plausibility: Writer<Plausibility> = (k, r, s) => {
  const { t, n, f, say, see, tab, ref, explain, inline } = k
  const change = (c: Change) => {
    const link = c.kind === 'path' ? `${s.L(c.from)} → ${s.L(c.to)}` : c.kind === 'covariance' ? `${s.L(c.from)} ↔ ${s.L(c.to)}` : t(`carga de ${s.L(c.to)} em ${s.L(c.from)}`, `loading of ${s.L(c.to)} on ${s.L(c.from)}`)
    return c.op === 'add' ? t(`inclusão: ${link}`, `added: ${link}`) : t(`retirada: ${link}`, `removed: ${link}`)
  }
  const name = (m: Neighbor) => (m.change ? change(m.change) : t('Modelo proposto', 'Proposed model'))
  const p = (v: number) => (v < 0.001 ? t('inferior a 0,001', 'below .001') : v > 0.999 ? t('superior a 0,999', 'above .999') : t(`de ${f(v)}`, `of ${f(v)}`))
  const rank = r.models.findIndex((m) => !m.change)
  const own = r.models[rank]
  const rival = r.models[rank ? 0 : 1]
  const gap = Math.abs(own.gap - rival.gap)
  const force = [t('fraca', 'weak'), t('positiva', 'positive'), t('forte', 'strong'), t('muito forte', 'very strong')][strength(gap)]
  say(explain('plausibility'))
  say(
    t(`${r.scope === 'measurement' ? 'O modelo de mensuração' : 'O modelo proposto'} foi comparado com ${k.count(r.models.length - 1, 'modelo vizinho', 'modelos vizinhos')}, estimados por máxima verossimilhança com ${n(r.n)} casos completos (${see(`${s.key}#near`)}).`, `${r.scope === 'measurement' ? 'The measurement model' : 'The proposed model'} was compared with ${k.count(r.models.length - 1, 'neighboring model', 'neighboring models')}, estimated by maximum likelihood with ${n(r.n)} complete cases (${see(`${s.key}#near`)}).`),
    r.failed ? t(`Por falta de convergência, ${r.failed === 1 ? 'desconsiderou-se' : 'desconsideraram-se'} ${k.count(r.failed, 'modelo vizinho', 'modelos vizinhos')}.`, `Because of non-convergence, ${k.count(r.failed, 'neighboring model was', 'neighboring models were')} disregarded.`) : '',
  )
  say(
    rank
      ? t(`Com probabilidades prévias iguais, o modelo proposto ocupou a posição ${rank + 1} entre ${n(r.models.length)}, com probabilidade posterior ${p(own.p)}. A maior probabilidade, ${p(rival.p)}, foi a do modelo com a seguinte alteração: ${name(rival)}.`, `With equal prior probabilities, the proposed model ranked ${rank + 1} out of ${n(r.models.length)}, with a posterior probability ${p(own.p)}. The highest probability, ${p(rival.p)}, was that of the model with the following change: ${name(rival)}.`)
      : t(`Com probabilidades prévias iguais, o modelo proposto apresentou a maior probabilidade posterior entre os ${n(r.models.length)} modelos, ${p(own.p)}; a segunda maior, ${p(rival.p)}, foi a do modelo com a seguinte alteração: ${name(rival)}.`, `With equal prior probabilities, the proposed model had the highest posterior probability among the ${n(r.models.length)} models, ${p(own.p)}; the second highest, ${p(rival.p)}, was that of the model with the following change: ${name(rival)}.`),
    t(`A diferença de BIC entre os dois, de ${f(gap, 1)}, corresponde a evidência ${force} ${ref('raftery1995')}.`, `The BIC difference between the two, of ${f(gap, 1)}, corresponds to ${force} evidence ${ref('raftery1995')}.`),
    t(`Ao atribuir aos vizinhos 0,8 da probabilidade prévia do modelo proposto, conforme ${inline('pesigan2026')}, a probabilidade posterior deste foi ${p(own.led).replace(/^de /, 'de ')}. Para que alcançasse ${k.pct(r.target, 0)}, a probabilidade prévia do modelo teria de ser ${p(r.needed)}.`, `When the neighbors were given 0.8 of the prior probability of the proposed model, following ${inline('pesigan2026')}, its posterior probability was ${p(own.led).replace(/^of /, '')}. For it to reach ${k.pct(r.target, 0)}, the prior probability of the model would have to be ${p(r.needed).replace(/^of /, '')}.`),
  )
  if (rank) say(t(`A existência de um concorrente mais provável não autoriza, por si só, a modificação do modelo, que requer fundamento teórico ${ref('maccallum1992')}.`, `The existence of a more probable competitor does not in itself authorize modifying the model, which requires theoretical grounds ${ref('maccallum1992')}.`))
  const top = r.models.slice(0, 10)
  const list = top.includes(own) ? top : [...top, own]
  tab(`${s.key}#near`, t('Probabilidade posterior dos modelos mais plausíveis', 'Posterior probability of the most plausible models'), t('Modelo', 'Model'), [t('Probabilidade posterior', 'Posterior probability'), 'ΔBIC', t('gl', 'df'), 'CFI', 'RMSEA', 'SRMR'],
    list.map((m): Line => [name(m), m.p, { v: m.gap, digits: 2 }, { v: m.df, digits: 0 }, m.cfi, m.rmsea, m.srmr]), t(`ΔBIC: diferença em relação ao modelo proposto; valores negativos favorecem a alternativa. gl: graus de liberdade.${r.models.length > list.length ? ` Apresentam-se ${n(list.length)} dos ${n(r.models.length)} modelos comparados.` : ''}`, `ΔBIC: difference from the proposed model; negative values favor the alternative. df: degrees of freedom.${r.models.length > list.length ? ` ${n(list.length)} of the ${n(r.models.length)} models compared are presented.` : ''}`))
}

// ------------------------------------------------------------------ covariâncias
export const cbsem: Writer<Cbsem> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pv, ref, explain, list, inline } = k
  const L = (id: string) => productItems(id)?.map(s.L).join(' × ') ?? s.L(id)
  const arrow = (p: { from: string; to: string }) => `${L(p.from)} → ${L(p.to)}`
  const pick = (kind: 'path' | 'load') => r.full.coefficients.flatMap((c, i) => (c.kind === kind ? [{ c, i }] : []))
  const [paths, loads] = [pick('path'), pick('load')]
  const x = r.full.fit
  const marks: [string, boolean][] = [['CFI', x.cfi >= 0.95], ['TLI', x.tli >= 0.95], ['RMSEA', x.rmsea <= 0.06], ['SRMR', x.srmr <= 0.08]]
  const [ok, off] = [marks.filter((m) => m[1]).map((m) => m[0]), marks.filter((m) => !m[1]).map((m) => m[0])]
  const fit = (q: typeof x) => `${stat.chi(q.chi2 / q.scaling, q.df, q.p)}; CFI = ${f(q.cfi)}; TLI = ${f(q.tli)}; RMSEA = ${f(q.rmsea)} (${t(`IC 90% [${f(q.rmseaLow)}; ${f(q.rmseaHigh)}]`, `90% CI [${f(q.rmseaLow)}, ${f(q.rmseaHigh)}]`)}); SRMR = ${f(q.srmr)}`
  say(explain('cbsem'))
  say(t(`O modelo foi estimado por máxima verossimilhança com ${n(r.full.n)} casos completos, e a estatística de teste e os erros-padrão são robustos à não normalidade ${ref('yuan2000')}.`, `The model was estimated by maximum likelihood with ${n(r.full.n)} complete cases, and the test statistic and standard errors are robust to non-normality ${ref('yuan2000')}.`),
    r.full.coefficients.some((c) => c.kind === 'load' && productItems(c.to)) ? t(`A interação foi especificada como constructo medido por produtos de indicadores pareados ${ref('marsh2004')}.`, `The interaction was specified as a construct measured by products of matched indicators ${ref('marsh2004')}.`) : '',
    r.full.improper.length ? t(`A solução é imprópria, com variância negativa ou correlação superior a 1 em ${r.full.improper.map((v) => v.split('|').map(L).join(t(' e ', ' and '))).join('; ')}, e as estimativas não devem ser interpretadas sem revisão da especificação.`, `The solution is improper, with a negative variance or a correlation above 1 in ${r.full.improper.map((v) => v.split('|').map(L).join(t(' e ', ' and '))).join('; ')}, and the estimates should not be interpreted without revising the specification.`) : '')
  say(
    r.same ? '' : t(`O modelo de mensuração (CFA) apresentou ${fit(r.measurement.fit)}.`, `The measurement model (CFA) had ${fit(r.measurement.fit)}.`),
    t(`O modelo ${r.same ? '' : 'completo '}apresentou ${fit(x)} (${see(`${s.key}#fit`)}).`, `The ${r.same ? '' : 'complete '}model had ${fit(x)} (${see(`${s.key}#fit`)}).`),
    t(`Pelas referências de ${inline('hu1999')} (CFI e TLI próximos de 0,95 ou superiores, RMSEA próximo de 0,06 ou inferior e SRMR próximo de 0,08 ou inferior), ${!off.length ? 'os quatro índices indicam bom ajuste' : ok.length ? `${list(ok)} ${k.s(ok.length, 'indica', 'indicam')} bom ajuste, e ${list(off)}, não` : 'nenhum índice indica bom ajuste'}.`, `By the reference values of ${inline('hu1999')} (CFI and TLI close to 0.95 or above, RMSEA close to 0.06 or below, and SRMR close to 0.08 or below), ${!off.length ? 'the four indices indicate good fit' : ok.length ? `${list(ok)} ${k.s(ok.length, 'indicates', 'indicate')} good fit, whereas ${list(off)} ${k.s(off.length, 'does', 'do')} not` : 'no index indicates good fit'}.`),
    r.difference ? t(`A diferença entre os dois modelos ${r.difference.p < 0.05 ? 'foi significativa' : 'não foi significativa'} (Δ${stat.chi(r.difference.chi2, r.difference.df, r.difference.p)}) ${ref('satorra2001')}${r.difference.p < 0.05 ? ', o que indica que as restrições do modelo estrutural pioram o ajuste' : ', o que sustenta as restrições do modelo estrutural'}.`, `The difference between the two models ${r.difference.p < 0.05 ? 'was significant' : 'was not significant'} (Δ${stat.chi(r.difference.chi2, r.difference.df, r.difference.p)}) ${ref('satorra2001')}${r.difference.p < 0.05 ? ', which indicates that the restrictions of the structural model worsen the fit' : ', which supports the restrictions of the structural model'}.`) : '',
    r.bootstrap ? t(`O teste de ajuste de Bollen-Stine, com ${n(r.bootstrap.samples)} subamostras${r.bootstrap.failed ? ` (${n(r.bootstrap.failed)} sem solução)` : ''}, resultou em ${pv(r.bootstrap.bollenStine)} ${ref('bollen1992')}.`, `The Bollen-Stine fit test, with ${n(r.bootstrap.samples)} subsamples${r.bootstrap.failed ? ` (${n(r.bootstrap.failed)} without a solution)` : ''}, resulted in ${pv(r.bootstrap.bollenStine)} ${ref('bollen1992')}.`) : '',
  )
  const sig = (p: number | null) => p !== null && p < 0.05
  if (paths.length) {
    const each = ({ c, i }: (typeof paths)[number]) => t(`${arrow(c)} (CB-SEM: β = ${f(c.standard)}; ${pv(c.p)}; PLS-SEM: β = ${f(r.pls[i])})`, `${arrow(c)} (CB-SEM: β = ${f(c.standard)}; ${pv(c.p)}; PLS-SEM: β = ${f(r.pls[i])})`)
    const [yes, no] = [paths.filter((p) => sig(p.c.p)), paths.filter((p) => !sig(p.c.p))]
    const flips = yes.filter(({ c, i }) => r.pls[i] !== null && Math.sign(r.pls[i]!) !== Math.sign(c.standard))
    say(yes.length ? t(`${k.s(yes.length, 'Foi significativa no CB-SEM a relação', 'Foram significativas no CB-SEM as relações')} ${yes.map(each).join('; ')}.`, `The following ${k.s(yes.length, 'relationship was', 'relationships were')} significant in CB-SEM: ${yes.map(each).join('; ')}.`) : '', no.length ? t(`${k.s(no.length, 'Não foi significativa a relação', 'Não foram significativas as relações')} ${no.map(each).join('; ')}.`, `The following ${k.s(no.length, 'was', 'were')} not significant: ${no.map(each).join('; ')}.`) : '',
      flips.length ? t(`Os dois métodos divergem quanto ao sinal em ${flips.map(({ c }) => arrow(c)).join('; ')}, o que recomenda examinar a colinearidade.`, `The two methods diverge as to the sign for ${flips.map(({ c }) => arrow(c)).join('; ')}, which recommends examining collinearity.`) : '',
      t('As magnitudes não são diretamente comparáveis, porque o PLS-SEM representa os constructos por compostos, e o CB-SEM, por fatores comuns livres de erro de medida.', 'The magnitudes are not directly comparable, because PLS-SEM represents the constructs by composites, and CB-SEM by common factors free of measurement error.'))
    const { steps, miiv, equations } = r.checks
    const [stepped, solved] = [steps.some((v) => v !== null), equations.length > 0]
    const strange = equations.filter((e) => e.sargan && e.sargan.p < 0.05)
    if (stepped || solved) say(t(`Como verificação de robustez, os coeficientes foram reestimados ${[...(stepped ? [`em duas etapas (SAM), procedimento que isola a mensuração de erros de especificação estrutural ${ref('rosseel2024')}`] : []), ...(solved ? [`por variáveis instrumentais implicadas pelo modelo (MIIV) ${ref('bollen1996')}`] : [])].join(' e ')} (${see(`${s.key}#path`)}).`, `As a robustness check, the coefficients were re-estimated ${[...(stepped ? [`in two steps (SAM), a procedure that isolates the measurement from structural misspecification ${ref('rosseel2024')}`] : []), ...(solved ? [`by model-implied instrumental variables (MIIV) ${ref('bollen1996')}`] : [])].join(' and ')} (${see(`${s.key}#path`)}).`),
      equations.some((e) => e.sargan) ? strange.length ? t(`O teste de Sargan rejeitou a validade dos instrumentos nas equações de ${list(strange.map((e) => `${L(e.to)} (${pv(e.sargan!.p)})`))}, indicação de erro de especificação.`, `Sargan’s test rejected the validity of the instruments in the equations of ${list(strange.map((e) => `${L(e.to)} (${pv(e.sargan!.p)})`))}, an indication of misspecification.`) : t('O teste de Sargan não rejeitou a validade dos instrumentos em nenhuma equação.', 'Sargan’s test did not reject the validity of the instruments in any equation.') : '')
    if (r.sparse) { const gone = r.sparse.paths.filter((p) => p.kept === 0); say(t(`Em caráter exploratório, a estimação penalizada por lasso adaptativo ${ref('jacobucci2016')} ${gone.length ? `fixou em zero ${gone.map(arrow).join('; ')}` : 'não eliminou nenhuma relação'} (BIC de ${f(r.sparse.bic.best, 1)}, ante ${f(r.sparse.bic.full, 1)} do modelo completo).`, `On an exploratory basis, estimation penalized by adaptive lasso ${ref('jacobucci2016')} ${gone.length ? `set to zero ${gone.map(arrow).join('; ')}` : 'did not eliminate any relationship'} (BIC of ${f(r.sparse.bic.best, 1)}, against ${f(r.sparse.bic.full, 1)} for the complete model).`)) }
    tab(`${s.key}#path`, t('Coeficientes de caminho padronizados por método', 'Standardized path coefficients by method'), t('Relação', 'Relationship'), ['PLS-SEM', 'CB-SEM', t('EP', 'SE'), t('Valor-p', 'p-value'), ...(r.bootstrap ? limits(k) : []), ...(stepped ? ['SAM'] : []), ...(solved ? ['MIIV'] : [])], paths.map(({ c, i }): Line => [arrow(c), r.pls[i], { v: c.standard, strong: sig(c.p) }, c.standardSe, { p: c.p }, ...(r.bootstrap ? r.bootstrap.limits[i] : []), ...(stepped ? [steps[i]] : []), ...(solved ? [miiv[i]] : [])]), t('EP: erro-padrão. Erro-padrão e valor-p referem-se ao CB-SEM.', 'SE: standard error. Standard error and p-value refer to CB-SEM.'))
  }
  // Com um único indicador, carga, AVE e confiabilidade são fixadas, e não estimadas.
  const many = (id: string) => loads.filter((q) => q.c.from === id).length > 1
  const factors = r.full.factors.filter((q) => many(q.id))
  const free = loads.filter((q) => many(q.c.from))
  const [weak, low] = [factors.filter((q) => q.ave < 0.5), factors.filter((q) => q.omega < 0.7)]
  if (factors.length) say(t(`No CB-SEM, as cargas padronizadas ${k.ranged(free.map((q) => q.c.standard))} (${see(`${s.key}#load`)}). A AVE ${k.ranged(factors.map((q) => q.ave), 3, true)}${weak.length ? `, inferior a 0,50 em ${list(weak.map((q) => L(q.id)))}` : ''}, e a confiabilidade composta ${k.ranged(factors.map((q) => q.omega), 3, true)}${low.length ? `, inferior a 0,70 em ${list(low.map((q) => L(q.id)))}` : ''}.`, `In CB-SEM, the standardized loadings ${k.ranged(free.map((q) => q.c.standard))} (${see(`${s.key}#load`)}). The AVE ${k.ranged(factors.map((q) => q.ave), 3, true)}${weak.length ? `, below 0.50 for ${list(weak.map((q) => L(q.id)))}` : ''}, and composite reliability ${k.ranged(factors.map((q) => q.omega), 3, true)}${low.length ? `, below 0.70 for ${list(low.map((q) => L(q.id)))}` : ''}.`))
  const top = r.full.suggestions.filter((q) => q.index > 3.84).slice(0, 5)
  if (off.length && top.length) say(t(`Os maiores índices de modificação referem-se a: ${top.map((q) => `${q.kind === 'load' ? `carga de ${L(q.to)} em ${L(q.from)}` : `covariância residual entre ${L(q.from)} e ${L(q.to)}`} (${f(q.index, 1)})`).join('; ')}. A sua inclusão só se justifica com fundamento teórico ${ref('maccallum1992')}.`, `The largest modification indices refer to: ${top.map((q) => `${q.kind === 'load' ? `loading of ${L(q.to)} on ${L(q.from)}` : `residual covariance between ${L(q.from)} and ${L(q.to)}`} (${f(q.index, 1)})`).join('; ')}. Their inclusion is justified only on theoretical grounds ${ref('maccallum1992')}.`))
  const cols = r.same ? [r.full] : [r.measurement, r.full]
  const row = (head: string, get: (q: typeof x) => Value): Line => [head, ...cols.map((c) => get(c.fit))]
  tab(`${s.key}#fit`, t('Índices de ajuste no CB-SEM', 'Fit indices in CB-SEM'), t('Índice', 'Index'), r.same ? [t('Modelo', 'Model')] : [t('Mensuração (CFA)', 'Measurement (CFA)'), t('Modelo completo', 'Complete model')], [row(t('χ² robusto', 'Robust χ²'), (q) => ({ v: q.chi2 / q.scaling, digits: 2 })), row(t('Graus de liberdade', 'Degrees of freedom'), (q) => ({ v: q.df, digits: 0 })), row(t('Valor-p', 'p-value'), (q) => ({ p: q.p })), row('CFI', (q) => q.cfi), row('TLI', (q) => q.tli), row('RMSEA', (q) => q.rmsea), row(t('RMSEA, IC 90% (inferior)', 'RMSEA, 90% CI (lower)'), (q) => q.rmseaLow), row(t('RMSEA, IC 90% (superior)', 'RMSEA, 90% CI (upper)'), (q) => q.rmseaHigh), row('SRMR', (q) => q.srmr), row('AIC', (q) => ({ v: q.aic, digits: 1 })), row('BIC', (q) => ({ v: q.bic, digits: 1 }))])
  tab(`${s.key}#load`, t('Cargas padronizadas por método', 'Standardized loadings by method'), t('Indicador', 'Indicator'), [t('Constructo', 'Construct'), 'PLS-SEM', 'CB-SEM', t('EP', 'SE'), t('Valor-p', 'p-value')], loads.map(({ c, i }): Line => [L(c.to), L(c.from), r.pls[i], c.standard, c.standardSe, { p: c.p }]), t('EP: erro-padrão. Erro-padrão e valor-p referem-se ao CB-SEM.', 'SE: standard error. Standard error and p-value refer to CB-SEM.'))
}
export const invariance: Writer<Invariance> = (k, r, s) => {
  const { t, n, f, say, pv, ref, explain, list } = k
  say(explain('invariance'))
  say(t(`Compararam-se os grupos “${r.a.name}” (n = ${n(r.a.n)}) e “${r.b.name}” (n = ${n(r.b.n)}) de ${r.column}, por análise fatorial confirmatória multigrupo.`, `The groups “${r.a.name}” (n = ${n(r.a.n)}) and “${r.b.name}” (n = ${n(r.b.n)}) of ${r.column} were compared by multigroup confirmatory factor analysis.`))
  const { reached, shape } = stepsText(k, r.steps, r.a.n + r.b.n, `${s.key}#1`)
  const failed = r.steps[reached + 1]
  const worst = failed ? r.worst.filter((w) => w.level === failed.level && w.index > 3.84) : []
  const compare = shape && reached >= 2
  say(
    worst.length ? t(`Os parâmetros cuja liberação mais melhoraria o ajuste, candidatos a uma solução de invariância parcial ${ref('putnick2016')}, foram: ${worst.map((w) => `${w.level === 'metric' ? 'carga' : 'intercepto'} de ${s.L(w.item)}, em ${s.L(w.factor)} (melhora de ${f(w.index, 1)} no χ²)`).join('; ')}.`, `The parameters whose release would most improve the fit, candidates for a partial invariance solution ${ref('putnick2016')}, were: ${worst.map((w) => `${w.level === 'metric' ? 'loading' : 'intercept'} of ${s.L(w.item)}, on ${s.L(w.factor)} (improvement of ${f(w.index, 1)} in χ²)`).join('; ')}.`) : '',
    !shape ? t('Como a estrutura fatorial comum não obteve ajuste adequado, a comparação entre os grupos não é interpretável.', 'As the common factor structure did not achieve an adequate fit, the comparison between the groups cannot be interpreted.')
      : reached === 0 ? t('Apenas a estrutura fatorial é comparável: não se devem comparar relações nem médias entre os grupos.', 'Only the factor structure is comparable: neither relationships nor means should be compared between the groups.')
        : reached === 1 ? t('As relações entre constructos podem ser comparadas entre os grupos, mas não as médias latentes.', 'Relationships between constructs can be compared between the groups, but latent means cannot.')
          : t('As relações entre constructos e as médias latentes podem ser comparadas entre os grupos.', 'Relationships between constructs and latent means can be compared between the groups.'),
    compare ? t(`Em desvios-padrão de “${r.a.name}”, as diferenças de média latente (“${r.b.name}” menos “${r.a.name}”) foram: ${r.means.map((m) => `${s.L(m.id)}, ${f(m.value)} (${pv(m.p)})`).join('; ')}.`, `In standard deviations of “${r.a.name}”, the latent mean differences (“${r.b.name}” minus “${r.a.name}”) were: ${r.means.map((m) => `${s.L(m.id)}, ${f(m.value)} (${pv(m.p)})`).join('; ')}.`) : '',
  )
  if (r.shifts?.length) {
    const big = r.shifts.filter((x) => !x.anchor).sort((a, b) => b.value - a.value)
    const anchors = r.shifts.filter((x) => x.anchor)
    say(shape ? '' : t('Com a mesma ressalva quanto ao ajuste, relata-se a não equivalência de cada item.', 'With the same caveat regarding fit, the nonequivalence of each item is reported.'), t(`O índice dMACS ${ref('nye2011')} expressa a diferença esperada na resposta ao item que se deve apenas ao grupo, em desvios-padrão do item. ${anchors.length ? `Com ${list(anchors.map((x) => s.L(x.item)))} como ${k.s(anchors.length, 'referência', 'referências')}, os valores` : 'Os valores'} foram: ${big.map((x) => `${s.L(x.item)}, ${f(x.value, 2)}`).join('; ')}.`, `The dMACS index ${ref('nye2011')} expresses the expected difference in the response to the item that is due to the group alone, in standard deviations of the item. ${anchors.length ? `With ${list(anchors.map((x) => s.L(x.item)))} as ${k.s(anchors.length, 'reference', 'references')}, the values` : 'The values'} were: ${big.map((x) => `${s.L(x.item)}, ${f(x.value, 2)}`).join('; ')}.`))
  }
}

// ---------------------------------------------------------- grupos e agrupamento
export const groups: Writer<Groups> = (k, r, s) => {
  const { t, n, f, say, see, tab, pv, explain, list } = k
  const arrow = arrowOf(s)
  const differ = r.constructs.filter((c) => !c.single && c.p < 0.05)
  const multi = r.constructs.filter((c) => !c.single)
  const single = r.constructs.filter((c) => c.single)
  const same = (c: Groups['constructs'][number]) => c.mean.p >= 0.05 && c.variance.p >= 0.05
  const full = !differ.length && r.constructs.every(same)
  // O nome do termo de moderação traz os dois constructos; basta um deles variar na composição.
  const doubtful = (p: { from: string; to: string }) => differ.some((c) => [p.from, p.to].some((id) => id === c.id || s.L(id).split(' × ').includes(s.L(c.id))))
  const fair = r.paths.filter((p) => !doubtful(p))
  const [yes, no] = [fair.filter((p) => p.permutation < 0.05), fair.filter((p) => p.permutation >= 0.05)]
  const each = (p: Groups['paths'][number]) => t(`${arrow(p)} (“${r.a.name}”: ${f(p.a)}; “${r.b.name}”: ${f(p.b)}; diferença = ${f(p.diff)}; ${pv(p.permutation)})`, `${arrow(p)} (“${r.a.name}”: ${f(p.a)}; “${r.b.name}”: ${f(p.b)}; difference = ${f(p.diff)}; ${pv(p.permutation)})`)
  say(explain('permutation'))
  say(t(`Compararam-se os grupos “${r.a.name}” (n = ${n(r.a.n)}) e “${r.b.name}” (n = ${n(r.b.n)}) de ${r.column}, com ${n(r.samples)} permutações (semente ${r.seed})${r.failed ? `, das quais ${n(r.failed)} não tiveram solução` : ''}. A invariância configural decorre do uso dos mesmos indicadores, do mesmo tratamento dos dados e do mesmo algoritmo nos dois grupos.`, `The groups “${r.a.name}” (n = ${n(r.a.n)}) and “${r.b.name}” (n = ${n(r.b.n)}) of ${r.column} were compared, with ${n(r.samples)} permutations (seed ${r.seed})${r.failed ? `, of which ${n(r.failed)} had no solution` : ''}. Configural invariance follows from the use of the same indicators, the same data treatment and the same algorithm in both groups.`))
  say(
    multi.length ? t(`Na avaliação da invariância composicional, a correlação c foi: ${multi.map((c) => `${s.L(c.id)}, ${f(c.c)} (quantil de 5% = ${f(c.bound)}; ${pv(c.p)})`).join('; ')} (${see(`${s.key}#1`)}).`, `In the assessment of compositional invariance, the correlation c was: ${multi.map((c) => `${s.L(c.id)}, ${f(c.c)} (5% quantile = ${f(c.bound)}; ${pv(c.p)})`).join('; ')} (${see(`${s.key}#1`)}).`) : '',
    single.length ? t(`Em ${list(single.map((c) => s.L(c.id)))}, de item único, a invariância composicional é satisfeita por definição.`, `For ${list(single.map((c) => s.L(c.id)))}, measured by a single item, compositional invariance holds by definition.`) : '',
    differ.length ? t(`A invariância composicional foi rejeitada em ${list(differ.map((c) => s.L(c.id)))}, e as relações que envolvem ${k.s(differ.length, 'esse constructo', 'esses constructos')} não são comparáveis entre os grupos.`, `Compositional invariance was rejected for ${list(differ.map((c) => s.L(c.id)))}, and the relationships involving ${k.s(differ.length, 'this construct', 'these constructs')} are not comparable between the groups.`)
      : full ? t('A invariância composicional não foi rejeitada, e as médias e variâncias também não diferiram: há invariância completa da mensuração, o que permite inclusive a análise conjunta dos grupos.', 'Compositional invariance was not rejected, and the means and variances did not differ either: there is full measurement invariance, which also allows the groups to be pooled.')
        : t(`A invariância composicional não foi rejeitada, mas houve diferença de média ou variância em ${list(r.constructs.filter((c) => !same(c)).map((c) => s.L(c.id)))}: há invariância parcial da mensuração, suficiente para comparar os coeficientes de caminho.`, `Compositional invariance was not rejected, but there was a difference in mean or variance for ${list(r.constructs.filter((c) => !same(c)).map((c) => s.L(c.id)))}: there is partial measurement invariance, sufficient to compare the path coefficients.`),
  )
  const clash = r.paths.filter((p) => new Set([p.permutation, p.mga, p.welch].map((v) => v < 0.05)).size > 1)
  say(
    yes.length ? t(`Diferiram significativamente entre os grupos os coeficientes de ${yes.map(each).join('; ')}.`, `The following coefficients differed significantly between the groups: ${yes.map(each).join('; ')}.`) : '',
    no.length ? t(`Não houve diferença significativa em ${no.map(each).join('; ')}.`, `There was no significant difference in ${no.map(each).join('; ')}.`) : '',
    k.where(t('Os coeficientes constam', 'The coefficients are'), `${s.key}#2`),
    fair.length > 1 ? t(`Os testes das ${n(r.paths.length)} relações não foram ajustados para comparações múltiplas.`, `The tests of the ${n(r.paths.length)} relationships were not adjusted for multiple comparisons.`) : '',
    clash.length ? t(`O teste de permutação, o PLS-MGA e o teste t de Welch não concordam em ${clash.map(arrow).join('; ')}, cuja diferença deve ser interpretada com cautela.`, `The permutation test, PLS-MGA and the Welch t-test do not agree for ${clash.map(arrow).join('; ')}, whose difference should be interpreted with caution.`) : t('O PLS-MGA e o teste t de Welch levaram às mesmas conclusões.', 'PLS-MGA and the Welch t-test led to the same conclusions.'),
    t(`O R² por grupo (${r.a.name} / ${r.b.name}) foi: ${r.r2.map((x) => `${s.L(x.id)}, ${f(x.a)} / ${f(x.b)}`).join('; ')}.`, `The R² by group (${r.a.name} / ${r.b.name}) was: ${r.r2.map((x) => `${s.L(x.id)}, ${f(x.a)} / ${f(x.b)}`).join('; ')}.`),
  )
  tab(`${s.key}#1`, t('Invariância da mensuração de compostos (MICOM)', 'Measurement invariance of composites (MICOM)'), t('Constructo', 'Construct'), [t('Correlação c', 'Correlation c'), t('Quantil de 5%', '5% quantile'), t('Valor-p de c', 'p-value of c'), t('Diferença de médias', 'Mean difference'), t('Valor-p (médias)', 'p-value (means)'), t('Diferença de variâncias (log)', 'Variance difference (log)'), t('Valor-p (variâncias)', 'p-value (variances)')], r.constructs.map((c): Line => [s.L(c.id), c.single ? null : c.c, c.single ? null : c.bound, c.single ? null : { p: c.p }, c.mean.value, { p: c.mean.p }, c.variance.value, { p: c.variance.p }]))
  tab(`${s.key}#2`, t('Diferença dos coeficientes de caminho entre os grupos', 'Difference in path coefficients between the groups'), t('Relação', 'Relationship'), [r.a.name, r.b.name, t('Diferença', 'Difference'), t('Valor-p (permutação)', 'p-value (permutation)'), t('Valor-p (PLS-MGA)', 'p-value (PLS-MGA)'), t('Valor-p (Welch)', 'p-value (Welch)')], r.paths.map((p): Line => [arrow(p), p.a, p.b, { v: p.diff, strong: !doubtful(p) && p.permutation < 0.05 }, { p: p.permutation }, { p: p.mga }, { p: p.welch }]), t('Valores-p bicaudais. Em negrito, as diferenças significativas entre relações comparáveis.', 'Two-tailed p-values. In bold, the significant differences between comparable relationships.'))
}
export const nested: Writer<Nested> = (k, r, s) => {
  const { t, n, f, say, tab, pct, pv, ci, ref, explain } = k
  const arrow = arrowOf(s)
  const each = (p: Nested['paths'][number]) => t(`${arrow(p)} (B = ${f(p.b)}; ${ci(p.low, p.high)}; ${pv(p.p)})`, `${arrow(p)} (B = ${f(p.b)}; ${ci(p.low, p.high)}; ${pv(p.p)})`)
  const [yes, no] = [r.paths.filter((p) => p.p < 0.05), r.paths.filter((p) => p.p >= 0.05)]
  const turned = r.paths.filter((p) => Math.abs(p.plain) > 1.96 * p.plainSe !== p.p < 0.05)
  const varies = r.paths.filter(changes)
  const shared = [...new Set(r.paths.filter((p) => p.shared).map((p) => s.L(p.from)))]
  say(explain('multilevel'))
  say(t(`Os ${n(r.n)} casos distribuem-se em ${n(r.groups)} grupos${r.column ? ` de ${r.column}` : ''}, com ${n(r.sizes[0])} a ${n(r.sizes[2])} casos por grupo${r.excluded ? `; ${k.count(r.excluded, 'caso foi excluído', 'casos foram excluídos')}` : ''}. Os escores foram obtidos pelo PLS-SEM com todos os casos, e cada equação estrutural foi reestimada com intercepto aleatório por grupo. Como os escores são tratados como conhecidos, a incerteza dos pesos não é incorporada aos erros-padrão.`, `The ${n(r.n)} cases are distributed across ${n(r.groups)} groups${r.column ? ` of ${r.column}` : ''}, with ${n(r.sizes[0])} to ${n(r.sizes[2])} cases per group${r.excluded ? `; ${k.count(r.excluded, 'case was', 'cases were')} excluded` : ''}. The scores were obtained by PLS-SEM with all cases, and each structural equation was re-estimated with a random intercept by group. As the scores are treated as known, the uncertainty of the weights is not incorporated into the standard errors.`), standard(k, r.consistent))
  say(t(`A correlação intraclasse foi: ${r.constructs.map((c) => `${s.L(c.id)}, ${pct(c.icc)} (efeito do delineamento = ${f(c.design, 2)}; ${pv(c.p)})`).join('; ')}.`, `The intraclass correlation was: ${r.constructs.map((c) => `${s.L(c.id)}, ${pct(c.icc)} (design effect = ${f(c.design, 2)}; ${pv(c.p)})`).join('; ')}.`))
  say(
    yes.length ? t(`Considerado o agrupamento, ${k.s(yes.length, 'foi significativa a relação', 'foram significativas as relações')} ${yes.map(each).join('; ')}.`, `Accounting for the clustering, the following ${k.s(yes.length, 'relationship was', 'relationships were')} significant: ${yes.map(each).join('; ')}.`) : '',
    no.length ? t(`${k.s(no.length, 'Não foi significativa a relação', 'Não foram significativas as relações')} ${no.map(each).join('; ')}.`, `The following ${k.s(no.length, 'was', 'were')} not significant: ${no.map(each).join('; ')}.`) : '',
    turned.length ? t(`Em relação à análise sem agrupamento, a conclusão muda em ${turned.map(arrow).join('; ')}.`, `Relative to the analysis without clustering, the conclusion changes for ${turned.map(arrow).join('; ')}.`) : t('Nenhuma conclusão muda em relação à análise sem agrupamento.', 'No conclusion changes relative to the analysis without clustering.'),
    varies.length ? t(`O coeficiente varia significativamente entre os grupos em ${varies.map((p) => `${arrow(p)} (DP = ${f(p.sd)}; ${pv(p.varies)})`).join('; ')}.`, `The coefficient varies significantly across groups for ${varies.map((p) => `${arrow(p)} (SD = ${f(p.sd)}; ${pv(p.varies)})`).join('; ')}.`) : r.paths.some((p) => Number.isFinite(p.varies)) ? t('Não há evidência de que algum coeficiente varie entre os grupos.', 'There is no evidence that any coefficient varies across groups.') : '',
    shared.length ? t(`A variação do coeficiente entre os grupos não foi examinada para ${k.list(shared)}, porque a medida é constante dentro de cada grupo.`, `The variation of the coefficient across groups was not examined for ${k.list(shared)}, because the measure is constant within each group.`) : '',
    k.where(t('Os resultados constam', 'The results are'), `${s.key}#1`),
  )
  if (r.missing) { const m = r.missing; const left = m.claims.filter((c) => c.p < 0.05); say(t(`O teste de separação dirigida ${ref('shipley2009')} examina as independências condicionais implicadas pelas relações ausentes do modelo. ${m.stat === null ? `Não houve teste global, porque ${n(m.skipped)} das independências não tiveram solução.` : `O teste global resultou em C de Fisher de ${f(m.stat, 2)} (gl = ${n(m.df)}; ${pv(m.p)}): o modelo ${m.p! < 0.05 ? 'é rejeitado, porque omite relações presentes nos dados' : 'não é rejeitado'}.`}${left.length ? ` Permaneceram associadas: ${left.map((c) => `${arrow(c)} (B = ${f(c.b)}; ${pv(c.p)})`).join('; ')}.` : ''}`, `The directed separation test ${ref('shipley2009')} examines the conditional independencies implied by the relationships absent from the model. ${m.stat === null ? `There was no global test, because ${n(m.skipped)} of the independencies had no solution.` : `The global test resulted in a Fisher’s C of ${f(m.stat, 2)} (df = ${n(m.df)}; ${pv(m.p)}): the model ${m.p! < 0.05 ? 'is rejected, because it omits relationships present in the data' : 'is not rejected'}.`}${left.length ? ` The following remained associated: ${left.map((c) => `${arrow(c)} (B = ${f(c.b)}; ${pv(c.p)})`).join('; ')}.` : ''}`)) }
  if (r.groups < 50) say(t(`Com menos de 50 grupos, os erros-padrão dos componentes de variância tendem a ser subestimados ${ref('maas2005')}.`, `With fewer than 50 groups, the standard errors of the variance components tend to be underestimated ${ref('maas2005')}.`))
  tab(`${s.key}#1`, t('Coeficientes com e sem o agrupamento', 'Coefficients with and without clustering'), t('Relação', 'Relationship'), [t('Sem agrupamento', 'Without clustering'), t('Com agrupamento', 'With clustering'), t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value'), t('DP entre grupos', 'SD across groups'), t('Valor-p do DP', 'p-value of the SD')], r.paths.map((p): Line => [arrow(p), p.plain, { v: p.b, strong: p.p < 0.05 }, p.se, p.low, p.high, { p: p.p }, Number.isFinite(p.sd) ? p.sd : null, Number.isFinite(p.varies) ? { p: p.varies } : null]), t('EP: erro-padrão; DP: desvio-padrão.', 'SE: standard error; SD: standard deviation.'))
}

export const simulation: Writer<Simulation> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, ref } = k
  const arrow = arrowOf(s)
  const own = Math.max(0, r.sizes.indexOf(r.n))
  /** Intervalo de 95% de uma proporção estimada nas amostras simuladas, no pior caso (0,5). */
  const margin = 196 * Math.sqrt(0.25 / r.samples)
  const enough = (p: Simulation['paths'][number]) => { const q = p.at.findLastIndex((a) => !(a.power >= 0.8)); return q + 1 < r.sizes.length ? r.sizes[q + 1] : null }
  const [tiny, real] = [r.paths.filter((p) => Math.abs(p.value) < 0.1), r.paths.filter((p) => Math.abs(p.value) >= 0.1)]
  const off = real.filter((p) => Math.abs(p.at[own].mean / p.value - 1) > 0.1)
  const poor = r.paths.filter((p) => p.at[own].coverage < 0.91 || p.at[own].coverage > 0.98)
  say(t(`O poder foi estimado por simulação de Monte Carlo ${ref('muthen2002')}: geraram-se ${n(r.samples)} amostras em cada tamanho (${k.list(r.sizes.map((x) => n(x)))} casos), a partir de uma população com ${r.strength === 100 ? 'os coeficientes estimados' : `coeficientes iguais a ${r.strength}% dos estimados`}, e cada uma foi submetida ao teste bicaudal a 5% por bootstrapping (semente ${r.seed}). Com esse número de amostras, a margem de erro da simulação para o poder é de até ${f(margin, 1)} pontos percentuais.`, `Power was estimated by Monte Carlo simulation ${ref('muthen2002')}: ${n(r.samples)} samples of each size (${k.list(r.sizes.map((x) => n(x)))} cases) were generated from a population with ${r.strength === 100 ? 'the estimated coefficients' : `coefficients equal to ${r.strength}% of those estimated`}, and each was submitted to the two-tailed test at 5% by bootstrapping (seed ${r.seed}). With this number of samples, the simulation margin of error for power is up to ${f(margin, 1)} percentage points.`))
  say(
    t(`O poder com ${n(r.sizes[own])} casos seria: ${r.paths.map((p) => `${arrow(p)}, ${pct(p.at[own].power, 0)} (coeficiente suposto = ${f(p.value)})`).join('; ')} (${see(`${s.key}#1`)}).`, `The power with ${n(r.sizes[own])} cases would be: ${r.paths.map((p) => `${arrow(p)}, ${pct(p.at[own].power, 0)} (assumed coefficient = ${f(p.value)})`).join('; ')} (${see(`${s.key}#1`)}).`),
    real.length ? t(`Entre os tamanhos simulados, o poder de 80% é atingido e mantido a partir de: ${real.map((p) => { const q = enough(p); return `${arrow(p)}, ${q === null ? `nenhum (até ${n(r.sizes.at(-1)!)} casos)` : `${n(q)} casos`}` }).join('; ')}.`, `Among the simulated sizes, a power of 80% is reached and maintained from: ${real.map((p) => { const q = enough(p); return `${arrow(p)}, ${q === null ? `none (up to ${n(r.sizes.at(-1)!)} cases)` : `${n(q)} cases`}` }).join('; ')}.`) : '',
    tiny.length ? t(`${tiny.map(arrow).join('; ')} ${k.s(tiny.length, 'tem', 'têm')} coeficiente inferior a 0,10, magnitude em geral sem relevância prática, e não ${k.s(tiny.length, 'foi considerado', 'foram considerados')} no planejamento da amostra.`, `${tiny.map(arrow).join('; ')} ${k.s(tiny.length, 'has', 'have')} a coefficient below 0.10, a magnitude generally of no practical relevance, and ${k.s(tiny.length, 'was', 'were')} not considered in sample planning.`) : '',
  )
  say(
    t('Segundo o mesmo critério, o viés relativo não deve exceder 10%, e a cobertura do intervalo de 95% deve situar-se entre 91% e 98%.', 'By the same criterion, relative bias should not exceed 10%, and the coverage of the 95% interval should be between 91% and 98%.'),
    off.length ? t(`Com ${n(r.sizes[own])} casos, o viés excede 10% em ${off.map((p) => `${arrow(p)} (${pct(p.at[own].mean / p.value - 1, 1)})`).join('; ')}.`, `With ${n(r.sizes[own])} cases, the bias exceeds 10% for ${off.map((p) => `${arrow(p)} (${pct(p.at[own].mean / p.value - 1, 1)})`).join('; ')}.`) : real.length ? t(`Com ${n(r.sizes[own])} casos, o viés não excede 10% em nenhuma relação de magnitude a partir de 0,10.`, `With ${n(r.sizes[own])} cases, the bias does not exceed 10% for any relationship with a magnitude of 0.10 or above.`) : '',
    poor.length ? t(`A cobertura ficou fora desse intervalo em ${poor.map((p) => `${arrow(p)} (${pct(p.at[own].coverage)})`).join('; ')}.`, `Coverage was outside this range for ${poor.map((p) => `${arrow(p)} (${pct(p.at[own].coverage)})`).join('; ')}.`) : t('A cobertura situou-se nesse intervalo em todas as relações.', 'Coverage was within this range for all relationships.'),
    r.failed.some((x) => x) ? t(`Não tiveram solução: ${r.sizes.map((x, i) => `${n(r.failed[i])} amostras de ${n(x)} casos`).join('; ')}.`, `No solution was obtained for: ${r.sizes.map((x, i) => `${n(r.failed[i])} samples of ${n(x)} cases`).join('; ')}.`) : '',
  )
  tab(`${s.key}#1`, t('Poder estatístico por tamanho da amostra (%)', 'Statistical power by sample size (%)'), t('Relação', 'Relationship'), [t('Coeficiente suposto', 'Assumed coefficient'), ...r.sizes.map((x) => `n = ${n(x)}`)], r.paths.map((p): Line => [arrow(p), p.value, ...p.at.map((a) => (Number.isFinite(a.power) ? { v: 100 * a.power, digits: 0, strong: a.power >= 0.8 } : null))]), t('Em negrito, poder a partir de 80%.', 'In bold, power of 80% or above.'))
  tab(`${s.key}#2`, t(`Viés e cobertura com ${n(r.sizes[own])} casos`, `Bias and coverage with ${n(r.sizes[own])} cases`), t('Relação', 'Relationship'), [t('Coeficiente suposto', 'Assumed coefficient'), t('Média das estimativas', 'Mean of the estimates'), t('Viés relativo (%)', 'Relative bias (%)'), t('Cobertura (%)', 'Coverage (%)')], r.paths.map((p): Line => { const a = p.at[own]; return [arrow(p), p.value, a.mean, Math.abs(p.value) < 0.1 ? null : { v: 100 * (a.mean / p.value - 1), digits: 1 }, { v: 100 * a.coverage, digits: 1 }] }), t('O viés relativo não é apresentado para coeficientes inferiores a 0,10.', 'Relative bias is not presented for coefficients below 0.10.'))
  k.figs(s.section, s.key, () => t('Poder estatístico em função do tamanho da amostra', 'Statistical power as a function of sample size'), { 'Pessoas na pesquisa': 'Tamanho da amostra', 'Chance de sair significativo (%)': 'Poder (%)', 'People in the study': 'Sample size', 'Chance of coming out significant (%)': 'Power (%)' })
}

// ------------------------------------------------- mapa de importância e desempenho
export const ipma: Writer<Estimate> = (k, e, s) => {
  const { t, f, say, see, tab, list } = k
  const m = e.ipma!
  const spec = s.spec!
  const at = (id: string) => e.ids.indexOf(id)
  const targets = e.ids.filter((id) => spec.paths.some(([, b]) => b === id))
  const finals = targets.filter((id) => !spec.paths.some(([a]) => a === id))
  const order = [...finals, ...targets.filter((id) => !finals.includes(id))]
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length
  const negative = spec.constructs.some((c) => c.items.some((x) => (m.itemWeights[e.indicators.indexOf(x)] ?? 0) < 0))
  if (negative) say(t('Como há indicadores com peso negativo, os escores de desempenho podem situar-se fora do intervalo de 0 a 100 e devem ser interpretados com cautela.', 'As there are indicators with a negative weight, the performance scores may fall outside the 0 to 100 range and should be interpreted with caution.'))
  const rowsOf = (to: string) => e.ids.flatMap((id) => { const [x, y] = [m.importance[at(id)][at(to)], m.performance[at(id)]]; return x === null || y === null || id === to ? [] : [{ id, x, y }] }).sort((a, b) => Math.abs(b.x) - Math.abs(a.x))
  const drawn: string[] = []
  const seen = (to: string) => see(`${s.key}#${to}`, ...(drawn.includes(to) ? [`${s.key}!${drawn.indexOf(to)}`] : []))
  for (const to of order) {
    const rows = rowsOf(to)
    if (!rows.length) continue
    const [up, down] = [rows.filter((r) => r.x > 0), rows.filter((r) => r.x < 0)]
    const cut = { x: mean(up.map((r) => r.x)), y: mean(up.map((r) => r.y)) }
    const first = up.length > 1 ? rows.filter((r) => r.x > 0 && r.x >= cut.x && r.y < cut.y) : []
    if (finals.includes(to) && rows.length > 1) drawn.push(to)
    say(rows.length === 1 ? t(`Para ${s.L(to)}, cujo desempenho atual é de ${f(m.performance[at(to)], 1)}, o único antecedente é ${s.L(rows[0].id)}, com importância de ${f(rows[0].x)} e desempenho de ${f(rows[0].y, 1)} (${seen(to)}).`, `For ${s.L(to)}, whose current performance is ${f(m.performance[at(to)], 1)}, the only antecedent is ${s.L(rows[0].id)}, with an importance of ${f(rows[0].x)} and a performance of ${f(rows[0].y, 1)} (${seen(to)}).`)
      : t(`Para ${s.L(to)}, cujo desempenho atual é de ${f(m.performance[at(to)], 1)}, a importância e o desempenho dos antecedentes são, nesta ordem: ${rows.map((r) => `${s.L(r.id)}, ${f(r.x)} e ${f(r.y, 1)}`).join('; ')} (${seen(to)}).`, `For ${s.L(to)}, whose current performance is ${f(m.performance[at(to)], 1)}, the importance and performance of the antecedents are, in this order: ${rows.map((r) => `${s.L(r.id)}, ${f(r.x)} and ${f(r.y, 1)}`).join('; ')} (${seen(to)}).`),
      rows.length < 2 ? t('Nessa condição, não há prioridades a estabelecer.', 'In this condition, there are no priorities to establish.')
        : first.length ? t(`${list(first.map((r) => s.L(r.id)))} ${k.s(first.length, 'combina', 'combinam')} importância igual ou superior à média (${f(cut.x)}) com desempenho inferior à média (${f(cut.y, 1)}) e ${k.s(first.length, 'constitui', 'constituem')}, por esse critério, prioridade de ação.`, `${list(first.map((r) => s.L(r.id)))} ${k.s(first.length, 'combines', 'combine')} importance equal to or above the mean (${f(cut.x)}) with performance below the mean (${f(cut.y, 1)}) and ${k.s(first.length, 'constitutes', 'constitute')}, by this criterion, a priority for action.`)
          : up.length > 1 ? t('Nenhum antecedente combina importância igual ou superior à média com desempenho inferior à média.', 'No antecedent combines importance equal to or above the mean with performance below the mean.') : '',
      rows.length < 2 || !down.length ? '' : !up.length ? t(`Todos os efeitos são negativos: o aumento dos antecedentes associa-se à redução de ${s.L(to)}. O critério de prioridade, formulado para elevar o constructo, não se aplica; se o objetivo for reduzi-lo, os antecedentes de maior efeito em valor absoluto são os mais relevantes.`, `All effects are negative: an increase in the antecedents is associated with a decrease in ${s.L(to)}. The priority criterion, formulated to raise the construct, does not apply; if the aim is to reduce it, the antecedents with the largest effect in absolute value are the most relevant.`)
        : t(`O efeito total estimado de ${list(down.map((r) => s.L(r.id)))} é negativo, isto é, o seu aumento associa-se à redução de ${s.L(to)}; por isso, ${k.s(down.length, 'esse antecedente não integra', 'esses antecedentes não integram')} o critério de prioridade nem as médias que o definem.`, `The estimated total effect of ${list(down.map((r) => s.L(r.id)))} is negative, that is, an increase is associated with a decrease in ${s.L(to)}; ${k.s(down.length, 'this antecedent is', 'these antecedents are')} therefore not considered in the priority criterion or in the means that define it.`))
    tab(`${s.key}#${to}`, t(`Importância e desempenho dos antecedentes de ${s.L(to)}`, `Importance and performance of the antecedents of ${s.L(to)}`), t('Constructo', 'Construct'), [t('Importância', 'Importance'), t('Desempenho', 'Performance')], rows.map((r): Line => [s.L(r.id), { v: r.x, strong: first.includes(r) }, { v: r.y, digits: 1 }]), t('Importância: efeito total não padronizado. Desempenho: média do escore em escala de 0 a 100.', 'Importance: unstandardized total effect. Performance: mean score on a 0 to 100 scale.') + (first.length ? t(' Em negrito, as prioridades.', ' In bold, the priorities.') : ''))
  }
  k.figs({ scatters: s.section.scatters }, s.key, (i) => (drawn[i] ? t(`Mapa de importância e desempenho para ${s.L(drawn[i])}`, `Importance-performance map for ${s.L(drawn[i])}`) : null))
}
