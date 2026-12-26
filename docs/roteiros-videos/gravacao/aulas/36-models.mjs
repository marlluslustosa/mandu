import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const barra = (y, w, c, t, v, p) => `<g data-p="${p}"><text x="250" y="${y + 38}" text-anchor="end" font-size="27" fill="#0f2f36">${t}</text><rect x="275" y="${y}" width="${w}" height="56" rx="7" fill="${c}"/><text x="${290 + w}" y="${y + 38}" font-size="26" fill="#48646a">${v}</text></g>`
export default {
  titulo: ['Escolher entre modelos rivais', 'Choose between rival models'],
  arquivo: ['comparar-modelos', 'compare-models'],
  exemplos: ['Reputação corporativa, quatro modelos (n = 344), e satisfação de clientes, dois modelos (n = 250)', 'Corporate reputation, four models (n = 344), and customer satisfaction, two models (n = 250)'],
  receitas: ['model:models corp', 'model:models ecsi'],
  antes: ['Vídeos 4 e 6', 'Videos 4 and 6'],
  objetivo: ['Comparar modelos rivais pelo BIC e pela predição, em vez do R², ler a chance de cada um ser o melhor e tratar as sugestões de setas como exploração.', 'Compare rival models by BIC and prediction, instead of R², read the chance of each being the best and treat suggested arrows as exploration.'],
  prepara: async () => {},
  cenas: [
    { nome: ['O mapa grande demais', 'The map that is too big'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Qual destes modelos é o melhor?', 'Which of these models is the best?'], ['Um mapa com todas as árvores não cabe no bolso', 'A map with every tree does not fit in your pocket'], ['O bom modelo mostra o <strong>caminho</strong>, com poucas peças', 'A good model shows the <strong>way</strong>, with few pieces']),
      falas: [
        ['Um mapa que mostrasse cada árvore da cidade seria exato, e não caberia no bolso.', 'A map showing every tree in the city would be exact, and would not fit in your pocket.', (t) => t.revela(1)],
        ['Com modelos é igual. O melhor explica bem com poucas peças.', 'It is the same with models. The best one explains well with few pieces.', (t) => t.revela(2)],
        ['Se duas teorias explicam a lealdade do cliente de jeitos diferentes, como escolher? É o que vamos fazer aqui.', 'If two theories explain customer loyalty in different ways, how do you choose? That is what we do here.'],
      ] },
    { nome: ['Por que não o R²', 'Why not R²'], tela: ['cartão: R² sobe com cada peça, BIC desconta.', 'card: R² rises with each piece, BIC discounts.'],
      cartao: (t) => d(t.L('O R² premia o exagero', 'R² rewards excess'), 960, 300, barra(20, 400, '#9fb3b7', t.L('3 setas', '3 arrows'), 'R²', 1) + barra(100, 440, '#9fb3b7', t.L('6 setas', '6 arrows'), 'R²', 1) + barra(180, 470, '#9fb3b7', t.L('12 setas', '12 arrows'), 'R²', 1) + `<text x="480" y="285" text-anchor="middle" font-size="25" fill="#8c2f2f" data-p="2">${t.L('O BIC cobra uma multa por seta', 'BIC charges a fine per arrow')}</text>`),
      falas: [
        ['O impulso é escolher o maior R². Só que ele quase sempre sobe quando você põe mais setas, mesmo inúteis.', 'The impulse is to choose the largest R². But it almost always rises when you add more arrows, even useless ones.', (t) => t.revela(1)],
        ['O BIC corrige isso: premia o que o modelo explica e cobra uma multa por seta. Ganha o menor.', 'BIC corrects that: it rewards what the model explains and charges a fine per arrow. The lowest wins.', (t) => t.revela(2)],
        ['E há um segundo juiz: qual deles prevê melhor pessoas que não entraram na conta?', 'And there is a second judge: which one better predicts people who were left out of the calculation?'],
      ] },
    usar([
      ['Duas teorias, <strong>o mesmo resultado</strong>', 'Two theories, <strong>the same outcome</strong>', 'Use quando duas teorias explicam o mesmo resultado de formas diferentes.', 'Use it when two theories explain the same outcome in different ways.'],
      ['Os mesmos dados, <strong>no mesmo projeto</strong>', 'The same data, <strong>in the same project</strong>', 'Desenhe os dois modelos no mesmo projeto. Eles precisam usar os mesmos casos.', 'Draw both models in the same project. They must use the same cases.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; Repetições.', 'reputation example; Repetitions.'],
      falas: [
        ['O exemplo da reputação já traz quatro modelos: o simples, o estendido, o de ordem superior e o de moderação.', 'The reputation example already has four models: the simple, the extended, the higher-order and the moderation one.', (t) => t.receita('model:models corp')],
        ['Aqui digo quantas vezes repetir a predição, separando casos novos a cada vez.', 'Here I say how many times to repeat the prediction, setting new cases aside each time.', async (t) => { await t.mais(); await t.aponta(t.campo(0)) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quem tem o menor BIC?', 'Who has the lowest BIC?'], tela: ['tabela Quem explica melhor CUSL.', 'Who explains CUSL best table.'], segue: true,
      falas: [
        ['Há uma tabela para cada resultado. Vamos à lealdade, CUSL.', 'There is one table for each outcome. Let us look at loyalty, CUSL.', (t) => t.aponta(t.tab(1).locator('thead'))],
        ['O modelo simples tem BIC de −261,7, e o estendido, de −261,6. Com números negativos, o menor é o mais longe do zero.', 'The simple model has a BIC of −261.7, and the extended one, −261.6. With negative numbers, the lowest is the one furthest from zero.', (t) => t.ve([1, 0, 1], [1, 1, 1])],
        ['É praticamente um empate.', 'It is practically a tie.'],
      ] },
    { nome: ['A chance de cada um', 'The chance of each'], tela: ['coluna Chance de ser o melhor.', 'Chance of being the best column.'], segue: true,
      falas: [
        ['Esta coluna traduz o BIC em chance. O simples tem 46,7%, e o estendido, 45,5%.', 'This column turns BIC into a chance. The simple one has 46.7%, and the extended, 45.5%.', (t) => t.ve([1, 0, 2], [1, 1, 2])],
        ['O de ordem superior, só 3,1%. Esse você pode descartar com calma.', 'The higher-order one, only 3.1%. That one you can calmly discard.', (t) => t.ve([1, 2, 2])],
        ['Para ter evidência forte, um deles precisaria passar de 95%.', 'For strong evidence, one of them would have to pass 95%.', (t) => t.criterio(2)],
      ] },
    { nome: ['Quem prevê melhor?', 'Who predicts better?'], tela: ['colunas Erro de predição, Valor-p e Predição.', 'Prediction error, P-value and Prediction columns.'], segue: true,
      falas: [
        ['O segundo juiz: o erro ao prever casos novos. O simples erra 1,560, e o de moderação, 1,553.', 'The second judge: the error when predicting new cases. The simple one misses by 1.560, and the moderation one, by 1.553.', (t) => t.ve([1, 0, 3], [1, 3, 3])],
        ['A diferença é mínima, e o valor-p de 0,659 confirma: empata com o atual.', 'The difference is tiny, and the p-value of 0.659 confirms it: it ties with the current one.', (t) => t.ve([1, 3, 4], [1, 3, 5])],
      ] },
    { nome: ['Decidir em um empate', 'Decide in a tie'], tela: ['quadro "O que fazer".', '"What to do" box.'], segue: true,
      falas: [
        ['Os números empataram. A ferramenta não inventa um vencedor: manda decidir pela teoria.', 'The numbers tied. The tool does not make up a winner: it tells you to decide by theory.', (t) => t.conselho(1)],
        ['No empate, eu ficaria com o simples, e contaria no artigo que o estendido chegou junto.', 'In a tie, I would keep the simple one, and report in the paper that the extended one came level.', (t) => t.criterio(1)],
      ] },
    { nome: ['Uma seta a mais ou a menos?', 'One arrow more or less?'], tela: ['tabela Alguma seta a mais ou a menos melhoraria o modelo.', 'Would one arrow more or less improve the model table.'], segue: true,
      falas: [
        ['A ferramenta também testa mexer no seu modelo, uma seta por vez.', 'The tool also tries changing your model, one arrow at a time.', (t) => t.aponta(t.tab(2).locator('thead'))],
        ['Tirar a seta da competência para a lealdade melhoraria o BIC em 5,8. Evidência positiva, não mais que isso.', 'Removing the arrow from competence to loyalty would improve BIC by 5.8. Positive evidence, no more than that.', (t) => t.ve([2, 0, 1], [2, 0, 2])],
        ['Cuidado: isto é uma busca nos seus dados. Se mudar, diga que foi exploratório.', 'Careful: this is a search in your data. If you change it, say that it was exploratory.', (t) => t.criterio(5)],
      ] },
    { nome: ['A seta que falta', 'The missing arrow'], tela: ['relatório da satisfação; tabela de setas.', 'satisfaction report; arrows table.'], segue: true,
      falas: [
        ['No segundo exemplo, dos clientes de celular, a busca encontrou algo grande.', 'In the second example, with mobile phone customers, the search found something big.', (t) => t.outra('model:models ecsi')],
        ['Uma seta da imagem para a qualidade baixaria o BIC em 133,9. Muito forte.', 'An arrow from image to quality would lower BIC by 133.9. Very strong.', (t) => t.ve([5, 0, 1], [5, 0, 2])],
        ['Faz sentido? Quem admira a marca talvez perceba mais qualidade. Se a literatura apoia, confirme em outra amostra antes de publicar como sua hipótese.', 'Does it make sense? Those who admire the brand may perceive more quality. If the literature supports it, confirm it in another sample before publishing it as your hypothesis.'],
      ] },
    { nome: ['O que os dados não sabem', 'What the data do not know'], tela: ['abrir "Que setas os dados não conseguem orientar?".', 'open "Which arrows can the data not orient?".'], segue: true,
      falas: [
        ['E uma lição de humildade. Da qualidade para o valor, ou do valor para a qualidade? As duas direções se ajustam igual.', 'And a lesson in humility. From quality to value, or from value to quality? Both directions fit equally well.', async (t) => { await t.dobra(0); await t.ve([6, 1, 0], [6, 1, 1]) }],
        ['Nenhum cálculo escolhe entre elas. Só a teoria, ou medir em momentos diferentes.', 'No calculation chooses between them. Only theory, or measuring at different moments.'],
      ] },
    relatar([
      ['<strong>Todos</strong> os modelos comparados', '<strong>All</strong> the models compared', 'No artigo, mostre todos os modelos que comparou, e não só o vencedor.', 'In the paper, show all the models you compared, and not just the winner.'],
      ['BIC, chance e <strong>erro de predição</strong>', 'BIC, chance and <strong>prediction error</strong>', 'Dê o BIC, a chance de cada um e o erro de predição.', 'Give the BIC, the chance of each and the prediction error.'],
      ['O que foi <strong>exploratório</strong>', 'What was <strong>exploratory</strong>', 'E separe o que era hipótese do que foi descoberto nos dados.', 'And separate what was a hypothesis from what was found in the data.'],
    ]),
    enganos([
      ['Escolher pelo <strong>maior R²</strong>', 'Choosing by the <strong>largest R²</strong>', 'Erro comum: escolher pelo maior R².', 'A common mistake: choosing by the largest R².'],
      ['Aceitar todas as <strong>setas sugeridas</strong>', 'Accepting every <strong>suggested arrow</strong>', 'Outro: aceitar todas as setas sugeridas e escrever como se já soubesse.', 'Another: accepting every suggested arrow and writing as if you had known all along.'],
    ]),
    guardar([
      ['Menor <strong>BIC</strong>, não maior R²', 'Lowest <strong>BIC</strong>, not largest R²', 'Para guardar. Procure o menor BIC, não o maior R².', 'To remember. Look for the lowest BIC, not the largest R².'],
      ['Veja também quem <strong>prevê</strong> melhor', 'Also see who <strong>predicts</strong> better', 'Veja também quem prevê melhor.', 'Also see who predicts better.'],
      ['Empatou? <strong>Teoria</strong>', 'A tie? <strong>Theory</strong>', 'E, se empatar, quem decide é a teoria.', 'And, if they tie, theory decides.'],
    ]),
  ],
  fora: { 12: 'desenho', 95: 'limite de Raftery' },
  artigo: ['Quatro modelos foram comparados para a lealdade (n = 344). O modelo simples (BIC = −261,7) e o estendido (BIC = −261,6) tiveram chances próximas de ser o melhor (46,7% e 45,5%), e nenhum previu de forma diferente no CVPAT (p > 0,20). O modelo simples foi mantido por parcimônia.', 'Four models were compared for loyalty (n = 344). The simple model (BIC = −261.7) and the extended model (BIC = −261.6) had similar chances of being the best (46.7% and 45.5%), and none predicted differently in CVPAT (p > 0.20). The simple model was kept for parsimony.'],
  erros: [
    ['Escolher o modelo pelo R².', 'Choosing the model by R².'],
    ['Comparar modelos calculados com casos diferentes.', 'Comparing models calculated with different cases.'],
    ['Apresentar como hipótese uma seta achada nos dados.', 'Presenting as a hypothesis an arrow found in the data.'],
    ['Dizer que o ajuste provou o sentido da seta.', 'Saying that the fit proved the direction of the arrow.'],
  ],
  exercicio: ['Veja a tabela da satisfação, CUSA, no primeiro exemplo. O vencedor é o mesmo da lealdade?', 'Look at the table for satisfaction, CUSA, in the first example. Is the winner the same as for loyalty?'],
}
