import { chiSquareUpper } from '../../core/distributions.ts'
import type { Dif } from '../../stats/dif.ts'
import { unsettled, type Items, type Types } from '../../stats/latent.ts'
import type { Estimate, Growth, Panel, PanelModel, Stability, TimeFit } from '../../stats/longitudinal.ts'
import type { Meta } from '../../stats/meta.ts'
import type { Multilevel, MultilevelTerm } from '../../stats/multilevel.ts'
import type { Dyads, Surface } from '../../stats/pairs.ts'
import type { Series } from '../../stats/series.ts'
import { holds, tolerated, type Step } from '../../analyses/invariance.ts'
import { stem } from '../../stats/longitudinal.report.ts'
import type { Kit, Line, Value } from './kit.ts'
import { cases, type Writer } from './writer.ts'

const limits = (k: Kit): [string, string] => [k.t('IC 95% (limite inferior)', '95% CI (lower limit)'), k.t('IC 95% (limite superior)', '95% CI (upper limit)')]
const Z = 1.959963984540054

// ----------------------------------------------------------- classes e perfis
export const types: Writer<Types> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, ref, explain, list } = k
  const klass = !!r.levels
  const one = r.chosen === 1
  const [what, whats] = klass ? [t('classe', 'class'), t('classes', 'classes')] : [t('perfil', 'profile'), t('perfis', 'profiles')]
  const name = (i: number) => `${what.charAt(0).toUpperCase()}${what.slice(1)} ${i + 1}`
  const best = r.fits.reduce((a, x) => (x.bic < a.bic ? x : a))
  const most = Math.max(...r.fits.map((x) => x.k))
  const chosen = r.fits.find((x) => x.k === r.chosen)
  say(explain(klass ? 'classes' : 'profiles'))
  say(
    t(`As variáveis indicadoras são ${list(r.names)}.`, `The indicator variables are ${list(r.names)}.`), cases(k, r.n, r.excluded),
    t(`Estimaram-se soluções com ${n(Math.min(...r.fits.map((x) => x.k)))} a ${n(most)} ${whats}, com ${n(r.samples)} inicializações aleatórias${klass ? '' : ` e variâncias ${r.own ? 'livres entre os perfis' : 'iguais entre os perfis'}`} (semente ${r.seed}). A comparação usou o critério de informação bayesiano (BIC), de melhor desempenho em estudos de simulação ${ref('nylund2007')} (${see(`${s.key}#fits`)}).`, `Solutions with ${n(Math.min(...r.fits.map((x) => x.k)))} to ${n(most)} ${whats} were estimated, with ${n(r.samples)} random starts${klass ? '' : ` and variances ${r.own ? 'free across profiles' : 'equal across profiles'}`} (seed ${r.seed}). The comparison used the Bayesian information criterion (BIC), which performed best in simulation studies ${ref('nylund2007')} (${see(`${s.key}#fits`)}).`),
  )
  say(
    one ? t(`O menor BIC correspondeu à solução de ${klass ? 'uma classe' : 'um perfil'}, sem evidência de subgrupos latentes nesses dados.`, `The lowest BIC corresponded to the one-${what} solution, with no evidence of latent subgroups in these data.`)
      : r.automatic || best.k === r.chosen ? t(`O menor BIC correspondeu à solução com ${n(r.chosen)} ${whats} (BIC = ${f(chosen?.bic, 1)}${chosen?.entropy == null ? '' : `; entropia = ${f(chosen.entropy, 2)}`}).`, `The lowest BIC corresponded to the solution with ${n(r.chosen)} ${whats} (BIC = ${f(chosen?.bic, 1)}${chosen?.entropy == null ? '' : `; entropy = ${f(chosen.entropy, 2)}`}).`)
        : t(`Adotou-se, por decisão prévia, a solução com ${n(r.chosen)} ${whats} (BIC = ${f(chosen?.bic, 1)}), embora o menor BIC corresponda à de ${n(best.k)} (BIC = ${f(best.bic, 1)}); a escolha requer justificativa teórica.`, `The solution with ${n(r.chosen)} ${whats} was adopted by prior decision (BIC = ${f(chosen?.bic, 1)}), although the lowest BIC corresponds to that with ${n(best.k)} (BIC = ${f(best.bic, 1)}); the choice requires theoretical justification.`),
    r.automatic && r.chosen === most && !one ? t('Como o BIC ainda decrescia no maior número testado, os dados podem refletir variação contínua, e não subgrupos distintos.', 'As the BIC was still decreasing at the largest number tested, the data may reflect continuous variation rather than distinct subgroups.') : '',
    !one ? r.repeated < 2 ? t('A melhor solução foi obtida em uma única inicialização, o que não descarta um ótimo local.', 'The best solution was reached from a single start, which does not rule out a local optimum.') : t(`A melhor solução foi replicada em ${n(r.repeated)} inicializações.`, `The best solution was replicated in ${n(r.repeated)} starts.`) : '',
  )
  tab(`${s.key}#fits`, t(`Comparação das soluções por número de ${whats}`, `Comparison of the solutions by number of ${whats}`), t('Número', 'Number'), [t('Log-verossimilhança', 'Log-likelihood'), t('Parâmetros', 'Parameters'), 'AIC', 'BIC', t('Entropia', 'Entropy'), t('Menor grupo (%)', 'Smallest group (%)')],
    r.fits.map((x): Line => [String(x.k), { v: x.logLik, digits: 1 }, { v: x.parameters, digits: 0 }, { v: x.aic, digits: 1 }, { v: x.bic, digits: 1, strong: x === best }, x.entropy === null ? null : { v: x.entropy, digits: 2 }, { v: 100 * x.smallest, digits: 1 }]), t('Em negrito, o menor BIC. Entropia próxima de 1 indica classificação nítida.', 'In bold, the lowest BIC. Entropy close to 1 indicates clear classification.'))
  if (one) return
  say(t(`A proporção estimada de cada ${what} é um parâmetro do modelo; o número de casos resulta da atribuição de cada um ${klass ? 'à classe mais provável' : 'ao perfil mais provável'} (${see(`${s.key}#own`)}).`, `The estimated proportion of each ${what} is a parameter of the model; the number of cases results from assigning each one to the most likely ${what} (${see(`${s.key}#own`)}).`))
  r.types.forEach((g, i) => {
    const head = t(`${name(i)} tem proporção estimada de ${pct(g.share)} e reúne ${n(g.n)} casos, com probabilidade média de classificação de ${f(r.certainty[i], 2)}.`, `${name(i)} has an estimated proportion of ${pct(g.share)} and comprises ${n(g.n)} cases, with a mean classification probability of ${f(r.certainty[i], 2)}.`)
    if (g.means) say(head, t(`As médias${i ? '' : ', seguidas do afastamento em relação à média geral em desvios-padrão,'} são: ${r.names.map((v, j) => `${v}, ${f(g.means![j], 2)} (${g.gaps![j] > 0 ? '+' : ''}${f(g.gaps![j], 2)})`).join('; ')}.`, `The means${i ? '' : ', followed by the deviation from the overall mean in standard deviations,'} are: ${r.names.map((v, j) => `${v}, ${f(g.means![j], 2)} (${g.gaps![j] > 0 ? '+' : ''}${f(g.gaps![j], 2)})`).join('; ')}.`))
    else say(head, t(`As respostas mais prováveis são: ${r.names.map((v, j) => { const a = g.answers![j], c = a.indexOf(Math.max(...a)); return `${v}, “${r.levels![j][c]}” (${pct(a[c])})` }).join('; ')}.`, `The most likely responses are: ${r.names.map((v, j) => { const a = g.answers![j], c = a.indexOf(Math.max(...a)); return `${v}, “${r.levels![j][c]}” (${pct(a[c])})` }).join('; ')}.`))
  })
  const [small, unsure] = [r.types.flatMap((g, i) => (g.share < 0.05 ? [name(i)] : [])), r.certainty.flatMap((v, i) => (v < 0.8 ? [name(i)] : []))]
  if (small.length || unsure.length) say(
    small.length ? t(`${list(small)} ${k.s(small.length, 'tem proporção estimada inferior', 'têm proporção estimada inferior')} a 5%, e a sua replicação em outras amostras é incerta.`, `${list(small)} ${k.s(small.length, 'has', 'have')} an estimated proportion below 5%, and replication in other samples is uncertain.`) : '',
    unsure.length ? t(`A probabilidade média de classificação foi inferior a 0,80 em ${list(unsure)}, o que indica atribuição imprecisa dos casos.`, `The mean classification probability was below 0.80 in ${list(unsure)}, which indicates imprecise assignment of cases.`) : '',
  )
  const heads = r.types.map((_, i) => name(i))
  if (klass) tab(`${s.key}#own`, t('Probabilidade de cada resposta por classe (%)', 'Probability of each response by class (%)'), t('Variável', 'Variable'), [t('Resposta', 'Response'), ...heads], r.names.flatMap((v, j) => r.levels![j].map((l, c): Line => [v, l, ...r.types.map((g) => ({ v: 100 * g.answers![j][c], digits: 1 }))])))
  else tab(`${s.key}#own`, t('Médias por perfil', 'Means by profile'), t('Variável', 'Variable'), heads, r.names.map((v, j): Line => [v, ...r.types.map((g) => ({ v: g.means![j], digits: 2 }))]))
  k.figs(s.section, s.key, () => t('Médias padronizadas por perfil', 'Standardized means by profile'), Object.fromEntries((s.section.scatters ?? []).flatMap((x) => (x.lines ?? []).map((l, i) => [l.name, name(i)]))))
  say(t(`Diferenças entre ${klass ? 'as classes' : 'os perfis'} nas próprias variáveis indicadoras decorrem do procedimento de formação dos grupos e não constituem evidência independente.`, `Differences between the ${whats} on the indicator variables themselves follow from the grouping procedure and do not constitute independent evidence.`))
}

// ----------------------------------------------------- teoria de resposta ao item
export const items: Writer<Items> = (k, r, s) => {
  const { t, f, say, see, tab, stat, ref, explain, list } = k
  const word = (a: number) => (a <= 0 ? t('negativa', 'negative') : a < 0.35 ? t('muito baixa', 'very low') : a < 0.65 ? t('baixa', 'low') : a < 1.35 ? t('moderada', 'moderate') : a < 1.7 ? t('alta', 'high') : t('muito alta', 'very high'))
  const free = r.items.filter(unsettled)
  const [back, weak, rare, linked] = [r.items.filter((i) => i.a <= 0 && !free.includes(i)), r.items.filter((i) => i.a > 0 && i.a < 0.65 && !free.includes(i)), r.items.filter((i) => i.count.some((c) => c < 5)), r.linked.filter((l) => l.value > l.limit)]
  const best = r.information.reduce((a, p) => (p[1] > a[1] ? p : a))
  const most = Math.max(...r.items.map((i) => i.b.length))
  /** "muito alta em v1 (2,10) e v3 (1,90); moderada em v2 (1,02)". */
  const levels = (of: (names: string) => string) => {
    const order = r.items.filter((i) => !free.includes(i)).sort((a, b) => b.a - a.a)
    return [...new Set(order.map((i) => word(i.a)))].map((w) => `${w}${of(list(order.filter((i) => word(i.a) === w).map((i) => `${i.name} (${f(i.a, 2)})`)))}`).join('; ')
  }
  say(explain(r.binary ? 'binary' : 'graded'))
  say(cases(k, r.n, r.excluded),
    r.comparison ? t(`O teste da razão de verossimilhança entre o modelo com discriminação comum e o modelo com discriminação própria de cada item ${r.comparison.p < 0.05 ? 'favoreceu o segundo' : 'não favoreceu o segundo'} (${stat.chi(r.comparison.stat, r.comparison.df, r.comparison.p)}); adotou-se o modelo com discriminação ${r.same ? 'comum' : 'própria'}.`, `The likelihood ratio test between the model with common discrimination and the model with item-specific discrimination ${r.comparison.p < 0.05 ? 'favored the latter' : 'did not favor the latter'} (${stat.chi(r.comparison.stat, r.comparison.df, r.comparison.p)}); the model with ${r.same ? 'common' : 'item-specific'} discrimination was adopted.`)
      : t(`Adotou-se o modelo com discriminação ${r.same ? 'comum a todos os itens' : 'própria de cada item'}.`, `The model with ${r.same ? 'discrimination common to all items' : 'item-specific discrimination'} was adopted.`))
  say(
    r.same ? t(`A discriminação comum foi de ${f(r.items[0].a, 2)}, nível classificado como ${word(r.items[0].a)} ${ref('baker2001')} (${see(`${s.key}#1`)}).`, `The common discrimination was ${f(r.items[0].a, 2)}, a level classified as ${word(r.items[0].a)} ${ref('baker2001')} (${see(`${s.key}#1`)}).`)
      : free.length === r.items.length ? '' : t(`Pelas faixas de ${k.inline('baker2001')}, a discriminação foi classificada como ${levels((x) => ` em ${x}`)} (${see(`${s.key}#1`)}).`, `By the ranges of ${k.inline('baker2001')}, discrimination was classified as ${levels((x) => ` for ${x}`)} (${see(`${s.key}#1`)}).`),
    free.length ? t(`A discriminação de ${list(free.map((i) => i.name))} não pôde ser estimada: a verossimilhança cresce sem alcançar um máximo, e o erro-padrão não existe ou é da ordem do próprio valor. A solução é degenerada, e os demais parâmetros, assim como a confiabilidade, não devem ser interpretados sem rever os itens ou ampliar a amostra.`, `The discrimination of ${list(free.map((i) => i.name))} could not be estimated: the likelihood grows without reaching a maximum, and the standard error does not exist or is of the order of the value itself. The solution is degenerate, and the other parameters, as well as the reliability, should not be interpreted without revising the items or enlarging the sample.`) : '',
    back.length ? t(`A discriminação negativa em ${list(back.map((i) => i.name))} sugere item redigido em sentido inverso e não recodificado.`, `The negative discrimination in ${list(back.map((i) => i.name))} suggests a reverse-worded item that was not recoded.`) : '',
    weak.length ? t(`${list(weak.map((i) => i.name))} ${k.s(weak.length, 'pouco diferencia', 'pouco diferenciam')} indivíduos com níveis distintos do traço.`, `${list(weak.map((i) => i.name))} ${k.s(weak.length, 'differentiates', 'differentiate')} poorly between individuals with different levels of the trait.`) : '',
  )
  if (r.binary) say(t(`Em ordem crescente de dificuldade, os itens são: ${[...r.items].sort((a, b) => a.b[0] - b.b[0]).map((i) => `${i.name} (${f(i.b[0], 2)})`).join('; ')}.`, `In increasing order of difficulty, the items are: ${[...r.items].sort((a, b) => a.b[0] - b.b[0]).map((i) => `${i.name} (${f(i.b[0], 2)})`).join('; ')}.`))
  else say(t(`Os limiares situaram-se entre ${f(Math.min(...r.items.flatMap((i) => i.b)), 2)} e ${f(Math.max(...r.items.flatMap((i) => i.b)), 2)}, na escala do traço latente, de média 0 e desvio-padrão 1.`, `The thresholds were between ${f(Math.min(...r.items.flatMap((i) => i.b)), 2)} and ${f(Math.max(...r.items.flatMap((i) => i.b)), 2)}, on the scale of the latent trait, with mean 0 and standard deviation 1.`))
  say(
    t(`A função de informação atinge o máximo em θ = ${f(best[0], 1)}, nível do traço em que a medida é mais precisa (${see(`${s.key}!0`)}). A confiabilidade empírica dos escores foi de ${f(r.reliability)}.`, `The information function peaks at θ = ${f(best[0], 1)}, the trait level at which measurement is most precise (${see(`${s.key}!0`)}). The empirical reliability of the scores was ${f(r.reliability)}.`),
    linked.length ? t(`A independência local foi questionada em ${linked.map((l) => `${l.a} e ${l.b}`).join('; ')}, cujos resíduos bivariados excedem o limite de 3,5 por combinação de respostas ${ref('rizopoulos2006')}.`, `Local independence was questioned for ${linked.map((l) => `${l.a} and ${l.b}`).join('; ')}, whose bivariate residuals exceed the limit of 3.5 per combination of responses ${ref('rizopoulos2006')}.`) : t(`Nenhum par de itens apresentou resíduo bivariado acima do limite de 3,5 por combinação de respostas ${ref('rizopoulos2006')}, resultado compatível com a independência local.`, `No pair of items had a bivariate residual above the limit of 3.5 per combination of responses ${ref('rizopoulos2006')}, a result compatible with local independence.`),
    rare.length ? t(`Há categorias com menos de cinco respostas em ${list(rare.map((i) => i.name))}, o que torna imprecisos os respectivos limiares.`, `There are categories with fewer than five responses in ${list(rare.map((i) => i.name))}, which makes the respective thresholds imprecise.`) : '',
  )
  tab(`${s.key}#1`, t('Parâmetros dos itens', 'Item parameters'), t('Item', 'Item'), [t('Discriminação (a)', 'Discrimination (a)'), t('EP', 'SE'), ...Array.from({ length: most }, (_, i) => (r.binary ? t('Dificuldade (b)', 'Difficulty (b)') : `b${i + 1}`))], r.items.map((i): Line => [i.name, { v: i.a, digits: 2 }, i.se >= 0 ? { v: i.se, digits: 2 } : null, ...Array.from({ length: most }, (_, c): Value => (i.b[c] === undefined ? null : { v: i.b[c], digits: 2 }))]), t(`EP: erro-padrão da discriminação.${r.binary ? '' : ' b1, b2, …: limiares entre as categorias.'}`, `SE: standard error of the discrimination.${r.binary ? '' : ' b1, b2, …: thresholds between the categories.'}`))
  k.figs(s.section, s.key, () => t('Função de informação do teste', 'Test information function'), { 'Quanto a pessoa tem do que se mede': 'Traço latente (θ)', [(s.section.scatters?.[0]?.x) ?? '']: t('Traço latente (θ)', 'Latent trait (θ)') })
}

// ------------------------------------------------ funcionamento diferencial do item
export const dif: Writer<Dif> = (k, r, s) => {
  const { t, n, f, say, see, tab, pv, ref, explain, list, inline } = k
  const names = r.groups.map((g) => g.name)
  const [bad, slight, fine] = [r.items.filter((i) => i.flagged), r.items.filter((i) => !i.flagged && i.holm < 0.05), r.items.filter((i) => i.holm >= 0.05)]
  const side = (i: Dif['items'][number]) => i.adjusted.map((v, j) => ({ v, name: names[j] })).sort((a, b) => b.v - a.v).map((x) => `${x.name}, ${f(x.v, 2)}`).join('; ')
  say(explain('dif'))
  say(cases(k, r.n, r.excluded), t(`Os grupos de ${r.group} são: ${r.groups.map((g) => `${g.name} (n = ${n(g.n)})`).join('; ')}.`, `The groups of ${r.group} are: ${r.groups.map((g) => `${g.name} (n = ${n(g.n)})`).join('; ')}.`),
    t(`Os valores-p foram ajustados pelo procedimento de ${inline('holm1979')}. A magnitude foi avaliada pelo acréscimo no pseudo-R² de Nagelkerke: abaixo de 0,035, desprezível; de 0,035 a 0,070, moderada; a partir de 0,070, elevada ${ref('jodoin2001')}. Considerou-se com DIF o item com teste significativo e magnitude ao menos moderada.`, `The p-values were adjusted by the procedure of ${inline('holm1979')}. Magnitude was assessed by the increase in Nagelkerke’s pseudo-R²: below 0.035, negligible; from 0.035 to 0.070, moderate; 0.070 or above, large ${ref('jodoin2001')}. An item was considered to show DIF when the test was significant and the magnitude at least moderate.`),
    r.removed.length ? t(`No processo de purificação, ${list(r.removed)} ${k.s(r.removed.length, 'foi retirado', 'foram retirados')} do escore usado como critério de equiparação.`, `In the purification process, ${list(r.removed)} ${k.s(r.removed.length, 'was', 'were')} removed from the score used as the matching criterion.`) : '')
  say(
    bad.length ? t(`${k.s(bad.length, 'Apresentou DIF', 'Apresentaram DIF')}: ${bad.map((i) => `${i.name} (ΔR² = ${f(i.effect)}, magnitude ${i.effect >= 0.07 ? 'elevada' : 'moderada'}; ${pv(i.holm)}; médias ajustadas pelo escore total: ${side(i)})`).join('; ')} (${see(`${s.key}#1`)}).`, `DIF was found for: ${bad.map((i) => `${i.name} (ΔR² = ${f(i.effect)}, ${i.effect >= 0.07 ? 'large' : 'moderate'} magnitude; ${pv(i.holm)}; means adjusted for the total score: ${side(i)})`).join('; ')} (${see(`${s.key}#1`)}).`) : t(`Nenhum item apresentou DIF de magnitude relevante (${see(`${s.key}#1`)}).`, `No item showed DIF of relevant magnitude (${see(`${s.key}#1`)}).`),
    slight.length ? t(`Em ${list(slight.map((i) => `${i.name} (ΔR² = ${f(i.effect)})`))}, a diferença foi estatisticamente significativa, mas de magnitude desprezível.`, `In ${list(slight.map((i) => `${i.name} (ΔR² = ${f(i.effect)})`))}, the difference was statistically significant but negligible in magnitude.`) : '',
    fine.length ? t(`Não se detectou diferença significativa em ${list(fine.map((i) => i.name))}.`, `No significant difference was detected in ${list(fine.map((i) => i.name))}.`) : '',
    r.failed.length ? t(`O modelo não convergiu para ${list(r.failed)}, que não ${k.s(r.failed.length, 'foi avaliado', 'foram avaliados')}.`, `The model did not converge for ${list(r.failed)}, which ${k.s(r.failed.length, 'was', 'were')} not assessed.`) : '',
    bad.length ? t(`Recomenda-se comparar os grupos também sem ${k.s(bad.length, 'esse item', 'esses itens')}, para verificar se a conclusão se mantém.`, `Comparing the groups also without ${k.s(bad.length, 'this item', 'these items')} is recommended, to verify whether the conclusion holds.`) : '',
    2 * bad.length > r.items.length ? t('Como a maioria dos itens apresentou DIF, o próprio escore de equiparação está comprometido, e os resultados devem ser interpretados com cautela.', 'As most items showed DIF, the matching score itself is compromised, and the results should be interpreted with caution.') : '',
  )
  if (r.aligned) {
    const a = r.aligned
    say(t(`Pelo método de alinhamento ${ref('asparouhov2014')}, que estima as médias latentes sem exigir invariância exata, e com ${names[0]} como referência (média 0), as médias foram: ${names.map((x, i) => `${x}, ${f(a.mean[i], 2)} (DP = ${f(a.sd[i], 2)})`).join('; ')}. Essas estimativas são descritivas, sem teste de diferença.`, `By the alignment method ${ref('asparouhov2014')}, which estimates latent means without requiring exact invariance, and with ${names[0]} as the reference (mean 0), the means were: ${names.map((x, i) => `${x}, ${f(a.mean[i], 2)} (SD = ${f(a.sd[i], 2)})`).join('; ')}. These estimates are descriptive, with no test of difference.`))
  }
  tab(`${s.key}#1`, t(`Funcionamento diferencial dos itens segundo ${r.group}`, `Differential item functioning by ${r.group}`), t('Item', 'Item'), ['χ²', t('gl', 'df'), t('Valor-p ajustado', 'Adjusted p-value'), 'ΔR²', t('p (uniforme)', 'p (uniform)'), t('p (não uniforme)', 'p (non-uniform)'), ...names.map((x) => t(`Média ajustada: ${x}`, `Adjusted mean: ${x}`))], r.items.map((i): Line => [i.name, { v: i.stat, digits: 2 }, { v: i.df, digits: 0 }, { p: i.holm }, { v: i.effect, strong: i.flagged }, { p: i.uniform }, { p: i.nonuniform }, ...i.adjusted.map((v) => ({ v, digits: 2 }))]), t('gl: graus de liberdade. Em negrito, os itens com DIF. Os valores-p dos testes uniforme e não uniforme não têm ajuste.', 'df: degrees of freedom. In bold, the items with DIF. The p-values of the uniform and non-uniform tests are unadjusted.'))
}

// ------------------------------------------------------------ modelos no tempo
const fitText = (k: Kit, x: TimeFit, what: string): string => {
  const { t, f, ref, stat } = k
  if (!x.df) return t(`${what} é saturado (nenhum grau de liberdade), e o seu ajuste não pode ser avaliado.`, `${what} is saturated (no degrees of freedom), and its fit cannot be assessed.`)
  const ok = x.cfi >= 0.95 && (x.df < 3 || x.rmsea <= 0.06)
  return [
    t(`${what} apresentou ${stat.chi(x.chi2, x.df, x.p)}, CFI = ${f(x.cfi)}, TLI = ${f(x.tli)} e RMSEA = ${f(x.rmsea)} (IC 90% [${f(x.low)}; ${f(x.high)}]).`, `${what} had ${stat.chi(x.chi2, x.df, x.p)}, CFI = ${f(x.cfi)}, TLI = ${f(x.tli)} and RMSEA = ${f(x.rmsea)} (90% CI [${f(x.low)}, ${f(x.high)}]).`),
    ok ? t(`O ajuste atende às referências de ${k.inline('hu1999')} (CFI próximo de 0,95 ou superior; RMSEA próximo de 0,06 ou inferior).`, `The fit meets the reference values of ${k.inline('hu1999')} (CFI close to 0.95 or above; RMSEA close to 0.06 or below).`) : t(`O ajuste não atende às referências de ${k.inline('hu1999')} (CFI próximo de 0,95 ou superior; RMSEA próximo de 0,06 ou inferior), e as estimativas devem ser interpretadas com cautela.`, `The fit does not meet the reference values of ${k.inline('hu1999')} (CFI close to 0.95 or above; RMSEA close to 0.06 or below), and the estimates should be interpreted with caution.`),
    x.df < 3 ? t(`Com menos de três graus de liberdade, o RMSEA tende a ser elevado mesmo em modelos corretos ${ref('kenny2015')} e não foi considerado nesse julgamento.`, `With fewer than three degrees of freedom, the RMSEA tends to be high even in correct models ${ref('kenny2015')} and was not considered in this judgment.`) : '',
  ].filter(Boolean).join(' ')
}
const est = (k: Kit, e: Estimate) => `${k.f(e.b)} (${k.ci(e.b - Z * e.se, e.b + Z * e.se)}; ${k.pv(e.p)})`
const fitRows = (k: Kit, key: string, models: { name: string; f: TimeFit }[]) => k.tab(key, k.t('Índices de ajuste', 'Fit indices'), k.t('Modelo', 'Model'), ['χ²', k.t('gl', 'df'), k.t('Valor-p', 'p-value'), 'CFI', 'TLI', 'RMSEA'], models.map(({ name, f }): Line => (f.df ? [name, { v: f.chi2, digits: 2 }, { v: f.df, digits: 0 }, { p: f.p }, f.cfi, f.tli, f.rmsea] : [name, null, { v: 0, digits: 0 }, null, null, null, null])), k.t('gl: graus de liberdade. Máxima verossimilhança com erros-padrão e estatística de teste robustos a não normalidade.', 'df: degrees of freedom. Maximum likelihood with standard errors and test statistic robust to non-normality.'))

export const growth: Writer<Growth> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pv, explain, list } = k
  const name = stem(r.waves)
  const [start, slope, bend] = r.parts
  const line = r.shape === 'line'
  const part = [t('Intercepto', 'Intercept'), line ? t('Inclinação', 'Slope') : t('Inclinação inicial', 'Initial slope'), t('Curvatura', 'Curvature')]
  const cond = r.covariates.length > 0
  say(explain('growth'))
  say(cases(k, r.n, r.excluded), t(`${name} foi medida em ${n(r.waves.length)} momentos (${list(r.waves)}), codificados como ${list(r.times.map((x) => f(x, Number.isInteger(x) ? 0 : 2)))}; o intercepto corresponde, portanto, a ${r.waves[0]}.`, `${name} was measured on ${n(r.waves.length)} occasions (${list(r.waves)}), coded as ${list(r.times.map((x) => f(x, Number.isInteger(x) ? 0 : 2)))}; the intercept therefore corresponds to ${r.waves[0]}.`),
    r.bend ? t(`A trajetória quadrática foi comparada com a linear pelo teste da diferença de qui-quadrado de ${k.inline('satorra2001')} (${stat.chi(r.bend.chi2, r.bend.df, r.bend.p)}), e adotou-se a ${line ? 'linear' : 'quadrática'}.`, `The quadratic trajectory was compared with the linear one by the chi-square difference test of ${k.inline('satorra2001')} (${stat.chi(r.bend.chi2, r.bend.df, r.bend.p)}), and the ${line ? 'linear' : 'quadratic'} trajectory was adopted.`) : t(`Adotou-se a trajetória ${line ? 'linear' : 'quadrática'}.`, `The ${line ? 'linear' : 'quadratic'} trajectory was adopted.`))
  say(fitText(k, r.fit, t(`O modelo ${line ? 'linear' : 'quadrático'}`, `The ${line ? 'linear' : 'quadratic'} model`)), r.improper ? t('A solução é imprópria, com variância estimada negativa, e os resultados são apenas indicativos.', 'The solution is improper, with a negative estimated variance, and the results are only indicative.') : '')
  say(
    t(`O nível médio inicial foi de ${est(k, start.mean)}, e a ${line ? 'mudança média por unidade de tempo' : 'inclinação média no início'}, de ${est(k, slope.mean)} (${see(`${s.key}#1`)}).`, `The mean initial level was ${est(k, start.mean)}, and the ${line ? 'mean change per unit of time' : 'mean initial slope'} was ${est(k, slope.mean)} (${see(`${s.key}#1`)}).`),
    line ? slope.mean.p < 0.05 ? t(`Em média, ${name} ${slope.mean.b > 0 ? 'aumentou' : 'diminuiu'} ao longo do período.`, `On average, ${name} ${slope.mean.b > 0 ? 'increased' : 'decreased'} over the period.`) : t(`Não há evidência de mudança média em ${name}.`, `There is no evidence of a mean change in ${name}.`)
      : t(`A curvatura média foi de ${est(k, bend!.mean)}${bend!.mean.p < 0.05 ? `, o que indica que a taxa de mudança ${bend!.mean.b > 0 ? 'aumenta' : 'diminui'} ao longo do tempo` : ', não significativa'}.`, `The mean curvature was ${est(k, bend!.mean)}${bend!.mean.p < 0.05 ? `, which indicates that the rate of change ${bend!.mean.b > 0 ? 'increases' : 'decreases'} over time` : ', not significant'}.`),
  )
  say(
    t(`A variância entre indivíduos${cond ? ', descontadas as covariáveis,' : ''} foi: ${r.parts.map((p, i) => `${part[i].toLowerCase()}, ${f(p.variance.b)} (${pv(p.variance.p)})`).join('; ')}.`, `The variance between individuals${cond ? ', net of the covariates,' : ''} was: ${r.parts.map((p, i) => `${part[i].toLowerCase()}, ${f(p.variance.b)} (${pv(p.variance.p)})`).join('; ')}.`),
    slope.variance.b > 0 && slope.variance.p < 0.05 ? t('Os indivíduos diferem, portanto, no ritmo de mudança.', 'Individuals therefore differ in their rate of change.') : t('Não há evidência de que os indivíduos difiram no ritmo de mudança.', 'There is no evidence that individuals differ in their rate of change.'),
    Number.isFinite(r.link.r) && Math.abs(r.link.r) <= 1 ? t(`A correlação entre o intercepto e a inclinação foi de ${f(r.link.r, 2)} (${pv(r.link.p)})${r.link.p < 0.05 ? `: níveis iniciais mais altos associam-se a inclinações ${r.link.b > 0 ? 'maiores' : 'menores'}` : ''}.`, `The correlation between intercept and slope was ${f(r.link.r, 2)} (${pv(r.link.p)})${r.link.p < 0.05 ? `: higher initial levels are associated with ${r.link.b > 0 ? 'larger' : 'smaller'} slopes` : ''}.`) : '',
  )
  if (cond) {
    say(...r.covariates.map((c) => t(`${c.name}: ${c.effects.map((e, i) => `efeito sobre ${['o intercepto', line ? 'a inclinação' : 'a inclinação inicial', 'a curvatura'][i]} de ${est(k, e)}`).join('; ')}.`, `${c.name}: ${c.effects.map((e, i) => `effect on the ${part[i].toLowerCase()} of ${est(k, e)}`).join('; ')}.`)))
    tab(`${s.key}#2`, t('Efeitos das covariáveis sobre a trajetória', 'Effects of the covariates on the trajectory'), t('Covariável', 'Covariate'), part.slice(0, r.parts.length).flatMap((x) => [x, t(`${x}: valor-p`, `${x}: p-value`)]), r.covariates.map((c): Line => [c.name, ...c.effects.flatMap((e): Value[] => [{ v: e.b, strong: e.p < 0.05 }, { p: e.p }])]))
  }
  tab(`${s.key}#1`, t('Parâmetros da curva de crescimento', 'Growth curve parameters'), t('Parâmetro', 'Parameter'), [t('Média', 'Mean'), t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value'), t('Variância', 'Variance'), t('Valor-p da variância', 'p-value of the variance')], r.parts.map((p, i): Line => [part[i], { v: p.mean.b, strong: p.mean.p < 0.05 }, p.mean.se, p.mean.b - Z * p.mean.se, p.mean.b + Z * p.mean.se, { p: p.mean.p }, p.variance.b, { p: p.variance.p }]), t('EP: erro-padrão.', 'SE: standard error.'))
  k.figs(s.section, s.key, () => t(`Trajetória média estimada e médias observadas de ${name}`, `Estimated mean trajectory and observed means of ${name}`))
}
export const panel: Writer<Panel> = (k, r, s) => {
  const { t, f, say, see, tab, stat, pv, ref, explain, list } = k
  const name = { x: stem(r.x), y: stem(r.y) }
  const main = r.within && !r.within.improper ? r.within : r.classic
  const random = main === r.within
  const unique = (m: PanelModel) => (m.same ? m.effects.filter((e) => e.wave === 1) : m.effects)
  type E = PanelModel['effects'][number]
  const size = (v: number) => { const a = Math.abs(v); return a >= 0.12 ? t('grande', 'large') : a >= 0.07 ? t('média', 'medium') : a >= 0.03 ? t('pequena', 'small') : t('muito pequena', 'very small') }
  const head = (e: E, same: boolean) => (same ? (e.from === e.to ? t(`Autorregressivo: ${name[e.from]}`, `Autoregressive: ${name[e.from]}`) : t(`Cruzado: ${name[e.from]} → ${name[e.to]}`, `Cross-lagged: ${name[e.from]} → ${name[e.to]}`)) : `${r[e.from][e.wave - 1]} → ${r[e.to][e.wave]}`)
  say(explain('panel'))
  say(cases(k, r.n, r.excluded), t(`${name.x} foi medida em ${list(r.x)}, e ${name.y}, em ${list(r.y)}.`, `${name.x} was measured in ${list(r.x)}, and ${name.y} in ${list(r.y)}.`),
    random ? t('Estimou-se o modelo com interceptos aleatórios (RI-CLPM), e os efeitos relatados referem-se a processos intraindividuais.', 'The model with random intercepts (RI-CLPM) was estimated, and the effects reported refer to within-person processes.')
      : r.x.length === 2 ? t('Com dois momentos, apenas o modelo clássico (CLPM) é identificado, e os seus efeitos combinam diferenças entre indivíduos e mudanças intraindividuais.', 'With two occasions, only the classic model (CLPM) is identified, and its effects combine between-person differences and within-person changes.')
        : t(`O modelo com interceptos aleatórios (RI-CLPM) ${r.within ? 'resultou em solução imprópria' : 'não convergiu'}; relata-se o modelo clássico (CLPM), cujos efeitos combinam diferenças entre indivíduos e mudanças intraindividuais.`, `The model with random intercepts (RI-CLPM) ${r.within ? 'resulted in an improper solution' : 'did not converge'}; the classic model (CLPM) is reported, whose effects combine between-person differences and within-person changes.`),
    main.equality ? t(`A igualdade dos efeitos entre os intervalos ${main.equality.p < 0.05 ? 'foi rejeitada' : 'não foi rejeitada'} (${stat.chi(main.equality.chi2, main.equality.df, main.equality.p)}), e os efeitos foram ${main.same ? 'fixados como iguais' : 'estimados livremente'}.`, `The equality of the effects across intervals ${main.equality.p < 0.05 ? 'was rejected' : 'was not rejected'} (${stat.chi(main.equality.chi2, main.equality.df, main.equality.p)}), and the effects were ${main.same ? 'constrained to be equal' : 'freely estimated'}.`) : '')
  say(fitText(k, main.fit, t('O modelo', 'The model')))
  const each = (e: E) => t(`${main.same ? '' : `${head(e, false)}: `}β = ${f(e.standard)}; ${pv(e.p)}${e.p < 0.05 && e.from !== e.to ? `; magnitude ${size(e.standard)}` : ''}`, `${main.same ? '' : `${head(e, false)}: `}β = ${f(e.standard)}; ${pv(e.p)}${e.p < 0.05 && e.from !== e.to ? `; ${size(e.standard)} magnitude` : ''}`)
  const crossed = (from: 'x' | 'y') => unique(main).filter((e) => e.from === from && e.to !== from)
  const auto = (v: 'x' | 'y') => unique(main).filter((e) => e.from === v && e.to === v)
  const word = (v: E[]) => (v.every((e) => e.p < 0.05) ? t('foi significativo', 'was significant') : v.some((e) => e.p < 0.05) ? t('foi significativo em parte dos intervalos', 'was significant in some of the intervals') : t('não foi significativo', 'was not significant'))
  say(...(['x', 'y'] as const).map((v) => { const o = v === 'x' ? 'y' : 'x'; return t(`O efeito cruzado de ${name[v]} em ${name[o]} no momento seguinte ${word(crossed(v))} (${crossed(v).map(each).join('; ')}).`, `The cross-lagged effect of ${name[v]} on ${name[o]} on the following occasion ${word(crossed(v))} (${crossed(v).map(each).join('; ')}).`) }),
    ...(['x', 'y'] as const).map((v) => t(`O efeito autorregressivo de ${name[v]} ${word(auto(v))} (${auto(v).map(each).join('; ')}).`, `The autoregressive effect of ${name[v]} ${word(auto(v))} (${auto(v).map(each).join('; ')}).`)),
    t(`A magnitude dos efeitos cruzados foi classificada pelos limites de 0,03, 0,07 e 0,12 ${ref('orth2024')} (${see(`${s.key}#1`)}).`, `The magnitude of the cross-lagged effects was classified by the thresholds of 0.03, 0.07 and 0.12 ${ref('orth2024')} (${see(`${s.key}#1`)}).`))
  const table = (key: string, m: PanelModel, title: string) => tab(key, title, t('Efeito', 'Effect'), ['β', 'B', t('EP', 'SE'), t('Valor-p', 'p-value')], unique(m).map((e): Line => [head(e, m.same), { v: Number.isFinite(e.standard) ? e.standard : null, strong: e.p < 0.05 }, e.b, e.se, { p: e.p }]), t(`β: coeficiente padronizado${m.same ? ' (primeiro intervalo)' : ''}; B: coeficiente não padronizado; EP: erro-padrão.`, `β: standardized coefficient${m.same ? ' (first interval)' : ''}; B: unstandardized coefficient; SE: standard error.`))
  table(`${s.key}#1`, main, random ? t('Efeitos do modelo com interceptos aleatórios (RI-CLPM)', 'Effects of the model with random intercepts (RI-CLPM)') : t('Efeitos do modelo clássico (CLPM)', 'Effects of the classic model (CLPM)'))
  if (r.within) {
    const other = random ? r.classic : r.within
    table(`${s.key}#2`, other, random ? t('Efeitos do modelo clássico (CLPM), para comparação', 'Effects of the classic model (CLPM), for comparison') : t('Efeitos do modelo com interceptos aleatórios (RI-CLPM), solução imprópria', 'Effects of the model with random intercepts (RI-CLPM), improper solution'))
  }
  fitRows(k, `${s.key}#3`, [...(r.within ? [{ name: 'RI-CLPM', f: r.within.fit }] : []), { name: 'CLPM', f: r.classic.fit }])
}
/** Passos da invariância, comuns ao tempo e aos grupos. */
export const stepNames = (t: Kit['t']) => ({ configural: t('configural', 'configural'), metric: t('métrica', 'metric'), scalar: t('escalar', 'scalar'), strict: t('estrita', 'strict') })
export const stepsText = (k: Kit, steps: Step[], size: number, key: string): { reached: number; shape: boolean } => {
  const { t, f, say, see, tab, ref, stat } = k
  const names = stepNames(t)
  const up = (v: string) => v.charAt(0).toUpperCase() + v.slice(1)
  const cut = tolerated(size)
  const shape = steps[0].cfi >= 0.95 && steps[0].rmsea <= 0.06
  const first = steps.findIndex((x) => !holds(x, size))
  const reached = first < 0 ? steps.length - 1 : first - 1
  say(
    t(`O modelo configural foi avaliado pelas referências de ${k.inline('hu1999')} (CFI próximo de 0,95 ou superior; RMSEA próximo de 0,06 ou inferior). Cada nível seguinte foi considerado sustentado quando o CFI não diminuiu mais que ${f(cut.cfi)} e o RMSEA não aumentou mais que ${f(cut.rmsea)} em relação ao anterior ${ref(size <= 300 ? 'chen2007' : 'cheung2002')}.`, `The configural model was assessed by the reference values of ${k.inline('hu1999')} (CFI close to 0.95 or above; RMSEA close to 0.06 or below). Each subsequent level was considered supported when the CFI did not decrease by more than ${f(cut.cfi)} and the RMSEA did not increase by more than ${f(cut.rmsea)} relative to the previous one ${ref(size <= 300 ? 'chen2007' : 'cheung2002')}.`),
    t(`O modelo configural apresentou ${stat.chi(steps[0].chi2, steps[0].df, chiSquareUpper(steps[0].chi2, steps[0].df))}, CFI = ${f(steps[0].cfi)} e RMSEA = ${f(steps[0].rmsea)}, ajuste ${shape ? 'adequado' : 'inferior ao recomendado, o que impede a interpretação dos níveis seguintes, relatados apenas para registro'} (${see(key)}).`, `The configural model had ${stat.chi(steps[0].chi2, steps[0].df, chiSquareUpper(steps[0].chi2, steps[0].df))}, CFI = ${f(steps[0].cfi)} and RMSEA = ${f(steps[0].rmsea)}, ${shape ? 'an adequate fit' : 'a fit below the recommended level, which prevents the interpretation of the subsequent levels, reported for the record only'} (${see(key)}).`),
    ...steps.slice(1).map((x, j) => {
      const i = j + 1
      const c = x.change!
      const text = `ΔCFI = ${f(c.cfi)}; ΔRMSEA = ${f(c.rmsea)}${Number.isFinite(c.p) ? `; Δ${stat.chi(c.chi2, c.df, c.p)}` : ''}`
      return i > reached + 1 ? t(`A invariância ${names[x.level]} não foi interpretada, porque o nível anterior não se sustentou.`, `${up(names[x.level])} invariance was not interpreted, because the previous level was not supported.`)
        : !shape ? t(`O nível ${names[x.level]} ${i <= reached ? 'atenderia' : 'não atenderia'} ao critério (${text}).`, `The ${names[x.level]} level ${i <= reached ? 'would' : 'would not'} meet the criterion (${text}).`)
        : t(`A invariância ${names[x.level]} ${i <= reached ? 'sustentou-se' : 'não se sustentou'} (${text}).`, `${up(names[x.level])} invariance ${i <= reached ? 'was supported' : 'was not supported'} (${text}).`)
    }),
  )
  tab(key, t('Testes de invariância da mensuração', 'Measurement invariance tests'), t('Nível', 'Level'), ['χ²', t('gl', 'df'), 'CFI', 'RMSEA', 'ΔCFI', 'ΔRMSEA', t('Valor-p de Δχ²', 'p-value of Δχ²')], steps.map((x): Line => [up(names[x.level]), { v: x.chi2, digits: 2 }, { v: x.df, digits: 0 }, x.cfi, x.rmsea, x.change?.cfi ?? null, x.change?.rmsea ?? null, x.change && Number.isFinite(x.change.p) ? { p: x.change.p } : null]), t('gl: graus de liberdade.', 'df: degrees of freedom.'))
  return { reached, shape }
}
export const stability: Writer<Stability> = (k, r, s) => {
  const { t, f, say, tab, ref, explain, list, n } = k
  const name = stem(r.waves[0])
  const at = (w: number) => t(`momento ${w + 1}`, `occasion ${w + 1}`)
  say(explain('invariance'))
  say(cases(k, r.n, r.excluded), t(`Os itens foram medidos em ${n(r.waves.length)} momentos: ${r.waves.map((w, i) => `${at(i)}, ${list(w)}`).join('; ')}.`, `The items were measured on ${n(r.waves.length)} occasions: ${r.waves.map((w, i) => `${at(i)}, ${list(w)}`).join('; ')}.`))
  const { reached, shape } = stepsText(k, r.steps, r.n, `${s.key}#1`)
  const failed = r.steps[reached + 1]
  const worst = failed ? r.worst.filter((w) => w.level === failed.level && w.index > 3.84) : []
  if (worst.length) say(t(`Os parâmetros cuja liberação mais melhoraria o ajuste, candidatos a uma solução de invariância parcial ${ref('putnick2016')}, foram: ${worst.map((w) => `${w.level === 'metric' ? 'carga' : 'intercepto'} de ${r.waves.map((x) => x[w.item]).join('/')} (melhora de ${f(w.index, 1)} no χ²)`).join('; ')}.`, `The parameters whose release would most improve the fit, candidates for a partial invariance solution ${ref('putnick2016')}, were: ${worst.map((w) => `${w.level === 'metric' ? 'loading' : 'intercept'} of ${r.waves.map((x) => x[w.item]).join('/')} (improvement of ${f(w.index, 1)} in χ²)`).join('; ')}.`))
  const compare = shape && reached >= 2
  say(
    !shape ? t('Como a estrutura fatorial comum não obteve ajuste adequado, as comparações ao longo do tempo não são interpretáveis.', 'As the common factor structure did not achieve an adequate fit, comparisons over time cannot be interpreted.')
      : reached === 0 ? t('Apenas a estrutura fatorial é comparável: não se devem comparar relações nem médias ao longo do tempo.', 'Only the factor structure is comparable: neither relationships nor means should be compared over time.')
        : reached === 1 ? t('As relações entre constructos podem ser comparadas ao longo do tempo, mas não as médias latentes.', 'Relationships between constructs can be compared over time, but latent means cannot.')
          : t('As relações entre constructos e as médias latentes podem ser comparadas ao longo do tempo.', 'Relationships between constructs and latent means can be compared over time.'),
    compare ? t(`Em desvios-padrão e em relação ao primeiro momento (média 0), as médias latentes de ${name} foram: ${r.means.map((m, i) => `${at(i + 1)}, ${est(k, m)}`).join('; ')}.`, `In standard deviations and relative to the first occasion (mean 0), the latent means of ${name} were: ${r.means.map((m, i) => `${at(i + 1)}, ${est(k, m)}`).join('; ')}.`) : '',
    compare ? t(`A correlação do constructo com o primeiro momento foi: ${r.correlations.map((v, i) => `${at(i + 1)}, ${f(v, 2)}`).join('; ')}.`, `The correlation of the construct with the first occasion was: ${r.correlations.map((v, i) => `${at(i + 1)}, ${f(v, 2)}`).join('; ')}.`) : '',
  )
  if (compare) tab(`${s.key}#2`, t('Médias latentes em relação ao primeiro momento', 'Latent means relative to the first occasion'), t('Momento', 'Occasion'), [t('Média', 'Mean'), t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value')], r.means.map((m, i): Line => [`${i + 2}`, { v: m.b, strong: m.p < 0.05 }, m.se, m.b - Z * m.se, m.b + Z * m.se, { p: m.p }]), t('EP: erro-padrão.', 'SE: standard error.'))
}

// ----------------------------------------------------------------- meta-análise
export const meta: Writer<Meta> = (k, r, s) => {
  const { t, f, say, see, tab, stat, pct, pv, ci, ref, explain, list } = k
  const m = r.random
  const sig = m.p < 0.05
  const near = r.i2 < 0.25 ? t('inferior a 25%, considerada baixa', 'below 25%, considered low') : r.i2 < 0.5 ? t('entre os valores de referência de heterogeneidade baixa (25%) e moderada (50%)', 'between the reference values for low (25%) and moderate (50%) heterogeneity') : r.i2 < 0.75 ? t('entre os valores de referência de heterogeneidade moderada (50%) e alta (75%)', 'between the reference values for moderate (50%) and high (75%) heterogeneity') : t('igual ou superior a 75%, considerada alta', '75% or above, considered high')
  const turn = r.without.filter((x) => (x.p < 0.05) !== sig || Math.sign(x.value) !== Math.sign(m.value))
  say(explain('meta'))
  say(
    t(`Foram combinados ${k.count(r.k, 'estudo', 'estudos')}${r.excluded ? `; ${k.count(r.excluded, 'linha foi excluída', 'linhas foram excluídas')} por falta de informação` : ''}. A variância entre estudos foi estimada por máxima verossimilhança restrita (REML), com o ajuste de Hartung-Knapp para o intervalo de confiança, de melhor desempenho com poucos estudos ${ref('inthout2014')}.`, `The synthesis combined ${k.count(r.k, 'study', 'studies')}${r.excluded ? `; ${k.count(r.excluded, 'row was', 'rows were')} excluded because of missing information` : ''}. The between-study variance was estimated by restricted maximum likelihood (REML), with the Hartung-Knapp adjustment for the confidence interval, which performs better with few studies ${ref('inthout2014')}.`),
    r.kind === 'r' ? t('As correlações foram combinadas após a transformação z de Fisher e reconvertidas à escala original.', 'The correlations were combined after Fisher’s z transformation and converted back to the original scale.') : '',
  )
  say(
    t(`O efeito médio estimado foi de ${f(m.value)} (${ci(m.low, m.high)}; ${pv(m.p)}), ${sig ? 'estatisticamente significativo' : 'não significativo'} (${see(`${s.key}!0`, `${s.key}#1`)}).`, `The estimated mean effect was ${f(m.value)} (${ci(m.low, m.high)}; ${pv(m.p)}), ${sig ? 'statistically significant' : 'not significant'} (${see(`${s.key}!0`, `${s.key}#1`)}).`),
    t(`O teste Q de Cochran ${r.q.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a homogeneidade (${stat.chi(r.q.stat, r.q.df, r.q.p).replace('χ²', 'Q')}). O I² foi de ${pct(r.i2)}, ${near} ${ref('higgins2003')}, e a variância entre estudos (τ²), de ${f(r.tau2)}.`, `Cochran’s Q test ${r.q.p < 0.05 ? 'rejected' : 'did not reject'} homogeneity (${stat.chi(r.q.stat, r.q.df, r.q.p).replace('χ²', 'Q')}). I² was ${pct(r.i2)}, ${near} ${ref('higgins2003')}, and the between-study variance (τ²) was ${f(r.tau2)}.`),
    r.prediction ? t(`O intervalo de predição de 95%, no qual se espera o efeito verdadeiro de um novo estudo, vai de ${f(r.prediction[0])} a ${f(r.prediction[1])}${sig && r.prediction[0] < 0 !== r.prediction[1] < 0 ? '; como contém zero, o efeito pode ser nulo ou de sinal oposto em um novo contexto' : ''}.`, `The 95% prediction interval, in which the true effect of a new study is expected, ranges from ${f(r.prediction[0])} to ${f(r.prediction[1])}${sig && r.prediction[0] < 0 !== r.prediction[1] < 0 ? '; as it contains zero, the effect may be null or of opposite sign in a new context' : ''}.`) : '',
  )
  say(
    r.without.length ? turn.length ? t(`Na análise de sensibilidade com exclusão de um estudo por vez, a conclusão mudou sem ${list(turn.map((x) => `${x.name} (${f(x.value)}; ${pv(x.p)})`))}.`, `In the leave-one-out sensitivity analysis, the conclusion changed without ${list(turn.map((x) => `${x.name} (${f(x.value)}; ${pv(x.p)})`))}.`) : t(`Na análise de sensibilidade com exclusão de um estudo por vez, o efeito variou de ${k.span(r.without.map((x) => x.value))}, e a conclusão não mudou.`, `In the leave-one-out sensitivity analysis, the effect ranged from ${k.span(r.without.map((x) => x.value))}, and the conclusion did not change.`) : '',
    r.egger ? t(`O teste de Egger para assimetria do gráfico de funil resultou em intercepto de ${f(r.egger.intercept, 2)} (${pv(r.egger.p)}); ${r.egger.p < 0.1 ? 'pelo critério usual de 0,10, há indicação de assimetria, que pode decorrer de viés de publicação ou de heterogeneidade' : 'pelo critério usual de 0,10, não há indicação de assimetria'} ${ref('egger1997')}.`, `Egger’s test for funnel plot asymmetry resulted in an intercept of ${f(r.egger.intercept, 2)} (${pv(r.egger.p)}); ${r.egger.p < 0.1 ? 'by the usual criterion of 0.10, there is an indication of asymmetry, which may result from publication bias or heterogeneity' : 'by the usual criterion of 0.10, there is no indication of asymmetry'} ${ref('egger1997')}.`) : '',
    r.k < 10 ? t('Com menos de dez estudos, o exame da assimetria tem baixo poder.', 'With fewer than ten studies, the examination of asymmetry has low power.') : '',
  )
  tab(`${s.key}#1`, t('Efeito de cada estudo e efeitos combinados', 'Effect of each study and combined effects'), t('Estudo', 'Study'), [t('Efeito', 'Effect'), ...limits(k), t('Peso (%)', 'Weight (%)'), t('Valor-p', 'p-value')], [...r.studies.map((x): Line => [x.name, x.y, x.low, x.high, { v: 100 * x.weight, digits: 1 }, null]), [t('Efeitos aleatórios', 'Random effects'), { v: m.value, strong: true }, m.low, m.high, null, { p: m.p }], [t('Efeito comum', 'Common effect'), r.fixed.value, r.fixed.low, r.fixed.high, null, { p: r.fixed.p }]], t('Pesos do modelo de efeitos aleatórios.', 'Weights of the random-effects model.'))
  k.figs(s.section, s.key, (i) => (i ? t('Gráfico de funil', 'Funnel plot') : t('Efeito de cada estudo e efeito combinado, com IC 95%', 'Effect of each study and combined effect, with 95% CI')), { CONJUNTO: 'Efeito combinado', OVERALL: 'Combined effect', 'Efeito do conjunto': 'Efeito combinado', 'Limites esperados': 'Limites de 95%', 'Expected limits': '95% limits' })
}

// -------------------------------------------------------------- modelo multinível
export const multilevel: Writer<Multilevel> = (k, r, s) => {
  const { t, n, f, say, see, tab, pct, pv, ci, ref, explain, list, inline } = k
  const c = r.cluster
  const part = (x: MultilevelTerm) => (x.part === 'within' ? t(' (intragrupo)', ' (within-group)') : x.part ? t(' (média do grupo)', ' (group mean)') : '')
  const name = (x: MultilevelTerm) => (!x.variable ? t('(constante)', '(intercept)') : x.level ? t(`${x.variable}: ${x.level} (referência: ${x.reference})`, `${x.variable}: ${x.level} (reference: ${x.reference})`) : `${x.variable}${part(x)}`)
  const slopes = r.terms.filter((x) => x.variable)
  const each = (x: MultilevelTerm) => `${name(x)} (B = ${f(x.b)}; ${ci(x.low, x.high)}; ${pv(x.p)})`
  const [up, down, not] = [slopes.filter((x) => x.p < 0.05 && x.b > 0), slopes.filter((x) => x.p < 0.05 && x.b < 0), slopes.filter((x) => x.p >= 0.05)]
  const lost = r.terms.filter((x, i) => x.variable && x.p >= 0.05 && Math.abs(x.b) > 1.96 * r.plain[i])
  say(explain('multilevel'))
  say(cases(k, r.n, r.excluded), t(`Os casos distribuem-se em ${n(c.groups)} grupos de ${r.group}, com ${c.sizes[0] === c.sizes[2] ? `${n(c.sizes[0])} casos por grupo` : `${n(c.sizes[0])} a ${n(c.sizes[2])} casos por grupo (média de ${f(c.sizes[1], 1)})`}.`, `The cases are distributed across ${n(c.groups)} groups of ${r.group}, with ${c.sizes[0] === c.sizes[2] ? `${n(c.sizes[0])} cases per group` : `${n(c.sizes[0])} to ${n(c.sizes[2])} cases per group (mean of ${f(c.sizes[1], 1)})`}.`),
    t(`O modelo foi estimado por máxima verossimilhança restrita (REML), com graus de liberdade de Satterthwaite ${ref('kuznetsova2017')}.`, `The model was estimated by restricted maximum likelihood (REML), with Satterthwaite degrees of freedom ${ref('kuznetsova2017')}.`),
    r.split ? t(`Os preditores numéricos foram decompostos em desvio em relação à média do grupo e média do grupo, para separar efeitos intragrupo e entre grupos ${ref('enders2007')}.`, `The numerical predictors were decomposed into the deviation from the group mean and the group mean, to separate within-group and between-group effects ${ref('enders2007')}.`) : '')
  say(
    t(`No modelo sem preditores, a correlação intraclasse foi de ${f(c.icc)}: ${pct(c.icc)} da variância de ${r.outcome} situa-se entre os grupos, componente ${c.p < 0.05 ? 'estatisticamente significativo' : 'não significativo'} (${pv(c.p)}). O efeito do delineamento foi de ${f(c.design, 2)}.`, `In the model without predictors, the intraclass correlation was ${f(c.icc)}: ${pct(c.icc)} of the variance of ${r.outcome} lies between the groups, a ${c.p < 0.05 ? 'statistically significant' : 'non-significant'} component (${pv(c.p)}). The design effect was ${f(c.design, 2)}.`),
  )
  if (slopes.length) say(
    up.length ? t(`${k.s(up.length, 'Associou-se', 'Associaram-se')} positivamente a ${r.outcome}: ${up.map(each).join('; ')}.`, `The following ${k.s(up.length, 'was', 'were')} positively associated with ${r.outcome}: ${up.map(each).join('; ')}.`) : '',
    down.length ? t(`${k.s(down.length, 'Associou-se', 'Associaram-se')} negativamente a ${r.outcome}: ${down.map(each).join('; ')}.`, `The following ${k.s(down.length, 'was', 'were')} negatively associated with ${r.outcome}: ${down.map(each).join('; ')}.`) : '',
    not.length ? t(`${k.s(not.length, 'Não apresentou', 'Não apresentaram')} associação significativa: ${not.map(each).join('; ')}.`, `No significant association was found for: ${not.map(each).join('; ')}.`) : '',
    t(`Segundo ${inline('nakagawa2013')}, os efeitos fixos explicam ${pct(r.r2.fixed)} da variância (R² marginal), e o modelo completo, ${pct(r.r2.all)} (R² condicional) (${see(`${s.key}#1`)}).`, `According to ${inline('nakagawa2013')}, the fixed effects explain ${pct(r.r2.fixed)} of the variance (marginal R²), and the complete model, ${pct(r.r2.all)} (conditional R²) (${see(`${s.key}#1`)}).`),
    lost.length ? t(`Em uma regressão que ignorasse o agrupamento, ${list(lost.map(name))} ${k.s(lost.length, 'pareceria significativo', 'pareceriam significativos')}, o que ilustra a subestimação dos erros-padrão.`, `In a regression that ignored the clustering, ${list(lost.map(name))} would appear significant, which illustrates the underestimation of the standard errors.`) : '',
  )
  if (r.varying.length) say(...r.varying.map((x) => { const b = r.terms.find((q) => q.variable === x.variable && q.part !== 'between')!.b; return t(`O coeficiente de ${x.variable} ${x.p < 0.05 ? 'variou significativamente' : 'não variou significativamente'} entre os grupos (DP = ${f(x.sd)}; ${pv(x.p)})${x.p < 0.05 ? `; supondo distribuição normal, espera-se que 95% dos grupos tenham coeficientes entre ${f(b - 1.96 * x.sd)} e ${f(b + 1.96 * x.sd)}` : ''}.`, `The coefficient of ${x.variable} ${x.p < 0.05 ? 'varied significantly' : 'did not vary significantly'} across groups (SD = ${f(x.sd)}; ${pv(x.p)})${x.p < 0.05 ? `; assuming a normal distribution, 95% of the groups are expected to have coefficients between ${f(b - 1.96 * x.sd)} and ${f(b + 1.96 * x.sd)}` : ''}.`) }),
    r.singular ? t('A estimação resultou em solução singular, com componente de variância no limite do espaço paramétrico, e os efeitos aleatórios devem ser interpretados com cautela.', 'Estimation resulted in a singular fit, with a variance component on the boundary of the parameter space, and the random effects should be interpreted with caution.') : '')
  if (c.groups < 50) say(t(`Com menos de 50 grupos, os erros-padrão dos componentes de variância tendem a ser subestimados, embora os coeficientes fixos permaneçam sem viés ${ref('maas2005')}.`, `With fewer than 50 groups, the standard errors of the variance components tend to be underestimated, although the fixed coefficients remain unbiased ${ref('maas2005')}.`))
  tab(`${s.key}#1`, t(`Modelo multinível de ${r.outcome}`, `Multilevel model of ${r.outcome}`), t('Termo', 'Term'), ['B', t('EP', 'SE'), t('gl', 'df'), ...limits(k), t('Valor-p', 'p-value')], r.terms.map((x): Line => [name(x), { v: x.b, strong: !!x.variable && x.p < 0.05 }, x.se, { v: x.df, digits: 1 }, x.low, x.high, { p: x.p }]), t(`Desvio-padrão entre os grupos: ${f(r.between)}; dentro dos grupos: ${f(r.sigma)}. B: coeficiente não padronizado; EP: erro-padrão; gl: graus de liberdade.`, `Standard deviation between groups: ${f(r.between)}; within groups: ${f(r.sigma)}. B: unstandardized coefficient; SE: standard error; df: degrees of freedom.`))
  k.figs(s.section, s.key, () => (r.shifts.length > 24 ? t('Desvios estimados dos grupos: os doze maiores e os doze menores', 'Estimated deviations of the groups: the twelve largest and the twelve smallest') : t('Desvios estimados dos grupos em relação à média', 'Estimated deviations of the groups from the mean')))
}

// -------------------------------------------------------- congruência e díades
export const surface: Writer<Surface> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, pv, ci, ref, explain, list } = k
  const { x, y, outcome: z } = r
  const [a1, a2, a3, a4, a5] = r.shape
  const show = (e: typeof a1) => `${f(e.b)} (${ci(e.low, e.high)}; ${pv(e.p)})`
  const verdict = {
    match: t(`Os três requisitos para o efeito de congruência foram atendidos: ${z} é maior quando ${x} e ${y} coincidem e diminui à medida que divergem.`, `The three requirements for a congruence effect were met: ${z} is higher when ${x} and ${y} coincide and decreases as they diverge.`),
    mismatch: t(`O padrão é o inverso do efeito de congruência: ${z} é menor quando ${x} e ${y} coincidem e aumenta à medida que divergem.`, `The pattern is the reverse of a congruence effect: ${z} is lower when ${x} and ${y} coincide and increases as they diverge.`),
    shifted: t(`${z} diminui quando a divergência entre ${x} e ${y} é grande, mas o máximo não ocorre na igualdade entre as medidas; não se caracteriza, portanto, um efeito de congruência estrito.`, `${z} decreases when the divergence between ${x} and ${y} is large, but the maximum does not occur at equality between the measures; a strict congruence effect is therefore not characterized.`),
    curve: t('Há curvatura na superfície, mas o seu padrão não corresponde a um efeito de congruência.', 'There is curvature in the surface, but its pattern does not correspond to a congruence effect.'),
    line: t(`Os termos de segunda ordem não acrescentaram explicação: a relação é adequadamente descrita pelos efeitos lineares de ${x} e ${y}, sem evidência de efeito de congruência.`, `The second-order terms did not add explanation: the relationship is adequately described by the linear effects of ${x} and ${y}, with no evidence of a congruence effect.`),
    none: t(`Nem os termos lineares nem os de segunda ordem explicaram ${z} de forma significativa.`, `Neither the linear nor the second-order terms significantly explained ${z}.`),
  }[r.verdict]
  const few = Math.min(r.sides[0], r.sides[2]) < 0.1 * r.n
  say(explain('surface'))
  say(t(`${z} foi regredida em ${x}, ${y}, os seus quadrados e o seu produto${r.covariates.length ? `, com controle de ${list(r.covariates)}` : ''}. As duas medidas foram centradas na sua média conjunta (${f(r.centre, 2)}).`, `${z} was regressed on ${x}, ${y}, their squares and their product${r.covariates.length ? `, controlling for ${list(r.covariates)}` : ''}. Both measures were centered at their joint mean (${f(r.centre, 2)}).`), cases(k, r.n, r.excluded),
    t(`Considerando semelhantes os valores que diferem em até meio desvio-padrão, ${x} supera ${y} em ${n(r.sides[0])} casos, as medidas são semelhantes em ${n(r.sides[1])}, e ${y} supera ${x} em ${n(r.sides[2])}.`, `Considering as similar the values that differ by up to half a standard deviation, ${x} exceeds ${y} in ${n(r.sides[0])} cases, the measures are similar in ${n(r.sides[1])}, and ${y} exceeds ${x} in ${n(r.sides[2])}.`),
    few ? t('Como há poucos casos em um dos lados, a parte da superfície relativa à divergência é estimada com pouca precisão.', 'As there are few cases on one of the sides, the part of the surface related to divergence is estimated with little precision.') : '')
  say(t(`O modelo linear explicou ${pct(r.linear)} da variância de ${z}, e o de segunda ordem, ${pct(r.full)}, acréscimo ${r.gain.p < 0.05 ? '' : 'não '}significativo (${stat.F(r.gain.stat, r.gain.df1, r.gain.df2, r.gain.p)}).`, `The linear model explained ${pct(r.linear)} of the variance of ${z}, and the second-order model ${pct(r.full)}, ${r.gain.p < 0.05 ? 'a significant' : 'a non-significant'} increase (${stat.F(r.gain.stat, r.gain.df1, r.gain.df2, r.gain.p)}).`),
    t(`Na linha de congruência, em que as medidas são iguais, a inclinação (a1) foi de ${show(a1)}, e a curvatura (a2), de ${show(a2)}. Na linha de incongruência, em que divergem em sentidos opostos, a inclinação (a3) foi de ${show(a3)}, e a curvatura (a4), de ${show(a4)} ${ref('shanock2010')}. O parâmetro a5, que indica o deslocamento da crista da superfície em relação à linha de congruência, foi de ${show(a5)} (${see(`${s.key}#1`)}).`, `Along the line of congruence, where the measures are equal, the slope (a1) was ${show(a1)} and the curvature (a2) was ${show(a2)}. Along the line of incongruence, where they diverge in opposite directions, the slope (a3) was ${show(a3)} and the curvature (a4) was ${show(a4)} ${ref('shanock2010')}. The parameter a5, which indicates the shift of the ridge of the surface relative to the line of congruence, was ${show(a5)} (${see(`${s.key}#1`)}).`))
  say(t(`O efeito de congruência requer a4 negativo, com a3 e a5 não significativos ${ref('schonbrodt2018')}.`, `A congruence effect requires a negative a4, with non-significant a3 and a5 ${ref('schonbrodt2018')}.`), verdict)
  const row = (name: string, e: typeof a1): Line => [name, { v: e.b, strong: e.p < 0.05 }, e.se, e.low, e.high, { p: e.p }]
  tab(`${s.key}#1`, t('Coeficientes da regressão polinomial e parâmetros da superfície', 'Polynomial regression coefficients and surface parameters'), t('Termo', 'Term'), [t('Estimativa', 'Estimate'), t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value')], [...[x, y, `${x}²`, `${x} × ${y}`, `${y}²`].map((h, i) => row(h, r.terms[i])), ...r.shape.map((e, i) => row(`a${i + 1}`, e))], t('EP: erro-padrão. a1 a a5: parâmetros da superfície de resposta.', 'SE: standard error. a1 to a5: response surface parameters.'))
  const own = s.section.scatters?.[0]
  k.figs(s.section, s.key, () => t(`${z} ao longo das linhas de congruência e de incongruência`, `${z} along the lines of congruence and incongruence`), own ? { [own.lines![0].name]: t('Linha de congruência', 'Line of congruence'), [own.lines![1].name]: t(`Linha de incongruência (à direita, ${x} maior)`, `Line of incongruence (to the right, ${x} higher)`) } : {})
}
export const dyads: Writer<Dyads> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, pv, ci, explain } = k
  type E = Dyads['effects'][number]
  const name = (e: E) => (r.same ? (e.kind === 'actor' ? t('Efeito do ator', 'Actor effect') : t('Efeito do parceiro', 'Partner effect')) : `${r.predictors[e.kind === 'actor' ? e.person : 1 - e.person]} → ${r.outcomes[e.person]}`)
  const show = (v: E[]) => `${r.same ? '' : t(' em ', ' for ')}${v.map((e) => `${r.same ? '' : `${name(e)} `}(B = ${f(e.b)}; ${ci(e.low, e.high)}; ${pv(e.p)}; β = ${f(e.standard)})`).join(t(' e em ', ' and for '))}`
  const text = (kind: 'actor' | 'partner') => {
    const v = r.effects.filter((e) => e.kind === kind)
    const [real, not] = [v.filter((e) => e.p < 0.05), v.filter((e) => e.p >= 0.05)]
    const what = kind === 'actor' ? t('efeito do ator', 'actor effect') : t('efeito do parceiro', 'partner effect')
    return [real.length ? t(`O ${what} foi significativo${show(real)}.`, `The ${what} was significant${show(real)}.`) : '', not.length ? t(`O ${what} não foi significativo${real.length ? ' nas demais relações' : ''}${show(not)}.`, `The ${what} was not significant${real.length ? ' in the remaining relationships' : ''}${show(not)}.`) : ''].filter(Boolean).join(' ')
  }
  say(explain('dyads'))
  say(t(`Foram analisadas ${n(r.n)} díades${r.excluded ? `; ${k.count(r.excluded, 'foi excluída', 'foram excluídas')} por valores ausentes` : ''}, com ${r.outcomes[0]} e ${r.outcomes[1]} como resultados e ${r.predictors[0]} e ${r.predictors[1]} como preditores. Os membros foram tratados como ${r.same ? 'indistinguíveis' : 'distinguíveis'}, e os erros-padrão são robustos.`, `The analysis included ${n(r.n)} dyads${r.excluded ? `; ${k.count(r.excluded, 'was', 'were')} excluded because of missing values` : ''}, with ${r.outcomes[0]} and ${r.outcomes[1]} as outcomes and ${r.predictors[0]} and ${r.predictors[1]} as predictors. The members were treated as ${r.same ? 'indistinguishable' : 'distinguishable'}, and the standard errors are robust.`),
    r.same ? r.equality.p < 0.05 ? t(`O teste de Wald, porém, rejeitou a indistinguibilidade (${stat.chi(r.equality.chi2, r.equality.df, r.equality.p)}), o que recomenda reestimar o modelo com membros distinguíveis.`, `The Wald test, however, rejected indistinguishability (${stat.chi(r.equality.chi2, r.equality.df, r.equality.p)}), which recommends re-estimating the model with distinguishable members.`) : t(`O teste de Wald não rejeitou a indistinguibilidade (${stat.chi(r.equality.chi2, r.equality.df, r.equality.p)}).`, `The Wald test did not reject indistinguishability (${stat.chi(r.equality.chi2, r.equality.df, r.equality.p)}).`)
      : t(`O teste de Wald ${r.equality.p < 0.05 ? 'rejeitou' : 'não rejeitou'} a igualdade dos efeitos entre os dois papéis (${stat.chi(r.equality.chi2, r.equality.df, r.equality.p)}).`, `The Wald test ${r.equality.p < 0.05 ? 'rejected' : 'did not reject'} the equality of the effects across the two roles (${stat.chi(r.equality.chi2, r.equality.df, r.equality.p)}).`))
  say(text('actor'), text('partner'),
    t(`O modelo explica ${r.same ? `${pct(r.r2[0])} da variância do resultado` : `${pct(r.r2[0])} da variância de ${r.outcomes[0]} e ${pct(r.r2[1])} da de ${r.outcomes[1]}`}. A correlação entre os preditores dos dois membros foi de ${f(r.alike, 2)}, e a residual entre os resultados, de ${f(r.left, 2)} (${see(`${s.key}#1`)}).`, `The model explains ${r.same ? `${pct(r.r2[0])} of the variance of the outcome` : `${pct(r.r2[0])} of the variance of ${r.outcomes[0]} and ${pct(r.r2[1])} of that of ${r.outcomes[1]}`}. The correlation between the predictors of the two members was ${f(r.alike, 2)}, and the residual correlation between the outcomes was ${f(r.left, 2)} (${see(`${s.key}#1`)}).`))
  tab(`${s.key}#1`, t('Efeitos do ator e do parceiro', 'Actor and partner effects'), t('Relação', 'Relationship'), [t('Tipo', 'Type'), 'B', t('EP', 'SE'), ...limits(k), t('Valor-p', 'p-value'), 'β'], r.effects.map((e): Line => [name(e), e.kind === 'actor' ? t('Ator', 'Actor') : t('Parceiro', 'Partner'), { v: e.b, strong: e.p < 0.05 }, e.se, e.low, e.high, { p: e.p }, e.standard]), t('B: coeficiente não padronizado; EP: erro-padrão robusto; β: coeficiente padronizado.', 'B: unstandardized coefficient; SE: robust standard error; β: standardized coefficient.'))
}

// ---------------------------------------------------------------- série temporal
export const series: Writer<Series> = (k, r, s) => {
  const { t, n, f, say, see, tab, stat, pct, pv, ref, explain } = k
  const up = r.trend.p < 0.05
  const sm = r.smoothing
  const wide = 1.96 / Math.sqrt(r.n)
  const far = r.acf.flatMap((v, i) => (Math.abs(v) > wide ? [`${i + 1} (${f(v, 2)})`] : []))
  say(explain('series'))
  say(t(`A série ${r.name} tem ${n(r.n)} observações, na ordem das linhas do arquivo${r.period ? `, com sazonalidade de período ${n(r.period)}` : ', sem componente sazonal'}.`, `The series ${r.name} has ${n(r.n)} observations, in the order of the rows in the file${r.period ? `, with seasonality of period ${n(r.period)}` : ', with no seasonal component'}.`),
    t(`O teste de Mann-Kendall ${up ? `indicou tendência ${r.trend.slope > 0 ? 'crescente' : 'decrescente'}` : 'não indicou tendência monotônica'} (τ = ${f(r.trend.tau, 2)}; ${pv(r.trend.p)}), com inclinação de Sen de ${f(r.trend.slope)} por observação.`, `The Mann-Kendall test ${up ? `indicated ${r.trend.slope > 0 ? 'an increasing' : 'a decreasing'} trend` : 'did not indicate a monotonic trend'} (τ = ${f(r.trend.tau, 2)}; ${pv(r.trend.p)}), with a Sen’s slope of ${f(r.trend.slope)} per observation.`),
    far.length ? t(`As autocorrelações excederam o limite de 95% (±${f(wide, 2)}) nas defasagens ${k.list(far)}. A autocorrelação viola a independência suposta pelo teste de Mann-Kendall e pode tornar o valor-p otimista.`, `The autocorrelations exceeded the 95% limit (±${f(wide, 2)}) at lags ${k.list(far)}. Autocorrelation violates the independence assumed by the Mann-Kendall test and may make the p-value optimistic.`) : t(`Nenhuma autocorrelação excedeu o limite de 95% (±${f(wide, 2)}).`, `No autocorrelation exceeded the 95% limit (±${f(wide, 2)}).`))
  say(
    t(`Os parâmetros de suavização estimados foram α = ${f(sm.alpha)} (nível), β = ${f(sm.beta)} (tendência)${sm.gamma === undefined ? '' : ` e γ = ${f(sm.gamma)} (sazonalidade)`}. O erro absoluto médio um passo à frente foi de ${f(r.error.mae, 2)}${r.error.mape === undefined ? '' : ` (erro percentual absoluto médio de ${pct(r.error.mape)})`}, ante ${f(r.error.naive, 2)} da previsão ingênua, que repete ${r.period ? 'o valor da estação anterior' : 'o último valor'}; o modelo ${r.error.mae < r.error.naive ? 'supera' : 'não supera'} essa referência.`, `The estimated smoothing parameters were α = ${f(sm.alpha)} (level), β = ${f(sm.beta)} (trend)${sm.gamma === undefined ? '' : ` and γ = ${f(sm.gamma)} (seasonality)`}. The one-step-ahead mean absolute error was ${f(r.error.mae, 2)}${r.error.mape === undefined ? '' : ` (mean absolute percentage error of ${pct(r.error.mape)})`}, against ${f(r.error.naive, 2)} for the naive forecast, which repeats ${r.period ? 'the value of the previous season' : 'the last value'}; the model ${r.error.mae < r.error.naive ? 'outperforms' : 'does not outperform'} this reference.`),
    t(`O teste de Ljung-Box ${r.left.p < 0.05 ? 'rejeitou a ausência de autocorrelação nos resíduos' : 'não rejeitou a ausência de autocorrelação nos resíduos'} (${stat.chi(r.left.stat, r.left.df, r.left.p)}) ${ref('ljung1978')}${r.left.p < 0.05 ? '; os intervalos de previsão podem, por isso, ser estreitos demais' : ''}.`, `The Ljung-Box test ${r.left.p < 0.05 ? 'rejected' : 'did not reject'} the absence of autocorrelation in the residuals (${stat.chi(r.left.stat, r.left.df, r.left.p)}) ${ref('ljung1978')}${r.left.p < 0.05 ? '; the prediction intervals may therefore be too narrow' : ''}.`),
    t(`As previsões constam ${see('@', `${s.key}#1`)}.`, `The forecasts are in ${see(`${s.key}#1`)}.`),
  )
  tab(`${s.key}#1`, t(`Previsões de ${r.name}`, `Forecasts of ${r.name}`), t('Observação', 'Observation'), [t('Previsão', 'Forecast'), t('IP 95% (inferior)', '95% PI (lower)'), t('IP 95% (superior)', '95% PI (upper)')], r.forecast.map((x, i): Line => [String(r.n + i + 1), { v: x.value, digits: 2 }, { v: x.low, digits: 2 }, { v: x.high, digits: 2 }]), t('IP: intervalo de previsão.', 'PI: prediction interval.'))
  k.figs(s.section, s.key, () => t(`Série observada de ${r.name} e previsão, com intervalo de 95%`, `Observed series of ${r.name} and forecast, with 95% interval`), { 'Faixa de 95%': 'Intervalo de 95%', '95% range': '95% interval' })
}
