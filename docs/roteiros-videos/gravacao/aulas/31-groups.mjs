import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const mod = (x, v, w, cor) => `<ellipse cx="${x}" cy="150" rx="90" ry="50" fill="#e3efef" stroke="${cor}" stroke-width="3"/><ellipse cx="${x + 300}" cy="150" rx="90" ry="50" fill="#f9ead2" stroke="${cor}" stroke-width="3"/><line x1="${x + 92}" y1="150" x2="${x + 205}" y2="150" stroke="${cor}" stroke-width="${w}"/><text x="${x + 150}" y="125" text-anchor="middle" font-size="28" font-weight="600" fill="#0f2f36">${v}</text>`
export default {
  titulo: ['Comparar os caminhos entre grupos', 'Compare paths between groups'],
  arquivo: ['comparar-grupos', 'compare-groups'],
  exemplos: ['Reputação corporativa, clientes de dois tipos de serviço (n = 125 e 219), e influenciadores (n = 122 e 100)', 'Corporate reputation, customers of two service types (n = 125 and 219), and influencers (n = 122 and 100)'],
  receitas: ['model:groups corp', 'model:groups influencer'],
  antes: ['Vídeos 1 a 5', 'Videos 1 to 5'],
  objetivo: ['Comparar um modelo PLS-SEM entre dois grupos na ordem certa: primeiro a medida (MICOM), depois os caminhos, e saber quando não comparar.', 'Compare a PLS-SEM model between two groups in the right order: first the measurement (MICOM), then the paths, and know when not to compare.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Vale para todo mundo?', 'Does it hold for everyone?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O modelo vale para todo mundo?', 'Does the model hold for everyone?'], ['Para uns, a satisfação segura o cliente', 'For some, satisfaction keeps the customer'], ['Para outros, é a <strong>simpatia</strong> pela empresa?', 'For others, is it <strong>liking</strong> the company?']),
      falas: [
        ['Seu modelo diz que cliente satisfeito fica. Mas isso vale igual para todo tipo de cliente?', 'Your model says that satisfied customers stay. But does that hold equally for every kind of customer?', (t) => t.revela(1)],
        ['Talvez, para uns, pese mais a satisfação, e para outros, gostar da empresa.', 'Maybe for some satisfaction weighs more, and for others, liking the company.', (t) => t.revela(2)],
        ['Se você junta todos, a média esconde os dois. Neste vídeo, vamos separar e comparar.', 'If you put everyone together, the average hides both. In this video, we split and compare.'],
      ] },
    { nome: ['A armadilha de comparar no olho', 'The trap of comparing by eye'], tela: ['cartão: dois modelos, 0,60 e 0,44.', 'card: two models, 0.60 and 0.44.'],
      cartao: (t) => d(t.L('São diferentes mesmo?', 'Are they really different?'), 1000, 260, `<g data-p="1">${mod(100, t.L('0,60', '0.60'), 12, '#1f5c66')}<text x="250" y="240" text-anchor="middle" font-size="25" fill="#48646a">${t.L('grupo 1', 'group 1')}</text></g><g data-p="2">${mod(600, t.L('0,44', '0.44'), 7, '#b45f00')}<text x="750" y="240" text-anchor="middle" font-size="25" fill="#48646a">${t.L('grupo 2', 'group 2')}</text></g>`),
      falas: [
        ['O erro mais comum é rodar o modelo duas vezes e comparar no olho.', 'The most common mistake is to run the model twice and compare by eye.', (t) => t.revela(2)],
        ['Um deu 0,60 e o outro, 0,44. Parece diferente. Mas, se você sorteasse os clientes em dois grupos quaisquer, também sairiam números diferentes.', 'One gave 0.60 and the other, 0.44. It looks different. But if you drew the customers into any two groups, different numbers would come out too.'],
        ['A pergunta é se a diferença é maior do que a do sorteio. É isso que o teste de permutação faz.', 'The question is whether the difference is larger than the one from the draw. That is what the permutation test does.'],
      ] },
    usar([
      ['Um modelo <strong>já calculado</strong> e uma coluna de grupo', 'A model <strong>already calculated</strong> and a group column', 'Use depois de ter o modelo pronto, com uma coluna que separa os casos: sexo, país, tipo de cliente.', 'Use it once the model is ready, with a column that splits the cases: sex, country, type of customer.'],
      ['Grupos com <strong>gente suficiente</strong>', 'Groups with <strong>enough people</strong>', 'Cada grupo precisa de gente suficiente para o modelo sozinho.', 'Each group needs enough people for the model on its own.'],
      ['Não sabe quais são os grupos? <strong>FIMIX ou POS</strong>', 'Do not know the groups? <strong>FIMIX or POS</strong>', 'Se você acha que há grupos, mas não sabe quais, os vídeos são outros: FIMIX e POS.', 'If you think there are groups but do not know which, the videos are others: FIMIX and POS.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação corporativa; coluna e grupos.', 'corporate reputation example; column and groups.'],
      falas: [
        ['Abro o exemplo da reputação corporativa. O modelo já vem calculado.', 'I open the corporate reputation example. The model comes already calculated.', (t) => t.receita('model:groups corp')],
        ['Aqui, a coluna que separa: o tipo de serviço. E os dois grupos, com 125 e 219 clientes.', 'Here, the column that splits: the type of service. And the two groups, with 125 and 219 customers.', (t) => t.aponta(t.campo(0), t.campo(1), t.campo(2))],
        ['A ferramenta vai embaralhar os clientes entre os grupos 1000 vezes, para saber que diferença o acaso produz.', 'The tool will shuffle the customers between the groups 1000 times, to learn what difference chance produces.'],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Primeiro a régua', 'First the ruler'], tela: ['tabela 1, Os constructos são medidos do mesmo jeito.', 'table 1, Are the constructs measured the same way.'], segue: true,
      falas: [
        ['Antes dos caminhos, a régua. Não adianta comparar alturas se um grupo mediu em centímetros e o outro em polegadas.', 'Before the paths, the ruler. There is no point comparing heights if one group measured in centimeters and the other in inches.', (t) => t.aponta(t.tab(0).locator('thead'))],
        ['Este teste se chama MICOM. Ele vê se cada constructo é montado do mesmo jeito nos dois grupos.', 'This test is called MICOM. It checks whether each construct is built the same way in both groups.'],
        ['Para a competência, a correlação c é 0,993. O mínimo esperado era 0,986, então passou.', 'For competence, the c correlation is 0.993. The minimum expected was 0.986, so it passed.', (t) => t.ve([0, 0, 1], [0, 0, 2])],
        ['Todos passaram. Podemos olhar os caminhos.', 'They all passed. We can look at the paths.', (t) => t.criterio(0)],
      ] },
    { nome: ['Agora os caminhos', 'Now the paths'], tela: ['tabela 2, Os caminhos mudam entre os grupos.', 'table 2, Do the paths change between the groups.'], segue: true,
      falas: [
        ['Da satisfação para a lealdade, 0,598 no grupo 1 e 0,440 no grupo 2.', 'From satisfaction to loyalty, 0.598 in group 1 and 0.440 in group 2.', (t) => t.ve([1, 4, 1], [1, 4, 2])],
        ['A diferença é 0,159, com valor-p de 0,069. Não passa de 0,05: sem diferença clara.', 'The difference is 0.159, with a p-value of 0.069. It is not below 0.05: no clear difference.', (t) => t.ve([1, 4, 3], [1, 4, 4])],
        ['A simpatia faz o contrário: 0,206 em um e 0,418 no outro. O valor-p, 0,067, também não basta.', 'Liking does the opposite: 0.206 in one and 0.418 in the other. The p-value, 0.067, is not enough either.', (t) => t.ve([1, 3, 1], [1, 3, 2], [1, 3, 4])],
      ] },
    { nome: ['Quando os testes discordam', 'When the tests disagree'], tela: ['abrir "Outros testes da diferença".', 'open "Other tests of the difference".'], segue: true,
      falas: [
        ['Há outros dois testes. Para esse mesmo caminho, eles dão 0,041 e 0,046, abaixo de 0,05.', 'There are two other tests. For that same path, they give 0.041 and 0.046, below 0.05.', async (t) => { await t.dobra(1); await t.ve([3, 4, 2], [3, 4, 3]) }],
        ['E agora? Não escolha o que agrada. Quando eles discordam, o honesto é dizer que a evidência está na fronteira.', 'Now what? Do not choose the one you like. When they disagree, the honest thing is to say that the evidence is on the borderline.'],
        ['A ferramenta conclui pela permutação, que exige menos dos dados.', 'The tool concludes from the permutation test, which asks less of the data.'],
      ] },
    { nome: ['Então posso juntar?', 'So can I put them together?'], tela: ['abrir "Médias e variâncias" e o quadro "O que fazer".', 'open "Means and variances" and the "What to do" box.'], segue: true,
      falas: [
        ['Se as médias e as variâncias também forem iguais, a invariância é completa.', 'If the means and variances are also equal, invariance is complete.', async (t) => { await t.dobra(0); await t.aponta(t.tab(2).locator('thead')) }],
        ['É o caso aqui, e por isso a ferramenta diz que você pode analisar os casos juntos. Isso também é um bom resultado.', 'That is the case here, so the tool says you can analyze the cases together. That is a good result too.', (t) => t.conselho(0)],
      ] },
    { nome: ['Quando a régua muda', 'When the ruler changes'], tela: ['relatório dos influenciadores, tabela 1.', 'influencers report, table 1.'], segue: true,
      falas: [
        ['Segundo exemplo: dois grupos que viram influenciadores diferentes.', 'Second example: two groups who saw different influencers.', (t) => t.outra('model:groups influencer')],
        ['A qualidade percebida não passou. A correlação é 0,999 e parece ótima, mas o valor-p é 0,048.', 'Perceived quality did not pass. The correlation is 0.999 and looks great, but the p-value is 0.048.', (t) => t.ve([0, 2, 1], [0, 2, 3])],
        ['Quer dizer que os itens pesam diferente em cada grupo. Ela não é exatamente a mesma coisa nos dois.', 'It means the items weigh differently in each group. It is not exactly the same thing in both.'],
      ] },
    { nome: ['O que ainda dá para comparar', 'What can still be compared'], tela: ['tabela 2, linhas marcadas com não comparar.', 'table 2, rows marked do not compare.'], segue: true,
      falas: [
        ['Os caminhos ligados a ela saem marcados: não comparar.', 'The paths linked to it come out marked: do not compare.', (t) => t.ve([1, 1, 5], [1, 4, 5])],
        ['Os outros continuam valendo. Da intenção de compra para o quanto a pessoa pagaria, 0,338 contra 0,541, com valor-p de 0,053.', 'The others still count. From purchase intention to how much the person would pay, 0.338 against 0.541, with a p-value of 0.053.', (t) => t.ve([1, 6, 1], [1, 6, 2], [1, 6, 4])],
        ['Quase. E quase se escreve como sem diferença clara.', 'Almost. And almost is written as no clear difference.'],
      ] },
    relatar([
      ['O <strong>MICOM</strong> antes dos caminhos', '<strong>MICOM</strong> before the paths', 'No artigo, apresente primeiro o MICOM, passo a passo.', 'In the paper, present MICOM first, step by step.'],
      ['Os dois coeficientes, a <strong>diferença</strong> e o valor-p', 'Both coefficients, the <strong>difference</strong> and the p-value', 'Depois, os dois coeficientes, a diferença e o valor-p de cada caminho.', 'Then both coefficients, the difference and the p-value of each path.'],
      ['Quantos <strong>sorteios</strong> e o tamanho dos grupos', 'How many <strong>draws</strong> and the group sizes', 'E diga quantos sorteios fez e o tamanho de cada grupo.', 'And say how many draws you made and the size of each group.'],
    ]),
    enganos([
      ['“Significativo em um, não no outro”', '“Significant in one, not in the other”', 'Erro comum: dizer que os grupos diferem porque o caminho foi significativo em um e não no outro. Isso não testa a diferença.', 'A common mistake: saying that the groups differ because the path was significant in one and not in the other. That does not test the difference.'],
      ['Pular a <strong>régua</strong>', 'Skipping the <strong>ruler</strong>', 'Outro: ir direto aos caminhos, sem conferir a medida.', 'Another: going straight to the paths without checking the measurement.'],
    ]),
    guardar([
      ['Primeiro a <strong>medida</strong>, depois os caminhos', 'First the <strong>measurement</strong>, then the paths', 'Para guardar. Primeiro a medida, depois os caminhos.', 'To remember. First the measurement, then the paths.'],
      ['Teste a <strong>diferença</strong>, não cada grupo', 'Test the <strong>difference</strong>, not each group', 'Teste a diferença, e não cada grupo sozinho.', 'Test the difference, not each group on its own.'],
      ['Se a régua mudou, <strong>não compare</strong>', 'If the ruler changed, <strong>do not compare</strong>', 'E, se a régua mudou, não compare.', 'And, if the ruler changed, do not compare.'],
    ]),
  ],
  fora: { '0,60': 'arredondamento de 0,598', '0,44': 'arredondamento de 0,440', '0,05': 'limite do valor-p' },
  artigo: ['A invariância composicional foi sustentada para todos os constructos (MICOM, 1.000 permutações). Nenhum caminho diferiu entre os grupos (n = 125 e 219): a maior diferença com evidência na fronteira foi a da satisfação sobre a lealdade (0,60 e 0,44; diferença = 0,16; p = 0,069 na permutação e 0,041 no PLS-MGA).', 'Compositional invariance was supported for all constructs (MICOM, 1,000 permutations). No path differed between the groups (n = 125 and 219): the largest borderline difference was that of satisfaction on loyalty (0.60 and 0.44; difference = 0.16; p = 0.069 with the permutation test and 0.041 with PLS-MGA).'],
  erros: [
    ['Comparar a significância de cada grupo em vez da diferença.', 'Comparing the significance of each group instead of the difference.'],
    ['Pular o MICOM.', 'Skipping MICOM.'],
    ['Escolher, entre os testes, o que deu significativo.', 'Choosing, among the tests, the one that came out significant.'],
    ['Comparar grupos pequenos demais para o modelo.', 'Comparing groups too small for the model.'],
  ],
  exercicio: ['Abra a tabela de R² de cada grupo no primeiro exemplo. Em qual deles a lealdade é mais explicada?', 'Open the table with the R² of each group in the first example. In which one is loyalty better explained?'],
}
