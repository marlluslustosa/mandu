import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Juntar muitos estudos em um resultado', 'Bring many studies into one result'],
  arquivo: ['meta-analise', 'meta-analysis'],
  exemplos: ['16 estudos sobre organização e uso do remédio, e 19 sobre a expectativa do professor', '16 studies on conscientiousness and taking medication, and 19 on teacher expectations'],
  receitas: ['data:meta adherence', 'data:meta teachers'],
  antes: ['nenhum', 'none'],
  objetivo: ['Montar a planilha de estudos, ler o efeito conjunto e a sua faixa, entender a diferença entre os estudos e procurar os que ficaram na gaveta.', 'Set up the spreadsheet of studies, read the pooled effect and its range, understand how the studies differ and look for those left in the drawer.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Cada estudo diz uma coisa', 'Each study says something different'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Café faz bem ou faz mal?', 'Is coffee good or bad for you?'], ['Um estudo diz que faz <strong>bem</strong>', 'One study says it is <strong>good</strong>'], ['Outro diz que faz <strong>mal</strong>', 'Another says it is <strong>bad</strong>']),
      falas: [
        ['Café faz bem ou faz mal? Um estudo diz que faz bem. Outro, na semana seguinte, diz que faz mal.', 'Is coffee good or bad for you? One study says it is good. Another, the next week, says it is bad.', (t) => t.revela(2)],
        ['Em vez de escolher o estudo de que você mais gosta, junte todos. É a meta-análise.', 'Instead of choosing the study you like best, bring them all together. That is meta-analysis.'],
      ] },
    { nome: ['Peso maior para quem tem mais certeza', 'More weight for more certainty'], tela: ['cartão: três estudos com faixas e o losango.', 'card: three studies with ranges and the diamond.'],
      cartao: (t) => d(t.L('Uma média em que uns pesam mais', 'An average in which some weigh more'), 860, 350, `<line x1="300" y1="20" x2="300" y2="310" stroke="#48646a" stroke-width="3" stroke-dasharray="8 7"/><text x="300" y="342" text-anchor="middle" font-size="24" fill="#48646a">${t.L('sem efeito', 'no effect')}</text>${[[210, 640, 420, 50, 14, t.L('30 pessoas', '30 people')], [330, 610, 470, 115, 21, t.L('200 pessoas', '200 people')], [380, 500, 440, 180, 34, t.L('2.000 pessoas', '2,000 people')]].map(([a, b, m, y, s, n]) => `<g data-p="1"><line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="#1f5c66" stroke-width="5"/><rect x="${m - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" fill="#1f5c66"/><text x="${b + 20}" y="${y + 9}" font-size="24" fill="#48646a">${n}</text></g>`).join('')}<path data-p="2" d="M385 262L445 238L505 262L445 286z" fill="#b45f00"/><text data-p="2" x="530" y="271" font-size="25" font-weight="700" fill="#b45f00">${t.L('o conjunto', 'all together')}</text>`),
      falas: [
        ['Cada quadrado é um estudo, e a linha é a incerteza dele. O estudo com mais gente tem a linha curta e pesa mais.', 'Each square is a study, and the line is its uncertainty. The study with more people has a short line and weighs more.', (t) => t.revela(1)],
        ['O losango é o conjunto.', 'The diamond is all of them together.', (t) => t.revela(2)],
        ['Repare que ele é mais estreito do que quase todos. Juntos, os estudos sabem mais do que cada um sozinho.', 'Notice that it is narrower than most of them. Together, the studies know more than each one alone.'],
      ] },
    usar([
      ['Depois de uma <strong>revisão sistemática</strong>', 'After a <strong>systematic review</strong>', 'Use depois de uma revisão sistemática, com uma busca que qualquer um possa repetir.', 'Use it after a systematic review, with a search that anyone can repeat.'],
      ['<strong>Uma linha por estudo</strong>', '<strong>One row per study</strong>', 'Na planilha, uma linha por estudo: o nome, o resultado e o erro-padrão ou o número de pessoas.', 'In the spreadsheet, one row per study: the name, the result and the standard error or the number of people.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos remédios; os campos.', 'medication example; the fields.'],
      falas: [
        ['São 16 estudos com a mesma pergunta: pessoas organizadas tomam melhor o remédio?', 'There are 16 studies with the same question: do organized people take their medication better?', (t) => t.receita('data:meta adherence')],
        ['Aqui o resultado de cada estudo, uma correlação, e aqui o número de pessoas.', 'Here the result of each study, a correlation, and here the number of people.', (t) => t.aponta(t.campo(0), t.campo(1))],
        ['Este campo diz que tipo de resultado é. Se fosse uma diferença com erro-padrão, eu trocaria aqui. Iniciar.', 'This field says which type of result it is. If it were a difference with a standard error, I would change it here. Start.', async (t) => { await t.aponta(t.campo(3)); await t.inicia() }],
      ] },
    { nome: ['O efeito conjunto', 'The pooled effect'], tela: ['tabela principal e gráfico de floresta.', 'main table and forest plot.'], segue: true,
      falas: [
        ['Juntando tudo, a correlação é 0,149, com faixa de 0,080 a 0,216.', 'Putting it all together, the correlation is 0.149, with a range from 0.080 to 0.216.', (t) => t.ve([0, 0, 1], [0, 0, 2], [0, 0, 3])],
        ['Há efeito, e ele é pequeno. Ser organizado ajuda um pouco.', 'There is an effect, and it is small. Being organized helps a little.'],
        ['Este é o gráfico de floresta. Repare que vários estudos, sozinhos, cruzam o zero. Juntos, não.', 'This is the forest plot. Notice that several studies, alone, cross zero. Together, they do not.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['Um estudo novo', 'A new study'], tela: ['linha Onde cairia um estudo novo.', 'Where a new study would fall row.'], segue: true,
      falas: [
        ['Esta linha pouca gente mostra, e é a mais útil. Se você fizer um estudo novo, onde ele deve cair?', 'Few people show this row, and it is the most useful one. If you run a new study, where should it fall?', (t) => t.ve([0, 1, 0])],
        ['Entre −0,054 e 0,340. Pode dar quase nada, ou bastante. O efeito existe na média, mas não em todo lugar.', 'Between −0.054 and 0.340. It may be almost nothing, or quite a lot. The effect exists on average, but not everywhere.', (t) => t.ve([0, 1, 2], [0, 1, 3])],
      ] },
    { nome: ['Os estudos combinam?', 'Do the studies agree?'], tela: ['tabela Os estudos combinam entre si.', 'Do the studies agree table.'], segue: true,
      falas: [
        ['Por quê? Porque os estudos diferem de verdade. O I² é 61,7%: mais da metade da diferença entre eles não é acaso.', 'Why? Because the studies really differ. The I² is 61.7%: more than half of the difference between them is not chance.', (t) => t.ve([1, 0, 1])],
        ['Então a pergunta boa não é só qual é a média. É também o que os estudos de efeito maior têm de diferente.', 'So the good question is not only what the average is. It is: what is different about the studies with larger effects?', (t) => t.conselho(2)],
      ] },
    { nome: ['A gaveta', 'The drawer'], tela: ['gráfico de funil e linha de Egger.', 'funnel plot and Egger row.'], segue: true,
      falas: [
        ['Agora o fantasma de toda revisão: os estudos que não deram nada e ficaram na gaveta.', 'Now the ghost of every review: the studies that found nothing and stayed in the drawer.'],
        ['O funil ajuda a ver. Os estudos pequenos ficam embaixo, espalhados para os dois lados. Se falta um lado, desconfie.', 'The funnel helps to see. Small studies sit at the bottom, spread to both sides. If one side is missing, be suspicious.', (t) => t.aponta(t.fig(1))],
        ['O teste de Egger dá valor-p de 0,200. Aqui não há sinal de estudos sumidos.', 'Egger’s test gives a p-value of 0.200. Here there is no sign of missing studies.', (t) => t.ve([1, 3, 2])],
      ] },
    { nome: ['E se tirar um?', 'What if you drop one?'], tela: ['abrir "Resultado sem cada um dos estudos".', 'open "Result without each study".'], segue: true,
      falas: [
        ['Será que um estudo só puxa tudo? Esta tabela refaz a conta sem cada um. O efeito vai de 0,134 a 0,163. Firme.', 'Does a single study pull everything? This table redoes the calculation without each one. The effect goes from 0.134 to 0.163. Steady.', async (t) => { await t.dobra(1); await t.aponta(t.tab(3).locator('thead')) }],
      ] },
    { nome: ['Quando não há efeito', 'When there is no effect'], tela: ['relatório da expectativa do professor.', 'teacher expectations report.'], segue: true,
      falas: [
        ['Segundo exemplo, um clássico: se o professor espera mais de um aluno, o QI do aluno aumenta? São 19 experimentos.', 'Second example, a classic: if a teacher expects more from a pupil, does the pupil’s IQ rise? There are 19 experiments.', (t) => t.outra('data:meta teachers')],
        ['O conjunto dá 0,084, de −0,046 a 0,213. Não há evidência.', 'All together, it gives 0.084, from −0.046 to 0.213. There is no evidence.', (t) => t.ve([0, 0, 1], [0, 0, 2], [0, 0, 3])],
        ['E o Egger, 0,058, acende o aviso. Faltam estudos pequenos com resultado fraco. O efeito real pode ser ainda menor.', 'And Egger, 0.058, raises the warning. Small studies with weak results are missing. The real effect may be even smaller.', (t) => t.ve([1, 3, 2])],
      ] },
    relatar([
      ['Como <strong>buscou</strong> e escolheu os estudos', 'How you <strong>searched</strong> and chose the studies', 'No artigo, conte como buscou e escolheu os estudos.', 'In the paper, tell how you searched for and chose the studies.'],
      ['Efeito, faixa e <strong>onde cairia um novo</strong>', 'Effect, range and <strong>where a new one would fall</strong>', 'Dê o efeito, a faixa e onde cairia um estudo novo.', 'Give the effect, the range and where a new study would fall.'],
      ['I², Egger e os <strong>dois gráficos</strong>', 'I², Egger and <strong>both charts</strong>', 'E o I², o teste de Egger, a floresta e o funil.', 'And the I², Egger’s test, the forest and the funnel.'],
    ]),
    enganos([
      ['Juntar <strong>laranja com parafuso</strong>', 'Mixing <strong>oranges with screws</strong>', 'Erro comum: juntar estudos que medem coisas diferentes. A média não quer dizer nada.', 'A common mistake: bringing together studies that measure different things. The average means nothing.'],
      ['Contar <strong>quantos deram significativo</strong>', 'Counting <strong>how many were significant</strong>', 'Outro: contar votos, quantos deram significativo e quantos não. Estudos pequenos erram por falta de gente.', 'Another: counting votes, how many were significant and how many were not. Small studies miss for lack of people.'],
    ]),
    guardar([
      ['Estudo mais preciso <strong>pesa mais</strong>', 'A more precise study <strong>weighs more</strong>', 'Para guardar. Estudo mais preciso pesa mais.', 'To remember. A more precise study weighs more.'],
      ['Olhe a <strong>diferença entre eles</strong>, não só a média', 'Look at the <strong>difference between them</strong>, not just the average', 'Olhe a diferença entre os estudos, e não só a média.', 'Look at the difference between the studies, and not just the average.'],
      ['Procure <strong>na gaveta</strong>', 'Look <strong>in the drawer</strong>', 'E procure os estudos que ficaram na gaveta: teses, relatórios, congressos.', 'And look for the studies left in the drawer: theses, reports, conferences.'],
    ]),
  ],
  fora: {},
  artigo: ['Dezesseis estudos foram combinados em uma meta-análise de efeitos aleatórios com ajuste de Hartung-Knapp. A correlação conjunta entre conscienciosidade e adesão ao tratamento foi de 0,15 (IC 95% [0,08; 0,22]; intervalo de predição [−0,05; 0,34]), com heterogeneidade de moderada a alta (I² = 61,7%; Q(15) = 38,16; p < 0,001). O teste de Egger não indicou assimetria (p = 0,200).', 'Sixteen studies were combined in a random effects meta-analysis with the Hartung-Knapp adjustment. The pooled correlation between conscientiousness and adherence was 0.15 (95% CI [0.08, 0.22]; prediction interval [−0.05, 0.34]), with moderate to high heterogeneity (I² = 61.7%; Q(15) = 38.16; p < 0.001). Egger’s test did not indicate asymmetry (p = 0.200).'],
  erros: [
    ['Juntar estudos que não medem a mesma coisa.', 'Combining studies that do not measure the same thing.'],
    ['Relatar o efeito sem a heterogeneidade.', 'Reporting the effect without the heterogeneity.'],
    ['Buscar só em revistas publicadas.', 'Searching only in published journals.'],
    ['Contar o mesmo grupo de pessoas duas vezes.', 'Counting the same group of people twice.'],
  ],
  exercicio: ['No segundo exemplo, abra a tabela que tira um estudo por vez. Qual deles mais empurra o efeito para cima?', 'In the second example, open the table that drops one study at a time. Which one pushes the effect up the most?'],
}
