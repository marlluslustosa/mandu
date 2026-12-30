import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const Y = [60, 140, 220, 300], M = [100, 180, 260]
const bola = (x, y, c) => `<circle cx="${x}" cy="${y}" r="26" fill="${c}" stroke="#1f5c66" stroke-width="3"/>`
const fios = (x1, a, x2, b) => a.flatMap((p) => b.map((q) => `<line x1="${x1 + 26}" y1="${p}" x2="${x2 - 26}" y2="${q}" stroke="#9fb3b7" stroke-width="2.5"/>`)).join('')
export default {
  titulo: ['Prever com uma rede neural', 'Predict with a neural network'],
  arquivo: ['rede-neural', 'neural-network'],
  exemplos: ['Diabetes (n = 532) e medidas de pinguins (n = 342)', 'Diabetes (n = 532) and penguin measurements (n = 342)'],
  receitas: ['data:neural diabetes', 'data:neural penguins'],
  antes: ['Vídeos 23 e 30', 'Videos 23 and 30'],
  objetivo: ['Treinar uma rede neural pequena no próprio navegador, comparar com a regressão em casos novos e decidir, com o número na mão, se ela vale a pena.', 'Train a small neural network in the browser itself, compare it with regression in new cases and decide, with the number in hand, whether it is worth it.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Inteligência artificial ganha sempre?', 'Does artificial intelligence always win?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Rede neural prevê melhor?', 'Does a neural network predict better?'], ['Parece óbvio que <strong>sim</strong>', 'It seems obvious that it <strong>does</strong>'], ['Vamos <strong>conferir</strong>', 'Let us <strong>check</strong>']),
      falas: [
        ['Rede neural é a base da inteligência artificial de hoje. Então ela deve prever melhor do que a velha regressão, certo?', 'Neural networks are the basis of today’s artificial intelligence. So they must predict better than good old regression, right?', (t) => t.revela(1)],
        ['Nem sempre. Com os dados de uma pesquisa comum, muitas vezes ela empata. Às vezes, perde.', 'Not always. With the data of an ordinary study, it often ties. Sometimes, it loses.'],
        ['O jeito honesto é pôr as duas para disputar. É o que vamos fazer.', 'The honest way is to make the two compete. That is what we are going to do.', (t) => t.revela(2)],
      ] },
    { nome: ['O que é a rede', 'What the network is'], tela: ['cartão: entradas, camada do meio e saída.', 'card: inputs, middle layer and output.'],
      cartao: (t) => d(t.L('Entradas, meio e saída', 'Inputs, middle and output'), 860, 390, `${fios(130, Y, 430, M)}<g data-p="1">${fios(430, M, 730, [180])}${M.map((y) => bola(430, y, '#fbe6cf')).join('')}</g>${Y.map((y) => bola(130, y, '#e4eff0')).join('')}<g data-p="2">${bola(730, 180, '#1f5c66')}</g>${[[130, t.L('o que se sabe', 'what is known')], [430, t.L('combinações', 'combinations')], [730, t.L('previsão', 'prediction')]].map(([x, s]) => `<text x="${x}" y="372" text-anchor="middle" font-size="24" fill="#48646a">${s}</text>`).join('')}`),
      falas: [
        ['À esquerda, o que você sabe de cada pessoa: idade, peso, um exame.', 'On the left, what you know about each person: age, weight, an exam.'],
        ['No meio, os neurônios. Cada um mistura as entradas do seu jeito, e aprende curvas e combinações.', 'In the middle, the neurons. Each one mixes the inputs in its own way, and learns curves and combinations.', (t) => t.revela(1)],
        ['À direita, a previsão. A rede treina ajustando os pesos de cada fio, até errar pouco.', 'On the right, the prediction. The network trains by adjusting the weights of each wire, until it makes few errors.', (t) => t.revela(2)],
      ] },
    { nome: ['Aprender ou decorar', 'Learning or memorizing'], tela: ['cartão: dois alunos antes da prova.', 'card: two students before the exam.'],
      cartao: abre(['Aprender ou decorar?', 'Learning or memorizing?'], ['O aluno que decorou a <strong>lista de exercícios</strong>', 'The student who memorized the <strong>exercise list</strong>'], ['E a prova com <strong>questões novas</strong>', 'And the exam with <strong>new questions</strong>']),
      falas: [
        ['Só que existe um perigo. Pense no aluno que decorou as respostas da lista de exercícios.', 'But there is a danger. Think of the student who memorized the answers of the exercise list.', (t) => t.revela(1)],
        ['Na lista, ele tira dez. Na prova, com questões novas, vai mal. A rede faz igual.', 'On the list, they get full marks. In the exam, with new questions, they do badly. The network does the same.', (t) => t.revela(2)],
        ['Por isso, aqui, ela é sempre avaliada em casos que não viu no treino.', 'That is why, here, it is always assessed on cases it did not see in training.'],
      ] },
    usar([
      ['Você quer <strong>prever</strong>', 'You want to <strong>predict</strong>', 'Use quando o que importa é prever, e não explicar.', 'Use it when what matters is predicting, not explaining.'],
      ['Com <strong>muitos casos</strong>', 'With <strong>many cases</strong>', 'E com muitos casos. A rede tem muitos pesos para ajustar.', 'And with many cases. The network has many weights to adjust.'],
      ['Para hipóteses: <strong>Regressão</strong> ou <strong>PLS-SEM</strong>', 'For hypotheses: <strong>Regression</strong> or <strong>PLS-SEM</strong>', 'Para testar hipóteses, use a regressão ou o PLS-SEM.', 'To test hypotheses, use regression or PLS-SEM.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do diabetes; Mais opções.', 'diabetes example; More options.'],
      falas: [
        ['O exemplo tem 532 mulheres. Queremos prever quem tem diabetes a partir de sete informações simples.', 'The example has 532 women. We want to predict who has diabetes from seven simple pieces of information.', async (t) => { await t.receita('data:neural diabetes'); await t.aponta(t.campo(0).locator('select')) }],
        ['Em Mais opções, a rede tem 5 neurônios no meio. É pequena, de propósito.', 'Under More options, the network has 5 neurons in the middle. It is small, on purpose.', async (t) => { await t.mais(); await t.aponta(t.campo(3).locator('input')) }],
        ['A penalização dos pesos é o freio. Ela impede a rede de decorar.', 'The weight penalty is the brake. It keeps the network from memorizing.', (t) => t.aponta(t.campo(2).locator('select'))],
        ['Iniciar. O treino acontece aqui mesmo, no seu computador, em poucos segundos. Os dados não saem dele.', 'Start. The training happens right here, on your computer, in a few seconds. The data do not leave it.', (t) => t.inicia()],
      ] },
    { nome: ['Quem ganhou?', 'Who won?'], tela: ['tabela A rede prevê melhor do que a regressão?', 'Does the network predict better than regression? table.'], segue: true,
      falas: [
        ['E o placar? A rede acertou 75,0% dos casos que não viu. A regressão, 78,2%.', 'And the score? The network got 75.0% of the cases it had not seen right. Regression, 78.2%.', (t) => t.ve([0, 0, 1], [0, 1, 1])],
        ['A regressão ganhou. Na área sob a curva, também: 0,853 contra 0,816.', 'Regression won. In the area under the curve, too: 0.853 against 0.816.', (t) => t.ve([0, 1, 3], [0, 0, 3])],
        ['E o recado da ferramenta é direto: fique com a regressão, que também explica.', 'And the message from the tool is direct: stay with regression, which also explains.', (t) => t.conselho(0)],
      ] },
    { nome: ['Olha ela decorando', 'See it memorizing'], tela: ['abrir Como a rede foi montada.', 'open How the network was built.'], segue: true,
      falas: [
        ['Quer ver a rede decorando? Nos próprios casos do treino, ela acerta 82,0%.', 'Want to see the network memorizing? In the training cases themselves, it gets 82.0% right.', async (t) => { await t.dobra(0); await t.ve([2, 4, 1]) }],
        ['Nos casos novos, 75,0%. Essa diferença é a parte decorada. Se alguém lhe mostrar só o primeiro número, desconfie.', 'In new cases, 75.0%. That difference is the memorized part. If someone shows you only the first number, be suspicious.', (t) => t.ve([0, 0, 1])],
      ] },
    { nome: ['Onde ela erra', 'Where it is wrong'], tela: ['tabela Onde a rede acerta e onde erra?', 'Where is the network right and where is it wrong? table.'], segue: true,
      falas: [
        ['E veja onde ela erra. De quem não tem diabetes, acerta 84,8%.', 'And see where it is wrong. Of those without diabetes, it gets 84.8% right.', (t) => t.ve([1, 0, 3])],
        ['De quem tem, só 55,4%. Deixou passar 79 mulheres com a doença.', 'Of those with it, only 55.4%. It missed 79 women with the disease.', (t) => t.ve([1, 1, 3], [1, 1, 1])],
        ['Em saúde, esse erro custa caro. O acerto geral, sozinho, esconde isso.', 'In health, this error is costly. The overall hits, on their own, hide it.'],
      ] },
    { nome: ['O que pesou na previsão', 'What weighed in the prediction'], tela: ['gráfico Quanto o acerto cai sem cada coluna.', 'How much the hits fall without each column chart.'], segue: true,
      falas: [
        ['A rede não mostra coeficientes. Então a ferramenta faz um teste: embaralha uma coluna e vê quanto o acerto cai.', 'The network does not show coefficients. So the tool runs a test: it shuffles one column and sees how much the hits fall.', (t) => t.aponta(t.fig(0))],
        ['Sem a glicose, cai 9,3 pontos. É de longe a mais importante. A idade vem depois, com 3,2.', 'Without glucose, they fall 9.3 points. It is by far the most important. Age comes next, with 3.2.'],
        ['Mas isso diz quanto a coluna ajuda, e não se ela aumenta ou diminui o risco. E, claro, não prova causa.', 'But that says how much the column helps, not whether it raises or lowers the risk. And, of course, it does not prove cause.', (t) => t.conselho(1)],
      ] },
    { nome: ['Um empate', 'A tie'], tela: ['relatório dos pinguins.', 'penguins report.'], segue: true,
      falas: [
        ['Segundo exemplo: reconhecer a espécie de um pinguim por quatro medidas do corpo.', 'Second example: recognizing the species of a penguin from four body measurements.', (t) => t.outra('data:neural penguins')],
        ['A rede acerta 99,1%. Impressionante! Mas a regressão acerta 98,8%.', 'The network gets 99.1% right. Impressive! But regression gets 98.8%.', (t) => t.ve([0, 0, 1], [0, 1, 1])],
        ['É um empate. O mérito é das medidas, que já separam bem as espécies, e não da rede.', 'It is a tie. The credit goes to the measurements, which already separate the species well, not to the network.', (t) => t.conselho(0)],
      ] },
    relatar([
      ['O <strong>tamanho</strong> da rede e a penalização', 'The <strong>size</strong> of the network and the penalty', 'No artigo, diga quantos neurônios a rede tem, a penalização e a semente.', 'In the paper, say how many neurons the network has, the penalty and the seed.'],
      ['O acerto em <strong>casos novos</strong>', 'The hits in <strong>new cases</strong>', 'Dê o acerto em casos novos, e não o do treino.', 'Give the hits in new cases, not those in training.'],
      ['O da <strong>regressão</strong>, ao lado', 'Those of <strong>regression</strong>, next to it', 'E ponha o da regressão ao lado. Sem comparação, 99% não quer dizer nada.', 'And put those of regression next to it. Without a comparison, 99% means nothing.'],
    ]),
    enganos([
      ['Escolher a rede porque é <strong>moderna</strong>', 'Choosing the network because it is <strong>modern</strong>', 'Erro comum: escolher a rede porque é moderna, sem comparar com nada.', 'A common mistake: choosing the network because it is modern, without comparing it with anything.'],
      ['Aumentar os neurônios até <strong>acertar tudo</strong>', 'Adding neurons until it <strong>gets everything right</strong>', 'Outro: aumentar os neurônios até acertar tudo no treino. Ela só decorou melhor.', 'Another: adding neurons until it gets everything right in training. It only memorized better.'],
    ]),
    guardar([
      ['Serve para <strong>prever</strong>', 'It is for <strong>predicting</strong>', 'Para guardar. A rede serve para prever, e não para testar hipóteses.', 'To remember. The network is for predicting, not for testing hypotheses.'],
      ['Só valem os <strong>casos novos</strong>', 'Only <strong>new cases</strong> count', 'Só vale o acerto em casos novos.', 'Only the hits in new cases count.'],
      ['Não ganhou? Fique com a <strong>regressão</strong>', 'Did not win? Stay with <strong>regression</strong>', 'E, se ela não ganhou da regressão, fique com a regressão.', 'And, if it did not beat regression, stay with regression.'],
    ]),
  ],
  fora: { 99: 'arredondamento de 99,1' },
  artigo: ['Uma rede neural com uma camada de cinco neurônios (penalização = 0,1) foi comparada com a regressão logística por validação cruzada em cinco partes (n = 532). A rede acertou 75,0% dos casos (área sob a curva = 0,816), e a regressão, 78,2% (0,853). Como a rede não previu melhor, os resultados da regressão foram mantidos.', 'A neural network with one layer of five neurons (penalty = 0.1) was compared with logistic regression by five-fold cross-validation (n = 532). The network got 75.0% of the cases right (area under the curve = 0.816), and regression, 78.2% (0.853). Since the network did not predict better, the regression results were kept.'],
  erros: [
    ['Relatar o acerto no treino como se fosse o acerto da previsão.', 'Reporting the hits in training as if they were the hits of the prediction.'],
    ['Não comparar com um método mais simples.', 'Not comparing with a simpler method.'],
    ['Ler a importância das colunas como efeito ou causa.', 'Reading the importance of the columns as an effect or a cause.'],
    ['Olhar só o acerto geral, sem ver em que grupo a rede erra.', 'Looking only at the overall hits, without seeing in which group the network fails.'],
  ],
  exercicio: ['No exemplo do diabetes, troque a penalização de média para muito forte. A rede alcança a regressão?', 'In the diabetes example, change the penalty from medium to very strong. Does the network catch up with regression?'],
}
