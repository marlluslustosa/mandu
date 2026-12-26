import { abre, desenho as d, enganos, guardar, relatar } from '../cartoes.mjs'
const bola = (x, y, s) => `<g><circle cx="${x}" cy="${y}" r="38" fill="#e4eff0" stroke="#1f5c66" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="21" font-weight="700">${s}</text></g>`
const fio = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#1f5c66" stroke-width="${w}"/>`
const rede = (a, b, c) => d.svg(420, 260, fio(70, 60, 350, 60, a) + fio(70, 60, 210, 205, b) + fio(350, 60, 210, 205, c) + bola(70, 60, 'A') + bola(350, 60, 'B') + bola(210, 205, 'C'))
export default {
  titulo: ['Comparar a rede de dois grupos', 'Compare the network of two groups'],
  arquivo: ['comparar-redes', 'compare-networks'],
  exemplos: ['Habilidades mentais em duas escolas (n = 301) e 25 perguntas de personalidade', 'Mental abilities in two schools (n = 301) and 25 personality questions'],
  receitas: ['data:networks abilities', 'data:networks bfi'],
  antes: ['Vídeo 10', 'Video 10'],
  objetivo: ['Testar se duas redes são mesmo diferentes, sem confiar no olho, e saber a ordem certa de leitura: a rede inteira primeiro, as ligações depois.', 'Test whether two networks really differ, without trusting the eye, and learn the right reading order: the whole network first, the links later.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Dois desenhos nunca saem iguais', 'Two drawings never come out the same'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Estas duas redes são diferentes?', 'Are these two networks different?'], ['Homens e mulheres. Duas escolas. Antes e depois.', 'Men and women. Two schools. Before and after.'], ['Dois desenhos <strong>nunca</strong> saem iguais.', 'Two drawings <strong>never</strong> come out the same.'], ['A diferença é maior que a do acaso?', 'Is the difference larger than chance?']),
      falas: [
        ['Você montou a rede de um grupo e a rede de outro.', 'You built the network of one group and the network of another.'],
        ['Homens e mulheres, duas escolas, dois países.', 'Men and women, two schools, two countries.', (t) => t.revela(1)],
        ['Olha os dois desenhos e pensa: são diferentes. Claro que são. Dois desenhos nunca saem iguais.', 'You look at the two drawings and think: they are different. Of course they are. Two drawings never come out the same.', (t) => t.revela(2)],
        ['A pergunta certa é outra: a diferença é maior do que a que o acaso faria?', 'The right question is another one: is the difference larger than what chance would make?', (t) => t.revela(3)],
      ] },
    { nome: ['O acaso também muda o desenho', 'Chance changes the drawing too'], tela: ['cartão com duas redes de três círculos, com linhas de espessura um pouco diferente.', 'card with two networks of three circles, with lines of slightly different thickness.'],
      cartao: (t) => `<h1>${t.L('Mesma população, duas amostras', 'Same population, two samples')}</h1><div class="v-duas"><div class="v-caixa"><h2>${t.L('Metade 1', 'Half 1')}</h2>${rede(12, 5, 8)}</div><div class="v-caixa"><h2>${t.L('Metade 2', 'Half 2')}</h2>${rede(8, 9, 6)}</div></div><p data-p="1">${t.L('As linhas mudam mesmo quando <strong>nada</strong> mudou', 'The lines change even when <strong>nothing</strong> changed')}</p>`,
      falas: [
        ['Imagine uma turma só, dividida em duas metades por sorteio.', 'Imagine a single class, split into two halves at random.'],
        ['Faço uma rede para cada metade. As linhas saem com espessuras diferentes, e não há diferença nenhuma entre as metades.', 'I build one network for each half. The lines come out with different thickness, and there is no difference at all between the halves.', (t) => t.revela(1)],
        ['Isso é o acaso trabalhando. Por isso, o olho não serve como teste.', 'That is chance at work. This is why the eye is not a test.'],
      ] },
    { nome: ['Como o teste funciona', 'How the test works'], tela: ['cartão com os três passos do teste de permutação.', 'card with the three steps of the permutation test.'],
      cartao: (t) => `<h1>${t.L('Embaralhar os grupos', 'Shuffle the groups')}</h1><ul class="v-lista">${[['Mede a diferença entre as duas redes de verdade', 'Measures the difference between the two real networks'], ['Mistura as pessoas, sorteia dois grupos novos e mede de novo. <strong>Mil vezes</strong>', 'Mixes the people, draws two new groups and measures again. <strong>A thousand times</strong>'], ['Compara: quantas vezes o sorteio deu uma diferença tão grande?', 'Compares: how often did the draw give a difference this large?']].map((x, i) => `<li data-p="${i + 1}"><b>${i + 1}</b><span>${t.L(...x)}</span></li>`).join('')}</ul>`,
      falas: [
        ['A ferramenta resolve isso com uma ideia simples.', 'The tool solves this with a simple idea.'],
        ['Primeiro, mede a diferença entre as duas redes de verdade.', 'First, it measures the difference between the two real networks.', (t) => t.revela(1)],
        ['Depois, mistura todas as pessoas, sorteia dois grupos novos e mede a diferença outra vez. E repete isso mil vezes.', 'Then it mixes all the people, draws two new groups and measures the difference again. And it repeats this a thousand times.', (t) => t.revela(2)],
        ['No fim, compara. Se o sorteio produz diferenças do mesmo tamanho com facilidade, a sua diferença não impressiona.', 'In the end, it compares. If the draw easily produces differences of the same size, your difference is not impressive.', (t) => t.revela(3)],
        ['É o teste de comparação de redes, conhecido pela sigla em inglês, NCT.', 'It is the network comparison test, known by its initials, NCT.'],
      ] },
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['página inicial, exemplo das duas escolas.', 'home page, two schools example.'],
      falas: [
        ['Vamos ao exemplo. Nove testes de habilidade, feitos por alunos de duas escolas.', 'Let us go to the example. Nine ability tests, taken by pupils of two schools.', (t) => t.receita('data:networks abilities')],
        ['A pergunta: os testes se ligam do mesmo jeito nas duas escolas?', 'The question: do the tests connect in the same way in the two schools?'],
      ] },
    { nome: ['A janela', 'The window'], tela: ['campos Perguntas, Grupos e Mais opções.', 'fields Questions, Groups and More options.'], segue: true,
      falas: [
        ['Aqui entram as nove perguntas, as mesmas para os dois grupos.', 'The nine questions go in here, the same for both groups.', (t) => t.aponta(t.campo(0))],
        ['Aqui, a coluna que separa os grupos. Precisa ter dois grupos, e só dois.', 'Here, the column that separates the groups. It needs two groups, and only two.', (t) => t.aponta(t.campo(1))],
        ['Em Mais opções, ficam os embaralhamentos: mil é um bom número para o artigo.', 'Under More options are the shuffles: one thousand is a good number for the paper.', async (t) => { await t.mais(); await t.aponta(t.campo(4)) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Os dois desenhos', 'The two drawings'], tela: ['as duas figuras do relatório.', 'the two figures in the report.'], segue: true,
      falas: [
        ['Os dois desenhos põem cada teste no mesmo lugar. Assim, só as linhas podem mudar.', 'The two drawings put each test in the same place. That way, only the lines can change.', (t) => t.aponta(t.fig(0))],
        ['Esta é a primeira escola, com 145 alunos.', 'This is the first school, with 145 pupils.'],
        ['E esta é a segunda, com 156. Dá vontade de apontar linhas mais grossas aqui e ali. Segure essa vontade.', 'And this is the second, with 156. It is tempting to point at thicker lines here and there. Hold that temptation.', (t) => t.aponta(t.fig(1))],
      ] },
    { nome: ['Primeiro, a rede inteira', 'First, the whole network'], tela: ['tabela "As redes são diferentes?".', 'table "Are the networks different?".'], segue: true,
      falas: [
        ['A resposta está nesta tabela, com duas perguntas.', 'The answer is in this table, with two questions.', (t) => t.aponta(t.tab(0).locator('h3'))],
        ['A primeira: alguma ligação muda? É o teste da estrutura. Ele olha a maior diferença de todas, aqui 0,154.', 'The first: does any link change? This is the structure test. It looks at the largest difference of all, here 0.154.', (t) => t.ve([0, 0, 3])],
        ['O valor-p é 0,763. Ou seja, embaralhando os alunos, uma diferença desse tamanho aparece na maior parte das vezes.', 'The p-value is 0.763. In other words, when pupils are shuffled, a difference this large shows up most of the time.', (t) => t.ve([0, 0, 4])],
      ] },
    { nome: ['Depois, a força global', 'Then, global strength'], tela: ['segunda linha da mesma tabela.', 'second row of the same table.'], segue: true,
      falas: [
        ['A segunda pergunta: uma rede é mais ligada que a outra? A força global soma todas as ligações.', 'The second question: is one network more connected than the other? Global strength adds up all the links.', (t) => t.ve([0, 1, 0])],
        ['Deu 3,438 em uma escola e 3,062 na outra.', 'It came to 3.438 in one school and 3.062 in the other.', (t) => t.ve([0, 1, 1], [0, 1, 2])],
        ['Com valor-p de 0,497, também não há evidência de diferença.', 'With a p-value of 0.497, there is no evidence of a difference here either.', (t) => t.ve([0, 1, 4])],
      ] },
    { nome: ['A armadilha das ligações', 'The trap in the links'], tela: ['abrir "Ligações que mais mudam".', 'open "Links that change the most".'], segue: true,
      falas: [
        ['Agora, a armadilha. Abro as ligações que mais mudam.', 'Now, the trap. I open the links that change the most.', async (t) => { await t.dobra(0); await t.aponta(t.tab(1).locator('thead')) }],
        ['Olhe esta: valor-p de 0,008. Parece uma descoberta.', 'Look at this one: a p-value of 0.008. It looks like a discovery.', (t) => t.ve([1, 13, 4])],
        ['Mas são 36 ligações possíveis entre nove testes. Testando tantas, alguma sempre sai pequena por sorte.', 'But there are 36 possible links among nine tests. When you test that many, one of them always comes out small by luck.'],
        ['A regra é: só desço para as ligações se a rede inteira for diferente. Aqui não foi, então paro na primeira tabela.', 'The rule is: I only go down to the links if the whole network differs. Here it does not, so I stop at the first table.', (t) => t.aponta(t.tab(1).locator('.hint'))],
      ] },
    { nome: ['Outro exemplo: grupos de tamanhos diferentes', 'Another example: groups of different sizes'], tela: ['relatório das perguntas de ansiedade e humor, por sexo.', 'report on the anxiety and mood questions, by gender.'], segue: true,
      falas: [
        ['Um segundo caso, com dez perguntas sobre ansiedade e humor. O grupo 1 são os homens, o grupo 2 são as mulheres.', 'A second case, with ten questions on anxiety and mood. Group 1 is men, group 2 is women.', async (t) => { await t.outra('data:networks bfi'); await t.aponta(t.p.locator('.report-body h1')) }],
        ['São 862 homens e 1755 mulheres. A força global é 4,015 contra 4,814.', 'There are 862 men and 1755 women. Global strength is 4.015 against 4.814.', (t) => t.ve([0, 1, 1], [0, 1, 2])],
        ['Parece muito, mas o valor-p é 0,085. E a ferramenta avisa o motivo da cautela.', 'It looks like a lot, but the p-value is 0.085. And the tool explains why to be careful.', (t) => t.ve([0, 1, 4])],
        ['O grupo com mais gente mostra mais ligações só por ter mais gente. Se puder, compare grupos de tamanho parecido.', 'The group with more people shows more links just because it has more people. If you can, compare groups of similar size.', (t) => t.conselho(1)],
      ] },
    { nome: ['O que o resultado não diz', 'What the result does not say'], tela: ['primeiro item do quadro "O que fazer".', 'first item in the "What to do" box.'], segue: true,
      falas: [
        ['Cuidado também com a frase final. Não há evidência de diferença não é o mesmo que as redes são iguais.', 'Be careful with the final sentence too. No evidence of a difference is not the same as the networks being equal.', (t) => t.conselho(0)],
        ['Com poucos casos, o teste deixa passar diferenças que existem. Escreva que não encontrou diferença, e informe o tamanho de cada grupo.', 'With few cases, the test misses differences that do exist. Write that you found no difference, and report the size of each group.'],
      ] },
    relatar([
      ["O teste e o número de <strong>embaralhamentos</strong>", "The test and the number of <strong>shuffles</strong>", "No artigo, conte qual teste usou e quantos embaralhamentos fez.", "In the paper, say which test you used and how many shuffles you ran."],
      ["O <strong>tamanho</strong> de cada grupo", "The <strong>size</strong> of each group", "Informe o tamanho de cada grupo, porque ele pesa no resultado.", "Report the size of each group, because it weighs on the result."],
      ["Os <strong>dois</strong> resultados: estrutura e força global", "<strong>Both</strong> results: structure and global strength", "E relate os dois resultados, o da estrutura e o da força global, mesmo quando não há diferença.", "And report both results, structure and global strength, even when there is no difference."],
    ]),
    enganos([
      ["Escolher as perguntas <strong>depois</strong> de ver os desenhos", "Choosing the questions <strong>after</strong> seeing the drawings", "O primeiro erro é trocar as perguntas depois de ver os desenhos, até aparecer uma diferença.", "The first mistake is swapping questions after seeing the drawings, until a difference shows up."],
      ["Usar perguntas diferentes em cada grupo", "Using different questions in each group", "O segundo é usar perguntas diferentes em cada grupo. Aí não há o que comparar.", "The second is using different questions in each group. Then there is nothing to compare."],
      ["Comparar três grupos de uma vez", "Comparing three groups at once", "O terceiro é querer comparar três grupos de uma vez. Faça dois a dois, e avise quantos testes fez.", "The third is trying to compare three groups at once. Do it two by two, and say how many tests you ran."],
    ]),
    guardar([
      ['O olho não testa: dois desenhos <strong>sempre</strong> diferem', 'The eye is no test: two drawings <strong>always</strong> differ', 'Para guardar. O olho não testa nada, porque dois desenhos sempre diferem.', 'To remember. The eye tests nothing, because two drawings always differ.'],
      ['Primeiro a <strong>rede inteira</strong>, depois as ligações', 'First the <strong>whole network</strong>, then the links', 'Primeiro a rede inteira. As ligações, só se ela for diferente.', 'First the whole network. The links, only if it differs.'],
      ['Grupos de <strong>tamanho parecido</strong>', 'Groups of <strong>similar size</strong>', 'Prefira grupos de tamanho parecido.', 'Prefer groups of similar size.'],
      ['Sem evidência de diferença <strong>não é</strong> “são iguais”', 'No evidence of a difference <strong>is not</strong> “they are equal”', 'E não ter evidência de diferença não prova que sejam iguais.', 'And having no evidence of a difference does not prove they are equal.'],
    ], ['Agora teste com os seus dados: qual coluna separa os seus dois grupos?', 'Now try it with your own data: which column separates your two groups?']),
  ],
  fora: { '36': 'pares possíveis entre nove testes: 9 × 8 / 2' },
  artigo: ['As redes das duas escolas foram comparadas pelo teste de comparação de redes, com 1.000 permutações. Não houve evidência de diferença na estrutura (M = 0,154; p = 0,763) nem na força global (3,438 e 3,062; p = 0,497). Por isso, as ligações não foram comparadas uma a uma.', 'The networks of the two schools were compared with the network comparison test, with 1,000 permutations. There was no evidence of a difference in structure (M = 0.154; p = 0.763) or in global strength (3.438 and 3.062; p = 0.497). For this reason, the links were not compared one by one.'],
  erros: [
    ['Concluir que as redes diferem olhando os desenhos.', 'Concluding that the networks differ by looking at the drawings.'],
    ['Destacar uma ligação com valor-p pequeno quando a rede inteira não difere.', 'Highlighting a link with a small p-value when the whole network does not differ.'],
    ['Comparar grupos de tamanhos muito diferentes sem avisar o leitor.', 'Comparing groups of very different sizes without telling the reader.'],
    ['Escrever que as redes são iguais.', 'Writing that the networks are equal.'],
  ],
  exercicio: ['No exemplo de personalidade, abra "Força de cada pergunta". Todas são maiores no grupo 2. Por que isso ainda não prova uma diferença?', 'In the personality example, open "Strength of each question". All of them are larger in group 2. Why does that still not prove a difference?'],
}
