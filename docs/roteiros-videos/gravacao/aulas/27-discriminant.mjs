import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const sorte = (k) => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const nuvem = (x, y, c, k) => Array.from({ length: 26 }, (_, i) => { const r = Math.sqrt(sorte(k + i)) * 1.0, a = sorte(k + 50 + i) * 6.283, u = r * Math.cos(a) * 95, w = r * Math.sin(a) * 26; return `<circle cx="${x + u * 0.8 - w * 0.6}" cy="${y - u * 0.6 - w * 0.8}" r="8" fill="${c}" fill-opacity=".75"/>` }).join('')
export default {
  titulo: ['Descobrir o que separa os grupos', 'Find what separates the groups'],
  arquivo: ['analise-discriminante', 'discriminant-analysis'],
  exemplos: ['Medidas de pinguins de três espécies (n = 342) e testes em duas escolas (n = 301)', 'Measurements of penguins of three species (n = 342) and tests in two schools (n = 301)'],
  receitas: ['data:discriminant penguins', 'data:discriminant abilities'],
  antes: ['Vídeo 19', 'Video 19'],
  objetivo: ['Ver quais variáveis, juntas, separam grupos conhecidos, medir o acerto contra a aposta no maior grupo e não confundir separar com explicar.', 'See which variables, together, separate known groups, measure the hits against betting on the largest group and not confuse separating with explaining.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Que bicho é esse?', 'What animal is this?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['De que espécie é este pinguim?', 'What species is this penguin?'], ['Você só tem uma régua e uma balança', 'All you have is a ruler and a scale'], ['Que medidas <strong>denunciam</strong> a espécie?', 'Which measurements <strong>give away</strong> the species?']),
      falas: [
        ['Você encontra um pinguim e precisa dizer a espécie. Só tem uma régua e uma balança.', 'You find a penguin and must name its species. All you have is a ruler and a scale.', (t) => t.revela(1)],
        ['Um especialista bate o olho e sabe. Ele aprendeu quais medidas denunciam a espécie, e como combiná-las.', 'An expert takes one look and knows. They have learned which measurements give the species away, and how to combine them.', (t) => t.revela(2)],
        ['A análise discriminante aprende a mesma coisa, a partir de casos em que a espécie já é conhecida.', 'Discriminant analysis learns the same thing, from cases where the species is already known.'],
      ] },
    { nome: ['Duas medidas juntas', 'Two measurements together'], tela: ['cartão: dois grupos que se misturam em cada eixo e se separam na diagonal.', 'card: two groups that overlap on each axis and come apart on the diagonal.'],
      cartao: (t) => d(t.L('Sozinhas não separam, juntas separam', 'Alone they do not separate, together they do'), 760, 400, `<line x1="150" y1="350" x2="650" y2="350" stroke="#48646a" stroke-width="3"/><line x1="150" y1="350" x2="150" y2="30" stroke="#48646a" stroke-width="3"/><text x="400" y="390" text-anchor="middle" font-size="24" fill="#48646a">${t.L('comprimento do bico', 'bill length')}</text><text x="136" y="200" text-anchor="end" font-size="24" fill="#48646a">${t.L('altura', 'depth')}</text>${nuvem(350, 150, '#1f5c66', 1)}${nuvem(440, 235, '#e08a1e', 200)}<g data-p="1"><line x1="255" y1="300" x2="560" y2="75" stroke="#8c2f2f" stroke-width="5" stroke-dasharray="14 9"/></g>`),
      falas: [
        ['Veja dois grupos. Olhando só o comprimento do bico, eles se misturam. Só a altura, também.', 'Look at two groups. By bill length alone, they overlap. By depth alone, they do too.'],
        ['Mas, combinando as duas, uma linha inclinada separa quase todo mundo.', 'But, by combining the two, a slanted line separates almost everyone.', (t) => t.revela(1)],
        ['Essa combinação se chama função discriminante. É uma soma das medidas, cada uma com um peso.', 'That combination is called a discriminant function. It is a sum of the measurements, each with a weight.'],
      ] },
    usar([
      ['Os grupos <strong>já são conhecidos</strong>', 'The groups are <strong>already known</strong>', 'Use quando os grupos já são conhecidos: espécie, escola, quem ficou e quem saiu.', 'Use it when the groups are already known: species, school, who stayed and who left.'],
      ['Várias medidas em <strong>números</strong>', 'Several measurements in <strong>numbers</strong>', 'E quando você tem várias medidas em números para distingui-los.', 'And when you have several numeric measurements to tell them apart.'],
      ['Grupos <strong>desconhecidos</strong>: Tipos de pessoas', '<strong>Unknown</strong> groups: Types of people', 'Se você não sabe quais são os grupos e quer descobri-los, a análise é outra: Tipos de pessoas.', 'If you do not know the groups and want to find them, it is another analysis: Types of people.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos pinguins; dois campos.', 'penguins example; two fields.'],
      falas: [
        ['Abro o exemplo com 342 pinguins de três espécies. Em Grupos, a espécie.', 'I open the example with 342 penguins of three species. In Groups, the species.', async (t) => { await t.receita('data:discriminant penguins'); await t.aponta(t.campo(0)) }],
        ['E aqui as quatro medidas que podem separá-las: o bico, a nadadeira e o peso.', 'And here the four measurements that may separate them: the bill, the flipper and the weight.', (t) => t.aponta(t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Acerta o grupo?', 'Does it get the group right?'], tela: ['tabela Acerta o grupo.', 'Does it get the group right table.'], segue: true,
      falas: [
        ['Esta tabela cruza a espécie verdadeira com a que o cálculo adivinhou. Na diagonal estão os acertos.', 'This table crosses the true species with the one the calculation guessed. The hits are on the diagonal.', (t) => t.ve([0, 0, 1], [0, 1, 2], [0, 2, 3])],
        ['Dos Gentoo, acertou todos os 123. Dos Chinstrap, 65, e confundiu 3 com Adelie.', 'Of the Gentoo, it got all 123 right. Of the Chinstrap, 65, and it took 3 for Adelie.', (t) => t.ve([0, 2, 3], [0, 1, 2], [0, 1, 1])],
        ['No total, 98,5% de acerto. É ótimo, mas compare com o quê?', 'Overall, 98.5% right. That is great, but compared with what?', (t) => t.aponta(t.tab(0).locator('.hint').last())],
      ] },
    { nome: ['Compare com a aposta cega', 'Compare with the blind bet'], tela: ['segundo item de "O que fazer".', 'second item in "What to do".'], segue: true,
      falas: [
        ['Se você chutasse sempre a espécie mais comum, acertaria 44%. O ganho é a distância entre os dois.', 'If you always guessed the most common species, you would be right 44% of the time. The gain is the distance between the two.', (t) => t.conselho(1)],
        ['Isso evita uma ilusão. Quando 90 em cada 100 clientes ficam, dizer sempre que ficam acerta 90%, e não serve para nada.', 'This avoids an illusion. When 90 out of every 100 customers stay, always saying they stay is right 90% of the time, and is useless.'],
        ['E cada caso é adivinhado sem participar da conta, para o acerto não parecer melhor do que é.', 'And each case is guessed without taking part in the sums, so that the hits do not look better than they are.', (t) => t.criterio(2)],
      ] },
    { nome: ['O que mais separa', 'What separates most'], tela: ['tabela O que mais separa, Função 1.', 'What separates most table, Function 1.'], segue: true,
      falas: [
        ['Agora, quais medidas denunciam a espécie. Na função 1, a nadadeira tem 0,48, e a altura do bico, −0,37.', 'Now, which measurements give the species away. In function 1, the flipper has 0.48, and bill depth, −0.37.', (t) => t.ve([1, 2, 1], [1, 1, 1])],
        ['Sinais contrários: de um lado ficam os de nadadeira longa e bico baixo.', 'Opposite signs: on one side are those with a long flipper and a shallow bill.'],
        ['Na função 2, manda o comprimento do bico: 0,74.', 'In function 2, bill length rules: 0.74.', (t) => t.ve([1, 0, 2])],
      ] },
    { nome: ['Quantas funções e o mapa', 'How many functions, and the map'], tela: ['tabela Quantas funções importam; depois o gráfico.', 'How many functions matter table; then the chart.'], segue: true,
      falas: [
        ['Com três grupos, cabem duas funções. A primeira faz 86,6% da separação.', 'With three groups, two functions fit. The first does 86.6% of the separation.', (t) => t.ve([2, 0, 1])],
        ['O lambda de Wilks é 0,019. Perto de zero, os grupos ficam bem separados.', 'Wilks’ lambda is 0.019. Near zero, the groups are well separated.', (t) => t.ve([2, 0, 3])],
        ['No mapa dá para ver: a primeira função afasta uma espécie das outras duas, e a segunda separa as que sobraram.', 'You can see it on the map: the first function moves one species away from the other two, and the second separates the ones left.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['Um caso menos fácil', 'A less easy case'], tela: ['relatório das duas escolas.', 'two schools report.'], segue: true,
      falas: [
        ['Com gente, quase nunca é tão limpo. Aqui, nove testes tentam adivinhar a escola de 301 alunos.', 'With people, it is almost never that clean. Here, nine tests try to guess the school of 301 pupils.', (t) => t.outra('data:discriminant abilities')],
        ['Acerta 70%, contra 52% da aposta cega. Ajuda, mas erra três em cada dez.', 'It is right 70% of the time, against 52% for the blind bet. It helps, but it misses three in every ten.', (t) => t.conselho(1)],
        ['O que mais separa é completar frases, 0,52, e a soma rápida vai para o outro lado, com −0,43. Cada escola tem o seu forte.', 'What separates most is sentence completion, 0.52, and speeded addition goes the other way, with −0.43. Each school has its strength.', (t) => t.ve([1, 4, 1], [1, 6, 1])],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['voltar ao começo do relatório.', 'back to the top of the report.'], segue: true,
      falas: [
        ['Separar não é explicar. As notas distinguem as escolas, mas não dizem que a escola causou as notas.', 'Separating is not explaining. The scores tell the schools apart, but they do not say that the school caused the scores.', (t) => t.conselho(0)],
        ['E cuidado ao usar isso para decidir sobre pessoas. Setenta por cento de acerto é muito erro na vida de alguém.', 'And be careful when using this to decide about people. Seventy percent right is a lot of error in someone’s life.'],
      ] },
    relatar([
      ['O acerto e a <strong>aposta no maior grupo</strong>', 'The hits and the <strong>bet on the largest group</strong>', 'No artigo, dê o acerto junto com o da aposta no maior grupo.', 'In the paper, give the hits together with those of betting on the largest group.'],
      ['O <strong>lambda de Wilks</strong> de cada função', '<strong>Wilks’ lambda</strong> of each function', 'Dê o lambda de Wilks e o valor-p de cada função.', 'Give Wilks’ lambda and the p-value of each function.'],
      ['As variáveis com <strong>0,30 ou mais</strong>', 'The variables with <strong>0.30 or more</strong>', 'E mostre as variáveis que mais pesam, com 0,30 ou mais.', 'And show the variables that weigh most, with 0.30 or more.'],
    ]),
    enganos([
      ['Comemorar o acerto <strong>sem a comparação</strong>', 'Celebrating the hits <strong>without the comparison</strong>', 'Erro comum: comemorar um acerto alto quando o maior grupo já é quase todo mundo.', 'A common mistake: celebrating a high hit rate when the largest group is already almost everyone.'],
      ['Um grupo <strong>pequeno demais</strong>', 'One group <strong>too small</strong>', 'Outro: ter um grupo com menos pessoas do que variáveis. O cálculo decora em vez de aprender.', 'Another: having a group with fewer people than variables. The calculation memorizes instead of learning.'],
    ]),
    guardar([
      ['Grupos <strong>conhecidos</strong>, várias medidas', '<strong>Known</strong> groups, several measurements', 'Para guardar. Serve para grupos conhecidos e várias medidas.', 'To remember. It is for known groups and several measurements.'],
      ['Acerto só vale <strong>contra a aposta cega</strong>', 'Hits only count <strong>against the blind bet</strong>', 'O acerto só vale comparado com a aposta cega.', 'The hits only count against the blind bet.'],
      ['Separar <strong>não é</strong> explicar', 'Separating <strong>is not</strong> explaining', 'E separar não é explicar.', 'And separating is not explaining.'],
    ], ['Se você ainda não sabe quais são os grupos, siga para o vídeo de tipos de pessoas.', 'If you do not yet know which the groups are, move on to the video on types of people.']),
  ],
  fora: { 90: 'exemplo inventado', 100: 'exemplo inventado' },
  artigo: ['A análise discriminante linear classificou corretamente 98,5% dos casos, em validação sem o próprio caso, ante 44,2% da atribuição ao maior grupo (n = 342). A primeira função (lambda de Wilks = 0,02; p < 0,001) respondeu por 86,6% da separação, marcada pela nadadeira (0,48) e pela altura do bico (−0,37).', 'Linear discriminant analysis classified 98.5% of the cases correctly, with leave-one-out validation, against 44.2% when assigning everyone to the largest group (n = 342). The first function (Wilks’ lambda = 0.02; p < 0.001) accounted for 86.6% of the separation, driven by the flipper (0.48) and bill depth (−0.37).'],
  erros: [
    ['Relatar o acerto sem a comparação com o maior grupo.', 'Reporting the hits without comparing with the largest group.'],
    ['Usar para descobrir grupos desconhecidos.', 'Using it to discover unknown groups.'],
    ['Ter grupo menor que o número de variáveis.', 'Having a group smaller than the number of variables.'],
    ['Ler separação como causa.', 'Reading separation as cause.'],
  ],
  exercicio: ['Nos pinguins, deixe só o peso. Para quanto cai o acerto?', 'In the penguins example, keep only the weight. How far do the hits drop?'],
}
