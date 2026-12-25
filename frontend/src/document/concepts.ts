import type { AnalysisId } from '../analyses/compute.ts'
import type { RefKey } from '../report/references.ts'
import type { Section } from '../report/types.ts'
import type { DataAnalysisId } from '../stats/compute.ts'

/**
 * O que é cada etapa, indicador e teste: que pergunta responde, de onde veio e como se lê.
 * Só traz autoria conferida na fonte; sem ela, o texto explica e não atribui.
 * `[chave]` cita dentro da frase, "Cronbach (1951)"; `{chave:página}`, entre parênteses.
 */
export const concepts = {
  // ------------------------------------------------------------ dados e método
  shape: [
    'Antes de qualquer modelo, convém saber como as respostas se distribuem. A média mostra a resposta típica, e o desvio-padrão, o quanto as pessoas se afastam dela: um desvio próximo de zero indica que quase todos responderam o mesmo, e uma pergunta assim pouco ajuda a explicar diferenças. A assimetria mostra se as respostas se acumulam em um dos lados da escala, e a curtose, se há concentração em torno do centro ou respostas extremas demais.',
    'Before any model, it is useful to know how the answers are distributed. The mean shows the typical answer, and the standard deviation, how far people move away from it: a deviation close to zero indicates that almost everyone answered the same, and such a question helps little in explaining differences. Skewness shows whether the answers pile up on one side of the scale, and kurtosis, whether they gather around the center or include too many extreme answers.'],
  power: [
    'O tamanho da amostra define o que a pesquisa consegue enxergar. Com poucos casos, um efeito verdadeiro pode passar despercebido, porque se confunde com a oscilação natural dos dados. A capacidade de perceber um efeito que existe se chama poder estatístico, e o usual é buscar 80% {hair2021:16}. Para o PLS-SEM, [kock2018] propuseram o método da raiz quadrada inversa, que liga o número de casos ao menor caminho que pode ser detectado.',
    'The size of the sample defines what the study is able to see. With few cases, a true effect may go unnoticed, because it blends with the natural fluctuation of the data. The ability to notice an effect that exists is called statistical power, and the usual target is 80% {hair2021:16}. For PLS-SEM, [kock2018] proposed the inverse square root method, which links the number of cases to the smallest path that can be detected.'],
  sem: [
    'Muitos conceitos não podem ser medidos diretamente. Satisfação, confiança e reputação, por exemplo, só aparecem por meio de perguntas ou de outros sinais observáveis. Na modelagem de equações estruturais, o conceito é chamado de constructo, e as perguntas que o medem, de indicadores. O modelo tem, então, duas partes: a de mensuração, que liga cada constructo aos seus indicadores, e a estrutural, que liga os constructos entre si.',
    'Many concepts cannot be measured directly. Satisfaction, trust and reputation, for example, only appear through questions or other observable signs. In structural equation modeling, the concept is called a construct, and the questions that measure it, indicators. The model therefore has two parts: the measurement one, which links each construct to its indicators, and the structural one, which links the constructs to each other.'],
  pls: [
    'O algoritmo de mínimos quadrados parciais foi criado por [wold1975] e ampliado por [lohmoller1989]. Ele resume os indicadores de cada constructo em uma pontuação, dá mais peso aos indicadores mais informativos e estima as relações por regressões, de modo a explicar o máximo possível da variação dos constructos de resultado. É indicado quando o objetivo é explicar e prever esses constructos {hair2019}.',
    'The partial least squares algorithm was created by [wold1975] and extended by [lohmoller1989]. It summarizes the indicators of each construct in a score, gives more weight to the more informative indicators and estimates the relationships by regressions, so as to explain as much as possible of the variation of the outcome constructs. It is suited to studies that aim to explain and predict these constructs {hair2019}.'],
  bootstrap: [
    'Um coeficiente calculado em uma amostra seria um pouco diferente em outra. O bootstrapping, proposto por [efron1979], mede essa oscilação sem exigir que os dados sigam a curva normal: sorteia muitas subamostras da própria amostra, com reposição, refaz o cálculo em cada uma e observa quanto o resultado varia {hair2021:94}. Dessa variação saem o valor-p e o intervalo de confiança. O valor-p indica com que frequência, se não houvesse efeito, o acaso produziria um resultado tão distante de zero quanto o encontrado; o intervalo mostra entre que valores o coeficiente deve estar. Um intervalo que não inclui o zero indica um efeito significativo.',
    'A coefficient calculated in one sample would be slightly different in another. Bootstrapping, proposed by [efron1979], measures this fluctuation without requiring the data to follow the normal curve: it draws many subsamples from the sample itself, with replacement, repeats the calculation in each one and observes how much the result varies {hair2021:94}. This variation yields the p-value and the confidence interval. The p-value indicates how often, if there were no effect, chance would produce a result as far from zero as the one found; the interval shows the values between which the coefficient should lie. An interval that does not include zero indicates a significant effect.'],
  // ------------------------------------------------------------ mensuração
  measurement: [
    'A validação começa pela mensuração, porque uma relação entre dois constructos só pode ser interpretada quando se sabe que cada um foi bem medido. Duas qualidades são examinadas. A confiabilidade diz se a medida é estável, isto é, se os indicadores contam a mesma história com pouco erro. A validade diz se eles medem o conceito pretendido, e não outro. Uma medida pode ser confiável sem ser válida, mas não o contrário, e por isso a confiabilidade vem primeiro {hair2022:112}.',
    'Validation starts with measurement, because a relationship between two constructs can only be interpreted when each one is known to be well measured. Two qualities are examined. Reliability tells whether the measure is stable, that is, whether the indicators tell the same story with little error. Validity tells whether they measure the intended concept and not another. A measure can be reliable without being valid, but not the reverse, which is why reliability comes first {hair2022:112}.'],
  reflective: [
    'Na mensuração reflexiva, o constructo é a causa das respostas: quem tem mais daquilo que se mede tende a responder mais alto em todos os indicadores, que por isso variam juntos. A avaliação segue quatro passos: a confiabilidade de cada indicador, a consistência interna do conjunto, a validade convergente e a validade discriminante {hair2021:76}.',
    'In reflective measurement, the construct is the cause of the answers: those who have more of what is being measured tend to answer higher on all indicators, which therefore vary together. The assessment follows four steps: the reliability of each indicator, the internal consistency of the set, convergent validity and discriminant validity {hair2021:76}.'],
  loading: [
    'O primeiro passo examina cada indicador separadamente. A carga é a correlação entre o indicador e o seu constructo, e o quadrado dela mostra quanto da variação do indicador o constructo explica. O corte de 0,708 vem daí: ao quadrado, ele equivale a 50%, ponto a partir do qual o indicador traz mais informação do constructo do que erro {hair2021:77}.',
    'The first step examines each indicator separately. The loading is the correlation between the indicator and its construct, and its square shows how much of the variation of the indicator the construct explains. This is where the cutoff of 0.708 comes from: squared, it equals 50%, the point from which the indicator carries more information about the construct than error {hair2021:77}.'],
  consistency: [
    'O segundo passo vai do indicador ao conjunto. A consistência interna verifica se as perguntas de um mesmo constructo concordam entre si: se todas medem a mesma coisa, quem responde alto em uma deve responder alto nas outras.',
    'The second step moves from the indicator to the set. Internal consistency checks whether the questions of the same construct agree with each other: if they all measure the same thing, those who answer high on one should answer high on the others.'],
  alpha: [
    'O alfa, difundido por [cronbach1951], é a medida mais conhecida dessa coerência entre as perguntas. Ele supõe que todas têm a mesma força, o que raramente ocorre, e por isso tende a dar um valor menor que o real {hair2021:77-78}.',
    'Alpha, popularized by [cronbach1951], is the best-known measure of this consistency among the questions. It assumes that they all have the same strength, which rarely happens, and therefore tends to give a value lower than the real one {hair2021:77-78}.'],
  composite: [
    'A confiabilidade composta (ρC), atribuída a [joreskog1971], considera a carga de cada indicador, mas pode exagerar para cima. O ρA, de [dijkstra2015], costuma ficar entre os dois e é tido como um bom meio-termo. Os três têm a mesma leitura: a partir de 0,70 a medida é satisfatória, entre 0,60 e 0,70 só é aceita em pesquisa exploratória, e acima de 0,95 há sinal de perguntas quase repetidas {hair2021:77-80}.',
    'Composite reliability (ρC), attributed to [joreskog1971], takes the loading of each indicator into account but may err on the high side. The ρA, by [dijkstra2015], usually lies between the two and is regarded as a good middle ground. All three are read in the same way: from 0.70 up the measure is satisfactory, between 0.60 and 0.70 it is accepted only in exploratory research, and above 0.95 there is a sign of nearly repeated questions {hair2021:77-80}.'],
  convergent: [
    'Confirmada a coerência, resta saber se os indicadores convergem para o mesmo conceito. A ideia de validade convergente e discriminante foi formulada por [campbell1959]: medidas do mesmo conceito devem se aproximar, e medidas de conceitos distintos devem se separar. A convergência é medida pela variância média extraída (AVE), apresentada por [fornell1981]. Ela é a média das cargas ao quadrado e diz que parte da variação dos indicadores vem do constructo. O mínimo de 0,50 significa que o constructo explica ao menos metade dela {hair2021:78}.',
    'Once consistency is confirmed, it remains to be seen whether the indicators converge on the same concept. The idea of convergent and discriminant validity was formulated by [campbell1959]: measures of the same concept should come together, and measures of distinct concepts should stay apart. Convergence is measured by the average variance extracted (AVE), presented by [fornell1981]. It is the mean of the squared loadings and tells which share of the variation of the indicators comes from the construct. The minimum of 0.50 means that the construct explains at least half of it {hair2021:78}.'],
  discriminant: [
    'O último passo verifica se cada constructo é distinto dos demais. Se dois deles recebem respostas quase iguais, o modelo trata como dois conceitos o que, para os dados, é um só. Durante muito tempo usou-se a comparação proposta por [fornell1981], que falha em identificar o problema em muitas situações. Por isso, [henseler2015] propuseram a razão heterotraço-monotraço (HTMT), que compara a correlação entre indicadores de constructos diferentes com a correlação entre indicadores do mesmo constructo. Quanto mais perto de 1, menos os dois se distinguem. O limite é 0,85, ou 0,90 quando os conceitos são próximos por natureza {hair2021:78-79}.',
    'The last step checks whether each construct is distinct from the others. If two of them receive almost the same answers, the model treats as two concepts what, for the data, is only one. For a long time the comparison proposed by [fornell1981] was used, but it fails to identify the problem in many situations. For this reason, [henseler2015] proposed the heterotrait-monotrait ratio (HTMT), which compares the correlation between indicators of different constructs with the correlation between indicators of the same construct. The closer to 1, the less distinct the two are. The limit is 0.85, or 0.90 when the concepts are close by nature {hair2021:78-79}.'],
  formative: [
    'Na mensuração formativa, o sentido se inverte: os indicadores são as partes que, somadas, compõem o constructo. Como cada um traz um pedaço diferente do conceito, eles não precisam concordar entre si, e as medidas de confiabilidade não se aplicam. A avaliação tem outros três passos: a validade convergente, a colinearidade entre os indicadores e a contribuição de cada um {hair2021:92}.',
    'In formative measurement, the direction is reversed: the indicators are the parts that, together, make up the construct. As each one brings a different piece of the concept, they do not need to agree with each other, and the reliability measures do not apply. The assessment has three other steps: convergent validity, collinearity among the indicators and the contribution of each one {hair2021:92}.'],
  redundancy: [
    'A validade convergente de um constructo formativo é examinada pela análise de redundância, proposta por [chin1998]. O constructo é ligado a uma pergunta geral que resume o mesmo conceito. Se as partes cobrem o conceito inteiro, os dois devem andar juntos, com um caminho de cerca de 0,70 ou mais {hair2021:92-93}.',
    'The convergent validity of a formative construct is examined by redundancy analysis, proposed by [chin1998]. The construct is linked to a global question that summarizes the same concept. If the parts cover the whole concept, the two should move together, with a path of about 0.70 or more {hair2021:92-93}.'],
  vif: [
    'A colinearidade ocorre quando duas variáveis usadas para explicar a mesma coisa trazem quase a mesma informação. O cálculo não consegue separar a parte de cada uma, e os coeficientes ficam instáveis, às vezes com o sinal trocado. O fator de inflação da variância (VIF), nome difundido por [marquardt1970], mede quanto essa repetição aumenta a incerteza do coeficiente. O valor 1 indica nenhuma repetição; abaixo de 3 não há problema, entre 3 e 5 ele costuma ser tolerável, e a partir de 5 é crítico {hair2021:93, 96}.',
    'Collinearity occurs when two variables used to explain the same thing carry almost the same information. The calculation cannot separate the share of each one, and the coefficients become unstable, sometimes with the sign reversed. The variance inflation factor (VIF), a name popularized by [marquardt1970], measures how much this repetition increases the uncertainty of the coefficient. A value of 1 indicates no repetition; below 3 there is no problem, between 3 and 5 it is usually tolerable, and from 5 up it is critical {hair2021:93, 96}.'],
  weight: [
    'O peso mostra a importância relativa de cada indicador na composição do constructo, descontados os outros. Um peso não significativo não condena o indicador: ele pode contribuir pouco além dos demais e, ainda assim, ter relação forte com o constructo, o que a carga revela. Por isso, um indicador com carga significativa e de 0,50 ou mais costuma ser mantido, já que retirá-lo pode deixar de fora uma parte do conceito {hair2021:94-96}.',
    'The weight shows the relative importance of each indicator in making up the construct, net of the others. A weight that is not significant does not condemn the indicator: it may contribute little beyond the others and still be strongly related to the construct, which the loading reveals. For this reason, an indicator with a significant loading of 0.50 or more is usually kept, since removing it may leave out part of the concept {hair2021:94-96}.'],
  // ------------------------------------------------------------ estrutural
  structural: [
    'Com as medidas avaliadas, o exame passa às relações entre os constructos, que respondem às perguntas da pesquisa. A sequência também é fixa: primeiro se verifica se os preditores repetem informação; depois, se cada relação existe e que tamanho tem; em seguida, quanto o modelo explica; por fim, se ele prevê casos novos {hair2021:116}.',
    'With the measures assessed, the examination moves on to the relationships between the constructs, which answer the research questions. The sequence is also fixed: first, whether the predictors repeat information; then, whether each relationship exists and how large it is; next, how much the model explains; finally, whether it predicts new cases {hair2021:116}.'],
  path: [
    'A ideia de representar relações por setas e medir a força de cada uma vem dos coeficientes de caminho de [wright1934]. O coeficiente (β) mostra quanto o constructo de chegada muda, em desvios-padrão, quando o de partida aumenta um desvio-padrão e os demais preditores ficam iguais. Vai, em geral, de −1 a +1: o sinal dá a direção, e a distância do zero, a força {hair2021:118}.',
    'The idea of representing relationships by arrows and measuring the strength of each one comes from the path coefficients of [wright1934]. The coefficient (β) shows how much the target construct changes, in standard deviations, when the source construct increases by one standard deviation and the other predictors stay the same. It usually ranges from −1 to +1: the sign gives the direction, and the distance from zero, the strength {hair2021:118}.'],
  r2: [
    'O coeficiente de determinação (R²) responde a outra pergunta: juntos, quanto os preditores explicam de cada constructo de resultado. Também tem raiz nos trabalhos de [wright1934], em que o quadrado da correlação mede a parte da variação que se consegue determinar. Vai de 0 a 1, e um R² de 0,40 significa que 40% das diferenças entre os casos são explicadas pelo modelo; o restante se deve a fatores que ficaram de fora. Como referência geral, 0,25 é fraco, 0,50 é moderado e 0,75 é substancial, mas o que conta como alto depende da área, e o valor tende a subir a cada preditor acrescentado {hair2021:118-119}.',
    'The coefficient of determination (R²) answers another question: how much the predictors, together, explain of each outcome construct. It also has roots in the work of [wright1934], in which the squared correlation measures the share of the variation that can be determined. It ranges from 0 to 1, and an R² of 0.40 means that 40% of the differences between the cases are explained by the model; the rest is due to factors that were left out. As a general reference, 0.25 is weak, 0.50 is moderate and 0.75 is substantial, but what counts as high depends on the field, and the value tends to rise with each predictor added {hair2021:118-119}.'],
  f2: [
    'O tamanho do efeito (f²), descrito por [cohen1988], detalha o R² por preditor: compara a explicação do modelo com e sem aquele preditor. A partir de 0,02 o efeito é pequeno, de 0,15, médio, e de 0,35, grande. Ele complementa o valor-p, que diz se há efeito, mas não se ele importa.',
    'The effect size (f²), described by [cohen1988], breaks the R² down by predictor: it compares the explanation of the model with and without that predictor. From 0.02 up the effect is small, from 0.15, medium, and from 0.35, large. It complements the p-value, which tells whether there is an effect but not whether it matters.'],
  predict: [
    'Explicar os dados que já se tem é diferente de prever casos novos. O R² mede só a primeira capacidade, pois usa os mesmos casos para montar e para avaliar o modelo {hair2021:119}. A alternativa, estudada por [stone1974] e [geisser1974], é separar parte dos dados e testar o modelo no que ficou de fora. O PLSpredict, criado por [shmueli2016], leva essa ideia ao PLS-SEM: divide a amostra em grupos e, a cada rodada, prevê um deles com o modelo estimado nos outros.',
    'Explaining the data at hand is different from predicting new cases. The R² measures only the first ability, since it uses the same cases to build and to evaluate the model {hair2021:119}. The alternative, studied by [stone1974] and [geisser1974], is to set part of the data aside and test the model on what was left out. PLSpredict, created by [shmueli2016], brings this idea to PLS-SEM: it splits the sample into groups and, at each round, predicts one of them with the model estimated on the others.'],
  q2: [
    'O resultado passa por duas comparações. O Q²predict positivo indica que o modelo erra menos do que se usasse sempre a média. Depois, o erro de cada indicador é comparado com o de uma regressão linear que usa diretamente os indicadores: quando o modelo erra menos em todos, o poder preditivo é alto; na metade ou mais, médio; na minoria, baixo; em nenhum, não há poder preditivo {shmueli2019}.',
    'The result goes through two comparisons. A positive Q²predict indicates that the model errs less than always using the mean. Then the error of each indicator is compared with that of a linear regression that uses the indicators directly: when the model errs less in all of them, predictive power is high; in half or more, medium; in a minority, low; in none, there is no predictive power {shmueli2019}.'],
  mediation: [
    'A mediação procura o mecanismo de uma relação: um constructo influencia outro por meio de um terceiro, o mediador. O efeito indireto é o produto dos caminhos que passam pelo mediador, e o efeito total é a soma do indireto com o direto {hair2021:140}. O teste clássico, de [baron1986], ainda é muito citado, mas recebeu críticas, e o procedimento recomendado hoje é o de [zhao2010]: verifica-se primeiro se o efeito indireto é significativo e, depois, se o direto também é. Se só o indireto for, a mediação é total; se os dois forem, é parcial {hair2021:141-143}.',
    'Mediation looks for the mechanism of a relationship: one construct influences another through a third, the mediator. The indirect effect is the product of the paths that go through the mediator, and the total effect is the sum of the indirect and the direct ones {hair2021:140}. The classic test, by [baron1986], is still widely cited but has been criticized, and the procedure recommended today is that of [zhao2010]: one first checks whether the indirect effect is significant and then whether the direct one is too. If only the indirect one is, mediation is full; if both are, it is partial {hair2021:141-143}.'],
  moderation: [
    'A moderação trata da condição em que a relação ocorre: a força dela, ou até o sinal, muda conforme o valor de uma terceira variável. [baron1986] fixaram a diferença entre os dois papéis: o mediador explica por que o efeito acontece, e o moderador, quando ou para quem. No modelo, a moderação é representada por um termo de interação, e ela existe quando esse termo é significativo {hair2021:156, 162}.',
    'Moderation concerns the condition under which the relationship occurs: its strength, or even its sign, changes with the value of a third variable. [baron1986] established the difference between the two roles: the mediator explains why the effect happens, and the moderator, when or for whom. In the model, moderation is represented by an interaction term, and it exists when this term is significant {hair2021:156, 162}.'],
  srmr: [
    'O ajuste pergunta se o modelo, como foi desenhado, consegue reproduzir as correlações observadas. O SRMR é a diferença média entre as correlações dos dados e as que o modelo prevê: quanto mais perto de zero, melhor, e até 0,08 a diferença é considerada pequena, limite sugerido por [hu1999]. Essa medida nasceu em outro tipo de modelagem, baseado em covariância. No PLS-SEM, ela se mostrou pouco eficaz para apontar erros no desenho do modelo {hair2021:117} e serve de alerta, sem decidir sozinha {henseler2014}.',
    'Fit asks whether the model, as drawn, is able to reproduce the observed correlations. The SRMR is the average difference between the correlations in the data and those the model predicts: the closer to zero, the better, and up to 0.08 the difference is considered small, a limit suggested by [hu1999]. This measure was born in another type of modeling, based on covariance. In PLS-SEM, it proved to be of little use for pointing out errors in the design of the model {hair2021:117} and serves as a warning, without deciding by itself {henseler2014}.'],
  bias: [
    'Quando a mesma pessoa responde a tudo, no mesmo questionário e no mesmo momento, parte da relação entre os constructos pode vir do modo de responder, e não dos conceitos. É o chamado viés do método comum {podsakoff2003}. [kock2015] propôs um teste simples: calcular o VIF de cada constructo em relação a todos os outros. Valores acima de 3,3 sugerem que algo em comum, como o próprio questionário, infla as relações.',
    'When the same person answers everything, in the same questionnaire and at the same moment, part of the relationship between the constructs may come from the way of answering and not from the concepts. This is known as common method bias {podsakoff2003}. [kock2015] proposed a simple test: calculating the VIF of each construct in relation to all the others. Values above 3.3 suggest that something in common, such as the questionnaire itself, inflates the relationships.'],
  // ------------------------------------------------------------ comparação de médias
  ttest: [
    'O teste t nasceu com [student1908], pseudônimo de William Gosset, para tirar conclusões de amostras pequenas: ele compara a diferença entre as médias com a oscilação que se esperaria do acaso. A versão de [welch1947], usada aqui, dispensa a exigência de que os dois grupos variem do mesmo modo.',
    'The t-test was born with [student1908], the pen name of William Gosset, to draw conclusions from small samples: it compares the difference between the means with the fluctuation expected from chance. The version by [welch1947], used here, does away with the requirement that both groups vary in the same way.'],
  anova: [
    'A análise de variância (ANOVA), difundida por [fisher1925], compara três ou mais grupos de uma vez. Ela confronta a variação entre as médias dos grupos com a variação dentro deles: se a primeira for bem maior, alguma média difere das outras. Um só teste evita o erro de fazer muitas comparações duas a duas, em que alguma acabaria significativa por acaso.',
    'Analysis of variance (ANOVA), popularized by [fisher1925], compares three or more groups at once. It sets the variation between the group means against the variation within the groups: if the former is much larger, some mean differs from the others. A single test avoids the error of making many pairwise comparisons, in which one would end up significant by chance.'],
  welch: [
    'Foi usada a versão de [welch1951], que vale mesmo quando os grupos variam de modo diferente.',
    'The version by [welch1951] was used, which holds even when the groups vary in different ways.'],
  factorial: [
    'A comparação de médias foi feita por análise de variância, difundida por [fisher1925]. Ela separa a variação do resultado em partes, uma para cada fonte considerada, e testa se cada parte é maior do que o acaso produziria. Assim, o efeito de um grupo é lido já descontado o das demais variáveis.',
    'The comparison of means was done by analysis of variance, popularized by [fisher1925]. It splits the variation of the outcome into parts, one for each source considered, and tests whether each part is larger than chance would produce. The effect of a group is thus read net of the other variables.'],
  mann: [
    'O teste de [mann1947] faz a mesma pergunta sem usar os valores, só a ordem das respostas, e por isso resiste a valores extremos e a escalas curtas. Quando os dois testes concordam, a conclusão fica mais segura.',
    'The test by [mann1947] asks the same question without using the values, only the order of the answers, and therefore withstands extreme values and short scales. When both tests agree, the conclusion is safer.'],
  kruskal: [
    'O teste de [kruskal1952] refaz a comparação só com a ordem das respostas, e por isso resiste a valores extremos e a escalas curtas. Quando os dois testes concordam, a conclusão fica mais segura.',
    'The test by [kruskal1952] repeats the comparison using only the order of the answers, and therefore withstands extreme values and short scales. When both tests agree, the conclusion is safer.'],
  bayes: [
    'O fator de Bayes completa a leitura do valor-p: ele diz quantas vezes os dados são mais prováveis se houver efeito do que se não houver, e permite, por isso, também defender a ausência de efeito {kass1995}.',
    'The Bayes factor complements the p-value: it tells how many times more likely the data are if there is an effect than if there is none, and therefore also makes it possible to argue for the absence of an effect {kass1995}.'],
  paired: [
    'O teste t pareado, que vem do trabalho de [student1908], calcula a mudança de cada pessoa e verifica se a mudança média difere de zero.',
    'The paired t-test, which comes from the work of [student1908], calculates the change of each person and checks whether the mean change differs from zero.'],
  wilcoxon: [
    'O teste de [wilcoxon1945] faz a mesma verificação pela ordem das mudanças, sem depender de valores extremos.',
    'The test by [wilcoxon1945] makes the same check by the order of the changes, without depending on extreme values.'],
  moments: [
    'Com várias medidas das mesmas pessoas, a análise de variância de medidas repetidas testa se a média muda em algum momento. Ela supõe que a variação das diferenças seja a mesma entre todos os momentos, o que é raro; a correção de [greenhouse1959] ajusta o valor-p quando isso não ocorre.',
    'With several measures of the same people, repeated measures analysis of variance tests whether the mean changes at any moment. It assumes that the variation of the differences is the same across all moments, which is rare; the correction by [greenhouse1959] adjusts the p-value when this does not hold.'],
  mixed: [
    'A análise separa três perguntas: se houve mudança entre os momentos, se os grupos diferem no geral e, a mais importante, se um grupo mudou mais que o outro, o que aparece na interação.',
    'The analysis separates three questions: whether there was change between the moments, whether the groups differ overall and, most importantly, whether one group changed more than the other, which appears in the interaction.'],
  friedman: [
    'O teste de [friedman1937] confere o resultado usando só a ordem dos valores de cada pessoa.',
    'The test by [friedman1937] checks the result using only the order of the values of each person.'],
  // ------------------------------------------------------------ relações
  pearson: [
    'O coeficiente usado foi o de [pearson1896], que mede o quanto dois valores se aproximam de uma linha reta. Relações em curva podem passar despercebidas, e um caso muito distante pode mudar o número.',
    'The coefficient used was that of [pearson1896], which measures how closely two values follow a straight line. Curved relationships may go unnoticed, and a very distant case may change the number.'],
  spearman: [
    'O coeficiente usado foi o de [spearman1904a], que troca os valores pela posição de cada caso. Por isso, serve a escalas de resposta e capta qualquer relação que só suba ou só desça, mesmo sem formar uma reta.',
    'The coefficient used was that of [spearman1904a], which replaces the values with the rank of each case. It therefore suits response scales and captures any relationship that only rises or only falls, even without forming a straight line.'],
  kendall: [
    'O coeficiente usado foi o tau de [kendall1938], que compara os casos dois a dois e conta em quantos pares as duas variáveis concordam na ordem. Serve bem a amostras pequenas e a escalas com muitos empates.',
    'The coefficient used was the tau of [kendall1938], which compares the cases two by two and counts in how many pairs the two variables agree in order. It works well with small samples and with scales that have many ties.'],
  chisquare: [
    'O teste do qui-quadrado, criado por [pearson1900], compara a contagem de cada combinação com a que apareceria se as duas variáveis não tivessem ligação. Ele diz se há ligação; a força dela é dada pelo V de Cramér, que vai de 0 a 1.',
    'The chi-square test, created by [pearson1900], compares the count of each combination with the one that would appear if the two variables were not linked. It tells whether there is a link; its strength is given by Cramér’s V, which ranges from 0 to 1.'],
  exact: [
    'Quando há poucas pessoas em alguma combinação, a conta do qui-quadrado deixa de ser segura. O teste exato, que vem do trabalho de [fisher1935], calcula a probabilidade diretamente e substitui aquele valor-p.',
    'When there are few people in some combination, the chi-square calculation is no longer safe. The exact test, which comes from the work of [fisher1935], calculates the probability directly and replaces that p-value.'],
  galton: [
    'A regressão tem esse nome por causa de [galton1886], que estudou a altura de pais e filhos e notou que os filhos de pais muito altos tendiam a voltar para perto da média. Hoje, ela traça a reta que melhor resume os dados. O R² diz que parte da variação do resultado essa reta explica, de 0 a 1.',
    'Regression owes its name to [galton1886], who studied the height of parents and children and noticed that the children of very tall parents tended to return closer to the mean. Today, it draws the line that best summarizes the data. The R² tells which share of the variation of the outcome this line explains, from 0 to 1.'],
  logistic: [
    'Quando o resultado tem só dois valores, a reta não serve, pois poderia prever probabilidades abaixo de zero ou acima de um. A regressão logística, difundida por [cox1958], modela a chance de um deles ocorrer. O resultado é uma razão de chances: 1 indica nenhum efeito, acima de 1 a chance aumenta, e abaixo de 1 diminui.',
    'When the outcome has only two values, a straight line does not work, since it could predict probabilities below zero or above one. Logistic regression, popularized by [cox1958], models the odds of one of them occurring. The result is an odds ratio: 1 indicates no effect, above 1 the odds increase, and below 1 they decrease.'],
  ordinal: [
    'Em uma escala de respostas, a distância entre “discordo” e “neutro” pode não ser igual à distância entre “neutro” e “concordo”. A regressão ordinal, no modelo de [mccullagh1980], respeita a ordem sem supor distâncias iguais e estima a chance de a resposta ser mais alta. A razão de chances de 1 indica nenhum efeito.',
    'On a response scale, the distance between “disagree” and “neutral” may not equal the distance between “neutral” and “agree”. Ordinal regression, in the model by [mccullagh1980], respects the order without assuming equal distances and estimates the odds of a higher answer. An odds ratio of 1 indicates no effect.'],
  multinomial: [
    'Quando o resultado é uma categoria sem ordem, a regressão multinomial compara cada categoria com uma de referência e estima quanto cada variável muda a chance de cair em uma ou na outra. É uma extensão da regressão logística, e a razão de chances tem a mesma leitura: 1 indica nenhum efeito.',
    'When the outcome is a category without order, multinomial regression compares each category with a reference one and estimates how much each variable changes the odds of falling into one or the other. It extends logistic regression, and the odds ratio is read in the same way: 1 indicates no effect.'],
  count: [
    'Contagens não podem ser negativas e costumam se acumular perto do zero, o que a regressão comum ignora. O modelo para contagens faz parte da família dos modelos lineares generalizados, de [nelder1972], e o resultado é uma razão: 1,20 significa uma contagem 20% maior a cada unidade da variável.',
    'Counts cannot be negative and usually pile up near zero, which ordinary regression ignores. The model for counts belongs to the family of generalized linear models, by [nelder1972], and the result is a ratio: 1.20 means a count 20% higher for each unit of the variable.'],
  // ------------------------------------------------------------ escalas
  omega: [
    'O ômega responde à mesma pergunta que o alfa, mas aceita que cada pergunta tenha uma força própria, e por isso costuma ser preferido {mcneish2018}. Os dois verificam a coerência entre as perguntas; saber se elas formam um ou mais grupos é tarefa da análise fatorial.',
    'Omega answers the same question as alpha but accepts that each question has its own strength, and is therefore usually preferred {mcneish2018}. Both check the consistency among the questions; finding out whether they form one or more groups is the task of factor analysis.'],
  factors: [
    'A técnica começou com [spearman1904b], que buscava explicar por que notas em matérias diferentes andavam juntas e supôs uma capacidade geral por trás delas. A lógica continua a mesma: se várias perguntas sobem e descem juntas, talvez haja um fator comum que as explique.',
    'The technique began with [spearman1904b], who sought to explain why grades in different subjects moved together and assumed a general ability behind them. The logic remains the same: if several questions rise and fall together, there may be a common factor that explains them.'],
  adequacy: [
    'Antes de procurar fatores, dois testes dizem se a análise fatorial cabe nesses dados. A medida de Kaiser-Meyer-Olkin (KMO), na forma de [kaiser1974], verifica se as perguntas têm o bastante em comum: vai de 0 a 1, e abaixo de 0,50 a análise não se justifica. O teste de esfericidade de [bartlett1950] verifica se existe alguma correlação a explicar: com valor-p abaixo de 0,05, existe.',
    'Before looking for factors, two tests tell whether factor analysis suits these data. The Kaiser-Meyer-Olkin measure (KMO), in the form given by [kaiser1974], checks whether the questions have enough in common: it ranges from 0 to 1, and below 0.50 the analysis is not justified. The sphericity test by [bartlett1950] checks whether there is any correlation to explain: with a p-value below .05, there is.'],
  parallel: [
    'O número de fatores foi sugerido pela análise paralela de [horn1965], que só mantém um fator quando ele explica mais do que explicaria em dados sorteados.',
    'The number of factors was suggested by the parallel analysis of [horn1965], which keeps a factor only when it explains more than it would in random data.'],
  graded: [
    'O modelo usado foi o de resposta graduada, de [samejima1969], próprio para escalas com várias opções ordenadas. A discriminação diz o quanto a pergunta separa quem tem mais de quem tem menos do que se mede; os limites, em que nível a pessoa passa de uma resposta para a seguinte.',
    'The model used was the graded response model, by [samejima1969], made for scales with several ordered options. Discrimination tells how well the question separates those who have more from those who have less of what is measured; the thresholds, at which level a person moves from one answer to the next.'],
  binary: [
    'Foi usado o modelo de dois parâmetros, próprio para respostas de dois valores. A discriminação diz o quanto a pergunta separa quem tem mais de quem tem menos do que se mede; a dificuldade, em que nível a pessoa tem 50% de chance de dar a resposta mais alta {baker2001}.',
    'The two-parameter model was used, made for answers with two values. Discrimination tells how well the question separates those who have more from those who have less of what is measured; difficulty, at which level a person has a 50% chance of giving the higher answer {baker2001}.'],
  dif: [
    'O procedimento segue [swaminathan1990]: a resposta é explicada pela pontuação total e, depois, também pelo grupo. Se o grupo ainda acrescenta explicação, a pergunta é lida de modo diferente por ele.',
    'The procedure follows [swaminathan1990]: the answer is explained by the total score and then also by the group. If the group still adds explanation, the question is read differently by it.'],
  // ------------------------------------------------------------ grupos e pessoas
  classes: [
    'A análise de classes latentes foi sistematizada por [lazarsfeld1968] para respostas em categorias. A suposição é que as respostas se parecem porque as pessoas pertencem a tipos que não foram observados; conhecido o tipo, uma resposta já não ajuda a adivinhar a outra.',
    'Latent class analysis was systematized by [lazarsfeld1968] for categorical answers. The assumption is that answers resemble each other because people belong to types that were not observed; once the type is known, one answer no longer helps guess the other.'],
  profiles: [
    'A análise de perfis latentes supõe que os dados são a mistura de alguns grupos, cada um com as suas médias, e estima quantos são e quem está em cada um {scrucca2016}. Cada pessoa recebe uma probabilidade de pertencer a cada perfil, em vez de uma classificação sem margem de dúvida.',
    'Latent profile analysis assumes that the data are a mixture of a few groups, each with its own means, and estimates how many there are and who is in each one {scrucca2016}. Each person receives a probability of belonging to each profile, instead of a classification with no margin of doubt.'],
  linear: [
    'O método foi criado por [fisher1936], que o usou para distinguir espécies de flores pelas medidas das pétalas e sépalas.',
    'The method was created by [fisher1936], who used it to tell species of flowers apart by the measures of their petals and sepals.'],
  canonical: [
    'O método foi criado por [hotelling1936] para resumir, em poucos números, a relação entre dois conjuntos inteiros de variáveis.',
    'The method was created by [hotelling1936] to summarize, in a few numbers, the relationship between two whole sets of variables.'],
  propensity: [
    'A base é o escore de propensão, proposto por [rosenbaum1983]: a probabilidade de cada caso ter a condição estudada, dadas as suas características. Comparar casos com escores próximos imita, em parte, um sorteio, embora só equilibre o que foi medido.',
    'The basis is the propensity score, proposed by [rosenbaum1983]: the probability of each case having the condition studied, given its characteristics. Comparing cases with close scores partly imitates a random draw, although it only balances what was measured.'],
  difference: [
    'O ponto de apoio é a suposição de tendências paralelas: sem a intervenção, os dois grupos teriam mudado do mesmo modo {angrist2009}. O efeito é o que a mudança de um excede a do outro.',
    'It rests on the assumption of parallel trends: without the intervention, both groups would have changed in the same way {angrist2009}. The effect is how much the change in one exceeds that in the other.'],
  multilevel: [
    'Os modelos com efeitos aleatórios foram consolidados por [laird1982]. Cada grupo recebe o próprio ponto de partida, e a correlação intraclasse (ICC) diz que parte da variação total está entre os grupos. Ignorar essa parte faria a amostra parecer maior do que é e daria certeza demais aos resultados.',
    'Models with random effects were consolidated by [laird1982]. Each group has its own starting point, and the intraclass correlation (ICC) tells which share of the total variation lies between the groups. Ignoring this share would make the sample look larger than it is and give too much certainty to the results.'],
  // ------------------------------------------------------------ redes
  network: [
    'A abordagem de redes vê um fenômeno como um conjunto de elementos que se influenciam, em vez de sinais de uma causa escondida {epskamp2018a}.',
    'The network approach sees a phenomenon as a set of elements that influence each other, instead of signs of a hidden cause {epskamp2018a}.'],
  glasso: [
    'As ligações são correlações parciais, calculadas com o lasso gráfico de [friedman2008], que leva a zero as mais fracas para que só restem as que os dados sustentam.',
    'The links are partial correlations, calculated with the graphical lasso by [friedman2008], which sets the weakest ones to zero so that only those supported by the data remain.'],
  ising: [
    'Como as respostas têm dois valores, as ligações vêm do modelo de Ising, na forma proposta por [vanborkulo2014], que leva a zero as mais fracas para que só restem as que os dados sustentam.',
    'As the answers have two values, the links come from the Ising model, in the form proposed by [vanborkulo2014], which sets the weakest ones to zero so that only those supported by the data remain.'],
  stable: [
    'Como a ordem das perguntas mais centrais pode mudar de uma amostra para outra, a estabilidade é testada retirando parte dos casos e refazendo a rede {epskamp2018b}. Só uma ordem estável pode ser interpretada.',
    'As the order of the most central questions may change from one sample to another, stability is tested by removing part of the cases and rebuilding the network {epskamp2018b}. Only a stable order can be interpreted.'],
  networks: [
    'O teste de comparação de redes foi proposto por [vanborkulo2022]. Ele compara a estrutura inteira e a força total antes de olhar cada ligação, o que reduz o risco de tomar por diferença uma oscilação qualquer.',
    'The network comparison test was proposed by [vanborkulo2022]. It compares the whole structure and the overall strength before looking at each link, which reduces the risk of taking any fluctuation for a difference.'],
  // ------------------------------------------------------------ mecanismos
  indirect: [
    'A distinção entre mediador e moderador é de [baron1986]. O efeito indireto é o produto dos caminhos que passam pelo mediador, e a forma atual de testá-lo é o bootstrapping, recomendado por [preacher2008].',
    'The distinction between mediator and moderator is by [baron1986]. The indirect effect is the product of the paths that go through the mediator, and the current way of testing it is bootstrapping, recommended by [preacher2008].'],
  condition: [
    'A distinção entre mediador e moderador é de [baron1986]: o mediador explica por que um efeito acontece, e o moderador, quando ou para quem. A moderação é testada pelo produto das duas variáveis na regressão.',
    'The distinction between mediator and moderator is by [baron1986]: the mediator explains why an effect happens, and the moderator, when or for whom. Moderation is tested by the product of the two variables in the regression.'],
  surface: [
    'O método foi defendido por [edwards1993] no lugar da simples subtração entre duas notas, que esconde se a diferença vem de uma ou da outra.',
    'The method was advocated by [edwards1993] in place of simply subtracting two scores, which hides whether the difference comes from one or the other.'],
  dyads: [
    'O modelo de interdependência entre ator e parceiro é descrito por [cook2005]. O efeito do ator é o da própria pessoa sobre si; o do parceiro, o da outra pessoa sobre ela.',
    'The actor-partner interdependence model is described by [cook2005]. The actor effect is that of the person on themselves; the partner effect, that of the other person on them.'],
  // ------------------------------------------------------------ tempo
  growth: [
    'São estimados dois valores para cada pessoa: o ponto de partida e a inclinação. São precisos ao menos três momentos, porque com dois não se distingue mudança de erro de medida {curran2010}.',
    'Two values are estimated for each person: the starting point and the slope. At least three moments are needed, because with two, change cannot be told apart from measurement error {curran2010}.'],
  panel: [
    'O painel com efeitos cruzados olha qual variável vem antes. [hamaker2015] mostraram que é preciso separar as diferenças estáveis entre as pessoas das mudanças de cada uma, pois a mistura das duas pode inverter a conclusão.',
    'The cross-lagged panel looks at which variable comes first. [hamaker2015] showed that stable differences between people must be separated from the changes within each one, because mixing the two may reverse the conclusion.'],
  invariance: [
    'A sequência de testes segue a lógica de [meredith1993]: primeiro a mesma estrutura, depois as mesmas cargas, e por fim os mesmos pontos de partida das respostas. As cargas iguais permitem comparar relações, e os pontos de partida iguais, comparar médias.',
    'The sequence of tests follows the logic of [meredith1993]: first the same structure, then the same loadings, and finally the same starting points of the answers. Equal loadings allow relationships to be compared, and equal starting points, means.'],
  series: [
    'A inclinação de [sen1968] mede a mudança típica por passo sem se abalar com valores distantes. A previsão usa a suavização exponencial, na forma de [winters1960], que dá mais peso ao que é recente.',
    'The slope by [sen1968] measures the typical change per step without being shaken by distant values. The forecast uses exponential smoothing, in the form given by [winters1960], which gives more weight to what is recent.'],
  survival: [
    'A curva de [kaplan1958] mostra que parte dos casos ainda não passou pelo acontecimento a cada momento. Quem saiu do estudo antes disso conta até onde foi observado, em vez de ser descartado.',
    'The curve by [kaplan1958] shows which share of the cases has not yet gone through the event at each moment. Those who left the study before that count for as long as they were observed, instead of being discarded.'],
  hazard: [
    'A regressão de [cox1972] estima o efeito de cada variável sobre o ritmo do acontecimento, sem precisar supor que forma a curva tem.',
    'The regression by [cox1972] estimates the effect of each variable on the pace of the event, without having to assume the shape of the curve.'],
  // ------------------------------------------------------------ concordância e clínica
  kappa: [
    'O kappa, criado por [cohen1960], existe porque dois avaliadores que respondessem ao acaso também coincidiriam algumas vezes. Ele desconta essa parte: 0 equivale ao acaso, e 1, à concordância total.',
    'Kappa, created by [cohen1960], exists because two raters answering at random would also coincide some of the time. It takes this share out: 0 equals chance, and 1, full agreement.'],
  weighted: [
    'Na forma ponderada do kappa {cohen1968}, discordar por pouco pesa menos do que discordar por muito.',
    'In the weighted form of kappa {cohen1968}, disagreeing by a little weighs less than disagreeing by a lot.'],
  fleiss: [
    'Com mais de dois avaliadores, foi usada a forma de Fleiss, que estende o kappa ao grupo inteiro.',
    'With more than two raters, the Fleiss form was used, which extends kappa to the whole group.'],
  icc: [
    'O coeficiente de correlação intraclasse (ICC), nas formas organizadas por [shrout1979], diz que parte da variação das notas vem dos casos avaliados, e não dos avaliadores ou do erro. Perto de 1, os avaliadores são quase intercambiáveis.',
    'The intraclass correlation coefficient (ICC), in the forms organized by [shrout1979], tells which share of the variation in the scores comes from the cases rated and not from the raters or from error. Close to 1, the raters are almost interchangeable.'],
  bland: [
    'O gráfico de [bland1986] completa a leitura: em vez de um só número, mostra o tamanho das diferenças entre as duas medidas, na unidade original, e se elas crescem com o valor medido.',
    'The plot by [bland1986] completes the reading: instead of a single number, it shows the size of the differences between the two measures, in the original unit, and whether they grow with the value measured.'],
  roc: [
    'A área sob a curva tem uma leitura simples, mostrada por [hanley1982]: é a chance de uma pessoa com a condição, sorteada ao acaso, ter pontuação mais indicativa que uma sem a condição.',
    'The area under the curve has a simple reading, shown by [hanley1982]: it is the chance that a randomly drawn person with the condition has a more indicative score than one without it.'],
  youden: [
    'O ponto de corte foi escolhido pelo índice de [youden1950], que busca o maior acerto somado nos dois grupos.',
    'The cutoff was chosen by the index of [youden1950], which seeks the highest combined accuracy in the two groups.'],
  meta: [
    'O termo é de [glass1976], que o definiu como a análise das análises. O modelo de efeitos aleatórios admite que o efeito verdadeiro mude de um estudo para outro, e o I², de [higgins2003], mostra que parte das diferenças vai além do acaso.',
    'The term is by [glass1976], who defined it as the analysis of analyses. The random-effects model accepts that the true effect changes from one study to another, and the I², by [higgins2003], shows which share of the differences goes beyond chance.'],
  // ------------------------------------------------------------ exame dos dados
  little: [
    'O teste de [little1988] verifica se as respostas em branco surgem ao acaso. Quando surgem, preencher ou retirar casos pesa pouco; quando seguem um padrão, a perda pode distorcer os resultados.',
    'The test by [little1988] checks whether the blank answers arise at random. When they do, filling them in or removing cases matters little; when they follow a pattern, the loss may distort the results.'],
  mardia: [
    'O teste de [mardia1970] verifica se o conjunto das variáveis segue a curva normal, como parte dos métodos exige.',
    'The test by [mardia1970] checks whether the variables as a set follow the normal curve, as some methods require.'],
  // ------------------------------------------------------------ análises do modelo
  exact2: [
    'O teste foi levado ao PLS-SEM por [dijkstra2015a]. Aqui, o desejado é um valor-p alto: ele indica que a diferença entre o modelo e os dados cabe no acaso.',
    'The test was brought to PLS-SEM by [dijkstra2015a]. Here, a high p-value is what is wanted: it indicates that the difference between the model and the data fits within chance.'],
  tetrads: [
    'A análise de tétrades foi adaptada ao PLS-SEM por [gudergan2008]. Uma tétrade é a diferença entre dois produtos de covariâncias de quatro indicadores; se todos refletem a mesma causa, ela deve ser zero.',
    'Tetrad analysis was adapted to PLS-SEM by [gudergan2008]. A tetrad is the difference between two products of covariances of four indicators; if they all reflect the same cause, it should be zero.'],
  copula: [
    'O método é de [park2012] e tem a vantagem de não exigir uma variável extra, chamada instrumento, difícil de obter. Em troca, ele precisa que o constructo de origem não siga a curva normal.',
    'The method is by [park2012] and has the advantage of not requiring an extra variable, called an instrument, which is hard to obtain. In exchange, it needs the source construct not to follow the normal curve.'],
  mediatorGain: [
    'A questão foi trabalhada por [danks2021]: um mediador pode ser significativo na amostra e, mesmo assim, não ajudar a prever casos novos.',
    'The question was worked on by [danks2021]: a mediator may be significant in the sample and still not help predict new cases.'],
  pos: [
    'O método, chamado PLS-POS, foi proposto por [becker2013] e considera tanto as diferenças nos caminhos quanto na mensuração. Os casos trocam de grupo enquanto a troca melhorar a explicação.',
    'The method, called PLS-POS, was proposed by [becker2013] and considers differences both in the paths and in the measurement. The cases change groups as long as the change improves the explanation.'],
  tree: [
    'O método, descrito por [lamberti2016], monta uma árvore: a cada passo, procura a característica que mais separa os casos em grupos com caminhos diferentes e divide a amostra por ela.',
    'The method, described by [lamberti2016], builds a tree: at each step, it looks for the characteristic that best separates the cases into groups with different paths and splits the sample by it.'],
  fimix: [
    'O método foi levado ao PLS por [hahn2002]. Ele supõe que a amostra é a mistura de alguns segmentos e calcula, para cada caso, a probabilidade de pertencer a cada um.',
    'The method was brought to PLS by [hahn2002]. It assumes that the sample is a mixture of a few segments and calculates, for each case, the probability of belonging to each one.'],
  square: [
    'A curva é testada com o acréscimo do quadrado do constructo de origem. Se esse termo for significativo e negativo, a linha se curva para baixo, e um efeito positivo perde força à medida que o constructo aumenta; se for positivo, ela se curva para cima.',
    'The curve is tested by adding the square of the source construct. If this term is significant and negative, the line bends downwards, and a positive effect loses strength as the construct increases; if positive, it bends upwards.'],
  bic: [
    'O critério principal é o BIC, que premia a explicação e desconta cada preditor a mais; o menor valor vence {hair2021:122}. Assim, um modelo maior só é preferido quando o ganho compensa a complexidade.',
    'The main criterion is the BIC, which rewards explanation and discounts each extra predictor; the lowest value wins {hair2021:122}. A larger model is thus preferred only when the gain makes up for the complexity.'],
  nca: [
    'O método foi criado por [dul2016]. Enquanto o coeficiente de caminho diz o que, em média, aumenta o resultado, esta análise diz o que é indispensável: sem um nível mínimo da condição, nada mais compensa a falta.',
    'The method was created by [dul2016]. While the path coefficient tells what, on average, increases the outcome, this analysis tells what is indispensable: without a minimum level of the condition, nothing else makes up for its absence.'],
  qca: [
    'O método, na forma descrita por [ragin2008], estuda causas que agem em conjunto. A consistência diz com que regularidade a combinação leva ao resultado, e a cobertura, que parte dos casos ela explica.',
    'The method, in the form described by [ragin2008], studies causes that act together. Consistency tells how regularly the combination leads to the outcome, and coverage, which share of the cases it explains.'],
  cbsem: [
    'Esse método foi desenvolvido por [joreskog1970] e deu origem aos primeiros programas de equações estruturais. Ele procura os parâmetros que melhor reproduzem as covariâncias observadas, enquanto o PLS-SEM procura os que mais explicam os resultados.',
    'This method was developed by [joreskog1970] and gave rise to the first structural equation programs. It looks for the parameters that best reproduce the observed covariances, while PLS-SEM looks for those that explain the outcomes the most.'],
  permutation: [
    'A mensuração é comparada pelo procedimento de [henseler2016], feito para o PLS-SEM. A diferença entre os caminhos é testada por permutação, como em [chin2010]: os casos são redistribuídos ao acaso entre os grupos, e a diferença real é comparada com as que o sorteio produz.',
    'The measurement is compared by the procedure of [henseler2016], made for PLS-SEM. The difference between the paths is tested by permutation, as in [chin2010]: the cases are redistributed at random between the groups, and the real difference is compared with those the draw produces.'],
} satisfies Record<string, [pt: string, en: string]>
export type ConceptId = keyof typeof concepts

