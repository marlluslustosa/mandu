import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const eixo = '<line x1="60" y1="260" x2="440" y2="260" stroke="#48646a" stroke-width="3"/><line x1="60" y1="260" x2="60" y2="20" stroke="#48646a" stroke-width="3"/><line x1="60" y1="260" x2="300" y2="20" stroke="#9fb3b7" stroke-width="3" stroke-dasharray="10 8"/>'
const pontos = (dx) => Array.from({ length: 9 }, (_, i) => { const x = 90 + i * 22; return `<circle cx="${x + dx}" cy="${260 - (x - 60) + (i % 2 ? 5 : -5)}" r="9" fill="${dx ? '#b45f00' : '#1f5c66'}"/>` }).join('')
export default {
  titulo: ['Ver se avaliadores concordam', 'See whether raters agree'],
  arquivo: ['concordancia-entre-avaliadores', 'agreement-between-raters'],
  exemplos: ['Peso medido e peso informado (n = 1.257) e nove juízes de vinho (8 vinhos)', 'Measured and self-reported weight (n = 1,257) and nine wine judges (8 wines)'],
  receitas: ['data:agreement selfreport', 'data:agreement wine'],
  antes: ['Vídeo 22', 'Video 22'],
  objetivo: ['Distinguir concordância de correlação, ler o ICC e o gráfico de Bland-Altman e decidir entre confiar em um avaliador ou na média de vários.', 'Tell agreement from correlation, read the ICC and the Bland-Altman plot and decide between trusting one rater or the average of several.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Duas balanças', 'Two scales'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['As duas balanças dizem a mesma coisa?', 'Do the two scales say the same thing?'], ['Uma marca 5 quilos a mais em <strong>todo mundo</strong>', 'One shows 5 kilos more for <strong>everyone</strong>'], ['A correlação é perfeita. A concordância, <strong>não</strong>.', 'The correlation is perfect. The agreement is <strong>not</strong>.']),
      falas: [
        ['Duas balanças pesam as mesmas pessoas. Uma delas marca 5 quilos a mais em todo mundo.', 'Two scales weigh the same people. One of them shows 5 kilos more for everyone.', (t) => t.revela(1)],
        ['A correlação entre elas é perfeita, porque sobem e descem juntas. Mas elas não concordam.', 'The correlation between them is perfect, because they rise and fall together. But they do not agree.', (t) => t.revela(2)],
        ['Por isso, para saber se dois avaliadores dão o mesmo resultado, correlação não basta.', 'That is why, to know whether two raters give the same result, correlation is not enough.'],
      ] },
    { nome: ['Andar junto não é concordar', 'Moving together is not agreeing'], tela: ['cartão com dois gráficos: pontos na diagonal e pontos ao lado dela.', 'card with two charts: dots on the diagonal and dots beside it.'],
      cartao: (t) => `<h1>${t.L('A linha é onde os dois dizem igual', 'The line is where both say the same')}</h1><div class="v-duas"><div class="v-caixa" data-p="1"><h2>${t.L('Concordam', 'They agree')}</h2>${d.svg(480, 280, eixo + pontos(0))}</div><div class="v-caixa" data-p="2"><h2>${t.L('Só andam juntos', 'They only move together')}</h2>${d.svg(480, 280, eixo + pontos(90))}</div></div>`,
      falas: [
        ['Na linha tracejada, os dois dizem o mesmo número. Aqui os pontos ficam em cima dela: concordam.', 'On the dashed line, both say the same number. Here the dots lie on it: they agree.', (t) => t.revela(1)],
        ['Aqui os pontos sobem certinhos, mas ao lado da linha. Andam juntos, e não concordam.', 'Here the dots climb neatly, but beside the line. They move together, and they do not agree.', (t) => t.revela(2)],
        ['O coeficiente de correlação intraclasse, o ICC, desconta essa distância.', 'The intraclass correlation coefficient, the ICC, takes that distance into account.'],
      ] },
    usar([
      ['Vários avaliadores, os <strong>mesmos casos</strong>', 'Several raters, the <strong>same cases</strong>', 'Use quando duas ou mais pessoas, ou aparelhos, avaliaram os mesmos casos.', 'Use it when two or more people, or devices, rated the same cases.'],
      ['Uma linha por caso, uma <strong>coluna por avaliador</strong>', 'One row per case, one <strong>column per rater</strong>', 'Arrume os dados com uma linha por caso e uma coluna por avaliador.', 'Arrange the data with one row per case and one column per rater.'],
      ['Perguntas de uma escala: <strong>Confiabilidade</strong>', 'Questions in a scale: <strong>Reliability</strong>', 'Se são perguntas de uma mesma escala, e não avaliadores, use Confiabilidade.', 'If they are questions in one scale, and not raters, use Reliability.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do peso; Avaliadores e O que cada um anotou.', 'weight example; Raters and What each one wrote down.'],
      falas: [
        ['O exemplo compara o peso medido na balança com o peso que a pessoa disse ter. São 1.257 pessoas.', 'The example compares weight measured on a scale with the weight people said they had. There are 1,257 people.', async (t) => { await t.receita('data:agreement selfreport'); await t.aponta(t.campo(0)) }],
        ['Aqui eu digo o que foi anotado. Peso é uma medida. Se fossem rótulos, como aprovado e reprovado, a ferramenta usaria o kappa.', 'Here I say what was written down. Weight is a measurement. If they were labels, such as pass and fail, the tool would use kappa.', (t) => t.aponta(t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ler o ICC', 'Read the ICC'], tela: ['tabela Quanto concordam e seção Critério.', 'How much do they agree table and Criterion section.'], segue: true,
      falas: [
        ['O ICC de um avaliador sozinho é 0,979, com faixa de 0,971 a 0,984.', 'The ICC for a single rater is 0.979, with a range from 0.971 to 0.984.', (t) => t.ve([0, 0, 1], [0, 0, 2], [0, 0, 3])],
        ['A régua: abaixo de 0,50 é fraco, até 0,75 é moderado, até 0,90 é bom, e acima disso é excelente.', 'The ruler: below 0.50 is poor, up to 0.75 is moderate, up to 0.90 is good, and above that is excellent.', (t) => t.criterio(0)],
        ['Olhe também o menor valor da faixa, não só o do meio. Aqui, até o menor é excelente.', 'Also look at the lowest value in the range, not just the middle one. Here, even the lowest is excellent.'],
      ] },
    { nome: ['De quanto é a diferença?', 'How big is the difference?'], tela: ['tabela Diferença entre os dois.', 'Difference between the two table.'], segue: true,
      falas: [
        ['O ICC não diz em quilos. Esta tabela diz. Em média, a balança marca 1,064 quilo a mais do que a pessoa informou.', 'The ICC does not speak in kilos. This table does. On average, the scale shows 1.064 kilos more than the person reported.', (t) => t.ve([1, 0, 1])],
        ['As pessoas arredondam para baixo. Quem nunca?', 'People round down. Who has never done that?'],
        ['E os limites de concordância vão de −5,259 a 7,388. Em cerca de 95% dos casos, a diferença fica aí dentro.', 'And the limits of agreement go from −5.259 to 7.388. In about 95% of cases, the difference falls in there.', (t) => t.ve([1, 1, 1], [1, 2, 1])],
      ] },
    { nome: ['O gráfico de Bland-Altman', 'The Bland-Altman plot'], tela: ['gráfico; depois, segundo item de "O que fazer".', 'plot; then the second item in "What to do".'], segue: true,
      falas: [
        ['Este gráfico mostra caso por caso. Para a direita, os mais pesados. Para cima, quanto um passou do outro.', 'This plot shows it case by case. To the right, the heavier ones. Upwards, how much one went above the other.', (t) => t.aponta(t.fig(0))],
        ['O ideal é uma nuvem deitada, igual dos dois lados. Aqui a diferença muda com o tamanho da medida, e a ferramenta avisa.', 'The ideal is a flat cloud, equal on both sides. Here the difference changes with the size of the measurement, and the tool warns you.', (t) => t.conselho(1)],
        ['Se 5 quilos de erro servem ou não, quem decide é o uso. Para uma pesquisa de opinião, talvez. Para a dose de um remédio, não.', 'Whether an error of 5 kilos will do depends on the use. For an opinion survey, maybe. For the dose of a medicine, no.', (t) => t.criterio(1)],
      ] },
    { nome: ['Nove juízes de vinho', 'Nine wine judges'], tela: ['relatório dos vinhos, ICC de um só avaliador.', 'wines report, single rater ICC.'], segue: true,
      falas: [
        ['Segundo exemplo: nove juízes deram nota para os mesmos 8 vinhos.', 'Second example: nine judges scored the same 8 wines.', (t) => t.outra('data:agreement wine')],
        ['O ICC de um juiz sozinho é 0,388. Fraco. O vinho premiado depende de quem provou.', 'The ICC of a single judge is 0.388. Poor. The prize-winning wine depends on who tasted it.', (t) => t.ve([0, 0, 1])],
        ['E com só 8 vinhos, a faixa é larga: de 0,165 a 0,749.', 'And with only 8 wines, the range is wide: from 0.165 to 0.749.', (t) => t.ve([0, 0, 2], [0, 0, 3])],
      ] },
    { nome: ['A força da média', 'The strength of the average'], tela: ['linha A média de todos.', 'The average of all row.'], segue: true,
      falas: [
        ['Agora veja a média dos nove: 0,851. Boa.', 'Now look at the average of the nine: 0.851. Good.', (t) => t.ve([0, 1, 1])],
        ['Os exageros de um cancelam os do outro. Por isso concursos usam bancas, e não um juiz só.', 'The excesses of one cancel out those of another. That is why contests use panels, and not a single judge.', (t) => t.conselho(0)],
        ['Mas atenção: esse número só vale se você for mesmo usar a média de nove. Se no estudo só uma pessoa avalia, relate o de cima.', 'But beware: that number only counts if you will really use the average of nine. If a single person rates in the study, report the one above.', (t) => t.ve([0, 0, 0])],
      ] },
    { nome: ['Como melhorar', 'How to improve'], tela: ['segundo item de "O que fazer".', 'second item in "What to do".'], segue: true,
      falas: [
        ['Deu fraco? Volte ao manual. Junte os avaliadores, conversem sobre os casos em que discordaram, e escrevam a regra.', 'Was it poor? Go back to the manual. Bring the raters together, talk about the cases where they disagreed, and write the rule down.', (t) => t.conselho(1)],
        ['Depois, repitam com casos novos. Usar os mesmos casos mede a memória, não a concordância.', 'Then repeat with new cases. Using the same cases measures memory, not agreement.'],
      ] },
    relatar([
      ['<strong>Qual ICC</strong>, com a faixa', '<strong>Which ICC</strong>, with the range', 'No artigo, diga qual forma do ICC usou, com a faixa de 95%.', 'In the paper, say which form of the ICC you used, with the 95% range.'],
      ['Um avaliador ou a <strong>média de quantos</strong>', 'One rater or the <strong>average of how many</strong>', 'Diga se é de um avaliador ou da média de quantos.', 'Say whether it is for one rater or for the average of how many.'],
      ['Com dois: os <strong>limites de concordância</strong>', 'With two: the <strong>limits of agreement</strong>', 'Com dois avaliadores, some os limites de concordância.', 'With two raters, add the limits of agreement.'],
    ]),
    enganos([
      ['Usar <strong>correlação</strong> como concordância', 'Using <strong>correlation</strong> as agreement', 'Erro comum: apresentar a correlação como se fosse concordância.', 'A common mistake: presenting correlation as if it were agreement.'],
      ['Relatar o ICC da média, <strong>usando um só</strong>', 'Reporting the average ICC while <strong>using one</strong>', 'Outro: relatar o ICC da média, que é maior, e usar só um avaliador no estudo.', 'Another: reporting the ICC of the average, which is larger, and using a single rater in the study.'],
    ]),
    guardar([
      ['Andar junto <strong>não é</strong> concordar', 'Moving together <strong>is not</strong> agreeing', 'Para guardar. Andar junto não é concordar.', 'To remember. Moving together is not agreeing.'],
      ['ICC para o tamanho, <strong>Bland-Altman</strong> para a unidade', 'ICC for the size, <strong>Bland-Altman</strong> for the unit', 'O ICC resume, e o Bland-Altman mostra na unidade da medida.', 'The ICC sums up, and the Bland-Altman plot shows it in the unit of the measurement.'],
      ['A <strong>média de vários</strong> vale mais', 'The <strong>average of several</strong> is worth more', 'E a média de vários avaliadores vale mais do que um só.', 'And the average of several raters is worth more than one alone.'],
    ]),
  ],
  fora: { 95: 'regra dos limites de concordância' },
  artigo: ['A concordância absoluta entre o peso medido e o informado foi excelente (ICC(2,1) = 0,98; IC 95% [0,97; 0,98]; n = 1.257). A balança marcou em média 1,06 kg a mais, com limites de concordância de −5,26 a 7,39 kg, e a diferença variou com o peso.', 'Absolute agreement between measured and self-reported weight was excellent (ICC(2,1) = 0.98; 95% CI [0.97; 0.98]; n = 1,257). The scale showed on average 1.06 kg more, with limits of agreement from −5.26 to 7.39 kg, and the difference varied with weight.'],
  erros: [
    ['Usar correlação no lugar de concordância.', 'Using correlation instead of agreement.'],
    ['Não dizer qual forma do ICC foi usada.', 'Not saying which form of the ICC was used.'],
    ['Relatar o ICC da média quando só um avaliador será usado.', 'Reporting the ICC of the average when a single rater will be used.'],
    ['Refazer o teste com os mesmos casos depois do treino.', 'Redoing the test with the same cases after training.'],
  ],
  exercicio: ['No exemplo dos vinhos, tire um juiz por vez. Existe algum que, ao sair, melhora a concordância?', 'In the wines example, remove one judge at a time. Is there one whose exit improves agreement?'],
}
