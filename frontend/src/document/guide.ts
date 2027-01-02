import type { AnalysisId } from '../analyses/compute.ts'
import type { DataAnalysisId } from '../stats/compute.ts'

/** Objetivo da análise e o que ela não permite afirmar, em registro acadêmico. Cada par vem em português e inglês. */
export interface Guide { ask: [pt: string, en: string]; limit: [pt: string, en: string] }

/** Uma análise nova sem texto aqui não compila: nenhuma sai do relatório sem explicação. */
export const guide: Record<DataAnalysisId | AnalysisId, Guide> = {
  describe: {
    ask: ['A estatística descritiva resume a distribuição de cada variável. Para variáveis numéricas, apresentam-se medidas de tendência central, dispersão e forma; para variáveis categóricas, as frequências.', 'Descriptive statistics summarize the distribution of each variable. For numerical variables, measures of central tendency, dispersion and shape are presented; for categorical variables, frequencies.'],
    limit: ['As diferenças descritas referem-se à amostra; a sua generalização para a população requer testes inferenciais.', 'The differences described refer to the sample; generalizing them to the population requires inferential tests.'],
  },
  chart: {
    ask: ['A representação gráfica permite examinar a forma das distribuições e o padrão das relações, que as medidas-resumo podem ocultar.', 'Graphical representation allows the shape of the distributions and the pattern of the relationships, which summary measures may conceal, to be examined.'],
    limit: ['O gráfico tem finalidade descritiva; diferenças e relações visíveis nele requerem teste estatístico para serem generalizadas.', 'The chart has a descriptive purpose; differences and relationships visible in it require statistical testing to be generalized.'],
  },
  inspect: {
    ask: ['O exame preliminar dos dados verifica a extensão e o padrão dos valores ausentes, a presença de observações atípicas, a ocorrência de respostas invariantes e a forma das distribuições.', 'The preliminary examination of the data verifies the extent and pattern of missing values, the presence of outliers, the occurrence of invariant responses and the shape of the distributions.'],
    limit: ['A identificação de um caso atípico não constitui, por si só, motivo para excluí-lo; a exclusão requer justificativa substantiva e deve ser relatada.', 'Flagging a case as an outlier is not in itself a reason to exclude it; exclusion requires substantive justification and must be reported.'],
  },
  careless: {
    ask: ['A análise de respostas sem atenção identifica participantes cujo padrão de resposta sugere que os itens não foram lidos, situação que introduz erro de medida e pode distorcer as relações estimadas.', 'The analysis of careless responding identifies participants whose response pattern suggests that the items were not read, a situation that introduces measurement error and may distort the estimated relationships.'],
    limit: ['Os índices fornecem indícios, e não provas, de desatenção. A exclusão de participantes requer justificativa e deve ser acompanhada dos resultados obtidos com e sem eles.', 'The indices provide signs, not proof, of carelessness. The exclusion of participants requires justification and must be accompanied by the results obtained with and without them.'],
  },
  reliability: {
    ask: ['A análise de confiabilidade estima a proporção da variância do escore total atribuída à variância verdadeira, com base na consistência interna dos itens.', 'Reliability analysis estimates the proportion of the variance of the total score attributable to true variance, based on the internal consistency of the items.'],
    limit: ['A consistência interna não é evidência de unidimensionalidade nem de validade da medida.', 'Internal consistency is not evidence of the unidimensionality or validity of the measure.'],
  },
  factor: {
    ask: ['A análise fatorial exploratória investiga a estrutura latente de um conjunto de itens, sem definir previamente a que fator cada um pertence.', 'Exploratory factor analysis investigates the latent structure of a set of items, without specifying in advance the factor to which each one belongs.'],
    limit: ['A interpretação e a denominação dos fatores dependem do conteúdo dos itens e da teoria. A estrutura encontrada é exploratória, e a sua confirmação requer uma amostra independente.', 'The interpretation and naming of the factors depend on the content of the items and on theory. The structure found is exploratory, and its confirmation requires an independent sample.'],
  },
  items: {
    ask: ['A teoria de resposta ao item modela a probabilidade de cada resposta em função do traço latente do indivíduo e das propriedades do item.', 'Item response theory models the probability of each response as a function of the latent trait of the individual and of the properties of the item.'],
    limit: ['O modelo pressupõe unidimensionalidade e independência local. A exclusão de um item com baixa discriminação deve considerar também a cobertura do conteúdo.', 'The model assumes unidimensionality and local independence. Removing an item with low discrimination should also take content coverage into account.'],
  },
  dif: {
    ask: ['A análise verifica se indivíduos de grupos diferentes, com o mesmo escore total, têm a mesma distribuição de respostas em cada item.', 'The analysis verifies whether individuals from different groups, with the same total score, have the same distribution of responses on each item.'],
    limit: ['A presença de DIF não identifica a sua causa, que pode residir na redação, na tradução ou em diferenças substantivas entre os grupos.', 'The presence of DIF does not identify its cause, which may lie in the wording, in the translation or in substantive differences between the groups.'],
  },
  compare: {
    ask: ['A comparação de médias avalia a hipótese nula de que as médias populacionais dos grupos são iguais.', 'The comparison of means evaluates the null hypothesis that the population means of the groups are equal.'],
    limit: ['Na ausência de alocação aleatória, as diferenças entre os grupos não podem ser atribuídas exclusivamente à variável de agrupamento.', 'In the absence of random allocation, the differences between the groups cannot be attributed exclusively to the grouping variable.'],
  },
  reference: {
    ask: ['O teste avalia a hipótese nula de que a média ou a proporção populacional é igual a um valor de referência conhecido.', 'The test evaluates the null hypothesis that the population mean or proportion equals a known reference value.'],
    limit: ['O valor de referência é tratado como exato. Se ele provém de outra amostra, a sua incerteza não está incluída no resultado.', 'The reference value is treated as exact. If it comes from another sample, its uncertainty is not included in the result.'],
  },
  crosstab: {
    ask: ['A análise da tabela de contingência avalia a associação entre duas variáveis categóricas.', 'The analysis of the contingency table evaluates the association between two categorical variables.'],
    limit: ['A associação entre variáveis categóricas não indica direção de influência nem exclui o efeito de terceiras variáveis.', 'The association between categorical variables does not indicate the direction of influence, nor does it rule out the effect of third variables.'],
  },
  change: {
    ask: ['O teste de McNemar avalia a hipótese nula de que a distribuição de uma resposta categórica é a mesma em duas medições dos mesmos participantes.', 'The McNemar test evaluates the null hypothesis that the distribution of a categorical response is the same in two measurements of the same participants.'],
    limit: ['Sem grupo de comparação, a mudança observada não pode ser atribuída a uma intervenção, pois outros fatores podem ter atuado no período.', 'Without a comparison group, the observed change cannot be attributed to an intervention, as other factors may have operated in the period.'],
  },
  loglinear: {
    ask: ['O modelo log-linear descreve a estrutura de associação entre três ou mais variáveis categóricas, sem distinguir variável dependente e independentes.', 'The log-linear model describes the association structure among three or more categorical variables, without distinguishing dependent and independent variables.'],
    limit: ['A seleção do modelo pelos próprios dados é exploratória, e os testes perdem precisão quando há frequências esperadas baixas.', 'Data-driven model selection is exploratory, and the tests lose precision when expected frequencies are low.'],
  },
  clusters: {
    ask: ['A análise de agrupamentos reúne casos com valores semelhantes em um conjunto de variáveis numéricas.', 'Cluster analysis brings together cases with similar values on a set of numerical variables.'],
    limit: ['O procedimento produz grupos mesmo quando não há estrutura nos dados. A solução depende das variáveis e do método escolhidos e requer replicação em outra amostra.', 'The procedure produces groups even when there is no structure in the data. The solution depends on the chosen variables and method and requires replication in another sample.'],
  },
  rules: {
    ask: ['A árvore de decisão particiona os casos por divisões binárias sucessivas das variáveis explicativas, a fim de predizer o resultado.', 'The decision tree partitions the cases through successive binary splits of the explanatory variables, in order to predict the outcome.'],
    limit: ['A estrutura da árvore é sensível a pequenas alterações da amostra, e as divisões expressam associações, não efeitos causais.', 'The structure of the tree is sensitive to small changes in the sample, and the splits express associations, not causal effects.'],
  },
  neural: {
    ask: ['A rede neural de camada única estima uma função não linear das variáveis explicativas, com a finalidade de predizer o resultado.', 'The single-layer neural network estimates a nonlinear function of the explanatory variables, for the purpose of predicting the outcome.'],
    limit: ['Os pesos da rede não têm interpretação substantiva direta, e a capacidade preditiva se refere a casos semelhantes aos desta amostra.', 'The network weights have no direct substantive interpretation, and the predictive ability refers to cases similar to those in this sample.'],
  },
  discriminant: {
    ask: ['A análise discriminante linear identifica as combinações de variáveis que melhor diferenciam grupos definidos previamente e avalia a acurácia da classificação que elas permitem.', 'Linear discriminant analysis identifies the combinations of variables that best differentiate previously defined groups and evaluates the accuracy of the classification they allow.'],
    limit: ['A análise pressupõe matrizes de covariâncias iguais entre os grupos, e a acurácia obtida se refere a casos semelhantes aos desta amostra.', 'The analysis assumes equal covariance matrices across groups, and the accuracy obtained refers to cases similar to those in this sample.'],
  },
  types: {
    ask: ['A modelagem de mistura identifica subgrupos não observados de indivíduos com padrões de resposta semelhantes.', 'Mixture modeling identifies unobserved subgroups of individuals with similar response patterns.'],
    limit: ['As classes são uma representação estatística dos dados e não comprovam a existência de grupos distintos na população. A sua denominação é interpretativa, e a solução requer replicação em outra amostra.', 'The classes are a statistical representation of the data and do not prove the existence of distinct groups in the population. Their naming is interpretative, and the solution requires replication in another sample.'],
  },
  causal: {
    ask: ['A análise por escore de propensão estima a diferença no resultado entre indivíduos expostos e não expostos com distribuições semelhantes das covariáveis observadas.', 'Propensity score analysis estimates the difference in the outcome between exposed and unexposed individuals with similar distributions of the observed covariates.'],
    limit: ['A interpretação causal depende do pressuposto de ausência de confundimento por variáveis não observadas, que os dados não permitem verificar, e de que as covariáveis sejam anteriores à exposição.', 'A causal interpretation depends on the assumption of no confounding by unobserved variables, which the data cannot verify, and on the covariates preceding the exposure.'],
  },
  multilevel: {
    ask: ['O modelo linear multinível analisa dados com estrutura hierárquica, em que as observações estão aninhadas em grupos, e decompõe a variância do resultado entre os dois níveis.', 'The multilevel linear model analyzes data with a hierarchical structure, in which observations are nested in groups, and decomposes the variance of the outcome between the two levels.'],
    limit: ['Associações entre grupos não se transferem para o nível individual, nem o inverso (falácia ecológica).', 'Associations between groups do not transfer to the individual level, nor the reverse (ecological fallacy).'],
  },
  network: {
    ask: ['A análise de redes estima a estrutura de associações condicionais entre as variáveis e a importância relativa de cada uma nessa estrutura.', 'Network analysis estimates the structure of conditional associations between the variables and the relative importance of each one in this structure.'],
    limit: ['As arestas não têm direção e, em dados transversais, não permitem inferência causal; uma centralidade elevada não identifica, por si só, um alvo de intervenção. A ausência de aresta pode refletir independência condicional ou poder estatístico insuficiente.', 'The edges are undirected and, in cross-sectional data, do not allow causal inference; high centrality does not by itself identify a target for intervention. The absence of an edge may reflect conditional independence or insufficient statistical power.'],
  },
  networks: {
    ask: ['A comparação de redes avalia se a estrutura de associações condicionais difere entre dois grupos.', 'Network comparison evaluates whether the structure of conditional associations differs between two groups.'],
    limit: ['A não rejeição da hipótese nula não demonstra a igualdade das redes, sobretudo em grupos pequenos.', 'Failure to reject the null hypothesis does not demonstrate that the networks are equal, especially in small groups.'],
  },
  relate: {
    ask: ['A análise de correlação estima a direção e a magnitude da associação entre pares de variáveis. O coeficiente varia de −1 a +1, e o valor zero indica ausência de associação do tipo medido.', 'Correlation analysis estimates the direction and magnitude of the association between pairs of variables. The coefficient ranges from −1 to +1, and a value of zero indicates the absence of an association of the type measured.'],
    limit: ['A correlação não implica causalidade nem informa a direção da influência entre as variáveis.', 'Correlation does not imply causation, nor does it inform about the direction of influence between the variables.'],
  },
  regression: {
    ask: ['A análise de regressão estima a associação entre a variável dependente e cada preditor, controlados os demais.', 'Regression analysis estimates the association between the dependent variable and each predictor, controlling for the others.'],
    limit: ['O controle estatístico restringe-se às variáveis incluídas; a omissão de preditores relevantes pode enviesar os coeficientes. Os resultados expressam associações, e a interpretação causal requer apoio teórico e de delineamento.', 'Statistical control is restricted to the variables included; the omission of relevant predictors may bias the coefficients. The results express associations, and a causal interpretation requires theoretical and design support.'],
  },
  special: {
    ask: ['A análise estima a associação entre a variável dependente e os preditores quando os dados violam um pressuposto da regressão comum, como a independência dos casos, a exogeneidade dos preditores ou a observação completa do resultado.', 'The analysis estimates the association between the dependent variable and the predictors when the data violate an assumption of ordinary regression, such as the independence of cases, the exogeneity of the predictors or the complete observation of the outcome.'],
    limit: ['Cada modelo substitui um pressuposto por outro, que os dados nem sempre permitem testar. A conclusão depende da justificativa teórica dessa escolha.', 'Each model replaces one assumption with another, which the data do not always allow to be tested. The conclusion depends on the theoretical justification of that choice.'],
  },
  survey: {
    ask: ['A análise estima médias, proporções ou associações na população a partir de uma amostra com pesos, estratos e conglomerados.', 'The analysis estimates means, proportions or associations in the population from a sample with weights, strata and clusters.'],
    limit: ['A inferência vale para a população representada pelos pesos e depende da correta identificação do plano. O método aproxima sorteios em vários estágios pela variação do primeiro.', 'The inference holds for the population represented by the weights and depends on the correct identification of the design. The method approximates multistage draws by the variation of the first stage.'],
  },
  process: {
    ask: ['A análise examina os mecanismos (mediação) ou as condições (moderação) da associação entre um preditor e um resultado, por meio de um sistema de regressões.', 'The analysis examines the mechanisms (mediation) or the conditions (moderation) of the association between a predictor and an outcome, by means of a system of regressions.'],
    limit: ['A ordem causal entre as variáveis é um pressuposto do modelo. Em dados transversais, modelos com outra ordem podem ter ajuste equivalente. As variáveis são tratadas como medidas sem erro.', 'The causal order among the variables is an assumption of the model. In cross-sectional data, models with another order may fit equally well. The variables are treated as measured without error.'],
  },
  canonical: {
    ask: ['A análise de correlação canônica examina a associação entre dois conjuntos de variáveis.', 'Canonical correlation analysis examines the association between two sets of variables.'],
    limit: ['A correlação canônica refere-se às combinações lineares, e não às variáveis originais; por isso, deve ser interpretada com o índice de redundância.', 'The canonical correlation refers to the linear combinations, not to the original variables; it should therefore be interpreted together with the redundancy index.'],
  },
  surface: {
    ask: ['A regressão polinomial avalia se o resultado depende da congruência entre duas medidas, além do nível de cada uma.', 'Polynomial regression evaluates whether the outcome depends on the congruence between two measures, beyond the level of each one.'],
    limit: ['A interpretação pressupõe que as duas medidas sejam comensuráveis, isto é, expressas na mesma escala e relativas ao mesmo conteúdo.', 'The interpretation assumes that the two measures are commensurate, that is, expressed on the same scale and concerning the same content.'],
  },
  dyads: {
    ask: ['A análise diádica estima associações em pares de indivíduos cujas respostas são interdependentes.', 'Dyadic analysis estimates associations in pairs of individuals whose responses are interdependent.'],
    limit: ['Em dados transversais, o efeito do parceiro expressa associação, e não influência demonstrada.', 'In cross-sectional data, the partner effect expresses association, not demonstrated influence.'],
  },
  repeated: {
    ask: ['A análise de medidas repetidas avalia a mudança das médias nos mesmos indivíduos em momentos ou condições diferentes.', 'Repeated measures analysis evaluates the change of the means in the same individuals across occasions or conditions.'],
    limit: ['Sem um grupo de comparação com alocação aleatória, a mudança não pode ser atribuída a uma causa específica, pois maturação, repetição da medida e eventos externos são explicações alternativas.', 'Without a randomly allocated comparison group, the change cannot be attributed to a specific cause, because maturation, repeated measurement and external events are alternative explanations.'],
  },
  risk: {
    ask: ['As medidas de risco e de associação comparam a ocorrência de um desfecho entre expostos e não expostos.', 'Measures of risk and association compare the occurrence of an outcome between the exposed and the unexposed.'],
    limit: ['A associação pode refletir confundimento por variáveis não incluídas, e o desenho do estudo determina que medidas são interpretáveis: em estudos de caso-controle, os riscos e a sua razão não o são.', 'The association may reflect confounding by variables not included, and the study design determines which measures are interpretable: in case-control studies, the risks and their ratio are not.'],
  },
  lasso: {
    ask: ['A regressão com penalização seleciona, entre muitos preditores possíveis, os que contribuem para a previsão do resultado em casos novos.', 'Penalized regression selects, among many possible predictors, those that contribute to predicting the outcome in new cases.'],
    limit: ['A seleção depende da amostra e da divisão sorteada, e, entre preditores correlacionados, a escolha de um pode ser arbitrária. A exclusão de uma variável não demonstra ausência de relação com o resultado.', 'The selection depends on the sample and on the random split, and, among correlated predictors, the choice of one may be arbitrary. The exclusion of a variable does not demonstrate the absence of a relationship with the outcome.'],
  },
  forest: {
    ask: ['A floresta aleatória prevê um resultado a partir de relações que não precisam ser lineares nem aditivas, e quantifica a contribuição de cada variável.', 'The random forest predicts an outcome from relationships that need not be linear or additive, and quantifies the contribution of each variable.'],
    limit: ['As contribuições descrevem o modelo, e não relações causais. Entre preditores correlacionados, a importância reparte-se entre eles. O desempenho foi estimado na mesma amostra, pelos casos não utilizados em cada árvore, e requer validação externa.', 'The contributions describe the model, not causal relationships. Among correlated predictors, the importance is shared between them. Performance was estimated in the same sample, from the cases not used in each tree, and requires external validation.'],
  },
  mapping: {
    ask: ['A representação em mapa resume, em poucas dimensões, as semelhanças entre categorias de resposta ou entre casos.', 'The map representation summarizes, in few dimensions, the similarities between response categories or between cases.'],
    limit: ['O mapa tem caráter descritivo: a proximidade não constitui teste de associação, e categorias pouco frequentes ou mal representadas nas duas dimensões não devem ser interpretadas.', 'The map is descriptive: proximity does not constitute a test of association, and infrequent categories or those poorly represented in the two dimensions should not be interpreted.'],
  },
  arrows: {
    ask: ['A rede bayesiana estima, a partir dos dados, uma estrutura de dependências dirigidas entre as variáveis.', 'The Bayesian network estimates, from the data, a structure of directed dependencies between the variables.'],
    limit: ['A interpretação causal das ligações exige a ausência de causas comuns não observadas, que os dados não permitem verificar. A estrutura tem caráter exploratório e deve ser confrontada com a teoria e com outras amostras.', 'The causal interpretation of the links requires the absence of unobserved common causes, which the data cannot verify. The structure is exploratory and should be confronted with theory and with other samples.'],
  },
  waves: {
    ask: ['A análise de diferenças em diferenças com adoção escalonada estima o efeito de uma intervenção que alcançou as unidades em datas distintas.', 'Difference-in-differences analysis with staggered adoption estimates the effect of an intervention that reached the units on different dates.'],
    limit: ['A interpretação causal supõe tendências paralelas na ausência da intervenção e a inexistência de antecipação. A não rejeição do teste nos períodos anteriores não demonstra o pressuposto.', 'The causal interpretation assumes parallel trends in the absence of the intervention and no anticipation. Failure to reject the test in the earlier periods does not demonstrate the assumption.'],
  },
  synthetic: {
    ask: ['O controle sintético estima o efeito de uma intervenção ocorrida em uma única unidade, comparando-a com uma combinação ponderada de unidades não expostas.', 'Synthetic control estimates the effect of an intervention that occurred in a single unit, comparing it with a weighted combination of unexposed units.'],
    limit: ['A interpretação causal supõe que as unidades de comparação não foram afetadas pela intervenção nem por choques próprios no período, e que não houve antecipação. A permutação indica o quanto o resultado é incomum entre as unidades, e não equivale a um teste com atribuição aleatória.', 'The causal interpretation assumes that the comparison units were not affected by the intervention nor by shocks of their own in the period, and that there was no anticipation. The permutation indicates how unusual the result is among the units, and is not equivalent to a test with random assignment.'],
  },
  did: {
    ask: ['A análise de diferenças em diferenças estima o efeito de uma intervenção pela diferença entre as mudanças de dois grupos.', 'Difference-in-differences analysis estimates the effect of an intervention through the difference between the changes of two groups.'],
    limit: ['O pressuposto de tendências paralelas não pode ser demonstrado com os dados e requer justificativa. Se a intervenção foi atribuída a grupos, e não a indivíduos, os erros-padrão podem estar subestimados {bertrand2004}.', 'The parallel trends assumption cannot be demonstrated with the data and requires justification. If the intervention was assigned to clusters and not to individuals, the standard errors may be underestimated {bertrand2004}.'],
  },
  growth: {
    ask: ['O modelo de crescimento descreve a trajetória média ao longo do tempo e a variabilidade das trajetórias entre os indivíduos.', 'The growth model describes the average trajectory over time and the variability of the trajectories between individuals.'],
    limit: ['A trajetória estimada refere-se ao período observado e não sustenta extrapolação.', 'The estimated trajectory refers to the period observed and does not support extrapolation.'],
  },
  panel: {
    ask: ['A análise de painel examina a precedência temporal entre duas variáveis medidas nos mesmos momentos.', 'Panel analysis examines the temporal precedence between two variables measured at the same occasions.'],
    limit: ['A precedência temporal é condição necessária, mas não suficiente, para a inferência causal; variáveis omitidas que mudam no tempo permanecem como explicação alternativa.', 'Temporal precedence is a necessary but not sufficient condition for causal inference; omitted time-varying variables remain an alternative explanation.'],
  },
  stability: {
    ask: ['A análise de invariância longitudinal verifica se um constructo é medido de forma equivalente nos diferentes momentos, condição para comparar relações e médias ao longo do tempo.', 'Longitudinal invariance analysis verifies whether a construct is measured equivalently at the different occasions, a condition for comparing relationships and means over time.'],
    limit: ['O teste identifica o parâmetro não invariante, mas não a causa da mudança.', 'The test identifies the noninvariant parameter but not the cause of the change.'],
  },
  series: {
    ask: ['A análise da série temporal testa a presença de tendência, examina a dependência entre observações sucessivas e produz previsões de curto prazo.', 'The time series analysis tests for the presence of a trend, examines the dependence between successive observations and produces short-term forecasts.'],
    limit: ['A previsão pressupõe a continuidade do padrão observado e não incorpora mudanças estruturais.', 'The forecast assumes that the observed pattern continues and does not incorporate structural changes.'],
  },
  survival: {
    ask: ['A análise de sobrevivência modela o tempo decorrido até a ocorrência de um evento, na presença de observações censuradas.', 'Survival analysis models the time elapsed until the occurrence of an event, in the presence of censored observations.'],
    limit: ['A análise pressupõe censura não informativa, isto é, não relacionada ao risco do evento.', 'The analysis assumes noninformative censoring, that is, censoring unrelated to the risk of the event.'],
  },
  agreement: {
    ask: ['A análise de concordância avalia em que medida avaliadores ou instrumentos atribuem o mesmo valor aos mesmos casos.', 'Agreement analysis evaluates the extent to which raters or instruments assign the same value to the same cases.'],
    limit: ['A concordância refere-se à reprodutibilidade das avaliações, e não à sua exatidão em relação a um padrão externo.', 'Agreement refers to the reproducibility of the ratings, not to their accuracy in relation to an external standard.'],
  },
  roc: {
    ask: ['A análise da curva ROC avalia a capacidade de uma medida de discriminar casos com e sem determinada condição.', 'ROC curve analysis evaluates the ability of a measure to discriminate cases with and without a given condition.'],
    limit: ['O ponto de corte foi determinado e avaliado na mesma amostra, de modo que a sua acurácia tende a ser superestimada e requer validação externa. A escolha do corte depende ainda do custo relativo dos erros de classificação.', 'The cutoff was determined and evaluated in the same sample, so its accuracy tends to be overestimated and requires external validation. The choice of the cutoff also depends on the relative cost of classification errors.'],
  },
  meta: {
    ask: ['A meta-análise sintetiza as estimativas de efeito de estudos independentes, ponderadas pela precisão, e quantifica a heterogeneidade entre elas.', 'The meta-analysis synthesizes the effect estimates of independent studies, weighted by precision, and quantifies the heterogeneity between them.'],
    limit: ['A validade da síntese depende da qualidade e da representatividade dos estudos incluídos; o viés de publicação pode superestimar o efeito.', 'The validity of the synthesis depends on the quality and representativeness of the studies included; publication bias may overestimate the effect.'],
  },
  // --------------------------------------------------------- análises do modelo
  exactFit: {
    ask: ['O teste de ajuste exato avalia se a discrepância entre as correlações observadas e as implicadas pelo modelo é compatível com o erro amostral.', 'The test of exact fit evaluates whether the discrepancy between the observed correlations and those implied by the model is compatible with sampling error.'],
    limit: ['Em amostras grandes, o teste rejeita modelos com discrepâncias de pouca relevância prática. A não rejeição não demonstra que o modelo seja verdadeiro, pois modelos alternativos podem ter ajuste equivalente.', 'In large samples, the test rejects models with discrepancies of little practical relevance. Failure to reject does not demonstrate that the model is true, because alternative models may fit equally well.'],
  },
  redundancy: {
    ask: ['A análise de redundância avalia a validade convergente do constructo formativo.', 'The redundancy analysis assesses the convergent validity of the formative construct.'],
    limit: ['O resultado é condicionado à qualidade da medida global usada como critério.', 'The result is conditional on the quality of the global measure used as criterion.'],
  },
  cta: {
    ask: ['A análise confirmatória de tétrades (CTA-PLS) avalia a hipótese nula de que o modelo de mensuração é reflexivo.', 'Confirmatory tetrad analysis (CTA-PLS) evaluates the null hypothesis that the measurement model is reflective.'],
    limit: ['A especificação reflexiva ou formativa é uma decisão conceitual, que o teste pode questionar, mas não substituir {bollen2000}.', 'The reflective or formative specification is a conceptual decision, which the test may challenge but not replace {bollen2000}.'],
  },
  copula: {
    ask: ['A análise examina a endogeneidade dos preditores, isto é, a correlação entre um preditor e o termo de erro da equação, que enviesa o coeficiente e pode decorrer da omissão de variáveis relevantes.', 'The analysis examines the endogeneity of the predictors, that is, the correlation between a predictor and the error term of the equation, which biases the coefficient and may stem from the omission of relevant variables.'],
    limit: ['A ausência de evidência estatística de endogeneidade não a exclui; a escolha das variáveis do modelo requer justificativa teórica.', 'The absence of statistical evidence of endogeneity does not rule it out; the choice of the variables in the model requires theoretical justification.'],
  },
  pcm: {
    ask: ['A análise avalia se a consideração do mediador melhora a predição dos indicadores do constructo endógeno em casos não usados na estimação.', 'The analysis evaluates whether considering the mediator improves the prediction of the indicators of the endogenous construct for cases not used in the estimation.'],
    limit: ['A significância do efeito indireto e a contribuição preditiva do mediador são propriedades distintas, e uma não implica a outra.', 'The significance of the indirect effect and the predictive contribution of the mediator are distinct properties, and one does not imply the other.'],
  },
  pos: {
    ask: ['A segmentação identifica subgrupos de casos com coeficientes distintos, em situações em que a heterogeneidade não é explicada por variáveis conhecidas de antemão.', 'The segmentation identifies subgroups of cases with distinct coefficients, in situations in which the heterogeneity is not explained by variables known in advance.'],
    limit: ['O algoritmo sempre produz segmentos e eleva o R², mesmo em populações homogêneas; a solução só é útil se os segmentos forem interpretáveis e identificáveis por variáveis observadas.', 'The algorithm always produces segments and raises the R², even in homogeneous populations; the solution is useful only if the segments are interpretable and identifiable by observed variables.'],
  },
  tree: {
    ask: ['A análise identifica variáveis observadas que definem subgrupos com coeficientes de caminho distintos.', 'The analysis identifies observed variables that define subgroups with distinct path coefficients.'],
    limit: ['As divisões foram selecionadas nos próprios dados, têm caráter exploratório e requerem confirmação em outra amostra.', 'The splits were selected in the data themselves, are exploratory and require confirmation in another sample.'],
  },
  fimix: {
    ask: ['O FIMIX-PLS avalia a presença de heterogeneidade não observada no modelo estrutural. Quando ela existe, os coeficientes da amostra total podem ser uma média que não representa nenhum dos subgrupos.', 'FIMIX-PLS assesses the presence of unobserved heterogeneity in the structural model. When it exists, the coefficients of the full sample may be an average that represents none of the subgroups.'],
    limit: ['Os critérios de informação podem divergir quanto ao número de segmentos, cuja definição deve considerar também o tamanho e a interpretabilidade de cada um.', 'The information criteria may disagree on the number of segments, whose definition should also consider the size and interpretability of each one.'],
  },
  curves: {
    ask: ['A análise verifica o pressuposto de linearidade das relações estruturais.', 'The analysis verifies the assumption of linearity of the structural relationships.'],
    limit: ['A não rejeição da linearidade aplica-se à forma quadrática testada e à faixa de valores observada.', 'Failure to reject linearity applies to the quadratic form tested and to the observed range of values.'],
  },
  models: {
    ask: ['A comparação de modelos confronta especificações teóricas alternativas quanto ao ajuste, à parcimônia e ao poder preditivo.', 'Model comparison contrasts alternative theoretical specifications with respect to fit, parsimony and predictive power.'],
    limit: ['A seleção restringe-se aos modelos considerados. Modificações sugeridas pelos próprios dados são exploratórias e podem refletir particularidades da amostra {maccallum1992}.', 'Selection is restricted to the models considered. Modifications suggested by the data themselves are exploratory and may reflect sample idiosyncrasies {maccallum1992}.'],
  },
  nca: {
    ask: ['A análise de condição necessária avalia se um nível mínimo de um constructo é requerido para que o constructo endógeno atinja determinado nível.', 'Necessary condition analysis evaluates whether a minimum level of a construct is required for the endogenous construct to reach a given level.'],
    limit: ['A afirmação de necessidade requer, além da evidência estatística, justificativa teórica {richter2020}. A linha de teto depende de poucas observações e é, por isso, sensível a valores extremos e a erros de medida.', 'A claim of necessity requires, in addition to statistical evidence, theoretical justification {richter2020}. The ceiling line depends on few observations and is therefore sensitive to outliers and measurement error.'],
  },
  qca: {
    ask: ['A fsQCA identifica configurações de condições suficientes para o resultado e admite que configurações diferentes conduzam a ele (equifinalidade).', 'fsQCA identifies configurations of conditions that are sufficient for the outcome and allows different configurations to lead to it (equifinality).'],
    limit: ['A solução depende da calibração e dos limiares de frequência, consistência e PRI adotados; alterações nesses parâmetros podem modificar as configurações.', 'The solution depends on the calibration and on the frequency, consistency and PRI thresholds adopted; changes in these parameters may modify the configurations.'],
  },
  cbsem: {
    ask: ['O modelo foi reestimado por equações estruturais baseadas em covariância, para examinar a sensibilidade dos resultados ao método de estimação.', 'The model was re-estimated by covariance-based structural equation modeling, in order to examine the sensitivity of the results to the estimation method.'],
    limit: ['Os dois métodos partem de concepções distintas de constructo, e diferenças entre as estimativas são esperadas. A escolha do método deve decorrer do objetivo da pesquisa, e não dos resultados.', 'The two methods start from distinct conceptions of construct, and differences between the estimates are expected. The choice of method should follow from the aim of the research, not from the results.'],
  },
  plausibility: {
    ask: ['A análise de plausibilidade estima a probabilidade posterior do modelo proposto em comparação com os modelos vizinhos, que diferem dele por um único parâmetro.', 'The plausibility analysis estimates the posterior probability of the proposed model in comparison with the neighboring models, which differ from it by a single parameter.'],
    limit: ['A probabilidade é relativa ao conjunto de modelos comparados: não atesta que o modelo seja verdadeiro nem considera alternativas mais distantes. A modificação do modelo só se justifica com fundamento teórico e requer confirmação em outra amostra.', 'The probability is relative to the set of models compared: it does not attest that the model is true, nor does it consider more distant alternatives. Modifying the model is justified only on theoretical grounds and requires confirmation in another sample.'],
  },
  invariance: {
    ask: ['A análise verifica se os constructos são medidos de forma equivalente nos dois grupos, condição para comparar relações e médias entre eles.', 'The analysis verifies whether the constructs are measured equivalently in the two groups, a condition for comparing relationships and means between them.'],
    limit: ['A verificação refere-se ao modelo de fatores comuns; para comparar coeficientes no PLS-SEM, o procedimento apropriado é o MICOM {henseler2016}.', 'The verification refers to the common factor model; to compare coefficients in PLS-SEM, the appropriate procedure is MICOM {henseler2016}.'],
  },
  groups: {
    ask: ['A análise multigrupo avalia se os coeficientes de caminho diferem entre dois grupos definidos por uma variável observada.', 'Multigroup analysis evaluates whether the path coefficients differ between two groups defined by an observed variable.'],
    limit: ['A não rejeição da hipótese de igualdade não demonstra que os coeficientes sejam iguais, sobretudo em grupos pequenos.', 'Failure to reject the hypothesis of equality does not demonstrate that the coefficients are equal, especially in small groups.'],
  },
  nested: {
    ask: ['A análise verifica se a dependência entre casos do mesmo grupo altera as conclusões sobre as relações estruturais.', 'The analysis verifies whether the dependence between cases in the same group changes the conclusions about the structural relationships.'],
    limit: ['Os escores dos constructos são tratados como observados, de modo que os erros-padrão não incorporam a incerteza da estimação dos pesos.', 'The construct scores are treated as observed, so the standard errors do not incorporate the uncertainty of the weight estimation.'],
  },
  simulation: {
    ask: ['A simulação de Monte Carlo estima o poder estatístico, o viés e a cobertura dos intervalos de confiança do modelo em diferentes tamanhos de amostra.', 'The Monte Carlo simulation estimates the statistical power, bias and confidence interval coverage of the model at different sample sizes.'],
    limit: ['Os resultados são condicionados aos valores populacionais supostos e destinam-se ao planejamento de novos estudos; o poder calculado com o efeito observado não explica resultados não significativos {hoenig2001}.', 'The results are conditional on the assumed population values and are intended for planning new studies; power calculated from the observed effect does not explain nonsignificant results {hoenig2001}.'],
  },
}
