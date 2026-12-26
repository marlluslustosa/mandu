import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const gente = (x, y, c) => `<circle cx="${x}" cy="${y - 20}" r="13" fill="${c}"/><path d="M${x - 20} ${y + 24}c0-26 8-34 20-34s20 8 20 34z" fill="${c}"/>`
const V = '#1f5c66', A = '#e08a1e', R = '#8c6bb1', Z = '#9fb3b7'
const ordem = [0, 1, 2, 0, 0, 1, 0, 2, 1, 0, 2, 0]
export default {
  titulo: ['Descobrir tipos de pessoas', 'Find types of people'],
  arquivo: ['tipos-de-pessoas', 'types-of-people'],
  exemplos: ['Agressão verbal em seis situações (n = 316) e medidas de pinguins (n = 342)', 'Verbal aggression in six situations (n = 316) and penguin measurements (n = 342)'],
  receitas: ['data:types verbal', 'data:types penguins'],
  antes: ['Vídeo 14', 'Video 14'],
  objetivo: ['Encontrar grupos que ninguém marcou no questionário, escolher quantos tipos ficam pelo BIC e pelo sentido, dar nome a eles e saber quando os tipos não existem de verdade.', 'Find groups nobody marked in the questionnaire, choose how many types to keep by BIC and by sense, name them and know when the types do not really exist.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Quem são essas pessoas?', 'Who are these people?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O ônibus foi embora na sua cara', 'The bus left right in front of you'], ['Você xinga? Repreende? Grita?', 'Do you curse? Scold? Shout?'], ['A média diz quantos gritam. Não diz que há <strong>tipos</strong> de pessoa.', 'The average says how many shout. It does not say there are <strong>types</strong> of people.']),
      falas: [
        ['O ônibus foi embora na sua cara. Você xinga, repreende o motorista ou grita?', 'The bus left right in front of you. Do you curse, scold the driver or shout?', (t) => t.revela(1)],
        ['A média conta quantas pessoas gritam. Mas talvez a turma seja feita de tipos: quem explode, quem resmunga e quem nem se abala.', 'The average counts how many people shout. But maybe the crowd is made of types: those who explode, those who grumble and those who do not mind.', (t) => t.revela(2)],
        ['Ninguém marcou no questionário de que tipo é. Esta análise procura os tipos pelas respostas.', 'Nobody ticked their type in the questionnaire. This analysis looks for the types from the answers.'],
      ] },
    { nome: ['Separar pelo jeito de responder', 'Split by the way of answering'], tela: ['cartão: pessoas misturadas; depois, reunidas em três cores.', 'card: people mixed up; then gathered in three colors.'],
      cartao: (t) => `<h1>${t.L('Pessoas que respondem parecido', 'People who answer alike')}</h1><div class="v-duas"><div class="v-caixa"><h2>${t.L('Antes', 'Before')}</h2>${d.svg(480, 230, ordem.map((_, i) => gente(60 + (i % 6) * 72, 70 + Math.floor(i / 6) * 95, Z)).join(''))}</div><div class="v-caixa" data-p="1"><h2>${t.L('Depois', 'After')}</h2>${d.svg(480, 230, ordem.map((k, i) => gente(60 + (i % 6) * 72, 70 + Math.floor(i / 6) * 95, [V, A, R][k])).join(''))}</div></div>`,
      falas: [
        ['O cálculo procura pessoas que respondem de um jeito parecido entre si e diferente das outras.', 'The calculation looks for people who answer in a way similar to each other and different from the others.', (t) => t.revela(1)],
        ['E ele não dá só uma etiqueta. Para cada pessoa, calcula a chance de ela ser de cada tipo.', 'And it does not just give a label. For each person, it works out the chance of being of each type.'],
        ['Com respostas em palavras, ou sim e não, o nome é classes latentes. Com números, perfis latentes. A ferramenta escolhe sozinha.', 'With answers in words, or yes and no, the name is latent classes. With numbers, latent profiles. The tool chooses on its own.'],
      ] },
    usar([
      ['Os grupos são <strong>desconhecidos</strong>', 'The groups are <strong>unknown</strong>', 'Use quando você desconfia que há tipos diferentes de pessoas, mas ninguém sabe quem é de qual.', 'Use it when you suspect there are different types of people, but nobody knows who belongs to which.'],
      ['Com <strong>algumas centenas</strong> de pessoas', 'With <strong>a few hundred</strong> people', 'Tenha algumas centenas de pessoas. Com poucas, um tipo pequeno pode ser só acaso.', 'Have a few hundred people. With few, a small type may be mere chance.'],
      ['Grupos já conhecidos: <strong>Análise discriminante</strong>', 'Groups already known: <strong>Discriminant analysis</strong>', 'Se os grupos já são conhecidos, o caminho é a análise discriminante.', 'If the groups are already known, the way is discriminant analysis.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da agressão verbal; perguntas e Quantos tipos.', 'verbal aggression example; questions and How many types.'],
      falas: [
        ['O exemplo tem 316 pessoas e duas situações: o ônibus que não para e o trem perdido.', 'The example has 316 people and two situations: the bus that does not stop and the missed train.', (t) => t.receita('data:types verbal')],
        ['São seis perguntas de sim ou não: xingaria, repreenderia ou gritaria, em cada uma.', 'There are six yes or no questions: would you curse, scold or shout, in each one.', (t) => t.aponta(t.campo(0))],
        ['Em Mais opções, quantos tipos. Deixo os dados dizerem.', 'Under More options, how many types. I let the data say.', async (t) => { await t.mais(); await t.aponta(t.campo(1)) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quantos tipos existem?', 'How many types are there?'], tela: ['abrir "Quantos tipos existem?".', 'open "How many types are there?".'], segue: true,
      falas: [
        ['Vamos primeiro ver como o número foi escolhido. A ferramenta testou de 1 a 6 tipos.', 'Let us first see how the number was chosen. The tool tried 1 to 6 types.', async (t) => { await t.dobra(0); await t.aponta(t.tab(2).locator('thead')) }],
        ['O BIC premia o modelo que se ajusta bem e cobra por cada tipo a mais. Menor é melhor.', 'BIC rewards the model that fits well and charges for each extra type. Smaller is better.'],
        ['Com 1 tipo, 2450,0. Com 3, 2155,8, o menor de todos. Com 4 já volta a subir.', 'With 1 type, 2450.0. With 3, 2155.8, the smallest of all. With 4 it goes up again.', (t) => t.ve([2, 0, 1], [2, 2, 1])],
        ['A entropia, 0,77, diz se os tipos ficam bem separados. Perto de 1 é melhor.', 'Entropy, 0.77, says whether the types are well separated. Near 1 is better.', (t) => t.ve([2, 2, 4])],
      ] },
    { nome: ['Conhecer cada tipo', 'Meet each type'], tela: ['tabela Como cada tipo responde.', 'How each type answers table.'], segue: true,
      falas: [
        ['Agora, quem são eles. Leia uma coluna de cada vez. No tipo B, 80% gritariam no trem e 98% repreenderiam o motorista do ônibus. É quem explode.', 'Now, who they are. Read one column at a time. In type B, 80% would shout at the train and 98% would scold the bus driver. These are the ones who explode.', (t) => t.ve([1, 5, 2], [1, 1, 2])],
        ['No tipo C, só 6% xingariam no trem. É quem nem se abala.', 'In type C, only 6% would curse at the train. These are the ones who do not mind.', (t) => t.ve([1, 3, 3])],
        ['E no tipo A, 83% xingariam no ônibus, mas só 22% gritariam. Resmunga baixinho.', 'And in type A, 83% would curse at the bus, but only 22% would shout. They grumble quietly.', (t) => t.ve([1, 0, 1], [1, 2, 1])],
      ] },
    { nome: ['Tamanho e certeza', 'Size and certainty'], tela: ['tabela Quem são os tipos.', 'Who are the types table.'], segue: true,
      falas: [
        ['O tipo A é a maioria: 55% das pessoas.', 'Type A is the majority: 55% of people.', (t) => t.ve([0, 0, 1])],
        ['E a certeza média é de 93%. Quer dizer que, em geral, o cálculo tem pouca dúvida sobre quem é do tipo A.', 'And the average certainty is 93%. That means the calculation usually has little doubt about who is type A.', (t) => t.ve([0, 0, 3])],
        ['No tipo B ela é de 85%. Ainda é boa, mas algumas pessoas ficam em cima do muro.', 'In type B it is 85%. Still good, but some people sit on the fence.', (t) => t.ve([0, 1, 3])],
      ] },
    { nome: ['O nome é seu', 'The name is yours'], tela: ['primeiro item de "O que fazer"; depois, Guardar como coluna.', 'first item in "What to do"; then Save as a column.'], segue: true,
      falas: [
        ['Explosivo, resmungão, tranquilo: esses nomes são meus, e não do cálculo. Escolha palavras justas e mostre a tabela junto.', 'Explosive, grumbler, calm: those names are mine, not the calculation’s. Choose fair words and show the table with them.', (t) => t.conselho(0)],
        ['Para usar os tipos em outra análise, guarde o tipo de cada pessoa como uma coluna dos dados.', 'To use the types in another analysis, save each person’s type as a column of the data.', (t) => t.aponta(t.p.getByRole('button', { name: t.L('Guardar como coluna dos dados', 'Save as a data column') }))],
        ['Só não compare os tipos nas mesmas perguntas que os formaram. É claro que vai dar diferença.', 'Just do not compare the types on the same questions that formed them. Of course there will be a difference.', (t) => t.conselho(1)],
      ] },
    { nome: ['Quando os tipos não param de surgir', 'When types keep showing up'], tela: ['relatório dos pinguins, aviso e tabela de BIC.', 'penguins report, warning and BIC table.'], segue: true,
      falas: [
        ['Segundo exemplo, com números: três medidas de pinguins. Nós sabemos que são três espécies.', 'Second example, with numbers: three penguin measurements. We know there are three species.', (t) => t.outra('data:types penguins')],
        ['Mas a análise achou 6 tipos, e avisou: o BIC ainda caía no máximo testado.', 'But the analysis found 6 types, and warned: BIC was still falling at the maximum tried.', (t) => t.conselho(1)],
        ['Olhe a queda. De 1 para 2 tipos, enorme. De 5 para 6, de 5647,8 para 5613,5, já é pequena.', 'Look at the drop. From 1 to 2 types, huge. From 5 to 6, from 5647.8 to 5613.5, it is already small.', async (t) => { await t.dobra(0); await t.ve([2, 4, 1], [2, 5, 1]) }],
        ['Machos e fêmeas têm tamanhos diferentes, e o cálculo foi repartindo. Nesse caso, escolha poucos tipos que façam sentido.', 'Males and females have different sizes, and the calculation kept splitting. In that case, choose a few types that make sense.'],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['seção Critério.', 'Criterion section.'], segue: true,
      falas: [
        ['O cálculo sempre pode dividir. Achar três tipos não prova que existam três tipos de gente no mundo.', 'The calculation can always split. Finding three types does not prove that three kinds of people exist in the world.', (t) => t.criterio(0)],
        ['Pode ser uma escada contínua, do calmo ao bravo, cortada em três degraus. Repita em outra amostra antes de acreditar.', 'It may be a continuous staircase, from calm to angry, cut into three steps. Repeat it in another sample before you believe it.'],
      ] },
    relatar([
      ['O <strong>BIC</strong> de cada número de tipos', 'The <strong>BIC</strong> for each number of types', 'No artigo, mostre a tabela com o BIC de cada número de tipos, e não só o escolhido.', 'In the paper, show the table with the BIC for each number of types, and not just the chosen one.'],
      ['A <strong>entropia</strong> e o menor tipo', 'The <strong>entropy</strong> and the smallest type', 'Dê a entropia e o tamanho do menor tipo.', 'Give the entropy and the size of the smallest type.'],
      ['O perfil de cada tipo e <strong>por que o nome</strong>', 'The profile of each type and <strong>why the name</strong>', 'E mostre o perfil de cada um, com o motivo do nome.', 'And show the profile of each one, with the reason for its name.'],
    ]),
    enganos([
      ['Aceitar um tipo <strong>minúsculo</strong>', 'Accepting a <strong>tiny</strong> type', 'Erro comum: aceitar um tipo com menos de 5% das pessoas sem desconfiar.', 'A common mistake: accepting a type with less than 5% of the people without suspicion.'],
      ['Tratar o tipo como <strong>certeza</strong>', 'Treating the type as <strong>certain</strong>', 'Outro: tratar a etiqueta como certeza. Ela é uma chance.', 'Another: treating the label as certain. It is a chance.'],
    ]),
    guardar([
      ['Tipos que <strong>ninguém marcou</strong>', 'Types that <strong>nobody ticked</strong>', 'Para guardar. A análise procura tipos que ninguém marcou.', 'To remember. The analysis looks for types that nobody ticked.'],
      ['Menor <strong>BIC</strong>, com <strong>sentido</strong>', 'Lowest <strong>BIC</strong>, with <strong>sense</strong>', 'Escolha o menor BIC, desde que os tipos façam sentido.', 'Choose the lowest BIC, as long as the types make sense.'],
      ['O nome é uma <strong>interpretação</strong>', 'The name is an <strong>interpretation</strong>', 'E o nome de cada tipo é uma interpretação sua.', 'And the name of each type is your interpretation.'],
    ]),
  ],
  fora: {},
  artigo: ['A análise de classes latentes de seis respostas de sim ou não (n = 316) indicou três tipos pelo menor BIC (2.155,8, ante 2.181,3 com dois e 2.159,3 com quatro; entropia = 0,77; menor tipo com 22%). O maior tipo (55%) xinga, mas raramente grita; o segundo (23%) reage de todas as formas; o terceiro (22%) quase não reage.', 'Latent class analysis of six yes or no answers (n = 316) indicated three types by the lowest BIC (2,155.8, against 2,181.3 with two and 2,159.3 with four; entropy = 0.77; smallest type with 22%). The largest type (55%) curses but rarely shouts; the second (23%) reacts in every way; the third (22%) hardly reacts.'],
  erros: [
    ['Relatar só o número de tipos escolhido.', 'Reporting only the chosen number of types.'],
    ['Comparar os tipos nas perguntas que os formaram.', 'Comparing the types on the questions that formed them.'],
    ['Aceitar tipos muito pequenos sem repetir em outra amostra.', 'Accepting very small types without repeating in another sample.'],
    ['Tratar o nome do tipo como resultado do cálculo.', 'Treating the name of the type as a result of the calculation.'],
  ],
  exercicio: ['Rode o exemplo da agressão com dois tipos. Qual dos três perfis desaparece?', 'Run the aggression example with two types. Which of the three profiles disappears?'],
}
