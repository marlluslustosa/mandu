import type { T } from '../i18n.ts'
import type { Cell, Section } from '../report/types.ts'
import { list2r } from './columns.ts'
import type { Neural, Score } from './neural.ts'
import { cases, from, num, percent } from './text.ts'

export const mainScore = (s: Score) => s.correct ?? s.r2!
/** Ganho que paga a perda de clareza: dois pontos percentuais. */
export const WORTH = 0.02
/** Queda do acerto entre o treino e os casos novos que denuncia a rede que decorou. */
export const MEMORY = 0.1

export function neuralSection(r: Neural, t: T): Section {
  const two = r.network.auc !== undefined
  const words = !!r.levels
  const gain = mainScore(r.network) - mainScore(r.regression)
  const gap = mainScore(r.training) - mainScore(r.network)
  const row = (head: string, s: Score) => ({ head, cells: (words ? [{ v: percent(s.correct!, t, 1), strong: true }, { v: s.loss! }, ...(two ? [{ v: s.auc! }] : [])] : [{ v: s.r2!, strong: true }, { v: s.rmse!, digits: 2 }]) as Cell[] })
  const order = r.names.map((name, i) => ({ name, v: 100 * r.importance[i] })).sort((a, b) => b.v - a.v)
  const useful = words ? mainScore(r.network) > r.chance! + WORTH : mainScore(r.network) > WORTH
  const plain = words ? t('Regressão logística', 'Logistic regression') : t('Regressão linear', 'Linear regression')
  return {
    id: 'neural', group: 'data', title: t(`Rede neural: ${r.outcome}`, `Neural network: ${r.outcome}`),
    lead: `${t(`Aprende a prever ${r.outcome} e compara o resultado com o de uma regressão, sempre em casos que nenhuma das duas viu.`, `Learns to predict ${r.outcome} and compares the result with that of a regression, always in cases neither of them has seen.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      from('rumelhart1986', t('Rede com uma camada escondida: cada neurônio combina as entradas, e a saída combina os neurônios. Ela aprende curvas e combinações que a regressão não vê.', 'Network with one hidden layer: each neuron combines the inputs, and the output combines the neurons. It learns curves and combinations that regression does not see.')),
      from('venables2002', t('Penalização dos pesos: impede que a rede decore os casos. É a mesma do pacote nnet, do R.', 'Weight penalty: keeps the network from memorizing the cases. It is the same as in the nnet package, in R.')),
      from('breiman2001', t('Importância: quanto a previsão piora quando se embaralha a coluna.', 'Importance: how much the prediction worsens when the column is shuffled.')),
    ],
    tables: [
      {
        title: t('A rede prevê melhor do que a regressão?', 'Does the network predict better than regression?'), corner: t('Em casos que não viu', 'In cases it has not seen'), columns: words ? [t('Acerto', 'Hits'), t('Entropia (menor é melhor)', 'Entropy (lower is better)'), ...(two ? [t('Área sob a curva ROC', 'Area under the ROC curve')] : [])] : [t('Variação prevista (R²)', 'Variation predicted (R²)'), t(`Erro típico, na unidade de ${r.outcome}`, `Typical error, in the unit of ${r.outcome}`)],
        rows: [row(t('Rede neural', 'Neural network'), r.network), row(plain, r.regression)],
        note: `${words ? t(`Apostar sempre na resposta mais comum acertaria ${percent(r.chance!, t, 1)}. `, `Always betting on the most common answer would get ${percent(r.chance!, t, 1)} right. `) : ''}${t(`Os casos foram divididos em ${r.folds} partes, e cada uma foi prevista por uma rede treinada com as outras.`, `The cases were divided into ${r.folds} parts, and each was predicted by a network trained on the others.`)}`,
      },
      ...(r.hits ? [{ title: t('Onde a rede acerta e onde erra?', 'Where is the network right and where is it wrong?'), corner: t('Resultado verdadeiro', 'True outcome'), columns: [...r.levels!.map((l) => t(`Previu ${l}`, `Predicted ${l}`)), t('Acerto', 'Hits')], rows: r.hits.map((h, i) => ({ head: r.levels![i], cells: [...h.map((v, j) => ({ v, digits: 0, strong: i === j })), { v: percent(h[i] / h.reduce((a, b) => a + b, 0), t, 1) }] })) }] : []),
      { title: t('Como a rede foi montada', 'How the network was built'), corner: t('Medida', 'Measure'), detail: true, columns: [t('Valor', 'Value')], rows: [
        { head: t('Neurônios na camada escondida', 'Neurons in the hidden layer'), cells: [{ v: r.hidden, digits: 0 }] }, { head: t('Pesos ajustados', 'Weights adjusted'), cells: [{ v: r.weights, digits: 0 }] }, { head: t('Penalização dos pesos', 'Weight penalty'), cells: [{ v: r.decay, digits: 2 }] },
        { head: t('Partidas por treino', 'Starts per training'), cells: [{ v: r.starts, digits: 0 }] }, { head: words ? t('Acerto nos próprios casos do treino', 'Hits in the training cases themselves') : t('R² nos próprios casos do treino', 'R² in the training cases themselves'), cells: [words ? { v: percent(r.training.correct!, t, 1) } : { v: r.training.r2! }] },
      ] },
    ],
    bars: [{ title: words ? t('Quanto o acerto cai sem cada coluna, em pontos percentuais', 'How much the hits fall without each column, in percentage points') : t('Quanto o R² cai sem cada coluna, em pontos percentuais', 'How much the R² falls without each column, in percentage points'), digits: 1, rows: order.map((x) => ({ name: x.name, v: x.v })) }],
    advice: [
      !useful ? t('Nem a rede prevê bem os casos novos. Estas colunas trazem pouca informação sobre o resultado.', 'Not even the network predicts new cases well. These columns carry little information about the outcome.')
        : gain > WORTH ? t(`A rede prevê melhor do que a regressão por ${num(100 * gain, t, 1)} pontos percentuais. Há curvas ou combinações que a regressão não vê.`, `The network predicts better than regression by ${num(100 * gain, t, 1)} percentage points. There are curves or combinations that regression does not see.`)
          : t(`A rede não prevê melhor do que a regressão (diferença de ${num(100 * gain, t, 1)} pontos percentuais). Fique com a regressão, que também explica.`, `The network does not predict better than regression (a difference of ${num(100 * gain, t, 1)} percentage points). Stay with regression, which also explains.`),
      ...(gap > MEMORY ? [t(`A rede vai bem melhor nos casos do treino (${percent(mainScore(r.training), t)}) do que nos novos (${percent(mainScore(r.network), t)}): ela decorou parte deles. Use menos neurônios ou mais penalização.`, `The network does much better on the training cases (${percent(mainScore(r.training), t)}) than on new ones (${percent(mainScore(r.network), t)}): it memorized part of them. Use fewer neurons or more penalty.`)] : []),
      ...(r.n < 10 * r.weights ? [t(`São ${r.weights} pesos para ${r.n} casos. Com tão pouca gente, trate o resultado como uma primeira ideia.`, `There are ${r.weights} weights for ${r.n} cases. With so few people, treat the result as a first idea.`)] : []),
      t('A rede serve para prever. Ela não testa hipóteses e não mostra o sentido de cada efeito.', 'The network is for predicting. It does not test hypotheses and does not show the direction of each effect.'),
    ],
  }
}
export function neuralScript(r: Neural, o: { categorical?: string[] }, t: T, all: string): string {
  return `# ${t('Rede neural de uma camada; o nnet já vem com o R', 'One-layer neural network; nnet comes with R')}
d <- na.omit(${all}[${list2r([r.outcome, ...r.names])}])
${o.categorical?.length ? `for (v in intersect(names(d), ${list2r(o.categorical)})) d[[v]] <- factor(d[[v]])\n` : ''}x <- scale(model.matrix(~ ., d[-1])[, -1, drop = FALSE])
${r.levels ? 'y <- factor(d[[1]]); alvo <- if (nlevels(y) == 2) matrix(as.integer(y) - 1) else nnet::class.ind(y)' : 'y <- d[[1]]; alvo <- scale(y)'}
rede <- function(linhas) {
  todas <- lapply(${`seq_len(${r.starts})`}, function(i) nnet::nnet(x[linhas, , drop = FALSE], alvo[linhas, , drop = FALSE], size = ${r.hidden}, decay = ${r.decay}, rang = 0.5, maxit = 200, MaxNWts = 1e5, trace = FALSE, ${r.levels ? (r.levels.length === 2 ? 'entropy = TRUE' : 'softmax = TRUE') : 'linout = TRUE'}))
  todas[[which.min(vapply(todas, function(m) m$value, 0))]]
}
# ${t('Os sorteios do R são outros: o acerto varia um pouco.', 'R draws other numbers: the hit rate varies a little.')}
set.seed(${r.seed}); parte <- sample(rep_len(seq_len(${r.folds}), nrow(x))); p <- alvo * 0
for (k in seq_len(${r.folds})) p[parte == k, ] <- predict(rede(parte != k), x[parte == k, , drop = FALSE])
${r.levels ? (r.levels.length === 2 ? 'print(mean((p[, 1] > 0.5) == (alvo[, 1] == 1)))' : 'print(mean(levels(y)[max.col(p)] == y))') : 'print(1 - sum((alvo - p)^2) / sum(alvo^2))'}
`
}
