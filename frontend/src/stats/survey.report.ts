import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { text2r, tick } from './columns.ts'
import { rightOf, termName } from './duration.report.ts'
import type { Estimate, Survey } from './survey.ts'
import { coef, from, num, percent, pvalue, range95 } from './text.ts'

const count = (v: number) => ({ v, digits: 0 })
/** De duas respostas, a tabela mostra só uma: o nome dela vai no título. */
const single = (r: Survey) => r.kind === 'share' && new Set(r.rows.map((x) => x.level)).size === 1
export const estimateName = (r: Survey, x: Estimate, t: T) => [x.group, ...(single(r) && x.group !== undefined ? [] : [x.level])].filter((v) => v !== undefined).join(': ') || (r.kind === 'mean' ? t('Média', 'Mean') : r.outcome)
/** O plano em uma frase, sem ponto. */
export function designWords(r: Survey, t: T): string {
  const d = r.design
  return [d.weight && t(`peso ${d.weight}`, `weight ${d.weight}`), d.stratum && t(`${d.strata} estratos de ${d.stratum}`, `${d.strata} strata of ${d.stratum}`), d.cluster && t(`${d.units} conglomerados de ${d.cluster}`, `${d.units} clusters of ${d.cluster}`), d.population && t(`tamanho da população em ${d.population}`, `population size in ${d.population}`)].filter(Boolean).join(', ')
}
export function surveySection(r: Survey, t: T): Section {
  const { design: d } = r
  const share = r.kind === 'share'
  const show = (v: number) => (share ? { v: percent(v, t, 1) } : { v, digits: 2 })
  const plan: Section['tables'][number] = {
    title: t('Como a amostra foi sorteada', 'How the sample was drawn'), corner: t('Plano', 'Design'), columns: [t('Valor', 'Value')], rows: [
      { head: t('Casos usados', 'Cases used'), cells: [count(d.n)] },
      ...(d.weight ? [{ head: t('Pessoas representadas', 'People represented'), cells: [count(Math.round(d.people))] }] : []),
      { head: t('Estratos', 'Strata'), cells: [count(d.strata)] },
      { head: t('Unidades sorteadas', 'Sampled units'), cells: [count(d.units)] },
      { head: t('Graus de liberdade', 'Degrees of freedom'), cells: [count(d.df)] },
    ], note: t('Os graus de liberdade são as unidades sorteadas menos os estratos: é com eles, e não com o número de casos, que se mede a certeza.', 'The degrees of freedom are the sampled units minus the strata: certainty is measured with them, not with the number of cases.'),
  }
  const alone = d.alone ? [t(`${d.alone} ${d.alone > 1 ? 'estratos têm' : 'estrato tem'} uma unidade só. Nesse caso, ela foi comparada com a média de todas, o que é uma escolha cautelosa.`, `${d.alone} ${d.alone > 1 ? 'strata have' : 'stratum has'} a single unit. In that case, it was compared with the mean of all, which is a cautious choice.`)] : []
  const few = d.df < 10 ? [t(`Há só ${d.df} ${d.df > 1 ? 'graus' : 'grau'} de liberdade: as faixas são largas, e pequenas diferenças não aparecem.`, `There ${d.df > 1 ? 'are' : 'is'} only ${d.df} ${d.df > 1 ? 'degrees' : 'degree'} of freedom: the ranges are wide, and small differences do not show.`)] : []
  const base = {
    id: 'survey', group: 'data' as const,
    lead: t(`Leva em conta o jeito como a amostra foi sorteada (${designWords(r, t)}). ${num(d.n, t, 0)} casos${d.excluded ? `; ${d.excluded} ${d.excluded > 1 ? 'ficaram' : 'ficou'} de fora por falta de resposta ou de peso` : ''}.`, `Takes into account how the sample was drawn (${designWords(r, t)}). ${num(d.n, t, 0)} cases${d.excluded ? `; ${d.excluded} ${d.excluded > 1 ? 'were' : 'was'} left out for lack of an answer or weight` : ''}.`),
  }
  const criteria = [from('binder1983', t('Erro-padrão pela linearização de Taylor: conta o que varia entre as unidades sorteadas dentro de cada estrato, e não entre as pessoas.', 'Standard error by Taylor linearization: it counts what varies between the sampled units within each stratum, not between people.')), from('lumley2004', t('O peso corrige quem está a mais ou a menos na amostra; os estratos e os conglomerados corrigem a certeza.', 'The weight corrects who is over- or under-represented in the sample; the strata and clusters correct the certainty.'))]
  if (r.model) {
    const m = r.model
    const odds = m.family === 'logistic'
    const [first, ...terms] = m.lines
    const real = terms.filter((x) => x.p < 0.05)
    const changed = terms.filter((x, i) => (x.p < 0.05) !== (Math.abs(m.naive[i + 1].b / m.naive[i + 1].se) > 1.96))
    const how = (x: (typeof terms)[number]) => {
      const e = odds ? Math.exp(x.b) : 0
      const each = x.level ? '' : t(' a cada unidade', ' per unit')
      return odds ? (e >= 1 ? t(`a chance é ${num(e, t, 2)} vezes a de referência${each}`, `the odds are ${num(e, t, 2)} times the reference${each}`) : t(`a chance fica ${percent(1 - e, t)} menor${each}`, `the odds are ${percent(1 - e, t)} lower${each}`)) : t(`${x.b > 0 ? 'soma' : 'tira'} ${num(Math.abs(x.b), t, Math.abs(x.b) < 1 ? 3 : 2)}${each}`, `${x.b > 0 ? 'adds' : 'takes away'} ${num(Math.abs(x.b), t, Math.abs(x.b) < 1 ? 3 : 2)}${each}`)
    }
    return {
      ...base, title: t(`Regressão com o plano da amostra: ${r.outcome}`, `Regression with the sampling design: ${r.outcome}`), criteria,
      tables: [
        { title: odds ? t(`O que muda a chance de ${r.outcome} ser “${m.yes}”?`, `What changes the odds of ${r.outcome} being “${m.yes}”?`) : t(`O que explica ${r.outcome}?`, `What explains ${r.outcome}?`), corner: t('Variável', 'Variable'), columns: [odds ? t('Razão de chances', 'Odds ratio') : t('Coeficiente', 'Coefficient'), ...range95(t), pvalue(t)], rows: terms.map((x) => { const g = odds ? Math.exp : (v: number) => v; return { head: termName(x, t), cells: [{ ...coef(g(x.b)), strong: x.p < 0.05 }, coef(g(x.low)), coef(g(x.high)), { v: x.p, p: true }] } }), note: [t('Cada linha desconta o efeito das outras.', 'Each row discounts the effect of the others.'), m.all && t(`Todas juntas: F = ${num(m.all.stat, t, 2)}, valor-p ${m.all.p < 0.001 ? '< 0,001' : `= ${num(m.all.p, t, 3)}`}.`, `All together: F = ${num(m.all.stat, t, 2)}, p-value ${m.all.p < 0.001 ? '< 0.001' : `= ${num(m.all.p, t, 3)}`}.`), m.r2 !== undefined && `R² = ${num(m.r2, t, 3)}.`].filter(Boolean).join(' ') },
        { title: t('O que o plano mudou?', 'What did the design change?'), corner: t('Variável', 'Variable'), columns: [t('Com o plano', 'With the design'), t('Erro-padrão', 'Standard error'), t('Sem o plano', 'Without the design'), t('Erro-padrão', 'Standard error')], rows: terms.map((x, i) => ({ head: termName(x, t), cells: [coef(x.b), coef(x.se), coef(m.naive[i + 1].b), coef(m.naive[i + 1].se)] })), note: odds ? t('Na escala da conta (logaritmo da chance).', 'On the scale of the calculation (log odds).') : undefined },
        plan,
        { title: t('Coeficientes do modelo', 'Model coefficients'), corner: t('Variável', 'Variable'), detail: true, columns: ['B', t('Erro-padrão', 'Standard error'), 't', pvalue(t)], rows: m.lines.map((x) => ({ head: x === first ? t('Constante', 'Constant') : termName(x, t), cells: [coef(x.b), coef(x.se), { v: x.stat, digits: 2 }, { v: x.p, p: true }] })) },
      ],
      advice: [
        ...(real.length ? real.slice(0, 4).map((x) => `${termName(x, t)}: ${how(x)}.`) : [t('Nenhuma variável teve efeito claro.', 'No variable had a clear effect.')]),
        changed.length ? t(`Sem o plano, a conclusão seria outra sobre ${changed.map((x) => termName(x, t)).join('; ')}.`, `Without the design, the conclusion would be different about ${changed.map((x) => termName(x, t)).join('; ')}.`) : t('As conclusões são as mesmas que se teriam sem o plano.', 'The conclusions are the same as without the design.'),
        ...alone, ...few,
      ],
    }
  }
  const named = r.rows.map((x) => estimateName(r, x, t))
  const [low, high] = r.rows.reduce(([a, b], x) => [x.value < a.value ? x : a, x.value > b.value ? x : b], [r.rows[0], r.rows[0]])
  const gap = r.rows.map((x) => x.se / x.naive.se)
  const most = Math.max(...gap)
  const moved = r.rows.filter((x) => Math.abs(x.value - x.naive.value) > 1.96 * x.se)
  const two = !r.group && r.rows.length === 1
  return {
    ...base, title: t(`Pesquisa com plano amostral: ${r.outcome}${r.group ? ` por ${r.group}` : ''}`, `Survey with a sampling design: ${r.outcome}${r.group ? ` by ${r.group}` : ''}`),
    criteria: [...criteria, ...(r.test ? [from('rao1984', r.test.kind === 'table' ? t('Qui-quadrado de Rao-Scott: valor-p abaixo de 0,05 indica que os grupos respondem de modo diferente.', 'Rao-Scott chi-square: a p-value below 0.05 indicates that the groups answer differently.') : t('Teste F do plano: valor-p abaixo de 0,05 indica médias diferentes entre os grupos.', 'Design F test: a p-value below 0.05 indicates different means between groups.'))] : [])],
    tables: [
      { title: share ? (single(r) ? t(`Que parte da população tem “${r.rows[0].level}” em ${r.outcome}?`, `What share of the population has “${r.rows[0].level}” in ${r.outcome}?`) : t('Que parte da população?', 'What share of the population?')) : t('Qual a média na população?', 'What is the mean in the population?'), corner: r.group ? t('Grupo', 'Group') : t('Resposta', 'Answer'), columns: [share ? t('Proporção', 'Proportion') : t('Média', 'Mean'), ...range95(t), t('Erro-padrão', 'Standard error'), t('Casos', 'Cases')], rows: r.rows.map((x, i) => ({ head: named[i], cells: [show(x.value), show(x.low), show(x.high), share ? { v: percent(x.se, t, 2) } : { v: x.se, digits: 3 }, count(x.n)] })), note: r.design.weight ? t('Vale para a população que os pesos representam.', 'It holds for the population the weights represent.') : t('Sem pesos, cada caso conta igual.', 'Without weights, each case counts the same.') },
      ...(r.test ? [{ title: t('Os grupos são diferentes?', 'Are the groups different?'), corner: t('Teste', 'Test'), columns: ['F', t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)], rows: [{ head: r.test.kind === 'table' ? 'Rao-Scott' : t('F do plano', 'Design F'), cells: [{ v: r.test.stat, digits: 2 }, { v: `${num(r.test.df1, t, r.test.df1 % 1 ? 2 : 0)}; ${num(r.test.df2!, t, r.test.df2! % 1 ? 1 : 0)}` }, { v: r.test.p, p: true, strong: r.test.p < 0.05 }] }] }] : []),
      { title: t('O que o plano mudou?', 'What did the design change?'), corner: r.group ? t('Grupo', 'Group') : t('Resposta', 'Answer'), columns: [t('Com o plano', 'With the design'), t('Sem o plano', 'Without the design'), t('Erro-padrão sem o plano', 'Standard error without the design'), t('Efeito do plano (deff)', 'Design effect (deff)')], rows: r.rows.map((x, i) => ({ head: named[i], cells: [show(x.value), show(x.naive.value), share ? { v: percent(x.naive.se, t, 2) } : { v: x.naive.se, digits: 3 }, { v: x.deff, digits: 2 }] })), note: t('Deff de 2 quer dizer que a amostra informa tanto quanto um sorteio simples com a metade das pessoas.', 'A deff of 2 means that the sample tells as much as a simple draw with half the people.') },
      ...(d.weight ? [{ title: t('Em números da população', 'In population numbers'), corner: r.group ? t('Grupo', 'Group') : t('Resposta', 'Answer'), columns: [share ? t('Pessoas', 'People') : t('Soma', 'Sum'), t('Erro-padrão', 'Standard error')], detail: true, rows: r.rows.map((x, i) => ({ head: named[i], cells: [count(Math.round(x.total)), count(Math.round(x.totalSe))] })) }] : []),
      plan,
    ],
    ...(r.rows.length > 1 ? { bars: [{ title: share ? t('Proporção na população, com a faixa de 95%', 'Proportion in the population, with the 95% range') : t('Média na população, com a faixa de 95%', 'Mean in the population, with the 95% range'), rows: r.rows.map((x, i) => ({ name: named[i], v: x.value, low: x.low, high: x.high })), ...(share ? {} : { digits: 2 }) }] } : {}),
    advice: [
      two || !r.group ? (share ? (two ? t(`Na população, estima-se ${percent(r.rows[0].value, t, 1)} de “${r.rows[0].level}” em ${r.outcome}, entre ${percent(r.rows[0].low, t, 1)} e ${percent(r.rows[0].high, t, 1)}.`, `In the population, an estimated ${percent(r.rows[0].value, t, 1)} have “${r.rows[0].level}” in ${r.outcome}, between ${percent(r.rows[0].low, t, 1)} and ${percent(r.rows[0].high, t, 1)}.`) : t(`A resposta mais comum é ${high.level}, com ${percent(high.value, t, 1)}.`, `The most common answer is ${high.level}, with ${percent(high.value, t, 1)}.`)) : t(`Na população, a média de ${r.outcome} é ${num(r.rows[0].value, t, 2)}, entre ${num(r.rows[0].low, t, 2)} e ${num(r.rows[0].high, t, 2)}.`, `In the population, the mean of ${r.outcome} is ${num(r.rows[0].value, t, 2)}, between ${num(r.rows[0].low, t, 2)} and ${num(r.rows[0].high, t, 2)}.`))
        : !r.test ? t('Não foi possível comparar os grupos: há poucas unidades sorteadas para tantos grupos.', 'The groups could not be compared: there are few sampled units for so many groups.')
          : r.test.p < 0.05 ? t(`Os grupos de ${r.group} são diferentes${share && r.rows.some((x) => x.level !== high.level) ? '' : `: o maior valor é o de “${high.group}”, e o menor, o de “${low.group}”`}.`, `The groups of ${r.group} differ${share && r.rows.some((x) => x.level !== high.level) ? '' : `: the highest value is that of “${high.group}”, and the lowest, that of “${low.group}”`}.`) : t(`Não há diferença clara entre os grupos de ${r.group}.`, `There is no clear difference between the groups of ${r.group}.`),
      moved.length ? t('O peso mudou o resultado: sem ele, a amostra contaria outra história sobre a população.', 'The weight changed the result: without it, the sample would tell another story about the population.') : t('O peso mudou pouco o resultado.', 'The weight changed the result little.'),
      most > 1.1 ? t(`Ignorar o plano daria certeza demais: o erro-padrão verdadeiro chega a ${num(most, t, 1)} vezes o da conta comum.`, `Ignoring the design would give too much certainty: the true standard error is up to ${num(most, t, 1)} times that of the ordinary calculation.`) : t('Neste caso, o plano quase não mudou a certeza.', 'In this case, the design hardly changed the certainty.'),
      ...alone, ...few,
    ],
  }
}
export function surveyScript(r: Survey, t: T, all: string): string {
  const d = r.design
  const f = (v?: string) => (v ? `~${tick(v)}` : '')
  const y = tick(r.outcome)
  const mean = r.kind === 'mean'
  const level = r.rows[0]?.level ?? r.model?.yes
  const body = r.model
    ? `${r.model.family === 'logistic' ? `m <- svyglm(alvo ~ ${rightOf(r.model.lines.slice(1)).join(' + ')}, plano, family = quasibinomial())` : `m <- svyglm(${y} ~ ${rightOf(r.model.lines.slice(1)).join(' + ')}, plano)`}
print(summary(m))${r.model.family === 'logistic' ? '\nprint(exp(cbind(OR = coef(m), confint(m))))' : ''}`
    : mean ? (r.group ? `print(svyby(~${y}, ~${tick(r.group)}, plano, svymean, na.rm = TRUE))\nm <- svyglm(${y} ~ factor(${tick(r.group)}), plano); print(regTermTest(m, ~factor(${tick(r.group)})))` : `print(svymean(~${y}, plano, na.rm = TRUE, deff = "replace"))\nprint(svytotal(~${y}, plano, na.rm = TRUE))`)
      : r.group ? `print(svyby(~factor(${y}), ~${tick(r.group)}, plano, svymean, na.rm = TRUE))\nprint(svychisq(~${tick(r.group)} + ${y}, plano))` : `print(svymean(~factor(${y}), plano, na.rm = TRUE, deff = "replace"))`
  return `# ${t('Pesquisa com plano amostral', 'Survey with a sampling design')}${level ? ` (${r.outcome})` : ''}. ${t('Requer', 'Requires')} install.packages("survey")
if (requireNamespace("survey", quietly = TRUE)) local({
library(survey)
options(survey.lonely.psu = "adjust") # ${t('unidade sozinha no estrato: compara com a média de todas', 'single unit in the stratum: compare with the mean of all')}
d <- ${all}[complete.cases(${all}[c(${[d.weight, d.stratum, d.cluster, d.population].filter((v): v is string => !!v).map(text2r).join(', ')})]), ]${r.model?.family === 'logistic' ? `\nniveis <- levels(factor(d[[${text2r(r.outcome)}]]))\nd$alvo <- as.integer(d[[${text2r(r.outcome)}]] == niveis[length(niveis)]) # 1 = ${r.model.yes}` : ''}
plano <- svydesign(ids = ${f(d.cluster) || '~1'}${d.stratum ? `, strata = ${f(d.stratum)}` : ''}${d.weight ? `, weights = ${f(d.weight)}` : ', weights = ~I(rep(1, nrow(d)))'}${d.population ? `, fpc = ${f(d.population)}` : ''}, nest = TRUE, data = d)
${body}
})
`
}
