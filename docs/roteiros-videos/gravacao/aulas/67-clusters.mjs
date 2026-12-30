import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const nuvem = (cx, cy, cor, n, s) => Array.from({ length: n }, (_, i) => { const a = (i * 2.4) + s, r = 14 + 13 * Math.sqrt(i) ; return `<circle cx="${(cx + r * Math.cos(a)).toFixed(0)}" cy="${(cy + r * Math.sin(a) * 0.8).toFixed(0)}" r="9" fill="${cor}"/>` }).join('')
const grupos = (cores) => [[200, 120], [440, 250], [660, 110]].map(([x, y], i) => nuvem(x, y, cores[i], 13, i)).join('')
export default {
  titulo: ['Agrupar casos parecidos', 'Group similar cases'],
  arquivo: ['casos-parecidos', 'similar-cases'],
  exemplos: ['Crimes nos 50 estados americanos e medidas de pinguins (n = 342)', 'Crime in the 50 American states and penguin measurements (n = 342)'],
  receitas: ['data:clusters crime', 'data:clusters penguins'],
  antes: ['Vídeo 14', 'Video 14'],
  objetivo: ['Juntar em grupos os casos com números parecidos, por k-médias ou pelo método hierárquico, escolher quantos grupos ficam e saber até onde confiar neles.', 'Put cases with similar numbers together in groups, by k-means or by the hierarchical method, choose how many groups to keep and know how far to trust them.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Arrumar a gaveta', 'Tidy the drawer'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Que estados são parecidos?', 'Which states are alike?'], ['50 estados, 4 números de cada um', '50 states, 4 numbers for each one'], ['Ninguém disse <strong>quais são os grupos</strong>', 'Nobody said <strong>what the groups are</strong>']),
      falas: [
        ['Imagine uma tabela com 50 estados americanos e quatro números de cada um, quase todos sobre crimes.', 'Imagine a table with 50 American states and four numbers for each one, almost all about crime.', (t) => t.revela(1)],
        ['Você quer juntar os parecidos, como quem arruma uma gaveta. Só que ninguém disse quais são os grupos.', 'You want to put the similar ones together, like tidying a drawer. Only nobody said what the groups are.', (t) => t.revela(2)],
        ['A análise de agrupamentos faz essa arrumação pelos números.', 'Cluster analysis does this tidying by the numbers.'],
      ] },
    { nome: ['Perto é parecido', 'Close means similar'], tela: ['cartão: pontos cinza; depois, coloridos em três grupos.', 'card: gray dots; then colored in three groups.'],
      cartao: (t) => d(t.L('Quem está perto fica junto', 'Those who are close stay together'), 860, 370, `${grupos(['#9fb3b7', '#9fb3b7', '#9fb3b7'])}<g data-p="1">${grupos(['#1f5c66', '#e08a1e', '#8c6bb1'])}</g>`),
      falas: [
        ['Cada ponto é um caso. Números parecidos deixam os pontos perto um do outro.', 'Each dot is a case. Similar numbers put the dots close to each other.'],
        ['A conta junta quem está perto e separa quem está longe.', 'The calculation joins those who are close and separates those who are far.', (t) => t.revela(1)],
        ['Há dois caminhos. Nas k-médias, você diz quantos grupos quer, e cada caso vai para o centro mais próximo.', 'There are two ways. In k-means, you say how many groups you want, and each case goes to the nearest center.'],
        ['No hierárquico, cada caso começa sozinho, e os mais parecidos vão se juntando, até virar um grupo só.', 'In the hierarchical way, each case starts alone, and the most similar ones keep joining, until there is only one group.'],
      ] },
    usar([
      ['Para <strong>descrever</strong>, sem grupos prontos', 'To <strong>describe</strong>, with no ready groups', 'Use para descrever pessoas, empresas, cidades ou países, quando os grupos não existem de antemão.', 'Use it to describe people, companies, cities or countries, when the groups do not exist beforehand.'],
      ['Com colunas em <strong>números</strong>', 'With columns in <strong>numbers</strong>', 'As colunas precisam ser números. Deixe de fora as que dizem quase a mesma coisa, senão o assunto conta em dobro.', 'The columns must be numbers. Leave out those that say almost the same thing, or the subject counts twice.'],
      ['Quer a <strong>chance</strong> de cada tipo? <strong>Tipos de pessoas</strong>', 'Want the <strong>chance</strong> of each type? <strong>Types of people</strong>', 'Se você quer a chance de cada pessoa ser de cada tipo, use os tipos de pessoas, do vídeo 28.', 'If you want the chance of each person being of each type, use types of people, in video 28.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos crimes; método e Mais opções.', 'crime example; method and More options.'],
      falas: [
        ['Abro o exemplo dos estados. Os dados são de 1973.', 'I open the states example. The data are from 1973.', (t) => t.receita('data:clusters crime')],
        ['O método é o de Ward, um hierárquico que procura grupos bem compactos.', 'The method is Ward’s, a hierarchical one that looks for compact groups.', (t) => t.aponta(t.campo(1).locator('select'))],
        ['Deixo os dados dizerem quantos grupos.', 'I let the data say how many groups.', (t) => t.aponta(t.campo(2).locator('select'))],
        ['E, em Mais opções, peso igual para todas as colunas. Sem isso, a que tem os números maiores manda sozinha.', 'And, under More options, equal weight for all columns. Without that, the one with the largest numbers rules alone.', async (t) => { await t.mais(); await t.aponta(t.campo(3).locator('select')) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quem são os grupos?', 'Who are the groups?'], tela: ['tabelas Quem são os grupos? e Como é cada grupo?', 'Who are the groups? and What is each group like? tables.'], segue: true,
      falas: [
        ['Saíram dois grupos: um com 31 estados e outro com 19.', 'Two groups came out: one with 31 states and another with 19.', (t) => t.ve([0, 0, 1], [0, 1, 1])],
        ['Quem são eles? No primeiro, as prisões por homicídio são 5,00 por 100 mil pessoas. No segundo, 12,33.', 'Who are they? In the first, murder arrests are 5.00 per 100 thousand people. In the second, 12.33.', (t) => t.ve([1, 0, 1], [1, 0, 2])],
        ['Por agressão, 116,48 contra 259,32. Mais que o dobro.', 'For assault, 116.48 against 259.32. More than double.', (t) => t.ve([1, 1, 1], [1, 1, 2])],
        ['Já a população urbana quase não muda: 63,84% e 68,32%. O que separa os grupos é o crime, e não o tamanho das cidades.', 'The urban population hardly changes: 63.84% and 68.32%. What separates the groups is crime, not the size of the cities.', (t) => t.ve([1, 2, 1], [1, 2, 2])],
      ] },
    { nome: ['O desenho das junções', 'The drawing of the joins'], tela: ['dendrograma.', 'dendrogram.'], segue: true,
      falas: [
        ['Este desenho se chama dendrograma. Ele conta a história das junções, da esquerda para a direita.', 'This drawing is called a dendrogram. It tells the story of the joins, from left to right.', (t) => t.aponta(t.fig(0))],
        ['As que acontecem cedo unem casos muito parecidos. As últimas, bem à direita, unem grupos diferentes.', 'Those that happen early join very similar cases. The last ones, far to the right, join different groups.'],
        ['Um salto grande antes de uma junção é sinal de que ali havia dois grupos separados.', 'A large jump before a join is a sign that there were two separate groups there.'],
      ] },
    { nome: ['Os grupos são nítidos?', 'Are the groups clear?'], tela: ['tabela Quantos grupos? e primeiro item de O que fazer.', 'How many groups? table and first item in What to do.'], segue: true,
      falas: [
        ['E por que dois? Por causa da silhueta. Ela compara a distância de cada caso ao próprio grupo com a distância ao grupo vizinho.', 'And why two? Because of the silhouette. It compares the distance of each case to its own group with the distance to the neighboring group.', (t) => t.aponta(t.tab(2).locator('thead'))],
        ['Com 2 grupos, 0,405, a maior de todas. Com 3, cai para 0,310.', 'With 2 groups, 0.405, the highest of all. With 3, it falls to 0.310.', (t) => t.ve([2, 0, 1], [2, 1, 1])],
        ['Mas 0,40 ainda é uma separação fraca. Os grupos se misturam nas bordas. Servem para descrever, e não para carimbar.', 'But 0.40 is still a weak separation. The groups blend at the edges. They are good for describing, not for stamping labels.', (t) => t.conselho(0)],
      ] },
    { nome: ['O número ou a teoria?', 'The number or the theory?'], tela: ['relatório dos pinguins, k-médias com três grupos.', 'penguins report, k-means with three groups.'], segue: true,
      falas: [
        ['Segundo exemplo: 342 pinguins e quatro medidas do corpo. Usei as k-médias e pedi 3 grupos, porque sei que são três espécies.', 'Second example: 342 penguins and four body measurements. I used k-means and asked for 3 groups, because I know there are three species.', (t) => t.outra('data:clusters penguins')],
        ['A ferramenta fez, mas avisou: com 2 grupos, a separação seria maior, 0,53.', 'The tool did it, but warned: with 2 groups, the separation would be greater, 0.53.', (t) => t.conselho(2)],
        ['Olhe o grupo 2. Eles pesam em média 5076,02 gramas. Os outros, menos de 4 mil. São os grandalhões, e os outros dois se parecem mais.', 'Look at group 2. They weigh 5076.02 grams on average. The others, less than 4 thousand. These are the big ones, and the other two are more alike.', (t) => t.ve([1, 3, 2])],
        ['Quem decide? Você, com o número e a teoria na mão. E explica no texto por que escolheu.', 'Who decides? You, with the number and the theory in hand. And you explain in the text why you chose.'],
      ] },
    { nome: ['A armadilha do teste', 'The test trap'], tela: ['quarto item de O que fazer.', 'fourth item in What to do.'], segue: true,
      falas: [
        ['Agora, a armadilha. Muita gente faz os grupos e depois testa se eles são diferentes nas mesmas colunas.', 'Now, the trap. Many people build the groups and then test whether they differ on the same columns.', (t) => t.conselho(3)],
        ['Claro que são. Foram montados para isso. É como separar as pessoas pela altura e comemorar que um grupo é mais alto.', 'Of course they do. They were built for that. It is like splitting people by height and celebrating that one group is taller.'],
        ['Compare os grupos em outra coluna, que não entrou na conta.', 'Compare the groups on another column, one that did not enter the calculation.'],
      ] },
    relatar([
      ['O <strong>método</strong> e as <strong>colunas</strong>', 'The <strong>method</strong> and the <strong>columns</strong>', 'No artigo, diga o método, as colunas usadas e se elas tinham o mesmo peso.', 'In the paper, say the method, the columns used and whether they had the same weight.'],
      ['Como escolheu <strong>quantos</strong> grupos', 'How you chose <strong>how many</strong> groups', 'Diga como escolheu quantos grupos, com a silhueta.', 'Say how you chose how many groups, with the silhouette.'],
      ['O <strong>tamanho</strong> e o <strong>perfil</strong> de cada um', 'The <strong>size</strong> and <strong>profile</strong> of each one', 'E mostre o tamanho e o perfil de cada um.', 'And show the size and profile of each one.'],
    ]),
    enganos([
      ['Achar que os grupos <strong>existem</strong> porque a conta os deu', 'Thinking the groups <strong>exist</strong> because the calculation gave them', 'Erro comum: achar que os grupos existem porque a conta os deu. Ela sempre dá algum grupo.', 'A common mistake: thinking the groups exist because the calculation gave them. It always gives some group.'],
      ['Misturar <strong>códigos</strong> com números', 'Mixing <strong>codes</strong> with numbers', 'Outro: pôr códigos, como 1 para norte e 2 para sul. A distância entre códigos não quer dizer nada.', 'Another: using codes, such as 1 for north and 2 for south. The distance between codes means nothing.'],
    ]),
    guardar([
      ['Junta casos com números <strong>parecidos</strong>', 'Joins cases with <strong>similar</strong> numbers', 'Para guardar. O agrupamento junta casos com números parecidos.', 'To remember. Clustering joins cases with similar numbers.'],
      ['A <strong>silhueta</strong> diz se são nítidos', 'The <strong>silhouette</strong> tells whether they are clear', 'A silhueta diz se os grupos são nítidos.', 'The silhouette tells whether the groups are clear.'],
      ['Compare-os em <strong>outra</strong> coluna', 'Compare them on <strong>another</strong> column', 'E, para comparar os grupos, use outra coluna.', 'And, to compare the groups, use another column.'],
    ]),
  ],
  fora: { 100: 'por 100 mil habitantes', 1973: 'ano dos dados, na descrição do exemplo', 28: 'número do vídeo dos tipos de pessoas' },
  artigo: ['Os 50 estados foram agrupados pelo método de Ward, com as quatro colunas padronizadas. A silhueta média foi maior com dois grupos (0,405, ante 0,310 com três), uma separação fraca. O primeiro grupo (n = 31) tem taxas de prisão abaixo da média; o segundo (n = 19), acima, com 12,33 prisões por homicídio por 100 mil habitantes, ante 5,00 no primeiro.', 'The 50 states were grouped by Ward’s method, with the four columns standardized. The mean silhouette was highest with two groups (0.405, against 0.310 with three), a weak separation. The first group (n = 31) has arrest rates below the mean; the second (n = 19), above it, with 12.33 murder arrests per 100,000 inhabitants, against 5.00 in the first.'],
  erros: [
    ['Testar os grupos nas mesmas colunas que os formaram.', 'Testing the groups on the same columns that formed them.'],
    ['Não padronizar colunas com escalas muito diferentes.', 'Not standardizing columns with very different scales.'],
    ['Tratar grupos de separação fraca como categorias reais.', 'Treating weakly separated groups as real categories.'],
    ['Não contar como o número de grupos foi escolhido.', 'Not saying how the number of groups was chosen.'],
  ],
  exercicio: ['No exemplo dos estados, troque o método de Ward pelas k-médias. Os grupos continuam com 31 e 19 estados?', 'In the states example, change Ward’s method to k-means. Do the groups still have 31 and 19 states?'],
}
