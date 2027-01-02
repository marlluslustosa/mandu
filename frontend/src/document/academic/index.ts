import type { AnalysisId, ResultOf } from '../../analyses/compute.ts'
import type { DataAnalysisId, DataResultOf } from '../../stats/compute.ts'
import { change, clusters, loglinear, neural, rules } from './classic.ts'
import { filledWriter } from './filled.ts'
import { special } from './special.ts'
import { survey } from './survey.ts'
import { arrows, forest, lasso, mapping, risk, synthetic, waves } from './wide.ts'
import { canonical, causal, did, discriminant, process, regression, roc, survival } from './effects.ts'
import { agreement, careless, chart, compare, crosstab, describe, factor, inspect, reference, relate, reliability, repeated } from './general.ts'
import { dif, dyads, growth, items, meta, multilevel, panel, series as smoothed, stability, surface, types } from './latent.ts'
import { cbsem, copula, cta, curves, exactFit, fimix, groups, invariance, models, nca, nested, pcm, plausibility, pos, qca, redundancy, simulation, tree } from './model.ts'
import { network, networks } from './network.ts'
import type { Writer } from './writer.ts'

export type { Subject } from './writer.ts'
export { ipma } from './model.ts'

/** Uma análise nova sem escritor não compila: nenhuma sai do relatório sem texto próprio. */
import { timeline } from './timeline.ts'
const series: Writer<DataResultOf<'series'>> = (k, r, s) => ('kind' in r ? timeline(k, r, s) : smoothed(k, r, s))
export const writers: { [K in DataAnalysisId]: Writer<DataResultOf<K>> } & { [K in AnalysisId]: Writer<ResultOf<K>> } = {
  chart, describe, inspect, careless, reliability: filledWriter('reliability', reliability), factor, items, dif, compare: filledWriter('compare', compare), reference, crosstab: filledWriter('crosstab', crosstab), change, loglinear, discriminant, types, clusters, rules, neural, causal, multilevel, network, networks, relate: filledWriter('relate', relate), regression, special, survey, risk, lasso, forest, mapping, arrows, waves, synthetic, process: filledWriter('process', process), canonical, surface, dyads, repeated: filledWriter('repeated', repeated), did, growth, panel, stability, series, survival, agreement, roc, meta,
  exactFit, simulation, nested, redundancy, cta, copula, pcm, pos, tree, fimix, curves, models, nca, qca, cbsem, plausibility, invariance, groups,
}

