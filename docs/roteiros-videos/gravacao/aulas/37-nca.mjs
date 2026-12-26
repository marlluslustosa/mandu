import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const sorte = (k) => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const pts = Array.from({ length: 110 }, (_, i) => [sorte(i + 3), sorte(i + 203)]).filter(([x, y]) => y < 0.22 + x * 1.05).map(([x, y]) => `<circle cx="${130 + x * 420}" cy="${330 - y * 290}" r="7" fill="#1f5c66" fill-opacity=".7"/>`).join('')
export default {
  titulo: ['Descobrir o que não pode faltar', 'Find what cannot be missing'],
  arquivo: ['condicoes-necessarias', 'necessary-conditions'],
  exemplos: ['Reputação corporativa (n = 344) e satisfação de clientes de celular (n = 250)', 'Corporate reputation (n = 344) and satisfaction of mobile phone customers (n = 250)'],
  receitas: ['model:nca corp', 'model:nca ecsi'],
  antes: ['Vídeo 4', 'Video 4'],
  objetivo: ['Separar o que ajuda do que é indispensável, ler o efeito d e a tabela do gargalo e usar o NCA junto com o PLS-SEM.', 'Separate what helps from what is indispensable, read the d effect and the bottleneck table and use NCA together with PLS-SEM.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Sem gasolina, não anda', 'No fuel, no ride'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O que não pode faltar?', 'What cannot be missing?'], ['Motor potente <strong>ajuda</strong> o carro a correr', 'A powerful engine <strong>helps</strong> the car go fast'], ['Sem gasolina, ele <strong>não anda</strong>', 'With no fuel, it <strong>does not move</strong>']),
      falas: [
        ['Um motor potente ajuda o carro a correr. Mais motor, mais velocidade.', 'A powerful engine helps the car go fast. More engine, more speed.', (t) => t.revela(1)],
        ['Mas, sem gasolina, ele não anda. E nenhum motor compensa um tanque vazio.', 'But, with no fuel, it does not move. And no engine makes up for an empty tank.', (t) => t.revela(2)],
        ['O PLS-SEM mostra o que ajuda. A análise de condições necessárias, o NCA, mostra o que não pode faltar.', 'PLS-SEM shows what helps. Necessary condition analysis, NCA, shows what cannot be missing.'],
      ] },
    { nome: ['O canto vazio', 'The empty corner'], tela: ['cartão: nuvem de pontos com o canto superior esquerdo vazio.', 'card: cloud of dots with the upper left corner empty.'],
      cartao: (t) => d(t.L('O que ninguém conseguiu', 'What nobody managed'), 760, 400, `<line x1="110" y1="340" x2="590" y2="340" stroke="#48646a" stroke-width="3"/><line x1="110" y1="340" x2="110" y2="20" stroke="#48646a" stroke-width="3"/><text x="350" y="380" text-anchor="middle" font-size="25" fill="#48646a">${t.L('satisfação', 'satisfaction')}</text><text x="96" y="180" text-anchor="end" font-size="25" fill="#48646a">${t.L('lealdade', 'loyalty')}</text>${pts}<g data-p="1"><path d="M112 262L112 22L430 22Z" fill="#f3a63b" fill-opacity=".3" stroke="#b45f00" stroke-width="3" stroke-dasharray="10 8"/><text x="195" y="85" text-anchor="middle" font-size="26" font-weight="600" fill="#b45f00">${t.L('vazio', 'empty')}</text></g>`),
      falas: [
        ['Cada ponto é um cliente. Para a direita, mais satisfeito. Para cima, mais leal.', 'Each dot is a customer. To the right, more satisfied. Upwards, more loyal.'],
        ['Repare no canto de cima, à esquerda. Ninguém. Não existe cliente muito leal e pouco satisfeito.', 'Notice the upper left corner. Nobody. There is no customer who is very loyal and little satisfied.', (t) => t.revela(1)],
        ['Esse vazio é a assinatura de uma condição necessária. Quanto maior ele for, maior a exigência.', 'That emptiness is the signature of a necessary condition. The larger it is, the greater the demand.'],
      ] },
    usar([
      ['A teoria diz “<strong>sem isso, não</strong>”', 'Theory says “<strong>without this, no</strong>”', 'Use quando a sua teoria diz que sem uma coisa a outra não acontece.', 'Use it when your theory says that without one thing the other does not happen.'],
      ['<strong>Junto</strong> com o PLS-SEM', '<strong>Together</strong> with PLS-SEM', 'Use junto com o PLS-SEM, e não no lugar dele. Um completa o outro.', 'Use it together with PLS-SEM, not in its place. One completes the other.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; Permutações.', 'reputation example; Permutations.'],
      falas: [
        ['Abro o exemplo da reputação. A ferramenta usa os escores do seu modelo e testa cada seta.', 'I open the reputation example. The tool uses the scores of your model and tests each arrow.', (t) => t.receita('model:nca corp')],
        ['As permutações embaralham os dados 10.000 vezes, para saber se o canto ficaria vazio por acaso.', 'The permutations shuffle the data 10,000 times, to know whether the corner would be empty by chance.', (t) => t.aponta(t.campo(0))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ler o efeito d', 'Read the d effect'], tela: ['tabela O que não pode faltar e Critério.', 'What cannot be missing table and Criterion.'], segue: true,
      falas: [
        ['O efeito d é o tamanho do canto vazio, de 0 a 1. Da satisfação para a lealdade, 0,267.', 'The d effect is the size of the empty corner, from 0 to 1. From satisfaction to loyalty, 0.267.', (t) => t.ve([0, 4, 1])],
        ['Entre 0,1 e 0,3 é médio. E o valor-p abaixo de 0,001 diz que o vazio não é sorte.', 'Between 0.1 and 0.3 is medium. And the p-value below 0.001 says that the emptiness is not luck.', (t) => t.criterio(0)],
        ['São precisas as duas coisas. A simpatia tem valor-p baixo, mas o d é 0,044. Pequeno demais: não é necessária.', 'Both things are needed. Liking has a low p-value, but its d is 0.044. Too small: it is not necessary.', (t) => t.ve([0, 3, 1], [0, 3, 3])],
      ] },
    { nome: ['Ajuda, mas não é indispensável', 'It helps, but it is not indispensable'], tela: ['linha LIKE → CUSL.', 'LIKE → CUSL row.'], segue: true,
      falas: [
        ['Veja que interessante. No modelo, a simpatia tem um dos caminhos mais fortes para a lealdade.', 'See how interesting. In the model, liking has one of the strongest paths to loyalty.', (t) => t.ve([0, 3, 0])],
        ['Ela ajuda, e muito. Mas existe cliente leal que nem gosta tanto da empresa. Dá para compensar.', 'It helps, and a lot. But there are loyal customers who do not even like the company that much. It can be made up for.'],
        ['Já a satisfação ajuda e é indispensável.', 'Satisfaction, on the other hand, helps and is indispensable.', (t) => t.ve([0, 4, 0], [0, 4, 3])],
      ] },
    { nome: ['A tabela do gargalo', 'The bottleneck table'], tela: ['tabela Mínimo exigido para cada nível de CUSL.', 'Minimum required for each level of CUSL table.'], segue: true,
      falas: [
        ['A tabela mais útil para quem toma decisão é esta. Escolha a linha do resultado que você quer.', 'The most useful table for decision makers is this one. Choose the row of the outcome you want.', (t) => t.aponta(t.tab(1).locator('thead'))],
        ['Para chegar a 80% de lealdade, a satisfação precisa estar em pelo menos 50,0%.', 'To reach 80% loyalty, satisfaction must be at least 50.0%.', (t) => t.ve([1, 8, 3])],
        ['A competência pede só 13,1%, e a simpatia, 13,5%.', 'Competence needs only 13.1%, and liking, 13.5%.', (t) => t.ve([1, 8, 1], [1, 8, 2])],
        ['E para 90%, a satisfação sobe para 66,7%. É o gargalo: resolva isso primeiro.', 'And for 90%, satisfaction goes up to 66.7%. It is the bottleneck: fix it first.', (t) => t.ve([1, 9, 3])],
      ] },
    { nome: ['Poucos casos seguram o teto', 'A few cases hold up the ceiling'], tela: ['gráfico; abrir "Casos que definem o teto".', 'chart; open "Cases that define the ceiling".'], segue: true,
      falas: [
        ['No gráfico, a escada passa pelos casos mais altos. Ela é o teto.', 'In the chart, the staircase goes through the highest cases. It is the ceiling.', (t) => t.aponta(t.fig(0))],
        ['O teto se apoia em poucos casos. Aqui estão as linhas deles. Um erro de digitação em uma delas muda a conclusão.', 'The ceiling rests on few cases. Here are their rows. A typing error in one of them changes the conclusion.', async (t) => { await t.dobra(3); await t.ve([5, 4, 1]) }],
        ['E, desenhando uma reta em vez da escada, o d é 0,230. Conclusão parecida, bom sinal.', 'And, drawing a straight line instead of the staircase, d is 0.230. A similar conclusion, a good sign.', async (t) => { await t.dobra(1); await t.ve([3, 4, 1]) }],
      ] },
    { nome: ['Vários gargalos', 'Several bottlenecks'], tela: ['relatório da satisfação de clientes.', 'customer satisfaction report.'], segue: true,
      falas: [
        ['Segundo exemplo: clientes de celular. Para a satisfação, a qualidade é necessária, com efeito grande: 0,324.', 'Second example: mobile phone customers. For satisfaction, quality is necessary, with a large effect: 0.324.', async (t) => { await t.outra('model:nca ecsi'); await t.ve([0, 6, 1]) }],
        ['Já o valor percebido tem 0,000. Existe cliente satisfeito que acha caro. O canto dele está cheio.', 'Perceived value, on the other hand, has 0.000. There are satisfied customers who find it expensive. Its corner is full.', (t) => t.ve([0, 7, 1])],
        ['E este, 0,130, com valor-p de 0,055: não dá para afirmar. Pode ser acaso.', 'And this one, 0.130, with a p-value of 0.055: it cannot be claimed. It may be chance.', (t) => t.ve([0, 2, 1], [0, 2, 2])],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['seção Critério, teoria.', 'Criterion section, theory.'], segue: true,
      falas: [
        ['Canto vazio não prova que uma coisa é indispensável. Pode faltar gente naquele canto da sua amostra.', 'An empty corner does not prove that something is indispensable. Your sample may lack people in that corner.', (t) => t.criterio(2)],
        ['E necessário não é suficiente. Com o tanque cheio, o carro ainda pode não pegar.', 'And necessary is not sufficient. With a full tank, the car may still not start.'],
      ] },
    relatar([
      ['O <strong>d</strong>, o valor-p e o teto usado', 'The <strong>d</strong>, the p-value and the ceiling used', 'No artigo, dê o efeito d, o valor-p e o tipo de teto.', 'In the paper, give the d effect, the p-value and the type of ceiling.'],
      ['A tabela do <strong>gargalo</strong>', 'The <strong>bottleneck</strong> table', 'Mostre a tabela do gargalo.', 'Show the bottleneck table.'],
      ['A <strong>teoria</strong> da necessidade', 'The <strong>theory</strong> of necessity', 'E escreva por que, na teoria, aquilo não pode faltar.', 'And write why, in theory, that cannot be missing.'],
    ]),
    enganos([
      ['Olhar só o <strong>valor-p</strong>', 'Looking only at the <strong>p-value</strong>', 'Erro comum: declarar necessária uma condição só pelo valor-p, com d minúsculo.', 'A common mistake: declaring a condition necessary only by the p-value, with a tiny d.'],
      ['Confundir com <strong>importante</strong>', 'Confusing it with <strong>important</strong>', 'Outro: confundir necessário com importante. São perguntas diferentes.', 'Another: confusing necessary with important. They are different questions.'],
    ]),
    guardar([
      ['Coeficiente: o que <strong>ajuda</strong>', 'Coefficient: what <strong>helps</strong>', 'Para guardar. O coeficiente diz o que ajuda.', 'To remember. The coefficient says what helps.'],
      ['NCA: o que <strong>não pode faltar</strong>', 'NCA: what <strong>cannot be missing</strong>', 'O NCA diz o que não pode faltar.', 'NCA says what cannot be missing.'],
      ['d de <strong>0,1 ou mais</strong> e valor-p baixo', 'd of <strong>0.1 or more</strong> and a low p-value', 'E é preciso d de 0,1 ou mais, com valor-p baixo.', 'And you need a d of 0.1 or more, with a low p-value.'],
    ]),
  ],
  fora: {},
  artigo: ['A satisfação foi condição necessária para a lealdade (NCA, teto CE-FDH: d = 0,27; p < 0,001; 10.000 permutações; n = 344), com resultado semelhante no teto CR-FDH (d = 0,23). Para alcançar 80% do nível de lealdade, foi preciso ao menos 50% do nível de satisfação. Competência (d = 0,07) e simpatia (d = 0,04) não foram necessárias.', 'Satisfaction was a necessary condition for loyalty (NCA, CE-FDH ceiling: d = 0.27; p < 0.001; 10,000 permutations; n = 344), with a similar result for the CR-FDH ceiling (d = 0.23). Reaching 80% of the level of loyalty required at least 50% of the level of satisfaction. Competence (d = 0.07) and liking (d = 0.04) were not necessary.'],
  erros: [
    ['Declarar necessidade só pelo valor-p.', 'Claiming necessity only by the p-value.'],
    ['Não conferir os casos que definem o teto.', 'Not checking the cases that define the ceiling.'],
    ['Confundir necessário com suficiente.', 'Confusing necessary with sufficient.'],
    ['Usar o NCA sem uma razão teórica.', 'Using NCA without a theoretical reason.'],
  ],
  exercicio: ['No segundo exemplo, abra a tabela do mínimo exigido para a satisfação. Na linha de 90%, qual é o gargalo?', 'In the second example, open the table of the minimum required for satisfaction. On the 90% row, which is the bottleneck?'],
}
