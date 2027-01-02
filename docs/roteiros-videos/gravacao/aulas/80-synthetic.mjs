import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const linha = (pontos, cor, traço = '', o = '') => `<polyline ${o} points="${pontos}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round" stroke-dasharray="${traço}"/>`
export default {
  titulo: ['A mudança foi em um lugar só', 'The change was in a single place'],
  arquivo: ['controle-sintetico', 'synthetic-control'],
  exemplos: ['Venda de cigarros na Califórnia depois da campanha de 1989 e economia do País Basco depois de 1970', 'Cigarette sales in California after the 1989 campaign and the economy of the Basque Country after 1970'],
  receitas: ['data:synthetic smoking', 'data:synthetic basque'],
  antes: ['Vídeo 59', 'Video 59'],
  objetivo: ['Medir o efeito de algo que aconteceu em um lugar só, comparando-o com uma mistura de outros lugares.', 'Measure the effect of something that happened in a single place, comparing it with a mixture of other places.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Uma mudança, um lugar', 'One change, one place'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Uma mudança, um lugar', 'One change, one place'], ['Uma lei nova em <strong>um</strong> estado', 'A new law in <strong>one</strong> state'], ['Com quem comparar?', 'Who do we compare it with?']),
      falas: [
        ['Um estado cria uma lei. Uma cidade passa por uma crise. Uma empresa muda de regra.', 'A state passes a law. A city goes through a crisis. A company changes a rule.'],
        ['A mudança foi em um lugar só.', 'The change was in a single place.', (t) => t.revela(1)],
        ['Para saber se fez diferença, com quem comparar? Nenhum outro lugar é igual a ele.', 'To know if it made a difference, who do we compare it with? No other place is just like it.', (t) => t.revela(2)],
      ] },
    { nome: ['Um irmão gêmeo feito de outros', 'A twin made of others'], tela: ['cartão: duas linhas que andam juntas e depois se separam.', 'card: two lines that move together and then part.'],
      cartao: (t) => d(t.L('Um irmão gêmeo, feito de outros lugares', 'A twin, made of other places'), 900, 380, `<line x1="60" y1="330" x2="860" y2="330" stroke="#9aa8ad" stroke-width="3"/>${linha('70,90 170,110 270,96 370,140 470,152', '#1f5c66')}${linha('70,98 170,104 270,104 370,134 470,158', '#a8590f', '16 10')}<text x="70" y="60" font-size="25">${t.L('Antes: as duas andam juntas', 'Before: the two move together')}</text><g data-p="1"><line x1="470" y1="40" x2="470" y2="330" stroke="#5b6b72" stroke-width="3" stroke-dasharray="8 8"/><text x="470" y="365" text-anchor="middle" font-size="25">${t.L('a mudança', 'the change')}</text>${linha('470,152 570,200 670,246 840,292', '#1f5c66')}${linha('470,158 570,166 670,178 840,186', '#a8590f', '16 10')}<text x="690" y="150" font-size="25" fill="#a8590f">${t.L('o gêmeo', 'the twin')}</text><text x="560" y="290" font-size="25" fill="#1f5c66" text-anchor="middle">${t.L('o lugar real', 'the real place')}</text></g>`),
      falas: [
        ['A saída é fabricar um irmão gêmeo. Misturamos um pouco de cada um dos outros lugares, até a mistura andar igual ao lugar real antes da mudança.', 'The way out is to build a twin. We mix a little of each of the other places, until the mixture moves just like the real place before the change.'],
        ['Depois da mudança, o gêmeo mostra o que teria acontecido sem ela. A distância entre os dois é o efeito.', 'After the change, the twin shows what would have happened without it. The distance between the two is the effect.', (t) => t.revela(1)],
        ['O nome disso é controle sintético.', 'This is called synthetic control.'],
      ] },
    usar([
      ['A mudança foi em <strong>um lugar só</strong>', 'The change was in <strong>a single place</strong>', 'Use quando a mudança aconteceu em um lugar só.', 'Use it when the change happened in a single place.'],
      ['<strong>Vários anos antes</strong>, para montar o gêmeo', '<strong>Several years before</strong>, to build the twin', 'Você precisa de vários anos antes da mudança, e de outros lugares medidos nos mesmos anos.', 'You need several years before the change, and other places measured in the same years.'],
      ['Muitos lugares: <strong>vídeos 59 e 75</strong>', 'Many places: <strong>videos 59 and 75</strong>', 'Se a mudança chegou a muitos lugares, veja os vídeos 59 e 75.', 'If the change reached many places, see videos 59 and 75.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do cigarro na Califórnia; resultado, lugar e ano.', 'California cigarette example; outcome, place and year.'],
      falas: [
        ['Em 1989, a Califórnia aumentou o imposto do cigarro e fez uma grande campanha contra o fumo. Funcionou?', 'In 1989, California raised the cigarette tax and ran a large campaign against smoking. Did it work?', (t) => t.receita('data:synthetic smoking')],
        ['O resultado é a venda de maços por pessoa.', 'The outcome is the number of packs sold per person.', (t) => t.aponta(t.campo(0).locator('select'))],
        ['Depois, a coluna com o nome do lugar, e a coluna com o ano.', 'Then, the column with the name of the place, and the column with the year.', (t) => t.aponta(t.campo(1).locator('select'), t.campo(2).locator('select'))],
      ] },
    { nome: ['Onde e quando', 'Where and when'], tela: ['escolha do lugar e do primeiro ano com a mudança; lugares que não servem.', 'choice of the place and of the first year with the change; places that do not serve.'], segue: true,
      falas: [
        ['Agora digo onde foi a mudança, e o primeiro ano com ela: 1989.', 'Now I say where the change was, and the first year with it: 1989.', (t) => t.aponta(t.campo(3).locator('select'), t.campo(4).locator('select'))],
        ['Em Mais opções, dá para tirar os lugares que não servem de comparação. Por exemplo, um estado que fez uma campanha parecida.', 'In More options, you can take out the places that do not serve as a comparison. For example, a state that ran a similar campaign.', async (t) => { await t.mais(); await t.aponta(t.campo(6).locator('legend, .label, label').first()) }],
        ['Estes dados já vêm sem eles. Iniciar.', 'These data already come without them. Start.', (t) => t.inicia()],
      ] },
    { nome: ['As duas linhas', 'The two lines'], tela: ['gráfico do que aconteceu e do que se esperava.', 'chart of what happened and what was expected.'], segue: true,
      falas: [
        ['Comece pelo gráfico. A linha cheia é a Califórnia real. A tracejada é a mistura.', 'Start with the chart. The solid line is the real California. The dashed one is the mixture.', (t) => t.aponta(t.fig(0))],
        ['Até a linha vertical, as duas andam coladas. O gêmeo ficou bom.', 'Up to the vertical line, the two move side by side. The twin came out well.'],
        ['Depois, a Califórnia cai muito mais depressa. Esse espaço que se abre é o efeito.', 'After that, California falls much faster. This gap that opens up is the effect.'],
      ] },
    { nome: ['Quanto mudou', 'How much it changed'], tela: ['tabela A mudança fez diferença?', 'Did the change make a difference? table.'], segue: true,
      falas: [
        ['Em média, a diferença é de -19,514. São quase vinte maços a menos por pessoa, por ano.', 'On average, the difference is -19.514. That is almost twenty packs fewer per person, per year.', (t) => t.ve([0, 0, 1])],
        ['Isso dá 24,4% abaixo do que se esperava.', 'That is 24.4% below what was expected.', (t) => t.ve([0, 2, 1])],
        ['E o erro antes da mudança é pequeno: 1,656. Se ele fosse grande, não daria para confiar no resto.', 'And the error before the change is small: 1.656. If it were large, we could not trust the rest.', (t) => t.ve([0, 3, 1])],
      ] },
    { nome: ['De que é feito o gêmeo', 'What the twin is made of'], tela: ['tabela De que lugares é feita a mistura?', 'What places is the mixture made of? table.'], segue: true,
      falas: [
        ['Quem entrou na mistura? Utah, com 39,4%. Montana, com 23,2%. Nevada, com 20,5%.', 'Who went into the mixture? Utah, with 39.4%. Montana, with 23.2%. Nevada, with 20.5%.', (t) => t.ve([1, 2, 1], [1, 1, 1], [1, 0, 1])],
        ['Nada fica escondido. Você pode discutir se esses lugares fazem sentido, e isso é uma grande vantagem do método.', 'Nothing is hidden. You can discuss whether these places make sense, and this is a great advantage of the method.'],
      ] },
    { nome: ['Poderia ser acaso?', 'Could it be chance?'], tela: ['gráfico com os outros lugares em cinza; posição e valor-p.', 'chart with the other places in gray; position and p-value.'], segue: true,
      falas: [
        ['Com um lugar só, como saber se é acaso? Fingimos que a campanha foi em cada um dos outros 38 estados, e repetimos a conta.', 'With a single place, how do we know if it is chance? We pretend that the campaign was in each of the other 38 states, and repeat the calculation.', (t) => t.aponta(t.fig(1))],
        ['Cada linha cinza é um desses estados. A Califórnia está entre as que mais se afastam do zero.', 'Each gray line is one of these states. California is among those that move furthest from zero.'],
        ['Levando em conta o erro de antes, ela fica em 3º lugar, entre 39.', 'Taking into account the error before, it ranks number 3, among 39.', (t) => t.ve([0, 4, 1])],
        ['O valor-p é 0,077. É incomum, mas por pouco não passa do corte. Trate como um indício, não como prova.', 'The p-value is 0.077. It is unusual, but it just misses the cutoff. Treat it as a hint, not as proof.', (t) => t.ve([0, 5, 1])],
      ] },
    { nome: ['O resultado aguenta?', 'Does the result hold?'], tela: ['tabelas sem cada lugar e com a data adiantada.', 'tables without each place and with the date moved earlier.'], segue: true,
      falas: [
        ['Mais duas provas. A primeira tira um estado de cada vez. Sem Montana, o efeito é de -17,968. Sem Connecticut, de -20,514. Quase não muda.', 'Two more checks. The first takes out one state at a time. Without Montana, the effect is -17.968. Without Connecticut, -20.514. It hardly changes.', (t) => t.ve([4, 2, 1], [4, 1, 1])],
        ['A segunda finge que a campanha veio antes, em 1982. A diferença até a data verdadeira é de só -3,352. Ainda bem: nada tinha mudado.', 'The second pretends that the campaign came earlier, in 1982. The difference until the true date is only -3.352. Good: nothing had changed yet.', (t) => t.ve([5, 0, 1])],
      ] },
    { nome: ['Quando pode ser acaso', 'When it may be chance'], tela: ['relatório do País Basco.', 'Basque Country report.'], segue: true,
      falas: [
        ['Segundo exemplo: quanto o terrorismo custou à economia do País Basco, na Espanha?', 'Second example: how much did terrorism cost the economy of the Basque Country, in Spain?', (t) => t.outra('data:synthetic basque')],
        ['A renda por pessoa ficou 10,2% abaixo do esperado. Parece muito.', 'Income per person was 10.2% below what was expected. It seems a lot.', (t) => t.ve([0, 2, 1])],
        ['Mas o valor-p é 0,353. Outras 5 regiões mostram algo tão grande, sem ter passado por isso.', 'But the p-value is 0.353. Another 5 regions show something as large, without having gone through it.', (t) => t.ve([0, 5, 1])],
        ['E o relatório avisa: com só 17 lugares, o valor-p nunca ficaria abaixo de 0,05.', 'And the report warns: with only 17 places, the p-value would never fall below 0.05.', (t) => t.conselho(2)],
      ] },
    relatar([
      ['Onde, quando e <strong>quantos lugares</strong> para comparar', 'Where, when and <strong>how many places</strong> to compare', 'No artigo, diga onde e quando foi a mudança, e quantos lugares havia para comparar.', 'In the paper, say where and when the change was, and how many places there were to compare.'],
      ['Os <strong>pesos</strong> da mistura e o <strong>erro</strong> de antes', 'The <strong>weights</strong> of the mixture and the <strong>error</strong> before', 'Dê os pesos da mistura e o erro antes da mudança.', 'Give the weights of the mixture and the error before the change.'],
      ['A diferença média, o valor-p e os <strong>dois gráficos</strong>', 'The mean difference, the p-value and the <strong>two charts</strong>', 'Depois, a diferença média e o valor-p. E mostre os dois gráficos.', 'Then, the mean difference and the p-value. And show the two charts.'],
    ]),
    enganos([
      ['Ler o efeito quando o gêmeo <strong>não acompanha</strong>', 'Reading the effect when the twin <strong>does not follow</strong>', 'O erro mais comum é ler o efeito quando as duas linhas já andavam separadas antes.', 'The most common mistake is reading the effect when the two lines were already apart before.'],
      ['Misturar lugares que <strong>também mudaram</strong>', 'Mixing places that <strong>also changed</strong>', 'Outro é misturar lugares que passaram pela mesma mudança, ou que sentiram o efeito dela.', 'Another is mixing places that went through the same change, or that felt its effect.'],
    ]),
    guardar([
      ['O gêmeo é uma <strong>mistura</strong> de lugares', 'The twin is a <strong>mixture</strong> of places', 'Para guardar. O gêmeo é uma mistura de outros lugares.', 'To remember. The twin is a mixture of other places.'],
      ['Antes: as linhas andam <strong>juntas</strong>', 'Before: the lines move <strong>together</strong>', 'Antes da mudança, as linhas precisam andar juntas.', 'Before the change, the lines must move together.'],
      ['O efeito precisa se <strong>destacar</strong> dos outros', 'The effect must <strong>stand out</strong> from the others', 'E o efeito precisa se destacar do que aparece nos outros lugares.', 'And the effect must stand out from what appears in the other places.'],
    ]),
  ],
  fora: { 59: 'número de outro vídeo', 75: 'número de outro vídeo' },
  artigo: ['Estimamos o efeito da campanha de 1989 na Califórnia com o método do controle sintético, com 38 estados para comparação. O controle sintético foi composto por Utah (39,4%), Montana (23,2%), Nevada (20,5%), Connecticut (10,9%), New Hampshire (4,5%) e Colorado (1,5%), com raiz do erro quadrático médio de 1,656 antes da mudança. De 1989 a 2000, a venda ficou em média 19,5 maços por pessoa abaixo do esperado (24,4%). Na permutação entre os estados, a Califórnia ficou em 3º lugar entre 39 (p = 0,077).', 'We estimated the effect of the 1989 campaign in California with the synthetic control method, with 38 states for comparison. The synthetic control was composed of Utah (39.4%), Montana (23.2%), Nevada (20.5%), Connecticut (10.9%), New Hampshire (4.5%) and Colorado (1.5%), with a root mean squared prediction error of 1.656 before the change. From 1989 to 2000, sales were on average 19.5 packs per person below what was expected (24.4%). In the permutation across states, California ranked 3rd among 39 (p = 0.077).'],
  erros: [
    ['Interpretar o efeito quando a mistura não acompanha o lugar real antes da mudança.', 'Interpreting the effect when the mixture does not follow the real place before the change.'],
    ['Deixar na comparação lugares que passaram pela mesma mudança ou sentiram o efeito dela.', 'Keeping in the comparison places that went through the same change or felt its effect.'],
    ['Usar poucos lugares e esperar um valor-p pequeno: com menos de 20 no total, ele nunca fica abaixo de 0,05.', 'Using few places and expecting a small p-value: with fewer than 20 in total, it never falls below 0.05.'],
    ['Mostrar só o número do efeito, sem os gráficos.', 'Showing only the number of the effect, without the charts.'],
  ],
  exercicio: ['No exemplo do cigarro, tire o Utah da comparação. O efeito muda muito?', 'In the cigarette example, take Utah out of the comparison. Does the effect change much?'],
}