/** Título acadêmico de cada análise no relatório. */
export const titles: Record<DataAnalysisId | AnalysisId, [pt: string, en: string]> = {
  describe: ['Estatística descritiva', 'Descriptive statistics'],
  chart: ['Representação gráfica', 'Graphical representation'],
  inspect: ['Exame preliminar dos dados', 'Preliminary data examination'],
  careless: ['Respostas sem atenção', 'Careless responding'],
  reliability: ['Análise de confiabilidade', 'Reliability analysis'],
  factor: ['Análise fatorial exploratória', 'Exploratory factor analysis'],
  items: ['Teoria de resposta ao item', 'Item response theory'],
  dif: ['Funcionamento diferencial dos itens', 'Differential item functioning'],
  compare: ['Comparação de médias entre grupos', 'Comparison of means between groups'],
  reference: ['Comparação com um valor de referência', 'Comparison with a reference value'],
  crosstab: ['Associação entre variáveis categóricas', 'Association between categorical variables'],
  change: ['Mudança em respostas categóricas pareadas', 'Change in paired categorical responses'],
  loglinear: ['Modelo log-linear', 'Log-linear model'],
  clusters: ['Análise de agrupamentos', 'Cluster analysis'],
  rules: ['Árvore de decisão', 'Decision tree'],
  neural: ['Rede neural artificial', 'Artificial neural network'],
  discriminant: ['Análise discriminante linear', 'Linear discriminant analysis'],
  types: ['Análise de classes e perfis latentes', 'Latent class and profile analysis'],
  causal: ['Análise por escore de propensão', 'Propensity score analysis'],
  multilevel: ['Modelo multinível', 'Multilevel model'],
  network: ['Análise de redes', 'Network analysis'],
  networks: ['Comparação de redes', 'Network comparison'],
  relate: ['Análise de correlação', 'Correlation analysis'],
  regression: ['Análise de regressão', 'Regression analysis'],
  special: ['Regressão para dados com estrutura especial', 'Regression for data with a special structure'],
  survey: ['Estimação com plano amostral complexo', 'Estimation with a complex sampling design'],
  risk: ['Medidas de risco e de associação', 'Measures of risk and association'],
  lasso: ['Regressão com penalização e seleção de variáveis', 'Penalized regression and variable selection'],
  forest: ['Floresta aleatória', 'Random forest'],
  mapping: ['Análise de correspondência e escalonamento multidimensional', 'Correspondence analysis and multidimensional scaling'],
  arrows: ['Rede bayesiana', 'Bayesian network'],
  waves: ['Diferenças em diferenças com adoção escalonada', 'Difference in differences with staggered adoption'],
  synthetic: ['Controle sintético', 'Synthetic control'],
  process: ['Análise de mediação e moderação', 'Mediation and moderation analysis'],
  canonical: ['Correlação canônica', 'Canonical correlation'],
  surface: ['Regressão polinomial e superfície de resposta', 'Polynomial regression and response surface'],
  dyads: ['Modelo de interdependência ator-parceiro', 'Actor-partner interdependence model'],
  repeated: ['Comparação de medidas repetidas', 'Repeated measures comparison'],
  did: ['Diferenças em diferenças', 'Difference in differences'],
  growth: ['Curva de crescimento latente', 'Latent growth curve'],
  panel: ['Modelo de painel com defasagens cruzadas', 'Cross-lagged panel model'],
  stability: ['Invariância longitudinal da mensuração', 'Longitudinal measurement invariance'],
  series: ['Análise de série temporal', 'Time series analysis'],
  survival: ['Análise de sobrevivência', 'Survival analysis'],
  agreement: ['Concordância entre avaliadores', 'Agreement between raters'],
  roc: ['Análise da curva ROC', 'ROC curve analysis'],
  meta: ['Meta-análise', 'Meta-analysis'],
  exactFit: ['Teste de ajuste exato', 'Exact fit test'],
  simulation: ['Análise de poder por simulação', 'Simulation-based power analysis'],
  nested: ['Dependência entre casos do mesmo grupo', 'Dependence between cases in the same group'],
  redundancy: ['Análise de redundância', 'Redundancy analysis'],
  cta: ['Análise confirmatória de tétrades', 'Confirmatory tetrad analysis'],
  copula: ['Análise de endogeneidade', 'Endogeneity analysis'],
  pcm: ['Contribuição preditiva do mediador', 'Predictive contribution of the mediator'],
  pos: ['Segmentação orientada à predição', 'Prediction-oriented segmentation'],
  tree: ['Heterogeneidade segundo variáveis observadas (PATHMOX)', 'Heterogeneity by observed variables (PATHMOX)'],
  fimix: ['Heterogeneidade não observada (FIMIX-PLS)', 'Unobserved heterogeneity (FIMIX-PLS)'],
  curves: ['Efeitos não lineares', 'Nonlinear effects'],
  models: ['Comparação de modelos', 'Model comparison'],
  nca: ['Análise de condição necessária', 'Necessary condition analysis'],
  qca: ['Análise qualitativa comparativa (fsQCA)', 'Qualitative comparative analysis (fsQCA)'],
  cbsem: ['Estimação por CB-SEM', 'CB-SEM estimation'],
  plausibility: ['Plausibilidade do modelo', 'Model plausibility'],
  invariance: ['Invariância da mensuração entre grupos', 'Measurement invariance between groups'],
  groups: ['Análise multigrupo', 'Multigroup analysis'],
}
