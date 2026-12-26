import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
export default {
  titulo: ['Descobrir que característica muda o modelo', 'Find which trait changes the model'],
  arquivo: ['arvore-de-grupos', 'group-tree'],
  exemplos: ['Reputação corporativa (n = 344) e influenciadores (n = 222)', 'Corporate reputation (n = 344) and influencers (n = 222)'],
  receitas: ['model:tree corp', 'model:tree influencer'],
  antes: ['Vídeo 31', 'Video 31'],
  objetivo: ['Deixar a ferramenta testar todas as colunas e apontar a que mais muda os caminhos, entender a correção por muitas tentativas e confirmar com Comparar grupos.', 'Let the tool test every column and point to the one that most changes the paths, understand the correction for many attempts and confirm with Compare groups.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Qual pergunta separa melhor?', 'Which question splits best?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Cara a cara', 'Guess who'], ['“Usa óculos?” separa <strong>muita gente</strong>', '“Do they wear glasses?” splits off <strong>many people</strong>'], ['“O nome começa com X?” <strong>quase ninguém</strong>', '“Does the name start with X?” <strong>hardly anyone</strong>']),
      falas: [
        ['Lembra do jogo de adivinhar a pessoa? A boa pergunta é a que separa melhor o grupo.', 'Remember the game of guessing who the person is? A good question is the one that splits the group best.'],
        ['Usa óculos? Separa muita gente. O nome começa com X? Quase não ajuda.', 'Do they wear glasses? It splits off many people. Does the name start with X? It hardly helps.', (t) => t.revela(2)],
        ['A árvore de grupos joga esse jogo com o seu modelo: que característica das pessoas mais muda os caminhos?', 'The group tree plays this game with your model: which trait of the people changes the paths the most?'],
      ] },
    { nome: ['Como ela decide', 'How it decides'], tela: ['cartão: um grupo que se divide em dois.', 'card: one group splitting in two.'],
      cartao: (t) => d(t.L('Todas as colunas são testadas', 'Every column is tested'), 900, 330, `<g fill="#e3efef" stroke="#1f5c66" stroke-width="3"><rect x="330" y="15" width="240" height="70" rx="12"/></g><text x="450" y="60" text-anchor="middle" font-size="27" fill="#0f2f36">${t.L('todos', 'everyone')}</text><g data-p="1"><path d="M450 85V130M450 130H210V180M450 130H690V180" fill="none" stroke="#0f2f36" stroke-width="4"/><text x="450" y="165" text-anchor="middle" font-size="25" font-weight="600" fill="#b45f00">${t.L('operadora?', 'provider?')}</text></g><g data-p="2"><rect x="80" y="182" width="260" height="80" rx="12" fill="#f9ead2" stroke="#b45f00" stroke-width="3"/><text x="210" y="231" text-anchor="middle" font-size="25" fill="#0f2f36">${t.L('um modelo', 'one model')}</text><rect x="560" y="182" width="260" height="80" rx="12" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="690" y="231" text-anchor="middle" font-size="25" fill="#0f2f36">${t.L('outro modelo', 'another model')}</text></g>`),
      falas: [
        ['Ela pega cada coluna que descreve as pessoas e tenta todas as divisões em dois lados.', 'It takes each column that describes the people and tries every split into two sides.'],
        ['Fica com a divisão em que os caminhos mais diferem.', 'It keeps the split where the paths differ the most.', (t) => t.revela(1)],
        ['Depois repete dentro de cada lado, até que nada mais separe. Daí o nome, árvore.', 'Then it repeats inside each side, until nothing else splits. Hence the name, tree.', (t) => t.revela(2)],
      ] },
    usar([
      ['Muitas características e <strong>nenhuma suspeita</strong>', 'Many traits and <strong>no suspicion</strong>', 'Use quando você tem várias características e não sabe qual delas importa.', 'Use it when you have several traits and do not know which one matters.'],
      ['Já tem hipótese: <strong>Comparar grupos</strong>', 'Already have a hypothesis: <strong>Compare groups</strong>', 'Se a hipótese já é, por exemplo, a operadora, vá direto a Comparar grupos.', 'If your hypothesis is already, say, the provider, go straight to Compare groups.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; dois campos.', 'reputation example; two fields.'],
      falas: [
        ['Abro o exemplo da reputação. Deixo até 2 níveis de divisão. Árvore funda demais ninguém entende.', 'I open the reputation example. I leave up to 2 levels of splitting. Nobody understands a tree that is too deep.', async (t) => { await t.receita('model:tree corp'); await t.aponta(t.campo(0)) }],
        ['E o menor grupo aceito é de 50 pessoas, para não calcular um modelo com meia dúzia de gente.', 'And the smallest group accepted is 50 people, so as not to calculate a model with half a dozen people.', (t) => t.aponta(t.campo(1))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['A divisão encontrada', 'The split found'], tela: ['tabela As divisões.', 'Splits table.'], segue: true,
      falas: [
        ['A coluna que mais muda o modelo é serviceprovider, a operadora do cliente.', 'The column that changes the model the most is serviceprovider, the customer’s provider.', (t) => t.ve([0, 0, 1])],
        ['De um lado, a operadora 1, com 130 clientes. Do outro, as demais, com 214.', 'On one side, provider 1, with 130 customers. On the other, the rest, with 214.', (t) => t.ve([0, 0, 2], [0, 0, 3])],
        ['E o valor-p corrigido é 0,001. A diferença não parece sorte.', 'And the corrected p-value is 0.001. The difference does not look like luck.', (t) => t.ve([0, 0, 5])],
      ] },
    { nome: ['Por que corrigido?', 'Why corrected?'], tela: ['seção Critério, correção.', 'Criterion section, correction.'], segue: true,
      falas: [
        ['Corrigido por quê? Porque a ferramenta tentou muitas divisões. Quem joga a moeda cem vezes acaba vendo uma sequência estranha.', 'Why corrected? Because the tool tried many splits. Whoever tosses a coin a hundred times ends up seeing a strange streak.', (t) => t.criterio(1)],
        ['A correção cobra essa conta, e deixa a exigência mais alta.', 'The correction charges for that, and raises the bar.'],
      ] },
    { nome: ['O que muda entre os lados', 'What changes between the sides'], tela: ['tabela Os caminhos em cada grupo.', 'The paths in each group table.'], segue: true,
      falas: [
        ['A seta que mais muda vai da simpatia para a satisfação: 0,576 na operadora 1 e 0,312 nas outras.', 'The arrow that changes the most goes from liking to satisfaction: 0.576 for provider 1 and 0.312 for the others.', (t) => t.ve([1, 1, 2], [1, 1, 3])],
        ['Na operadora 1, gostar da empresa pesa quase o dobro. E o modelo explica 0,503 da satisfação, contra 0,214.', 'For provider 1, liking the company weighs almost twice as much. And the model explains 0.503 of satisfaction, against 0.214.', (t) => t.ve([1, 5, 2], [1, 5, 3])],
      ] },
    { nome: ['As outras candidatas', 'The other candidates'], tela: ['abrir "Todas as colunas".', 'open "All the columns".'], segue: true,
      falas: [
        ['Aqui estão todas as colunas testadas. A segunda, qual_3, também separa, com valor-p de 0,021.', 'Here are all the columns tested. The second, qual_3, also splits, with a p-value of 0.021.', async (t) => { await t.dobra(0); await t.ve([2, 1, 0], [2, 1, 4]) }],
        ['Da terceira em diante, nada passa. Isso também é resultado: essas características não mudam o modelo.', 'From the third on, nothing passes. That is a result too: these traits do not change the model.', (t) => t.ve([2, 2, 4], [2, 3, 4])],
      ] },
    { nome: ['Uma divisão muito nítida', 'A very clear split'], tela: ['relatório dos influenciadores.', 'influencers report.'], segue: true,
      falas: [
        ['Segundo exemplo: seguidores de influenciadores. O F é 14,62, bem maior. O grupo do influenciador muda muito o modelo.', 'Second example: followers of influencers. F is 14.62, much larger. The influencer group changes the model a lot.', async (t) => { await t.outra('model:tree influencer'); await t.ve([0, 0, 4]) }],
        ['Da intenção de compra para o preço que aceitam pagar, 0,338 em um grupo e 0,541 no outro.', 'From purchase intention to the price they accept to pay, 0.338 in one group and 0.541 in the other.', (t) => t.ve([1, 6, 2], [1, 6, 3])],
      ] },
    { nome: ['Pista, não prova', 'A clue, not proof'], tela: ['quadro "O que fazer" e botão Comparar grupos.', '"What to do" box and Compare groups button.'], segue: true,
      falas: [
        ['A árvore escolheu a divisão olhando os dados. Então ela é uma pista.', 'The tree chose the split by looking at the data. So it is a clue.', (t) => t.conselho(0)],
        ['O passo seguinte é este botão, Comparar grupos. Lá você testa a invariância e a diferença de cada caminho.', 'The next step is this button, Compare groups. There you test invariance and the difference in each path.', (t) => t.aponta(t.p.getByRole('button', { name: t.L('Comparar grupos', 'Compare groups'), exact: true }).last())],
      ] },
    { nome: ['Qual das três ferramentas?', 'Which of the three tools?'], tela: ['cartão comparando as ferramentas de grupos.', 'card comparing the group tools.'],
      cartao: (t) => tabela(t.L('Três jeitos de procurar grupos', 'Three ways to look for groups'), t.L(['Você sabe', 'Ferramenta'], ['You know', 'Tool']), [[t.L('qual coluna testar', 'which column to test'), t.L('Comparar grupos', 'Compare groups')], [t.L('as colunas, mas não qual importa', 'the columns, but not which one matters'), t.L('<strong class="lar">Árvore de grupos</strong>', '<strong class="lar">Group tree</strong>')], [t.L('nada: pode ser algo que não mediu', 'nothing: it may be something unmeasured'), t.L('Grupos escondidos', 'Hidden groups')]]),
      falas: [
        ['Para não se perder: se já sabe a coluna, Comparar grupos.', 'So as not to get lost: if you already know the column, Compare groups.', (t) => t.revela(1)],
        ['Se tem as colunas e não sabe qual importa, a árvore.', 'If you have the columns and do not know which one matters, the tree.', (t) => t.revela(2)],
        ['E, se a causa pode ser algo que você nem mediu, Grupos escondidos.', 'And, if the cause may be something you did not even measure, Hidden groups.', (t) => t.revela(3)],
      ] },
    relatar([
      ['Todas as colunas <strong>testadas</strong>', 'Every column <strong>tested</strong>', 'No artigo, liste todas as colunas testadas, e não só a que deu certo.', 'In the paper, list every column tested, and not just the one that worked.'],
      ['O <strong>F</strong> e o valor-p corrigido', 'The <strong>F</strong> and the corrected p-value', 'Dê o F e o valor-p corrigido da divisão.', 'Give the F and the corrected p-value of the split.'],
      ['A <strong>confirmação</strong> em Comparar grupos', 'The <strong>confirmation</strong> in Compare groups', 'E a confirmação em Comparar grupos.', 'And the confirmation in Compare groups.'],
    ]),
    enganos([
      ['Escrever a hipótese <strong>depois</strong> da árvore', 'Writing the hypothesis <strong>after</strong> the tree', 'Erro comum: ver a árvore e escrever a hipótese como se fosse de antes.', 'A common mistake: seeing the tree and writing the hypothesis as if it came before.'],
      ['Dividir até <strong>sobrar pouca gente</strong>', 'Splitting until <strong>few people are left</strong>', 'Outro: dividir tanto que cada ponta fica com pouca gente.', 'Another: splitting so much that each end has few people.'],
    ]),
    guardar([
      ['Ela testa <strong>todas as colunas</strong> por você', 'It tests <strong>every column</strong> for you', 'Para guardar. A árvore testa todas as colunas por você.', 'To remember. The tree tests every column for you.'],
      ['O valor-p já vem <strong>corrigido</strong>', 'The p-value is already <strong>corrected</strong>', 'O valor-p já vem corrigido.', 'The p-value is already corrected.'],
      ['Achou? <strong>Confirme</strong>', 'Found one? <strong>Confirm it</strong>', 'E, se achou algo, confirme em Comparar grupos.', 'And, if you found something, confirm it in Compare groups.'],
    ]),
  ],
  fora: {},
  artigo: ['A heterogeneidade observada foi explorada com o PATHMOX (até 2 níveis; mínimo de 50 casos por grupo; correção de Bonferroni; n = 344). A operadora foi a coluna que mais diferenciou os caminhos (F = 5,07; p corrigido = 0,001), sobretudo o da simpatia para a satisfação (0,58 na operadora 1; 0,31 nas demais). A divisão foi depois testada por análise multigrupo.', 'Observed heterogeneity was explored with PATHMOX (up to 2 levels; minimum of 50 cases per group; Bonferroni correction; n = 344). The provider was the column that most differentiated the paths (F = 5.07; corrected p = 0.001), mainly the path from liking to satisfaction (0.58 for provider 1; 0.31 for the others). The split was then tested with multigroup analysis.'],
  erros: [
    ['Apresentar a divisão encontrada como hipótese prévia.', 'Presenting the split found as a prior hypothesis.'],
    ['Parar na árvore, sem testar invariância e diferença.', 'Stopping at the tree, without testing invariance and difference.'],
    ['Aceitar grupos pequenos demais.', 'Accepting groups that are too small.'],
    ['Usar perguntas do próprio modelo como característica das pessoas.', 'Using questions from the model itself as traits of the people.'],
  ],
  exercicio: ['No primeiro exemplo, peça 1 nível em vez de 2. A primeira divisão continua a mesma?', 'In the first example, ask for 1 level instead of 2. Does the first split stay the same?'],
}
