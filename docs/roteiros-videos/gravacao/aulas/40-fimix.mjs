import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const sorte = (k) => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const nuvem = (a, b, c, k, n = 34) => Array.from({ length: n }, (_, i) => { const x = sorte(k + i); return `<circle cx="${60 + x * 380}" cy="${a + b * x + (sorte(k + 90 + i) - 0.5) * 46}" r="8" fill="${c}" fill-opacity=".75"/>` }).join('')
const eixo = '<line x1="45" y1="265" x2="455" y2="265" stroke="#48646a" stroke-width="3"/><line x1="45" y1="265" x2="45" y2="15" stroke="#48646a" stroke-width="3"/>'
export default {
  titulo: ['Descobrir grupos escondidos no modelo', 'Find hidden groups in the model'],
  arquivo: ['grupos-escondidos', 'hidden-groups'],
  exemplos: ['Reputação corporativa (n = 344) e satisfação de clientes de celular (n = 250)', 'Corporate reputation (n = 344) and satisfaction of mobile phone customers (n = 250)'],
  receitas: ['model:fimix corp', 'model:fimix ecsi'],
  antes: ['Vídeo 31', 'Video 31'],
  objetivo: ['Verificar se um modelo só serve para todos, escolher o número de segmentos pelos critérios, ler a entropia e procurar quem são essas pessoas.', 'Check whether a single model serves everyone, choose the number of segments by the criteria, read the entropy and look for who these people are.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A média que não existe', 'The average that does not exist'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Metade quer quente, metade quer gelado', 'Half want it hot, half want it cold'], ['A média serve o café <strong>morno</strong>', 'The average serves <strong>lukewarm</strong> coffee'], ['Ninguém gostou', 'Nobody liked it']),
      falas: [
        ['Metade dos clientes quer café quente. A outra metade, gelado. Você faz a média e serve morno.', 'Half of the customers want hot coffee. The other half, iced. You take the average and serve it lukewarm.', (t) => t.revela(1)],
        ['Ninguém gostou.', 'Nobody liked it.', (t) => t.revela(2)],
        ['Um modelo calculado com todo mundo junto pode fazer a mesma coisa: descrever um cliente que não existe.', 'A model calculated with everyone together may do the same: describe a customer who does not exist.'],
      ] },
    { nome: ['Duas retas em uma', 'Two lines in one'], tela: ['cartão: nuvem única e depois em duas cores com inclinações diferentes.', 'card: a single cloud and then two colors with different slopes.'],
      cartao: (t) => `<h1>${t.L('O que a nuvem esconde', 'What the cloud hides')}</h1><div class="v-duas"><div class="v-caixa"><h2>${t.L('Todos juntos', 'Everyone together')}</h2>${d.svg(480, 280, eixo + nuvem(240, -200, '#9fb3b7', 1) + nuvem(150, 10, '#9fb3b7', 300) + '<line x1="60" y1="198" x2="440" y2="98" stroke="#0f2f36" stroke-width="6"/>')}</div><div class="v-caixa" data-p="1"><h2>${t.L('Dois grupos', 'Two groups')}</h2>${d.svg(480, 280, eixo + nuvem(240, -200, '#1f5c66', 1) + nuvem(150, 10, '#e08a1e', 300) + '<line x1="60" y1="240" x2="440" y2="40" stroke="#1f5c66" stroke-width="6"/><line x1="60" y1="150" x2="440" y2="160" stroke="#b45f00" stroke-width="6"/>')}</div></div>`,
      falas: [
        ['Todos juntos, uma reta de subida média.', 'Everyone together, a line with an average climb.'],
        ['Mas ali dentro há dois grupos. Para um, a satisfação aumenta muito a lealdade. Para o outro, não muda nada.', 'But inside there are two groups. For one, satisfaction raises loyalty a lot. For the other, it changes nothing.', (t) => t.revela(1)],
        ['O FIMIX procura esses grupos pelos caminhos do modelo, sem você dizer quem é quem.', 'FIMIX looks for these groups through the paths of the model, without you saying who is who.'],
      ] },
    usar([
      ['Verificação de <strong>robustez</strong>', 'A <strong>robustness</strong> check', 'Use como verificação de robustez, para ver se um modelo só serve para todos.', 'Use it as a robustness check, to see whether a single model serves everyone.'],
      ['Grupo já conhecido: <strong>Comparar grupos</strong>', 'Group already known: <strong>Compare groups</strong>', 'Se você já tem a coluna que separa, vá direto para Comparar grupos.', 'If you already have the column that splits, go straight to Compare groups.'],
      ['Tipos pelas respostas: <strong>Tipos de pessoas</strong>', 'Types by answers: <strong>Types of people</strong>', 'E, se quer tipos pelas respostas, sem modelo, use Tipos de pessoas.', 'And, if you want types from the answers, with no model, use Types of people.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; Partidas.', 'reputation example; Starts.'],
      falas: [
        ['Abro o exemplo da reputação. A ferramenta vai experimentar de 1 a 5 grupos.', 'I open the reputation example. The tool will try 1 to 5 groups.', (t) => t.receita('model:fimix corp')],
        ['As partidas são quantas vezes ela recomeça de um ponto diferente. Assim não fica presa em uma solução ruim.', 'The starts are how many times it begins again from a different point. That way it does not get stuck in a poor solution.', (t) => t.aponta(t.campo(0))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quantos grupos há?', 'How many groups are there?'], tela: ['tabela Quantos grupos há.', 'How many groups are there table.'], segue: true,
      falas: [
        ['Em cada coluna, o menor valor aparece em negrito. No BIC, é 1570,1, com 2 segmentos.', 'In each column, the lowest value is in bold. For BIC, it is 1570.1, with 2 segments.', (t) => t.ve([0, 1, 3])],
        ['O CAIC concorda. Mas o AIC3 vota em 5, com 1489,1. Ele gosta de dividir demais.', 'CAIC agrees. But AIC3 votes for 5, with 1489.1. It likes to split too much.', (t) => t.ve([0, 4, 1])],
        ['A regra mais segura é quando AIC3 e CAIC apontam o mesmo número. Aqui não apontam, então seguimos com cautela.', 'The safest rule is when AIC3 and CAIC point to the same number. Here they do not, so we go on with caution.', (t) => t.criterio(0)],
      ] },
    { nome: ['Bem separados?', 'Well separated?'], tela: ['coluna Entropia e segundo item de "O que fazer".', 'Entropy column and second item in "What to do".'], segue: true,
      falas: [
        ['A entropia, de 0 a 1, diz se dá para saber em que grupo cada pessoa está. Aqui é 0,48.', 'Entropy, from 0 to 1, says whether we can tell which group each person is in. Here it is 0.48.', (t) => t.ve([0, 1, 6])],
        ['O recomendado é passar de 0,50. Ficou abaixo: muita gente poderia estar em qualquer um dos dois.', 'The recommendation is to pass 0.50. It fell below: many people could be in either one.', (t) => t.conselho(1)],
      ] },
    { nome: ['O que muda entre eles', 'What changes between them'], tela: ['tabela O que muda entre os segmentos.', 'What changes between the segments table.'], segue: true,
      falas: [
        ['Agora os caminhos de cada segmento. Da simpatia para a lealdade: 0,251 no primeiro e 0,729 no segundo.', 'Now the paths of each segment. From liking to loyalty: 0.251 in the first and 0.729 in the second.', (t) => t.ve([1, 3, 1], [1, 3, 2])],
        ['O segundo grupo é o do coração: fica porque gosta. São 67 clientes. O primeiro tem 277.', 'The second group is led by the heart: they stay because they like it. There are 67 customers. The first has 277.', (t) => t.ve([1, 7, 2], [1, 7, 1])],
      ] },
    { nome: ['Mas quem são eles?', 'But who are they?'], tela: ['tabela Que coluna dos dados se parece com os segmentos.', 'Which data column looks like the segments table.'], segue: true,
      falas: [
        ['Um grupo sem rosto não serve para nada. A ferramenta procura, nas outras colunas, alguma que acompanhe os segmentos.', 'A faceless group is no use. The tool looks, among the other columns, for one that goes along with the segments.', (t) => t.aponta(t.tab(2).locator('thead'))],
        ['A pergunta qual_5 ajuda a explicar, com ligação de 0,32. É uma pista, não uma identidade.', 'The question qual_5 helps to explain, with a link of 0.32. It is a clue, not an identity.', (t) => t.ve([2, 0, 1], [2, 0, 2])],
        ['O próximo passo é usar essa coluna em Comparar grupos.', 'The next step is to use that column in Compare groups.', (t) => t.conselho(2)],
      ] },
    { nome: ['Separados, mas sem rosto', 'Separated, but faceless'], tela: ['relatório da satisfação de clientes.', 'customer satisfaction report.'], segue: true,
      falas: [
        ['Segundo exemplo: clientes de celular. A entropia com dois grupos é 0,69. Bem melhor.', 'Second example: mobile phone customers. The entropy with two groups is 0.69. Much better.', async (t) => { await t.outra('model:fimix ecsi'); await t.ve([0, 1, 6]) }],
        ['Da imagem para a expectativa, 0,823 em um grupo e 0,212 no outro.', 'From image to expectation, 0.823 in one group and 0.212 in the other.', (t) => t.ve([1, 0, 1], [1, 0, 2])],
        ['Só que nenhuma coluna explica quem são. Sem isso, trate como exploratório.', 'But no column explains who they are. Without that, treat it as exploratory.', (t) => t.conselho(1)],
      ] },
    { nome: ['Cuidado com o círculo', 'Beware of the circle'], tela: ['aviso sobre valores-p otimistas.', 'warning on optimistic p-values.'], segue: true,
      falas: [
        ['Os grupos foram formados para serem diferentes. Se você testar a diferença entre eles nestes mesmos dados, vai dar significativo.', 'The groups were formed to be different. If you test the difference between them in these same data, it will come out significant.', (t) => t.conselho(2)],
        ['É como atirar na parede e depois desenhar o alvo em volta do furo. Confirme com dados novos.', 'It is like shooting at a wall and then drawing the target around the hole. Confirm it with new data.'],
      ] },
    relatar([
      ['Os <strong>critérios</strong> de cada número de grupos', 'The <strong>criteria</strong> for each number of groups', 'No artigo, mostre os critérios para cada número de grupos.', 'In the paper, show the criteria for each number of groups.'],
      ['<strong>Entropia</strong> e tamanho de cada segmento', '<strong>Entropy</strong> and the size of each segment', 'Dê a entropia e o tamanho de cada segmento.', 'Give the entropy and the size of each segment.'],
      ['Ou: “<strong>um modelo só</strong> basta”', 'Or: “<strong>a single model</strong> is enough”', 'E, se um grupo só for o melhor, escreva isso. É um ótimo resultado de robustez.', 'And, if a single group is best, write that. It is a great robustness result.'],
    ]),
    enganos([
      ['Aceitar um segmento <strong>menor que o mínimo</strong>', 'Accepting a segment <strong>below the minimum</strong>', 'Erro comum: aceitar um segmento pequeno demais para calcular o modelo.', 'A common mistake: accepting a segment too small to calculate the model.'],
      ['Inventar um nome <strong>sem olhar as colunas</strong>', 'Making up a name <strong>without checking the columns</strong>', 'Outro: batizar os grupos sem nenhuma coluna que os explique.', 'Another: naming the groups with no column that explains them.'],
    ]),
    guardar([
      ['A média pode descrever <strong>ninguém</strong>', 'The average may describe <strong>nobody</strong>', 'Para guardar. A média pode descrever ninguém.', 'To remember. The average may describe nobody.'],
      ['AIC3 e CAIC juntos, entropia acima de <strong>0,50</strong>', 'AIC3 and CAIC together, entropy above <strong>0.50</strong>', 'Confie mais quando AIC3 e CAIC concordam e a entropia passa de 0,50.', 'Trust it more when AIC3 and CAIC agree and entropy passes 0.50.'],
      ['Sem saber <strong>quem são</strong>, é só pista', 'Without knowing <strong>who they are</strong>, it is only a clue', 'E, sem saber quem são, é só uma pista.', 'And, without knowing who they are, it is only a clue.'],
    ]),
  ],
  fora: {},
  artigo: ['A heterogeneidade não observada foi examinada com o FIMIX-PLS (1 a 5 segmentos; 10 partidas; n = 344). O BIC (1.570,1) e o CAIC (1.589,1) indicaram dois segmentos, e o AIC3, cinco. A solução de dois segmentos (277 e 67 casos) teve entropia de 0,48, abaixo de 0,50, e é tratada como exploratória.', 'Unobserved heterogeneity was examined with FIMIX-PLS (1 to 5 segments; 10 starts; n = 344). BIC (1,570.1) and CAIC (1,589.1) indicated two segments, and AIC3, five. The two-segment solution (277 and 67 cases) had an entropy of 0.48, below 0.50, and is treated as exploratory.'],
  erros: [
    ['Escolher o número de grupos por um critério só.', 'Choosing the number of groups by a single criterion.'],
    ['Ignorar a entropia baixa.', 'Ignoring low entropy.'],
    ['Testar a diferença entre segmentos nos mesmos dados.', 'Testing the difference between segments in the same data.'],
    ['Relatar segmentos sem dizer quem são.', 'Reporting segments without saying who they are.'],
  ],
  exercicio: ['No primeiro exemplo, compare os R² de cada segmento com o do modelo inteiro. Todos ganham com a divisão?', 'In the first example, compare the R² of each segment with that of the whole model. Does everyone gain from the split?'],
}
