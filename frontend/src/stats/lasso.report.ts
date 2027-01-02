import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { list2r, text2r, tick } from './columns.ts'
import type { Lasso, Weighted } from './lasso.ts'
import { cases, coef, from, percent } from './text.ts'

export const lassoTerm = (x: Weighted, t: T) => (x.level ? t(`${x.name}: ${x.level} (em vez de ${x.reference})`, `${x.name}: ${x.level} (instead of ${x.reference})`) : x.name)
export const keptOf = (r: Lasso) => r.terms.filter((x) => x.b).sort((a, b) => Math.abs(b.std) - Math.abs(a.std))
const wide = (v: number[]): [number, number] => { const [a, b] = [Math.min(...v), Math.max(...v)]; const e = (b - a) * 0.05 || 0.1; return [a - e, b + e] }
export function lassoSection(r: Lasso, t: T): Section {
  const kept = keptOf(r)
  const out = r.terms.filter((x) => !x.b)
  const odds = !!r.levels
  const at = (k: number) => -Math.log10(r.steps[k].lambda)
  const x = t('Liberdade do modelo (−log10 de λ)', 'Freedom of the model (−log10 of λ)')
  const xs = r.steps.map((_, k) => at(k))
  const weak = r.explained < 0.02
  return {
    id: 'lasso', group: 'data', title: t(`Escolha entre muitas explicações: ${r.outcome}`, `Choosing among many explanations: ${r.outcome}`),
    lead: `${t(`Parte de ${r.terms.length} explicações possíveis para ${r.outcome} e fica só com as que ajudam a acertar casos novos.`, `Starts from ${r.terms.length} possible explanations for ${r.outcome} and keeps only those that help to get new cases right.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      from('tibshirani1996', t('Lasso: cada variável paga um preço para entrar. Com preço alto, quase todas ficam em zero; o que sobra é o que mais ajuda.', 'Lasso: each variable pays a price to enter. With a high price, almost all stay at zero; what is left is what helps most.')),
      from('friedman2010', t('O preço certo é escolhido em casos que ficaram de fora, sorteados em partes.', 'The right price is chosen on cases that were left out, drawn in parts.')),
    ],
    tables: [
      { title: t('O que ficou?', 'What was kept?'), corner: t('Variável', 'Variable'), columns: [t('Coeficiente', 'Coefficient'), ...(odds ? [t('Razão de chances', 'Odds ratio')] : []), t('Peso (padronizado)', 'Weight (standardized)')], rows: kept.map((v) => ({ head: lassoTerm(v, t), cells: [coef(v.b), ...(odds ? [{ v: Math.exp(v.b), digits: 2 }] : []), { v: v.std, strong: true }] })), note: t('Da mais importante para a menos. O peso padronizado permite comparar variáveis de escalas diferentes. Os coeficientes são encolhidos de propósito e saem menores que os da regressão comum.', 'From the most important to the least. The standardized weight allows comparing variables on different scales. The coefficients are shrunk on purpose and come out smaller than those of ordinary regression.') },
      { title: t('Quantas variáveis valem a pena?', 'How many variables are worth it?'), corner: t('Escolha', 'Choice'), columns: [t('Variáveis', 'Variables'), t('Erro em casos novos', 'Error in new cases'), t('Erro-padrão', 'Standard error')], rows: [{ head: t('A mais enxuta que erra quase tão pouco', 'The leanest that errs almost as little'), cells: [{ v: r.steps[r.lean].kept, digits: 0, strong: r.chosen === r.lean }, { v: r.steps[r.lean].error }, { v: r.steps[r.lean].spread }] }, { head: t('A que menos erra', 'The one that errs least'), cells: [{ v: r.steps[r.best].kept, digits: 0, strong: r.chosen === r.best }, { v: r.steps[r.best].error }, { v: r.steps[r.best].spread }] }, { head: t('Nenhuma variável', 'No variable'), cells: [{ v: 0, digits: 0 }, { v: r.steps[0].error }, { v: r.steps[0].spread }] }], note: odds ? t('O erro é o desvio médio (−2 vezes o logaritmo da chance dada ao que aconteceu).', 'The error is the mean deviance (−2 times the log of the probability given to what happened).') : t('O erro é a distância média ao quadrado.', 'The error is the mean squared distance.') },
      ...(out.length ? [{ title: t('O que ficou de fora?', 'What was left out?'), corner: t('Variável', 'Variable'), columns: [t('Entra na outra escolha?', 'Does it enter the other choice?')], detail: true, rows: out.map((v) => ({ head: lassoTerm(v, t), cells: [{ v: v.other ? t('sim', 'yes') : t('não', 'no') }] })) }] : []),
    ],
    scatters: [
      { title: t('Erro em casos novos, do modelo mais simples ao mais livre', 'Error in new cases, from the simplest model to the freest'), x, y: t('Erro', 'Error'), points: [], lines: [{ name: t('Erro médio', 'Mean error'), points: r.steps.map((s, k): [number, number] => [at(k), s.error]) }, { name: t('Um erro-padrão acima e abaixo', 'One standard error above and below'), points: r.steps.map((s, k): [number, number] => [at(k), s.error + s.spread]) }, { name: '', points: r.steps.map((s, k): [number, number] => [at(k), s.error - s.spread]) }], cross: { x: at(r.chosen) }, xRange: [xs[0], xs.at(-1)!], yRange: wide(r.steps.flatMap((s) => [s.error - s.spread, s.error + s.spread])) },
      ...(r.paths.length ? [{ title: t('Como cada variável entra no modelo', 'How each variable enters the model'), x, y: t('Peso padronizado', 'Standardized weight'), points: [], distinct: true, zero: true, lines: r.paths.slice(0, 6), cross: { x: at(r.chosen) }, xRange: [xs[0], xs.at(-1)!] as [number, number], yRange: wide([0, ...r.paths.slice(0, 6).flatMap((p) => p.points.map((q) => q[1]))]) }] : []),
    ],
    advice: [
      !kept.length ? t('Nenhuma variável ajudou a acertar casos novos. Não há o que escolher nestes dados.', 'No variable helped to get new cases right. There is nothing to choose in these data.') : t(`Ficaram ${kept.length} de ${r.terms.length}: ${kept.slice(0, 5).map((v) => lassoTerm(v, t)).join('; ')}${kept.length > 5 ? ` e mais ${kept.length - 5}` : ''}.`, `${kept.length} of ${r.terms.length} were kept: ${kept.slice(0, 5).map((v) => lassoTerm(v, t)).join('; ')}${kept.length > 5 ? ` and ${kept.length - 5} more` : ''}.`),
      kept.length && !weak ? t(`Em casos novos, o modelo explica ${percent(r.explained, t)} ${odds ? 'do que havia de incerteza' : `da variação de ${r.outcome}`}.`, `In new cases, the model explains ${percent(r.explained, t)} of ${odds ? 'the uncertainty there was' : `the variation of ${r.outcome}`}.`) : '',
      t('Não há valor-p aqui, e não se deve tirá-lo de uma regressão feita só com as que ficaram: a escolha já usou estes dados. Para testar, use outra amostra.', 'There is no p-value here, and one should not take it from a regression made only with those that were kept: the choice already used these data. To test, use another sample.'),
      r.mix === '1' ? t('Quando duas variáveis dizem quase o mesmo, o lasso costuma ficar com uma só. Ficar de fora não quer dizer que ela não importa.', 'When two variables say almost the same, the lasso usually keeps only one. Being left out does not mean it does not matter.') : t('A rede elástica tende a manter juntas as variáveis parecidas.', 'The elastic net tends to keep similar variables together.'),
    ].filter(Boolean),
  }
}
export function lassoScript(r: Lasso, t: T, all: string): string {
  const names = [...new Set(r.terms.map((x) => x.name))]
  const words = [...new Set(r.terms.filter((x) => x.level).map((x) => x.name))]
  const y = `d[[${text2r(r.outcome)}]]`
  return `# ${t('Lasso e rede elástica; requer', 'Lasso and elastic net; requires')} install.packages("glmnet")
if (requireNamespace("glmnet", quietly = TRUE)) local({
d <- na.omit(${all}[${list2r([r.outcome, ...names])}])
${words.length ? `for (v in ${list2r(words)}) d[[v]] <- factor(d[[v]])\n` : ''}X <- model.matrix(~ ${names.map(tick).join(' + ')}, d)[, -1]
y <- ${r.levels ? `as.integer(${y} == ${/^-?[\d.]+$/.test(r.levels[1]) ? r.levels[1] : text2r(r.levels[1])}) # 1 = ${r.levels[1]}` : y}
set.seed(${r.seed})
m <- glmnet::cv.glmnet(X, y, family = "${r.levels ? 'binomial' : 'gaussian'}", alpha = ${r.mix}, nfolds = ${r.folds})
# ${t('O R sorteia outras partes para a validação. Com o mesmo λ, os coeficientes são iguais.', 'R draws other parts for the validation. With the same λ, the coefficients are the same.')}
print(m); print(coef(m$glmnet.fit, s = ${r.steps[r.chosen].lambda.toPrecision(10)}, exact = TRUE, x = X, y = y))
})
`
}
