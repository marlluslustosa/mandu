import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const nome = (x, y, s, cor, o = '') => `<g ${o}><circle cx="${x}" cy="${y}" r="11" fill="${cor}" stroke="#1c2b33" stroke-width="2"/><text x="${x + 20}" y="${y + 8}" font-size="25">${s}</text></g>`
export default {
  titulo: ['Ver as respostas em um mapa', 'See the answers on a map'],
  arquivo: ['mapa-de-respostas', 'map-of-answers'],
  exemplos: ['Hábitos de quem toma chá (n = 300) e distâncias entre 21 cidades da Europa', 'Habits of tea drinkers (n = 300) and distances between 21 European cities'],
  receitas: ['data:mapping tea', 'data:mapping cities'],
  antes: ['Vídeo 21', 'Video 21'],
  objetivo: ['Transformar respostas de categorias em um mapa, ler o que fica perto e saber em que pontos não confiar.', 'Turn categorical answers into a map, read what is close and know which points not to trust.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Sete perguntas de uma vez', 'Seven questions at once'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Sete perguntas de uma vez', 'Seven questions at once'], ['Tipo de chá, açúcar, embalagem, lugar da compra…', 'Kind of tea, sugar, packaging, place of purchase…'], ['Que respostas <strong>andam juntas</strong>?', 'Which answers <strong>go together</strong>?']),
      falas: [
        ['Você fez um questionário só com perguntas de marcar. Nenhum número para tirar média.', 'You made a questionnaire with only check boxes. No number to take an average of.'],
        ['Que chá a pessoa toma, se põe açúcar, onde compra.', 'Which tea the person drinks, whether they add sugar, where they buy it.', (t) => t.revela(1)],
        ['Cruzar duas a duas daria dezenas de tabelas. Dá para ver tudo de uma vez?', 'Crossing them two by two would give dozens of tables. Can we see everything at once?', (t) => t.revela(2)],
      ] },
    { nome: ['Perto quer dizer parecido', 'Close means alike'], tela: ['cartão: respostas como pontos em um mapa.', 'card: answers as points on a map.'],
      cartao: (t) => d(t.L('Perto no mapa: costumam vir juntas', 'Close on the map: they tend to come together'), 900, 350, `<path d="M40 175H860M450 20V330" stroke="#c5ced1" stroke-width="2"/>${nome(110, 85, t.L('compra em feira', 'buys at a market'), '#e0a458')}${nome(140, 130, t.L('cozinha em casa', 'cooks at home'), '#1f5c66')}${nome(600, 250, t.L('pede por aplicativo', 'orders by app'), '#e0a458')}${nome(630, 295, t.L('janta tarde', 'has dinner late'), '#1f5c66')}<g data-p="1"><ellipse cx="225" cy="108" rx="170" ry="58" fill="none" stroke="#a33" stroke-width="4"/><ellipse cx="730" cy="272" rx="160" ry="58" fill="none" stroke="#a33" stroke-width="4"/></g><g data-p="2"><circle cx="450" cy="175" r="26" fill="none" stroke="#1c2b33" stroke-width="4"/><text x="485" y="160" font-size="23">${t.L('centro: comum a todos', 'center: common to all')}</text></g>`),
      falas: [
        ['A análise de correspondência põe cada resposta em um mapa. As que costumam vir juntas ficam perto.', 'Correspondence analysis puts each answer on a map. Those that tend to come together are close.', (t) => t.revela(1)],
        ['No centro ficam as respostas que quase todo mundo dá. Nas bordas, as que marcam um grupo.', 'In the center are the answers that almost everyone gives. At the edges, those that mark a group.', (t) => t.revela(2)],
        ['É muito usada em pesquisa qualitativa, porque mostra perfis sem precisar de nota nem de média.', 'It is widely used in qualitative research, because it shows profiles without needing scores or averages.'],
      ] },
    usar([
      ['Várias perguntas de <strong>categorias</strong>', 'Several questions with <strong>categories</strong>', 'Use com várias perguntas de categorias, como as de um questionário ou de entrevistas já codificadas.', 'Use it with several categorical questions, as in a questionnaire or in interviews already coded.'],
      ['<strong>Casos</strong> que você quer comparar, como marcas', '<strong>Cases</strong> you want to compare, such as brands', 'Serve também para pôr os casos no mapa, como cidades ou marcas, e ver quem se parece com quem.', 'It also works to put the cases on the map, such as cities or brands, and see who is like whom.'],
      ['Notas de 1 a 5: <strong>Análise fatorial</strong>', 'Scores from 1 to 5: <strong>Factor analysis</strong>', 'Se as respostas são notas de 1 a 5, prefira a análise fatorial.', 'If the answers are scores from 1 to 5, prefer factor analysis.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do chá; o que pôr no mapa e as perguntas.', 'tea example; what to put on the map and the questions.'],
      falas: [
        ['Abro o exemplo do chá. São 300 pessoas.', 'I open the tea example. There are 300 people.', (t) => t.receita('data:mapping tea')],
        ['Quero pôr no mapa as respostas de várias perguntas.', 'I want to put the answers to several questions on the map.', (t) => t.aponta(t.campo(0))],
        ['E marco sete delas, todas de categorias. Iniciar.', 'And I check seven of them, all categorical. Start.', async (t) => { await t.aponta(t.campo(1)); await t.seg(0.8); await t.inicia() }],
      ] },
    { nome: ['Ler o mapa', 'Read the map'], tela: ['o mapa das respostas.', 'the map of the answers.'], segue: true,
      falas: [
        ['Este é o mapa. Cada cor é uma pergunta, e cada ponto é uma resposta.', 'This is the map. Each color is a question, and each point is an answer.', (t) => t.aponta(t.fig(0))],
        ['Procure pontos perto uns dos outros e longe do centro. Folhas soltas e loja de chá ficam juntas.', 'Look for points close to one another and far from the center. Loose leaf and tea shop are together.', (t) => t.conselho(0)],
        ['Aí está um perfil: quem aprecia chá compra em loja própria, a granel. Você viu isso sem fazer nenhuma tabela.', 'There is a profile: those who appreciate tea buy it loose, in a special shop. You saw that without making a single table.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['Quanto o mapa mostra', 'How much the map shows'], tela: ['tabela Quanto o mapa mostra?', 'How much does the map show? table.'], segue: true,
      falas: [
        ['Um mapa plano é um resumo, e todo resumo perde algo. Este mostra 52,8% do que há para mostrar.', 'A flat map is a summary, and every summary loses something. This one shows 52.8% of what there is to show.', (t) => t.ve([0, 1, 3])],
        ['É um bom resumo, mas é metade da história.', 'It is a good summary, but it is half of the story.'],
        ['A primeira dimensão, na horizontal, sozinha mostra 35,1%. É a diferença mais forte entre as pessoas, e por isso comece por ela.', 'The first dimension, across, shows 35.1% on its own. It is the strongest difference between people, so start with it.', (t) => t.ve([0, 0, 2])],
      ] },
    { nome: ['Pontos em que não confiar', 'Points not to trust'], tela: ['coluna Mostrado no mapa.', 'Shown on the map column.'], segue: true,
      falas: [
        ['Por isso, olhe a última coluna. Loja de chá tem 62% do seu perfil no mapa. Pode interpretar.', 'So look at the last column. Tea shop has 62% of its profile on the map. You can interpret it.', (t) => t.ve([1, 14, 6])],
        ['Já o leite tem só 2%. O lugar dele no mapa não quer dizer nada.', 'But milk has only 2%. Its place on the map means nothing.', (t) => t.ve([1, 4, 6])],
        ['A ferramenta já faz essa lista para você, com os nomes dos pontos que é melhor não interpretar.', 'The tool already makes this list for you, with the names of the points it is better not to interpret.', (t) => t.conselho(2)],
      ] },
    { nome: ['Um mapa de verdade', 'A real map'], tela: ['relatório das cidades da Europa.', 'European cities report.'], segue: true,
      falas: [
        ['Segundo exemplo, para entender a ideia. Dei à ferramenta só as distâncias por estrada entre 21 cidades, sem dizer onde elas ficam.', 'Second example, to understand the idea. I gave the tool only the road distances between 21 cities, without saying where they are.', (t) => t.outra('data:mapping cities')],
        ['Ela redesenhou a Europa. Estocolmo no alto, Atenas embaixo, Lisboa e Madri de um lado.', 'It redrew Europe. Stockholm at the top, Athens at the bottom, Lisbon and Madrid on one side.', (t) => t.aponta(t.fig(0))],
        ['Com marcas ou pessoas é igual. Mas os eixos não têm nome, e o mapa pode sair girado. O que vale é a distância.', 'With brands or people it is the same. But the axes have no name, and the map may come out rotated. What counts is the distance.', (t) => t.conselho(2)],
      ] },
    relatar([
      ['As <strong>perguntas</strong> que entraram', 'The <strong>questions</strong> included', 'No artigo, diga que perguntas entraram e quantas pessoas responderam.', 'In the paper, say which questions were included and how many people answered.'],
      ['O <strong>mapa</strong> e quanto ele mostra', 'The <strong>map</strong> and how much it shows', 'Mostre o mapa, e quanto cada dimensão mostra.', 'Show the map, and how much each dimension shows.'],
      ['Só os pontos <strong>bem mostrados</strong>', 'Only the <strong>well shown</strong> points', 'E interprete só os pontos bem mostrados.', 'And interpret only the well shown points.'],
    ]),
    enganos([
      ['Ler <strong>todos</strong> os pontos', 'Reading <strong>all</strong> the points', 'O erro mais comum é interpretar todos os pontos, até os que o mapa mal mostra.', 'The most common mistake is interpreting all the points, even those the map barely shows.'],
      ['Perto <strong>não</strong> é causa', 'Close is <strong>not</strong> cause', 'Outro é achar que estar perto quer dizer que uma coisa causa a outra.', 'Another is thinking that being close means one thing causes the other.'],
    ]),
    guardar([
      ['<strong>Perto</strong>: costumam vir juntas', '<strong>Close</strong>: they tend to come together', 'Para guardar. Perto no mapa, costumam vir juntas.', 'To remember. Close on the map, they tend to come together.'],
      ['<strong>Centro</strong>: comum a todos', '<strong>Center</strong>: common to all', 'No centro, o que é comum a todos.', 'In the center, what is common to all.'],
      ['Confira se o ponto é <strong>bem mostrado</strong>', 'Check whether the point is <strong>well shown</strong>', 'E antes de interpretar, confira se o ponto é bem mostrado.', 'And before interpreting, check whether the point is well shown.'],
    ]),
  ],
  fora: {},
  artigo: ['A análise de correspondência múltipla de sete perguntas (n = 300) resumiu 52,8% da variação ajustada em duas dimensões. As respostas “folhas soltas” e “loja de chá” ficaram próximas e longe do centro, com 59% e 62% do perfil representados no mapa, o que sugere um grupo de apreciadores.', 'Multiple correspondence analysis of seven questions (n = 300) summarized 52.8% of the adjusted variation in two dimensions. The answers “loose leaf” and “tea shop” were close together and far from the center, with 59% and 62% of their profile represented on the map, which suggests a group of connoisseurs.'],
  erros: [
    ['Interpretar pontos que o mapa quase não mostra.', 'Interpreting points that the map barely shows.'],
    ['Ler proximidade como causa.', 'Reading closeness as cause.'],
    ['Dar nome aos eixos do mapa de casos, que pode ser girado.', 'Naming the axes of the map of cases, which can be rotated.'],
    ['Não dizer quanto do total o mapa mostra.', 'Not saying how much of the total the map shows.'],
  ],
  exercicio: ['No exemplo do chá, tire a idade das perguntas. As folhas soltas continuam perto da loja de chá?', 'In the tea example, remove age from the questions. Is loose leaf still close to tea shop?'],
}
