import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const linha = (pontos, cor, traço = '', o = '') => `<polyline ${o} points="${pontos}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round" stroke-dasharray="${traço}"/>`
export default {
  titulo: ['Séries que andam juntas', 'Series that move together'],
  arquivo: ['series-que-andam-juntas', 'series-that-move-together'],
  exemplos: ['Juros de 1 e de 10 anos dos Estados Unidos (186 trimestres) e bolsas da Alemanha e da França (900 dias)', '1-year and 10-year interest rates in the United States (186 quarters) and the German and French stock markets (900 days)'],
  receitas: ['data:series rates', 'data:series markets 5'],
  antes: ['Vídeo 51', 'Video 51'],
  objetivo: ['Descobrir se duas séries dividem um caminho a longo prazo e qual delas volta quando se afastam.', 'Find out whether two series share a path in the long run and which one returns when they part.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Subiram juntas. E daí?', 'They rose together. So what?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Duas linhas sobem juntas', 'Two lines rise together'], ['Estão <strong>ligadas</strong>?', 'Are they <strong>linked</strong>?'], ['Ou é <strong>coincidência</strong>?', 'Or is it a <strong>coincidence</strong>?']),
      falas: [
        ['Você põe duas linhas no mesmo gráfico, e elas sobem juntas.', 'You put two lines in the same chart, and they rise together.'],
        ['Será que uma está ligada à outra?', 'Could one be linked to the other?', (t) => t.revela(1)],
        ['Ou é coincidência? Quase tudo que cresce com o tempo parece andar junto.', 'Or is it a coincidence? Almost everything that grows over time seems to move together.', (t) => t.revela(2)],
      ] },
    { nome: ['A pessoa e o cachorro', 'The person and the dog'], tela: ['cartão: duas linhas que se afastam e voltam, com a guia entre elas.', 'card: two lines that part and return, with the leash between them.'],
      cartao: (t) => d(t.L('A pessoa, o cachorro e a guia', 'The person, the dog and the leash'), 900, 380, `<line x1="60" y1="345" x2="860" y2="345" stroke="#9aa8ad" stroke-width="3"/>${linha('70,250 170,220 270,232 370,180 470,160 570,178 670,130 840,110', '#1f5c66')}${linha('70,262 170,262 270,176 370,214 470,214 570,112 670,150 840,122', '#a8590f', '16 10')}<text x="70" y="205" font-size="25" fill="#1f5c66">${t.L('a pessoa', 'the person')}</text><text x="150" y="305" font-size="25" fill="#a8590f">${t.L('o cachorro', 'the dog')}</text><g data-p="1"><line x1="270" y1="176" x2="270" y2="232" stroke="#1c2b33" stroke-width="5"/><line x1="470" y1="160" x2="470" y2="214" stroke="#1c2b33" stroke-width="5"/><line x1="570" y1="112" x2="570" y2="178" stroke="#1c2b33" stroke-width="5"/><text x="590" y="88" font-size="25">${t.L('a guia', 'the leash')}</text></g>`),
      falas: [
        ['Pense em uma pessoa que passeia com o cachorro. Os dois andam sem rumo certo.', 'Think of a person walking a dog. Both wander with no fixed direction.'],
        ['Às vezes se afastam. Mas a guia não deixa que se separem de vez, e um deles é puxado de volta.', 'Sometimes they part. But the leash does not let them separate for good, and one of them is pulled back.', (t) => t.revela(1)],
        ['Em estatística, essa guia se chama cointegração. E o modelo que mede a volta é o modelo de correção de erros.', 'In statistics, this leash is called cointegration. And the model that measures the return is the error correction model.'],
      ] },
    usar([
      ['Séries que <strong>mudam de nível</strong>', 'Series that <strong>change level</strong>', 'Use com séries que mudam de nível ao longo do tempo, como preços, juros ou renda.', 'Use it with series that change level over time, such as prices, interest rates or income.'],
      ['Medidas nos <strong>mesmos momentos</strong>', 'Measured at the <strong>same moments</strong>', 'Elas precisam ser medidas nos mesmos momentos: uma linha por dia, mês ou trimestre, em ordem.', 'They need to be measured at the same moments: one row per day, month or quarter, in order.'],
      ['Ao menos <strong>50 momentos</strong>', 'At least <strong>50 moments</strong>', 'E tenha ao menos 50 momentos. Em séries curtas, o teste vê ligação onde não há.', 'And have at least 50 moments. In short series, the test sees links where there are none.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos juros; pergunta e séries.', 'interest rates example; question and series.'],
      falas: [
        ['O exemplo são os juros dos Estados Unidos, por 186 trimestres. Os de prazo curto, de 1 ano, e os de prazo longo, de 10 anos.', 'The example is interest rates in the United States, over 186 quarters. The short ones, for 1 year, and the long ones, for 10 years.', (t) => t.receita('data:series rates')],
        ['Na primeira pergunta, já está marcado: se as séries andam juntas a longo prazo.', 'In the first question, the choice is already made: whether the series move together in the long run.', (t) => t.aponta(t.campo(0).locator('select'))],
        ['Depois, a primeira série, e a outra que vai com ela.', 'Then, the first series, and the other one that goes with it.', (t) => t.aponta(t.campo(1).locator('select'), t.campo(2).locator('label:has(input:checked)').first())],
      ] },
    { nome: ['Duas perguntas simples', 'Two simple questions'], tela: ['se as séries crescem e se usam o logaritmo.', 'whether the series grow and whether they use the logarithm.'], segue: true,
      falas: [
        ['As séries crescem ao longo do tempo? Preços e renda, sim. Juros, não: eles sobem e descem.', 'Do the series grow over time? Prices and income, yes. Interest rates, no: they go up and down.', (t) => t.aponta(t.campo(3).locator('select'))],
        ['E o sobe e desce fica maior quando o valor é maior? Em dinheiro, costuma ficar. Aqui, usamos os valores como estão. Iniciar.', 'And do the ups and downs get larger when the value is larger? With money, they usually do. Here, we use the values as they are. Start.', async (t) => { await t.aponta(t.campo(4).locator('select')); await t.inicia() }],
      ] },
    { nome: ['Existe a guia?', 'Is there a leash?'], tela: ['tabela Elas dividem um caminho?', 'Do they share a path? table.'], segue: true,
      falas: [
        ['Comece pela primeira tabela, de cima para baixo. A primeira linha supõe que não há nenhuma ligação.', 'Start with the first table, from top to bottom. The first row supposes that there is no link.', (t) => t.ve([0, 0, 0])],
        ['O valor-p é menor que 0,001. Então essa ideia cai: há ao menos uma ligação.', 'The p-value is less than 0.001. So this idea falls: there is at least one link.', (t) => t.ve([0, 0, 2])],
        ['Na linha de baixo, o valor-p é 0,461. Paramos aqui. Há uma ligação, e só uma: a guia existe.', 'In the row below, the p-value is 0.461. We stop here. There is one link, and only one: the leash exists.', (t) => t.ve([0, 1, 2])],
      ] },
    { nome: ['Como elas se acompanham', 'How they follow each other'], tela: ['tabela Como elas se acompanham? e gráfico do caminho.', 'How do they follow each other? table and path chart.'], segue: true,
      falas: [
        ['Quando os juros longos sobem 1 ponto, os curtos sobem 0,980 no caminho comum. Quase um para um.', 'When the long rates rise 1 point, the short ones rise 0.980 on the common path. Almost one to one.', (t) => t.ve([1, 0, 1])],
        ['No gráfico, uma linha são os juros curtos. A outra mostra onde os longos dizem que eles deveriam estar.', 'In the chart, one line is the short rates. The other shows where the long ones say they should be.', (t) => t.aponta(t.fig(0))],
        ['Elas se separam por um tempo, e depois se encontram de novo.', 'They part for a while, and then meet again.'],
      ] },
    { nome: ['A distância entre elas', 'The distance between them'], tela: ['gráfico da distância até o caminho comum.', 'chart of the distance to the common path.'], segue: true,
      falas: [
        ['O segundo gráfico mostra só a distância. Ela sobe, desce, e sempre volta para perto do zero.', 'The second chart shows only the distance. It goes up, goes down, and always returns close to zero.', (t) => t.aponta(t.fig(1))],
        ['Se não houvesse ligação, essa linha poderia ir embora e não voltar.', 'If there were no link, this line could wander off and not return.'],
      ] },
    { nome: ['Quem volta?', 'Who returns?'], tela: ['tabela Quem volta quando elas se afastam?', 'Who returns when they part? table.'], segue: true,
      falas: [
        ['Agora a parte mais interessante: quando elas se afastam, quem é puxado de volta?', 'Now the most interesting part: when they part, who is pulled back?', (t) => t.ve([2, 0, 0], [2, 1, 0])],
        ['Os juros curtos não dão sinal de volta. O valor-p é 0,838.', 'The short rates show no sign of return. The p-value is 0.838.', (t) => t.ve([2, 0, 3])],
        ['Quem volta são os longos, com valor-p de 0,021. A cada trimestre, eles desfazem 13,0% da distância.', 'The long ones return, with a p-value of 0.021. Each quarter, they undo 13.0% of the distance.', (t) => t.ve([2, 1, 3], [2, 1, 4])],
      ] },
    { nome: ['O que esperar adiante', 'What to expect ahead'], tela: ['tabela de previsão e tabela de conferência.', 'forecast table and check table.'], segue: true,
      falas: [
        ['O modelo também prevê. No próximo trimestre, os juros de 1 ano ficariam em 5,60, com uma faixa de 4,18 a 7,03.', 'The model also forecasts. In the next quarter, the 1-year rate would be 5.60, with a range from 4.18 to 7.03.', (t) => t.ve([3, 0, 1])],
        ['Dois anos à frente, a faixa vai de 0,42 a 9,49. Larga demais para apostar nela.', 'Two years ahead, the range goes from 0.42 to 9.49. Too wide to bet on.', (t) => t.ve([3, 7, 1])],
        ['E confira se sobrou padrão. Aqui, 0,487 e 0,351. Passou: não sobrou.', 'And check whether a pattern was left. Here, 0.487 and 0.351. It passed: nothing was left.', (t) => t.ve([4, 0, 3], [4, 1, 3])],
      ] },
    { nome: ['Quando não há guia', 'When there is no leash'], tela: ['relatório das bolsas da Alemanha e da França.', 'report of the German and French stock markets.'], segue: true,
      falas: [
        ['Segundo exemplo: as bolsas da Alemanha e da França, por 900 dias.', 'Second example: the German and French stock markets, over 900 days.', (t) => t.outra('data:series markets 5')],
        ['Olhe o gráfico. As duas sobem e descem quase nos mesmos dias. Parece óbvio que estão presas.', 'Look at the chart. Both go up and down on almost the same days. It seems obvious that they are tied.', (t) => t.aponta(t.fig(0))],
        ['Mas o valor-p da primeira linha é 0,168. O teste não viu nada que as traga de volta quando se afastam.', 'But the p-value of the first row is 0.168. The test saw nothing that brings them back when they part.', (t) => t.ve([0, 0, 2])],
        ['O relatório então sugere outra análise, que olha só as mudanças de um dia para o outro.', 'The report then suggests another analysis, which looks only at the changes from one day to the next.', (t) => t.conselho(1)],
      ] },
    relatar([
      ['O <strong>período</strong> e quantos momentos para trás', 'The <strong>period</strong> and how many moments back', 'No artigo, diga o período, e quantos momentos o modelo olhou para trás.', 'In the paper, state the period, and how many moments the model looked back.'],
      ['O <strong>teste de Johansen</strong> e o número de ligações', 'The <strong>Johansen test</strong> and the number of links', 'Dê o teste de Johansen, e quantas ligações ele achou.', 'Give the Johansen test, and how many links it found.'],
      ['O <strong>caminho comum</strong> e quem volta a ele', 'The <strong>common path</strong> and who returns to it', 'Depois, o caminho comum, quem volta a ele, e com que velocidade.', 'Then, the common path, who returns to it, and how fast.'],
    ]),
    enganos([
      ['Confiar no <strong>gráfico</strong>, sem o teste', 'Trusting the <strong>chart</strong>, without the test', 'O erro mais comum é ver duas linhas subindo juntas e dizer que estão ligadas, sem o teste.', 'The most common mistake is seeing two lines rise together and saying they are linked, without the test.'],
      ['Ler a ligação como <strong>causa</strong>', 'Reading the link as a <strong>cause</strong>', 'Outro é ler a ligação como causa. Outra coisa pode mover as duas.', 'Another is reading the link as a cause. Something else may move both.'],
    ]),
    guardar([
      ['Subir junto <strong>não basta</strong>', 'Rising together <strong>is not enough</strong>', 'Para guardar. Subir junto não basta.', 'To remember. Rising together is not enough.'],
      ['Ligadas: a distância <strong>sempre volta</strong>', 'Linked: the distance <strong>always returns</strong>', 'Duas séries estão ligadas quando a distância entre elas sempre volta.', 'Two series are linked when the distance between them always returns.'],
      ['O modelo mostra <strong>quem é puxado</strong>', 'The model shows <strong>who is pulled</strong>', 'E o modelo mostra quem é puxado de volta, e com que força.', 'And the model shows who is pulled back, and how strongly.'],
    ]),
  ],
  fora: { 50: 'limite do aviso de série curta da ferramenta' },
  artigo: ['Analisamos 186 trimestres dos juros de 1 e de 10 anos dos Estados Unidos com um modelo de correção de erros (VEC) de 8 defasagens, escolhidas pelo AIC, com a constante restrita à relação de longo prazo. O teste do traço de Johansen indicou uma relação de cointegração (traço = 31,66; p < 0,001; para no máximo uma relação, traço = 3,76; p = 0,461). No longo prazo, um aumento de 1 ponto nos juros de 10 anos acompanha um aumento de 0,980 nos de 1 ano (EP = 0,044). Só os juros de 10 anos se ajustaram ao desvio (0,133; EP = 0,057; p = 0,021), o que corresponde a fechar 13,0% da distância por trimestre; o ajuste dos juros de 1 ano não foi significativo (p = 0,838).', 'We analyzed 186 quarters of the 1-year and 10-year interest rates of the United States with a vector error correction model (VEC) with 8 lags, chosen by the AIC, and the constant restricted to the long-run relationship. The Johansen trace test indicated one cointegrating relationship (trace = 31.66; p < 0.001; for at most one relationship, trace = 3.76; p = 0.461). In the long run, a 1-point increase in the 10-year rate goes with an increase of 0.980 in the 1-year rate (SE = 0.044). Only the 10-year rate adjusted to the deviation (0.133; SE = 0.057; p = 0.021), which corresponds to closing 13.0% of the distance per quarter; the adjustment of the 1-year rate was not significant (p = 0.838).'],
  erros: [
    ['Dizer que duas séries estão ligadas só porque sobem juntas no gráfico.', 'Saying that two series are linked only because they rise together in the chart.'],
    ['Usar com séries que já têm um nível estável, ou com poucos momentos.', 'Using it with series that already have a stable level, or with few moments.'],
    ['Interpretar o caminho comum quando o teste não achou ligação.', 'Interpreting the common path when the test found no link.'],
    ['Chamar de causa o que é só andar junto.', 'Calling a cause what is only moving together.'],
  ],
  exercicio: ['No exemplo dos juros, troque os de 10 anos pelos de 3 anos. Ainda há uma ligação? E fica claro quem volta?', 'In the interest rates example, replace the 10-year rate with the 3-year rate. Is there still a link? And is it clear which one returns?'],
}
