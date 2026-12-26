import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Traçar a mudança de cada pessoa', 'Draw how each person changes'],
  arquivo: ['curva-de-crescimento', 'growth-curve'],
  exemplos: ['Estresse em quatro meses (n = 320, dados simulados) e distância dentária dos 8 aos 14 anos (n = 27)', 'Stress over four months (n = 320, simulated data) and dental distance from ages 8 to 14 (n = 27)'],
  receitas: ['data:growth wellbeing', 'data:growth dental'],
  antes: ['Vídeo 20', 'Video 20'],
  objetivo: ['Ler o ponto de partida e o ritmo de mudança, saber se as pessoas mudam em ritmos diferentes e o que explica isso.', 'Read the starting point and the pace of change, know whether people change at different paces and what explains it.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A marca na porta', 'The marks on the door'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Cada criança cresce do seu jeito', 'Each child grows in their own way'], ['Onde cada uma <strong>começou</strong>?', 'Where did each one <strong>start</strong>?'], ['Em que <strong>ritmo</strong> cresceu?', 'At what <strong>pace</strong> did they grow?']),
      falas: [
        ['Sabe a marca de altura na porta, ano após ano? Cada criança deixa ali a sua própria linha.', 'You know the height marks on the door, year after year? Each child leaves their own line there.'],
        ['Uma começou mais alta. Outra começou mais baixa e disparou.', 'One started taller. Another started shorter and shot up.', (t) => t.revela(2)],
        ['A média da turma não conta isso. A curva de crescimento conta: onde cada pessoa começou e em que ritmo mudou.', 'The class average does not tell you that. The growth curve does: where each person started and at what pace they changed.'],
      ] },
    { nome: ['Uma linha por pessoa', 'One line per person'], tela: ['cartão: várias retas finas e a média em destaque.', 'card: several thin lines and the average highlighted.'],
      cartao: (t) => d(t.L('Ponto de partida e ritmo', 'Starting point and pace'), 760, 350, `<line x1="90" y1="310" x2="710" y2="310" stroke="#48646a" stroke-width="3"/><line x1="90" y1="310" x2="90" y2="20" stroke="#48646a" stroke-width="3"/><text x="400" y="345" text-anchor="middle" font-size="24" fill="#48646a">${t.L('tempo', 'time')}</text>${[[60, 190], [90, 110], [120, 260], [150, 150], [75, 250], [135, 215]].map(([a, b]) => `<line x1="90" y1="${a}" x2="690" y2="${b}" stroke="#9fb3b7" stroke-width="4"/>`).join('')}<g data-p="1"><circle cx="90" cy="105" r="13" fill="#b45f00"/><text x="118" y="42" font-size="25" font-weight="600" fill="#b45f00">${t.L('partida', 'start')}</text></g><g data-p="2"><line x1="90" y1="105" x2="690" y2="196" stroke="#1f5c66" stroke-width="9"/><text x="560" y="60" text-anchor="middle" font-size="25" font-weight="600" fill="#1f5c66">${t.L('ritmo médio', 'average pace')}</text></g>`),
      falas: [
        ['Cada linha cinza é uma pessoa. O ponto de partida diz como ela estava no começo.', 'Each grey line is a person. The starting point says how they were at the beginning.', (t) => t.revela(1)],
        ['A inclinação é o ritmo. A linha grossa é a trajetória média.', 'The slope is the pace. The thick line is the average trajectory.', (t) => t.revela(2)],
        ['E o interessante é o leque: as pessoas mudam todas igual, ou cada uma do seu jeito?', 'And the interesting part is the fan: does everyone change alike, or each in their own way?'],
      ] },
    usar([
      ['A mesma medida <strong>três vezes ou mais</strong>', 'The same measure <strong>three times or more</strong>', 'Use quando você mediu a mesma coisa, nas mesmas pessoas, três vezes ou mais.', 'Use it when you measured the same thing, in the same people, three times or more.'],
      ['A pergunta é sobre o <strong>ritmo</strong>', 'The question is about the <strong>pace</strong>', 'E a pergunta é sobre o ritmo, e não só se mudou.', 'And the question is about the pace, and not only whether it changed.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do estresse; os campos.', 'stress example; the fields.'],
      falas: [
        ['O exemplo traz o estresse de 320 pessoas em quatro meses. São dados simulados, feitos para treinar.', 'The example has the stress of 320 people over four months. These are simulated data, made for practice.', (t) => t.receita('data:growth wellbeing')],
        ['Aqui, as quatro medidas, em ordem. E aqui, a idade, que talvez explique o ritmo.', 'Here, the four measures, in order. And here, age, which may explain the pace.', (t) => t.aponta(t.campo(0), t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['A trajetória média', 'The average trajectory'], tela: ['tabela Como é a trajetória média.', 'What is the average trajectory table.'], segue: true,
      falas: [
        ['O ponto de partida é 52,588. É o estresse médio no primeiro mês.', 'The starting point is 52.588. It is the average stress in the first month.', (t) => t.ve([0, 0, 1])],
        ['A mudança é de −1,052 por mês. Em média, o estresse cai um ponto a cada mês.', 'The change is −1.052 per month. On average, stress drops one point each month.', (t) => t.ve([0, 1, 1])],
        ['E no gráfico os pontos observados ficam em cima da linha. A reta descreve bem.', 'And in the chart the observed dots sit on the line. The straight line describes it well.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['As pessoas diferem?', 'Do people differ?'], tela: ['tabela As pessoas diferem entre si.', 'Do people differ table.'], segue: true,
      falas: [
        ['Agora o leque. O ritmo tem desvio-padrão de 1,196, com valor-p abaixo de 0,001. As pessoas mudam em ritmos diferentes.', 'Now the fan. The pace has a standard deviation of 1.196, with a p-value below 0.001. People change at different paces.', (t) => t.ve([2, 1, 1], [2, 1, 2])],
        ['Compare: a queda média é 1,052, e o desvio é até maior. Então há gente cujo estresse subiu.', 'Compare: the average drop is 1.052, and the deviation is even larger. So there are people whose stress went up.'],
        ['Dizer só que o estresse caiu esconderia essas pessoas.', 'Saying only that stress dropped would hide these people.'],
      ] },
    { nome: ['O que explica o ritmo?', 'What explains the pace?'], tela: ['tabela O que explica a diferença.', 'What explains the difference table.'], segue: true,
      falas: [
        ['Será a idade? No ponto de partida, valor-p de 0,762. No ritmo, 0,095. Não há evidência.', 'Is it age? For the starting point, a p-value of 0.762. For the pace, 0.095. There is no evidence.', (t) => t.ve([1, 0, 2], [1, 0, 4])],
        ['Falta achar outra coisa. Neste exemplo, metade fez um programa de bem-estar. É a pergunta do vídeo de diferenças em diferenças.', 'Something else is yet to be found. In this example, half of them took a wellness program. That is the question in the difference in differences video.'],
      ] },
    { nome: ['Reta ou curva?', 'Straight or curved?'], tela: ['tabela de ajuste e a dobra da curva.', 'fit table and the curve section.'], segue: true,
      falas: [
        ['O modelo combina com os dados? CFI de 1,000 e RMSEA de 0,000. Muito bem.', 'Does the model match the data? CFI of 1.000 and RMSEA of 0.000. Very good.', (t) => t.ve([3, 0, 1], [3, 0, 2])],
        ['E uma curva seria melhor que a reta? Valor-p de 0,446: não. Fique com a mais simples.', 'And would a curve be better than the straight line? P-value of 0.446: no. Keep the simpler one.', async (t) => { await t.dobra(0); await t.ve([4, 0, 3]) }],
      ] },
    { nome: ['Um exemplo real e pequeno', 'A real and small example'], tela: ['relatório da distância dentária.', 'dental distance report.'], segue: true,
      falas: [
        ['Segundo exemplo, com dados reais: uma distância no rosto de 27 crianças, medida dos 8 aos 14 anos.', 'Second example, with real data: a distance in the face of 27 children, measured from ages 8 to 14.', (t) => t.outra('data:growth dental')],
        ['Cresce 1,362 milímetro a cada medida, que são dois anos.', 'It grows 1.362 millimeters at each measurement, which is two years apart.', (t) => t.ve([0, 1, 1])],
        ['Aqui o ritmo não difere de forma clara: valor-p de 0,258. Mas com 27 crianças a lupa é fraca. Pode haver diferença e não vermos.', 'Here the pace does not differ clearly: p-value of 0.258. But with 27 children the magnifying glass is weak. There may be a difference that we do not see.', (t) => t.ve([1, 1, 2])],
      ] },
    { nome: ['Olhe o ajuste', 'Look at the fit'], tela: ['tabela de ajuste e "O que fazer".', 'fit table and "What to do".'], segue: true,
      falas: [
        ['E o RMSEA é 0,136, acima do recomendado. A ferramenta pede para comparar a linha com os pontos antes de concluir.', 'And RMSEA is 0.136, above the recommendation. The tool asks you to compare the line with the dots before concluding.', (t) => t.ve([2, 0, 2])],
        ['Os pontos ficam perto da linha, e a amostra pequena infla essa medida. Relate com essa ressalva.', 'The dots are close to the line, and a small sample inflates this measure. Report it with that caveat.', (t) => t.aponta(t.fig(0))],
      ] },
    relatar([
      ['Ponto de partida e <strong>ritmo</strong>, com faixa', 'Starting point and <strong>pace</strong>, with their ranges', 'No artigo, dê o ponto de partida e o ritmo, com as faixas.', 'In the paper, give the starting point and the pace, with their ranges.'],
      ['A <strong>variação</strong> entre as pessoas', 'The <strong>variation</strong> between people', 'Diga quanto as pessoas variam.', 'Say how much people vary.'],
      ['O <strong>ajuste</strong> e a unidade do tempo', 'The <strong>fit</strong> and the unit of time', 'E o ajuste, e o que é uma unidade de tempo: mês, ano, consulta.', 'And the fit, and what one unit of time is: month, year, visit.'],
    ]),
    enganos([
      ['Medir só <strong>duas vezes</strong>', 'Measuring only <strong>twice</strong>', 'Erro comum: medir só duas vezes. Com dois pontos, qualquer reta serve.', 'A common mistake: measuring only twice. With two points, any line will do.'],
      ['Ler a média como se fosse <strong>de todos</strong>', 'Reading the average as if it were <strong>everyone</strong>', 'Outro: ler a trajetória média como se todos a seguissem.', 'Another: reading the average trajectory as if everyone followed it.'],
    ]),
    guardar([
      ['Partida, <strong>ritmo</strong> e leque', 'Start, <strong>pace</strong> and fan', 'Para guardar. Olhe a partida, o ritmo e o leque.', 'To remember. Look at the start, the pace and the fan.'],
      ['Três medidas ou <strong>mais</strong>', 'Three measures or <strong>more</strong>', 'São precisas três medidas ou mais.', 'You need three measures or more.'],
      ['A média esconde quem <strong>foi ao contrário</strong>', 'The average hides those who <strong>went the other way</strong>', 'E a média esconde quem foi ao contrário.', 'And the average hides those who went the other way.'],
    ]),
  ],
  fora: {},
  artigo: ['Um modelo de curva de crescimento com trajetória reta descreveu o estresse em quatro meses (n = 320; CFI = 1,00; RMSEA = 0,00). O estresse partiu de 52,59 e caiu 1,05 ponto por mês (IC 95% [−1,26; −0,85]). O ritmo variou entre as pessoas (DP = 1,20; p < 0,001), e a idade não explicou essa variação (p = 0,095).', 'A growth curve model with a straight trajectory described stress over four months (n = 320; CFI = 1.00; RMSEA = 0.00). Stress started at 52.59 and dropped 1.05 points per month (95% CI [−1.26, −0.85]). The pace varied between people (SD = 1.20; p < 0.001), and age did not explain this variation (p = 0.095).'],
  erros: [
    ['Usar com menos de três momentos.', 'Using it with fewer than three moments.'],
    ['Não dizer o que é uma unidade de tempo.', 'Not saying what one unit of time is.'],
    ['Supor momentos à mesma distância quando não são.', 'Assuming evenly spaced moments when they are not.'],
    ['Relatar só a média, sem a variação entre as pessoas.', 'Reporting only the average, without the variation between people.'],
  ],
  exercicio: ['No primeiro exemplo, ponha também a coluna do programa como característica. Ela explica o ritmo?', 'In the first example, also add the program column as a characteristic. Does it explain the pace?'],
}
