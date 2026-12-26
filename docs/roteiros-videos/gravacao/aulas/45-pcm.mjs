import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['O mediador ajuda a prever?', 'Does the mediator help to predict?'],
  arquivo: ['contribuicao-do-mediador', 'mediator-contribution'],
  exemplos: ['Reputação corporativa (n = 344) e democracia em 75 países', 'Corporate reputation (n = 344) and democracy in 75 countries'],
  receitas: ['model:pcm corp', 'model:pcm democracy'],
  antes: ['Vídeos 4 e 24', 'Videos 4 and 24'],
  objetivo: ['Separar mediação significativa de mediação útil, ler o PCM e saber quando conhecer o mediador melhora a predição de pessoas novas.', 'Separate significant mediation from useful mediation, read the PCM and know when knowing the mediator improves the prediction of new people.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Vale a pena perguntar?', 'Is it worth asking?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Vai chover amanhã?', 'Will it rain tomorrow?'], ['Você já sabe o <strong>mês</strong>', 'You already know the <strong>month</strong>'], ['Olhar as <strong>nuvens</strong> melhora o palpite?', 'Does looking at the <strong>clouds</strong> improve the guess?']),
      falas: [
        ['Vai chover amanhã? Sabendo só o mês, você já arrisca um palpite.', 'Will it rain tomorrow? Knowing only the month, you can already make a guess.', (t) => t.revela(1)],
        ['E se você também olhar as nuvens, o palpite melhora? Quanto?', 'And if you also look at the clouds, does the guess improve? By how much?', (t) => t.revela(2)],
        ['Com o mediador é a mesma pergunta. Ele explica o caminho, mas conhecer o mediador ajuda a prever o resultado de pessoas novas?', 'With a mediator it is the same question. It explains the path, but does knowing the mediator help to predict the outcome for new people?'],
      ] },
    { nome: ['Duas previsões', 'Two predictions'], tela: ['cartão: erro sem o mediador e com o mediador.', 'card: error without and with the mediator.'],
      cartao: (t) => d(t.L('Quanto do erro o mediador elimina?', 'How much of the error does the mediator remove?'), 920, 300, `<text x="270" y="78" text-anchor="end" font-size="26" fill="#0f2f36">${t.L('Sem o mediador', 'Without the mediator')}</text><rect x="295" y="40" width="540" height="60" rx="8" fill="#9fb3b7"/><g data-p="1"><text x="270" y="188" text-anchor="end" font-size="26" fill="#0f2f36">${t.L('Com o mediador', 'With the mediator')}</text><rect x="295" y="150" width="440" height="60" rx="8" fill="#1f5c66"/></g><g data-p="2"><rect x="738" y="150" width="97" height="60" rx="8" fill="#f9ead2" stroke="#b45f00" stroke-width="3" stroke-dasharray="9 7"/><text x="786" y="190" text-anchor="middle" font-size="25" font-weight="700" fill="#b45f00">PCM</text></g><text x="565" y="270" text-anchor="middle" font-size="24" fill="#48646a">${t.L('erro ao prever pessoas novas', 'error when predicting new people')}</text>`),
      falas: [
        ['A ferramenta separa um grupo de pessoas e prevê o resultado delas sem usar o mediador. Mede o erro.', 'The tool sets a group of people aside and predicts their outcome without using the mediator. It measures the error.'],
        ['Depois prevê de novo, agora usando o mediador. O erro deve diminuir.', 'Then it predicts again, now using the mediator. The error should shrink.', (t) => t.revela(1)],
        ['O pedaço que sumiu é o PCM, em porcentagem do erro.', 'The piece that vanished is the PCM, as a percentage of the error.', (t) => t.revela(2)],
      ] },
    usar([
      ['A mediação já é <strong>significativa</strong>', 'The mediation is already <strong>significant</strong>', 'Use depois de confirmar que o efeito indireto é significativo, no vídeo de mediação.', 'Use it after confirming that the indirect effect is significant, in the mediation video.'],
      ['A pergunta é <strong>prática</strong>', 'The question is <strong>practical</strong>', 'E quando a pergunta é prática: vale a pena medir e cuidar desse mediador?', 'And when the question is practical: is it worth measuring and looking after this mediator?'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; Repetições.', 'reputation example; Repetitions.'],
      falas: [
        ['Abro o exemplo da reputação. O mediador é a satisfação, CUSA, entre a reputação e a lealdade.', 'I open the reputation example. The mediator is satisfaction, CUSA, between reputation and loyalty.', (t) => t.receita('model:pcm corp')],
        ['As repetições sorteiam outros grupos de pessoas novas, para não depender de um sorteio só.', 'The repetitions draw other groups of new people, so as not to depend on a single draw.', (t) => t.aponta(t.campo(0))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ler o PCM', 'Read the PCM'], tela: ['tabela principal e Critério.', 'main table and Criterion.'], segue: true,
      falas: [
        ['Uma linha por trajeto. Da competência, passando pela satisfação, até a lealdade: 14,3%.', 'One row per route. From competence, through satisfaction, to loyalty: 14.3%.', (t) => t.ve([0, 0, 0], [0, 0, 1])],
        ['A régua: até 5%, fraca. De 5% a 10%, moderada. Acima de 10%, forte.', 'The ruler: up to 5%, weak. From 5% to 10%, moderate. Above 10%, strong.', (t) => t.criterio(0)],
        ['Então, contribuição forte. Saber se a pessoa está satisfeita melhora bastante o palpite sobre a lealdade.', 'So, a strong contribution. Knowing whether the person is satisfied greatly improves the guess about loyalty.', (t) => t.ve([0, 0, 2])],
      ] },
    { nome: ['O segundo trajeto', 'The second route'], tela: ['linha LIKE → CUSA → CUSL.', 'LIKE → CUSA → CUSL row.'], segue: true,
      falas: [
        ['Saindo da simpatia, 10,1%. Também forte, mas por um fio.', 'Starting from liking, 10.1%. Also strong, but by a hair.', (t) => t.ve([0, 1, 1], [0, 1, 2])],
        ['Por que é menor? Porque a simpatia, sozinha, já prevê bem a lealdade. Sobra menos erro para o mediador tirar.', 'Why is it smaller? Because liking, on its own, already predicts loyalty well. There is less error left for the mediator to remove.'],
      ] },
    { nome: ['Pergunta por pergunta', 'Question by question'], tela: ['abrir "Erro em cada indicador".', 'open "Error in each indicator".'], segue: true,
      falas: [
        ['Abrindo os detalhes, vemos o erro em cada pergunta da lealdade.', 'Opening the details, we see the error in each loyalty question.', (t) => t.dobra(0)],
        ['Na cusl_2, o erro caiu de 1,605 para 1,306. É a maior queda, 18,7%.', 'For cusl_2, the error dropped from 1.605 to 1.306. It is the largest drop, 18.7%.', (t) => t.ve([1, 1, 2], [1, 1, 3], [1, 1, 4])],
        ['Já na cusl_1, com a simpatia, só 5,6%. O número lá de cima é o resumo destas linhas.', 'For cusl_1, with liking, only 5.6%. The number up there is the summary of these rows.', (t) => t.ve([1, 3, 4])],
      ] },
    { nome: ['Significativo não é útil', 'Significant is not useful'], tela: ['cartão com os quatro casos.', 'card with the four cases.'],
      cartao: abre(['Duas perguntas diferentes', 'Two different questions'], ['O efeito indireto <strong>existe</strong>? Veja o bootstrapping', 'Does the indirect effect <strong>exist</strong>? See the bootstrapping'], ['Ele <strong>ajuda a prever</strong>? Veja o PCM', 'Does it <strong>help to predict</strong>? See the PCM'], ['Pode existir e <strong>quase não ajudar</strong>', 'It may exist and <strong>hardly help</strong>']),
      falas: [
        ['Não confunda as duas perguntas. O bootstrapping diz se o efeito indireto existe.', 'Do not mix up the two questions. Bootstrapping says whether the indirect effect exists.', (t) => t.revela(1)],
        ['O PCM diz se ele ajuda a prever.', 'PCM says whether it helps to predict.', (t) => t.revela(2)],
        ['Com muita gente, uma mediação minúscula fica significativa e não serve para prever nada. Mostre as duas respostas.', 'With many people, a tiny mediation becomes significant and is no use for predicting anything. Show both answers.', (t) => t.revela(3)],
      ] },
    { nome: ['Um mediador muito forte', 'A very strong mediator'], tela: ['relatório da democracia.', 'democracy report.'],
      falas: [
        ['Segundo exemplo: a industrialização, a democracia de 1960 e a de 1965.', 'Second example: industrialization, democracy in 1960 and in 1965.', (t) => t.outra('model:pcm democracy')],
        ['O PCM é 27,1%. Saber como o país era em 1960 tira mais de um quarto do erro ao prever 1965.', 'The PCM is 27.1%. Knowing how the country was in 1960 removes more than a quarter of the error in predicting 1965.', (t) => t.ve([0, 0, 1], [0, 0, 2])],
        ['Natural: é a mesma coisa medida antes. Um PCM grande também pode dizer que o mediador e o resultado são parecidos demais.', 'Naturally: it is the same thing measured earlier. A large PCM may also mean that the mediator and the outcome are too similar.'],
      ] },
    { nome: ['E se der negativo?', 'What if it is negative?'], tela: ['seção Critério.', 'Criterion section.'], segue: true,
      falas: [
        ['Pode dar negativo? Pode. Significa que o mediador atrapalhou: trouxe mais ruído do que informação.', 'Can it be negative? It can. It means that the mediator got in the way: it brought more noise than information.', (t) => t.criterio(0)],
        ['Nesse caso, a teoria pode continuar interessante, mas não venda o mediador como ferramenta de previsão.', 'In that case, the theory may still be interesting, but do not sell the mediator as a prediction tool.'],
      ] },
    relatar([
      ['Primeiro, o <strong>efeito indireto</strong> com a faixa', 'First, the <strong>indirect effect</strong> with its range', 'No artigo, dê primeiro o efeito indireto, com o intervalo do bootstrapping.', 'In the paper, first give the indirect effect, with its bootstrapping interval.'],
      ['Depois, o <strong>PCM</strong> de cada trajeto', 'Then, the <strong>PCM</strong> of each route', 'Depois, o PCM de cada trajeto e a leitura.', 'Then, the PCM of each route and its reading.'],
      ['Grupos e <strong>repetições</strong>', 'Folds and <strong>repetitions</strong>', 'E diga quantos grupos e quantas repetições usou.', 'And say how many folds and repetitions you used.'],
    ]),
    enganos([
      ['Usar o PCM <strong>no lugar</strong> do teste', 'Using PCM <strong>in place of</strong> the test', 'Erro comum: usar o PCM no lugar do teste do efeito indireto.', 'A common mistake: using PCM in place of the test of the indirect effect.'],
      ['Ler 14% como “<strong>14% de mediação</strong>”', 'Reading 14% as “<strong>14% mediation</strong>”', 'Outro: ler 14% como quanto do efeito é mediado. É quanto do erro sumiu.', 'Another: reading 14% as how much of the effect is mediated. It is how much of the error vanished.'],
    ]),
    guardar([
      ['PCM: <strong>erro que some</strong> com o mediador', 'PCM: <strong>error that vanishes</strong> with the mediator', 'Para guardar. O PCM é o erro que some quando você conhece o mediador.', 'To remember. PCM is the error that vanishes when you know the mediator.'],
      ['Acima de <strong>10%</strong>, forte', 'Above <strong>10%</strong>, strong', 'Acima de 10%, contribuição forte.', 'Above 10%, a strong contribution.'],
      ['Existir e <strong>ser útil</strong> são coisas diferentes', 'Existing and <strong>being useful</strong> are different', 'E existir não é o mesmo que ser útil.', 'And existing is not the same as being useful.'],
    ]),
  ],
  fora: { 14: '14,3% arredondado' },
  artigo: ['A contribuição preditiva da satisfação como mediadora foi avaliada pelo PCM (10 grupos; 10 repetições; n = 344). Conhecer o mediador reduziu o erro de predição da lealdade em 14,3% no trajeto da competência e em 10,1% no da simpatia, contribuições fortes segundo Danks (2021).', 'The predictive contribution of satisfaction as a mediator was assessed with PCM (10 folds; 10 repetitions; n = 344). Knowing the mediator reduced the prediction error of loyalty by 14.3% on the route from competence and by 10.1% on the route from liking, strong contributions according to Danks (2021).'],
  erros: [
    ['Trocar o teste do efeito indireto pelo PCM.', 'Replacing the test of the indirect effect with PCM.'],
    ['Ler o PCM como proporção do efeito mediado.', 'Reading PCM as the proportion of the effect that is mediated.'],
    ['Ignorar que mediador e resultado podem ser quase a mesma medida.', 'Ignoring that mediator and outcome may be almost the same measure.'],
  ],
  exercicio: ['Mude a semente aleatória e rode o primeiro exemplo de novo. O trajeto da simpatia continua acima de 10%?', 'Change the random seed and run the first example again. Is the route from liking still above 10%?'],
}
