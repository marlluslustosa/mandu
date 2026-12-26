import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
export default {
  titulo: ['Formar segmentos que o modelo explica melhor', 'Form segments the model explains best'],
  arquivo: ['segmentos-pela-predicao', 'prediction-oriented-segments'],
  exemplos: ['Reputação corporativa (n = 344) e satisfação de clientes de celular (n = 250)', 'Corporate reputation (n = 344) and satisfaction of mobile phone customers (n = 250)'],
  receitas: ['model:pos corp', 'model:pos ecsi'],
  antes: ['Vídeo 40', 'Video 40'],
  objetivo: ['Usar o PLS-POS depois do FIMIX, entender por que o R² sempre sobe, julgar a estabilidade pelas partidas e procurar uma coluna que explique os segmentos.', 'Use PLS-POS after FIMIX, understand why R² always rises, judge stability by the starts and look for a column that explains the segments.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Trocar de time', 'Switching teams'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['E se cada um fosse para o time certo?', 'What if everyone went to the right team?'], ['Comece com dois times quaisquer', 'Start with any two teams'], ['Troque um jogador por vez, <strong>se o jogo melhorar</strong>', 'Switch one player at a time, <strong>if the game improves</strong>']),
      falas: [
        ['Imagine dois times montados de qualquer jeito. Você troca um jogador de lado. O jogo melhorou? Fica. Piorou? Volta.', 'Imagine two teams put together any old way. You move one player across. Did the game improve? They stay. Did it get worse? They go back.', (t) => t.revela(2)],
        ['Repita até que nenhuma troca ajude.', 'Repeat until no switch helps.'],
        ['O PLS-POS faz isso com os seus respondentes. O jogo, aqui, é quanto o modelo explica.', 'PLS-POS does this with your respondents. The game, here, is how much the model explains.'],
      ] },
    { nome: ['Dois primos', 'Two cousins'], tela: ['cartão comparando FIMIX e POS.', 'card comparing FIMIX and POS.'],
      cartao: (t) => tabela(t.L('FIMIX e POS trabalham em dupla', 'FIMIX and POS work as a pair'), t.L(['Método', 'Pergunta', 'Ponto forte'], ['Method', 'Question', 'Strength']), [['FIMIX', t.L('Quantos grupos há?', 'How many groups are there?'), t.L('diz se vale a pena dividir', 'says whether splitting is worth it')], ['PLS-POS', t.L('Quem fica em cada um?', 'Who goes in each one?'), t.L('forma grupos bem diferentes, até em formativos', 'forms clearly different groups, even for formative')]]),
      falas: [
        ['Ele é primo do FIMIX. O FIMIX é bom para dizer quantos grupos há, se é que há.', 'It is a cousin of FIMIX. FIMIX is good at saying how many groups there are, if any.', (t) => t.revela(1)],
        ['O POS é bom para montar os grupos, e deixa até a mensuração mudar entre eles.', 'POS is good at building the groups, and lets even the measurement change between them.', (t) => t.revela(2)],
        ['Por isso a ordem: primeiro o FIMIX, depois o POS.', 'Hence the order: first FIMIX, then POS.'],
      ] },
    usar([
      ['<strong>Depois</strong> do FIMIX', '<strong>After</strong> FIMIX', 'Use depois que o FIMIX mostrou que vale a pena dividir, e com o número de grupos que ele sugeriu.', 'Use it after FIMIX has shown that splitting is worth it, and with the number of groups it suggested.'],
      ['Para <strong>conhecer</strong> os segmentos', 'To <strong>get to know</strong> the segments', 'O objetivo é conhecer os segmentos, e não enfeitar o R².', 'The goal is to get to know the segments, and not to dress up R².'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; método, segmentos e partidas.', 'reputation example; method, segments and starts.'],
      falas: [
        ['Abro o exemplo da reputação. Aqui, o jeito de formar os segmentos, já no recomendado.', 'I open the reputation example. Here, the way to form the segments, already on the recommended one.', async (t) => { await t.receita('model:pos corp'); await t.aponta(t.campo(0)) }],
        ['Peço dois segmentos, como o FIMIX indicou, e 30 partidas.', 'I ask for two segments, as FIMIX indicated, and 30 starts.', (t) => t.aponta(t.campo(1), t.campo(2))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['O que muda entre eles', 'What changes between them'], tela: ['tabela O que muda entre os segmentos.', 'What changes between the segments table.'], segue: true,
      falas: [
        ['Olhe a competência levando à satisfação. Com todos juntos, 0,162, quase nada.', 'Look at competence leading to satisfaction. With everyone together, 0.162, almost nothing.', (t) => t.ve([0, 0, 1])],
        ['Agora separados: 0,776 no primeiro segmento e −0,657 no segundo.', 'Now apart: 0.776 in the first segment and −0.657 in the second.', (t) => t.ve([0, 0, 2], [0, 0, 3])],
        ['Dois efeitos fortes e contrários, que se anulavam na média. É o café morno de novo.', 'Two strong and opposite effects, which cancelled out in the average. The lukewarm coffee again.'],
      ] },
    { nome: ['O R² sempre sobe', 'R² always rises'], tela: ['abrir "Quanto o modelo passa a explicar" e Critério.', 'open "How much more the model explains" and Criterion.'], segue: true,
      falas: [
        ['O R² da satisfação dobrou: de 0,295 para 0,597. Dá vontade de comemorar.', 'The R² of satisfaction doubled: from 0.295 to 0.597. It makes you want to celebrate.', async (t) => { await t.dobra(0); await t.ve([2, 0, 1], [2, 0, 2]) }],
        ['Mas segure. O método foi feito para aumentar esse número. Ele aumenta até em dados sorteados, sem grupo nenhum.', 'But hold on. The method was built to raise that number. It raises it even in random data, with no groups at all.', (t) => t.criterio(1)],
        ['Então o R² maior não prova que os grupos existem. É por isso que o FIMIX vem antes: ele também pode responder que um grupo só basta.', 'So a larger R² does not prove that the groups exist. That is why FIMIX comes first: it can also answer that a single group is enough.'],
      ] },
    { nome: ['A divisão é estável?', 'Is the split stable?'], tela: ['primeiro item de "O que fazer".', 'first item in "What to do".'], segue: true,
      falas: [
        ['Este aviso é o mais importante. De 30 partidas, só uma chegou ao melhor resultado.', 'This warning is the most important one. Out of 30 starts, only one reached the best result.', (t) => t.conselho(0)],
        ['Quando os grupos são reais, várias partidas chegam ao mesmo lugar. Aqui, cada uma foi para um canto.', 'When the groups are real, several starts arrive at the same place. Here, each one went its own way.'],
        ['Aumente as partidas e veja se a divisão se repete. Se não se repetir, não a use.', 'Increase the starts and see whether the split repeats. If it does not, do not use it.'],
      ] },
    { nome: ['Quem são eles?', 'Who are they?'], tela: ['tabela das colunas parecidas.', 'similar columns table.'], segue: true,
      falas: [
        ['E quem são? A coluna mais parecida, csor_4, tem ligação de 0,24. Fraca.', 'And who are they? The most similar column, csor_4, has a link of 0.24. Weak.', (t) => t.ve([1, 0, 1], [1, 0, 2])],
        ['Nenhuma coluna diz quem são essas pessoas. Juntando com a instabilidade, a conclusão é: exploratório, e com muita cautela.', 'No column says who these people are. Together with the instability, the conclusion is: exploratory, and with great caution.', (t) => t.conselho(1)],
      ] },
    { nome: ['Outro exemplo, o mesmo cuidado', 'Another example, the same care'], tela: ['relatório da satisfação de clientes.', 'customer satisfaction report.'], segue: true,
      falas: [
        ['Segundo exemplo: clientes de celular. Das reclamações para a lealdade, −0,230 em um grupo e 0,556 no outro.', 'Second example: mobile phone customers. From complaints to loyalty, −0.230 in one group and 0.556 in the other.', async (t) => { await t.outra('model:pos ecsi'); await t.ve([0, 11, 2], [0, 11, 3]) }],
        ['Tentador: para uns, reclamar afasta. Para outros, quem teve a queixa resolvida fica.', 'Tempting: for some, complaining drives them away. For others, those whose complaint was solved stay.'],
        ['É uma ótima hipótese para a próxima pesquisa. Mas os avisos são os mesmos, e ainda não é um achado.', 'It is a great hypothesis for the next study. But the warnings are the same, and it is not yet a finding.', (t) => t.conselho(0)],
      ] },
    { nome: ['Guardar e investigar', 'Save and investigate'], tela: ['botão Guardar como coluna dos dados.', 'Save as a data column button.'], segue: true,
      falas: [
        ['Se a divisão for estável, guarde o segmento de cada pessoa como coluna.', 'If the split is stable, save each person’s segment as a column.', (t) => t.aponta(t.p.getByRole('button', { name: t.L('Guardar como coluna dos dados', 'Save as a data column') }))],
        ['Depois use Descrever e Tabela cruzada para conhecer cada grupo: idade, tempo de cliente, plano.', 'Then use Describe and Cross table to get to know each group: age, time as a customer, plan.'],
      ] },
    relatar([
      ['Que o FIMIX veio <strong>antes</strong>', 'That FIMIX came <strong>first</strong>', 'No artigo, mostre que o FIMIX veio antes.', 'In the paper, show that FIMIX came first.'],
      ['Quantas partidas <strong>chegaram ao melhor</strong>', 'How many starts <strong>reached the best</strong>', 'Diga quantas partidas fez e quantas chegaram ao melhor resultado.', 'Say how many starts you made and how many reached the best result.'],
      ['Caminhos e <strong>tamanho</strong> de cada segmento', 'Paths and <strong>size</strong> of each segment', 'Dê os caminhos e o tamanho de cada segmento.', 'Give the paths and the size of each segment.'],
    ]),
    enganos([
      ['Mostrar o R² maior como <strong>prova</strong>', 'Showing the larger R² as <strong>proof</strong>', 'Erro comum: mostrar o R² maior como prova dos grupos.', 'A common mistake: showing the larger R² as proof of the groups.'],
      ['Usar <strong>poucas partidas</strong>', 'Using <strong>few starts</strong>', 'Outro: usar poucas partidas e aceitar a primeira divisão.', 'Another: using few starts and accepting the first split.'],
    ]),
    guardar([
      ['FIMIX <strong>primeiro</strong>, POS depois', 'FIMIX <strong>first</strong>, then POS', 'Para guardar. FIMIX primeiro, POS depois.', 'To remember. FIMIX first, then POS.'],
      ['O R² <strong>sempre</strong> sobe', 'R² <strong>always</strong> rises', 'O R² sempre sobe, mesmo sem grupos.', 'R² always rises, even with no groups.'],
      ['Só confie se <strong>várias partidas</strong> concordam', 'Only trust it if <strong>several starts</strong> agree', 'E só confie quando várias partidas chegam à mesma divisão.', 'And only trust it when several starts arrive at the same split.'],
    ]),
  ],
  fora: { 200: 'sugestão do exercício' },
  artigo: ['O PLS-POS foi usado para explorar os dois segmentos indicados pelo FIMIX (30 partidas; n = 344). O R² médio da satisfação passou de 0,30 para 0,60, ganho esperado pelo próprio critério do método. Como somente uma partida alcançou a melhor solução e nenhuma coluna explicou os segmentos (V de Cramér de até 0,24), a divisão é relatada como exploratória.', 'PLS-POS was used to explore the two segments indicated by FIMIX (30 starts; n = 344). The average R² of satisfaction went from 0.30 to 0.60, a gain expected from the criterion of the method itself. As only one start reached the best solution and no column explained the segments (Cramér’s V up to 0.24), the split is reported as exploratory.'],
  erros: [
    ['Usar o ganho de R² como prova de que os grupos existem.', 'Using the gain in R² as proof that the groups exist.'],
    ['Pular o FIMIX.', 'Skipping FIMIX.'],
    ['Usar poucas partidas.', 'Using few starts.'],
    ['Batizar segmentos que nenhuma coluna explica.', 'Naming segments that no column explains.'],
  ],
  exercicio: ['Rode o primeiro exemplo de novo com 200 partidas. Quantas chegam ao mesmo resultado agora?', 'Run the first example again with 200 starts. How many reach the same result now?'],
}
