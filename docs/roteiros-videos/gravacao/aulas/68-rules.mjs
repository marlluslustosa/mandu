import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const no = (x, y, s, cor) => `<rect x="${x - 95}" y="${y}" width="190" height="52" rx="9" fill="${cor}" stroke="#1f5c66" stroke-width="2"/><text x="${x}" y="${y + 34}" text-anchor="middle" font-size="22">${s}</text>`
const ramo = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}V${(y1 + y2) / 2}H${x2}V${y2}" stroke="#48646a" stroke-width="3" fill="none"/>`
export default {
  titulo: ['Montar uma árvore de decisão', 'Build a decision tree'],
  arquivo: ['arvore-de-decisao', 'decision-tree'],
  exemplos: ['Passageiros do Titanic (n = 1.309) e cirurgia de coluna em crianças (n = 81)', 'Titanic passengers (n = 1,309) and spine surgery in children (n = 81)'],
  receitas: ['data:rules titanic', 'data:rules spine'],
  antes: ['Vídeo 21', 'Video 21'],
  objetivo: ['Transformar os dados em perguntas de sim ou não que levam a uma previsão, ler as regras e conferir se elas acertam em casos novos.', 'Turn the data into yes or no questions that lead to a prediction, read the rules and check whether they are right in new cases.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Quem sobreviveu ao Titanic?', 'Who survived the Titanic?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Quem sobreviveu ao Titanic?', 'Who survived the Titanic?'], ['É homem? É criança? Em que classe viajava?', 'A man? A child? Which class?'], ['Que pergunta você faria <strong>primeiro</strong>?', 'Which question would you ask <strong>first</strong>?']),
      falas: [
        ['Vamos jogar um jogo. Penso em um passageiro do Titanic, e você precisa adivinhar se ele sobreviveu.', 'Let us play a game. I think of a Titanic passenger, and you have to guess whether they survived.'],
        ['Você só pode fazer perguntas de sim ou não. É homem? É criança? Viajava em que classe?', 'You can only ask yes or no questions. A man? A child? Which class?', (t) => t.revela(1)],
        ['Qual pergunta você faria primeiro? A que mais ajuda, claro.', 'Which question would you ask first? The one that helps most, of course.', (t) => t.revela(2)],
      ] },
    { nome: ['A árvore joga esse jogo', 'The tree plays this game'], tela: ['cartão: uma árvore pequena, com raiz, pergunta e pontas.', 'card: a small tree, with root, question and ends.'],
      cartao: (t) => d(t.L('Uma pergunta de cada vez', 'One question at a time'), 900, 380, `${no(450, 20, t.L('Todo mundo', 'Everyone'), '#e4eff0')}<g data-p="1">${ramo(450, 72, 230, 160)}${ramo(450, 72, 670, 160)}${no(230, 160, t.L('Sim', 'Yes'), '#e4eff0')}${no(670, 160, t.L('Não', 'No'), '#fbe6cf')}</g><g data-p="2">${ramo(230, 212, 120, 300)}${ramo(230, 212, 340, 300)}${no(120, 300, t.L('Previsão', 'Prediction'), '#fff')}${no(340, 300, t.L('Previsão', 'Prediction'), '#fff')}</g>`),
      falas: [
        ['A árvore de decisão faz exatamente isso. Começa com todo mundo junto e procura a pergunta que mais separa.', 'The decision tree does exactly that. It starts with everyone together and looks for the question that separates most.', (t) => t.revela(1)],
        ['Em cada lado, procura a próxima. E assim por diante, até chegar às pontas, que dão a previsão.', 'On each side, it looks for the next one. And so on, until it reaches the ends, which give the prediction.', (t) => t.revela(2)],
        ['O bom dela é que qualquer pessoa entende. Basta seguir os galhos.', 'The nice thing is that anyone can understand it. Just follow the branches.'],
      ] },
    usar([
      ['Você quer <strong>regras fáceis</strong> de explicar', 'You want <strong>rules</strong> that are <strong>easy</strong> to explain', 'Use quando você quer regras fáceis de explicar, para um médico, um gerente ou um professor.', 'Use it when you want rules that are easy to explain, to a doctor, a manager or a teacher.'],
      ['Uma coisa <strong>depende</strong> da outra', 'One thing <strong>depends</strong> on another', 'E quando você desconfia que uma coisa depende da outra. A árvore acha essas combinações sozinha.', 'And when you suspect that one thing depends on another. The tree finds these combinations on its own.'],
      ['Testar hipóteses: <strong>Regressão</strong>', 'Testing hypotheses: <strong>Regression</strong>', 'Para testar hipóteses, com valor-p, o caminho é a regressão.', 'To test hypotheses, with a p-value, the way is regression.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do Titanic; resultado e o que pode ajudar.', 'Titanic example; outcome and what may help.'],
      falas: [
        ['Abro o exemplo do Titanic. O resultado que quero prever é se a pessoa sobreviveu.', 'I open the Titanic example. The outcome I want to predict is whether the person survived.', async (t) => { await t.receita('data:rules titanic'); await t.aponta(t.campo(0).locator('select')) }],
        ['O que pode ajudar: sexo, idade e classe. Só entre com o que se sabia antes do resultado.', 'What may help: sex, age and class. Only include what was known before the outcome.', (t) => t.aponta(t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ler a árvore', 'Read the tree'], tela: ['A árvore de Sobreviveu.', 'The tree of Survived.'], segue: true,
      falas: [
        ['Aqui está ela. No alto, todos os 1046 passageiros com os dados completos. A maioria não sobreviveu: 59%.', 'Here it is. At the top, all 1046 passengers with complete data. Most did not survive: 59%.', (t) => t.aponta(t.fig(0))],
        ['A primeira pergunta é se era homem. É a que mais separa.', 'The first question is whether it was a man. It is the one that separates most.', (t) => t.conselho(0)],
        ['Se sim, desça pela esquerda. Se não, pela direita. A cor mostra a previsão, e a porcentagem, quantos tiveram mesmo aquele resultado.', 'If yes, go down the left. If not, the right. The color shows the prediction, and the percentage, how many really had that outcome.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['As regras, em palavras', 'The rules, in words'], tela: ['tabela As regras, em palavras.', 'The rules, in words table.'], segue: true,
      falas: [
        ['Quem não gosta de desenho pode ler as regras em palavras. Mulher da 1ª ou da 2ª classe: 93% sobreviveram.', 'If you do not like drawings, you can read the rules in words. Woman in 1st or 2nd class: 93% survived.', (t) => t.ve([0, 1, 2])],
        ['Homem com mais de 9 anos: 82% morreram.', 'Male over 9 years old: 82% died.', (t) => t.ve([0, 3, 2])],
        ['E os meninos? Nas duas primeiras classes, todos os 14 se salvaram. Na 3ª, a maioria não.', 'And the boys? In the first two classes, all 14 were saved. In the 3rd, most were not.', (t) => t.ve([0, 0, 3])],
        ['Mulheres e crianças primeiro, sim. Mas a classe também pesou.', 'Women and children first, yes. But class also mattered.'],
      ] },
    { nome: ['Nem toda ponta é firme', 'Not every end is firm'], tela: ['última regra: mulheres da terceira classe.', 'last rule: women in third class.'], segue: true,
      falas: [
        ['Cuidado com esta aqui. Mulher da 3ª classe: a árvore prevê que não sobreviveu.', 'Careful with this one. Woman in 3rd class: the tree predicts that she did not survive.', (t) => t.ve([0, 5, 1])],
        ['Mas só 54% tiveram esse resultado. É quase cara ou coroa.', 'But only 54% had that outcome. It is almost heads or tails.', (t) => t.ve([0, 5, 2])],
        ['E uma ponta com 7 casos é pouca gente. Olhe sempre a porcentagem e o número de casos juntos.', 'And an end with 7 cases is very few people. Always look at the percentage and the number of cases together.', (t) => t.ve([0, 2, 3])],
      ] },
    { nome: ['Acerta em casos novos?', 'Is it right in new cases?'], tela: ['segundo item de O que fazer e tabela Acerta em casos que não viu?', 'second item in What to do and Does it get cases it has not seen right? table.'], segue: true,
      falas: [
        ['Uma árvore grande decora os dados. Por isso, a ferramenta esconde uma parte dos casos, monta a árvore sem eles e vê se acerta.', 'A large tree memorizes the data. So the tool hides part of the cases, builds the tree without them and sees whether it is right.'],
        ['Ela acerta 79%. Quem apostasse sempre que a pessoa morreu acertaria 59%. Há um ganho de verdade.', 'It gets 79% right. Someone always betting that the person died would get 59%. There is a real gain.', (t) => t.conselho(1)],
        ['Mas não por igual. Entre os que morreram, acerta 92,7%. Entre os que sobreviveram, só 59,3%.', 'But not evenly. Among those who died, it gets 92.7% right. Among those who survived, only 59.3%.', (t) => t.ve([1, 0, 3], [1, 1, 3])],
      ] },
    { nome: ['Quando ela quase não ajuda', 'When it hardly helps'], tela: ['relatório da cirurgia de coluna.', 'spine surgery report.'], segue: true,
      falas: [
        ['Segundo exemplo: 81 crianças operadas da coluna. Quais continuam com a curvatura?', 'Second example: 81 children who had spine surgery. Which ones still have the curvature?', (t) => t.outra('data:rules spine')],
        ['A árvore ficou com uma pergunta só: qual foi a primeira vértebra operada.', 'The tree ended up with a single question: which was the first vertebra operated on.', (t) => t.aponta(t.fig(0))],
        ['E acerta 81%, contra 79% de quem apostasse na resposta mais comum. Quase nada de ganho.', 'And it gets 81% right, against 79% for betting on the most common answer. Almost no gain.', (t) => t.conselho(1)],
        ['Com tão poucos casos, a árvore muda se poucos deles mudarem. Trate as regras como pistas, e não como protocolo.', 'With so few cases, the tree changes if a few of them change. Treat the rules as clues, not as a protocol.', (t) => t.conselho(2)],
      ] },
    { nome: ['Regra não é causa', 'A rule is not a cause'], tela: ['seção Critério.', 'Criterion section.'], segue: true,
      falas: [
        ['Uma regra mostra quem costuma ter cada resultado. Ela não diz o que causou.', 'A rule shows who tends to have each outcome. It does not say what caused it.', (t) => t.conselho(3)],
        ['E mais uma coisa, para quem vem do SPSS. Ele costuma usar outro método, o CHAID, que divide por testes de qui-quadrado. A árvore pode sair diferente, e nenhuma das duas está errada.', 'And one more thing, for those coming from SPSS. It usually uses another method, CHAID, which splits by chi-square tests. The tree may come out different, and neither of the two is wrong.', (t) => t.criterio(2)],
      ] },
    relatar([
      ['O <strong>método</strong> e o tamanho da árvore', 'The <strong>method</strong> and the size of the tree', 'No artigo, diga o método, CART, e como escolheu o tamanho da árvore.', 'In the paper, say the method, CART, and how you chose the size of the tree.'],
      ['A <strong>figura</strong>, com os casos de cada ponta', 'The <strong>figure</strong>, with the cases in each end', 'Mostre a figura, com o número de casos em cada ponta.', 'Show the figure, with the number of cases in each end.'],
      ['O acerto em <strong>casos novos</strong>', 'The hits in <strong>new cases</strong>', 'E o acerto em casos novos, ao lado do acerto de quem aposta na resposta mais comum.', 'And the hits in new cases, next to the hits of betting on the most common answer.'],
    ]),
    enganos([
      ['Contar o acerto <strong>nos próprios dados</strong>', 'Reporting the hits <strong>in its own data</strong>', 'Erro comum: contar o acerto nos mesmos dados que montaram a árvore. Ele sempre parece melhor do que é.', 'A common mistake: reporting the hits in the same data that built the tree. They always look better than they are.'],
      ['Usar o que só se sabe <strong>depois</strong>', 'Using what is only known <strong>afterwards</strong>', 'Outro: usar para prever algo que só se sabe depois, como o número do bote salva-vidas.', 'Another: using for prediction something only known afterwards, such as the lifeboat number.'],
    ]),
    guardar([
      ['Perguntas de <strong>sim ou não</strong>, em ordem', '<strong>Yes or no</strong> questions, in order', 'Para guardar. A árvore faz perguntas de sim ou não, da mais útil para a menos.', 'To remember. The tree asks yes or no questions, from the most useful to the least.'],
      ['Porcentagem e casos, <strong>juntos</strong>', 'Percentage and cases, <strong>together</strong>', 'Leia a porcentagem e o número de casos juntos.', 'Read the percentage and the number of cases together.'],
      ['Vale o acerto em <strong>casos novos</strong>', 'What counts is the hits in <strong>new cases</strong>', 'E o que vale é o acerto em casos novos.', 'And what counts is the hits in new cases.'],
    ]),
  ],
  fora: {},
  artigo: ['Uma árvore de classificação (CART, n = 1.046) com cinco divisões previu a sobrevivência a partir de sexo, idade e classe. Na validação cruzada com dez partes, acertou 79,1% dos casos, ante 59,2% da resposta mais comum. A primeira divisão foi o sexo; entre as mulheres da primeira e da segunda classe, 93% sobreviveram.', 'A classification tree (CART, n = 1,046) with five splits predicted survival from sex, age and class. In ten-fold cross-validation, it got 79.1% of the cases right, against 59.2% for the most common answer. The first split was sex; among women in first and second class, 93% survived.'],
  erros: [
    ['Relatar o acerto nos mesmos casos que montaram a árvore.', 'Reporting the hits in the same cases that built the tree.'],
    ['Confiar em pontas com poucos casos.', 'Trusting ends with few cases.'],
    ['Ler as regras como causas.', 'Reading the rules as causes.'],
    ['Não comparar com quem aposta sempre na resposta mais comum.', 'Not comparing with always betting on the most common answer.'],
  ],
  exercicio: ['No exemplo do Titanic, tire o sexo da lista. Qual passa a ser a primeira pergunta?', 'In the Titanic example, remove sex from the list. Which question comes first now?'],
}
