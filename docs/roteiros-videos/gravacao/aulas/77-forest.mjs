import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const arv = (x, y, voto, cor) => `<path d="M${x} ${y + 120}V${y + 70}" stroke="#7a5b3a" stroke-width="10"/><circle cx="${x}" cy="${y + 42}" r="44" fill="${cor}" stroke="#1f5c66" stroke-width="3"/><text x="${x}" y="${y + 51}" text-anchor="middle" font-size="26" font-weight="700">${voto}</text>`
export default {
  titulo: ['Muitas árvores acertam mais do que uma', 'Many trees do better than one'],
  arquivo: ['floresta-aleatoria', 'random-forest'],
  exemplos: ['Pinguins de três espécies (n = 333) e escolas da Califórnia (n = 420)', 'Penguins of three species (n = 333) and California schools (n = 420)'],
  receitas: ['data:forest penguins', 'data:forest districts'],
  antes: ['Vídeo 68', 'Video 68'],
  objetivo: ['Prever com centenas de árvores de decisão e entender, caso a caso, o que levou a cada previsão.', 'Predict with hundreds of decision trees and understand, case by case, what led to each prediction.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Um palpite ou trezentos?', 'One guess or three hundred?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Um palpite ou trezentos?', 'One guess or three hundred?'], ['Quantas balas há no pote?', 'How many candies are in the jar?'], ['A <strong>média</strong> de muitos palpites costuma ganhar de um só', 'The <strong>average</strong> of many guesses usually beats a single one']),
      falas: [
        ['Imagine um pote de balas e uma turma inteira tentando adivinhar quantas há dentro.', 'Imagine a jar of candies and a whole class trying to guess how many are inside.', (t) => t.revela(1)],
        ['Quase todo mundo erra. Mas a média dos palpites costuma chegar bem perto.', 'Almost everyone is wrong. But the average of the guesses usually gets very close.', (t) => t.revela(2)],
        ['A floresta aleatória usa essa ideia com árvores de decisão.', 'The random forest uses this idea with decision trees.'],
      ] },
    { nome: ['Cada árvore vê uma parte', 'Each tree sees a part'], tela: ['cartão: cinco árvores e os votos delas.', 'card: five trees and their votes.'],
      cartao: (t) => d(t.L('As árvores votam', 'The trees vote'), 900, 320, `${arv(120, 30, 'A', '#e4eff0')}${arv(285, 30, 'A', '#e4eff0')}${arv(450, 30, 'B', '#fbe6cf')}${arv(615, 30, 'A', '#e4eff0')}${arv(780, 30, 'A', '#e4eff0')}<g data-p="1"><text x="450" y="210" text-anchor="middle" font-size="26">${t.L('Cada uma viu casos e variáveis diferentes', 'Each one saw different cases and variables')}</text></g><g data-p="2"><text x="450" y="275" text-anchor="middle" font-size="36" font-weight="700">${t.L('Previsão: A, com 4 de 5 votos', 'Prediction: A, with 4 of 5 votes')}</text></g>`),
      falas: [
        ['No vídeo 68, montamos uma árvore. Ela é fácil de ler, mas muda muito se os dados mudam um pouco.', 'In video 68, we built one tree. It is easy to read, but it changes a lot if the data change a little.'],
        ['A floresta monta centenas. Cada uma vê só uma parte dos casos e das variáveis, e por isso erra de um jeito diferente.', 'The forest builds hundreds. Each one sees only part of the cases and variables, and so it errs in a different way.', (t) => t.revela(1)],
        ['No fim, elas votam. Os erros se cancelam, e o acerto sobra.', 'In the end, they vote. The errors cancel out, and the right answer remains.', (t) => t.revela(2)],
      ] },
    usar([
      ['O objetivo é <strong>prever bem</strong>', 'The goal is to <strong>predict well</strong>', 'Use quando o objetivo é prever bem, um número ou uma categoria.', 'Use it when the goal is to predict well, a number or a category.'],
      ['Relações <strong>em curva</strong> ou combinadas', '<strong>Curved</strong> or combined relationships', 'E quando as relações podem ser em curva, ou uma coisa depender da outra. Você não precisa dizer isso a ela.', 'And when relationships may be curved, or one thing may depend on another. You do not need to tell it that.'],
      ['Regras para mostrar: <strong>uma árvore só</strong>', 'Rules to show: <strong>a single tree</strong>', 'Se você precisa mostrar regras simples, prefira uma árvore só.', 'If you need to show simple rules, prefer a single tree.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos pinguins; resultado e o que pode ajudar.', 'penguins example; outcome and what may help.'],
      falas: [
        ['Abro o exemplo dos pinguins. Pelas medidas do corpo, dá para saber a espécie?', 'I open the penguins example. From the body measures, can we tell the species?', async (t) => { await t.receita('data:forest penguins'); await t.aponta(t.campo(0).locator('select')) }],
        ['O que pode ajudar: bico, nadadeira, peso e sexo.', 'What may help: bill, flipper, weight and sex.', (t) => t.aponta(t.campo(1))],
        ['São 300 árvores. Iniciar.', 'There are 300 trees. Start.', async (t) => { await t.mais(); await t.aponta(t.campo(2)); await t.seg(0.8); await t.inicia() }],
      ] },
    { nome: ['Acerta em casos novos?', 'Is it right in new cases?'], tela: ['tabela Acerta em casos novos?', 'Is it right in new cases? table.'], segue: true,
      falas: [
        ['Ela acerta 97,3% dos pinguins. Quem dissesse sempre a espécie mais comum acertaria 43,8%.', 'It gets 97.3% of the penguins right. Always saying the most common species would get 43.8%.', (t) => t.ve([0, 0, 1], [0, 1, 1])],
        ['E esse acerto é honesto. Cada árvore só é testada em pinguins que ela não viu.', 'And this result is honest. Each tree is tested only on penguins it has not seen.', (t) => t.criterio(0)],
      ] },
    { nome: ['O que mais pesa', 'What weighs the most'], tela: ['gráfico Quanto cada variável pesa.', 'How much each variable weighs chart.'], segue: true,
      falas: [
        ['Mas o que ela olhou para decidir? Para isso existe o SHAP, que reparte cada previsão entre as variáveis.', 'But what did it look at to decide? That is what SHAP is for, which shares each prediction among the variables.', (t) => t.aponta(t.fig(0))],
        ['O comprimento do bico é o que mais pesa. Em média, muda a previsão em 28,3%.', 'Bill length weighs the most. On average, it changes the prediction by 28.3%.', (t) => t.ve([1, 0, 1])],
        ['A nadadeira vem em segundo, e a altura do bico, em terceiro. O relatório mostra ainda como a previsão muda com cada medida.', 'Flipper length comes second, and bill depth, third. The report also shows how the prediction changes with each measure.', (t) => t.aponta(t.fig(1))],
        ['O sexo quase não conta: 0,8%.', 'Sex hardly counts: 0.8%.', (t) => t.ve([1, 4, 1])],
      ] },
    { nome: ['Uma previsão explicada', 'One prediction explained'], tela: ['tabela Duas previsões explicadas.', 'Two predictions explained table.'], segue: true,
      falas: [
        ['E aqui está o melhor. A ferramenta abre a conta de um caso, parcela por parcela.', 'And here is the best part. The tool opens up the calculation of one case, piece by piece.', (t) => t.aponta(t.tab(2))],
        ['Antes de olhar o pinguim, a chance de ele ser da espécie Adelie é de 44,0%.', 'Before looking at the penguin, the chance of it being an Adelie is 44.0%.', (t) => t.ve([2, 0, 1])],
        ['O bico curto, sozinho, soma 32,0%. A nadadeira curta soma mais 14,6%.', 'The short bill, on its own, adds 32.0%. The short flipper adds another 14.6%.', (t) => t.aponta(t.c(2, 1, 0), t.c(2, 2, 0))],
        ['Somando tudo, a previsão chega a 100,0%. Dá para explicar a qualquer pessoa.', 'Adding everything up, the prediction reaches 100.0%. You can explain it to anyone.', (t) => t.ve([2, 6, 1])],
      ] },
    { nome: ['Quando a regressão empata', 'When regression ties'], tela: ['relatório das escolas.', 'schools report.'], segue: true,
      falas: [
        ['Segundo exemplo: o que pesa na nota de leitura das escolas?', 'Second example: what weighs on the reading score of schools?', (t) => t.outra('data:forest districts')],
        ['A floresta explica 82,5% da variação. A regressão comum, 83,2%.', 'The forest explains 82.5% of the variation. Ordinary regression, 83.2%.', (t) => t.ve([0, 0, 1], [0, 1, 1])],
        ['Empate. Nesse caso, fique com a regressão, que é mais simples de explicar.', 'A tie. In that case, stay with regression, which is simpler to explain.', (t) => t.conselho(2)],
      ] },
    { nome: ['Peso não é causa', 'Weight is not cause'], tela: ['último item de O que fazer.', 'last item in What to do.'], segue: true,
      falas: [
        ['O que mais pesou foi a parte de alunos com almoço gratuito. Cortar o almoço melhoraria a nota? Claro que não.', 'What weighed the most was the share of students with free lunch. Would cutting lunch improve the score? Of course not.', (t) => t.conselho(1)],
        ['O almoço só indica onde há mais pobreza. O SHAP explica a previsão, e não a causa das coisas.', 'Lunch only points to where there is more poverty. SHAP explains the prediction, and not the cause of things.', (t) => t.conselho(3)],
      ] },
    relatar([
      ['Número de <strong>árvores</strong> e a semente', 'Number of <strong>trees</strong> and the seed', 'No artigo, diga o número de árvores e a semente.', 'In the paper, say the number of trees and the seed.'],
      ['O acerto em casos novos, <strong>com comparação</strong>', 'How well it does in new cases, <strong>with a comparison</strong>', 'O acerto em casos novos, ao lado de um modelo simples.', 'How well it does in new cases, next to a simple model.'],
      ['O <strong>gráfico</strong> do que mais pesa', 'The <strong>chart</strong> of what weighs the most', 'E o gráfico do que mais pesa.', 'And the chart of what weighs the most.'],
    ]),
    enganos([
      ['Ler o peso como <strong>causa</strong>', 'Reading weight as <strong>cause</strong>', 'O erro mais comum é ler o que pesa como causa.', 'The most common mistake is reading what weighs as a cause.'],
      ['Não comparar com um modelo <strong>simples</strong>', 'Not comparing with a <strong>simple</strong> model', 'Outro é não comparar com um modelo simples. Às vezes, ele basta.', 'Another is not comparing with a simple model. Sometimes, it is enough.'],
    ]),
    guardar([
      ['Muitas árvores, <strong>um voto</strong> cada', 'Many trees, <strong>one vote</strong> each', 'Para guardar. São muitas árvores, com um voto cada.', 'To remember. There are many trees, with one vote each.'],
      ['O SHAP <strong>abre a conta</strong>', 'SHAP <strong>opens the calculation</strong>', 'O SHAP abre a conta de cada previsão.', 'SHAP opens up the calculation of each prediction.'],
      ['Empatou? Fique com o <strong>mais simples</strong>', 'A tie? Keep the <strong>simplest</strong>', 'E, se empatar com a regressão, fique com o mais simples.', 'And, if it ties with regression, keep the simplest.'],
    ]),
  ],
  fora: { 68: 'número de outro vídeo' },
  artigo: ['Uma floresta aleatória com 300 árvores (semente 123) previu a espécie do pinguim com 97,3% de acerto nos casos fora da amostra de cada árvore, ante 43,8% da resposta mais comum. Pelos valores SHAP, o comprimento do bico foi o que mais pesou na previsão (28,3% em média), seguido da nadadeira (12,8%).', 'A random forest with 300 trees (seed 123) predicted the penguin species with 97.3% accuracy in out-of-bag cases, against 43.8% for the most common answer. By SHAP values, bill length weighed the most in the prediction (28.3% on average), followed by flipper length (12.8%).'],
  erros: [
    ['Ler a variável que mais pesa como se fosse a causa.', 'Reading the variable that weighs the most as if it were the cause.'],
    ['Não comparar com um modelo mais simples.', 'Not comparing with a simpler model.'],
    ['Usar para prever algo que só se sabe depois do resultado.', 'Using for prediction something only known after the outcome.'],
    ['Explicar uma previsão e generalizar para todos os casos.', 'Explaining one prediction and generalizing to all cases.'],
  ],
  exercicio: ['No exemplo dos pinguins, tire o comprimento do bico da lista. Quanto o acerto cai?', 'In the penguins example, remove bill length from the list. How much does the accuracy drop?'],
}
