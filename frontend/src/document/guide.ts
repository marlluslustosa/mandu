import type { AnalysisId } from '../analyses/compute.ts'
import type { DataAnalysisId } from '../stats/compute.ts'

/** O que a análise responde e como se decide; e o que ela não permite afirmar. Cada par vem em português e inglês. */
export interface Guide { ask: [pt: string, en: string]; limit: [pt: string, en: string] }

/** Uma análise nova sem texto aqui não compila: nenhuma sai do relatório sem explicação. */
export const guide: Record<DataAnalysisId | AnalysisId, Guide> = {
  describe: {
    ask: ['As descritivas mostram como as respostas se distribuem antes de qualquer teste. A média e a mediana indicam o valor típico; o desvio-padrão, o quanto as respostas se afastam dele. Média e mediana distantes uma da outra sugerem uma distribuição puxada para um lado.', 'Descriptives show how the answers are distributed before any test. The mean and the median indicate the typical value; the standard deviation, how far the answers move away from it. A mean and a median far apart suggest a distribution pulled to one side.'],
    limit: ['Diferenças vistas aqui descrevem esta amostra. Para dizer que existem na população, é preciso um teste.', 'Differences seen here describe this sample. To claim that they exist in the population, a test is needed.'],
  },
  inspect: {
    ask: ['A inspeção procura o que pode distorcer as análises seguintes: respostas em branco, casos muito diferentes dos demais, respostas sempre iguais e distribuições extremas.', 'The inspection looks for what may distort the following analyses: blank answers, cases very different from the others, answers that are always the same and extreme distributions.'],
    limit: ['Um caso marcado não é um erro. A retirada só se justifica com um motivo ligado à coleta ou ao conceito, relatado no trabalho.', 'A flagged case is not an error. Removal is justified only for a reason linked to the collection or to the concept, reported in the paper.'],
  },
  reliability: {
    ask: ['A confiabilidade verifica se as perguntas variam juntas o bastante para formar uma só medida. Quanto mais perto de 1, menor a parte da pontuação que é erro.', 'Reliability checks whether the questions vary together enough to form a single measure. The closer to 1, the smaller the share of the score that is error.'],
    limit: ['Perguntas coerentes entre si não são prova de que medem o conceito pretendido, nem de que medem um conceito só.', 'Questions that are consistent with each other are not proof that they measure the intended concept, nor that they measure a single concept.'],
  },
  factor: {
    ask: ['A análise fatorial procura grupos de perguntas respondidas de forma parecida. A carga mostra o quanto cada pergunta se liga ao seu fator: cargas altas em um só fator indicam uma pergunta bem situada.', 'Factor analysis looks for groups of questions answered in a similar way. The loading shows how strongly each question is linked to its factor: high loadings on a single factor indicate a well-placed question.'],
    limit: ['Os números mostram quais perguntas andam juntas, mas não o que elas têm em comum. O nome de cada fator é uma interpretação, que a teoria precisa sustentar.', 'The numbers show which questions go together, but not what they have in common. The name of each factor is an interpretation, which theory must support.'],
  },
  items: {
    ask: ['A teoria de resposta ao item estima, para cada pergunta, o quanto ela separa pessoas com níveis diferentes do que se mede e em que ponto da escala isso acontece.', 'Item response theory estimates, for each question, how well it separates people with different levels of what is measured and at which point of the scale this happens.'],
    limit: ['A leitura supõe que as perguntas medem uma coisa só. Uma pergunta que separa pouco ainda pode ser necessária ao conteúdo.', 'The reading assumes that the questions measure a single thing. A question that separates little may still be necessary for the content.'],
  },
  dif: {
    ask: ['O teste compara pessoas de grupos diferentes com a mesma pontuação total. Se um grupo responde de outro modo a uma pergunta, ela não funciona igual para todos, e parte da diferença entre as médias pode vir da pergunta.', 'The test compares people from different groups with the same total score. If a group answers a question in another way, it does not work equally for everyone, and part of the difference between the means may come from the question.'],
    limit: ['O resultado aponta a pergunta, e não o motivo. A causa pode ser a redação, a tradução ou uma diferença real entre os grupos.', 'The result points to the question, not to the reason. The cause may be the wording, the translation or a real difference between the groups.'],
  },
  compare: {
    ask: ['A comparação de médias verifica se a diferença entre os grupos é maior do que se esperaria por acaso. O valor-p decide se há evidência de diferença; o tamanho do efeito diz se ela é grande o bastante para importar.', 'The comparison of means checks whether the difference between the groups is larger than would be expected by chance. The p-value decides whether there is evidence of a difference; the effect size tells whether it is large enough to matter.'],
    limit: ['Se os grupos não foram formados por sorteio, eles podem diferir também em outras características, e a diferença não pode ser atribuída só ao grupo. A falta de evidência não prova que as médias sejam iguais.', 'If the groups were not formed at random, they may also differ in other characteristics, and the difference cannot be attributed to the group alone. Lack of evidence does not prove that the means are equal.'],
  },
  crosstab: {
    ask: ['A tabela cruzada verifica se as respostas de uma variável mudam conforme a outra. Se não houvesse ligação, as porcentagens seriam parecidas em todas as linhas; o teste diz se a diferença observada passa do acaso.', 'The cross-tabulation checks whether the answers to one variable change according to the other. If there were no association, the percentages would be similar in all rows; the test tells whether the observed difference goes beyond chance.'],
    limit: ['A ligação entre duas categorias não diz qual influencia a outra, nem exclui uma terceira variável por trás das duas.', 'The association between two categories does not tell which influences the other, nor does it rule out a third variable behind both.'],
  },
  discriminant: {
    ask: ['A análise discriminante procura a combinação de variáveis que melhor separa os grupos. Ela só é útil se acertar o grupo mais vezes do que a aposta no maior deles.', 'Discriminant analysis looks for the combination of variables that best separates the groups. It is useful only if it gets the group right more often than betting on the largest one.'],
    limit: ['O acerto vale para casos parecidos com os desta amostra. Separar grupos também não explica por que eles diferem.', 'The accuracy holds for cases similar to those in this sample. Separating groups also does not explain why they differ.'],
  },
  types: {
    ask: ['A análise de perfis e classes latentes verifica se a amostra se divide em tipos de pessoas com modos próprios de responder. O número de tipos é o que melhor equilibra ajuste e simplicidade.', 'Latent profile and class analysis checks whether the sample divides into types of people with their own way of answering. The number of types is the one that best balances fit and simplicity.'],
    limit: ['Os tipos são um resumo dos dados, e não grupos que existem com fronteiras nítidas. O nome de cada um é uma interpretação, e a solução deve ser repetida em outra amostra.', 'The types are a summary of the data, not groups that exist with sharp borders. The name of each one is an interpretation, and the solution should be repeated in another sample.'],
  },
  causal: {
    ask: ['A análise compara casos parecidos nas características medidas, com e sem a condição estudada. Assim, a diferença que resta não vem dessas características.', 'The analysis compares cases that are similar in the measured characteristics, with and without the condition studied. The remaining difference therefore does not come from these characteristics.'],
    limit: ['O equilíbrio vale só para o que foi medido. Uma característica que ficou de fora ainda pode explicar parte da diferença, e apenas a teoria diz qual seria ela.', 'The balance holds only for what was measured. A characteristic left out may still explain part of the difference, and only theory can tell which one it would be.'],
  },
  multilevel: {
    ask: ['O modelo multinível considera que pessoas do mesmo grupo se parecem. Ele separa a variação entre grupos da variação entre pessoas e evita que os casos sejam contados como se fossem todos independentes.', 'The multilevel model considers that people in the same group are alike. It separates the variation between groups from the variation between people and avoids counting the cases as if they were all independent.'],
    limit: ['Um efeito entre grupos não vale automaticamente para cada pessoa, nem o contrário. Com poucos grupos, a variação entre eles é estimada com pouca precisão.', 'An effect between groups does not automatically apply to each person, nor the other way round. With few groups, the variation between them is estimated with little precision.'],
  },
  network: {
    ask: ['A rede mostra quais variáveis continuam ligadas depois de descontadas todas as outras. Uma ligação indica que as duas ainda andam juntas; a sua falta, que não se encontrou relação direta. A centralidade resume quão conectada cada uma está.', 'The network shows which variables remain linked after all the others are discounted. An edge indicates that the two still go together; its absence, that no direct relationship was found. Centrality summarizes how connected each one is.'],
    limit: ['As ligações não têm sentido de causa, e ser central não faz de uma variável o melhor alvo de intervenção. A falta de ligação não prova independência.', 'The edges have no causal direction, and being central does not make a variable the best target for intervention. The absence of an edge does not prove independence.'],
  },
  networks: {
    ask: ['O teste compara a rede de dois grupos. Os casos são redistribuídos ao acaso entre os grupos muitas vezes, e a diferença observada é comparada com as que surgem só pelo sorteio.', 'The test compares the network of two groups. The cases are randomly redistributed between the groups many times, and the observed difference is compared with those that arise from the draw alone.'],
    limit: ['Não encontrar diferença não prova que as redes sejam iguais, sobretudo com grupos pequenos.', 'Not finding a difference does not prove that the networks are equal, especially with small groups.'],
  },
  relate: {
    ask: ['A correlação mede se duas variáveis andam juntas. Vai de −1 a +1: positiva, quando os valores altos de uma acompanham os altos da outra; negativa, quando acompanham os baixos; perto de zero, quando não há relação desse tipo.', 'Correlation measures whether two variables go together. It ranges from −1 to +1: positive, when high values of one accompany high values of the other; negative, when they accompany low ones; close to zero, when there is no relationship of this kind.'],
    limit: ['Correlação não é causa. O sentido da influência, se houver, e o motivo de as variáveis andarem juntas precisam vir da teoria.', 'Correlation is not causation. The direction of the influence, if any, and the reason why the variables go together must come from theory.'],
  },
  regression: {
    ask: ['A regressão estima quanto o resultado muda, em média, com cada variável, mantidas iguais as demais. O valor-p diz se o efeito se distingue de zero; o intervalo de confiança, entre que valores ele pode estar.', 'Regression estimates how much the outcome changes, on average, with each variable, holding the others equal. The p-value tells whether the effect is distinguishable from zero; the confidence interval, between which values it may lie.'],
    limit: ['O efeito é descontado só do que entrou no modelo. A escolha das variáveis é uma decisão teórica, e a deixada de fora pode mudar os coeficientes.', 'The effect is net only of what entered the model. The choice of variables is a theoretical decision, and one left out may change the coefficients.'],
  },
  process: {
    ask: ['A análise verifica por que caminho ou em que condição uma variável se liga a outra. Na mediação, o efeito passa por uma variável intermediária; na moderação, a sua força depende de outra variável. O intervalo de confiança que não inclui o zero indica um efeito significativo.', 'The analysis checks through which route or under which condition one variable is linked to another. In mediation, the effect passes through an intermediate variable; in moderation, its strength depends on another variable. A confidence interval that does not include zero indicates a significant effect.'],
    limit: ['A ordem das variáveis é uma suposição. Com dados de um só momento, outra ordem pode se ajustar do mesmo modo, e só a teoria escolhe entre elas.', 'The order of the variables is an assumption. With data from a single moment, another order may fit equally well, and only theory chooses between them.'],
  },
  canonical: {
    ask: ['A correlação canônica verifica se dois conjuntos de variáveis se relacionam. Ela forma pares de combinações, uma de cada conjunto, com a maior correlação possível, e testa quantos pares passam do acaso.', 'Canonical correlation checks whether two sets of variables are related. It forms pairs of combinations, one from each set, with the highest possible correlation, and tests how many pairs go beyond chance.'],
    limit: ['A correlação entre as combinações pode ser alta mesmo quando um conjunto explica pouco do outro. Por isso, a variação explicada deve ser relatada junto.', 'The correlation between the combinations may be high even when one set explains little of the other. For this reason, the variation explained should be reported as well.'],
  },
  surface: {
    ask: ['A superfície de resposta verifica se o resultado depende de duas medidas combinarem, além do nível de cada uma. O efeito do acordo só existe se os termos curvos melhorarem o modelo.', 'The response surface checks whether the outcome depends on two measures matching, beyond the level of each one. The agreement effect exists only if the curved terms improve the model.'],
    limit: ['A leitura só vale se as duas medidas usam a mesma escala e tratam da mesma coisa, o que é uma decisão teórica.', 'The reading holds only if both measures use the same scale and concern the same thing, which is a theoretical decision.'],
  },
  dyads: {
    ask: ['A análise de duplas separa o efeito da característica da própria pessoa do efeito da característica da outra. Os dois são estimados juntos, porque pessoas de uma dupla se parecem.', 'The dyadic analysis separates the effect of the person’s own characteristic from the effect of the other’s. Both are estimated together, because people in a dyad are alike.'],
    limit: ['Com dados de um só momento, o efeito do parceiro é uma associação, e não prova de influência.', 'With data from a single moment, the partner effect is an association, not proof of influence.'],
  },
  repeated: {
    ask: ['A análise compara as mesmas pessoas em momentos ou condições diferentes. Cada uma serve de comparação para si mesma, o que retira da conta as diferenças estáveis entre pessoas.', 'The analysis compares the same people at different moments or conditions. Each one serves as their own comparison, which removes stable differences between people.'],
    limit: ['Sem um grupo de comparação, a mudança não pode ser atribuída a uma causa específica: o tempo ou a repetição da pergunta também mudam as respostas.', 'Without a comparison group, the change cannot be attributed to a specific cause: time or repeating the question also change the answers.'],
  },
  did: {
    ask: ['A análise compara a mudança de um grupo com a mudança do outro. O que os dois têm em comum, inclusive a passagem do tempo, é descontado.', 'The analysis compares the change of one group with the change of the other. What the two have in common, including the passage of time, is discounted.'],
    limit: ['A conclusão supõe que, sem a intervenção, os dois grupos teriam mudado do mesmo modo. Os dados não provam essa suposição, que precisa de justificativa.', 'The conclusion assumes that, without the intervention, both groups would have changed in the same way. The data do not prove this assumption, which needs justification.'],
  },
  growth: {
    ask: ['A curva de crescimento estima o ponto de partida e o ritmo de mudança de cada pessoa. Ela mostra a trajetória média e se as pessoas diferem entre si.', 'The growth curve estimates the starting point and the rate of change of each person. It shows the average trajectory and whether people differ from each other.'],
    limit: ['A trajetória vale para o período observado e não deve ser estendida além dele.', 'The trajectory holds for the period observed and should not be extended beyond it.'],
  },
  panel: {
    ask: ['O modelo verifica se uma variável, em um momento, prevê a outra no momento seguinte, descontado o que cada uma já era. O sentido inverso é testado ao mesmo tempo.', 'The model checks whether one variable, at one moment, predicts the other at the next, net of what each one already was. The reverse direction is tested at the same time.'],
    limit: ['Vir antes no tempo é condição para ser causa, mas não basta. Algo que mude junto com as duas ainda pode explicar o resultado.', 'Coming before in time is a condition for being a cause, but it is not enough. Something that changes along with both may still explain the result.'],
  },
  stability: {
    ask: ['A invariância no tempo verifica se as perguntas mantêm o mesmo sentido em todos os momentos. Cada etapa exige mais igualdade que a anterior, e só com ela faz sentido comparar as médias.', 'Invariance over time checks whether the questions keep the same meaning at all moments. Each step requires more equality than the previous one, and only then does it make sense to compare the means.'],
    limit: ['O teste aponta a pergunta que mudou, mas não explica a mudança.', 'The test points to the question that changed but does not explain the change.'],
  },
  series: {
    ask: ['A série temporal descreve a tendência ao longo do tempo e quanto o passado ajuda a prever o próximo valor.', 'The time series describes the trend over time and how much the past helps predict the next value.'],
    limit: ['A previsão supõe que o futuro seguirá o mesmo padrão. Quanto mais distante, mais larga a faixa e menor a segurança.', 'The forecast assumes that the future will follow the same pattern. The further ahead, the wider the band and the lower the certainty.'],
  },
  survival: {
    ask: ['A análise de sobrevivência estuda o tempo até um acontecimento e aproveita também os casos em que ele ainda não ocorreu. Razão de risco acima de 1 indica que o acontecimento tende a vir antes; abaixo de 1, depois.', 'Survival analysis studies the time until an event and also uses the cases in which it has not occurred yet. A hazard ratio above 1 indicates that the event tends to come sooner; below 1, later.'],
    limit: ['A leitura supõe que sair da observação não tem relação com o acontecimento e que a razão de risco é estável no tempo.', 'The reading assumes that leaving the observation is unrelated to the event and that the hazard ratio is stable over time.'],
  },
  agreement: {
    ask: ['A concordância verifica se avaliadores ou medidas dão o mesmo valor ao mesmo caso, já descontado o que coincidiria por acaso ou a variação entre os casos.', 'Agreement checks whether raters or measures give the same value to the same case, net of what would coincide by chance or of the variation between cases.'],
    limit: ['Concordar não é acertar: dois avaliadores podem coincidir no mesmo engano.', 'Agreeing is not being right: two raters may coincide in the same mistake.'],
  },
  roc: {
    ask: ['A curva ROC mede quanto uma pontuação separa quem tem a condição de quem não tem. A área de 0,50 equivale ao acaso, e a de 1, à separação perfeita.', 'The ROC curve measures how well a score separates those who have the condition from those who do not. An area of 0.50 amounts to chance, and one of 1 to perfect separation.'],
    limit: ['O corte sugerido foi escolhido nesta amostra e tende a acertar menos em outra. O peso de cada tipo de erro depende do uso que se fará dele.', 'The suggested cutoff was chosen in this sample and tends to be less accurate in another. The weight of each type of error depends on the use to be made of it.'],
  },
  meta: {
    ask: ['A meta-análise reúne os efeitos de vários estudos em um só, com mais peso para os mais precisos, e mede quanto eles diferem entre si.', 'The meta-analysis brings together the effects of several studies into one, with more weight for the more precise ones, and measures how much they differ from each other.'],
    limit: ['O resultado depende dos estudos encontrados. Se os que não acharam efeito ficaram sem publicação, o valor reunido é maior que o real.', 'The result depends on the studies found. If those that found no effect remained unpublished, the pooled value is larger than the real one.'],
  },
  // --------------------------------------------------------- análises do modelo
  exactFit: {
    ask: ['O teste de ajuste exato compara a diferença entre o modelo e os dados com a que surgiria por acaso se o modelo estivesse correto.', 'The exact fit test compares the difference between the model and the data with the one that would arise by chance if the model were correct.'],
    limit: ['Em amostras grandes, o teste reprova até desvios sem importância. Ajustar-se aos dados também não prova que o modelo seja o verdadeiro.', 'In large samples, the test rejects even unimportant deviations. Fitting the data also does not prove that the model is the true one.'],
  },
  redundancy: {
    ask: ['A análise de redundância verifica a validade convergente de um constructo formativo: os seus indicadores, juntos, devem se relacionar fortemente com uma pergunta geral sobre o mesmo conceito.', 'Redundancy analysis checks the convergent validity of a formative construct: its indicators, together, should relate strongly to an overall question on the same concept.'],
    limit: ['O resultado depende da qualidade da pergunta geral usada como referência.', 'The result depends on the quality of the overall question used as reference.'],
  },
  cta: {
    ask: ['A análise de tétrades verifica se a mensuração reflexiva é compatível com os dados, pelo padrão das covariâncias entre os indicadores.', 'Tetrad analysis checks whether reflective measurement is compatible with the data, by the pattern of covariances among the indicators.'],
    limit: ['A escolha entre reflexivo e formativo é antes de tudo conceitual. O teste pode questioná-la, mas não a substitui.', 'The choice between reflective and formative is first of all conceptual. The test may question it but does not replace it.'],
  },
  copula: {
    ask: ['A cópula gaussiana procura sinais de endogeneidade, isto é, de algo não medido que influencia ao mesmo tempo a origem e o destino de um caminho.', 'The Gaussian copula looks for signs of endogeneity, that is, of something unmeasured that influences both the source and the target of a path at the same time.'],
    limit: ['Não achar o sinal não garante a sua ausência. A teoria deve indicar que influências ficaram de fora.', 'Not finding the sign does not guarantee its absence. Theory must indicate which influences were left out.'],
  },
  pcm: {
    ask: ['A análise verifica se incluir o mediador melhora a previsão do resultado em casos que o modelo não viu.', 'The analysis checks whether including the mediator improves the prediction of the outcome for cases the model has not seen.'],
    limit: ['Um mediador pode ser real e, ainda assim, acrescentar pouco à previsão.', 'A mediator may be real and still add little to the prediction.'],
  },
  pos: {
    ask: ['A segmentação orientada à previsão procura grupos de casos em que o modelo explica mais do que na amostra inteira.', 'Prediction-oriented segmentation looks for groups of cases in which the model explains more than in the whole sample.'],
    limit: ['O método sempre encontra segmentos. Eles só têm valor se puderem ser descritos por características conhecidas e fizerem sentido na teoria.', 'The method always finds segments. They are valuable only if they can be described by known characteristics and make sense in theory.'],
  },
  tree: {
    ask: ['O PATHMOX testa quais características dos casos separam grupos com caminhos diferentes.', 'PATHMOX tests which characteristics of the cases separate groups with different paths.'],
    limit: ['A divisão foi descoberta nestes dados e deve ser confirmada em outra amostra.', 'The split was discovered in these data and should be confirmed in another sample.'],
  },
  fimix: {
    ask: ['O FIMIX verifica se há grupos escondidos na amostra, com relações diferentes entre os constructos. Se houver, os coeficientes da amostra inteira podem ser uma média que não descreve ninguém.', 'FIMIX checks whether there are hidden groups in the sample, with different relationships between the constructs. If there are, the coefficients of the whole sample may be an average that describes nobody.'],
    limit: ['O número de segmentos é escolhido por critérios que podem discordar. A decisão também depende do tamanho e do sentido de cada um.', 'The number of segments is chosen by criteria that may disagree. The decision also depends on the size and the meaning of each one.'],
  },
  curves: {
    ask: ['O teste verifica se algum caminho muda de força ao longo da escala. Um termo quadrático significativo indica uma curva, e não uma reta.', 'The test checks whether any path changes strength along the scale. A significant quadratic term indicates a curve, not a straight line.'],
    limit: ['A forma da curva vale dentro da faixa observada e precisa de uma explicação teórica.', 'The shape of the curve holds within the observed range and needs a theoretical explanation.'],
  },
  models: {
    ask: ['A comparação confronta modelos rivais para o mesmo resultado, pelo equilíbrio entre explicação e simplicidade e pela previsão em casos novos.', 'The comparison sets rival models for the same outcome against each other, by the balance between explanation and simplicity and by the prediction of new cases.'],
    limit: ['O melhor entre os modelos comparados pode ainda não ser bom. Uma seta sugerida pelos dados só deve entrar se a teoria a justificar.', 'The best among the models compared may still not be good. An arrow suggested by the data should be added only if theory justifies it.'],
  },
  nca: {
    ask: ['A análise de condições necessárias procura o que não pode faltar: o nível mínimo de cada constructo sem o qual o resultado alto não aparece.', 'Necessary condition analysis looks for what cannot be missing: the minimum level of each construct without which a high outcome does not appear.'],
    limit: ['Uma condição necessária não garante o resultado; apenas a sua falta o impede. Casos extremos pesam muito nessa análise.', 'A necessary condition does not guarantee the outcome; only its absence prevents it. Extreme cases weigh heavily in this analysis.'],
  },
  qca: {
    ask: ['A análise qualitativa comparativa procura combinações de condições que, juntas, bastam para o resultado. Mais de uma combinação pode levar ao mesmo ponto.', 'Qualitative comparative analysis looks for combinations of conditions that, together, are enough for the outcome. More than one combination may lead to the same point.'],
    limit: ['As combinações dependem de como cada variável foi dividida entre alto e baixo, uma escolha que precisa de justificativa.', 'The combinations depend on how each variable was divided into high and low, a choice that needs justification.'],
  },
  cbsem: {
    ask: ['O mesmo desenho foi estimado pelo método baseado em covariância, que verifica se o modelo reproduz os dados e trata cada constructo como um fator comum.', 'The same drawing was estimated by the covariance-based method, which checks whether the model reproduces the data and treats each construct as a common factor.'],
    limit: ['Os dois métodos partem de ideias diferentes sobre o que é um constructo. Resultados parecidos dão mais segurança; resultados distintos pedem explicação.', 'The two methods start from different ideas of what a construct is. Similar results give more confidence; different ones call for an explanation.'],
  },
  invariance: {
    ask: ['A invariância verifica se as perguntas têm o mesmo sentido nos grupos. Sem ela, uma diferença entre os grupos pode ser só uma diferença no modo de entender as perguntas.', 'Invariance checks whether the questions have the same meaning in the groups. Without it, a difference between the groups may be just a difference in how the questions are understood.'],
    limit: ['O teste não explica por que uma pergunta muda de sentido entre os grupos.', 'The test does not explain why a question changes meaning between the groups.'],
  },
  groups: {
    ask: ['A análise multigrupo verifica se os caminhos mudam de um grupo para outro. Antes, é preciso que a mensuração seja comparável entre eles.', 'Multigroup analysis checks whether the paths change from one group to another. First, the measurement must be comparable between them.'],
    limit: ['Um caminho significativo em um grupo e não em outro não basta para dizer que são diferentes: a diferença precisa ser testada diretamente.', 'A path that is significant in one group and not in another is not enough to say that they differ: the difference must be tested directly.'],
  },
  nested: {
    ask: ['Os caminhos foram refeitos levando em conta que pessoas do mesmo grupo se parecem, o que costuma alargar os intervalos de confiança.', 'The paths were redone taking into account that people in the same group are alike, which usually widens the confidence intervals.'],
    limit: ['A correção melhora a significância, mas não separa o efeito do grupo do efeito da pessoa.', 'The correction improves the significance but does not separate the effect of the group from the effect of the person.'],
  },
  simulation: {
    ask: ['A simulação repete a pesquisa muitas vezes, com amostras de vários tamanhos, e conta em quantas cada caminho sai significativo. A partir de 80%, o poder é considerado suficiente.', 'The simulation repeats the study many times, with samples of several sizes, and counts in how many each path comes out significant. From 80% up, power is considered sufficient.'],
    limit: ['O cálculo supõe que os efeitos reais são do tamanho dos encontrados aqui. Se forem menores, será preciso uma amostra maior.', 'The calculation assumes that the real effects are the size of those found here. If they are smaller, a larger sample will be needed.'],
  },
}
