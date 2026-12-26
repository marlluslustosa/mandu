import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const seta = '<defs><marker id="pn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="context-stroke"/></marker></defs>'
const cx = (x, y, t) => `<rect x="${x}" y="${y}" width="210" height="70" rx="11" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="${x + 105}" y="${y + 44}" text-anchor="middle" font-size="25" fill="#0f2f36">${t}</text>`
export default {
  titulo: ['O que vem antes: o estresse ou o sono?', 'Which comes first: stress or sleep?'],
  arquivo: ['painel-cruzado', 'cross-lagged-panel'],
  exemplos: ['Estresse e sono em quatro meses (n = 320, dados simulados) e notas de alunos em dois momentos (n = 3.580)', 'Stress and sleep over four months (n = 320, simulated data) and student grades at two moments (n = 3,580)'],
  receitas: ['data:panel wellbeing', 'data:panel school'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Ler efeitos cruzados entre duas medidas repetidas, separar a diferença entre pessoas da mudança dentro de cada uma e saber o que a ordem no tempo não prova.', 'Read cross-lagged effects between two repeated measures, separate differences between people from change within each one and know what order in time does not prove.'],
  prepara: async () => {},
  cenas: [
    { nome: ['O ovo ou a galinha', 'The chicken or the egg'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Quem veio primeiro?', 'Which came first?'], ['O <strong>estresse</strong> tira o sono?', 'Does <strong>stress</strong> take away sleep?'], ['Ou <strong>dormir mal</strong> traz estresse?', 'Or does <strong>poor sleep</strong> bring stress?']),
      falas: [
        ['Quem anda estressado dorme mal. Isso todo mundo sabe. Mas quem veio primeiro?', 'People under stress sleep badly. Everyone knows that. But which came first?'],
        ['O estresse tira o sono, ou dormir mal traz estresse?', 'Does stress take away sleep, or does poor sleep bring stress?', (t) => t.revela(2)],
        ['Uma foto não responde. Um filme, com várias medidas das mesmas pessoas, ajuda.', 'A photo cannot answer. A film, with several measures of the same people, helps.'],
      ] },
    { nome: ['Setas que cruzam', 'Arrows that cross'], tela: ['cartão: duas medidas em dois momentos, com setas retas e cruzadas.', 'card: two measures at two moments, with straight and crossed arrows.'],
      cartao: (t) => d(t.L('De um mês para o seguinte', 'From one month to the next'), 860, 330, `${seta}<text x="125" y="26" text-anchor="middle" font-size="24" fill="#48646a">${t.L('este mês', 'this month')}</text><text x="735" y="26" text-anchor="middle" font-size="24" fill="#48646a">${t.L('mês que vem', 'next month')}</text>${cx(20, 45, t.L('estresse', 'stress'))}${cx(630, 45, t.L('estresse', 'stress'))}${cx(20, 230, t.L('sono', 'sleep'))}${cx(630, 230, t.L('sono', 'sleep'))}<g data-p="1"><line x1="232" y1="80" x2="626" y2="80" stroke="#9fb3b7" stroke-width="6" marker-end="url(#pn)"/><line x1="232" y1="265" x2="626" y2="265" stroke="#9fb3b7" stroke-width="6" marker-end="url(#pn)"/></g><g data-p="2"><line x1="232" y1="95" x2="626" y2="245" stroke="#b45f00" stroke-width="7" marker-end="url(#pn)"/><line x1="232" y1="250" x2="626" y2="100" stroke="#1f5c66" stroke-width="7" marker-end="url(#pn)"/></g>`),
      falas: [
        ['Primeiro descontamos o que cada um já era. Quem estava estressado tende a continuar.', 'First we discount what each one already was. Those who were stressed tend to stay that way.', (t) => t.revela(1)],
        ['Depois olhamos as setas cruzadas. O estresse deste mês muda o sono do mês que vem? E o contrário?', 'Then we look at the crossed arrows. Does this month’s stress change next month’s sleep? And the other way around?', (t) => t.revela(2)],
      ] },
    usar([
      ['Duas medidas, <strong>as mesmas pessoas</strong>, vários momentos', 'Two measures, <strong>the same people</strong>, several moments', 'Use quando você mediu duas coisas, nas mesmas pessoas, em vários momentos.', 'Use it when you measured two things, in the same people, at several moments.'],
      ['O ideal: <strong>três momentos</strong> ou mais', 'Ideally: <strong>three moments</strong> or more', 'Dois momentos já rodam. Mas com três ou mais dá para fazer a conta certa, como vamos ver.', 'Two moments will run. But with three or more you can do the proper calculation, as we will see.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do bem-estar; os dois campos.', 'well-being example; the two fields.'],
      falas: [
        ['O exemplo tem o estresse e o sono de 320 pessoas em quatro meses. Dados simulados, para treinar.', 'The example has the stress and sleep of 320 people over four months. Simulated data, for practice.', (t) => t.receita('data:panel wellbeing')],
        ['Em cada campo, a mesma medida, na ordem dos meses.', 'In each field, the same measure, in the order of the months.', (t) => t.aponta(t.campo(0), t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quem vem antes', 'Which comes first'], tela: ['tabela O que prevê o quê.', 'What predicts what table.'], segue: true,
      falas: [
        ['Do estresse para o sono seguinte: −0,381, com valor-p abaixo de 0,001. Mais estresse agora, menos sono depois.', 'From stress to later sleep: −0.381, with a p-value below 0.001. More stress now, less sleep later.', (t) => t.ve([0, 1, 1], [0, 1, 4])],
        ['Do sono para o estresse seguinte: 0,018, com valor-p de 0,725. Nada.', 'From sleep to later stress: 0.018, with a p-value of 0.725. Nothing.', (t) => t.ve([0, 0, 1], [0, 0, 4])],
        ['A seta vai em um sentido só: o estresse vem antes.', 'The arrow goes one way only: stress comes first.', (t) => t.conselho(0)],
      ] },
    { nome: ['É pouco ou é muito?', 'Is that a little or a lot?'], tela: ['seção Critério, tamanhos.', 'Criterion section, sizes.'], segue: true,
      falas: [
        ['O −0,381 parece médio? Aqui a régua é outra: 0,03 é pequeno, 0,07 é médio e 0,12 já é grande.', 'Does −0.381 look medium? Here the ruler is another: 0.03 is small, 0.07 is medium and 0.12 is already large.', (t) => t.criterio(1)],
        ['São números menores porque o passado de cada um já foi descontado. Sobra pouco para explicar.', 'The numbers are smaller because the past of each person has already been discounted. Little is left to explain.'],
      ] },
    { nome: ['Entre pessoas ou dentro de cada uma?', 'Between people or within each one?'], tela: ['abrir "No painel clássico, para comparar".', 'open "In the classic panel, to compare".'], segue: true,
      falas: [
        ['Há uma armadilha antiga aqui. Há pessoas que sempre foram mais estressadas e sempre dormiram pior. Isso não é um mês mudando o outro.', 'There is an old trap here. Some people have always been more stressed and have always slept worse. That is not one month changing the next.'],
        ['O painel clássico mistura as duas coisas. Veja: nele, o sono pareceria afetar o estresse, com valor-p de 0,004.', 'The classic panel mixes the two things. Look: in it, sleep would seem to affect stress, with a p-value of 0.004.', async (t) => { await t.dobra(0); await t.ve([2, 0, 1], [2, 0, 4]) }],
        ['Um alarme falso. A ferramenta separa as pessoas primeiro, e ele some.', 'A false alarm. The tool separates the people first, and it goes away.', (t) => t.ve([1, 0, 0])],
      ] },
    { nome: ['Qual modelo combina melhor?', 'Which model matches better?'], tela: ['tabela de ajuste.', 'fit table.'], segue: true,
      falas: [
        ['O ajuste confirma. Separando as pessoas, RMSEA de 0,000. No clássico, 0,139, ruim.', 'The fit confirms it. Separating the people, RMSEA of 0.000. In the classic one, 0.139, poor.', (t) => t.ve([1, 0, 2], [1, 1, 2])],
      ] },
    { nome: ['Com só dois momentos', 'With only two moments'], tela: ['relatório das notas.', 'grades report.'], segue: true,
      falas: [
        ['Segundo exemplo, com dados reais: notas de 3.580 alunos, antes e depois. Linguagem ajuda aritmética, ou o contrário?', 'Second example, with real data: grades of 3,580 students, before and after. Does language help arithmetic, or the other way around?', (t) => t.outra('data:panel school')],
        ['Da linguagem para a aritmética, 0,308. Da aritmética para a linguagem, 0,223. Os dois sentidos.', 'From language to arithmetic, 0.308. From arithmetic to language, 0.223. Both ways.', (t) => t.ve([0, 1, 1], [0, 0, 1])],
        ['Mas são só dois momentos. Não dá para separar o aluno que sempre foi bom em tudo. A ferramenta manda dizer isso como limitação.', 'But there are only two moments. You cannot separate the student who was always good at everything. The tool tells you to state this as a limitation.', (t) => t.conselho(2)],
      ] },
    { nome: ['Antes não é causa', 'Before is not cause'], tela: ['segundo item de "O que fazer".', 'second item in "What to do".'], segue: true,
      falas: [
        ['E vir antes prova que causa? Não. O galo canta antes de o sol nascer.', 'And does coming first prove that it causes? No. The rooster crows before the sun rises.', (t) => t.conselho(1)],
        ['Algo que muda junto, como uma demissão, pode aumentar o estresse e depois tirar o sono. Escreva prevê, e não causa.', 'Something that changes along, such as losing a job, may raise stress and then take away sleep. Write predicts, and not causes.'],
      ] },
    relatar([
      ['Os <strong>dois</strong> efeitos cruzados', '<strong>Both</strong> cross-lagged effects', 'No artigo, dê os dois efeitos cruzados, inclusive o que não deu nada.', 'In the paper, give both cross-lagged effects, including the one that came to nothing.'],
      ['Que o modelo <strong>separa as pessoas</strong>', 'That the model <strong>separates people</strong>', 'Diga que o modelo separa as pessoas. O nome técnico é RI-CLPM.', 'Say that the model separates people. The technical name is RI-CLPM.'],
      ['O <strong>intervalo</strong> entre as medidas', 'The <strong>interval</strong> between measures', 'E o intervalo entre as medidas. Um efeito de um mês pode não existir em um ano.', 'And the interval between measures. An effect over one month may not exist over a year.'],
    ]),
    enganos([
      ['Comparar os dois efeitos <strong>só pelo valor-p</strong>', 'Comparing both effects <strong>only by the p-value</strong>', 'Erro comum: dizer que um lado vence só porque o valor-p dele é menor.', 'A common mistake: saying that one side wins just because its p-value is smaller.'],
      ['Usar o painel <strong>clássico</strong> sem avisar', 'Using the <strong>classic</strong> panel without saying so', 'Outro: usar o painel clássico com três momentos ou mais, sem dizer que ele mistura as coisas.', 'Another: using the classic panel with three moments or more, without saying that it mixes things.'],
    ]),
    guardar([
      ['Desconte <strong>o passado</strong> de cada um', 'Discount <strong>the past</strong> of each one', 'Para guardar. Desconte o passado de cada um.', 'To remember. Discount the past of each one.'],
      ['Três momentos <strong>separam as pessoas</strong>', 'Three moments <strong>separate people</strong>', 'Com três momentos, dá para separar as pessoas.', 'With three moments, you can separate people.'],
      ['Vir antes <strong>apoia</strong>, não prova', 'Coming first <strong>supports</strong>, does not prove', 'E vir antes apoia uma causa, mas não prova.', 'And coming first supports a cause, but does not prove it.'],
    ]),
  ],
  fora: {},
  artigo: ['A relação entre estresse e sono foi analisada com um painel cruzado de interceptos aleatórios (RI-CLPM; 4 meses; n = 320), com bom ajuste (CFI = 1,00; RMSEA = 0,00). O estresse previu o sono do mês seguinte (β = −0,38; p < 0,001), e o sono não previu o estresse (β = 0,02; p = 0,725).', 'The relationship between stress and sleep was analyzed with a random intercept cross-lagged panel model (RI-CLPM; 4 months; n = 320), with good fit (CFI = 1.00; RMSEA = 0.00). Stress predicted sleep in the following month (β = −0.38; p < 0.001), and sleep did not predict stress (β = 0.02; p = 0.725).'],
  erros: [
    ['Escrever que um causa o outro.', 'Writing that one causes the other.'],
    ['Pôr os momentos fora de ordem.', 'Putting the moments out of order.'],
    ['Usar a régua comum de tamanho para efeitos cruzados.', 'Using the usual ruler of size for cross-lagged effects.'],
    ['Não informar o intervalo entre as medidas.', 'Not reporting the interval between measures.'],
  ],
  exercicio: ['No primeiro exemplo, tire o mês 3 e o mês 4 das duas medidas. Que aviso novo aparece?', 'In the first example, remove months 3 and 4 from both measures. Which new warning appears?'],
}
