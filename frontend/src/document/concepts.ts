import type { RefKey } from '../report/references.ts'

/**
 * Fundamento de cada etapa, indicador e teste, em registro acadêmico: o que estima, de onde veio e como se lê.
 * Só traz autoria conferida na fonte; sem ela, o texto explica e não atribui.
 * `[chave]` cita dentro da frase, "Cronbach (1951)"; `{chave:página}`, entre parênteses.
 */
export const concepts = {
  // ------------------------------------------------------------ dados e método
  shape: [
    'A análise descritiva antecede a estimação do modelo e caracteriza a distribuição de cada indicador. A média e o desvio-padrão descrevem a tendência central e a dispersão; indicadores com dispersão próxima de zero pouco contribuem para explicar diferenças entre os casos. A assimetria e a curtose descrevem a forma da distribuição: valores nulos correspondem à distribuição normal, e valores absolutos elevados indicam concentração em um dos extremos da escala ou caudas mais pesadas ou mais leves que as da normal.',
    'Descriptive analysis precedes model estimation and characterizes the distribution of each indicator. The mean and the standard deviation describe central tendency and dispersion; indicators with dispersion close to zero contribute little to explaining differences between cases. Skewness and kurtosis describe the shape of the distribution: values of zero correspond to the normal distribution, and large absolute values indicate concentration at one end of the scale or tails that are heavier or lighter than those of the normal distribution.'],
  power: [
    'O poder estatístico é a probabilidade de rejeitar a hipótese nula quando o efeito existe na população, e o valor usual de referência é 80% {hair2021:16}. Para o PLS-SEM, [kock2018] propuseram o método da raiz quadrada inversa, que relaciona o tamanho da amostra ao menor coeficiente de caminho detectável com esse poder.',
    'Statistical power is the probability of rejecting the null hypothesis when the effect exists in the population, and the usual reference value is 80% {hair2021:16}. For PLS-SEM, [kock2018] proposed the inverse square root method, which relates sample size to the smallest path coefficient detectable with this power.'],
  sem: [
    'A modelagem de equações estruturais permite analisar conceitos que não são observados diretamente. Cada conceito é representado por um constructo, cuja mensuração se apoia em variáveis observadas, os indicadores. O modelo compõe-se de duas partes: o modelo de mensuração, que relaciona cada constructo aos seus indicadores, e o modelo estrutural, que relaciona os constructos entre si.',
    'Structural equation modeling makes it possible to analyze concepts that are not directly observed. Each concept is represented by a construct, whose measurement relies on observed variables, the indicators. The model has two parts: the measurement model, which relates each construct to its indicators, and the structural model, which relates the constructs to one another.'],
  pls: [
    'O algoritmo de mínimos quadrados parciais foi desenvolvido por [wold1975] e ampliado por [lohmoller1989]. Cada constructo é representado por um composto, isto é, uma combinação linear ponderada dos seus indicadores, e os coeficientes são estimados por regressões que maximizam a variância explicada dos constructos endógenos. O método é indicado quando o objetivo da pesquisa é explicar e predizer esses constructos {hair2019}.',
    'The partial least squares algorithm was developed by [wold1975] and extended by [lohmoller1989]. Each construct is represented by a composite, that is, a weighted linear combination of its indicators, and the coefficients are estimated by regressions that maximize the explained variance of the endogenous constructs. The method is suited to research that aims to explain and predict these constructs {hair2019}.'],
  bootstrap: [
    'Como o PLS-SEM não pressupõe distribuição normal dos dados, a inferência se apoia no bootstrapping, procedimento não paramétrico proposto por [efron1979]. Subamostras são extraídas com reposição da amostra original, o modelo é reestimado em cada uma, e a dispersão das estimativas fornece o erro-padrão de cada parâmetro {hair2021:94}. O valor-p é a probabilidade de se obter, sob a hipótese nula de coeficiente igual a zero, uma estatística ao menos tão extrema quanto a observada. O intervalo de confiança delimita os valores do parâmetro compatíveis com os dados no nível de confiança adotado; quando não contém o zero, a hipótese nula é rejeitada.',
    'As PLS-SEM does not assume normally distributed data, inference relies on bootstrapping, a nonparametric procedure proposed by [efron1979]. Subsamples are drawn with replacement from the original sample, the model is re-estimated in each one, and the dispersion of the estimates yields the standard error of each parameter {hair2021:94}. The p-value is the probability of obtaining, under the null hypothesis of a coefficient equal to zero, a statistic at least as extreme as the one observed. The confidence interval delimits the values of the parameter compatible with the data at the adopted confidence level; when it does not contain zero, the null hypothesis is rejected.'],
  // ------------------------------------------------------------ mensuração
  measurement: [
    'A avaliação inicia-se pelo modelo de mensuração, porque as relações entre constructos só são interpretáveis quando há evidência de que eles foram medidos adequadamente. Duas propriedades são examinadas: a confiabilidade, relativa à precisão da medida, e a validade, relativa à correspondência entre a medida e o conceito pretendido. A confiabilidade é condição necessária, mas não suficiente, para a validade, razão pela qual é examinada primeiro {hair2022:112}.',
    'The assessment starts with the measurement model, because relationships between constructs can only be interpreted when there is evidence that the constructs were adequately measured. Two properties are examined: reliability, concerning the precision of the measure, and validity, concerning the correspondence between the measure and the intended concept. Reliability is a necessary but not sufficient condition for validity, which is why it is examined first {hair2022:112}.'],
  reflective: [
    'Na mensuração reflexiva, os indicadores são tratados como manifestações do constructo, de modo que devem ser correlacionados entre si. A avaliação compreende quatro etapas: confiabilidade dos indicadores, consistência interna, validade convergente e validade discriminante {hair2021:76}.',
    'In reflective measurement, the indicators are treated as manifestations of the construct and should therefore be correlated with one another. The assessment comprises four steps: indicator reliability, internal consistency, convergent validity and discriminant validity {hair2021:76}.'],
  loading: [
    'A confiabilidade de cada indicador é avaliada pela carga, que corresponde à correlação entre o indicador e o constructo. O quadrado da carga expressa a proporção da variância do indicador explicada pelo constructo. Recomendam-se cargas a partir de 0,708, valor cujo quadrado equivale a cerca de 0,50, de modo que a variância explicada supere a variância do erro {hair2021:77}.',
    'The reliability of each indicator is assessed by its loading, which corresponds to the correlation between the indicator and the construct. The squared loading expresses the proportion of the variance of the indicator explained by the construct. Loadings of at least 0.708 are recommended, a value whose square is about 0.50, so that the explained variance exceeds the error variance {hair2021:77}.'],
  consistency: [
    'A consistência interna expressa o grau de associação entre os indicadores de um mesmo constructo. Foi avaliada por três coeficientes, que diferem quanto aos pressupostos.',
    'Internal consistency expresses the degree of association among the indicators of the same construct. It was assessed by three coefficients, which differ in their assumptions.'],
  alpha: [
    'O alfa de Cronbach, difundido por [cronbach1951], pressupõe que todos os itens tenham a mesma carga (tau-equivalência). Quando essa condição não se verifica, o que é comum, o coeficiente tende a subestimar a confiabilidade {hair2021:77-78}.',
    'Cronbach’s alpha, popularized by [cronbach1951], assumes that all items have the same loading (tau-equivalence). When this condition does not hold, which is common, the coefficient tends to underestimate reliability {hair2021:77-78}.'],
  composite: [
    'A confiabilidade composta (ρC), atribuída a [joreskog1971], pondera os indicadores pelas respectivas cargas e tende a superestimar a confiabilidade. O coeficiente ρA, de [dijkstra2015], situa-se em geral entre os dois. Valores de 0,70 a 0,95 são satisfatórios, valores de 0,60 a 0,70 são aceitáveis em pesquisa exploratória, e valores acima de 0,95 sugerem redundância entre os indicadores {hair2021:77-80}.',
    'Composite reliability (ρC), attributed to [joreskog1971], weights the indicators by their loadings and tends to overestimate reliability. The ρA coefficient, by [dijkstra2015], generally lies between the two. Values from 0.70 to 0.95 are satisfactory, values from 0.60 to 0.70 are acceptable in exploratory research, and values above 0.95 suggest redundancy among the indicators {hair2021:77-80}.'],
  convergent: [
    'A noção de validade convergente e discriminante foi formulada por [campbell1959]: medidas de um mesmo conceito devem convergir, e medidas de conceitos distintos devem divergir. A validade convergente é avaliada pela variância média extraída (AVE), apresentada por [fornell1981], que corresponde à média das cargas ao quadrado. O valor mínimo de 0,50 indica que o constructo explica ao menos metade da variância dos seus indicadores {hair2021:78}.',
    'The notion of convergent and discriminant validity was formulated by [campbell1959]: measures of the same concept should converge, and measures of distinct concepts should diverge. Convergent validity is assessed by the average variance extracted (AVE), presented by [fornell1981], which is the mean of the squared loadings. The minimum value of 0.50 indicates that the construct explains at least half of the variance of its indicators {hair2021:78}.'],
  discriminant: [
    'A validade discriminante indica em que medida um constructo é empiricamente distinto dos demais. O critério de [fornell1981] foi por muito tempo o mais utilizado, mas tem baixa sensibilidade para detectar a falta de discriminação. Como alternativa, [henseler2015] propuseram a razão heterotraço-monotraço (HTMT), que relaciona a média das correlações entre indicadores de constructos diferentes às correlações entre indicadores do mesmo constructo. Valores próximos de 1 indicam falta de validade discriminante. Adotam-se os limites de 0,85 e, para constructos conceitualmente próximos, de 0,90 {hair2021:78-79}.',
    'Discriminant validity indicates the extent to which a construct is empirically distinct from the others. The criterion of [fornell1981] was the most widely used for a long time, but it has low sensitivity in detecting a lack of discrimination. As an alternative, [henseler2015] proposed the heterotrait-monotrait ratio (HTMT), which relates the average correlation between indicators of different constructs to the correlations between indicators of the same construct. Values close to 1 indicate a lack of discriminant validity. The thresholds adopted are 0.85 and, for conceptually similar constructs, 0.90 {hair2021:78-79}.'],
  formative: [
    'Na mensuração formativa, os indicadores são tratados como componentes que, em conjunto, definem o constructo. Como representam aspectos distintos do conceito, não precisam ser correlacionados entre si, e as medidas de consistência interna não se aplicam. A avaliação compreende três etapas: validade convergente, colinearidade entre os indicadores e significância e relevância dos pesos {hair2021:92}.',
    'In formative measurement, the indicators are treated as components that jointly define the construct. As they represent distinct aspects of the concept, they need not be correlated with one another, and internal consistency measures do not apply. The assessment comprises three steps: convergent validity, collinearity among the indicators, and the significance and relevance of the weights {hair2021:92}.'],
  redundancy: [
    'A validade convergente de um constructo formativo é avaliada pela análise de redundância, proposta por [chin1998], na qual o constructo prediz uma medida alternativa do mesmo conceito, em geral um item global. Um coeficiente de caminho a partir de cerca de 0,70 indica que os indicadores formativos captam de modo satisfatório o conteúdo do conceito {hair2021:92-93}.',
    'The convergent validity of a formative construct is assessed by redundancy analysis, proposed by [chin1998], in which the construct predicts an alternative measure of the same concept, usually a global item. A path coefficient of about 0.70 or more indicates that the formative indicators satisfactorily capture the content of the concept {hair2021:92-93}.'],
  vif: [
    'A colinearidade ocorre quando preditores de uma mesma equação são fortemente correlacionados. Ela eleva os erros-padrão e torna instáveis os coeficientes, que podem inclusive ter o sinal invertido. O fator de inflação da variância (VIF), termo difundido por [marquardt1970], expressa quantas vezes a variância de um coeficiente aumenta em razão da correlação com os demais preditores. Valores abaixo de 3 não indicam problema, valores de 3 a 5 são em geral toleráveis, e valores a partir de 5 indicam colinearidade crítica {hair2021:93, 96}.',
    'Collinearity occurs when predictors in the same equation are strongly correlated. It inflates the standard errors and makes the coefficients unstable, possibly with reversed signs. The variance inflation factor (VIF), a term popularized by [marquardt1970], expresses how many times the variance of a coefficient increases because of the correlation with the other predictors. Values below 3 indicate no problem, values from 3 to 5 are generally tolerable, and values of 5 or more indicate critical collinearity {hair2021:93, 96}.'],
  weight: [
    'O peso expressa a contribuição relativa de cada indicador para o constructo, controlados os demais indicadores, ao passo que a carga expressa a sua contribuição absoluta. Um indicador com peso não significativo pode ser mantido quando a carga é significativa e igual ou superior a 0,50. Quando a carga também é baixa ou não significativa, a permanência depende de justificativa teórica, pois a exclusão pode reduzir a cobertura do conceito {hair2021:94-96}.',
    'The weight expresses the relative contribution of each indicator to the construct, controlling for the other indicators, whereas the loading expresses its absolute contribution. An indicator with a nonsignificant weight may be retained when its loading is significant and equal to or above 0.50. When the loading is also low or nonsignificant, retention depends on theoretical justification, because removal may reduce the coverage of the concept {hair2021:94-96}.'],
  // ------------------------------------------------------------ estrutural
  structural: [
    'Avaliada a mensuração, examina-se o modelo estrutural, que representa as relações hipotetizadas. A avaliação segue quatro etapas: colinearidade entre os preditores, significância e relevância dos coeficientes de caminho, poder explicativo e poder preditivo {hair2021:116}.',
    'Once the measurement has been assessed, the structural model, which represents the hypothesized relationships, is examined. The assessment follows four steps: collinearity among the predictors, significance and relevance of the path coefficients, explanatory power and predictive power {hair2021:116}.'],
  path: [
    'Os coeficientes de caminho foram sistematizados por [wright1934]. O coeficiente padronizado (β) indica a variação esperada do constructo endógeno, em desvios-padrão, associada ao aumento de um desvio-padrão no preditor, mantidos constantes os demais preditores da equação. Os valores situam-se em geral entre −1 e +1; o sinal indica a direção da associação, e o valor absoluto, a sua magnitude {hair2021:118}.',
    'Path coefficients were systematized by [wright1934]. The standardized coefficient (β) indicates the expected change in the endogenous construct, in standard deviations, associated with an increase of one standard deviation in the predictor, holding the other predictors of the equation constant. Values generally lie between −1 and +1; the sign indicates the direction of the association, and the absolute value its magnitude {hair2021:118}.'],
  r2: [
    'O coeficiente de determinação (R²) expressa a proporção da variância de cada constructo endógeno explicada pelo conjunto dos seus preditores e mede o poder explicativo dentro da amostra. Como referência geral, valores de 0,25, 0,50 e 0,75 são considerados fracos, moderados e substanciais, mas a interpretação depende da área de estudo e do número de preditores, já que o R² não diminui com a inclusão de novas variáveis {hair2021:118-119}.',
    'The coefficient of determination (R²) expresses the proportion of the variance of each endogenous construct explained by the set of its predictors and measures in-sample explanatory power. As a general reference, values of 0.25, 0.50 and 0.75 are considered weak, moderate and substantial, but interpretation depends on the field of study and on the number of predictors, since the R² does not decrease as new variables are included {hair2021:118-119}.'],
  f2: [
    'O tamanho do efeito f², descrito por [cohen1988], expressa a contribuição de cada preditor para o R², comparando o modelo com e sem ele. Valores a partir de 0,02, 0,15 e 0,35 indicam efeitos pequenos, médios e grandes. A medida complementa o teste de significância, que não informa a magnitude do efeito.',
    'The effect size f², described by [cohen1988], expresses the contribution of each predictor to the R² by comparing the model with and without it. Values from 0.02, 0.15 and 0.35 indicate small, medium and large effects. The measure complements the significance test, which does not inform about the magnitude of the effect.'],
  predict: [
    'O R² mede a capacidade explicativa na própria amostra de estimação e não informa sobre a predição de novas observações {hair2021:119}. A avaliação preditiva por validação cruzada, com antecedentes em [stone1974] e [geisser1974], foi adaptada ao PLS-SEM por [shmueli2016] no procedimento PLSpredict: a amostra é dividida em grupos, e os valores de cada grupo são preditos com o modelo estimado nos demais.',
    'The R² measures explanatory ability in the estimation sample itself and does not inform about the prediction of new observations {hair2021:119}. Predictive assessment by cross-validation, with antecedents in [stone1974] and [geisser1974], was adapted to PLS-SEM by [shmueli2016] in the PLSpredict procedure: the sample is divided into folds, and the values of each fold are predicted with the model estimated on the others.'],
  q2: [
    'A interpretação apoia-se em duas referências. Valores de Q²predict acima de zero indicam erro de predição menor que o obtido com a média dos indicadores na amostra de treino. Em seguida, o erro de predição de cada indicador é comparado ao de um modelo linear de referência (LM), que usa diretamente os indicadores dos constructos exógenos. O poder preditivo é alto quando o erro do PLS-SEM é menor em todos os indicadores, médio quando é menor na maioria ou em metade deles, baixo quando é menor na minoria e ausente quando não é menor em nenhum {shmueli2019}.',
    'The interpretation relies on two references. Q²predict values above zero indicate a prediction error smaller than that obtained with the indicator means of the training sample. The prediction error of each indicator is then compared with that of a linear benchmark model (LM), which uses the indicators of the exogenous constructs directly. Predictive power is high when the PLS-SEM error is smaller for all indicators, medium when it is smaller for the majority or half of them, low when it is smaller for a minority and absent when it is smaller for none {shmueli2019}.'],
  mediation: [
    'Há mediação quando o efeito de um constructo sobre outro é transmitido por um terceiro, o mediador. O efeito indireto corresponde ao produto dos coeficientes que compõem o trajeto, e o efeito total, à soma dos efeitos direto e indiretos {hair2021:140}. A abordagem de [baron1986], embora difundida, foi substituída pelo teste do efeito indireto por bootstrapping, com a classificação de [zhao2010]: a mediação é total quando apenas o efeito indireto é significativo; parcial complementar quando os efeitos indireto e direto são significativos e têm o mesmo sinal; e parcial competitiva quando têm sinais opostos {hair2021:141-143}.',
    'Mediation occurs when the effect of one construct on another is transmitted by a third, the mediator. The indirect effect is the product of the coefficients that make up the route, and the total effect is the sum of the direct and indirect effects {hair2021:140}. The approach of [baron1986], although widespread, has been replaced by the bootstrap test of the indirect effect, with the classification of [zhao2010]: mediation is full when only the indirect effect is significant; complementary partial when the indirect and direct effects are significant and have the same sign; and competitive partial when they have opposite signs {hair2021:141-143}.'],
  moderation: [
    'Há moderação quando a magnitude ou o sinal de uma relação varia conforme os valores de uma terceira variável. A distinção em relação à mediação foi estabelecida por [baron1986]: o mediador explica o mecanismo do efeito, e o moderador, as condições em que ele varia. O efeito moderador é representado por um termo de interação, cuja significância indica que a relação depende do moderador {hair2021:156, 162}.',
    'Moderation occurs when the magnitude or the sign of a relationship varies with the values of a third variable. The distinction from mediation was established by [baron1986]: the mediator explains the mechanism of the effect, and the moderator the conditions under which it varies. The moderating effect is represented by an interaction term, whose significance indicates that the relationship depends on the moderator {hair2021:156, 162}.'],
  srmr: [
    'O índice SRMR (standardized root mean square residual) resume a discrepância entre as correlações observadas e as implicadas pelo modelo. Valores até 0,08 são considerados indicativos de bom ajuste, conforme [hu1999]. O limite foi derivado para modelos baseados em covariância, e a sua utilidade no PLS-SEM é controversa: há evidência de que o índice é pouco eficaz para detectar erros de especificação {hair2021:117}, embora também seja defendido como medida de ajuste aproximado {henseler2014}. O resultado é, por isso, apresentado em caráter complementar.',
    'The SRMR (standardized root mean square residual) summarizes the discrepancy between the observed correlations and those implied by the model. Values up to 0.08 are considered indicative of good fit, according to [hu1999]. The threshold was derived for covariance-based models, and its usefulness in PLS-SEM is controversial: there is evidence that the index is of little use in detecting misspecification {hair2021:117}, although it is also defended as a measure of approximate fit {henseler2014}. The result is therefore presented as complementary.'],
  bias: [
    'O viés do método comum refere-se à covariância entre as variáveis que decorre do procedimento de coleta, e não dos constructos, e pode ocorrer quando os mesmos respondentes informam, em um só instrumento, as variáveis preditoras e os resultados {podsakoff2003}. O procedimento de [kock2015] calcula o VIF de cada constructo em relação a todos os demais; valores acima de 3,3 sugerem a presença desse viés.',
    'Common method bias refers to covariance between the variables that stems from the data collection procedure and not from the constructs, and it may occur when the same respondents report, in a single instrument, both predictors and outcomes {podsakoff2003}. The procedure of [kock2015] calculates the VIF of each construct in relation to all the others; values above 3.3 suggest the presence of this bias.'],
  // ------------------------------------------------------------ comparação de médias
  ttest: [
    'O teste t, derivado do trabalho de [student1908], avalia a hipótese nula de igualdade entre as médias de dois grupos. Adotou-se a versão de [welch1947], que não pressupõe homogeneidade das variâncias.',
    'The t-test, derived from the work of [student1908], evaluates the null hypothesis of equal means in two groups. The version by [welch1947] was adopted, which does not assume homogeneity of variances.'],
  student: [
    'O teste t de [student1908] avalia a hipótese nula de igualdade entre as médias de dois grupos. Adotou-se a versão original, que pressupõe homogeneidade das variâncias.',
    'The t-test by [student1908] evaluates the null hypothesis of equal means in two groups. The original version was adopted, which assumes homogeneity of variances.'],
  onesample: [
    'O teste t de uma amostra, derivado do trabalho de [student1908], avalia a hipótese nula de que a média populacional é igual ao valor de referência.',
    'The one-sample t-test, derived from the work of [student1908], evaluates the null hypothesis that the population mean equals the reference value.'],
  binomial: [
    'O teste binomial exato avalia a hipótese nula de que a proporção populacional é igual ao valor de referência. O intervalo de confiança é o de [clopper1934], também exato.',
    'The exact binomial test evaluates the null hypothesis that the population proportion equals the reference value. The confidence interval is that of [clopper1934], also exact.'],
  homogeneous: [
    'Adotou-se a versão tradicional, que pressupõe homogeneidade das variâncias.',
    'The traditional version was adopted, which assumes homogeneity of variances.'],
  anova: [
    'A análise de variância (ANOVA), difundida por [fisher1925], avalia a hipótese nula de igualdade entre as médias de três ou mais grupos, pela razão entre a variabilidade entre os grupos e a variabilidade dentro deles. O teste global evita a inflação do erro do tipo I que resultaria de múltiplas comparações sem correção.',
    'Analysis of variance (ANOVA), popularized by [fisher1925], evaluates the null hypothesis of equal means in three or more groups through the ratio of the variability between groups to the variability within them. The omnibus test avoids the inflation of the type I error that would result from multiple uncorrected comparisons.'],
  welch: [
    'Adotou-se a versão de [welch1951], que não pressupõe homogeneidade das variâncias.',
    'The version by [welch1951] was adopted, which does not assume homogeneity of variances.'],
  factorial: [
    'A análise de variância, difundida por [fisher1925], decompõe a variabilidade da variável dependente segundo as fontes consideradas. Cada efeito é testado com controle dos demais, exceto das interações que o contêm (somas de quadrados do tipo II), e a inclusão de covariáveis ajusta as médias dos grupos.',
    'Analysis of variance, popularized by [fisher1925], decomposes the variability of the dependent variable according to the sources considered. Each effect is tested controlling for the others, except the interactions that contain it (type II sums of squares), and the inclusion of covariates adjusts the group means.'],
  mann: [
    'O teste de [mann1947], baseado em postos, foi usado como verificação de robustez, por não depender da normalidade e ser pouco sensível a valores extremos.',
    'The rank-based test by [mann1947] was used as a robustness check, as it does not depend on normality and is little affected by extreme values.'],
  kruskal: [
    'O teste de [kruskal1952], baseado em postos, foi usado como verificação de robustez, por não depender da normalidade e ser pouco sensível a valores extremos.',
    'The rank-based test by [kruskal1952] was used as a robustness check, as it does not depend on normality and is little affected by extreme values.'],
  bayes: [
    'O fator de Bayes (BF₁₀) expressa quantas vezes os dados são mais prováveis sob a hipótese alternativa do que sob a hipótese nula. Diferentemente do valor-p, permite quantificar também a evidência a favor da hipótese nula {kass1995}.',
    'The Bayes factor (BF₁₀) expresses how many times more likely the data are under the alternative hypothesis than under the null hypothesis. Unlike the p-value, it also makes it possible to quantify evidence in favor of the null hypothesis {kass1995}.'],
  paired: [
    'O teste t pareado, derivado do trabalho de [student1908], avalia a hipótese nula de que a média das diferenças intraindividuais é igual a zero.',
    'The paired t-test, derived from the work of [student1908], evaluates the null hypothesis that the mean of the within-subject differences equals zero.'],
  wilcoxon: [
    'O teste de postos sinalizados de [wilcoxon1945] foi usado como verificação de robustez, por ser pouco sensível a valores extremos.',
    'The signed-rank test by [wilcoxon1945] was used as a robustness check, as it is little affected by extreme values.'],
  moments: [
    'A análise de variância de medidas repetidas avalia a hipótese nula de igualdade entre as médias dos momentos. O teste pressupõe esfericidade, isto é, variâncias iguais das diferenças entre todos os pares de momentos; os valores-p foram ajustados pela correção de [greenhouse1959].',
    'Repeated measures analysis of variance evaluates the null hypothesis of equal means across occasions. The test assumes sphericity, that is, equal variances of the differences between all pairs of occasions; the p-values were adjusted by the correction of [greenhouse1959].'],
  mixed: [
    'O delineamento misto distingue três efeitos: o do momento (intrassujeitos), o do grupo (entre sujeitos) e o da interação entre os dois, que indica se a mudança ao longo do tempo difere entre os grupos.',
    'The mixed design distinguishes three effects: that of occasion (within subjects), that of group (between subjects) and the interaction between them, which indicates whether change over time differs between groups.'],
  friedman: [
    'O teste de [friedman1937], baseado em postos, foi usado como verificação de robustez.',
    'The rank-based test by [friedman1937] was used as a robustness check.'],
  // ------------------------------------------------------------ relações
  pearson: [
    'O coeficiente produto-momento, na formulação de [pearson1896], mede a associação linear entre duas variáveis quantitativas. Relações não lineares podem não ser captadas, e valores extremos podem influenciar a estimativa.',
    'The product-moment coefficient, as formulated by [pearson1896], measures the linear association between two quantitative variables. Nonlinear relationships may not be captured, and extreme values may influence the estimate.'],
  spearman: [
    'O coeficiente de [spearman1904a], calculado sobre os postos, mede a associação monotônica entre duas variáveis e é adequado a escalas ordinais.',
    'The coefficient by [spearman1904a], calculated on ranks, measures the monotonic association between two variables and is suited to ordinal scales.'],
  kendall: [
    'O coeficiente tau, de [kendall1938], mede a associação ordinal pela diferença entre as proporções de pares concordantes e discordantes. Adotou-se a versão tau-b, que corrige o efeito dos empates, frequentes em escalas com poucas categorias.',
    'The tau coefficient, by [kendall1938], measures ordinal association through the difference between the proportions of concordant and discordant pairs. The tau-b version was adopted, which corrects for ties, frequent in scales with few categories.'],
  chisquare: [
    'O teste do qui-quadrado, introduzido por [pearson1900], avalia a hipótese nula de independência entre duas variáveis categóricas, pela comparação entre as frequências observadas e as esperadas sob essa hipótese. A magnitude da associação é expressa pelo V de Cramér, que varia de 0 a 1.',
    'The chi-square test, introduced by [pearson1900], evaluates the null hypothesis of independence between two categorical variables by comparing the observed frequencies with those expected under this hypothesis. The magnitude of the association is expressed by Cramér’s V, which ranges from 0 to 1.'],
  exact: [
    'A aproximação do qui-quadrado é imprecisa quando há frequências esperadas baixas. O teste exato, originado do trabalho de [fisher1935], calcula a probabilidade diretamente e fundamenta a conclusão.',
    'The chi-square approximation is imprecise when expected frequencies are low. The exact test, originating in the work of [fisher1935], calculates the probability directly and supports the conclusion.'],
  galton: [
    'A regressão linear, cuja denominação remonta a [galton1886], estima a variação média da variável dependente associada a cada preditor, mantidos constantes os demais. O coeficiente de determinação (R²) expressa a proporção da variância explicada pelo conjunto dos preditores.',
    'Linear regression, whose name goes back to [galton1886], estimates the mean change in the dependent variable associated with each predictor, holding the others constant. The coefficient of determination (R²) expresses the proportion of variance explained by the set of predictors.'],
  logistic: [
    'A regressão logística, difundida por [cox1958], modela o logaritmo da chance de ocorrência de uma de duas categorias. Os coeficientes são apresentados como razões de chances (RC): valores acima de 1 indicam aumento da chance, valores abaixo de 1 indicam redução, e o valor 1 indica ausência de associação.',
    'Logistic regression, popularized by [cox1958], models the logarithm of the odds of one of two categories. The coefficients are presented as odds ratios (OR): values above 1 indicate an increase in the odds, values below 1 a decrease, and a value of 1 no association.'],
  ordinal: [
    'A regressão ordinal, no modelo de chances proporcionais de [mccullagh1980], considera a ordem das categorias sem supor distâncias iguais entre elas. A razão de chances (RC) expressa a variação da chance de uma resposta em categoria mais alta e é suposta constante ao longo das categorias.',
    'Ordinal regression, in the proportional odds model of [mccullagh1980], considers the order of the categories without assuming equal distances between them. The odds ratio (OR) expresses the change in the odds of a response in a higher category and is assumed to be constant across categories.'],
  multinomial: [
    'A regressão multinomial estende o modelo logístico a variáveis dependentes com mais de duas categorias não ordenadas. Cada categoria é comparada com a de referência, e os coeficientes são apresentados como razões de chances (RC).',
    'Multinomial regression extends the logistic model to dependent variables with more than two unordered categories. Each category is compared with the reference category, and the coefficients are presented as odds ratios (OR).'],
  count: [
    'As variáveis de contagem são modeladas no âmbito dos modelos lineares generalizados, formulados por [nelder1972], com função de ligação logarítmica. Os coeficientes são apresentados como razões entre contagens médias (RCM): o valor de 1,20, por exemplo, corresponde a um aumento médio de 20% por unidade do preditor.',
    'Count variables are modeled within generalized linear models, formulated by [nelder1972], with a logarithmic link function. The coefficients are presented as ratios of mean counts (rate ratios, RR): a value of 1.20, for example, corresponds to a mean increase of 20% per unit of the predictor.'],
  // ------------------------------------------------------------ escalas
  omega: [
    'O coeficiente ômega dispensa o pressuposto de cargas iguais e é, por isso, em geral preferível ao alfa {mcneish2018}. Os dois coeficientes tratam da consistência entre os itens, e não da dimensionalidade da escala, que é examinada pela análise fatorial.',
    'The omega coefficient dispenses with the assumption of equal loadings and is therefore generally preferable to alpha {mcneish2018}. Both coefficients concern the consistency among the items, not the dimensionality of the scale, which is examined by factor analysis.'],
  factors: [
    'A análise fatorial, cuja origem remonta a [spearman1904b], representa as correlações entre variáveis observadas por um número menor de fatores latentes. A carga expressa a relação entre o item e o fator, e a comunalidade, a proporção da variância do item explicada pelo conjunto dos fatores.',
    'Factor analysis, whose origin goes back to [spearman1904b], represents the correlations between observed variables by a smaller number of latent factors. The loading expresses the relationship between the item and the factor, and the communality the proportion of the variance of the item explained by the set of factors.'],
  components: [
    'A análise de componentes principais, formulada por [hotelling1933], substitui as variáveis observadas por combinações lineares não correlacionadas, ordenadas pela variância que retêm. Diferentemente da análise fatorial, não supõe fatores latentes nem separa a variância comum da específica. A carga expressa a correlação entre o item e o componente, e a comunalidade, a proporção da variância do item retida pelo conjunto dos componentes.',
    'Principal component analysis, formulated by [hotelling1933], replaces the observed variables with uncorrelated linear combinations, ordered by the variance they retain. Unlike factor analysis, it assumes no latent factors and does not separate common from specific variance. The loading expresses the correlation between the item and the component, and the communality the proportion of the variance of the item retained by the set of components.'],
  adequacy: [
    'A adequação dos dados à análise fatorial foi verificada por duas medidas. O índice de Kaiser-Meyer-Olkin (KMO), na forma de [kaiser1974], compara as correlações às correlações parciais; valores abaixo de 0,50 são inaceitáveis. O teste de esfericidade de [bartlett1950] avalia a hipótese nula de que a matriz de correlações é uma matriz identidade, isto é, de que os itens não são correlacionados.',
    'The suitability of the data for factor analysis was verified by two measures. The Kaiser-Meyer-Olkin index (KMO), in the form given by [kaiser1974], compares the correlations with the partial correlations; values below 0.50 are unacceptable. The sphericity test by [bartlett1950] evaluates the null hypothesis that the correlation matrix is an identity matrix, that is, that the items are uncorrelated.'],
  parallel: [
    'O número de fatores foi avaliado pela análise paralela de [horn1965], que retém os fatores cujos autovalores superam os obtidos em dados sem correlação de mesma dimensão.',
    'The number of factors was assessed by the parallel analysis of [horn1965], which retains the factors whose eigenvalues exceed those obtained in uncorrelated data of the same dimensions.'],
  graded: [
    'Adotou-se o modelo de resposta graduada de [samejima1969], indicado para itens politômicos ordenados. O parâmetro de discriminação expressa a capacidade do item de diferenciar indivíduos com níveis próximos do traço latente, e os limiares indicam os níveis do traço em que a probabilidade de responder na categoria seguinte, ou acima dela, atinge 50%.',
    'The graded response model of [samejima1969] was adopted, which is suited to ordered polytomous items. The discrimination parameter expresses the ability of the item to differentiate individuals with close levels of the latent trait, and the thresholds indicate the trait levels at which the probability of responding in the next category or above reaches 50%.'],
  binary: [
    'Adotou-se o modelo logístico de dois parâmetros, indicado para itens dicotômicos. O parâmetro de discriminação expressa a capacidade do item de diferenciar indivíduos com níveis próximos do traço latente, e o de dificuldade, o nível do traço em que a probabilidade da resposta de maior valor é de 50% {baker2001}.',
    'The two-parameter logistic model was adopted, which is suited to dichotomous items. The discrimination parameter expresses the ability of the item to differentiate individuals with close levels of the latent trait, and the difficulty parameter the trait level at which the probability of the higher response is 50% {baker2001}.'],
  dif: [
    'O funcionamento diferencial do item (DIF) foi examinado pelo procedimento de [swaminathan1990], em regressão logística: a resposta ao item é explicada pelo escore total e, em seguida, pelo grupo e pela interação entre os dois. O grupo com efeito constante ao longo do escore caracteriza DIF uniforme; a interação, DIF não uniforme.',
    'Differential item functioning (DIF) was examined by the procedure of [swaminathan1990], in logistic regression: the item response is explained by the total score and then by the group and by the interaction between the two. A group effect that is constant across the score characterizes uniform DIF; the interaction, nonuniform DIF.'],
  mcnemar: [
    'O teste de McNemar, proposto por [mcnemar1947], compara duas proporções obtidas dos mesmos participantes. Consideram-se apenas os que alteraram a resposta: na ausência de mudança, os dois sentidos seriam igualmente frequentes.',
    'The McNemar test, proposed by [mcnemar1947], compares two proportions obtained from the same participants. Only those who changed their response are considered: in the absence of change, both directions would be equally frequent.'],
  bowker: [
    'O teste de simetria de [bowker1948] estende o teste de McNemar a respostas com três ou mais categorias. A hipótese nula é a de que, para cada par de categorias, as mudanças nos dois sentidos são igualmente frequentes.',
    'The symmetry test of [bowker1948] extends the McNemar test to responses with three or more categories. The null hypothesis is that, for each pair of categories, changes in both directions are equally frequent.'],
  loglinear: [
    'O modelo log-linear hierárquico expressa o logaritmo da frequência esperada de cada combinação de categorias como soma de efeitos das variáveis e das suas associações {agresti2013}. A ausência de um termo de associação equivale à independência condicional entre as variáveis que ele reúne. O ajuste é avaliado pela razão de verossimilhança (G²), cujo valor-p elevado indica adequação.',
    'The hierarchical log-linear model expresses the logarithm of the expected frequency of each combination of categories as the sum of effects of the variables and of their associations {agresti2013}. The absence of an association term is equivalent to conditional independence between the variables it brings together. Fit is assessed by the likelihood ratio (G²), for which a high p-value indicates adequacy.'],
  kmeans: [
    'O método das k-médias, denominado por [macqueen1967], divide os casos em um número fixado de grupos, de modo a minimizar a soma dos quadrados das distâncias de cada caso à média do seu grupo.',
    'The k-means method, named by [macqueen1967], divides the cases into a fixed number of groups, so as to minimize the sum of squared distances from each case to the mean of its group.'],
  ward: [
    'O método hierárquico de [ward1963] parte de um grupo por caso e une, a cada etapa, os dois grupos cuja fusão produz o menor aumento da soma de quadrados interna.',
    'The hierarchical method of [ward1963] starts from one group per case and joins, at each step, the two groups whose merger produces the smallest increase in the within-group sum of squares.'],
  linkage: [
    'O agrupamento hierárquico aglomerativo parte de um grupo por caso e une, a cada etapa, os dois grupos mais próximos {kaufman1990}.',
    'Agglomerative hierarchical clustering starts from one group per case and joins, at each step, the two closest groups {kaufman1990}.'],
  silhouette: [
    'A separação entre os grupos foi avaliada pela silhueta, proposta por [rousseeuw1987], que compara a distância média de cada caso ao próprio grupo com a distância média ao grupo vizinho e varia de −1 a 1.',
    'The separation between the groups was assessed by the silhouette, proposed by [rousseeuw1987], which compares the mean distance of each case to its own group with the mean distance to the neighboring group and ranges from −1 to 1.'],
  cart: [
    'A árvore de classificação e regressão, sistematizada por [breiman1984], divide sucessivamente os casos em dois subconjuntos, com escolha, a cada etapa, da variável e do ponto de corte que mais reduzem a heterogeneidade do resultado.',
    'The classification and regression tree, systematized by [breiman1984], successively divides the cases into two subsets, choosing at each step the variable and the cut-off point that most reduce the heterogeneity of the outcome.'],
  neural: [
    'A rede neural de camada oculta única combina as variáveis de entrada em unidades intermediárias não lineares, das quais resulta a predição. O ajuste dos pesos por propagação retroativa do erro foi difundido por [rumelhart1986].',
    'The single-hidden-layer neural network combines the input variables in nonlinear intermediate units, from which the prediction results. The adjustment of the weights by backpropagation of the error was popularized by [rumelhart1986].'],
  // ------------------------------------------------------------ grupos e pessoas
  classes: [
    'A análise de classes latentes, sistematizada por [lazarsfeld1968], pressupõe que as associações entre variáveis categóricas decorrem do pertencimento dos indivíduos a classes não observadas, de modo que, dentro de cada classe, as respostas são independentes (independência local).',
    'Latent class analysis, systematized by [lazarsfeld1968], assumes that the associations between categorical variables stem from the membership of individuals in unobserved classes, so that within each class the responses are independent (local independence).'],
  profiles: [
    'A análise de perfis latentes representa a distribuição conjunta das variáveis como uma mistura de distribuições normais, uma por perfil, e atribui a cada indivíduo uma probabilidade de pertencimento a cada um deles {scrucca2016}. Pressupõe-se que, dentro de cada perfil, as variáveis sejam independentes.',
    'Latent profile analysis represents the joint distribution of the variables as a mixture of normal distributions, one per profile, and assigns to each individual a probability of belonging to each of them {scrucca2016}. Within each profile, the variables are assumed to be independent.'],
  linear: [
    'O método, introduzido por [fisher1936], determina as combinações lineares das variáveis que maximizam a razão entre a variabilidade entre os grupos e a variabilidade dentro deles.',
    'The method, introduced by [fisher1936], determines the linear combinations of the variables that maximize the ratio of the variability between groups to the variability within them.'],
  canonical: [
    'O método, introduzido por [hotelling1936], determina pares de combinações lineares, uma de cada conjunto, com correlação máxima entre si e não correlacionadas com os pares anteriores.',
    'The method, introduced by [hotelling1936], determines pairs of linear combinations, one from each set, that have maximum correlation with each other and are uncorrelated with the previous pairs.'],
  panelEffects: [
    'Em dados em painel, as mesmas unidades são observadas em vários momentos. O modelo de efeitos fixos utiliza apenas a variação dentro de cada unidade e, com isso, elimina a influência de todas as características constantes no tempo, observadas ou não. O modelo de efeitos aleatórios aproveita também a variação entre as unidades, sob o pressuposto de que essas características não se correlacionam com os preditores {wooldridge2010}. O teste de [hausman1978] compara os dois: a rejeição favorece os efeitos fixos. Os componentes da variância dos efeitos aleatórios foram estimados pelo método de [swamy1972].',
    'In panel data, the same units are observed at several moments. The fixed effects model uses only the variation within each unit and thereby removes the influence of all time-constant characteristics, observed or not. The random effects model also uses the variation between units, under the assumption that these characteristics are uncorrelated with the predictors {wooldridge2010}. The test of [hausman1978] compares the two: rejection favors the fixed effects. The variance components of the random effects were estimated by the method of [swamy1972].'],
  clustered: [
    'Casos do mesmo grupo tendem a ser semelhantes, o que viola o pressuposto de independência e torna os erros-padrão usuais pequenos demais. Os erros-padrão robustos por agrupamento corrigem essa dependência sem alterar os coeficientes; a aproximação melhora com o número de grupos {cameron2015}.',
    'Cases in the same group tend to be similar, which violates the independence assumption and makes the usual standard errors too small. Cluster-robust standard errors correct this dependence without changing the coefficients; the approximation improves with the number of groups {cameron2015}.'],
  instrumental: [
    'Quando um preditor se correlaciona com o erro, por causalidade reversa ou variável omitida, a regressão comum é enviesada. O método de variáveis instrumentais, em dois estágios, utiliza apenas a variação do preditor que provém dos instrumentos. Estes devem ser relevantes, isto é, associados ao preditor, e exógenos, isto é, sem efeito direto sobre o resultado {wooldridge2010}. Pela recomendação de [staiger1997], a estatística F do primeiro estágio deve ser superior a 10.',
    'When a predictor is correlated with the error, because of reverse causality or an omitted variable, ordinary regression is biased. The instrumental variables method, in two stages, uses only the variation of the predictor that comes from the instruments. These must be relevant, that is, associated with the predictor, and exogenous, that is, without a direct effect on the outcome {wooldridge2010}. Following the recommendation of [staiger1997], the first-stage F statistic should exceed 10.'],
  probit: [
    'O modelo probit, denominação introduzida por [bliss1934], relaciona os preditores à probabilidade do resultado por meio da distribuição normal acumulada. Como os coeficientes não têm leitura direta, apresentam-se os efeitos marginais médios, isto é, a variação média da probabilidade, em pontos percentuais, associada a cada preditor {wooldridge2010}.',
    'The probit model, a name introduced by [bliss1934], relates the predictors to the probability of the outcome through the cumulative normal distribution. As the coefficients have no direct reading, average marginal effects are presented, that is, the mean change in the probability, in percentage points, associated with each predictor {wooldridge2010}.'],
  tobit: [
    'O modelo de [tobin1958] aplica-se a resultados censurados, nos quais parte dos casos se concentra em um limite. O modelo supõe uma variável latente com distribuição normal, observada apenas quando não ultrapassa o limite, e estima os coeficientes por máxima verossimilhança.',
    'The model of [tobin1958] applies to censored outcomes, in which part of the cases is concentrated at a limit. The model assumes a latent variable with a normal distribution, observed only when it does not exceed the limit, and estimates the coefficients by maximum likelihood.'],
  quantiles: [
    'A regressão quantílica, proposta por [koenker1978], estima o efeito dos preditores sobre um ponto da distribuição do resultado, como a mediana, e não sobre a média. É pouco sensível a valores extremos e permite verificar se o efeito difere entre os casos de valores baixos e altos.',
    'Quantile regression, proposed by [koenker1978], estimates the effect of the predictors on a point of the distribution of the outcome, such as the median, rather than on the mean. It is hardly sensitive to extreme values and makes it possible to check whether the effect differs between cases with low and high values.'],
  excessZeros: [
    'Em contagens com muitos zeros, parte deles pode provir de casos que nunca apresentariam o evento. O modelo de [lambert1992] combina duas equações: uma, logística, para a probabilidade de pertencer a esse grupo; outra, de contagem, para os demais casos. A adequação é comparada à da contagem comum pelo critério de informação de Akaike (AIC), no qual valores menores indicam melhor ajuste.',
    'In counts with many zeros, part of them may come from cases that would never present the event. The model of [lambert1992] combines two equations: one, logistic, for the probability of belonging to that group; the other, a count, for the remaining cases. Its adequacy is compared with that of the ordinary count by the Akaike information criterion (AIC), in which lower values indicate better fit.'],
  conditionalLogit: [
    'A regressão logística condicional, formulada por [mcfadden1974], compara apenas casos do mesmo conjunto. Com isso, elimina a influência de tudo o que é constante dentro dele, observado ou não. Conjuntos sem variação no resultado não contribuem para a estimativa.',
    'Conditional logistic regression, formulated by [mcfadden1974], compares only cases in the same set. It thereby removes the influence of everything that is constant within it, observed or not. Sets without variation in the outcome do not contribute to the estimate.'],
  fractional: [
    'Para resultados que são proporções, [papke1996] propõem um modelo com ligação logit estimado por quase-verossimilhança, que mantém as previsões entre 0 e 1 e admite valores nos próprios limites. Os erros-padrão são robustos, e os resultados são apresentados como efeitos marginais médios, em pontos percentuais.',
    'For outcomes that are proportions, [papke1996] propose a model with a logit link estimated by quasi-likelihood, which keeps the predictions between 0 and 1 and allows values at the limits themselves. The standard errors are robust, and the results are presented as average marginal effects, in percentage points.'],
  gammaModel: [
    'Para resultados positivos e assimétricos, cuja variação cresce com a média, adotou-se o modelo linear generalizado com distribuição gama e ligação logarítmica {mccullagh1989}. Nele, os efeitos são multiplicativos e podem ser lidos como variação percentual.',
    'For positive and skewed outcomes, whose variation grows with the mean, a generalized linear model with a gamma distribution and a log link was adopted {mccullagh1989}. In it, effects are multiplicative and can be read as percentage change.'],
  mixedDiscrete: [
    'Quando casos agrupados têm resultado binário ou de contagem, o modelo multinível generalizado atribui a cada grupo um intercepto próprio, suposto normal. Os coeficientes referem-se a casos do mesmo grupo. A verossimilhança foi aproximada por quadratura adaptativa de Gauss-Hermite com 15 pontos {pinheiro1995}.',
    'When grouped cases have a binary or count outcome, the generalized multilevel model assigns each group its own intercept, assumed to be normal. The coefficients refer to cases in the same group. The likelihood was approximated by adaptive Gauss-Hermite quadrature with 15 points {pinheiro1995}.'],
  dynamicPanel: [
    'Quando o valor atual do resultado depende do anterior, os efeitos fixos usuais são enviesados em painéis curtos. O estimador de [arellano1991] trabalha com as diferenças no tempo e utiliza valores defasados do resultado como instrumentos. Ele exige ausência de autocorrelação de segunda ordem nos erros diferenciados e validade conjunta dos instrumentos, avaliada pelo teste de [hansen1982]. Os erros-padrão do segundo passo seguem a correção de [windmeijer2005].',
    'When the current value of the outcome depends on the previous one, the usual fixed effects are biased in short panels. The estimator of [arellano1991] works with differences over time and uses lagged values of the outcome as instruments. It requires the absence of second-order autocorrelation in the differenced errors and the joint validity of the instruments, assessed by the test of [hansen1982]. The second-step standard errors follow the correction of [windmeijer2005].'],
  discontinuity: [
    'O desenho de regressão descontínua, introduzido por [thistlethwaite1960], aplica-se quando uma regra com ponto de corte determina quem recebe uma intervenção. Casos imediatamente abaixo e acima do corte são comparáveis, e a diferença entre eles naquele ponto estima o efeito. Ajustaram-se retas locais em cada lado, com pesos triangulares e janela escolhida pelos dados; o intervalo de confiança e o valor-p são os robustos, corrigidos pelo viés, de [calonico2014]. O teste de [mccrary2008] verifica se a densidade dos casos é contínua no corte, como se espera quando ninguém controla o próprio lado.',
    'The regression discontinuity design, introduced by [thistlethwaite1960], applies when a rule with a cutoff determines who receives an intervention. Cases immediately below and above the cutoff are comparable, and the difference between them at that point estimates the effect. Local lines were fitted on each side, with triangular weights and a data-driven bandwidth; the confidence interval and the p-value are the robust, bias-corrected ones of [calonico2014]. The test of [mccrary2008] checks whether the density of cases is continuous at the cutoff, as expected when nobody controls their own side.'],
  selectivity: [
    'Quando o resultado só é observado em parte dos casos e essa seleção se relaciona com o próprio resultado, a regressão restrita aos casos observados é enviesada. O modelo de [heckman1979] estima em conjunto a equação de seleção e a de resultado; a correlação entre os erros das duas (ρ) indica se a seleção importa.',
    'When the outcome is observed for only part of the cases and this selection is related to the outcome itself, a regression restricted to the observed cases is biased. The model of [heckman1979] jointly estimates the selection equation and the outcome equation; the correlation between the errors of the two (ρ) indicates whether selection matters.'],
  propensity: [
    'O escore de propensão, definido por [rosenbaum1983], é a probabilidade de exposição à condição estudada, dadas as covariáveis observadas. O pareamento por esse escore equilibra, em média, as covariáveis entre os grupos, mas não controla variáveis não observadas.',
    'The propensity score, defined by [rosenbaum1983], is the probability of exposure to the condition studied, given the observed covariates. Matching on this score balances, on average, the covariates between the groups but does not control for unobserved variables.'],
  riskMeasures: [
    'A razão de riscos compara a probabilidade do desfecho entre expostos e não expostos; a razão de chances faz o mesmo com as chances e é a única estimável em estudos de caso-controle. A diferença de riscos expressa a associação em termos absolutos {hosmer2013}.',
    'The risk ratio compares the probability of the outcome between the exposed and the unexposed; the odds ratio does the same with the odds and is the only one that can be estimated in case-control studies. The risk difference expresses the association in absolute terms {hosmer2013}.'],
  incidence: [
    'Quando o tempo de acompanhamento difere entre os casos, o risco é complementado pela taxa de incidência, que divide o número de eventos pelo tempo total de observação. A razão de taxas compara expostos e não expostos.',
    'When the follow-up time differs between cases, the risk is complemented by the incidence rate, which divides the number of events by the total observation time. The rate ratio compares the exposed and the unexposed.'],
  mantel: [
    'O método de [mantel1959] combina as associações observadas em cada estrato em uma estimativa única, controlando o confundimento pela variável de estratificação.',
    'The method of [mantel1959] combines the associations observed in each stratum into a single estimate, controlling for confounding by the stratification variable.'],
  evalue: [
    'O valor E, proposto por [vanderweele2017], é a força mínima de associação, na escala da razão de riscos, que um confundidor não medido precisaria ter com a exposição e com o desfecho para explicar por completo a associação observada.',
    'The E-value, proposed by [vanderweele2017], is the minimum strength of association, on the risk ratio scale, that an unmeasured confounder would need to have with both the exposure and the outcome to fully explain the observed association.'],
  weighting: [
    'A ponderação pelo inverso da probabilidade de exposição atribui a cada caso um peso que torna a distribuição das covariáveis semelhante entre os grupos, e estima o efeito médio em toda a população {austin2015}.',
    'Inverse probability weighting assigns each case a weight that makes the distribution of the covariates similar between the groups, and estimates the average effect in the whole population {austin2015}.'],
  doubly: [
    'O estimador duplamente robusto combina a ponderação com um modelo de regressão do resultado e permanece consistente quando ao menos um dos dois modelos está corretamente especificado {robins1994}.',
    'The doubly robust estimator combines weighting with a regression model for the outcome and remains consistent when at least one of the two models is correctly specified {robins1994}.'],
  decisionCurve: [
    'A análise de curva de decisão, proposta por [vickers2006], calcula o benefício líquido de agir conforme a medida, descontando os falsos positivos pelo peso implícito na probabilidade a partir da qual se age, e o compara com as estratégias de agir em todos os casos ou em nenhum.',
    'Decision curve analysis, proposed by [vickers2006], computes the net benefit of acting according to the measure, discounting false positives by the weight implied by the probability from which one acts, and compares it with the strategies of acting on all cases or on none.'],
  lasso: [
    'O lasso, proposto por [tibshirani1996], acrescenta à regressão uma penalização que reduz os coeficientes e leva a zero os menos informativos, o que realiza a seleção de variáveis. A estimação seguiu o algoritmo de descida por coordenadas {friedman2010}.',
    'The lasso, proposed by [tibshirani1996], adds to the regression a penalty that shrinks the coefficients and sets the least informative ones to zero, thereby performing variable selection. Estimation followed the coordinate descent algorithm {friedman2010}.'],
  forest: [
    'A floresta aleatória, proposta por [breiman2001], combina árvores de decisão construídas em reamostras dos casos, com um subconjunto de variáveis sorteado em cada divisão. Os casos que cada árvore não utilizou permitem estimar o desempenho em dados novos.',
    'The random forest, proposed by [breiman2001], combines decision trees grown on resamples of the cases, with a subset of variables drawn at each split. The cases that each tree did not use allow the performance on new data to be estimated.'],
  shap: [
    'Os valores SHAP decompõem cada previsão em contribuições aditivas das variáveis, calculadas de forma exata para árvores pelo algoritmo de [lundberg2020].',
    'SHAP values decompose each prediction into additive contributions of the variables, computed exactly for trees by the algorithm of [lundberg2020].'],
  correspondence: [
    'A análise de correspondência representa as categorias como pontos em um mapa de poucas dimensões, no qual a proximidade indica perfis semelhantes, e o centro, o perfil médio {greenacre2017}.',
    'Correspondence analysis represents the categories as points on a map of few dimensions, in which proximity indicates similar profiles and the center indicates the average profile {greenacre2017}.'],
  scaling: [
    'O escalonamento multidimensional clássico, de [torgerson1952], representa os casos em poucas dimensões, de modo que as distâncias no mapa se aproximem das originais. O estresse mede a discrepância entre elas {kruskal1964}.',
    'Classical multidimensional scaling, by [torgerson1952], represents the cases in few dimensions, so that the distances on the map approximate the original ones. Stress measures the discrepancy between them {kruskal1964}.'],
  bayesnet: [
    'A rede bayesiana representa as relações de dependência condicional entre variáveis por um grafo dirigido e sem ciclos, cuja estrutura pode ser estimada a partir dos dados por um critério de ajuste {heckerman1995}. A força de cada ligação foi avaliada por reamostragem, conforme [scutari2010].',
    'The Bayesian network represents the conditional dependence relations between variables by a directed acyclic graph, whose structure can be estimated from the data by a fit criterion {heckerman1995}. The strength of each link was assessed by resampling, according to [scutari2010].'],
  synthetic: [
    'O método do controle sintético, introduzido por [abadie2003] e sistematizado por [abadie2010], destina-se a estudos em que uma única unidade agregada recebe a intervenção. O contrafactual é uma média ponderada de unidades não expostas, com pesos não negativos e de soma igual a um, escolhidos para reproduzir a unidade exposta no período anterior à intervenção. A inferência baseia-se em permutação: a análise é repetida como se cada unidade de comparação tivesse recebido a intervenção {abadie2021}.',
    'The synthetic control method, introduced by [abadie2003] and systematized by [abadie2010], is intended for studies in which a single aggregate unit receives the intervention. The counterfactual is a weighted average of unexposed units, with non-negative weights that sum to one, chosen to reproduce the exposed unit in the period before the intervention. Inference is based on permutation: the analysis is repeated as if each comparison unit had received the intervention {abadie2021}.'],
  staggered: [
    'Quando a intervenção ocorre em datas diferentes, o estimador convencional de efeitos fixos compara também unidades já expostas entre si e pode resultar enviesado {goodmanbacon2021}. O estimador de [callaway2021] calcula um efeito para cada coorte de entrada em cada período, sempre em relação a unidades ainda não expostas, e depois os agrega.',
    'When the intervention occurs on different dates, the conventional fixed-effects estimator also compares already exposed units with each other and may be biased {goodmanbacon2021}. The estimator of [callaway2021] computes an effect for each entry cohort in each period, always relative to units not yet exposed, and then aggregates them.'],
  difference: [
    'O estimador de diferenças em diferenças compara a mudança média do grupo exposto com a do grupo de comparação. A sua validade depende do pressuposto de tendências paralelas, segundo o qual, na ausência da intervenção, os dois grupos teriam apresentado a mesma mudança {angrist2009}.',
    'The difference-in-differences estimator compares the mean change of the exposed group with that of the comparison group. Its validity depends on the parallel trends assumption, according to which, in the absence of the intervention, both groups would have shown the same change {angrist2009}.'],
  multilevel: [
    'Os modelos com efeitos aleatórios, consolidados por [laird1982], consideram a dependência entre observações do mesmo grupo. A correlação intraclasse (ICC) expressa a proporção da variância total situada entre os grupos. Quando essa dependência é ignorada, os erros-padrão tendem a ser subestimados.',
    'Random effects models, consolidated by [laird1982], account for the dependence between observations in the same group. The intraclass correlation (ICC) expresses the proportion of the total variance that lies between groups. When this dependence is ignored, the standard errors tend to be underestimated.'],
  // ------------------------------------------------------------ redes
  network: [
    'Na perspectiva de redes, um fenômeno psicológico é concebido como um sistema de variáveis que interagem entre si, e não como efeito de uma causa latente comum {borsboom2013}. As variáveis são representadas por nós, e as associações condicionais entre elas, por arestas.',
    'In the network perspective, a psychological phenomenon is conceived as a system of variables that interact with one another, not as the effect of a common latent cause {borsboom2013}. The variables are represented by nodes, and the conditional associations between them by edges.'],
  glasso: [
    'Estimou-se um modelo gráfico gaussiano, no qual cada aresta corresponde à correlação parcial entre duas variáveis, controladas todas as demais. Para limitar arestas espúrias, a estimação usou a regularização por lasso {tibshirani1996}, na forma gráfica {friedman2008}, com o parâmetro de penalização selecionado pelo critério de informação bayesiano estendido (EBIC) {chen2008}, conforme [epskamp2018a]. A regularização reduz a magnitude das associações e fixa em zero as que pouco contribuem para o ajuste.',
    'A Gaussian graphical model was estimated, in which each edge corresponds to the partial correlation between two variables, controlling for all the others. To limit spurious edges, the estimation used lasso regularization {tibshirani1996}, in its graphical form {friedman2008}, with the penalty parameter selected by the extended Bayesian information criterion (EBIC) {chen2008}, as described by [epskamp2018a]. Regularization shrinks the associations and sets to zero those that contribute little to the fit.'],
  ising: [
    'Como as variáveis são dicotômicas, estimou-se o modelo de Ising pelo procedimento de [vanborkulo2014], que ajusta uma regressão logística regularizada por lasso para cada variável e seleciona a penalização pelo critério de informação bayesiano estendido (EBIC). Cada aresta expressa a associação condicional entre duas variáveis, controladas todas as demais.',
    'As the variables are dichotomous, the Ising model was estimated by the procedure of [vanborkulo2014], which fits a lasso-regularized logistic regression for each variable and selects the penalty by the extended Bayesian information criterion (EBIC). Each edge expresses the conditional association between two variables, controlling for all the others.'],
  stable: [
    'A precisão das estimativas foi avaliada nas três etapas propostas por [epskamp2018b]: (a) intervalos de confiança dos pesos das arestas, por bootstrapping não paramétrico; (b) estabilidade da ordem das centralidades, por reestimação da rede com proporções decrescentes de casos; e (c) testes de diferença, por bootstrapping, entre arestas e entre centralidades.',
    'The accuracy of the estimates was assessed in the three steps proposed by [epskamp2018b]: (a) confidence intervals of the edge weights, by nonparametric bootstrapping; (b) stability of the order of the centralities, by re-estimating the network with decreasing proportions of cases; and (c) bootstrapped difference tests between edges and between centralities.'],
  networks: [
    'O teste de comparação de redes, proposto por [vanborkulo2022], é um teste de permutação que avalia três hipóteses nulas: a igualdade da estrutura (nenhuma aresta difere entre os grupos), a igualdade da conectividade global (soma dos pesos absolutos) e a igualdade de cada aresta.',
    'The network comparison test, proposed by [vanborkulo2022], is a permutation test that evaluates three null hypotheses: equality of structure (no edge differs between the groups), equality of global connectivity (sum of the absolute weights) and equality of each edge.'],
  // ------------------------------------------------------------ mecanismos
  indirect: [
    'A distinção entre mediação e moderação foi estabelecida por [baron1986]. O efeito indireto corresponde ao produto dos coeficientes do trajeto; como a sua distribuição amostral não é em geral normal, a inferência se apoia em intervalos de confiança por bootstrapping {preacher2008}.',
    'The distinction between mediation and moderation was established by [baron1986]. The indirect effect is the product of the coefficients of the route; as its sampling distribution is not in general normal, inference relies on bootstrap confidence intervals {preacher2008}.'],
  condition: [
    'Conforme a distinção de [baron1986], o mediador explica o mecanismo de um efeito, e o moderador, as condições em que ele varia. A moderação é testada pelo produto entre o preditor e o moderador na equação de regressão.',
    'Following the distinction by [baron1986], the mediator explains the mechanism of an effect, and the moderator the conditions under which it varies. Moderation is tested by the product of the predictor and the moderator in the regression equation.'],
  surface: [
    'A regressão polinomial com análise de superfície de resposta foi defendida por [edwards1993] como alternativa aos escores de diferença, que confundem as contribuições das duas medidas e impõem restrições não testadas aos coeficientes.',
    'Polynomial regression with response surface analysis was advocated by [edwards1993] as an alternative to difference scores, which confound the contributions of the two measures and impose untested constraints on the coefficients.'],
  dyads: [
    'O modelo de interdependência ator-parceiro {cook2005} estima, em conjunto, o efeito da característica de cada indivíduo sobre o próprio resultado (efeito do ator) e sobre o resultado do outro membro da díade (efeito do parceiro), considerando a dependência entre os dois.',
    'The actor-partner interdependence model {cook2005} jointly estimates the effect of the characteristic of each individual on their own outcome (actor effect) and on the outcome of the other member of the dyad (partner effect), accounting for the dependence between the two.'],
  // ------------------------------------------------------------ tempo
  growth: [
    'O modelo de curva de crescimento latente estima, para cada indivíduo, um nível inicial (intercepto) e uma taxa de mudança (inclinação), tratados como fatores latentes. São necessários ao menos três momentos {curran2010}.',
    'The latent growth curve model estimates, for each individual, an initial level (intercept) and a rate of change (slope), treated as latent factors. At least three occasions are required {curran2010}.'],
  panel: [
    'O modelo de painel com defasagens cruzadas estima a associação entre uma variável em um momento e a outra no momento seguinte, controlado o nível anterior desta. [hamaker2015] mostraram que o modelo clássico confunde diferenças estáveis entre indivíduos com processos intraindividuais, o que justifica a inclusão de interceptos aleatórios quando há três ou mais momentos.',
    'The cross-lagged panel model estimates the association between one variable at one occasion and the other at the next, controlling for the previous level of the latter. [hamaker2015] showed that the classic model confounds stable differences between individuals with within-person processes, which justifies the inclusion of random intercepts when there are three or more occasions.'],
  invariance: [
    'A sequência de testes de invariância fundamenta-se em [meredith1993]. A invariância configural requer a mesma estrutura fatorial; a métrica, cargas iguais, e permite comparar relações entre constructos; a escalar, também interceptos iguais, e permite comparar médias latentes; a estrita, também variâncias residuais iguais.',
    'The sequence of invariance tests is based on [meredith1993]. Configural invariance requires the same factor structure; metric invariance, equal loadings, which allows relationships between constructs to be compared; scalar invariance, also equal intercepts, which allows latent means to be compared; strict invariance, also equal residual variances.'],
  series: [
    'A tendência foi testada pelo procedimento de Mann-Kendall {mann1945}, e a sua magnitude, estimada pela inclinação de [sen1968], robusta a valores extremos. A previsão usa a suavização exponencial na forma de [winters1960], que atribui maior peso às observações recentes.',
    'The trend was tested by the Mann-Kendall procedure {mann1945}, and its magnitude estimated by the slope of [sen1968], which is robust to extreme values. The forecast uses exponential smoothing in the form given by [winters1960], which assigns greater weight to recent observations.'],
  survival: [
    'O estimador de [kaplan1958] fornece a probabilidade de não ocorrência do evento até cada instante e incorpora as observações censuradas, isto é, os casos em que o evento não havia ocorrido até o fim do acompanhamento.',
    'The estimator of [kaplan1958] provides the probability that the event has not occurred up to each time and incorporates censored observations, that is, cases in which the event had not occurred by the end of follow-up.'],
  arima: [
    'O modelo autorregressivo integrado de médias móveis (ARIMA) representa a série por seus valores e erros passados, após as diferenciações necessárias à estacionariedade. A ordem foi comparada pelo critério de Akaike corrigido (AICc), como propõe [hyndman2008].',
    'The autoregressive integrated moving average (ARIMA) model represents the series by its past values and errors, after the differencing needed for stationarity. The orders were compared by the corrected Akaike criterion (AICc), as proposed by [hyndman2008].'],
  unitRoot: [
    'A estacionariedade foi avaliada por dois testes de hipóteses opostas: o de [dickey1979], cuja hipótese nula é a presença de raiz unitária, e o de [kwiatkowski1992], cuja hipótese nula é a estacionariedade.',
    'Stationarity was evaluated by two tests with opposite hypotheses: that of [dickey1979], whose null hypothesis is the presence of a unit root, and that of [kwiatkowski1992], whose null hypothesis is stationarity.'],
  complexSurvey: [
    'Em amostras com estratos, conglomerados e probabilidades desiguais de seleção, as observações não são independentes nem igualmente representativas. [binder1983] propôs estimar a variância pela linearização de Taylor, a partir da variação entre as unidades primárias de cada estrato, abordagem adotada nas rotinas de [lumley2004].',
    'In samples with strata, clusters and unequal selection probabilities, the observations are neither independent nor equally representative. [binder1983] proposed estimating the variance by Taylor linearization, from the variation between the primary units of each stratum, an approach adopted in the routines of [lumley2004].',
  ],
  garch: [
    'O modelo de [bollerslev1986] descreve a variância condicional da série em função do choque mais recente (α) e da variância anterior (β), e generaliza a proposta de [engle1982].',
    'The model of [bollerslev1986] describes the conditional variance of the series as a function of the most recent shock (α) and of the previous variance (β), and generalizes the proposal of [engle1982].'],
  vectorAutoregression: [
    'No modelo vetorial autorregressivo, cada série depende do próprio passado e do passado das demais {sims1980}. Uma série causa outra no sentido de [granger1969] quando o seu passado melhora a previsão da outra, o que indica precedência, e não causalidade em sentido substantivo.',
    'In the vector autoregressive model, each series depends on its own past and on the past of the others {sims1980}. One series causes another in the sense of [granger1969] when its past improves the prediction of the other, which indicates precedence, not causality in a substantive sense.'],
  errorCorrection: [
    'Séries não estacionárias são cointegradas quando uma combinação linear delas é estacionária, o que caracteriza uma relação de equilíbrio de longo prazo; nesse caso, existe uma representação por correção de erros, na qual ao menos uma série reage ao desvio desse equilíbrio {engle1987}. O número de relações foi determinado pelo teste do traço de [johansen1991], com valores-p obtidos pela aproximação de [doornik1998].',
    'Nonstationary series are cointegrated when a linear combination of them is stationary, which characterizes a long-run equilibrium relationship; in that case there is an error correction representation, in which at least one series reacts to the deviation from that equilibrium {engle1987}. The number of relationships was determined by the trace test of [johansen1991], with p-values obtained by the approximation of [doornik1998].'],
  parametricSurvival: [
    'O modelo paramétrico de tempo de falha acelerado supõe uma distribuição para o tempo e expressa o efeito de cada covariável como razão de tempos (RT): valores acima de 1 indicam tempo maior até o evento {wei1992}. A distribuição de Gompertz é expressa em razão de riscos. As distribuições foram comparadas pelo critério de [akaike1974].',
    'The parametric accelerated failure time model assumes a distribution for time and expresses the effect of each covariate as a time ratio (TR): values above 1 indicate a longer time to the event {wei1992}. The Gompertz distribution is expressed as a hazard ratio. The distributions were compared using the criterion of [akaike1974].'],
  competing: [
    'Na presença de riscos competitivos, eventos que impedem a ocorrência do evento de interesse, o complemento da curva de Kaplan-Meier superestima a proporção de casos que chegam ao evento. Por isso, estimou-se a incidência acumulada, comparada entre grupos pelo teste de [gray1988].',
    'In the presence of competing risks, events that prevent the event of interest from occurring, the complement of the Kaplan-Meier curve overestimates the proportion of cases that reach the event. The cumulative incidence was therefore estimated and compared between groups by the test of [gray1988].'],
  subhazard: [
    'O modelo de [fine1999] associa as covariáveis à incidência acumulada do evento, mantendo no conjunto em risco, com peso decrescente, os casos que passaram por um evento competitivo.',
    'The model of [fine1999] relates the covariates to the cumulative incidence of the event, keeping in the risk set, with decreasing weight, the cases that went through a competing event.'],
  steady: [
    'O pressuposto de riscos proporcionais foi avaliado pelo teste de [grambsch1994].',
    'The proportional hazards assumption was evaluated by the test of [grambsch1994].'],
  hazard: [
    'O modelo de riscos proporcionais de [cox1972] estima a associação entre as covariáveis e o risco instantâneo do evento, sem especificar a forma do risco de base. A razão de riscos (HR) é suposta constante ao longo do tempo.',
    'The proportional hazards model of [cox1972] estimates the association between the covariates and the instantaneous risk of the event without specifying the form of the baseline hazard. The hazard ratio (HR) is assumed to be constant over time.'],
  // ------------------------------------------------------------ concordância e clínica
  kappa: [
    'O coeficiente kappa, proposto por [cohen1960], expressa a concordância que excede a esperada ao acaso: o valor 0 corresponde à concordância casual, e o valor 1, à concordância perfeita.',
    'The kappa coefficient, proposed by [cohen1960], expresses agreement in excess of that expected by chance: a value of 0 corresponds to chance agreement and a value of 1 to perfect agreement.'],
  weighted: [
    'Como as categorias são ordenadas, usou-se o kappa ponderado {cohen1968}, com pesos quadráticos, no qual discordâncias entre categorias próximas são menos penalizadas.',
    'As the categories are ordered, weighted kappa {cohen1968} was used, with quadratic weights, in which disagreements between adjacent categories are penalized less.'],
  fleiss: [
    'Com mais de dois avaliadores, usou-se o kappa de Fleiss.',
    'With more than two raters, Fleiss’ kappa was used.'],
  icc: [
    'O coeficiente de correlação intraclasse (ICC), nas formas sistematizadas por [shrout1979], expressa a proporção da variância total atribuída às diferenças entre os casos avaliados, e não aos avaliadores ou ao erro.',
    'The intraclass correlation coefficient (ICC), in the forms systematized by [shrout1979], expresses the proportion of the total variance attributed to differences between the cases rated, and not to the raters or to error.'],
  bland: [
    'A análise de [bland1986] complementa o ICC ao descrever, na unidade original, a diferença média entre as duas medidas (viés) e os limites entre os quais se espera que se situem cerca de 95% das diferenças.',
    'The analysis of [bland1986] complements the ICC by describing, in the original unit, the mean difference between the two measures (bias) and the limits within which about 95% of the differences are expected to lie.'],
  roc: [
    'A área sob a curva ROC (AUC) corresponde, conforme [hanley1982], à probabilidade de que um caso com a condição, escolhido ao acaso, tenha valor mais indicativo dela que um caso sem a condição.',
    'The area under the ROC curve (AUC) corresponds, according to [hanley1982], to the probability that a randomly chosen case with the condition has a value more indicative of it than a case without the condition.'],
  youden: [
    'O ponto de corte foi determinado pelo índice de [youden1950], que maximiza a soma da sensibilidade e da especificidade.',
    'The cutoff was determined by the index of [youden1950], which maximizes the sum of sensitivity and specificity.'],
  meta: [
    'O termo meta-análise foi cunhado por [glass1976]. Adotou-se o modelo de efeitos aleatórios, que admite variação do efeito verdadeiro entre os estudos. O índice I² {higgins2003} expressa a proporção da variabilidade entre as estimativas que se deve à heterogeneidade, e não ao erro amostral.',
    'The term meta-analysis was coined by [glass1976]. The random-effects model was adopted, which allows the true effect to vary between studies. The I² index {higgins2003} expresses the proportion of the variability between the estimates that is due to heterogeneity and not to sampling error.'],
  // ------------------------------------------------------------ exame dos dados
  little: [
    'O teste de [little1988] avalia a hipótese nula de que os dados ausentes são completamente aleatórios (MCAR), condição em que a exclusão de casos não introduz viés sistemático.',
    'The test by [little1988] evaluates the null hypothesis that the missing data are missing completely at random (MCAR), a condition under which excluding cases does not introduce systematic bias.'],
  mardia: [
    'O teste de [mardia1970] avalia a hipótese nula de normalidade multivariada por meio da assimetria e da curtose multivariadas.',
    'The test by [mardia1970] evaluates the null hypothesis of multivariate normality through multivariate skewness and kurtosis.'],
  // ------------------------------------------------------------ análises do modelo
  exact2: [
    'O teste de ajuste exato por bootstrapping foi introduzido no PLS-SEM por [dijkstra2015a]. A hipótese nula é a de que a matriz de correlações da população é igual à implicada pelo modelo. Ela é rejeitada quando a discrepância observada excede o quantil de 95% da distribuição de referência.',
    'The bootstrap-based test of exact fit was introduced in PLS-SEM by [dijkstra2015a]. The null hypothesis is that the population correlation matrix equals the one implied by the model. It is rejected when the observed discrepancy exceeds the 95% quantile of the reference distribution.'],
  tetrads: [
    'A análise confirmatória de tétrades foi adaptada ao PLS-SEM por [gudergan2008]. Uma tétrade é a diferença entre os produtos de dois pares de covariâncias de quatro indicadores; sob mensuração reflexiva, o seu valor na população é zero.',
    'Confirmatory tetrad analysis was adapted to PLS-SEM by [gudergan2008]. A tetrad is the difference between the products of two pairs of covariances of four indicators; under reflective measurement, its value in the population is zero.'],
  copula: [
    'O método da cópula gaussiana, de [park2012], controla a correlação entre o preditor e o termo de erro sem recorrer a variáveis instrumentais. A sua aplicação requer que o preditor não tenha distribuição normal.',
    'The Gaussian copula method, by [park2012], controls for the correlation between the predictor and the error term without resorting to instrumental variables. Its application requires that the predictor not be normally distributed.'],
  mediatorGain: [
    'A contribuição preditiva do mediador (PCM), proposta por [danks2021], expressa a redução proporcional do erro de predição fora da amostra obtida quando se usam os valores do mediador.',
    'The predictive contribution of the mediator (PCM), proposed by [danks2021], expresses the proportional reduction in out-of-sample prediction error obtained when the values of the mediator are used.'],
  pos: [
    'A segmentação orientada à predição (PLS-POS), proposta por [becker2013], realoca iterativamente os casos entre segmentos de modo a maximizar a variância explicada dos constructos endógenos, e admite heterogeneidade tanto no modelo estrutural quanto no de mensuração.',
    'Prediction-oriented segmentation (PLS-POS), proposed by [becker2013], iteratively reallocates the cases between segments so as to maximize the explained variance of the endogenous constructs, and allows heterogeneity in both the structural and the measurement models.'],
  tree: [
    'O PATHMOX, descrito por [lamberti2016], particiona recursivamente a amostra segundo variáveis observadas: em cada nó, seleciona-se a divisão com a maior diferença entre os coeficientes de caminho dos dois subgrupos, avaliada por um teste F.',
    'PATHMOX, described by [lamberti2016], recursively partitions the sample according to observed variables: at each node, the split with the largest difference between the path coefficients of the two subgroups, evaluated by an F test, is selected.'],
  fimix: [
    'O FIMIX-PLS, de [hahn2002], supõe que os constructos endógenos seguem uma mistura finita de distribuições normais e estima, para cada caso, a probabilidade de pertencimento a cada segmento.',
    'FIMIX-PLS, by [hahn2002], assumes that the endogenous constructs follow a finite mixture of normal distributions and estimates, for each case, the probability of belonging to each segment.'],
  square: [
    'A não linearidade é testada pela inclusão do termo quadrático do preditor. Um coeficiente quadrático significativo rejeita a hipótese de relação linear; o seu sinal indica se a inclinação aumenta (positivo) ou diminui (negativo) com o preditor.',
    'Nonlinearity is tested by including the quadratic term of the predictor. A significant quadratic coefficient rejects the hypothesis of a linear relationship; its sign indicates whether the slope increases (positive) or decreases (negative) with the predictor.'],
  bic: [
    'A seleção do modelo apoia-se no critério de informação bayesiano (BIC), que pondera o ajuste pela complexidade do modelo; prefere-se o modelo com o menor valor {hair2021:122}.',
    'Model selection relies on the Bayesian information criterion (BIC), which weighs fit against model complexity; the model with the lowest value is preferred {hair2021:122}.'],
  nca: [
    'A análise de condição necessária (NCA) foi proposta por [dul2016]. Enquanto os coeficientes de caminho expressam associações médias, de lógica aditiva, a NCA identifica condições cuja ausência impede determinado nível do resultado, independentemente dos valores das demais.',
    'Necessary condition analysis (NCA) was proposed by [dul2016]. While path coefficients express average associations, with an additive logic, NCA identifies conditions whose absence prevents a given level of the outcome, regardless of the values of the others.'],
  qca: [
    'A análise qualitativa comparativa com conjuntos difusos (fsQCA), na forma descrita por [ragin2008], examina que combinações de condições são suficientes para o resultado. A consistência expressa o grau em que os casos com a combinação apresentam o resultado, e a cobertura, a proporção do resultado explicada pela combinação.',
    'Fuzzy-set qualitative comparative analysis (fsQCA), in the form described by [ragin2008], examines which combinations of conditions are sufficient for the outcome. Consistency expresses the degree to which the cases with the combination show the outcome, and coverage the proportion of the outcome explained by the combination.'],
  cbsem: [
    'A modelagem de equações estruturais baseada em covariância (CB-SEM), derivada dos trabalhos de [joreskog1970], estima os parâmetros que minimizam a discrepância entre a matriz de covariâncias observada e a implicada pelo modelo e trata cada constructo como um fator comum. O PLS-SEM, por sua vez, representa os constructos por compostos e maximiza a variância explicada.',
    'Covariance-based structural equation modeling (CB-SEM), derived from the work of [joreskog1970], estimates the parameters that minimize the discrepancy between the observed covariance matrix and the one implied by the model and treats each construct as a common factor. PLS-SEM, in turn, represents the constructs by composites and maximizes the explained variance.'],
  reliabilityWithin: [
    'A consistência pessoal reamostrada, avaliada por [goldammer2024b], divide aleatoriamente os itens de cada escala em duas metades, correlaciona, para cada participante, as médias das metades ao longo das escalas e aplica a correção de Spearman-Brown. O índice é a média de várias divisões e varia de −1 a 1; valores baixos indicam respostas incoerentes entre itens do mesmo conceito.',
    'Resampled personal reliability, evaluated by [goldammer2024b], randomly divides the items of each scale into two halves, correlates, for each participant, the means of the halves across the scales and applies the Spearman-Brown correction. The index is the mean of several divisions and ranges from −1 to 1; low values indicate incoherent responses among items of the same concept.'],
  plausibility: [
    'A probabilidade posterior bayesiana (BPP) de um modelo, na forma apresentada por [pesigan2026] a partir do trabalho de [wu2020], expressa o apoio que os dados conferem a ele em relação a um conjunto de alternativas. O conjunto reúne os modelos vizinhos, obtidos pela inclusão ou pela retirada de um parâmetro, e a probabilidade é calculada com base no critério de informação bayesiano (BIC).',
    'The Bayesian posterior probability (BPP) of a model, in the form presented by [pesigan2026] based on the work of [wu2020], expresses the support that the data give it in relation to a set of alternatives. The set gathers the neighboring models, obtained by adding or removing one parameter, and the probability is calculated from the Bayesian information criterion (BIC).'],
  permutation: [
    'A comparação foi precedida pela verificação da invariância da mensuração de compostos (MICOM), de [henseler2016], em três passos: invariância configural, invariância composicional e igualdade das médias e variâncias dos compostos. As diferenças entre os coeficientes de caminho foram avaliadas por teste de permutação {chin2010}, no qual a distribuição de referência é obtida pela realocação aleatória dos casos entre os grupos.',
    'The comparison was preceded by the verification of the measurement invariance of composites (MICOM), by [henseler2016], in three steps: configural invariance, compositional invariance and equality of composite means and variances. Differences between the path coefficients were evaluated by a permutation test {chin2010}, in which the reference distribution is obtained by randomly reallocating the cases between the groups.'],
} satisfies Record<string, [pt: string, en: string]>
export type ConceptId = keyof typeof concepts

/** Troca as marcas de citação pelas do relatório. */
export const cited = (text: string, inline: (key: RefKey, page?: string) => string, aside: (key: RefKey, page?: string) => string): string =>
  text.replace(/\[([a-z]+\d{4}[a-z]?)(?::([^\]]+))?\]/g, (_, k: RefKey, p?: string) => inline(k, p)).replace(/\{([a-z]+\d{4}[a-z]?)(?::([^}]+))?\}/g, (_, k: RefKey, p?: string) => aside(k, p))
