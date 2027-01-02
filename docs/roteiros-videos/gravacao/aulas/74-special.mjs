import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const ponto = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`
export default {
  titulo: ['Quando a regressão comum não serve', 'When ordinary regression does not fit'],
  arquivo: ['regressao-casos-especiais', 'regression-special-cases'],
  exemplos: ['Artigos publicados no doutorado (n = 915), eleições para o Senado americano (n = 1.297) e bactéria no ouvido de crianças (n = 220)', 'Articles published during the PhD (n = 915), US Senate elections (n = 1,297) and bacteria in children’s ears (n = 220)'],
  receitas: ['data:special articles', 'data:special senate', 'data:special otitis'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Reconhecer o que os dados têm de particular e deixar a ferramenta escolher a regressão certa para cada caso.', 'Recognize what is particular about the data and let the tool choose the right regression for each case.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A régua comum não serve', 'The ordinary ruler does not fit'], tela: ['cartão com três situações.', 'card with three situations.'],
      cartao: abre(['Quando a régua comum não serve', 'When the ordinary ruler does not fit'], ['Muita gente com <strong>zero</strong>', 'Many people with <strong>zero</strong>'], ['Uma nota de corte que <strong>decide</strong> quem recebe', 'A cutoff that <strong>decides</strong> who receives'], ['A mesma pessoa medida <strong>várias vezes</strong>', 'The same person measured <strong>several times</strong>']),
      falas: [
        ['A regressão comum supõe dados bem-comportados. Muitas vezes, eles não são.', 'Ordinary regression assumes well-behaved data. Often, they are not.'],
        ['Há zeros demais, como artigos publicados.', 'There are too many zeros, as with published articles.', (t) => t.revela(1)],
        ['Há uma regra que decide quem recebe, como uma nota de corte.', 'There is a rule that decides who receives, such as a cutoff score.', (t) => t.revela(2)],
        ['Ou a mesma pessoa aparece várias vezes.', 'Or the same person appears several times.', (t) => t.revela(3)],
      ] },
    usar([
      ['<strong>Zeros demais</strong> ou valores travados', '<strong>Too many zeros</strong> or stuck values', 'Esta janela junta essas situações. Serve para contagens com zeros demais e para respostas travadas no mínimo ou no máximo.', 'This window brings these situations together. It works for counts with too many zeros and for answers stuck at the minimum or the maximum.'],
      ['Pessoas que <strong>se repetem</strong>, grupos e pares', 'People who <strong>repeat</strong>, groups and pairs', 'Para pessoas que se repetem, turmas, ou casos que vêm em pares.', 'For people who repeat, classes, or cases that come in pairs.'],
      ['Um <strong>corte</strong> que decide, ou uma escolha', 'A <strong>cutoff</strong> that decides, or a choice', 'E para quando um corte decide quem recebe, ou quando a pessoa escolhe entre opções, como ônibus e carro.', 'And for when a cutoff decides who receives, or when the person chooses among options, such as bus and car.'],
    ]),
    { nome: ['Primeiro exemplo: zeros demais', 'First example: too many zeros'], tela: ['exemplo dos artigos; o que os dados têm de especial.', 'articles example; what is special about the data.'],
      falas: [
        ['Primeiro exemplo: quantos artigos cada pessoa publicou no doutorado. Muita gente não publicou nenhum.', 'First example: how many articles each person published during the PhD. Many published none.', async (t) => { await t.receita('data:special articles') }],
        ['A janela começa com uma pergunta simples: o que os seus dados têm de especial? Você não precisa saber o nome do método.', 'The window starts with a simple question: what is special about your data? You do not need to know the name of the method.', (t) => t.aponta(t.campo(0).locator('select'))],
        ['Conforme a resposta, ela pede só as colunas necessárias. Iniciar.', 'Depending on the answer, it asks only for the columns it needs. Start.', async (t) => { await t.aponta(t.campo(1)); await t.seg(1.6); await t.inicia() }],
      ] },
    { nome: ['Dois tipos de zero', 'Two kinds of zero'], tela: ['tabelas Quanto e Sempre zero.', 'How much and Always zero tables.'], segue: true,
      falas: [
        ['O modelo separa dois tipos de zero. Quem nunca publicaria, e quem só não publicou ainda.', 'The model separates two kinds of zero. Those who would never publish, and those who simply have not yet.'],
        ['Por isso há duas tabelas. A primeira explica a quantidade. Cada filho pequeno multiplica a contagem por 0,859, ou seja, diminui.', 'That is why there are two tables. The first explains the amount. Each young child multiplies the count by 0.859, that is, it goes down.', (t) => t.ve([0, 3, 1])],
        ['A segunda explica quem nunca publica. Um orientador que publica mais reduz essa chance: razão de 0,414.', 'The second explains who never publishes. An advisor who publishes more reduces those odds: a ratio of 0.414.', (t) => t.ve([1, 5, 1])],
      ] },
    { nome: ['Valeu a pena?', 'Was it worth it?'], tela: ['tabela Que modelo explica melhor os zeros?', 'Which model explains the zeros best? table.'], segue: true,
      falas: [
        ['Havia 275 pessoas sem nenhum artigo. O modelo mais simples, o de Poisson, esperava só 191.', 'There were 275 people with no article. The simplest model, Poisson, expected only 191.', (t) => t.ve([2, 0, 2])],
        ['A ferramenta compara quatro modelos pelo AIC, e o menor ganha. Aqui, 3126,0.', 'The tool compares four models by the AIC, and the lowest wins. Here, 3126.0.', (t) => t.ve([2, 3, 1])],
      ] },
    { nome: ['A ideia do corte', 'The idea of the cutoff'], tela: ['cartão: pontos dos dois lados de um corte, com um salto.', 'card: points on both sides of a cutoff, with a jump.'],
      cartao: (t) => d(t.L('Quem passou raspando e quem quase passou', 'Who just made it and who almost did'), 900, 380, `<path d="M60 340H850" stroke="#48646a" stroke-width="3"/><path d="M450 30V340" stroke="#c77d2e" stroke-width="4" stroke-dasharray="10 8"/><text x="450" y="372" text-anchor="middle" font-size="24">${t.L('corte', 'cutoff')}</text>${[[110, 300], [170, 272], [230, 285], [290, 254], [350, 262], [410, 236]].map(([x, y]) => ponto(x, y, '#1f5c66')).join('')}${[[490, 158], [550, 146], [610, 124], [670, 134], [730, 104], [790, 92]].map(([x, y]) => ponto(x, y, '#c77d2e')).join('')}<path d="M90 300L450 238M450 166L810 88" stroke="#1c2b33" stroke-width="4"/><g data-p="1"><rect x="385" y="120" width="130" height="150" rx="14" fill="none" stroke="#1c2b33" stroke-width="3" stroke-dasharray="6 6"/></g><g data-p="2"><path d="M560 238H462M560 166H462M548 238V166" stroke="#a33" stroke-width="4" fill="none"/><text x="575" y="212" font-size="28" font-weight="700">${t.L('o salto', 'the jump')}</text></g>`),
      falas: [
        ['Agora, outra situação. Uma regra com corte: quem passa recebe, e quem não passa não recebe.', 'Now, another situation. A rule with a cutoff: those who pass receive, and those who do not, do not.'],
        ['Quem passou raspando e quem quase passou são muito parecidos. Foi quase sorte.', 'Those who just made it and those who almost did are very much alike. It was almost luck.', (t) => t.revela(1)],
        ['Então, se o resultado dá um salto bem no corte, esse salto é o efeito de ter passado.', 'So, if the outcome jumps right at the cutoff, that jump is the effect of having passed.', (t) => t.revela(2)],
      ] },
    { nome: ['Ganhar por pouco', 'Winning by a little'], tela: ['relatório das eleições para o Senado.', 'Senate elections report.'],
      falas: [
        ['No Senado americano, ganhar hoje ajuda a ganhar depois? O corte é zero de vantagem: acima dele, o partido venceu.', 'In the US Senate, does winning today help to win later? The cutoff is a lead of zero: above it, the party won.', async (t) => { await t.outra('data:special senate'); await t.aponta(t.fig(0)) }],
        ['O salto é de 7,415 pontos na eleição seguinte, com faixa de 4,095 a 10,919.', 'The jump is 7.415 points in the next election, with a range from 4.095 to 10.919.', (t) => t.ve([0, 0, 1], [0, 0, 2], [0, 0, 3])],
        ['A ferramenta também confere o que não deveria saltar, e se alguém escolheu o lado. Os dois testes passaram.', 'The tool also checks what should not jump, and whether anyone chose the side. Both checks passed.', (t) => t.aponta(t.tab(2), t.tab(3))],
        ['Mas atenção. O efeito vale para quem está perto do corte, e não para todos.', 'But be careful. The effect holds for those near the cutoff, and not for everyone.', (t) => t.conselho(1)],
      ] },
    { nome: ['A mesma criança várias vezes', 'The same child several times'], tela: ['relatório da bactéria no ouvido.', 'ear bacteria report.'], segue: true,
      falas: [
        ['Terceiro exemplo: 50 crianças, examinadas em várias semanas. O remédio diminui a bactéria?', 'Third example: 50 children, examined in several weeks. Does the medicine reduce the bacteria?', (t) => t.outra('data:special otitis')],
        ['Se cada exame contasse como uma criança nova, o valor-p do remédio seria 0,019. Parece um achado.', 'If each exam counted as a new child, the p-value of the medicine would be 0.019. It looks like a finding.', (t) => t.ve([2, 1, 4])],
        ['Levando em conta que é a mesma criança, ele passa a 0,063. A evidência some.', 'Taking into account that it is the same child, it becomes 0.063. The evidence goes away.', (t) => t.ve([2, 1, 2])],
      ] },
    relatar([
      ['O que os dados têm de <strong>especial</strong>', 'What is <strong>special</strong> about the data', 'No artigo, diga primeiro o que os dados têm de especial. É isso que justifica o método.', 'In the paper, first say what is special about the data. That is what justifies the method.'],
      ['O <strong>nome</strong> do modelo, que está no relatório', 'The <strong>name</strong> of the model, shown in the report', 'Depois, o nome do modelo, que está no relatório.', 'Then, the name of the model, which is in the report.'],
      ['As <strong>conferências</strong> de cada método', 'The <strong>checks</strong> of each method', 'E as conferências, como o que não deveria saltar no corte.', 'And the checks, such as what should not jump at the cutoff.'],
    ]),
    enganos([
      ['Escolher o modelo pelo <strong>valor-p</strong>', 'Choosing the model by the <strong>p-value</strong>', 'O erro mais perigoso é testar vários modelos e ficar com o de menor valor-p. Escolha pela forma dos dados.', 'The most dangerous mistake is trying several models and keeping the one with the lowest p-value. Choose by the shape of the data.'],
      ['Tratar exames como <strong>pessoas</strong>', 'Treating exams as <strong>people</strong>', 'Outro é contar cada medida como se fosse outra pessoa.', 'Another is counting each measure as if it were another person.'],
    ]),
    guardar([
      ['Comece pela <strong>forma dos dados</strong>', 'Start with the <strong>shape of the data</strong>', 'Para guardar. Comece pela forma dos dados, e não pelo nome do método.', 'To remember. Start with the shape of the data, and not with the name of the method.'],
      ['No corte, compare <strong>vizinhos</strong>', 'At the cutoff, compare <strong>neighbors</strong>', 'Quando há um corte, compare quem está dos dois lados dele.', 'When there is a cutoff, compare those on both sides of it.'],
      ['Quem se repete <strong>não</strong> é gente nova', 'Who repeats is <strong>not</strong> someone new', 'E quem se repete não é gente nova.', 'And who repeats is not someone new.'],
    ]),
  ],
  fora: {},
  artigo: ['Como 275 das 915 pessoas não haviam publicado, usamos um modelo binomial negativo com zeros em excesso, que teve o menor AIC (3126,0 contra 3135,9 do binomial negativo comum). Cada filho pequeno reduziu a contagem esperada de artigos (razão = 0,859; IC 95%: 0,773 a 0,956), e mais artigos do orientador reduziram a chance de nunca publicar (razão de chances = 0,414; IC 95%: 0,223 a 0,769).', 'As 275 of the 915 people had not published, we used a zero-inflated negative binomial model, which had the lowest AIC (3126.0 against 3135.9 for the ordinary negative binomial). Each young child reduced the expected count of articles (ratio = 0.859; 95% CI: 0.773 to 0.956), and more articles by the advisor reduced the odds of never publishing (odds ratio = 0.414; 95% CI: 0.223 to 0.769).'],
  erros: [
    ['Testar vários modelos e relatar só o de menor valor-p.', 'Trying several models and reporting only the one with the lowest p-value.'],
    ['Tratar medidas repetidas da mesma pessoa como pessoas diferentes.', 'Treating repeated measures of the same person as different people.'],
    ['Estender o efeito no corte a quem está longe dele.', 'Extending the effect at the cutoff to those far from it.'],
    ['Não conferir se alguém pôde escolher de que lado do corte ficar.', 'Not checking whether anyone could choose which side of the cutoff to be on.'],
  ],
  exercicio: ['No exemplo dos artigos, tire os filhos pequenos da lista. O modelo com zeros em excesso ainda ganha?', 'In the articles example, remove young children from the list. Does the model with excess zeros still win?'],
}
