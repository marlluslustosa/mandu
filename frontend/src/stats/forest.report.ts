import type { T } from '../i18n.ts'
import type { BarPlot, ScatterPlot, Section } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import type { Forest } from './forest.ts'
import { cases, from, num, percent } from './text.ts'

/** Do que mais pesa para o que menos pesa. */
export const ranking = (r: Forest) => r.names.map((name, j) => ({ name, j, ...r.importance[j], shap: r.shap.mean[j] })).sort((a, b) => b.shap - a.shap)
const shownX = (r: Forest, j: number, v: number, t: T) => r.groups[j]?.[v] ?? num(v, t, Number.isInteger(v) ? 0 : 2)
const wide = (v: number[]): [number, number] => { const [a, b] = [Math.min(...v), Math.max(...v)]; const e = (b - a) * 0.06 || 0.05; return [a - e, b + e] }
/** A curva sobe, desce ou muda de sentido. */
export function trend(r: Forest, j: number): 'up' | 'down' | 'turns' | null {
  const c = r.curves[j].y
  if (r.groups[j] || c.length < 3) return null
  const [a, b] = [Math.min(...c), Math.max(...c)]
  const d = c.at(-1)! - c[0]
  return Math.abs(d) > 0.8 * (b - a) ? (d > 0 ? 'up' : 'down') : 'turns'
}
export function forestSection(r: Forest, t: T): Section {
  const kinds = !!r.levels
  const order = ranking(r)
  const score = kinds ? r.correct! : r.r2!
  const useful = kinds ? score > r.chance! + 0.02 : score > 0.02
  const better = r.rival !== null && score - r.rival > 0.02
  const worse = r.rival !== null && r.rival - score > 0.02
  const unit = (v: number) => (kinds ? percent(v, t, 1) : num(v, t, 3))
  // Duas explicações opostas ensinam mais do que duas parecidas.
  const sorted = [...r.shap.cases].sort((a, b) => a.value - b.value)
  const told = [sorted.at(-1)!, sorted[0]]
  const curve = (j: number): ScatterPlot | BarPlot => {
    const c = r.curves[j]
    const title = t(`Previsão conforme ${r.names[j]}`, `Prediction by ${r.names[j]}`)
    return r.groups[j] ? { title, rows: c.x.map((v, i) => ({ name: shownX(r, j, v, t), v: c.y[i] })) }
      : { title, x: r.names[j], y: kinds ? t(`Chance de “${r.about}”`, `Chance of “${r.about}”`) : r.outcome, points: [], lines: [{ name: t('Previsão média', 'Average prediction'), points: c.x.map((v, i): [number, number] => [v, c.y[i]]) }], xRange: [c.x[0], c.x.at(-1)!], yRange: wide(c.y) }
  }
  const drawn = useful ? order.slice(0, 3).filter((o) => r.curves[o.j].x.length > 1).map((o) => curve(o.j)) : []
  const way = trend(r, order[0].j)
  const what = kinds ? t(`a chance de “${r.about}”`, `the chance of “${r.about}”`) : t('a previsão', 'the prediction')
  return {
    id: 'forest', group: 'data', title: t(`Floresta aleatória: ${r.outcome}`, `Random forest: ${r.outcome}`),
    lead: `${t(`Junta ${r.trees} árvores de decisão, cada uma com uma parte dos casos e das variáveis, para prever ${r.outcome}, e depois explica as previsões.`, `Joins ${r.trees} decision trees, each with part of the cases and of the variables, to predict ${r.outcome}, and then explains the predictions.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      from('breiman2001', t('O acerto é medido em casos novos: cada árvore é testada só nos casos que não viu.', 'Accuracy is measured in new cases: each tree is tested only on the cases it did not see.')),
      from('lundberg2020', t('SHAP: reparte cada previsão entre as variáveis, dizendo quanto cada uma empurrou para cima ou para baixo.', 'SHAP: splits each prediction among the variables, saying how much each one pushed it up or down.')),
    ],
    tables: [
      { title: t('Acerta em casos novos?', 'Is it right in new cases?'), corner: t('Previsão', 'Prediction'), columns: [kinds ? t('Acertos', 'Hits') : t('Variação explicada', 'Variation explained')], rows: [{ head: t('Floresta aleatória', 'Random forest'), cells: [{ v: percent(score, t, 1), strong: true }] }, ...(r.rival === null ? [] : [{ head: kinds ? t('Regressão logística', 'Logistic regression') : t('Regressão linear', 'Linear regression'), cells: [{ v: percent(r.rival, t, 1) }] }]), ...(kinds ? [{ head: t('Dizer sempre a mais comum', 'Always saying the most common'), cells: [{ v: percent(r.chance!, t, 1) }] }] : [])], note: kinds ? undefined : t(`Erro típico: ${num(r.rmse!, t)}, na unidade de ${r.outcome}.`, `Typical error: ${num(r.rmse!, t)}, in the unit of ${r.outcome}.`) },
      { title: t('O que mais pesa na previsão?', 'What weighs most in the prediction?'), corner: t('Variável', 'Variable'), columns: [t('SHAP médio', 'Mean SHAP'), kinds ? t('Acertos perdidos sem ela', 'Hits lost without it') : t('Aumento do erro sem ela', 'Increase in error without it')], rows: order.map((o) => ({ head: o.name, cells: [{ v: unit(o.shap), strong: true }, { v: percent(o.drop, t, 1) }] })), note: `${kinds ? t(`SHAP médio: quanto a variável muda, em média, a chance de “${r.about}”.`, `Mean SHAP: how much the variable changes, on average, the chance of “${r.about}”.`) : t(`SHAP médio: quanto a variável muda a previsão, em média, na unidade de ${r.outcome}.`, `Mean SHAP: how much the variable changes the prediction, on average, in the unit of ${r.outcome}.`)} ${t('A outra coluna embaralha a variável e vê quanto o acerto piora.', 'The other column shuffles the variable and sees how much accuracy worsens.')}` },
      { title: t('Duas previsões explicadas', 'Two predictions explained'), corner: t('Variável', 'Variable'), columns: told.map((c, i) => (i ? t(`Caso ${c.row}, previsão mais baixa`, `Case ${c.row}, lowest prediction`) : t(`Caso ${c.row}, previsão mais alta`, `Case ${c.row}, highest prediction`))), rows: [{ head: t('Ponto de partida (média)', 'Starting point (average)'), cells: told.map(() => ({ v: unit(r.shap.base) })) }, ...order.slice(0, 10).map((o) => ({ head: o.name, cells: told.map((c) => ({ v: `${shownX(r, o.j, c.x[o.j], t)}: ${c.phi[o.j] >= 0 ? '+' : '−'}${unit(Math.abs(c.phi[o.j]))}` })) })), { head: t('Previsão', 'Prediction'), cells: told.map((c) => ({ v: unit(c.value), strong: true })) }], note: order.length > 10 ? t('Aparecem as dez variáveis que mais pesam.', 'The ten variables that weigh most are shown.') : undefined },
      ...(kinds ? [{ title: t('Onde ela erra?', 'Where is it wrong?'), corner: t('Era', 'Was'), columns: r.levels!.map((l) => t(`Previu ${l}`, `Predicted ${l}`)), detail: true, rows: r.levels!.map((l, i) => ({ head: l, cells: r.hits![i].map((v, j) => ({ v, digits: 0, strong: i === j })) })) }] : []),
    ],
    bars: [{ title: t('Quanto cada variável pesa (SHAP médio)', 'How much each variable weighs (mean SHAP)'), rows: order.slice(0, 15).map((o) => ({ name: o.name, v: o.shap })) }, ...drawn.filter((v): v is BarPlot => 'rows' in v)],
    scatters: [...drawn.filter((v): v is ScatterPlot => 'points' in v), { title: t('O acerto para de crescer?', 'Does accuracy stop growing?'), x: t('Árvores', 'Trees'), y: kinds ? t('Acertos', 'Hits') : t('Variação explicada', 'Variation explained'), points: [], lines: [{ name: t('Em casos novos', 'In new cases'), points: r.growth.map((g): [number, number] => [g.trees, g.score]) }], xRange: [0, r.trees], yRange: [Math.floor(Math.min(...r.growth.map((g) => g.score), 0.9) * 10) / 10, 1] }],
    advice: [
      !useful ? t('A floresta não prevê melhor do que um palpite. Não interprete os pesos das variáveis.', 'The forest does not predict better than a guess. Do not interpret the weights of the variables.') : kinds ? t(`Acerta ${percent(score, t)} dos casos novos; dizendo sempre a resposta mais comum, seriam ${percent(r.chance!, t)}.`, `It gets ${percent(score, t)} of new cases right; always saying the most common answer would give ${percent(r.chance!, t)}.`) : t(`Explica ${percent(score, t)} da variação de ${r.outcome} em casos novos.`, `It explains ${percent(score, t)} of the variation of ${r.outcome} in new cases.`),
      useful ? t(`O que mais pesa é ${order[0].name}${way === 'up' ? `: quanto maior, maior ${what}` : way === 'down' ? `: quanto maior, menor ${what}` : way === 'turns' ? ', e o efeito muda de sentido ao longo da escala' : ''}.`, `What weighs most is ${order[0].name}${way === 'up' ? `: the higher it is, the higher ${what}` : way === 'down' ? `: the higher it is, the lower ${what}` : way === 'turns' ? ', and the effect changes direction along the scale' : ''}.`) : '',
      better ? t('Ela acerta mais que a regressão comum: há curvas ou combinações que a regressão não vê.', 'It is more accurate than ordinary regression: there are curves or combinations that regression does not see.') : r.rival === null ? '' : worse ? t('A regressão comum acerta mais aqui. Prefira-a: é mais simples e dá valores-p.', 'Ordinary regression is more accurate here. Prefer it: it is simpler and gives p-values.') : t('A regressão comum acerta quase o mesmo. Se o objetivo é explicar, prefira-a: é mais simples.', 'Ordinary regression is almost as accurate. If the goal is to explain, prefer it: it is simpler.'),
      t('O SHAP explica a previsão do modelo, e não a causa das coisas: mexer na variável pode não mudar o resultado.', 'SHAP explains the prediction of the model, not the cause of things: changing the variable may not change the outcome.'),
    ].filter(Boolean),
  }
}
export function forestScript(r: Forest, t: T, all: string): string {
  const words = [...(r.levels ? [r.outcome] : []), ...r.names.filter((_, i) => r.groups[i])]
  return `# ${t('Floresta aleatória; requer', 'Random forest; requires')} install.packages("ranger")
if (requireNamespace("ranger", quietly = TRUE)) local({
d <- na.omit(${all}[${list2r([r.outcome, ...r.names])}])
${words.length ? `for (v in ${list2r(words)}) d[[v]] <- factor(d[[v]])\n` : ''}# ${t('O sorteio do R é outro: os números ficam perto, mas não iguais.', 'R draws differently: the numbers are close, but not the same.')}
m <- ranger::ranger(x = d[-1], y = d[[1]], num.trees = ${r.trees}, mtry = min(${r.tries}, ncol(d) - 1), min.bucket = ${r.least}, min.node.size = ${2 * r.least}, importance = "permutation", seed = ${r.seed})
print(m); print(sort(ranger::importance(m), decreasing = TRUE))
# ${t('Explicação de cada previsão (SHAP); requer', 'Explanation of each prediction (SHAP); requires')} install.packages("treeshap")
${r.levels ? `# ${t('Explica a chance de', 'Explains the chance of')} ${text2r(r.about!)}
` : ''}if (requireNamespace("treeshap", quietly = TRUE)) {
  ${r.levels ? `${t('alvo', 'target')} <- as.numeric(d[[1]] == (if (${text2r(r.about!)} %in% levels(d[[1]])) ${text2r(r.about!)} else levels(d[[1]])[${r.levels.indexOf(r.about!) + 1}]))` : `${t('alvo', 'target')} <- d[[1]]`}
  # ${t('Cada categoria vira uma coluna de 0 e 1; no fim, elas se somam na variável de onde vieram', 'Each category becomes a column of 0 and 1; in the end, they add up in the variable they came from')}
  ${t('partes', 'parts')} <- lapply(d[-1], function(v) if (is.factor(v)) { l <- levels(v); sapply(if (length(l) == 2) l[2] else l, function(k) as.numeric(v == k)) } else cbind(as.numeric(v)))
  x <- as.data.frame(do.call(cbind, ${t('partes', 'parts')})); names(x) <- paste0("x", seq_along(x))
  ${t('origem', 'source')} <- rep(names(d)[-1], sapply(${t('partes', 'parts')}, ncol))
  f <- ranger::ranger(x = x, y = ${t('alvo', 'target')}, num.trees = ${r.trees}, mtry = ${r.tries}, min.bucket = ${r.least}, min.node.size = ${2 * r.least}, seed = ${r.seed})
  phi <- treeshap::treeshap(treeshap::ranger.unify(f, x), x, verbose = FALSE)$shaps
  shap <- sapply(names(d)[-1], function(v) rowSums(phi[, ${t('origem', 'source')} == v, drop = FALSE]))
  print(sort(colMeans(abs(shap)), decreasing = TRUE))  # ${t('SHAP médio', 'mean SHAP')}
  print(head(shap))                                    # ${t('uma linha por caso', 'one row per case')}
}
})
`
}
