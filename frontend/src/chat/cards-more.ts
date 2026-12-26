import type { Card, Intent } from './types.ts'

/** Respostas que completam as fichas: o que fazer, como escrever e quando usar. */
export const more: Record<string, Partial<Pick<Card, Exclude<Intent, 'meu' | 'fonte'> | 'bands'>>> = {
  convergente: {
    ler: ['Passou se as cargas ficam em 0,708 ou mais e a AVE em 0,50 ou mais: as perguntas de cada constructo medem mesmo a mesma coisa.', 'It passed if loadings are 0.708 or more and AVE is 0.50 or more: the questions of each construct do measure the same thing.'],
    quando: ['Vale para constructos reflexivos com duas ou mais perguntas. Em formativos, use a análise de redundância.', 'It holds for reflective constructs with two or more questions. For formative ones, use redundancy analysis.'],
  },
  rhoa: {
    melhorar: ['Faça o mesmo que com o alfa: abaixo de 0,70, veja a pergunta de carga mais baixa e confira se alguma precisava ser invertida; acima de 0,95, tire perguntas quase repetidas. Valor acima de 1 é sinal de problema no constructo: reveja as perguntas.', 'Do the same as with alpha: below 0.70, look at the question with the lowest loading and check whether any needed reversing; above 0.95, remove nearly repeated questions. A value above 1 is a sign of trouble in the construct: review the questions.'],
    relatar: ['Ponha-a na mesma tabela do alfa e da rho_C: “A confiabilidade foi adequada (rho_A entre 0,74 e 0,88).”', 'Put it in the same table as alpha and rho_C: “Reliability was adequate (rho_A between 0.74 and 0.88).”'],
    quando: ['Use em constructos reflexivos com duas ou mais perguntas. É boa escolha quando o alfa parece baixo demais, e a rho_C, alta demais.', 'Use it for reflective constructs with two or more questions. It is a good choice when alpha looks too low and rho_C too high.'],
  },
  discriminante: {
    ler: ['Passou se todos os pares de constructos têm HTMT abaixo do limite. Um par acima quer dizer que os dois medem quase a mesma coisa.', 'It passed if every pair of constructs has HTMT below the limit. A pair above it means that both measure almost the same thing.'],
    quando: ['Confira sempre que houver dois ou mais constructos reflexivos. Não se aplica entre indicadores formativos.', 'Check it whenever there are two or more reflective constructs. It does not apply among formative indicators.'],
  },
  fornell: { relatar: ['Mostre a matriz com a raiz da AVE na diagonal e as correlações abaixo: “A raiz da AVE de cada constructo superou suas correlações com os demais.” Relate também o HTMT, que percebe melhor o problema.', 'Show the matrix with the square root of AVE on the diagonal and the correlations below: “The square root of the AVE of each construct exceeded its correlations with the others.” Also report HTMT, which detects the problem better.'] },
  cruzada: {
    relatar: ['Mostre a tabela das cargas cruzadas, com a do próprio constructo em negrito: “Todos os indicadores carregaram mais no próprio constructo.” Relate também o HTMT.', 'Show the table of cross-loadings, with the own construct in bold: “All indicators loaded highest on their own construct.” Also report HTMT.'],
    quando: ['Use como exame de cada pergunta, em constructos reflexivos. Para decidir se dois constructos são diferentes, confie no HTMT.', 'Use it to examine each question, in reflective constructs. To decide whether two constructs are different, trust HTMT.'],
  },
  caminho: { quando: ['Leia os caminhos só depois de a mensuração passar (cargas, confiabilidade, AVE e HTMT) e de o VIF estar baixo.', 'Read the paths only after the measurement has passed (loadings, reliability, AVE and HTMT) and VIF is low.'] },
  hipotese: { quando: ['Escreva as hipóteses antes de ver os resultados, com base na teoria. No desenho, cada seta é uma hipótese; a aba Hipóteses mostra a lista.', 'Write the hypotheses before seeing the results, based on theory. On the drawing, each arrow is a hypothesis; the Hypotheses tab shows the list.'] },
  valorp: { quando: ['Use para saber se um efeito vai além do acaso. Leia sempre com o tamanho do efeito e o intervalo: o valor-p sozinho não diz se o efeito importa.', 'Use it to know whether an effect goes beyond chance. Always read it with the effect size and the interval: the p value alone does not tell whether the effect matters.'] },
  valort: {
    melhorar: ['Valor t baixo: o efeito é pequeno ou incerto. Mais respondentes diminuem a incerteza. Não troque os dados nem o teste até “dar”.', 'Low t value: the effect is small or uncertain. More respondents reduce uncertainty. Do not change the data or the test until it “works”.'],
    relatar: ['Relate junto do coeficiente: “β = 0,34; t = 5,21; p < 0,001”.', 'Report it with the coefficient: “β = 0.34, t = 5.21, p < .001”.'],
    quando: ['Aparece depois do bootstrapping, em cada caminho, peso e carga. Se você já relata o valor-p e o intervalo, ele é um complemento.', 'It appears after bootstrapping, for each path, weight and loading. If you already report the p value and the interval, it is a complement.'],
  },
  ic: {
    melhorar: ['Intervalo muito largo: a estimativa é incerta. O remédio é ter mais respondentes ou medir melhor. Se ele contém o zero, não há evidência do efeito, e a hipótese não se sustenta com estes dados.', 'A very wide interval: the estimate is uncertain. The remedy is more respondents or better measurement. If it contains zero, there is no evidence of the effect, and the hypothesis is not supported with these data.'],
    quando: ['Relate sempre, em todo efeito importante. Vale mais que o valor-p sozinho, porque mostra também o tamanho provável.', 'Always report it, for every important effect. It is worth more than the p value alone, because it also shows the likely size.'],
  },
  r2aj: {
    melhorar: ['Se ele cai muito em relação ao R², há variáveis que não ajudam. Reveja as setas sem apoio na teoria.', 'If it drops a lot compared with R², some variables do not help. Review arrows without theoretical support.'],
    relatar: ['Ponha ao lado do R², na mesma tabela: “R² = 0,56; R² ajustado = 0,55”.', 'Put it next to R², in the same table: “R² = .56, adjusted R² = .55”.'],
  },
  f2: { quando: ['Use para comparar o peso de cada seta que chega ao mesmo constructo. Na moderação, os limites são menores.', 'Use it to compare the weight of each arrow that reaches the same construct. In moderation, the limits are smaller.'] },
  q2: {
    melhorar: ['Zero ou negativo: o modelo não ajuda a prever aquele constructo. Reveja quem o explica. Prefira o PLSpredict, que mede a predição em casos que o modelo não viu.', 'Zero or negative: the model does not help predict that construct. Review what explains it. Prefer PLSpredict, which measures prediction on cases the model has not seen.'],
    relatar: ['Hoje se relata o Q²predict, do PLSpredict, no lugar do Q² do blindfolding.', 'Today Q²predict, from PLSpredict, is reported instead of the blindfolding Q².'],
    quando: ['O Q² do blindfolding caiu em desuso, porque mistura explicação e predição. Use o PLSpredict.', 'The blindfolding Q² has fallen out of use, because it mixes explanation and prediction. Use PLSpredict.'],
  },
  q2predict: { quando: ['Use sempre que o trabalho falar em prever. Olhe os indicadores do constructo final do modelo.', 'Use it whenever the work talks about predicting. Look at the indicators of the final construct of the model.'] },
  cvpat: {
    melhorar: ['Se o modelo não vence as alternativas simples, ele pode explicar sem prever bem. Reveja indicadores fracos e setas sem efeito, e diga isso no texto.', 'If the model does not beat the simple alternatives, it may explain without predicting well. Review weak indicators and arrows without effect, and say so in the text.'],
    relatar: ['Informe a diferença de perda e o valor-p contra a média e contra o modelo linear: “O modelo previu melhor que a média dos indicadores (p < 0,001).”', 'Give the loss difference and the p value against the mean and against the linear model: “The model predicted better than the indicator mean (p < .001).”'],
    quando: ['Use quando quer um teste, com valor-p, de que o modelo prevê bem, ou para comparar dois modelos.', 'Use it when you want a test, with a p value, that the model predicts well, or to compare two models.'],
  },
  nfi: {
    ler: ['Vai de 0 a 1; quanto mais perto de 1, melhor o ajuste. Ele sobe quando se põem mais setas, então não sirva dele para comparar modelos.', 'It goes from 0 to 1; the closer to 1, the better the fit. It rises when arrows are added, so do not use it to compare models.'],
    melhorar: ['Não mude o modelo só para subir o NFI. No PLS-SEM, ele tem pouca importância: olhe mensuração, R² e predição.', 'Do not change the model just to raise NFI. In PLS-SEM it matters little: look at measurement, R² and prediction.'],
    relatar: ['Se o avaliador pedir, informe o valor ao lado do SRMR, dizendo que os índices de ajuste são secundários no PLS-SEM.', 'If the reviewer asks, give the value next to SRMR, saying that fit indices are secondary in PLS-SEM.'],
    quando: ['Só quando alguém pedir. Se o ajuste é o foco do trabalho, o CB-SEM é mais indicado.', 'Only when someone asks. If fit is the focus of the work, CB-SEM is more suitable.'],
  },
  ajusteexato: {
    melhorar: ['Se o modelo é rejeitado, há relações nos dados que ele não mostra. Veja se falta uma seta com apoio na teoria. Em amostras grandes, até diferenças pequenas o rejeitam.', 'If the model is rejected, there are relationships in the data that it does not show. See whether an arrow with theoretical support is missing. In large samples, even small differences reject it.'],
    relatar: ['Informe o valor, o limite de 95% do bootstrapping e a conclusão.', 'Give the value, the 95% limit from bootstrapping and the conclusion.'],
    quando: ['Use quando o objetivo é confirmar uma teoria. Para prever, ele pouco importa.', 'Use it when the goal is to confirm a theory. For predicting, it matters little.'],
  },
  indireto: {
    melhorar: ['Sem significância, não há evidência de mediação. Veja qual das duas setas é fraca: a que chega ao mediador ou a que sai dele.', 'Without significance, there is no evidence of mediation. See which of the two arrows is weak: the one reaching the mediator or the one leaving it.'],
    relatar: ['Exemplo: “O efeito indireto de X em Y, por M, foi significativo (β = 0,18; IC 95% [0,09; 0,28]).”', 'Example: “The indirect effect of X on Y through M was significant (β = 0.18, 95% CI [0.09, 0.28]).”'],
    quando: ['Existe quando há um caminho que passa por outro constructo: X, M e Y. É o que se testa na mediação.', 'It exists when there is a path passing through another construct: X, M and Y. It is what mediation tests.'],
  },
  total: {
    corte: ['Não há mínimo. Compare os efeitos entre si e veja a significância no bootstrapping.', 'There is no minimum. Compare the effects with each other and see their significance in bootstrapping.'],
    melhorar: ['Total não significativo com indireto significativo é possível: o direto e o indireto podem ter sinais contrários e se anular. Leia os dois separados.', 'A non-significant total with a significant indirect effect is possible: direct and indirect may have opposite signs and cancel out. Read both separately.'],
    relatar: ['Mostre em uma tabela o efeito direto, o indireto e o total de cada relação, com valor-p e intervalo.', 'Show in a table the direct, indirect and total effect of each relationship, with p value and interval.'],
    quando: ['Use quando a pergunta é quanto X pesa em Y ao todo, por todos os caminhos, como na hora de priorizar ações.', 'Use it when the question is how much X weighs on Y overall, through all paths, such as when prioritizing actions.'],
  },
  reflexivo: {
    ler: ['As setas saem da elipse para as perguntas. Avalie cargas, confiabilidade, AVE e HTMT.', 'The arrows go from the ellipse to the questions. Assess loadings, reliability, AVE and HTMT.'],
    melhorar: ['Se as perguntas não andam juntas, talvez o constructo seja formativo, ou haja dois conceitos nele. Volte ao texto das perguntas.', 'If the questions do not go together, the construct may be formative, or there may be two concepts in it. Go back to the wording of the questions.'],
    relatar: ['Diga que o constructo é reflexivo e por quê: “As perguntas são manifestações do conceito e podem ser trocadas entre si.” Depois, cargas, confiabilidade e AVE.', 'Say that the construct is reflective and why: “The questions are manifestations of the concept and are interchangeable.” Then loadings, reliability and AVE.'],
  },
  formativo: { melhorar: ['VIF alto entre os indicadores: junte ou tire os repetidos. Peso não significativo: veja a carga; se ela é 0,50 ou mais, mantenha. Pense no sentido antes de tirar, porque cada um é uma parte do conceito.', 'High VIF among the indicators: merge or remove repeated ones. Non-significant weight: look at the loading; if it is 0.50 or more, keep it. Think of the meaning before removing, because each one is a part of the concept.'] },
  ordem: {
    ler: ['Leia primeiro as dimensões, como constructos comuns. Depois, a ligação de cada uma com o constructo maior: cargas, se ele é reflexivo; pesos, se é formativo.', 'First read the dimensions, as ordinary constructs. Then the link of each with the larger construct: loadings, if it is reflective; weights, if formative.'],
    melhorar: ['Dimensão com carga baixa ou peso não significativo talvez não faça parte do conceito maior. Teste também o modelo com as dimensões ligadas direto.', 'A dimension with a low loading or a non-significant weight may not belong to the larger concept. Also test the model with the dimensions linked directly.'],
  },
  itemunico: {
    corte: ['Não há o que medir: com uma pergunta só, carga, alfa e AVE dão sempre 1.', 'There is nothing to measure: with a single question, loading, alpha and AVE are always 1.'],
    ler: ['Carga, confiabilidade e AVE iguais a 1 não são qualidade: é só porque há uma pergunta. Ignore-as nesse constructo.', 'Loading, reliability and AVE equal to 1 are not quality: it is only because there is one question. Ignore them for that construct.'],
    melhorar: ['Se o conceito é amplo, colete mais perguntas. Se só há uma, justifique e reconheça como limitação.', 'If the concept is broad, collect more questions. If there is only one, justify it and acknowledge it as a limitation.'],
    fazer: ['Arraste a única coluna para a tela: ela vira um constructo como os outros.', 'Drag the single column to the canvas: it becomes a construct like the others.'],
    relatar: ['Exemplo: “A idade foi medida por um único indicador; por isso, confiabilidade e AVE não se aplicam.”', 'Example: “Age was measured by a single indicator; therefore, reliability and AVE do not apply.”'],
  },
  constructo: {
    corte: ['No reflexivo, cargas de 0,708, confiabilidade de 0,70 a 0,95 e AVE de 0,50. No formativo, VIF baixo e pesos significativos.', 'For a reflective one, loadings of 0.708, reliability of 0.70 to 0.95 and AVE of 0.50. For a formative one, low VIF and significant weights.'],
    ler: ['No desenho, a elipse é o constructo. O número dentro dela é o R²: quanto as setas que chegam explicam dele.', 'On the drawing, the ellipse is the construct. The number inside it is R²: how much the incoming arrows explain of it.'],
    melhorar: ['Constructo com problema: veja a pergunta de carga mais baixa, a que pode estar invertida e se há dois conceitos misturados.', 'A construct with trouble: look at the question with the lowest loading, one that may be reversed, and whether two concepts are mixed.'],
    relatar: ['Diga o que ele significa, de que autor vem a escala, quantas perguntas tem e se é reflexivo ou formativo.', 'Say what it means, from which author the scale comes, how many questions it has and whether it is reflective or formative.'],
    quando: ['Use quando o que interessa não se mede com uma pergunta direta, como satisfação ou confiança.', 'Use it when what matters cannot be measured with a direct question, such as satisfaction or trust.'],
  },
  indicador: {
    corte: ['No constructo reflexivo, carga de 0,708 ou mais. No formativo, peso significativo e VIF baixo.', 'In a reflective construct, a loading of 0.708 or more. In a formative one, a significant weight and low VIF.'],
    ler: ['O número ao lado do indicador é a carga, no reflexivo, ou o peso, no formativo.', 'The number next to the indicator is the loading, if reflective, or the weight, if formative.'],
    melhorar: ['Indicador fraco: confira o texto, a escala e se ele precisava ser invertido. Só tire se a confiabilidade ou a AVE melhorarem e o conceito continuar inteiro.', 'Weak indicator: check its wording, its scale and whether it needed reversing. Remove it only if reliability or AVE improve and the concept stays whole.'],
    relatar: ['Mostre uma tabela com o texto de cada pergunta, a carga ou o peso e a fonte da escala.', 'Show a table with the wording of each question, its loading or weight and the source of the scale.'],
    quando: ['Toda pergunta numérica do questionário pode ser indicador. Escolha as que a teoria liga ao conceito.', 'Every numeric question of the questionnaire can be an indicator. Choose those that theory links to the concept.'],
  },
  sem: {
    corte: ['Depende do método. No PLS-SEM: cargas, confiabilidade, AVE, HTMT e R². No CB-SEM: CFI de 0,95 e RMSEA de 0,06, aproximadamente.', 'It depends on the method. In PLS-SEM: loadings, reliability, AVE, HTMT and R². In CB-SEM: CFI of about 0.95 and RMSEA of about 0.06.'],
    ler: ['Sempre em duas partes: primeiro se as perguntas medem bem os conceitos; depois o que cada conceito explica.', 'Always in two parts: first whether the questions measure the concepts well; then what each concept explains.'],
    melhorar: ['Se a mensuração não passa, conserte-a antes de olhar as setas. Mude o modelo só com apoio na teoria.', 'If the measurement does not pass, fix it before looking at the arrows. Change the model only with theoretical support.'],
    relatar: ['Diga o método (PLS-SEM ou CB-SEM) e o motivo, a amostra, a avaliação da mensuração e, por fim, os caminhos com valor-p e intervalo.', 'State the method (PLS-SEM or CB-SEM) and the reason, the sample, the measurement assessment and, finally, the paths with p value and interval.'],
  },
  pls: {
    ler: ['Leia em ordem: mensuração (cargas, confiabilidade, AVE, HTMT); depois as setas (VIF, coeficiente, valor-p); depois R², f² e predição.', 'Read in order: measurement (loadings, reliability, AVE, HTMT); then the arrows (VIF, coefficient, p value); then R², f² and prediction.'],
    melhorar: ['Comece pela mensuração: uma pergunta ruim estraga tudo o que vem depois. O Resumo do relatório lista o que não passou e o que fazer.', 'Start with the measurement: one bad question spoils everything after it. The report Summary lists what did not pass and what to do.'],
  },
  cbsem: { relatar: ['Informe o estimador, o qui-quadrado com graus de liberdade, CFI, TLI, RMSEA com intervalo e SRMR, e depois as cargas e os caminhos padronizados.', 'Give the estimator, chi-square with degrees of freedom, CFI, TLI, RMSEA with interval and SRMR, and then the standardized loadings and paths.'] },
  plsc: {
    corte: ['Os mesmos limites do PLS-SEM reflexivo: cargas de 0,708, confiabilidade de 0,70 e AVE de 0,50.', 'The same limits as reflective PLS-SEM: loadings of 0.708, reliability of 0.70 and AVE of 0.50.'],
    ler: ['Leia como o PLS comum. Em geral, os caminhos sobem um pouco e as cargas descem.', 'Read it like common PLS. Usually paths rise a little and loadings drop.'],
    melhorar: ['Carga ou correlação acima de 1 indica que a correção não serve para estes dados: volte ao PLS comum ou use o CB-SEM.', 'A loading or correlation above 1 means the correction does not fit these data: go back to common PLS or use CB-SEM.'],
    relatar: ['Diga que usou o PLS consistente (PLSc) e por quê: os constructos são tratados como fatores comuns.', 'Say you used consistent PLS (PLSc) and why: the constructs are treated as common factors.'],
  },
  amostra: { ler: ['Compare o número de respondentes com o mínimo calculado para o menor efeito que importa. Acima dele, a amostra basta para o modelo; abaixo, efeitos pequenos podem passar sem ser vistos. Ter muitos casos não torna a amostra representativa.', 'Compare the number of respondents with the minimum calculated for the smallest effect that matters. Above it, the sample is enough for the model; below, small effects may go unnoticed. Having many cases does not make the sample representative.'] },
  poder: {
    relatar: ['Exemplo: “Para perceber um caminho de 0,20, com 80% de poder e 5% de significância, são precisos 155 respondentes.”', 'Example: “To detect a path of 0.20, with 80% power and 5% significance, 155 respondents are needed.”'],
    quando: ['Calcule antes de coletar os dados. Calcular depois, com o efeito encontrado, não acrescenta nada ao valor-p.', 'Calculate it before collecting the data. Calculating afterwards, with the effect found, adds nothing to the p value.'],
  },
  vies: { ler: ['VIF de colinearidade total abaixo de 3,3 em todos: sem sinal forte de viés. Acima, desconfie. Nenhum teste prova que o viés não existe.', 'Full collinearity VIF below 3.3 for all: no strong sign of bias. Above it, be wary. No test proves that bias does not exist.'] },
  ipma: {
    corte: ['Não há mínimo. As linhas do mapa são a média da importância e a do desempenho.', 'There is no minimum. The lines of the map are the averages of importance and of performance.'],
    melhorar: ['Priorize o que está embaixo, à direita: pesa muito e vai mal.', 'Prioritize what is at the bottom right: it weighs a lot and performs badly.'],
    relatar: ['Mostre o mapa e diga: “A qualidade tem a maior importância (0,42) e desempenho de só 55 em 100; por isso é a prioridade.”', 'Show the map and say: “Quality has the highest importance (0.42) and a performance of only 55 out of 100; so it is the priority.”'],
  },
  controle: {
    corte: ['Não há mínimo. Uma variável de controle pode ser não significativa e ainda assim ficar.', 'There is no minimum. A control variable may be non-significant and still stay.'],
    melhorar: ['Se o efeito principal some com o controle, parte dele vinha da outra variável. Relate os dois modelos.', 'If the main effect vanishes with the control, part of it came from the other variable. Report both models.'],
    relatar: ['Exemplo: “O efeito se manteve depois de controlar idade e renda (β = 0,31; p < 0,001).” Mostre também os caminhos dos controles.', 'Example: “The effect held after controlling for age and income (β = 0.31, p < .001).” Also show the paths of the controls.'],
    quando: ['Use quando outra variável, como idade ou renda, pode influenciar a causa e o resultado. Escolha poucas, com motivo na teoria. Não controle algo que é consequência da causa.', 'Use it when another variable, such as age or income, may influence the cause and the outcome. Choose a few, with theoretical reasons. Do not control something that is a consequence of the cause.'],
  },
  grupos: {
    melhorar: ['Sem diferença significativa: pode ser igual mesmo, ou os grupos são pequenos. Confira antes se a medida é a mesma nos dois (MICOM); sem isso, a comparação não vale.', 'No significant difference: they may really be alike, or the groups are small. First check whether the measure is the same in both (MICOM); without that, the comparison is not valid.'],
    relatar: ['Diga o tamanho de cada grupo, o resultado do MICOM e, para cada caminho, o coeficiente nos dois, a diferença e o valor-p.', 'Give the size of each group, the MICOM result and, for each path, the coefficient in both, the difference and the p value.'],
  },
  micom: {
    melhorar: ['Se a composição não é a mesma, não compare os caminhos: analise cada grupo sozinho, ou tire a pergunta que muda de sentido entre eles e rode de novo. Se só as médias ou as variâncias diferem, a comparação dos caminhos vale; o que não vale é juntar os grupos em um só.', 'If the composition is not the same, do not compare the paths: analyze each group alone, or remove the question whose meaning changes between them and run again. If only means or variances differ, comparing paths is valid; what is not valid is pooling the groups into one.'],
    relatar: ['Conte os três passos: mesma configuração, mesma composição (correlação c e valor-p) e igualdade de médias e variâncias. Conclua se a invariância é total ou parcial.', 'Tell the three steps: same configuration, same composition (correlation c and p value) and equality of means and variances. Conclude whether invariance is full or partial.'],
  },
  invariancia: { relatar: ['Mostre uma linha por passo (configural, métrica, escalar) com CFI, RMSEA e a mudança entre eles, e diga até onde a invariância se sustentou.', 'Show one row per step (configural, metric, scalar) with CFI, RMSEA and the change between them, and say how far invariance held.'] },
  fimix: {
    melhorar: ['Se um segmento é pequeno demais, fique com menos segmentos. Se nenhum número faz sentido, trate a amostra como uma só.', 'If a segment is too small, keep fewer segments. If no number makes sense, treat the sample as a single one.'],
    relatar: ['Informe os critérios de cada número de segmentos, o escolhido, o tamanho de cada um e como os caminhos mudam entre eles.', 'Give the criteria for each number of segments, the one chosen, the size of each and how paths change between them.'],
    quando: ['Use quando suspeita que há grupos diferentes na amostra e nenhuma pergunta diz quais são. Também serve para mostrar que a amostra é uma só.', 'Use it when you suspect different groups in the sample and no question tells which. It also serves to show that the sample is a single one.'],
  },
  pos: {
    corte: ['Não há limite fixo. O R² médio dos segmentos precisa subir de forma clara em relação ao da amostra inteira.', 'There is no fixed limit. The average R² of the segments must rise clearly compared with the whole sample.'],
    melhorar: ['Se um grupo fica muito pequeno, use menos segmentos. Rode mais de uma vez, para ver se os grupos se repetem.', 'If a group becomes too small, use fewer segments. Run more than once, to see whether the groups repeat.'],
    relatar: ['Informe o número de segmentos, o tamanho, o R² de cada um e o que descreve as pessoas de cada grupo.', 'Give the number of segments, their size, the R² of each and what describes the people in each group.'],
    quando: ['Use depois do FIMIX, para formar os grupos que mais explicam o resultado.', 'Use it after FIMIX, to form the groups that explain the outcome most.'],
  },
  arvore: {
    corte: ['Só há divisão quando o valor-p fica abaixo de 0,05 e os dois lados têm casos suficientes.', 'A split happens only when the p value is below 0.05 and both sides have enough cases.'],
    melhorar: ['Sem divisões: nenhuma característica muda o modelo de forma clara. É um resultado, não um erro.', 'No splits: no characteristic clearly changes the model. That is a result, not an error.'],
    relatar: ['Mostre a árvore e, para cada grupo final, o tamanho e os caminhos.', 'Show the tree and, for each final group, its size and paths.'],
    quando: ['Use quando há várias características, como sexo, idade e renda, e você quer saber qual muda o modelo.', 'Use it when there are several characteristics, such as sex, age and income, and you want to know which changes the model.'],
  },
  nca: {
    bands: [[0.1, ['é um efeito pequeno, abaixo de 0,10', 'is a small effect, below 0.10']], [0.3, ['é um efeito médio, entre 0,10 e 0,30', 'is a medium effect, between 0.10 and 0.30']], [0.5, ['é um efeito grande, entre 0,30 e 0,50', 'is a large effect, between 0.30 and 0.50']], [1.001, ['é um efeito muito grande, de 0,50 para cima', 'is a very large effect, 0.50 or more']]],
    melhorar: ['Efeito pequeno ou não significativo: a condição ajuda, mas não é necessária. É um resultado válido. Confira casos no canto de cima, à esquerda, que decidem a linha.', 'Small or non-significant effect: the condition helps but is not necessary. It is a valid result. Check cases in the upper left corner, which decide the line.'],
    relatar: ['Informe o tamanho do efeito (d), o valor-p, a linha usada e a tabela de gargalo: “Para chegar a 80% de lealdade, é preciso ao menos 40% de satisfação.”', 'Give the effect size (d), the p value, the line used and the bottleneck table: “To reach 80% loyalty, at least 40% satisfaction is needed.”'],
  },
  qca: {
    melhorar: ['Consistência baixa: reveja como as respostas viraram 0 a 1 (calibração) ou use menos condições. Cobertura baixa: as receitas explicam poucos casos.', 'Low consistency: review how the answers became 0 to 1 (calibration) or use fewer conditions. Low coverage: the recipes explain few cases.'],
    relatar: ['Informe a calibração, os cortes, as condições necessárias e, para cada receita, consistência e cobertura.', 'Give the calibration, the cutoffs, the necessary conditions and, for each recipe, consistency and coverage.'],
    quando: ['Use quando acredita que há mais de um caminho para o mesmo resultado e que o que conta é a combinação de condições.', 'Use it when you believe there is more than one way to the same outcome and what counts is the combination of conditions.'],
  },
  curvas: {
    melhorar: ['Termo ao quadrado significativo: mantenha a curva no modelo e mostre o gráfico. Não significativo: a linha reta basta.', 'Significant squared term: keep the curve in the model and show the plot. Not significant: the straight line is enough.'],
    relatar: ['Exemplo: “O efeito quadrático não foi significativo (β = 0,03; p = 0,41); a relação pode ser tratada como linear.”', 'Example: “The quadratic effect was not significant (β = 0.03, p = .41); the relationship can be treated as linear.”'],
    quando: ['Use para conferir se uma seta é mesmo reta, ou quando a teoria prevê um ponto ideal, a partir do qual mais não ajuda.', 'Use it to check whether an arrow is really straight, or when theory expects an ideal point, beyond which more does not help.'],
  },
  copula: { relatar: ['Informe quais constructos foram testados, que os escores não são normais, o coeficiente de cada cópula e o valor-p. Sem cópula significativa: “Não houve sinal de endogeneidade.”', 'Say which constructs were tested, that scores are not normal, the coefficient of each copula and the p value. Without a significant copula: “There was no sign of endogeneity.”'] },
  cta: {
    melhorar: ['Alguma tétrade diferente de zero: os dados não combinam com o reflexivo. Só mude para formativo se o sentido das perguntas também pedir.', 'Some tetrad different from zero: the data do not fit a reflective construct. Change to formative only if the meaning of the questions also asks for it.'],
    relatar: ['Diga quantas tétrades foram testadas, se algum intervalo ficou fora do zero e o que você concluiu.', 'Say how many tetrads were tested, whether any interval left out zero and what you concluded.'],
    quando: ['Use quando há dúvida se o constructo é reflexivo ou formativo e ele tem quatro ou mais perguntas.', 'Use it when in doubt whether the construct is reflective or formative and it has four or more questions.'],
  },
  redundancia: {
    ler: ['O caminho mostra a ligação entre o constructo formativo e uma pergunta geral sobre o mesmo conceito. De 0,708 para cima, as partes escolhidas cobrem bem o conceito.', 'The path shows the link between the formative construct and a general question about the same concept. From 0.708 up, the chosen parts cover the concept well.'],
    melhorar: ['Abaixo do limite, falta alguma parte do conceito entre os indicadores, ou a pergunta geral não mede o mesmo.', 'Below the limit, some part of the concept is missing among the indicators, or the general question does not measure the same thing.'],
    relatar: ['Exemplo: “Na análise de redundância, o caminho foi de 0,78, o que apoia a validade convergente do constructo formativo.”', 'Example: “In the redundancy analysis, the path was 0.78, which supports the convergent validity of the formative construct.”'],
  },
  pcm: {
    corte: ['Não há limite fixo: quanto maior, mais o mediador ajuda a prever.', 'There is no fixed limit: the larger, the more the mediator helps to predict.'],
    ler: ['Positivo: com o mediador, o modelo prevê melhor o resultado. Perto de zero: ele explica o porquê, mas não melhora a predição.', 'Positive: with the mediator, the model predicts the outcome better. Close to zero: it explains why, but does not improve prediction.'],
    melhorar: ['Valor baixo não derruba a mediação: só diz que, para prever, o mediador acrescenta pouco.', 'A low value does not refute the mediation: it only says that, for predicting, the mediator adds little.'],
    relatar: ['Informe o valor de cada mediação junto do efeito indireto.', 'Give the value for each mediation next to the indirect effect.'],
    quando: ['Use depois de confirmar a mediação, se o trabalho também fala em prever.', 'Use it after confirming the mediation, if the work also talks about predicting.'],
  },
  modelos: {
    melhorar: ['Se dois modelos quase empatam, fique com o mais simples ou com o de melhor apoio na teoria.', 'If two models almost tie, keep the simplest or the one with better theoretical support.'],
    relatar: ['Mostre o BIC de cada modelo e diga qual foi o menor e por que os modelos comparados fazem sentido na teoria.', 'Show the BIC of each model and say which was the lowest and why the compared models make theoretical sense.'],
  },
  aninhado: {
    corte: ['Tenha grupos suficientes: com menos de 50, a variação entre eles sai pouco precisa.', 'Have enough groups: with fewer than 50, the variation between them is imprecise.'],
    melhorar: ['Se os caminhos mudam muito de grupo para grupo, procure uma característica dos grupos que explique isso.', 'If paths change a lot from group to group, look for a characteristic of the groups that explains it.'],
    relatar: ['Diga quantos grupos há, quantas pessoas em cada um e o quanto cada caminho varia entre eles.', 'Say how many groups there are, how many people in each and how much each path varies between them.'],
    quando: ['Use quando as pessoas vêm em turmas, equipes ou lojas e o modelo tem constructos. Sem constructos, use a análise multinível.', 'Use it when people come in classes, teams or stores and the model has constructs. Without constructs, use multilevel analysis.'],
  },
  padronizado: {
    corte: ['Não há mínimo. Ele costuma ficar entre −1 e +1.', 'There is no minimum. It usually lies between −1 and +1.'],
    melhorar: ['Passou de 1 ou de −1: em geral é colinearidade. Veja o VIF.', 'Beyond 1 or −1: it is usually collinearity. See the VIF.'],
    fazer: ['No PLS-SEM, os coeficientes já saem padronizados. Na regressão, a tabela traz os dois.', 'In PLS-SEM, coefficients already come standardized. In regression, the table has both.'],
    relatar: ['Diga que os coeficientes são padronizados. Para efeitos em unidades reais, como reais ou horas, relate o não padronizado.', 'Say the coefficients are standardized. For effects in real units, such as money or hours, report the unstandardized one.'],
  },
  relatorio: {
    corte: ['Cada tabela mostra o próprio limite e a fonte. Os principais: carga 0,708; confiabilidade de 0,70 a 0,95; AVE 0,50; HTMT 0,90; VIF 5, de preferência 3.', 'Each table shows its own limit and source. The main ones: loading 0.708; reliability from 0.70 to 0.95; AVE 0.50; HTMT 0.90; VIF 5, preferably 3.'],
    quando: ['Abra-o depois de calcular. Rode também o bootstrapping antes de escrever os resultados.', 'Open it after calculating. Also run bootstrapping before writing up the results.'],
  },
  comparar: {
    melhorar: ['Sem diferença significativa: diga que não foi detectada diferença, e não que os grupos são iguais. Veja o tamanho do efeito e se há casos suficientes.', 'No significant difference: say no difference was detected, not that the groups are equal. See the effect size and whether there are enough cases.'],
    relatar: ['Dê média e desvio-padrão de cada grupo, o teste com graus de liberdade, o valor-p e o tamanho do efeito.', 'Give the mean and standard deviation of each group, the test with degrees of freedom, the p value and the effect size.'],
  },
  testet: { melhorar: ['Não significativo: não foi detectada diferença. Veja o tamanho do efeito e o número de casos. Não troque de teste até “dar”. Se os dados são muito tortos e a amostra é pequena, use o Mann-Whitney.', 'Not significant: no difference was detected. See the effect size and the number of cases. Do not switch tests until it “works”. If data are very skewed and the sample is small, use Mann-Whitney.'] },
  posthoc: {
    melhorar: ['ANOVA significativa e nenhum par significativo pode acontecer: a diferença está espalhada ou é fraca. Diga isso e mostre as médias. Com variâncias diferentes, use comparações que não as supõem iguais, como as daqui.', 'A significant ANOVA with no significant pair can happen: the difference is spread out or weak. Say so and show the averages. With different variances, use comparisons that do not assume them equal, like the ones here.'],
    relatar: ['Exemplo: “Nas comparações com correção de Holm, A diferiu de C (p = 0,004); os demais pares não diferiram.”', 'Example: “In comparisons with Holm correction, A differed from C (p = .004); the other pairs did not differ.”'],
  },
  levene: { relatar: ['Exemplo: “Como as variâncias diferiram, usou-se a ANOVA de Welch.” Se usou o Welch desde o início, basta dizer isso.', 'Example: “As the variances differed, Welch’s ANOVA was used.” If you used Welch from the start, just say so.'] },
  mann: { melhorar: ['Não significativo: não foi detectada diferença. Veja o tamanho do efeito; com poucos casos, só diferenças grandes aparecem.', 'Not significant: no difference was detected. See the effect size; with few cases, only large differences appear.'] },
  kruskal: { melhorar: ['Significativo: compare os grupos dois a dois, com correção. Não significativo: pare aí e diga que não foi detectada diferença.', 'Significant: compare the groups two by two, with correction. Not significant: stop there and say no difference was detected.'] },
  wilcoxon: {
    melhorar: ['Muitas pessoas sem mudança enfraquecem o teste. Não significativo: diga que não foi detectada mudança e mostre as medianas.', 'Many people without change weaken the test. Not significant: say no change was detected and show the medians.'],
    relatar: ['Exemplo: “A mediana subiu de 3 para 4 (Wilcoxon, p = 0,008; r = 0,42).”', 'Example: “The median rose from 3 to 4 (Wilcoxon, p = .008, r = .42).”'],
  },
  ancova: {
    corte: ['Valor-p abaixo de 0,05 no efeito do grupo, depois do desconto.', 'A p value below 0.05 for the group effect, after the discount.'],
    melhorar: ['Se a relação com a outra variável muda de um grupo para outro, a ANCOVA não vale: trate como moderação.', 'If the relationship with the other variable changes from one group to another, ANCOVA does not hold: treat it as moderation.'],
    relatar: ['Diga qual variável foi descontada, dê F, valor-p, tamanho do efeito e as médias ajustadas.', 'Say which variable was discounted, and give F, p value, effect size and the adjusted averages.'],
  },
  manova: {
    corte: ['Valor-p abaixo de 0,05 no teste conjunto.', 'A p value below 0.05 in the joint test.'],
    melhorar: ['Resultados quase iguais entre si atrapalham: tire um deles. Sem efeito conjunto, não vá aos testes separados.', 'Outcomes almost equal to each other get in the way: remove one. Without a joint effect, do not go on to separate tests.'],
    relatar: ['Dê o teste conjunto (Pillai), F, graus de liberdade e valor-p, e depois a ANOVA de cada resultado.', 'Give the joint test (Pillai), F, degrees of freedom and p value, and then the ANOVA of each outcome.'],
  },
  bayes: {
    melhorar: ['Entre 1/3 e 3, os dados não decidem: é preciso mais casos.', 'Between 1/3 and 3, the data do not decide: more cases are needed.'],
    relatar: ['Exemplo: “BF10 = 4,2: os dados são 4,2 vezes mais prováveis se houver diferença.” Diga também a distribuição de partida usada.', 'Example: “BF10 = 4.2: the data are 4.2 times more likely if there is a difference.” Also state the prior used.'],
    quando: ['Use quando quer apoiar a ausência de diferença, o que o valor-p não faz.', 'Use it when you want to support the absence of a difference, which the p value does not do.'],
  },
  efeito: { melhorar: ['Efeito pequeno não é erro: relate-o como é. Significativo com efeito pequeno é comum em amostras grandes.', 'A small effect is not an error: report it as it is. Significant with a small effect is common in large samples.'] },
  fisher: {
    melhorar: ['Se a tabela tem muitas categorias quase vazias, junte as que têm sentido parecido.', 'If the table has many nearly empty categories, merge those with similar meaning.'],
    relatar: ['Exemplo: “Houve associação entre curso e aprovação (teste exato de Fisher, p = 0,021).” Mostre a tabela.', 'Example: “There was an association between course and passing (Fisher’s exact test, p = .021).” Show the table.'],
  },
  correlacao: { melhorar: ['Correlação baixa: olhe o gráfico. A relação pode ser em curva, ou um caso distante pode estar atrapalhando. Pode também não haver ligação.', 'Low correlation: look at the plot. The relationship may be curved, or a distant case may be interfering. There may also be no link.'] },
  pearson: {
    melhorar: ['Casos distantes ou relação em curva: use Spearman e mostre o gráfico.', 'Distant cases or a curved relationship: use Spearman and show the plot.'],
    relatar: ['Exemplo: “r(118) = 0,62; p < 0,001; IC 95% [0,50; 0,72]”.', 'Example: “r(118) = .62, p < .001, 95% CI [.50, .72]”.'],
  },
  spearman: {
    melhorar: ['Baixa também em Spearman: a ligação é fraca, ou sobe e depois desce. Veja o gráfico.', 'Low in Spearman too: the link is weak, or it rises and then falls. See the plot.'],
    relatar: ['Exemplo: “ρ = 0,48; p < 0,001; N = 120”. Diga por que usou Spearman.', 'Example: “ρ = .48, p < .001, N = 120”. Say why you used Spearman.'],
  },
  logistica: { melhorar: ['Razão gigantesca ou perto de zero: algum grupo quase não tem casos; junte categorias. Área sob a curva baixa: faltam variáveis que separem os grupos. Poucos casos do acontecimento: use menos variáveis.', 'Gigantic or near-zero ratio: some group has almost no cases; merge categories. Low area under the curve: variables that separate the groups are missing. Few cases of the event: use fewer variables.'] },
  odds: {
    bands: [[0.9999, ['fica abaixo de 1: a chance diminui, se o intervalo não contém o 1', 'is below 1: the odds go down, if the interval does not contain 1']], [1.0001, ['é o ponto neutro: não há efeito', 'is the neutral point: no effect']], [1e9, ['passa de 1: a chance aumenta, se o intervalo não contém o 1', 'is above 1: the odds go up, if the interval does not contain 1']]],
    melhorar: ['Intervalo muito largo: há poucos casos em algum grupo. Junte categorias ou colete mais.', 'A very wide interval: there are few cases in some group. Merge categories or collect more.'],
    quando: ['É a medida natural da regressão logística e de tabelas 2x2. Só fica perto da razão de probabilidades quando o acontecimento é raro.', 'It is the natural measure of logistic regression and 2x2 tables. It is close to the ratio of probabilities only when the event is rare.'],
  },
  contagem: {
    corte: ['O ponto neutro é 1: há efeito quando o intervalo de 95% não contém o 1.', 'The neutral point is 1: there is an effect when the 95% interval does not contain 1.'],
    melhorar: ['Contagem com variação bem maior que a média: use a binomial negativa, que a ferramenta escolhe quando é preciso.', 'A count with variation much larger than the mean: use the negative binomial, which the tool chooses when needed.'],
    relatar: ['Dê a razão de taxas, o intervalo e o valor-p de cada variável, e diga se usou Poisson ou binomial negativa.', 'Give the rate ratio, the interval and the p value of each variable, and say whether you used Poisson or negative binomial.'],
  },
  processo: {
    melhorar: ['Efeito indireto não significativo: veja qual das duas ligações é fraca. Não é preciso que o efeito total seja significativo.', 'Non-significant indirect effect: see which of the two links is weak. The total effect does not need to be significant.'],
    relatar: ['Diga o modelo testado, o número de subamostras, o efeito indireto e o intervalo; na mediação moderada, também o índice.', 'State the model tested, the number of subsamples, the indirect effect and its interval; for moderated mediation, also the index.'],
  },
  ausentes: { melhorar: ['Muitos brancos: veja se vêm das mesmas pessoas ou da mesma pergunta. Deixe fora quem mal respondeu e preencha o resto com o valor previsto pelas outras respostas. Compare o resultado com e sem o preenchimento.', 'Many blanks: see whether they come from the same people or the same question. Leave out those who barely answered and fill the rest with the value predicted from the other answers. Compare the result with and without filling.'] },
  descritivas: {
    corte: ['Não há mínimo para média nem para desvio-padrão. Para a forma, assimetria e curtose entre −2 e +2.', 'There is no minimum for the mean or the standard deviation. For the shape, skewness and kurtosis between −2 and +2.'],
    melhorar: ['Mínimo ou máximo fora da escala é erro de digitação: corrija na aba Casos. Desvio muito pequeno: quase todos responderam igual, e a pergunta informa pouco.', 'A minimum or maximum outside the scale is a typing error: fix it in the Cases tab. A very small deviation: almost everyone answered the same, and the question says little.'],
  },
  nfatores: {
    melhorar: ['Saíram menos fatores que a teoria previa: as perguntas podem medir um conceito só, ou estar escritas de forma parecida. Peça o número previsto, compare as cargas e fique com o que faz sentido. Fator com menos de três perguntas costuma ser frágil.', 'Fewer factors than theory expected: the questions may measure a single concept, or be worded alike. Ask for the expected number, compare the loadings and keep what makes sense. A factor with fewer than three questions is usually fragile.'],
    relatar: ['Exemplo: “A análise paralela indicou três fatores.” Mostre o gráfico com a linha dos dados embaralhados.', 'Example: “Parallel analysis suggested three factors.” Show the plot with the line of the shuffled data.'],
    quando: ['Decida antes de ler as cargas. Se a teoria prevê um número, teste-o junto com o da análise paralela.', 'Decide before reading the loadings. If theory expects a number, test it along with the one from parallel analysis.'],
  },
  kmo: {
    relatar: ['Exemplo: “KMO = 0,84; teste de Bartlett, χ²(66) = 812,3; p < 0,001: os dados servem para a análise fatorial.”', 'Example: “KMO = .84; Bartlett’s test, χ²(66) = 812.3, p < .001: the data suit factor analysis.”'],
    quando: ['Veja antes de ler os fatores, em toda análise fatorial exploratória.', 'Look at it before reading the factors, in every exploratory factor analysis.'],
  },
  omega: {
    bands: [[0.6, ['está baixo: fica fora até do limite de pesquisa exploratória, que é 0,60', 'is low: it misses even the exploratory research limit of 0.60']], [0.7, ['só é aceito em pesquisa exploratória; o mínimo usual é 0,70', 'is accepted only in exploratory research; the usual minimum is 0.70']], [0.95001, ['está na faixa aceita, de 0,70 a 0,95', 'is within the accepted range, 0.70 to 0.95']], [1.01, ['é alto demais: acima de 0,95 as perguntas são quase repetidas', 'is too high: above 0.95 the questions are almost repeated']]],
    melhorar: ['Abaixo de 0,70: veja que pergunta mais atrapalha e se alguma precisava ser invertida. Acima de 0,95: há perguntas repetidas.', 'Below 0.70: see which question gets in the way most and whether any needed reversing. Above 0.95: there are repeated questions.'],
    relatar: ['Exemplo: “A escala teve boa consistência interna (ω = 0,84).”', 'Example: “The scale had good internal consistency (ω = .84).”'],
  },
  escala: {
    relatar: ['Exemplo: “As cinco perguntas foram reunidas em uma média (ω = 0,84).” Diga também se alguma foi invertida ou retirada.', 'Example: “The five questions were combined into an average (ω = .84).” Also say whether any was reversed or removed.'],
    quando: ['Pode somar se elas medem o mesmo conceito, apontam para o mesmo lado, usam a mesma escala e têm ômega de 0,70 ou mais. Para PLS-SEM, não some: o constructo faz isso.', 'You may add them if they measure the same concept, point the same way, use the same scale and have omega of 0.70 or more. For PLS-SEM, do not add them: the construct does it.'],
  },
  likert: {
    corte: ['Não há número obrigatório de pontos; 5 e 7 são os mais comuns. Com 5 ou mais, a escala se comporta melhor em contas com médias.', 'There is no mandatory number of points; 5 and 7 are the most common. With 5 or more, the scale behaves better in calculations with means.'],
    ler: ['Mostre a parte das pessoas em cada resposta, e não só a média: 3 pode ser todo mundo no meio ou metade em cada ponta.', 'Show the share of people in each answer, not only the mean: 3 may be everyone in the middle or half at each end.'],
    melhorar: ['Quase todos na mesma ponta: a pergunta separa pouco as pessoas. Respostas iguais em tudo podem ser falta de atenção.', 'Almost everyone at the same end: the question barely separates people. The same answer to everything may be carelessness.'],
    relatar: ['Diga o número de pontos e o que significam as pontas: “escala de 5 pontos, de 1 (discordo totalmente) a 5 (concordo totalmente)”.', 'Say the number of points and what the ends mean: “5-point scale, from 1 (strongly disagree) to 5 (strongly agree)”.'],
  },
  discriminanteanalise: {
    corte: ['Valor-p abaixo de 0,05 na função, e acertos claramente acima do que o sorteio daria.', 'A p value below 0.05 for the function, and hits clearly above what drawing lots would give.'],
    melhorar: ['Poucos acertos: as variáveis não separam os grupos. Procure outras ou junte grupos parecidos.', 'Few hits: the variables do not separate the groups. Look for others or merge similar groups.'],
    relatar: ['Dê o teste da função, a correlação de cada variável com ela e a tabela de acertos por grupo.', 'Give the test of the function, the correlation of each variable with it and the table of hits by group.'],
  },
  canonica: {
    melhorar: ['Nenhum par significativo: os dois conjuntos não têm ligação clara. Com muitas variáveis e poucos casos, a correlação sai inflada.', 'No significant pair: the two sets have no clear link. With many variables and few cases, the correlation is inflated.'],
    relatar: ['Dê a correlação de cada par, o valor-p e as variáveis que mais pesam de cada lado.', 'Give the correlation of each pair, the p value and the variables that weigh most on each side.'],
    quando: ['Use com dois grupos de variáveis numéricas e nenhuma ordem de causa entre eles.', 'Use it with two groups of numeric variables and no causal order between them.'],
  },
  rede: { melhorar: ['Rede vazia ou com poucas linhas: a amostra pode ser pequena para tantas perguntas. Tire perguntas quase repetidas ou colete mais. Rede toda ligada: veja só as linhas mais grossas.', 'An empty network or one with few lines: the sample may be small for so many questions. Remove nearly repeated questions or collect more. A fully linked network: look only at the thickest lines.'] },
  centralidade: {
    melhorar: ['Se a ordem dos pontos não é estável, não a interprete: diga isso e colete mais casos.', 'If the order of the dots is not stable, do not interpret it: say so and collect more cases.'],
    relatar: ['Mostre o gráfico de força, diga o ponto mais forte e a estabilidade: “O cansaço teve a maior força (CS = 0,59).”', 'Show the strength plot, say which dot is strongest and the stability: “Tiredness had the highest strength (CS = .59).”'],
    quando: ['Use a força quando as ligações são quase todas positivas; a influência esperada, quando há positivas e negativas.', 'Use strength when links are almost all positive; expected influence, when there are positive and negative ones.'],
  },
  redeestavel: {
    bands: [[0.25, ['é instável: abaixo de 0,25 a ordem de força não deve ser interpretada', 'is unstable: below 0.25 the strength order should not be interpreted']], [0.5, ['é aceitável; o ideal é passar de 0,50', 'is acceptable; ideally it is above 0.50']], [1.001, ['é boa: passa de 0,50', 'is good: above 0.50']]],
    relatar: ['Exemplo: “A ordem de força foi estável (CS = 0,59, acima de 0,50).” Mostre também os intervalos das ligações.', 'Example: “The strength order was stable (CS = .59, above .50).” Also show the intervals of the links.'],
    quando: ['Confira sempre, antes de escrever sobre a rede.', 'Always check it, before writing about the network.'],
  },
  redes: {
    melhorar: ['Sem diferença: pode ser igual mesmo, ou o grupo menor tem poucos casos. Os dois grupos devem ter tamanhos parecidos.', 'No difference: they may really be alike, or the smaller group has few cases. Both groups should have similar sizes.'],
    relatar: ['Dê o tamanho dos grupos, a diferença máxima entre ligações (M), a diferença de força total (S) e os valores-p.', 'Give the group sizes, the maximum difference between links (M), the difference in total strength (S) and the p values.'],
    quando: ['Use com as mesmas perguntas respondidas por dois grupos de pessoas diferentes.', 'Use it with the same questions answered by two groups of different people.'],
  },
  classes: {
    melhorar: ['Um tipo muito pequeno ou dois quase iguais: peça um tipo a menos. Resultado que muda a cada vez indica tipos demais.', 'A very small type or two almost equal: ask for one type fewer. A result that changes each time indicates too many types.'],
    relatar: ['Mostre o BIC de cada número de tipos, o escolhido, o tamanho de cada um e como cada tipo responde.', 'Show the BIC for each number of types, the one chosen, the size of each and how each type answers.'],
  },
  tri: {
    melhorar: ['Pergunta com discriminação baixa separa pouco: reveja o texto ou tire. Perguntas todas fáceis ou todas difíceis medem mal quem está na outra ponta.', 'A question with low discrimination barely separates: review its wording or remove it. Questions that are all easy or all hard measure badly those at the other end.'],
    relatar: ['Diga o modelo, mostre discriminação e dificuldade de cada pergunta e o gráfico de informação do teste.', 'State the model, show the discrimination and difficulty of each question and the test information plot.'],
  },
  dif_item: {
    melhorar: ['Efeito desprezível: mantenha. Moderado ou grande: reveja o texto, tire a pergunta ou calcule a nota sem ela e compare.', 'Negligible effect: keep it. Moderate or large: review the wording, remove the question or compute the score without it and compare.'],
    relatar: ['Diga os grupos, o método, quantas perguntas foram marcadas e o ganho de R² de cada uma.', 'State the groups, the method, how many questions were flagged and the R² gain of each.'],
    quando: ['Use antes de comparar a nota de dois grupos em um teste ou escala.', 'Use it before comparing the score of two groups on a test or scale.'],
  },
  concordancia: {
    ler: ['Veja o índice e a faixa dele. Porcentagem de acordo alta com kappa baixo é comum quando quase tudo cai na mesma categoria.', 'See the index and its range. High percent agreement with low kappa is common when almost everything falls in the same category.'],
    melhorar: ['Concordância baixa: escreva melhor as regras, treine os avaliadores com exemplos e avalie de novo.', 'Low agreement: write the rules better, train the raters with examples and rate again.'],
    relatar: ['Diga quantos avaliadores e itens, o índice usado, o valor e o intervalo.', 'Say how many raters and items, the index used, its value and the interval.'],
  },
  kappa: {
    melhorar: ['Kappa baixo: defina melhor as categorias e treine os avaliadores. Se quase tudo cai em uma categoria, o kappa fica baixo mesmo com muito acordo; mostre também a porcentagem.', 'Low kappa: define the categories better and train the raters. If almost everything falls in one category, kappa is low even with much agreement; also show the percentage.'],
    relatar: ['Exemplo: “A concordância foi substancial (κ = 0,72; IC 95% [0,61; 0,83]).”', 'Example: “Agreement was substantial (κ = .72, 95% CI [.61, .83]).”'],
  },
  icc: {
    melhorar: ['ICC baixo: treine os avaliadores e veja se um deles dá sempre notas maiores. Se as coisas avaliadas são quase iguais entre si, o ICC cai mesmo com bom acordo.', 'Low ICC: train the raters and see whether one always gives higher scores. If the things rated are almost equal, ICC drops even with good agreement.'],
    relatar: ['Exemplo: “ICC = 0,82; IC 95% [0,71; 0,90], dois fatores, concordância absoluta, medida única.”', 'Example: “ICC = .82, 95% CI [.71, .90], two-way, absolute agreement, single measure.”'],
  },
  roc: {
    melhorar: ['Área baixa: a nota não separa bem os grupos. Combine outras medidas, com regressão logística. Área abaixo de 0,50: a nota pode estar invertida.', 'Low area: the score does not separate the groups well. Combine other measures, with logistic regression. Area below 0.50: the score may be reversed.'],
    relatar: ['Exemplo: “AUC = 0,81; IC 95% [0,74; 0,88]. O corte de 12 pontos teve sensibilidade de 0,78 e especificidade de 0,75.”', 'Example: “AUC = .81, 95% CI [.74, .88]. The cutoff of 12 points had a sensitivity of .78 and a specificity of .75.”'],
    quando: ['Use quando há uma nota numérica e um resultado de dois grupos já conhecido.', 'Use it when there is a numeric score and an already known two-group outcome.'],
  },
  sobrevivencia: {
    melhorar: ['Curva que não chega a 50%: não há tempo mediano; relate a parte que resta em um tempo escolhido. Poucos acontecimentos deixam tudo incerto.', 'A curve that does not reach 50%: there is no median time; report the share remaining at a chosen time. Few events make everything uncertain.'],
    relatar: ['Mostre a curva, o número em risco, o tempo mediano com intervalo e, entre grupos, o log-rank: “χ²(1) = 6,3; p = 0,012”.', 'Show the curve, the number at risk, the median time with its interval and, between groups, the log-rank: “χ²(1) = 6.3, p = .012”.'],
    quando: ['Use quando interessa o tempo até algo acontecer e parte das pessoas saiu, ou ainda não passou por aquilo, até o fim do estudo.', 'Use it when what matters is the time until something happens and some people left, or have not gone through it, by the end of the study.'],
  },
  cox: {
    bands: [[0.9999, ['fica abaixo de 1: o acontecimento demora mais a vir, se o intervalo não contém o 1', 'is below 1: the event takes longer to come, if the interval does not contain 1']], [1.0001, ['é o ponto neutro: não há efeito', 'is the neutral point: no effect']], [1e9, ['passa de 1: o acontecimento vem mais cedo, se o intervalo não contém o 1', 'is above 1: the event comes earlier, if the interval does not contain 1']]],
    melhorar: ['Se a razão muda com o tempo, a suposição falha: separe por grupos ou por períodos. Intervalo enorme: há poucos acontecimentos para tantas variáveis.', 'If the ratio changes over time, the assumption fails: split by groups or periods. A huge interval: there are few events for so many variables.'],
    relatar: ['Exemplo: “O grupo A cancelou mais cedo (HR = 1,85; IC 95% [1,20; 2,84]; p = 0,005).” Diga que conferiu os riscos proporcionais.', 'Example: “Group A canceled earlier (HR = 1.85, 95% CI [1.20, 2.84], p = .005).” Say you checked proportional hazards.'],
  },
  meta: { melhorar: ['Estudos muito diferentes (I² alto): procure o que os separa e relate por subgrupo. Um estudo que decide tudo: mostre o resultado sem ele.', 'Very different studies (high I²): look for what sets them apart and report by subgroup. One study that decides everything: show the result without it.'] },
  heterogeneidade: {
    bands: [[0.25, ['é baixa', 'is low']], [0.5, ['é de baixa a moderada', 'is low to moderate']], [0.75, ['é de moderada a alta', 'is moderate to high']], [1.001, ['é alta: os estudos discordam bastante entre si', 'is high: the studies disagree a lot']]],
    melhorar: ['Compare subgrupos de estudos, como país, público ou forma de medir. Se nada explica, relate a faixa em que um novo estudo cairia, e não só a média.', 'Compare subgroups of studies, such as country, audience or way of measuring. If nothing explains it, report the range where a new study would fall, not only the average.'],
    relatar: ['Exemplo: “A heterogeneidade foi alta (I² = 78%; Q(11) = 50,2; p < 0,001).”', 'Example: “Heterogeneity was high (I² = 78%, Q(11) = 50.2, p < .001).”'],
    quando: ['Veja sempre, em toda meta-análise. O modelo de efeitos aleatórios já conta com diferença entre os estudos.', 'Always look at it, in every meta-analysis. The random effects model already allows for differences between studies.'],
  },
  funil: {
    melhorar: ['Assimetria: procure estudos não publicados, como teses, e diga no texto que o efeito pode estar inflado.', 'Asymmetry: look for unpublished studies, such as theses, and say in the text that the effect may be inflated.'],
    relatar: ['Mostre o gráfico e o teste: “O teste de Egger não indicou assimetria (p = 0,34).”', 'Show the plot and the test: “Egger’s test did not indicate asymmetry (p = .34).”'],
    quando: ['Use com dez estudos ou mais. Com menos, o gráfico e o teste enganam.', 'Use it with ten studies or more. With fewer, the plot and the test mislead.'],
  },
  serie: {
    corte: ['Tendência: valor-p abaixo de 0,05 no teste de Mann-Kendall. Sobras da previsão: valor-p acima de 0,05 no Ljung-Box.', 'Trend: a p value below 0.05 in the Mann-Kendall test. Forecast residuals: a p value above 0.05 in Ljung-Box.'],
    melhorar: ['Previsão ruim: veja se há mudança brusca na série, época do ano não marcada ou poucos períodos. Preveja menos períodos à frente.', 'Bad forecast: see whether there is a sudden change in the series, an unmarked season or few periods. Forecast fewer periods ahead.'],
    relatar: ['Mostre o gráfico com a previsão e a faixa, diga o método e o erro médio.', 'Show the plot with the forecast and the band, and give the method and the mean error.'],
  },
  did: {
    melhorar: ['Se os grupos já andavam diferentes antes, o efeito não é confiável: procure um grupo de comparação mais parecido, por exemplo com o escore de propensão.', 'If the groups were already moving differently before, the effect is not trustworthy: look for a more similar comparison group, for example with the propensity score.'],
    relatar: ['Mostre as médias dos dois grupos antes e depois, o efeito com intervalo e o gráfico das linhas: “Quem participou melhorou 2,1 pontos a mais (IC 95% [0,8; 3,4]).”', 'Show the averages of both groups before and after, the effect with its interval and the line plot: “Those who took part improved 2.1 points more (95% CI [0.8, 3.4]).”'],
  },
  propensao: {
    melhorar: ['Se alguma característica continua diferente (0,10 ou mais), inclua-a ou use um limite de distância menor. Pessoas sem par parecido devem ficar de fora.', 'If some characteristic is still different (0.10 or more), include it or use a smaller distance limit. People without a similar match should be left out.'],
    relatar: ['Diga as variáveis usadas, o método, quantas pessoas ficaram, o equilíbrio antes e depois, o efeito com intervalo e a robustez.', 'State the variables used, the method, how many people remained, the balance before and after, the effect with its interval and the robustness.'],
  },
  multinivel: {
    melhorar: ['Se o modelo não termina ou a variação entre grupos dá zero, simplifique: deixe só o ponto de partida variar. Poucos grupos: interprete com cuidado.', 'If the model does not finish or the variation between groups is zero, simplify: let only the starting point vary. Few groups: interpret with care.'],
    relatar: ['Diga quantos grupos e pessoas, o ICC, os efeitos com intervalo e valor-p, e o R² marginal e condicional.', 'Say how many groups and people, the ICC, the effects with interval and p value, and the marginal and conditional R².'],
  },
  crescimento: {
    melhorar: ['Ajuste ruim: a mudança pode não ser em linha reta. Com quatro ou mais momentos, tente uma curva.', 'Poor fit: the change may not be a straight line. With four or more moments, try a curve.'],
    relatar: ['Dê CFI, RMSEA, a média do início e do ritmo, e o quanto variam entre as pessoas.', 'Give CFI, RMSEA, the average start and pace, and how much they vary between people.'],
    quando: ['Use com três ou mais medidas da mesma pessoa. Com duas, compare antes e depois.', 'Use it with three or more measures of the same person. With two, compare before and after.'],
  },
  painel: {
    melhorar: ['Nenhum efeito cruzado: as duas coisas podem só andar juntas. Veja se o tempo entre as medidas é adequado para o efeito aparecer.', 'No cross effect: the two things may only move together. See whether the time between measures is suitable for the effect to appear.'],
    relatar: ['Diga o modelo (com ou sem intercepto aleatório), o ajuste e cada efeito cruzado com intervalo.', 'State the model (with or without random intercept), the fit and each cross effect with its interval.'],
    quando: ['Use com duas medidas repetidas nas mesmas pessoas. Com três momentos ou mais, dá para separar a mudança da pessoa das diferenças entre pessoas.', 'Use it with two measures repeated in the same people. With three moments or more, you can separate change within the person from differences between people.'],
  },
  estabilidade: {
    ler: ['Se os três passos se sustentam, dá para comparar as médias entre os momentos. Se só os dois primeiros, compare relações, mas não médias.', 'If all three steps hold, you can compare averages between moments. If only the first two, compare relationships but not averages.'],
    melhorar: ['Se um passo falha, procure a pergunta que muda e libere só ela.', 'If a step fails, look for the question that changes and free only that one.'],
    relatar: ['Mostre CFI e RMSEA de cada passo e a mudança entre eles.', 'Show CFI and RMSEA for each step and the change between them.'],
    quando: ['Confira antes de comparar a mesma escala em momentos diferentes.', 'Check it before comparing the same scale at different moments.'],
  },
  diades: {
    corte: ['Valor-p abaixo de 0,05 em cada efeito, do ator e do parceiro.', 'A p value below 0.05 for each effect, actor and partner.'],
    melhorar: ['Se os dois lados da dupla são parecidos, trate-os como iguais: o modelo fica mais simples e mais preciso.', 'If both sides of the pair are alike, treat them as equal: the model becomes simpler and more precise.'],
    relatar: ['Diga quantas duplas, o efeito do ator e o do parceiro, com intervalo, e se foram iguais nos dois lados.', 'Say how many pairs, the actor and partner effects, with intervals, and whether they were equal on both sides.'],
    quando: ['Use quando as pessoas vêm em pares e uma influencia a outra. Ponha uma dupla por linha.', 'Use it when people come in pairs and one influences the other. Put one pair per row.'],
  },
  superficie: {
    corte: ['Olhe se o intervalo de cada medida (a1 a a5) contém o zero.', 'See whether the interval of each measure (a1 to a5) contains zero.'],
    melhorar: ['Poucas pessoas com valores diferentes nas duas medidas: não dá para falar de desacordo.', 'Few people with different values on the two measures: you cannot talk about disagreement.'],
    relatar: ['Mostre a superfície e os valores a1 a a5, com intervalo.', 'Show the surface and the values a1 to a5, with intervals.'],
    quando: ['Use quando a teoria diz que o acordo entre duas medidas na mesma escala importa.', 'Use it when theory says that agreement between two measures on the same scale matters.'],
  },
  exame: {
    ler: ['Cada aviso diz o problema e as linhas ou colunas. Aviso não é erro: olhe o caso antes de mudar algo.', 'Each notice states the problem and the rows or columns. A notice is not an error: look at the case before changing anything.'],
    melhorar: ['Corrija erros de digitação na aba Casos, preencha poucos brancos e deixe fora quem respondeu sem atenção, em Preparar os dados.', 'Fix typing errors in the Cases tab, fill in a few blanks and leave out those who answered carelessly, in Prepare the data.'],
    relatar: ['Conte quantos casos havia, quantos saíram e por quê, e como os brancos foram tratados.', 'Tell how many cases there were, how many were removed and why, and how blanks were handled.'],
    quando: ['Faça antes de qualquer cálculo.', 'Do it before any calculation.'],
  },
}
