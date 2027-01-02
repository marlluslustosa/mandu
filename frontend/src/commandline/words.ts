import type { Text } from '../i18n.ts'

/** Um comando do Stata que o Mandu entende. `min` é a menor abreviação aceita, como lá. */
export interface Word { name: string; min?: number; /** Como se escreve. */ form: Text; what: Text }
const w = (name: string, min: number | undefined, pt: string, en: string, doesPt: string, doesEn: string): Word => ({ name, ...(min ? { min } : {}), form: { pt, en }, what: { pt: doesPt, en: doesEn } })

/** Na ordem em que a ajuda os mostra. Comandos que só abrem uma janela vêm em `windows`. */
export const words: Word[] = [
  w('summarize', 2, 'summarize colunas', 'summarize columns', 'Médias, desvios e distribuição', 'Means, deviations and distribution'),
  w('tabulate', 2, 'tabulate linha coluna', 'tabulate row column', 'Frequências de uma coluna ou tabela cruzada de duas', 'Frequencies of one column or a crosstab of two'),
  w('inspect', 3, 'inspect colunas', 'inspect columns', 'Valores estranhos e respostas em branco', 'Odd values and blank answers'),
  w('ttest', undefined, 'ttest y, by(grupo)   ·   ttest antes == depois   ·   ttest y == 5', 'ttest y, by(group)   ·   ttest before == after   ·   ttest y == 5', 'Teste t: grupos, pares ou um valor', 't-test: groups, pairs or a value'),
  w('ranksum', undefined, 'ranksum y, by(grupo)', 'ranksum y, by(group)', 'Mann-Whitney, junto com a comparação das médias', 'Mann-Whitney, along with the comparison of means'),
  w('oneway', undefined, 'oneway y grupo, bonferroni', 'oneway y group, bonferroni', 'ANOVA de um fator', 'One-way ANOVA'),
  w('kwallis', undefined, 'kwallis y, by(grupo)', 'kwallis y, by(group)', 'Kruskal-Wallis, junto com a comparação das médias', 'Kruskal-Wallis, along with the comparison of means'),
  w('anova', undefined, 'anova y grupo1##grupo2 c.idade', 'anova y group1##group2 c.age', 'ANOVA de dois fatores e ANCOVA', 'Two-way ANOVA and ANCOVA'),
  w('signrank', undefined, 'signrank antes = depois', 'signrank before = after', 'Wilcoxon, junto com a comparação das médias', 'Wilcoxon, along with the comparison of means'),
  w('correlate', 3, 'correlate colunas', 'correlate columns', 'Correlação de Pearson', 'Pearson correlation'),
  w('pwcorr', undefined, 'pwcorr colunas, sig', 'pwcorr columns, sig', 'Correlação de Pearson, com os valores-p', 'Pearson correlation, with p-values'),
  w('spearman', undefined, 'spearman colunas', 'spearman columns', 'Correlação de Spearman', 'Spearman correlation'),
  w('ktau', undefined, 'ktau colunas', 'ktau columns', 'Correlação de Kendall', 'Kendall correlation'),
  w('regress', 3, 'regress y x1 x2 i.categoria', 'regress y x1 x2 i.category', 'Regressão linear', 'Linear regression'),
  w('logit', undefined, 'logit y x1 x2', 'logit y x1 x2', 'Regressão logística', 'Logistic regression'),
  w('logistic', 5, 'logistic y x1 x2', 'logistic y x1 x2', 'Regressão logística, com razões de chances', 'Logistic regression, with odds ratios'),
  w('ologit', 4, 'ologit y x1 x2', 'ologit y x1 x2', 'Regressão ordinal', 'Ordinal regression'),
  w('mlogit', 4, 'mlogit y x1 x2', 'mlogit y x1 x2', 'Regressão multinomial', 'Multinomial regression'),
  w('poisson', undefined, 'poisson y x1 x2', 'poisson y x1 x2', 'Regressão de contagem', 'Count regression'),
  w('nbreg', undefined, 'nbreg y x1 x2', 'nbreg y x1 x2', 'Regressão de contagem com variação alta', 'Count regression with high variation'),
  w('probit', 4, 'probit y x1 x2', 'probit y x1 x2', 'Sim ou não, com o efeito em pontos percentuais', 'Yes or no, with the effect in percentage points'),
  w('tobit', undefined, 'tobit y x1 x2, ll(0)   ·   ll ul', 'tobit y x1 x2, ll(0)   ·   ll ul', 'Muitas respostas paradas no mínimo ou no máximo', 'Many answers stuck at the minimum or maximum'),
  w('qreg', undefined, 'qreg y x1 x2, quantile(.5)', 'qreg y x1 x2, quantile(.5)', 'Regressão para a mediana ou outro ponto', 'Regression for the median or another point'),
  w('heckman', undefined, 'heckman y x1 x2, select(z1 z2 x1 x2)', 'heckman y x1 x2, select(z1 z2 x1 x2)', 'Resultado que só existe para uma parte', 'Outcome that only exists for some'),
  w('ivregress', undefined, 'ivregress 2sls y x1 (x2 = z1 z2)', 'ivregress 2sls y x1 (x2 = z1 z2)', 'Variáveis instrumentais', 'Instrumental variables'),
  w('xtset', undefined, 'xtset pessoa ano', 'xtset person year', 'Diz quem se repete e em que momento', 'Says who repeats and at which moment'),
  w('zip', undefined, 'zip y x1 x2, inflate(x1 x2)', 'zip y x1 x2, inflate(x1 x2)', 'Contagem com zeros em excesso (Poisson)', 'Count with excess zeros (Poisson)'),
  w('zinb', undefined, 'zinb y x1 x2, inflate(x1 x2)', 'zinb y x1 x2, inflate(x1 x2)', 'Contagem com zeros em excesso (binomial negativa)', 'Count with excess zeros (negative binomial)'),
  w('fracreg', undefined, 'fracreg logit y x1 x2', 'fracreg logit y x1 x2', 'Resultado que é uma proporção', 'Outcome that is a proportion'),
  w('glm', undefined, 'glm y x1 x2, family(gamma) link(log)', 'glm y x1 x2, family(gamma) link(log)', 'Regressão gama, para valores positivos e desiguais', 'Gamma regression, for positive and uneven values'),
  w('clogit', undefined, 'clogit y x1 x2, group(par) or', 'clogit y x1 x2, group(pair) or', 'Logística dentro de pares ou conjuntos', 'Logistic within pairs or sets'),
  w('melogit', undefined, 'melogit y x1 x2 || escola:, or', 'melogit y x1 x2 || school:, or', 'Logística com pessoas em grupos', 'Logistic with people in groups'),
  w('mepoisson', undefined, 'mepoisson y x1 x2 || escola:, irr', 'mepoisson y x1 x2 || school:, irr', 'Contagem com pessoas em grupos', 'Count with people in groups'),
  w('rdrobust', undefined, 'rdrobust y nota, c(60) fuzzy(recebeu)', 'rdrobust y score, c(60) fuzzy(received)', 'Regressão descontínua: o salto num ponto de corte', 'Regression discontinuity: the jump at a cutoff'),
  w('xtlogit', undefined, 'xtlogit y x1 x2, fe   ·   re', 'xtlogit y x1 x2, fe   ·   re', 'Logística em painel, depois do xtset', 'Logistic in a panel, after xtset'),
  w('xtpoisson', undefined, 'xtpoisson y x1 x2, normal', 'xtpoisson y x1 x2, normal', 'Contagem em painel, depois do xtset', 'Count in a panel, after xtset'),
  w('xtabond', undefined, 'xtabond y x1 x2, lags(1) twostep vce(robust)', 'xtabond y x1 x2, lags(1) twostep vce(robust)', 'Painel dinâmico de Arellano e Bond, depois do xtset', 'Arellano and Bond dynamic panel, after xtset'),
  w('xtreg', undefined, 'xtreg y x1 x2 i.ano, fe vce(robust)', 'xtreg y x1 x2 i.year, fe vce(robust)', 'Painel com efeitos fixos ou aleatórios, depois do xtset', 'Panel with fixed or random effects, after xtset'),
  w('svyset', undefined, 'svyset conglomerado [pweight=peso], strata(estrato) fpc(n)', 'svyset cluster [pweight=weight], strata(stratum) fpc(n)', 'Diz como a amostra da pesquisa foi sorteada', 'Says how the survey sample was drawn'),
  w('svy', undefined, 'svy: mean y, over(grupo)   ·   svy: logit y x1 x2', 'svy: mean y, over(group)   ·   svy: logit y x1 x2', 'Média, proporção ou regressão com o plano da amostra, depois do svyset', 'Mean, proportion or regression with the sampling design, after svyset'),
  w('mixed', undefined, 'mixed y x1 || turma: x1', 'mixed y x1 || class: x1', 'Modelo multinível', 'Multilevel model'),
  w('stset', undefined, 'stset tempo, failure(evento)', 'stset time, failure(event)', 'Diz qual é o tempo e qual é o acontecimento', 'Says which is the time and which is the event'),
  w('stcox', undefined, 'stcox x1 x2', 'stcox x1 x2', 'Regressão de Cox, depois do stset', 'Cox regression, after stset'),
  w('streg', undefined, 'streg x1 x2, dist(weibull) time', 'streg x1 x2, dist(weibull) time', 'Curva do tempo com forma definida, depois do stset', 'Time curve with a defined shape, after stset'),
  w('arima', undefined, 'arima y, arima(1,1,1) sarima(0,1,1,12)', 'arima y, arima(1,1,1) sarima(0,1,1,12)', 'Previsão pelos valores anteriores', 'Forecast from the previous values'),
  w('arch', undefined, 'arch y, arch(1) garch(1)', 'arch y, arch(1) garch(1)', 'Épocas calmas e agitadas (GARCH)', 'Calm and turbulent periods (GARCH)'),
  w('var', undefined, 'var y1 y2, lags(1/2)', 'var y1 y2, lags(1/2)', 'Se uma série ajuda a prever outra (Granger)', 'Whether one series helps predict another (Granger)'),
  w('dfuller', undefined, 'dfuller y', 'dfuller y', 'Se a série muda de nível, dentro do ARIMA', 'Whether the series changes level, within ARIMA'),
  w('sts', undefined, 'sts test grupo   ·   sts graph', 'sts test group   ·   sts graph', 'Kaplan-Meier e log-rank, depois do stset', 'Kaplan-Meier and log-rank, after stset'),
  w('alpha', undefined, 'alpha colunas', 'alpha columns', 'Alfa de Cronbach e confiabilidade', 'Cronbach’s alpha and reliability'),
  w('factor', 3, 'factor colunas, factors(3)', 'factor columns, factors(3)', 'Análise fatorial', 'Factor analysis'),
  w('pca', undefined, 'pca colunas, components(2)', 'pca columns, components(2)', 'Componentes principais', 'Principal components'),
  w('irt', undefined, 'irt 2pl colunas', 'irt 2pl columns', 'Teoria de resposta ao item', 'Item response theory'),
  w('kap', undefined, 'kap avaliador1 avaliador2', 'kap rater1 rater2', 'Concordância (kappa)', 'Agreement (kappa)'),
  w('roctab', undefined, 'roctab doente exame', 'roctab ill test', 'Curva ROC', 'ROC curve'),
  w('roccomp', undefined, 'roccomp doente exame1 exame2', 'roccomp ill test1 test2', 'Compara curvas ROC', 'Compares ROC curves'),
  w('mcc', undefined, 'mcc antes depois', 'mcc before after', 'McNemar', 'McNemar'),
  w('canon', undefined, 'canon (a1 a2) (b1 b2)', 'canon (a1 a2) (b1 b2)', 'Correlação canônica', 'Canonical correlation'),
  w('discrim', undefined, 'discrim lda x1 x2, group(grupo)', 'discrim lda x1 x2, group(group)', 'Análise discriminante', 'Discriminant analysis'),
  w('cluster', undefined, 'cluster kmeans x1 x2, k(3)', 'cluster kmeans x1 x2, k(3)', 'Agrupamentos', 'Clusters'),
  w('histogram', 4, 'histogram coluna', 'histogram column', 'Histograma', 'Histogram'),
  w('scatter', 2, 'scatter y x', 'scatter y x', 'Gráfico de dispersão', 'Scatter plot'),
  w('graph', 2, 'graph bar y, over(grupo)', 'graph bar y, over(group)', 'Gráfico das médias por grupo', 'Chart of the means by group'),
  w('plssem', undefined, 'plssem (A > a1 a2) (B > b1 b2), structural(B A)', 'plssem (A > a1 a2) (B > b1 b2), structural(B A)', 'Desenha e calcula o modelo PLS-SEM', 'Draws and calculates the PLS-SEM model'),
]
/** Abrem a tela ou a janela que faz aquilo no Mandu. */
export const windows = {
  browse: ['viewRows', 2], edit: ['viewRows', 2], list: ['viewRows', 1], describe: ['viewColumns', 1], codebook: ['viewColumns', undefined], use: ['import', 1], import: ['import', 3], insheet: ['import', undefined], sysuse: ['examples', undefined], webuse: ['examples', undefined],
  save: ['save', 2], generate: ['formula', 1], replace: ['formula', undefined], egen: ['combine', undefined], recode: ['values', undefined], keep: ['cases', undefined], drop: ['cases', undefined], label: ['labels', 2], merge: ['join', 3], append: ['join', 3], reshape: ['reshape', undefined],
  power: ['sample', undefined], help: ['stata', 1], undo: ['undo', undefined],
} as const
export type WindowWord = keyof typeof windows
/** O que mais se digita e aqui não existe como comando. */
export const elsewhere: Record<string, Text> = {
  predict: { pt: 'Os resíduos e as verificações já vêm no relatório de cada regressão.', en: 'The residuals and the checks already come in the report of each regression.' },
  estat: { pt: 'As verificações do modelo já vêm no relatório, junto com os resultados.', en: 'The model checks already come in the report, along with the results.' },
  margins: { pt: 'O efeito em pontos percentuais já vem no relatório de logit e probit.', en: 'The effect in percentage points already comes in the report of logit and probit.' },
  hausman: { pt: 'O teste de Hausman já vem no relatório do xtreg, com os dois modelos lado a lado.', en: 'The Hausman test already comes in the xtreg report, with the two models side by side.' },
  tsset: { pt: 'Não precisa: o Mandu lê a série na ordem das linhas, da mais antiga à mais nova.', en: 'Not needed: Mandu reads the series in the order of the rows, from oldest to newest.' },
  vargranger: { pt: 'O teste de Granger já vem no relatório do var.', en: 'The Granger test already comes in the var report.' },
  irf: { pt: 'As respostas a um salto já vêm no relatório do var, em gráficos.', en: 'The responses to a jump already come in the var report, as charts.' },
  sem: { pt: 'Desenhe o modelo na tela Modelo e peça CB-SEM no menu Estatísticas, ou use plssem.', en: 'Draw the model on the Model screen and ask for CB-SEM in the Statistics menu, or use plssem.' },
  do: { pt: 'Copie as linhas do seu do-file e cole aqui: o Mandu roda uma por uma.', en: 'Copy the lines of your do-file and paste them here: Mandu runs them one by one.' },
  ssc: { pt: 'Não há pacotes do Stata aqui. Para pacotes do R, use a tela RStudio-like, no menu R.', en: 'There are no Stata packages here. For R packages, use the RStudio-like screen, in the R menu.' },
}
elsewhere.test = elsewhere.estat

const short = (name: string, min: number | undefined, typed: string) => name === typed || (!!min && typed.length >= min && name.startsWith(typed))
export const findWord = (typed: string): Word | undefined => words.find((x) => short(x.name, x.min, typed))
export const findWindow = (typed: string): WindowWord | undefined => (Object.keys(windows) as WindowWord[]).find((k) => short(k, windows[k][1], typed))
