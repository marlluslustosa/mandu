import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Pessoas dentro de grupos: a regressão multinível', 'People within groups: multilevel regression'],
  arquivo: ['regressao-multinivel', 'multilevel-regression'],
  exemplos: ['Alunos em 211 escolas (n = 3.766) e satisfação em 48 equipes (n = 531, dados simulados)', 'Students in 211 schools (n = 3,766) and satisfaction in 48 teams (n = 531, simulated data)'],
  receitas: ['data:multilevel school', 'data:multilevel teams'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Reconhecer dados aninhados, ler o ICC, entender por que a regressão comum engana e ler os efeitos com os grupos na conta.', 'Recognize nested data, read the ICC, understand why ordinary regression misleads and read the effects with the groups counted in.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Dez irmãos não são dez famílias', 'Ten siblings are not ten families'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Quantas opiniões há aqui?', 'How many opinions are here?'], ['Você entrevista dez <strong>irmãos</strong>', 'You interview ten <strong>siblings</strong>'], ['São dez respostas, mas quase <strong>uma família só</strong>', 'Ten answers, but almost <strong>a single family</strong>']),
      falas: [
        ['Você entrevista dez irmãos sobre comida. São dez respostas.', 'You interview ten siblings about food. There are ten answers.', (t) => t.revela(1)],
        ['Mas eles comeram na mesma mesa a vida toda. É quase uma família só falando dez vezes.', 'But they ate at the same table all their lives. It is almost a single family speaking ten times.', (t) => t.revela(2)],
        ['Com alunos da mesma escola e funcionários da mesma equipe é igual. Eles se parecem, e a regressão comum não sabe disso.', 'It is the same with students from one school and employees from one team. They are alike, and ordinary regression does not know it.'],
      ] },
    { nome: ['Uma linha para cada escola', 'One line per school'], tela: ['cartão: linhas paralelas em alturas diferentes.', 'card: parallel lines at different heights.'],
      cartao: (t) => d(t.L('Cada grupo parte de uma altura', 'Each group starts at its own height'), 800, 350, `<line x1="80" y1="310" x2="740" y2="310" stroke="#48646a" stroke-width="3"/><line x1="80" y1="310" x2="80" y2="20" stroke="#48646a" stroke-width="3"/><text x="410" y="345" text-anchor="middle" font-size="24" fill="#48646a">${t.L('QI verbal', 'verbal IQ')}</text>${[['A', 150, '#1f5c66'], ['B', 205, '#b45f00'], ['C', 275, '#48646a']].map(([n, y, c], i) => `<g data-p="1"><line x1="100" y1="${y}" x2="660" y2="${y - 120}" stroke="${c}" stroke-width="7"/><text x="675" y="${y - 112}" font-size="24" fill="${c}">${t.L('escola', 'school')} ${n}</text>${Array.from({ length: 7 }, (_, k) => { const x = 120 + k * 80; const r = Math.sin((k + i * 9) * 12.9) * 15; return `<circle cx="${x}" cy="${y - (x - 100) * 0.214 + r}" r="7" fill="${c}" fill-opacity=".6"/>` }).join('')}</g>`).join('')}`),
      falas: [
        ['A saída é dar a cada escola a sua própria altura. Todas aprendem com o QI, mas umas partem mais alto.', 'The way out is to give each school its own height. All of them gain from IQ, but some start higher.', (t) => t.revela(1)],
        ['Isso é um modelo multinível: um nível são as pessoas, e o outro, os grupos.', 'That is a multilevel model: one level is the people, and the other, the groups.'],
      ] },
    usar([
      ['Alunos em <strong>turmas</strong>, pacientes em <strong>hospitais</strong>', 'Students in <strong>classes</strong>, patients in <strong>hospitals</strong>', 'Use quando as pessoas vêm de grupos: turmas, hospitais, equipes, cidades.', 'Use it when people come from groups: classes, hospitals, teams, cities.'],
      ['De preferência, <strong>50 grupos</strong> ou mais', 'Preferably <strong>50 groups</strong> or more', 'O número que manda é o de grupos, e não o de pessoas. O ideal é 50 ou mais.', 'The number that matters is that of groups, and not of people. Ideally, 50 or more.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo das escolas; os três campos.', 'schools example; the three fields.'],
      falas: [
        ['Abro o exemplo das escolas da Holanda. O que quero explicar é a nota de linguagem.', 'I open the example of the Dutch schools. What I want to explain is the language grade.', async (t) => { await t.receita('data:multilevel school'); await t.aponta(t.campo(0)) }],
        ['Este campo é a novidade: que grupo cada pessoa tem. Aqui, a escola.', 'This field is what is new: which group each person belongs to. Here, the school.', (t) => t.aponta(t.campo(1))],
        ['E o que pode explicar: QI verbal e nível socioeconômico. Iniciar.', 'And what may explain it: verbal IQ and socioeconomic level. Start.', async (t) => { await t.aponta(t.campo(2)); await t.inicia() }],
      ] },
    { nome: ['O grupo pesa?', 'Does the group matter?'], tela: ['tabela O grupo pesa no resultado.', 'Does the group weigh on the outcome table.'], segue: true,
      falas: [
        ['Comece pelo ICC: 22%. É a parte da variação das notas que está entre as escolas.', 'Start with the ICC: 22%. It is the part of the variation in grades that lies between schools.', (t) => t.ve([0, 0, 1])],
        ['O resto está entre alunos da mesma escola. Trocar de escola importa, mas a maior diferença está dentro da sala.', 'The rest is between students of the same school. Changing schools matters, but the largest difference is inside the classroom.'],
        ['E a variância real é 4,79 vezes a que a conta comum acharia. Quem ignora os grupos fica confiante demais.', 'And the real variance is 4.79 times what the ordinary calculation would find. Those who ignore the groups become overconfident.', (t) => t.ve([0, 2, 1])],
      ] },
    { nome: ['Os efeitos', 'The effects'], tela: ['tabela Efeito de cada variável.', 'Effect of each variable table.'], segue: true,
      falas: [
        ['Os efeitos se leem como na regressão. Um ponto a mais de QI verbal traz 2,268 pontos a mais na nota.', 'The effects are read as in regression. One more point of verbal IQ brings 2.268 more points in the grade.', (t) => t.ve([1, 1, 1])],
        ['O nível socioeconômico, 0,167, com a mesma inteligência.', 'Socioeconomic level, 0.167, at the same IQ.', (t) => t.ve([1, 2, 1])],
        ['Olhe a primeira linha: o erro-padrão certo é 0,238, e o da conta comum seria 0,112. Menos da metade.', 'Look at the first row: the right standard error is 0.238, and that of the ordinary calculation would be 0.112. Less than half.', (t) => t.ve([1, 0, 2], [1, 0, 6])],
      ] },
    { nome: ['Dois R²', 'Two R²'], tela: ['tabela O modelo explica o resultado.', 'Does the model explain the outcome table.'], segue: true,
      falas: [
        ['Há dois R². O marginal, 0,388, é o que as variáveis explicam.', 'There are two R². The marginal one, 0.388, is what the variables explain.', (t) => t.ve([2, 0, 1])],
        ['O condicional, 0,510, soma as variáveis e a escola. A distância entre eles é o peso do grupo.', 'The conditional one, 0.510, adds the variables and the school. The distance between them is the weight of the group.', (t) => t.ve([2, 1, 1])],
      ] },
    { nome: ['Escolas fora do esperado', 'Schools away from expected'], tela: ['gráfico dos grupos.', 'groups chart.'], segue: true,
      falas: [
        ['O gráfico mostra as escolas mais distantes do esperado, já descontando o QI e a renda dos alunos.', 'The chart shows the schools furthest from what was expected, already discounting the students’ IQ and background.', (t) => t.aponta(t.fig(0))],
        ['As do alto merecem uma visita: o que elas fazem de diferente? Só não use para fazer ranking. As faixas se cruzam muito.', 'Those at the top deserve a visit: what do they do differently? Just do not use it for a ranking. The ranges overlap a lot.'],
      ] },
    { nome: ['Quando o grupo pesa pouco', 'When the group matters little'], tela: ['relatório das equipes.', 'teams report.'], segue: true,
      falas: [
        ['Segundo exemplo: satisfação no trabalho em 48 equipes. São dados simulados pelos autores do estudo.', 'Second example: job satisfaction in 48 teams. These data were simulated by the authors of the study.', async (t) => { await t.outra('data:multilevel teams'); await t.ve([0, 3, 1]) }],
        ['O ICC é só 8%. Pouco? Mesmo assim, a variância é 1,80 vez a da conta comum. Não dá para ignorar.', 'The ICC is only 8%. Not much? Even so, the variance is 1.80 times that of the ordinary calculation. It cannot be ignored.', (t) => t.ve([0, 0, 1], [0, 2, 1])],
        ['A liderança negativa derruba a satisfação: −0,535. E menos carga de trabalho a aumenta: 0,784.', 'Negative leadership lowers satisfaction: −0.535. And a lighter workload raises it: 0.784.', (t) => t.ve([1, 1, 1], [1, 3, 1])],
      ] },
    { nome: ['Dentro ou entre?', 'Within or between?'], tela: ['Mudar as escolhas: campo Comparar.', 'Change the choices: Compare field.'], segue: true,
      falas: [
        ['Para ir além, volte às escolhas. O campo Comparar deixa perguntar outra coisa.', 'To go further, go back to the choices. The Compare field lets you ask something else.', async (t) => { await t.p.getByRole('button', { name: t.L('Mudar as escolhas', 'Change the choices') }).first().click(); await t.dialogo().waitFor(); await t.mais(); await t.aponta(t.campo(3)) }],
        ['Um exemplo: ter um chefe ruim pesa mais, ou ter um chefe pior do que o que os seus colegas veem? São efeitos diferentes, entre equipes e dentro de cada uma.', 'An example: does having a bad boss weigh more, or having a boss who is worse to you than to your colleagues? These are different effects, between teams and within each one.'],
      ] },
    relatar([
      ['Quantas pessoas e <strong>quantos grupos</strong>', 'How many people and <strong>how many groups</strong>', 'No artigo, diga quantas pessoas e quantos grupos.', 'In the paper, say how many people and how many groups.'],
      ['O <strong>ICC</strong>', 'The <strong>ICC</strong>', 'Dê o ICC.', 'Give the ICC.'],
      ['Efeitos com faixa e os <strong>dois R²</strong>', 'Effects with their range and <strong>both R²</strong>', 'E os efeitos com a faixa, mais os dois R².', 'And the effects with their ranges, plus both R².'],
    ]),
    enganos([
      ['Usar regressão comum “<strong>porque o ICC é baixo</strong>”', 'Using ordinary regression “<strong>because the ICC is low</strong>”', 'Erro comum: voltar para a regressão comum porque o ICC é baixo. Com grupos grandes, até um ICC pequeno engana.', 'A common mistake: going back to ordinary regression because the ICC is low. With large groups, even a small ICC misleads.'],
      ['Ter <strong>cinco grupos</strong> e usar multinível', 'Having <strong>five groups</strong> and using multilevel', 'Outro: usar com quatro ou cinco grupos. É pouco para medir a variação entre eles.', 'Another: using it with four or five groups. That is too few to measure the variation between them.'],
    ]),
    guardar([
      ['Colegas <strong>se parecem</strong>', 'Colleagues <strong>are alike</strong>', 'Para guardar. Colegas se parecem, e a conta precisa saber disso.', 'To remember. Colleagues are alike, and the calculation needs to know it.'],
      ['O <strong>ICC</strong> diz quanto o grupo pesa', 'The <strong>ICC</strong> says how much the group matters', 'O ICC diz quanto o grupo pesa.', 'The ICC says how much the group matters.'],
      ['Conte <strong>grupos</strong>, não só pessoas', 'Count <strong>groups</strong>, not only people', 'E conte grupos, não só pessoas.', 'And count groups, not only people.'],
    ]),
  ],
  fora: {},
  artigo: ['A nota de linguagem foi analisada com um modelo multinível com intercepto aleatório (3.766 alunos em 211 escolas). A escola respondeu por 22% da variação (ICC). O QI verbal (b = 2,27; IC 95% [2,16; 2,38]) e o nível socioeconômico (b = 0,17; IC 95% [0,15; 0,19]) previram a nota. R² marginal = 0,39; R² condicional = 0,51.', 'The language grade was analyzed with a random intercept multilevel model (3,766 students in 211 schools). School accounted for 22% of the variation (ICC). Verbal IQ (b = 2.27; 95% CI [2.16, 2.38]) and socioeconomic level (b = 0.17; 95% CI [0.15, 0.19]) predicted the grade. Marginal R² = 0.39; conditional R² = 0.51.'],
  erros: [
    ['Ignorar os grupos na análise.', 'Ignoring the groups in the analysis.'],
    ['Informar só o número de pessoas.', 'Reporting only the number of people.'],
    ['Fazer ranking de grupos com faixas que se cruzam.', 'Ranking groups whose ranges overlap.'],
    ['Usar multinível com pouquíssimos grupos.', 'Using multilevel with very few groups.'],
  ],
  exercicio: ['No exemplo das escolas, tire o nível socioeconômico e rode de novo. O peso da escola aumenta?', 'In the schools example, remove socioeconomic level and run it again. Does the weight of the school increase?'],
}
