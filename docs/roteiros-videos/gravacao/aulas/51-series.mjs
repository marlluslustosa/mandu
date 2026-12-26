import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Ler uma série no tempo e prever', 'Read a series over time and forecast'],
  arquivo: ['serie-no-tempo', 'time-series'],
  exemplos: ['Passageiros de avião por mês (144 meses) e CO₂ no ar (468 meses)', 'Airline passengers per month (144 months) and CO₂ in the air (468 months)'],
  receitas: ['data:series air', 'data:series co2'],
  antes: ['nenhum', 'none'],
  objetivo: ['Separar tendência, estação e ruído, ler a previsão com a sua faixa e julgar se ela é melhor do que o palpite mais simples.', 'Separate trend, season and noise, read the forecast with its range and judge whether it is better than the simplest guess.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Sorvete em dezembro', 'Ice cream in summer'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['As vendas subiram. Foi a propaganda?', 'Sales went up. Was it the advert?'], ['Ou é <strong>verão</strong>, como todo ano?', 'Or is it <strong>summer</strong>, as every year?'], ['Ou a loja <strong>já vinha crescendo</strong>?', 'Or was the shop <strong>already growing</strong>?']),
      falas: [
        ['A sorveteria fez uma propaganda, e as vendas subiram. Foi a propaganda?', 'The ice cream shop ran an advert, and sales went up. Was it the advert?'],
        ['Ou é verão, como todo ano?', 'Or is it summer, as every year?', (t) => t.revela(1)],
        ['Ou a loja já vinha crescendo, mês a mês?', 'Or was the shop already growing, month by month?', (t) => t.revela(2)],
        ['Quando os dados vêm em ordem de tempo, é preciso separar essas três coisas.', 'When data come in time order, you need to separate these three things.'],
      ] },
    { nome: ['Tendência, estação e ruído', 'Trend, season and noise'], tela: ['cartão com as três partes.', 'card with the three parts.'],
      cartao: (t) => { const c = (f, cor) => `<path d="M${Array.from({ length: 81 }, (_, i) => `${20 + i * 3.3} ${f(i).toFixed(1)}`).join('L')}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round"/>`; const parte = (n, titulo, f, cor) => `<div class="v-caixa" data-p="${n}"><h2>${titulo}</h2>${d.svg(300, 200, c(f, cor))}</div>`; return `<h1>${t.L('O que há dentro de uma série', 'What is inside a series')}</h1><div class="v-tres">${parte(1, t.L('Tendência', 'Trend'), (i) => 165 - i * 1.6, '#1f5c66')}${parte(2, t.L('Estação', 'Season'), (i) => 100 - 50 * Math.sin(i / 3.2), '#b45f00')}${parte(3, t.L('Ruído', 'Noise'), (i) => { const v = Math.sin((i + 5) * 127.1) * 43758.5; return 100 + (v - Math.floor(v) - 0.5) * 60 }, '#48646a')}</div>` },
      falas: [
        ['A tendência é a direção de longo prazo.', 'The trend is the long-term direction.', (t) => t.revela(1)],
        ['A estação é o que se repete a cada ciclo: todo ano, toda semana.', 'The season is what repeats in each cycle: every year, every week.', (t) => t.revela(2)],
        ['E o ruído é o que sobra, sem explicação. A previsão junta as duas primeiras e avisa o tamanho da terceira.', 'And noise is what is left, unexplained. The forecast joins the first two and warns you about the size of the third.', (t) => t.revela(3)],
      ] },
    usar([
      ['<strong>Uma linha por momento</strong>, em ordem', '<strong>One row per moment</strong>, in order', 'Use quando cada linha da planilha é um momento, em ordem e sem buracos: um dia, um mês, um ano.', 'Use it when each row of the spreadsheet is a moment, in order and with no gaps: a day, a month, a year.'],
      ['Pelo menos <strong>dois ciclos</strong>', 'At least <strong>two cycles</strong>', 'E tenha pelo menos dois ciclos completos. Não dá para aprender o que se repete vendo uma vez só.', 'And have at least two full cycles. You cannot learn what repeats by seeing it only once.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos passageiros; três campos.', 'passengers example; three fields.'],
      falas: [
        ['Um exemplo clássico: passageiros de avião, em milhares, mês a mês.', 'A classic example: airline passengers, in thousands, month by month.', async (t) => { await t.receita('data:series air'); await t.aponta(t.campo(0)) }],
        ['Um ciclo tem 12 momentos, porque são meses e o padrão é anual. Se fossem dias com padrão semanal, seria 7.', 'A cycle has 12 moments, because these are months and the pattern is yearly. If they were days with a weekly pattern, it would be 7.', async (t) => { await t.mais(); await t.aponta(t.campo(1)) }],
        ['E peço 12 meses de previsão. Iniciar.', 'And I ask for 12 months of forecast. Start.', async (t) => { await t.aponta(t.campo(2)); await t.inicia() }],
      ] },
    { nome: ['Sobe ou desce?', 'Up or down?'], tela: ['tabela Sobe ou desce.', 'Up or down table.'], segue: true,
      falas: [
        ['Primeiro a tendência. O tau de Kendall é 0,81. Perto de 1, quase sempre subindo.', 'First the trend. Kendall’s tau is 0.81. Close to 1, almost always going up.', (t) => t.ve([1, 0, 1])],
        ['E quanto? Cerca de 2,451 mil passageiros a mais por mês.', 'And by how much? About 2.451 thousand more passengers per month.', (t) => t.ve([1, 1, 1])],
      ] },
    { nome: ['A previsão', 'The forecast'], tela: ['gráfico e tabela O que esperar adiante.', 'chart and What to expect ahead table.'], segue: true,
      falas: [
        ['No gráfico, a linha da previsão continua a dança dos dados: sobe no meio do ano e desce no fim.', 'In the chart, the forecast line continues the dance of the data: up in the middle of the year and down at the end.', (t) => t.aponta(t.fig(0))],
        ['Para o momento 151, um julho, 652,61 mil passageiros. A faixa vai de 622,25 a 682,96.', 'For moment 151, a July, 652.61 thousand passengers. The range goes from 622.25 to 682.96.', (t) => t.ve([0, 6, 1], [0, 6, 2], [0, 6, 3])],
        ['Uma previsão sem faixa é só um palpite com casas decimais. E ela se abre com a distância: quanto mais longe, menos certeza.', 'A forecast without a range is just a guess with decimals. And it widens with distance: the further away, the less certain.'],
      ] },
    { nome: ['Ela é boa?', 'Is it any good?'], tela: ['tabela A previsão é boa.', 'Is the forecast good table.'], segue: true,
      falas: [
        ['Como julgar? Compare com o palpite mais simples do mundo: repetir o mesmo mês do ano passado.', 'How do you judge? Compare it with the simplest guess in the world: repeating the same month of last year.', (t) => t.ve([2, 1, 0])],
        ['Esse palpite erra 32,03. A previsão erra 9,77. Ganhou com folga.', 'That guess misses by 32.03. The forecast misses by 9.77. It won easily.', (t) => t.ve([2, 1, 1], [2, 0, 1])],
        ['Em porcentagem, o erro médio é de 3,4%.', 'As a percentage, the average error is 3.4%.', (t) => t.ve([2, 2, 1])],
      ] },
    { nome: ['Sobrou padrão?', 'Is any pattern left?'], tela: ['linha Ljung-Box e "O que fazer".', 'Ljung-Box row and "What to do".'], segue: true,
      falas: [
        ['O último teste pergunta se nos erros ainda há algum padrão. O valor-p ficou abaixo de 0,001: há.', 'The last test asks whether there is still a pattern in the errors. The p-value was below 0.001: there is.', (t) => t.ve([2, 3, 1])],
        ['Na prática, a faixa de 95% é estreita demais. A incerteza real é maior do que parece.', 'In practice, the 95% range is too narrow. The real uncertainty is larger than it looks.', (t) => t.conselho(2)],
      ] },
    { nome: ['Um caso mais limpo', 'A cleaner case'], tela: ['relatório do CO₂.', 'CO₂ report.'], segue: true,
      falas: [
        ['Segundo exemplo: o gás carbônico no ar, 468 meses medidos no alto de uma montanha do Havaí.', 'Second example: carbon dioxide in the air, 468 months measured at the top of a mountain in Hawaii.', (t) => t.outra('data:series co2')],
        ['A tendência é 0,90, e o erro médio, 0,25, contra 1,27 do palpite simples.', 'The trend is 0.90, and the average error, 0.25, against 1.27 for the simple guess.', (t) => t.ve([1, 0, 1], [2, 0, 1], [2, 1, 1])],
        ['E o Ljung-Box, 0,228, passou. Não sobrou padrão. Aqui a faixa merece mais confiança.', 'And the Ljung-Box, 0.228, passed. No pattern is left. Here the range deserves more trust.', (t) => t.ve([2, 3, 1])],
      ] },
    { nome: ['O futuro pode mudar', 'The future may change'], tela: ['último item de "O que fazer".', 'last item in "What to do".'], segue: true,
      falas: [
        ['E o limite de toda previsão: ela supõe que o futuro repete o passado recente.', 'And the limit of every forecast: it assumes that the future repeats the recent past.', (t) => t.conselho(2)],
        ['Uma pandemia, uma lei nova, um concorrente, nada disso está nos dados. Prever 12 meses é razoável. Prever dez anos não é.', 'A pandemic, a new law, a competitor, none of that is in the data. Forecasting 12 months is reasonable. Forecasting ten years is not.'],
      ] },
    relatar([
      ['O <strong>período</strong> e o tamanho do ciclo', 'The <strong>period</strong> and the length of the cycle', 'No artigo, diga o período e o tamanho do ciclo.', 'In the paper, state the period and the length of the cycle.'],
      ['O <strong>método</strong> e o erro, com a comparação', 'The <strong>method</strong> and the error, with the comparison', 'O método, o erro médio e o erro do palpite simples.', 'The method, the average error and the error of the simple guess.'],
      ['Previsão sempre <strong>com faixa</strong>', 'Forecast always <strong>with its range</strong>', 'E nunca mostre a previsão sem a faixa.', 'And never show the forecast without its range.'],
    ]),
    enganos([
      ['Usar regressão comum em <strong>dados no tempo</strong>', 'Using ordinary regression on <strong>time data</strong>', 'Erro comum: tratar meses seguidos como pessoas independentes. Janeiro se parece com fevereiro.', 'A common mistake: treating consecutive months as independent people. January looks like February.'],
      ['Duas séries que sobem <strong>não se causam</strong>', 'Two rising series <strong>do not cause</strong> each other', 'Outro: ver duas séries subindo juntas e achar que uma causa a outra.', 'Another: seeing two series rise together and thinking that one causes the other.'],
    ]),
    guardar([
      ['Separe <strong>tendência, estação e ruído</strong>', 'Separate <strong>trend, season and noise</strong>', 'Para guardar. Separe tendência, estação e ruído.', 'To remember. Separate trend, season and noise.'],
      ['Compare com o <strong>palpite simples</strong>', 'Compare it with the <strong>simple guess</strong>', 'Compare a previsão com o palpite mais simples.', 'Compare the forecast with the simplest guess.'],
      ['Previsão sem <strong>faixa</strong> não serve', 'A forecast without a <strong>range</strong> is no use', 'E previsão sem faixa não serve.', 'And a forecast without a range is no use.'],
    ]),
  ],
  fora: { 7: 'dias da semana' },
  artigo: ['A série mensal de passageiros (144 meses) teve tendência de alta (tau de Kendall = 0,81; p < 0,001; inclinação de Sen = 2,45 mil por mês). A previsão por Holt-Winters com ciclo de 12 meses teve erro médio de 9,77 mil (3,4%), contra 32,03 ao repetir o mesmo mês do ano anterior. O teste de Ljung-Box (p < 0,001) indicou padrão restante, e as faixas de 95% devem ser lidas como estreitas demais.', 'The monthly passenger series (144 months) had an upward trend (Kendall’s tau = 0.81; p < 0.001; Sen’s slope = 2.45 thousand per month). The Holt-Winters forecast with a 12-month cycle had an average error of 9.77 thousand (3.4%), against 32.03 when repeating the same month of the previous year. The Ljung-Box test (p < 0.001) indicated remaining pattern, and the 95% ranges should be read as too narrow.'],
  erros: [
    ['Dizer o tamanho errado do ciclo.', 'Giving the wrong length of the cycle.'],
    ['Deixar momentos faltando ou fora de ordem.', 'Leaving moments missing or out of order.'],
    ['Mostrar a previsão sem a faixa.', 'Showing the forecast without the range.'],
    ['Prever muito além do que os dados cobrem.', 'Forecasting far beyond what the data cover.'],
  ],
  exercicio: ['No segundo exemplo, mude o ciclo para 1, como se não houvesse estação. O erro médio aumenta?', 'In the second example, change the cycle to 1, as if there were no season. Does the average error increase?'],
}
