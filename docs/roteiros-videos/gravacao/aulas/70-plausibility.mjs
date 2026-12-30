import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const mini = (x, extra, falta, cor) => `<rect x="${x}" y="30" width="250" height="230" rx="12" fill="#fff" stroke="${cor}" stroke-width="4"/>${[[60, 80], [190, 80], [60, 200], [190, 200]].map(([a, b]) => `<ellipse cx="${x + a}" cy="${b}" rx="32" ry="21" fill="#e4eff0" stroke="#1f5c66" stroke-width="3"/>`).join('')}<path d="M${x + 94} 80H${x + 154}" stroke="#1c2b33" stroke-width="4" marker-end="url(#pt)"/>${falta ? '' : `<path d="M${x + 60} 102V176" stroke="#1c2b33" stroke-width="4" marker-end="url(#pt)"/>`}<path d="M${x + 190} 102V176" stroke="#1c2b33" stroke-width="4" marker-end="url(#pt)"/>${extra ? `<path d="M${x + 84} 95L${x + 164} 184" stroke="#b45f00" stroke-width="5" marker-end="url(#pt)"/>` : ''}`
export default {
  titulo: ['Ver se outro modelo explicaria melhor', 'See whether another model would explain better'],
  arquivo: ['outro-modelo-explicaria-melhor', 'would-another-model-explain-better'],
  exemplos: ['Cadeia de efeitos (100 casos simulados) e treze testes de inteligência (n = 145)', 'Chain of effects (100 simulated cases) and thirteen intelligence tests (n = 145)'],
  receitas: ['model:plausibility chain', 'model:plausibility intelligence'],
  antes: ['Vídeo 43', 'Video 43'],
  objetivo: ['Pôr o modelo para disputar com os vizinhos, com uma ligação a mais ou a menos, ler a probabilidade de cada um e saber o que fazer quando um vizinho ganha.', 'Make the model compete with its neighbors, with one link more or less, read the probability of each one and know what to do when a neighbor wins.'],
  prepara: async () => {},
  cenas: [
    { nome: ['O suspeito e o irmão', 'The suspect and the brother'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['As pistas combinam com o suspeito', 'The clues match the suspect'], ['Caso resolvido?', 'Case closed?'], ['E se combinam <strong>também com o irmão</strong>?', 'What if they <strong>also match the brother</strong>?']),
      falas: [
        ['Um detetive encontra um suspeito. Todas as pistas combinam com ele. Caso resolvido?', 'A detective finds a suspect. All the clues match. Case closed?', (t) => t.revela(1)],
        ['Calma. E se as mesmas pistas combinam também com o irmão dele?', 'Hold on. What if the same clues also match the brother?', (t) => t.revela(2)],
        ['Com modelos é igual. O seu tem bom ajuste, e você comemora. Mas ninguém perguntou se outro, quase igual, se ajusta melhor.', 'It is the same with models. Yours fits well, and you celebrate. But nobody asked whether another one, almost the same, fits better.'],
      ] },
    { nome: ['Os vizinhos do modelo', 'The neighbors of the model'], tela: ['cartão: o modelo, um vizinho sem uma seta e outro com uma a mais.', 'card: the model, a neighbor without one arrow and another with one more.'],
      cartao: (t) => d(t.L('Uma seta a menos, uma a mais', 'One arrow less, one more'), 960, 310, `${mini(20, false, false, '#1f5c66')}<text x="145" y="296" text-anchor="middle" font-size="24">${t.L('o seu', 'yours')}</text><g data-p="1">${mini(355, false, true, '#9aa8ae')}<text x="480" y="296" text-anchor="middle" font-size="24">${t.L('sem uma', 'without one')}</text></g><g data-p="2">${mini(690, true, false, '#9aa8ae')}<text x="815" y="296" text-anchor="middle" font-size="24">${t.L('com mais uma', 'with one more')}</text></g>`),
      falas: [
        ['A ferramenta pega o seu desenho e cria os vizinhos. Um sem esta seta.', 'The tool takes your drawing and creates the neighbors. One without this arrow.', (t) => t.revela(1)],
        ['Outro com uma seta a mais. E assim por diante, sempre uma mudança por vez.', 'Another with one more arrow. And so on, always one change at a time.', (t) => t.revela(2)],
        ['Depois calcula todos com os mesmos dados e reparte 100% de probabilidade entre eles.', 'Then it calculates all of them with the same data and splits 100% of probability among them.'],
        ['Quem se ajusta bem com poucas setas leva mais. Seta sobrando custa pontos.', 'The one that fits well with few arrows gets more. A spare arrow costs points.'],
      ] },
    usar([
      ['O ajuste ficou <strong>bom</strong>', 'The fit is <strong>good</strong>', 'Use depois que o ajuste do seu modelo ficou bom. É a pergunta seguinte.', 'Use it after the fit of your model is good. It is the next question.'],
      ['A teoria deixa <strong>dúvida</strong> em alguma seta', 'Theory leaves some arrow in <strong>doubt</strong>', 'E quando a teoria deixa dúvida em alguma seta, ou no que uma pergunta mede.', 'And when theory leaves some arrow in doubt, or what a question measures.'],
      ['Conta pela <strong>covariância</strong>, e não pelo PLS', 'Calculated by <strong>covariance</strong>, not by PLS', 'Atenção: a conta usa o modelo de covariância, o do vídeo 43, e não o PLS.', 'Note: the calculation uses the covariance model, the one in video 43, not PLS.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da cadeia de efeitos; probabilidade desejada.', 'chain of effects example; desired probability.'],
      falas: [
        ['Este exemplo repete o guia do pacote que calcula isso no R. Uma causa age sobre o resultado por dois passos no meio, e também direto.', 'This example repeats the guide of the package that calculates this in R. A cause acts on the outcome through two steps in between, and also directly.', (t) => t.receita('model:plausibility chain')],
        ['Vou comparar o desenho inteiro, com as setas.', 'I will compare the whole drawing, with the arrows.', (t) => t.aponta(t.campo(0).locator('select'))],
        ['E digo a probabilidade que me deixaria satisfeito: 80%.', 'And I say the probability that would satisfy me: 80%.', (t) => t.aponta(t.campo(1).locator('input'))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Primeiro lugar, por um fio', 'First place, by a hair'], tela: ['tabela Os modelos mais plausíveis.', 'The most plausible models table.'], segue: true,
      falas: [
        ['Foram 7 modelos na disputa. O meu ficou em primeiro, com 32,3%.', 'There were 7 models in the race. Mine came first, with 32.3%.', (t) => t.ve([0, 0, 1])],
        ['Mas olhe o segundo, sem a seta direta: 32,0%. É um empate.', 'But look at the second, without the direct arrow: 32.0%. It is a tie.', (t) => t.ve([0, 1, 1])],
        ['Ou seja, estes dados não sabem dizer se o efeito direto existe. Se eu mostrasse só o meu modelo, ninguém saberia disso.', 'In other words, these data cannot tell whether the direct effect exists. If I showed only my model, nobody would know that.', (t) => t.conselho(0)],
      ] },
    { nome: ['De onde vem a probabilidade', 'Where the probability comes from'], tela: ['coluna do BIC e seção Critério.', 'BIC column and Criterion section.'], segue: true,
      falas: [
        ['A probabilidade sai do BIC, uma nota que premia o ajuste e cobra por seta. O meu modelo é o zero, e aqui está quanto cada vizinho fica acima.', 'The probability comes from BIC, a score that rewards fit and charges per arrow. My model is the zero, and here is how far above each neighbor is.', (t) => t.aponta(t.tab(0).locator('thead th').nth(2))],
        ['O último, sem a seta do segundo passo para o resultado, fica 9,0 acima. Essa seta faz falta: ele só tem 0,4%.', 'The last one, without the arrow from the second step to the outcome, is 9.0 above. That arrow is needed: it only has 0.4%.', (t) => t.ve([0, 6, 2], [0, 6, 1])],
        ['Para ler a diferença: até 2, a evidência é fraca. De 6 a 10, forte. Acima de 10, muito forte.', 'To read the difference: up to 2, the evidence is weak. From 6 to 10, strong. Above 10, very strong.', (t) => t.criterio(2)],
      ] },
    { nome: ['Quanta confiança eu precisaria ter?', 'How much confidence would I need?'], tela: ['tabela Quanto confiar no seu modelo.', 'How much to trust your model table.'], segue: true,
      falas: [
        ['Essa conta supõe que, antes dos dados, todos os modelos tinham a mesma chance. Mas você tem uma teoria.', 'This calculation assumes that, before the data, all the models had the same chance. But you have a theory.', (t) => t.aponta(t.tab(1))],
        ['Então a ferramenta faz a pergunta ao contrário. Para chegar a 80%, eu já precisaria ter 58,3% de confiança no modelo, antes dos dados.', 'So the tool asks the question the other way around. To reach 80%, I would already need 58.3% confidence in the model, before the data.', (t) => t.ve([1, 3, 1])],
        ['Os estudos anteriores justificam isso? Se sim, argumente. Se não, diga que ainda há dúvida.', 'Do earlier studies justify that? If so, argue for it. If not, say that there is still doubt.', (t) => t.conselho(2)],
      ] },
    { nome: ['Bom ajuste, quinto lugar', 'Good fit, fifth place'], tela: ['relatório dos treze testes de inteligência.', 'thirteen intelligence tests report.'], segue: true,
      falas: [
        ['Segundo exemplo, do artigo que apresentou o método: 145 alunos, treze testes e três habilidades. Agora comparo só o que cada teste mede.', 'Second example, from the article that presented the method: 145 pupils, thirteen tests and three abilities. Now I compare only what each test measures.', (t) => t.outra('model:plausibility intelligence')],
        ['O CFI do modelo é 0,936. Muita gente aceitaria e seguiria em frente.', 'The CFI of the model is 0.936. Many people would accept it and move on.', (t) => t.ve([0, 4, 4])],
        ['Só que ele ficou em 5º lugar entre 30, com menos de 0,1% de probabilidade.', 'Only it came 5th out of 30, with less than 0.1% of probability.', (t) => t.conselho(0)],
        ['O primeiro colocado tem 65,5%. Nele, a habilidade espacial também mede o teste das letras retas e curvas.', 'The first one has 65.5%. In it, the spatial ability also measures the straight and curved letters test.', (t) => t.ve([0, 0, 1])],
      ] },
    { nome: ['E agora, troco o modelo?', 'So do I change the model?'], tela: ['terceiro item de O que fazer e seção Critério.', 'third item in What to do and Criterion section.'], segue: true,
      falas: [
        ['Então troco o meu modelo pelo vencedor? Calma. Primeiro, a teoria. Distinguir letras retas de curvas exige olhar a forma. Faz sentido que seja espacial.', 'So do I swap my model for the winner? Hold on. First, theory. Telling straight letters from curved ones takes looking at the shape. It makes sense that it is spatial.', (t) => t.conselho(2)],
        ['Mesmo assim, essa ideia nasceu destes dados. Ela vira uma hipótese nova, para testar em outra amostra.', 'Even so, this idea was born from these data. It becomes a new hypothesis, to test in another sample.'],
        ['Mudar o desenho só porque a lista mandou ajusta o modelo a esta amostra, e não ao mundo.', 'Changing the drawing only because the list says so fits the model to this sample, not to the world.', (t) => t.criterio(3)],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['seção Critério, primeiro item.', 'Criterion section, first item.'], segue: true,
      falas: [
        ['Probabilidade alta não quer dizer modelo verdadeiro. Ela só compara os modelos da lista.', 'A high probability does not mean a true model. It only compares the models on the list.', (t) => t.criterio(0)],
        ['Se o mundo funciona de um jeito bem diferente, nenhum vizinho vai mostrar isso. Os vizinhos moram na mesma rua.', 'If the world works in a very different way, no neighbor will show it. The neighbors live on the same street.'],
      ] },
    relatar([
      ['<strong>Quantos</strong> modelos e a posição do seu', '<strong>How many</strong> models and the rank of yours', 'No artigo, diga quantos modelos foram comparados e em que posição ficou o seu.', 'In the paper, say how many models were compared and where yours ranked.'],
      ['As <strong>probabilidades</strong> do seu e do rival', 'The <strong>probabilities</strong> of yours and the rival', 'Dê a probabilidade do seu e a do principal concorrente.', 'Give the probability of yours and that of the main competitor.'],
      ['O <strong>porquê teórico</strong> de manter ou mudar', 'The <strong>theoretical reason</strong> to keep or change', 'E explique, pela teoria, por que manteve ou por que mudou.', 'And explain, by theory, why you kept it or why you changed it.'],
    ]),
    enganos([
      ['Parar no <strong>bom ajuste</strong>', 'Stopping at a <strong>good fit</strong>', 'Erro comum: parar no bom ajuste, como se ele provasse o modelo.', 'A common mistake: stopping at a good fit, as if it proved the model.'],
      ['Trocar o modelo e <strong>não contar</strong>', 'Swapping the model and <strong>not telling</strong>', 'Outro, grave: trocar pelo vencedor e escrever como se fosse a hipótese desde o começo.', 'Another, a serious one: swapping for the winner and writing as if it had been the hypothesis from the start.'],
    ]),
    guardar([
      ['Bom ajuste <strong>não basta</strong>', 'A good fit is <strong>not enough</strong>', 'Para guardar. Bom ajuste não basta: compare com os vizinhos.', 'To remember. A good fit is not enough: compare with the neighbors.'],
      ['Empate é <strong>informação</strong>', 'A tie is <strong>information</strong>', 'Um empate também é informação. Conte no texto.', 'A tie is also information. Tell it in the text.'],
      ['Quem decide é a <strong>teoria</strong>', '<strong>Theory</strong> decides', 'E quem decide se o modelo muda é a teoria, e não a lista.', 'And what decides whether the model changes is theory, not the list.'],
    ]),
  ],
  fora: { 43: 'número do vídeo da análise por covariância', 145: 'número de alunos, na descrição do exemplo' },
  artigo: ['O modelo proposto foi comparado com seus vizinhos, com um parâmetro a mais ou a menos, pela probabilidade a posteriori baseada no BIC (Pesigan et al., 2026). Entre sete modelos, foi o mais plausível (32,3%), praticamente empatado com o modelo sem o efeito direto (32,0%; diferença de BIC de 0,0). Os dados não permitem separar os dois.', 'The proposed model was compared with its neighbors, with one parameter more or less, by the BIC-based posterior probability (Pesigan et al., 2026). Among seven models, it was the most plausible (32.3%), practically tied with the model without the direct effect (32.0%; BIC difference of 0.0). The data cannot separate the two.'],
  erros: [
    ['Tratar bom ajuste como prova de que o modelo é o certo.', 'Treating a good fit as proof that the model is the right one.'],
    ['Trocar o modelo pelo vencedor sem apoio da teoria.', 'Swapping the model for the winner without support from theory.'],
    ['Apresentar como hipótese original uma ligação sugerida pelos dados.', 'Presenting as an original hypothesis a link suggested by the data.'],
    ['Ler a probabilidade como a chance de o modelo ser verdadeiro.', 'Reading the probability as the chance that the model is true.'],
  ],
  exercicio: ['No exemplo da cadeia, troque a probabilidade desejada para 60. Quanta confiança prévia ela pede agora?', 'In the chain example, change the desired probability to 60. How much prior confidence does it ask for now?'],
}
