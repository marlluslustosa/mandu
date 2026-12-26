import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const nuvem = (f, c = '#1f5c66') => Array.from({ length: 34 }, (_, i) => { const sorte = (k) => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }, x = (i / 33) * 2 - 1, z = (sorte(i + 1) * 2 - 1) * 1.05; const [a, b] = f(x, z); return `<circle cx="${130 + a * 100}" cy="${115 - b * 90}" r="6" fill="${c}" fill-opacity=".7"/>` }).join('')
const quadro = (s, r, p) => `<div class="v-caixa" data-p="${p}" style="padding:18px"><svg viewBox="0 0 260 230">${s}</svg><p style="text-align:center"><strong>${r}</strong></p></div>`
export default {
  titulo: ['Ver quais colunas andam juntas', 'See which columns move together'],
  arquivo: ['correlacao', 'correlation'],
  exemplos: ['Notas em provas de aptidão (n = 700) e industrialização e democracia em 75 países', 'Aptitude test scores (n = 700) and industrialization and democracy in 75 countries'],
  receitas: ['data:relate sat', 'data:relate democracy'],
  antes: ['Vídeo 14', 'Video 14'],
  objetivo: ['Ler uma matriz de correlação, escolher entre Pearson e Spearman, usar a faixa e o tamanho, e não confundir andar junto com causar.', 'Read a correlation matrix, choose between Pearson and Spearman, use the range and the size, and not confuse moving together with causing.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Sorvete e afogamento', 'Ice cream and drowning'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Sorvete causa afogamento?', 'Does ice cream cause drowning?'], ['Nos meses em que se vende mais sorvete, mais gente se afoga', 'In the months when more ice cream is sold, more people drown'], ['O <strong>calor</strong> aumenta os dois', 'The <strong>heat</strong> raises both']),
      falas: [
        ['Nos meses em que se vende mais sorvete, mais gente se afoga. Vamos proibir o sorvete?', 'In the months when more ice cream is sold, more people drown. Shall we ban ice cream?', (t) => t.revela(1)],
        ['Claro que não. No calor, as pessoas tomam mais sorvete e entram mais no mar.', 'Of course not. In the heat, people eat more ice cream and go into the sea more often.', (t) => t.revela(2)],
        ['As duas coisas andam juntas, e isso é uma correlação. Ela é real e útil, desde que a gente saiba o que ela diz.', 'The two things move together, and that is a correlation. It is real and useful, as long as we know what it says.'],
      ] },
    { nome: ['De menos um a um', 'From minus one to one'], tela: ['cartão com três nuvens de pontos: 0,9; 0; −0,9.', 'card with three clouds of dots: 0.9; 0; −0.9.'],
      cartao: (t) => `<h1>${t.L('O que o número conta', 'What the number tells')}</h1><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:30px;width:100%;max-width:1200px">${quadro(nuvem((x, z) => [x, x * 0.85 + z * 0.17]), t.L('perto de 1', 'near 1'), 1)}${quadro(nuvem((x, z) => [x, z * 0.9]), t.L('perto de 0', 'near 0'), 2)}${quadro(nuvem((x, z) => [x, -x * 0.85 + z * 0.17]), t.L('perto de −1', 'near −1'), 3)}</div>`,
      falas: [
        ['A correlação é um número de menos 1 a 1. Cada ponto aqui é uma pessoa.', 'A correlation is a number from minus 1 to 1. Each dot here is a person.'],
        ['Perto de 1, quando uma coisa sobe, a outra também sobe.', 'Near 1, when one thing rises, the other rises too.', (t) => t.revela(1)],
        ['Perto de 0, saber uma não ajuda a adivinhar a outra.', 'Near 0, knowing one does not help you guess the other.', (t) => t.revela(2)],
        ['E perto de menos 1, quando uma sobe, a outra desce.', 'And near minus 1, when one rises, the other falls.', (t) => t.revela(3)],
      ] },
    usar([
      ['Duas ou mais colunas em <strong>números</strong>', 'Two or more columns in <strong>numbers</strong>', 'Use quando as colunas são números, ou respostas em ordem, como de 1 a 5.', 'Use it when the columns are numbers, or ordered answers, such as 1 to 5.'],
      ['Para um <strong>primeiro olhar</strong>, antes do modelo', 'For a <strong>first look</strong>, before the model', 'Ela serve bem como primeiro olhar, antes de qualquer modelo.', 'It works well as a first look, before any model.'],
      ['Para explicar um resultado: <strong>Regressão</strong>', 'To explain an outcome: <strong>Regression</strong>', 'Se você já tem um resultado para explicar, vá direto para a regressão.', 'If you already have an outcome to explain, go straight to regression.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo das notas; campo Colunas.', 'scores example; Columns field.'],
      falas: [
        ['Vamos ao exemplo: 700 pessoas que fizeram provas de aptidão. As notas andam juntas?', 'On to the example: 700 people who took aptitude tests. Do the scores move together?', (t) => t.receita('data:relate sat')],
        ['Marco as colunas de números: três notas, a escolaridade e a idade.', 'I tick the number columns: three scores, education and age.', (t) => t.aponta(t.campo(0))],
      ] },
    { nome: ['Pearson ou Spearman?', 'Pearson or Spearman?'], tela: ['Mais opções: Tipo de correlação e Descontar o efeito de.', 'More options: Type of correlation and Discount the effect of.'], segue: true,
      falas: [
        ['Em Mais opções, escolho o tipo.', 'Under More options, I choose the type.', async (t) => { if (await t.dialogo().locator('details.more').count()) await t.mais(); await t.aponta(t.campo(1)) }],
        ['Pearson mede relações em linha reta. É a mais usada.', 'Pearson measures straight-line relationships. It is the most used.'],
        ['Spearman olha só a ordem: quem está em primeiro, em segundo, em terceiro. Use quando as respostas são poucas e em ordem, ou quando há valores muito distantes.', 'Spearman looks only at the order: who comes first, second, third. Use it when the answers are few and ordered, or when some values are very distant.'],
        ['E em Descontar o efeito de, eu poderia tirar da conta o calor do nosso sorvete. É a correlação parcial.', 'And in Discount the effect of, I could remove the heat from our ice cream story. That is the partial correlation.', (t) => t.aponta(t.campo(2))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ler a matriz', 'Read the matrix'], tela: ['tabela Matriz de correlação.', 'Correlation matrix table.'], segue: true,
      falas: [
        ['A matriz cruza cada coluna com as outras. Procure o encontro de uma linha com uma coluna.', 'The matrix crosses each column with the others. Look for where a row meets a column.', (t) => t.aponta(t.tab(0).locator('thead'))],
        ['Nota quantitativa com nota verbal: 0,64. É a mais forte.', 'Quantitative score with verbal score: 0.64. It is the strongest.', (t) => t.ve([0, 1, 2])],
        ['Idade com nota verbal: −0,04. Nada.', 'Age with verbal score: −0.04. Nothing.', (t) => t.ve([0, 3, 2])],
        ['O negrito marca as que dificilmente são acaso. Só metade da tabela aparece, porque a outra metade seria repetida.', 'Bold marks those that are hardly chance. Only half of the table shows up, because the other half would be a repeat.'],
      ] },
    { nome: ['Força: pequena, média, grande', 'Strength: small, medium, large'], tela: ['seção Critério, força.', 'Criterion section, strength.'], segue: true,
      falas: [
        ['Quanto é forte? A régua mais usada: 0,10 é pequena, 0,30 é média e 0,50 é grande. O sinal não conta.', 'How much is strong? The most used ruler: 0.10 is small, 0.30 is medium and 0.50 is large. The sign does not count.', (t) => t.criterio(1)],
        ['Então 0,64 é grande. Mas compare sempre com o que é comum na sua área.', 'So 0.64 is large. But always compare it with what is common in your field.'],
      ] },
    { nome: ['Cada par, com a faixa', 'Each pair, with the range'], tela: ['abrir "Cada par, do mais forte ao mais fraco".', 'open "Each pair, from strongest to weakest".'], segue: true,
      falas: [
        ['Os detalhes ficam aqui, com um par em cada linha.', 'The details are here, with one pair per row.', async (t) => { await t.dobra(0); await t.aponta(t.tab(1).locator('thead')) }],
        ['O par mais forte vai de 0,598 a 0,686. A faixa é estreita, porque há muita gente.', 'The strongest pair goes from 0.598 to 0.686. The range is narrow, because there are many people.', (t) => t.ve([1, 0, 2], [1, 0, 3])],
        ['Agora compare com nota geral e idade: 0,111, com valor-p ajustado de 0,017.', 'Now compare it with overall score and age: 0.111, with an adjusted p-value of 0.017.', (t) => t.ve([1, 5, 1], [1, 5, 5])],
        ['Não é acaso, mas é pequena. Significativo quer dizer que existe, não quer dizer que importa.', 'It is not chance, but it is small. Significant means it exists, it does not mean it matters.'],
      ] },
    { nome: ['Evidência de que não há', 'Evidence that there is none'], tela: ['coluna Fator de Bayes, último par.', 'Bayes factor column, last pair.'], segue: true,
      falas: [
        ['E a nota quantitativa com a idade? O fator de Bayes é 0,13.', 'And the quantitative score with age? The Bayes factor is 0.13.', (t) => t.ve([1, 9, 6])],
        ['Abaixo de 0,33, os dados falam a favor de não haver relação. É mais do que dizer que não deu significativo.', 'Below 0.33, the data speak for there being no relationship. That is more than saying it was not significant.', (t) => t.criterio(2)],
      ] },
    { nome: ['Poucos casos, faixas largas', 'Few cases, wide ranges'], tela: ['relatório dos 75 países.', '75 countries report.'], segue: true,
      falas: [
        ['Segundo exemplo: 75 países. Os mais industrializados são mais democráticos?', 'Second example: 75 countries. Are the more industrialized ones more democratic?', async (t) => { await t.outra('data:relate democracy'); await t.dobra(0); await t.aponta(t.tab(1).locator('thead')) }],
        ['A renda por habitante com o legislativo efetivo dá 0,469. Mas a faixa vai de 0,270 a 0,629.', 'Income per capita with an effective legislature gives 0.469. But the range goes from 0.270 to 0.629.', (t) => t.ve([1, 8, 1], [1, 8, 2], [1, 8, 3])],
        ['Pode ser quase média, pode ser bem grande. Com poucos casos, a dúvida é essa. Relate a faixa, não só o número.', 'It may be almost medium, it may be quite large. With few cases, that is the doubt. Report the range, not just the number.'],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['últimos itens de "O que fazer".', 'last items in "What to do".'], segue: true,
      falas: [
        ['Andar junto não quer dizer que uma causa a outra. Pode ser o contrário, ou uma terceira coisa puxando as duas.', 'Moving together does not mean that one causes the other. It may be the other way around, or a third thing pulling both.', (t) => t.conselho(2)],
        ['E o Pearson só vê linha reta. Se a relação sobe e depois desce, ele pode dizer zero onde existe um arco perfeito. Faça o gráfico.', 'And Pearson only sees straight lines. If the relationship rises and then falls, it may say zero where there is a perfect arch. Draw the chart.', (t) => t.conselho(1)],
      ] },
    relatar([
      ['O tipo: <strong>Pearson ou Spearman</strong>', 'The type: <strong>Pearson or Spearman</strong>', 'No artigo, diga se usou Pearson ou Spearman, e por quê.', 'In the paper, say whether you used Pearson or Spearman, and why.'],
      ['O valor, a <strong>faixa de 95%</strong> e o número de casos', 'The value, the <strong>95% range</strong> and the number of cases', 'Dê o valor, a faixa de 95% e quantos casos entraram.', 'Give the value, the 95% range and how many cases went in.'],
      ['Que o valor-p foi <strong>ajustado</strong>', 'That the p-value was <strong>adjusted</strong>', 'E avise que o valor-p foi ajustado pelo número de pares.', 'And say that the p-value was adjusted for the number of pairs.'],
    ]),
    enganos([
      ['Escrever “influencia” ou “causa”', 'Writing “influences” or “causes”', 'Erro comum: escrever que uma influencia a outra. Escreva que estão associadas.', 'A common mistake: writing that one influences the other. Write that they are associated.'],
      ['Garimpar: 40 pares, um deu certo', 'Digging: 40 pairs, one worked', 'Outro: testar 40 pares e contar só o que deu certo.', 'Another: testing 40 pairs and reporting only the one that worked.'],
      ['Um ponto distante mandando em tudo', 'One distant dot ruling everything', 'E outro: não ver que um único caso distante criou a correlação. Confira com o Spearman.', 'And another: not noticing that a single distant case created the correlation. Check with Spearman.'],
    ]),
    guardar([
      ['De −1 a 1; <strong>0,50</strong> já é grande', 'From −1 to 1; <strong>0.50</strong> is already large', 'Para guardar. De menos 1 a 1, e 0,50 já é grande.', 'To remember. From minus 1 to 1, and 0.50 is already large.'],
      ['Significativo <strong>não é</strong> importante', 'Significant <strong>is not</strong> important', 'Significativo não é o mesmo que importante.', 'Significant is not the same as important.'],
      ['Junto <strong>não é</strong> causa', 'Together <strong>is not</strong> cause', 'E andar junto não é causar.', 'And moving together is not causing.'],
    ], ['Para separar o efeito de várias coisas ao mesmo tempo, siga para o vídeo de regressão.', 'To separate the effect of several things at the same time, move on to the regression video.']),
  ],
  fora: { 40: 'exemplo inventado', 95: 'faixa de confiança' },
  artigo: ['As notas verbal e quantitativa tiveram correlação forte (r de Pearson = 0,64; IC 95% [0,60; 0,69]; n = 687; p < 0,001, com ajuste de Holm). A idade não se associou à nota quantitativa (r = −0,03; IC 95% [−0,11; 0,04]; fator de Bayes = 0,13).', 'Verbal and quantitative scores were strongly correlated (Pearson’s r = 0.64; 95% CI [0.60; 0.69]; n = 687; p < 0.001, with the Holm adjustment). Age was not associated with the quantitative score (r = −0.03; 95% CI [−0.11; 0.04]; Bayes factor = 0.13).'],
  erros: [
    ['Trocar correlação por causa.', 'Taking correlation for cause.'],
    ['Usar Pearson com poucas respostas em ordem sem conferir com Spearman.', 'Using Pearson with few ordered answers without checking with Spearman.'],
    ['Relatar só os pares significativos.', 'Reporting only the significant pairs.'],
    ['Confiar em um r alto sem ver o gráfico.', 'Trusting a high r without looking at the chart.'],
  ],
  exercicio: ['Repita o exemplo das notas com Spearman. Alguma conclusão muda?', 'Repeat the scores example with Spearman. Does any conclusion change?'],
}
