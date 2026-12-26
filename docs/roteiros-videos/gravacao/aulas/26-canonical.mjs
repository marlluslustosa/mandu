import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const bola = (x, y, t, c = '#e3efef') => `<rect x="${x - 105}" y="${y - 26}" width="210" height="52" rx="10" fill="${c}" stroke="#1f5c66" stroke-width="2.5"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="23" fill="#0f2f36">${t}</text>`
const res = (x, y, t) => `<ellipse cx="${x}" cy="${y}" rx="100" ry="52" fill="#f9ead2" stroke="#b45f00" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="600" fill="#0f2f36">${t}</text>`
export default {
  titulo: ['Relacionar dois conjuntos de variáveis', 'Relate two sets of variables'],
  arquivo: ['correlacao-canonica', 'canonical-correlation'],
  exemplos: ['Capacidade, família e notas de alunos (n = 3.762) e testes de habilidade (n = 301)', 'Ability, family and pupils’ scores (n = 3,762) and ability tests (n = 301)'],
  receitas: ['data:canonical school', 'data:canonical abilities'],
  antes: ['Vídeos 16 e 22', 'Videos 16 and 22'],
  objetivo: ['Usar a correlação canônica quando há vários números de cada lado, saber quantos pares ler, dar nome a cada par e preferir a redundância ao tamanho da correlação.', 'Use canonical correlation when there are several numbers on each side, know how many pairs to read, name each pair and prefer redundancy to the size of the correlation.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Muitos de cada lado', 'Many on each side'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['A casa conversa com a escola?', 'Does home talk to school?'], ['De um lado: capacidade e situação da família', 'On one side: ability and family situation'], ['Do outro: notas de linguagem e de aritmética', 'On the other: language and arithmetic scores']),
      falas: [
        ['De um lado, você tem a capacidade do aluno e a situação da família. Do outro, as notas de linguagem e de aritmética.', 'On one side, you have the pupil’s ability and the family situation. On the other, the language and arithmetic scores.', (t) => t.revela(2)],
        ['Dá para fazer seis correlações, uma de cada com cada. Mas a sua pergunta não são seis perguntas.', 'You could run six correlations, one of each with each. But your question is not six questions.'],
        ['Ela é uma só: esses dois conjuntos conversam? A correlação canônica responde isso de uma vez.', 'It is just one: do these two sets talk to each other? Canonical correlation answers that in one go.'],
      ] },
    { nome: ['Um resumo de cada lado', 'One summary on each side'], tela: ['cartão: três variáveis em um resumo, duas em outro, e uma linha entre eles.', 'card: three variables into one summary, two into another, with a line between them.'],
      cartao: (t) => d(t.L('Resumir cada lado para conversar melhor', 'Summarize each side so they talk best'), 1080, 330, `${bola(115, 60, t.L('QI verbal', 'Verbal IQ'))}${bola(115, 165, t.L('QI de execução', 'Performance IQ'))}${bola(115, 270, t.L('Família', 'Family'))}${bola(965, 110, t.L('Linguagem', 'Language'))}${bola(965, 220, t.L('Aritmética', 'Arithmetic'))}<g data-p="1"><path d="M220 60L300 145M220 165H290M220 270L300 185M860 110L780 150M860 220L780 180" stroke="#1f5c66" stroke-width="4"/>${res(390, 165, t.L('resumo A', 'summary A'))}${res(690, 165, t.L('resumo B', 'summary B'))}</g><g data-p="2"><line x1="492" y1="165" x2="588" y2="165" stroke="#b45f00" stroke-width="9"/></g>`),
      falas: [
        ['A ideia: juntar cada lado em um resumo só, como uma média com pesos.', 'The idea: join each side into a single summary, like a weighted average.', (t) => t.revela(1)],
        ['E os pesos são escolhidos para que os dois resumos andem o mais juntos possível. Essa ligação é a correlação canônica.', 'And the weights are chosen so that the two summaries move together as closely as possible. That link is the canonical correlation.', (t) => t.revela(2)],
        ['Depois, ela procura um segundo par, com o que sobrou do primeiro. E assim por diante.', 'Then it looks for a second pair, with what the first one left over. And so on.'],
      ] },
    usar([
      ['Dois conjuntos de <strong>números</strong>', 'Two sets of <strong>numbers</strong>', 'Use quando há dois conjuntos de números, com dois ou mais de cada lado.', 'Use it when there are two sets of numbers, with two or more on each side.'],
      ['Sem dizer <strong>quem causa quem</strong>', 'Without saying <strong>who causes whom</strong>', 'E quando você ainda não quer dizer quem causa quem: quer só ver se conversam.', 'And when you do not yet want to say who causes whom: you just want to see whether they talk.'],
      ['Com uma seta em mente: <strong>PLS-SEM</strong>', 'With an arrow in mind: <strong>PLS-SEM</strong>', 'Se um conjunto é a causa do outro, o PLS-SEM responde de forma mais direta.', 'If one set is the cause of the other, PLS-SEM answers more directly.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo das escolas; os dois conjuntos.', 'schools example; the two sets.'],
      falas: [
        ['No exemplo, são alunos de muitas escolas. No primeiro conjunto, os dois testes de QI e o nível da família.', 'The example has pupils from many schools. In the first set, the two IQ tests and the family level.', async (t) => { await t.receita('data:canonical school'); await t.aponta(t.campo(0)) }],
        ['No segundo, as notas de linguagem e de aritmética no fim do ano. Tanto faz qual conjunto vem primeiro.', 'In the second, the language and arithmetic scores at the end of the year. It does not matter which set comes first.', (t) => t.aponta(t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quantos pares importam?', 'How many pairs matter?'], tela: ['tabela Quantos pares importam.', 'How many pairs matter table.'], segue: true,
      falas: [
        ['Primeiro, quantos pares ler. O máximo é o tamanho do menor conjunto: aqui, dois.', 'First, how many pairs to read. The maximum is the size of the smaller set: here, two.', (t) => t.aponta(t.tab(0).locator('thead'))],
        ['No par 1, a correlação canônica é 0,701. É uma ligação forte.', 'In pair 1, the canonical correlation is 0.701. It is a strong link.', (t) => t.ve([0, 0, 1])],
        ['No par 2, 0,249. Mais fraca, mas ainda importa, segundo o valor-p.', 'In pair 2, 0.249. Weaker, but it still matters, according to the p-value.', (t) => t.ve([0, 1, 1])],
        ['Leia só os pares marcados com importa. Os outros são restos do acaso.', 'Read only the pairs marked as mattering. The others are leftovers of chance.', (t) => t.criterio(0)],
      ] },
    { nome: ['Dar nome ao primeiro par', 'Name the first pair'], tela: ['tabelas Primeiro conjunto e Segundo conjunto, coluna Par 1.', 'First set and Second set tables, Pair 1 column.'], segue: true,
      falas: [
        ['Agora, do que é feito cada resumo. No primeiro conjunto, o QI verbal pesa mais: 0,88. A família também entra, com 0,55.', 'Now, what each summary is made of. In the first set, verbal IQ weighs most: 0.88. Family also counts, with 0.55.', (t) => t.ve([1, 0, 1], [1, 2, 1])],
        ['No segundo, linguagem e aritmética empatam em 0,92.', 'In the second, language and arithmetic tie at 0.92.', (t) => t.ve([2, 0, 1], [2, 1, 1])],
        ['Então o par 1 é o desempenho geral: alunos com mais capacidade e mais apoio vão melhor em tudo.', 'So pair 1 is overall performance: pupils with more ability and more support do better at everything.'],
      ] },
    { nome: ['O segundo par conta outra história', 'The second pair tells another story'], tela: ['as mesmas tabelas, coluna Par 2.', 'the same tables, Pair 2 column.'], segue: true,
      falas: [
        ['O par 2 é mais curioso. O QI verbal tem −0,41, e o de execução, 0,64. Sinais contrários.', 'Pair 2 is more curious. Verbal IQ has −0.41, and performance IQ, 0.64. Opposite signs.', (t) => t.ve([1, 0, 2], [1, 1, 2])],
        ['Do outro lado, a linguagem tem −0,38, e a aritmética, 0,39.', 'On the other side, language has −0.38, and arithmetic, 0.39.', (t) => t.ve([2, 0, 2], [2, 1, 2])],
        ['Traduzindo: quem é relativamente melhor em execução do que com palavras vai relativamente melhor em aritmética do que em linguagem. Seis correlações soltas não mostrariam isso.', 'In plain words: those who are relatively better at performance tasks than with words do relatively better in arithmetic than in language. Six separate correlations would not show that.'],
      ] },
    { nome: ['Quanto um explica do outro', 'How much one explains of the other'], tela: ['tabela Quanto um conjunto explica do outro.', 'How much one set explains of the other table.'], segue: true,
      falas: [
        ['Cuidado com o entusiasmo. A correlação de 0,701 é entre resumos, escolhidos para combinar.', 'Careful with the enthusiasm. The 0.701 correlation is between summaries, chosen to match.', (t) => t.ve([0, 0, 1])],
        ['Quanto das notas de verdade o primeiro conjunto explica? 42,7%. É o índice de redundância, a leitura mais prudente.', 'How much of the actual scores does the first set explain? 42.7%. It is the redundancy index, the more careful reading.', (t) => t.ve([3, 1, 1])],
        ['Na direção contrária, 28,2%. Relate esses dois junto com a correlação.', 'In the opposite direction, 28.2%. Report these two along with the correlation.', (t) => t.ve([3, 0, 1])],
      ] },
    { nome: ['Quando só um par vale', 'When only one pair counts'], tela: ['relatório das habilidades, tabela de pares.', 'abilities report, pairs table.'], segue: true,
      falas: [
        ['Segundo exemplo: três provas com figuras e três provas de leitura, com 301 alunos.', 'Second example: three tests with figures and three reading tests, with 301 pupils.', (t) => t.outra('data:canonical abilities')],
        ['São três pares possíveis, mas só o primeiro importa: 0,403.', 'Three pairs are possible, but only the first matters: 0.403.', (t) => t.ve([0, 0, 1])],
        ['Quem puxa esse par é a percepção visual, com 0,98, e a compreensão de parágrafos, com 0,93.', 'What drives this pair is visual perception, with 0.98, and paragraph comprehension, with 0.93.', (t) => t.ve([1, 0, 1], [2, 0, 1])],
        ['O segundo tem valor-p de 0,167. Não tente dar nome a ele, mesmo que pareça bonito.', 'The second has a p-value of 0.167. Do not try to name it, even if it looks nice.', (t) => t.ve([0, 1, 5])],
        ['E a redundância é pequena: as figuras explicam 12,4% da leitura.', 'And redundancy is small: figures explain 12.4% of reading.', (t) => t.ve([3, 1, 1])],
      ] },
    relatar([
      ['Quais variáveis em <strong>cada conjunto</strong>', 'Which variables in <strong>each set</strong>', 'No artigo, diga o que havia em cada conjunto e quantos casos.', 'In the paper, say what was in each set and how many cases.'],
      ['Cada par que importa: <strong>correlação e valor-p</strong>', 'Each pair that matters: <strong>correlation and p-value</strong>', 'Dê a correlação canônica e o valor-p de cada par que importa.', 'Give the canonical correlation and the p-value of each pair that matters.'],
      ['Quem pesa em cada resumo e a <strong>redundância</strong>', 'What weighs in each summary, and <strong>redundancy</strong>', 'E mostre quem pesa em cada resumo, com a redundância.', 'And show what weighs in each summary, with the redundancy.'],
    ]),
    enganos([
      ['Relatar só a <strong>correlação canônica</strong>', 'Reporting only the <strong>canonical correlation</strong>', 'Erro comum: relatar só a correlação canônica, que sempre parece maior do que a ligação real.', 'A common mistake: reporting only the canonical correlation, which always looks larger than the real link.'],
      ['Poucos casos e <strong>muitas variáveis</strong>', 'Few cases and <strong>many variables</strong>', 'Outro: usar muitas variáveis com poucos casos. Os pesos mudam de uma amostra para outra.', 'Another: using many variables with few cases. The weights change from one sample to the next.'],
    ]),
    guardar([
      ['Um <strong>resumo</strong> de cada lado', 'One <strong>summary</strong> on each side', 'Para guardar. É um resumo de cada lado, escolhidos para andar juntos.', 'To remember. It is one summary on each side, chosen to move together.'],
      ['Leia só os pares que <strong>importam</strong>', 'Read only the pairs that <strong>matter</strong>', 'Leia só os pares que importam.', 'Read only the pairs that matter.'],
      ['Conclua pela <strong>redundância</strong>', 'Conclude from <strong>redundancy</strong>', 'E, para dizer quanto, use a redundância.', 'And, to say how much, use redundancy.'],
    ]),
  ],
  fora: {},
  artigo: ['Capacidade e situação da família associaram-se ao desempenho escolar por dois pares canônicos (n = 3.762): o primeiro (Rc = 0,70; p < 0,001) reuniu todas as variáveis no mesmo sentido, e o segundo (Rc = 0,25; p < 0,001) opôs o componente verbal ao de execução. O primeiro conjunto explicou 42,7% da variação das notas (índice de redundância).', 'Ability and family situation were associated with school achievement through two canonical pairs (n = 3,762): the first (Rc = 0.70; p < 0.001) brought all variables together in the same direction, and the second (Rc = 0.25; p < 0.001) set the verbal against the performance component. The first set explained 42.7% of the variation in scores (redundancy index).'],
  erros: [
    ['Relatar só a correlação canônica, sem a redundância.', 'Reporting only the canonical correlation, without redundancy.'],
    ['Interpretar pares que não passaram no teste.', 'Interpreting pairs that did not pass the test.'],
    ['Usar muitas variáveis com poucos casos.', 'Using many variables with few cases.'],
    ['Falar em causa entre os conjuntos.', 'Speaking of cause between the sets.'],
  ],
  exercicio: ['Tire a situação da família do primeiro conjunto. Quanto cai a redundância das notas?', 'Remove the family situation from the first set. How much does the redundancy of the scores drop?'],
}