/** Um conceito só entra quando a expressão aparece na seção: cita-se o teste que foi feito, nunca o que poderia ter sido. */
type Rule = ConceptId | [ConceptId, RegExp]
/** Toda análise tem a sua entrada; a lista vazia declara que não há origem conferida nem indicador a explicar além do guia. */
export const origins: Record<DataAnalysisId | AnalysisId, Rule[]> = {
  describe: [],
  inspect: [['little', /^Little/m], ['mardia', /^Mardia/m]],
  reliability: [['alpha', /^(Alfa de Cronbach|Cronbach's alpha)/m], ['omega', /^(Ômega|McDonald's omega)/m]],
  factor: ['factors', 'adequacy', 'parallel'],
  items: [['graded', /(Limite|Threshold) 1/], ['binary', /^(Dificuldade|Difficulty)$/m]],
  dif: ['dif'],
  compare: [['ttest', /^(Teste t de Welch|Welch's t-test)/m], ['anova', /^(ANOVA de Welch|Welch's ANOVA|ANOVA clássica \(|Classic ANOVA \()/m], ['welch', /^(ANOVA de Welch|Welch's ANOVA)/m], ['factorial', /^(O que faz diferença\?|What makes a difference\?)/m], ['mann', /^Mann-Whitney/m], ['kruskal', /^Kruskal-Wallis/m], ['bayes', /^(Fator de Bayes|Bayes factor)/m]],
  crosstab: ['chisquare', ['exact', /^(Teste exato de Fisher|Fisher's exact test)/m]],
  discriminant: ['linear'],
  types: [['classes', /Como cada tipo responde\?\n(Resposta)\n|How does each type answer\?\n(Answer)\n/], ['profiles', /Como cada tipo responde\?\n(Pergunta)\n|How does each type answer\?\n(Question)\n/]],
  causal: ['propensity'],
  multilevel: ['multilevel'],
  network: ['network', ['ising', /Ising/], ['glasso', /EBICglasso/], 'stable'],
  networks: ['networks'],
  relate: [['pearson', /Pearson/], ['spearman', /Spearman/], ['kendall', /Kendall/], ['bayes', /^(Fator de Bayes|Bayes factor)/m]],
  regression: [['logistic', /regressão logística|[Ll]ogistic regression/], ['ordinal', /regressão ordinal|[Oo]rdinal regression/], ['multinomial', /regressão multinomial|[Mm]ultinomial regression/], ['count', /regressão (de Poisson|binomial negativa)|(Poisson|[Nn]egative binomial) regression/], ['galton', /usada a regressão linear|Linear regression was used/]],
  process: [['indirect', /[Ee]feito indireto|[Ii]ndirect effect/], ['condition', /^(Para quem|For whom)|muda o efeito\?|change the effect\?/m]],
  canonical: ['canonical'],
  surface: ['surface'],
  dyads: ['dyads'],
  repeated: [['paired', /^(Teste t pareado|Paired t-test)/m], ['wilcoxon', /^Wilcoxon/m], ['moments', /Greenhouse-Geisser/], ['mixed', /^(Um grupo mudou mais|Did one group change)/m], ['friedman', /Friedman/], ['bayes', /^(Fator de Bayes|Bayes factor)/m]],
  did: ['difference'],
  growth: ['growth'],
  panel: ['panel'],
  stability: ['invariance'],
  series: ['series'],
  survival: ['survival', ['hazard', /^(Razão de risco|Hazard ratio)$/m]],
  agreement: [['kappa', /[Kk]appa/], ['weighted', /^(Kappa com pesos|Weighted kappa)/m], ['fleiss', /^(Kappa de Fleiss|Fleiss' kappa)/m], ['icc', /ICC/], ['bland', /Bland-Altman/]],
  roc: ['roc', 'youden'],
  meta: ['meta'],
  exactFit: ['exact2'],
  redundancy: ['redundancy'],
  cta: ['tetrads'],
  copula: ['copula'],
  pcm: ['mediatorGain'],
  pos: ['pos'],
  tree: ['tree'],
  fimix: ['fimix'],
  curves: ['square'],
  models: ['bic'],
  nca: ['nca'],
  qca: ['qca'],
  cbsem: ['cbsem'],
  invariance: ['invariance'],
  groups: ['permutation'],
  nested: [],
  simulation: [],
}
/** Os conceitos que a seção pede, pelos títulos, linhas e colunas das tabelas que ela de fato traz. */
export function conceptsOf(id: DataAnalysisId | AnalysisId, x: Section): ConceptId[] {
  const seen = [x.lead, ...x.criteria.map((c) => c.text), ...x.tables.flatMap((tb) => [tb.title ?? '', tb.corner, ...tb.columns, ...tb.rows.map((r) => r.head), tb.note ?? ''])].join('\n')
  return origins[id].flatMap((r) => (typeof r === 'string' ? [r] : r[1].test(seen) ? [r[0]] : []))
}

/** Troca as marcas de citação pelas do relatório. */
export const cited = (text: string, inline: (key: RefKey, page?: string) => string, aside: (key: RefKey, page?: string) => string): string =>
  text.replace(/\[([a-z]+\d{4}[a-z]?)(?::([^\]]+))?\]/g, (_, k: RefKey, p?: string) => inline(k, p)).replace(/\{([a-z]+\d{4}[a-z]?)(?::([^}]+))?\}/g, (_, k: RefKey, p?: string) => aside(k, p))
