import fs from 'node:fs'
import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const itens = ['comp_1', 'comp_2', 'comp_3', 'like_1', 'like_2', 'like_3', 'cusa', 'cusl_1', 'cusl_2', 'cusl_3']
// Correlações do exemplo da reputação, com três casas, como um artigo as publicaria.
const triangulo = [[], [459], [503, 645], [584, 434, 430], [505, 347, 407, 648], [477, 409, 455, 600, 615], [464, 286, 272, 510, 434, 420], [437, 304, 281, 541, 471, 425, 536], [418, 258, 256, 497, 511, 479, 655, 664], [350, 228, 232, 419, 389, 386, 593, 508, 692]]
const modelo = (t) => `COMP =~ comp_1 + comp_2 + comp_3
LIKE =~ like_1 + like_2 + like_3
CUSA =~ cusa
CUSL =~ cusl_1 + cusl_2 + cusl_3

CUSA ~ COMP + LIKE
CUSL ~ COMP + LIKE + CUSA`
let arquivo
export default {
  titulo: ['Refazer o modelo de um artigo', 'Redo the model of an article'],
  arquivo: ['matriz-de-correlacao', 'correlation-matrix'],
  exemplos: ['Tabela de correlações entre dez perguntas de reputação corporativa (n = 344)', 'Correlation table of ten corporate reputation questions (n = 344)'],
  receitas: ['tela:matrix'],
  antes: ['Vídeos 3 e 4', 'Videos 3 and 4'],
  objetivo: ['Montar a planilha a partir da tabela publicada, importar como matriz e saber o que vale e o que não vale nesse caminho.', 'Build the spreadsheet from the published table, import it as a matrix and know what holds and what does not on this path.'],
  preparo: ['Página inicial aberta, sem projeto. O arquivo da tabela é criado pela própria gravação, com as correlações do exemplo.', 'Home page open, with no project. The table file is created by the recording itself, with the correlations of the example.'],
  prepara: async (t) => {
    const [sep, dec] = t.en ? [',', '.'] : [';', ',']
    fs.mkdirSync(`${t.TMP}/v48`, { recursive: true }); arquivo = `${t.TMP}/v48/${t.L('tabela-do-artigo', 'article-table')}.csv`
    fs.writeFileSync(arquivo, [['item', ...itens].join(sep), ...itens.map((n, i) => [n, ...itens.map((_, j) => (j > i ? '' : j === i ? `1${dec}000` : `0${dec}${String(triangulo[i][j]).padStart(3, '0')}`))].join(sep))].join('\n') + '\n')
  },
  cenas: [
    { nome: ['Só publicaram a tabela', 'They only published the table'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Só publicaram a tabela', 'They only published the table'], ['Você quer testar o modelo de um artigo', 'You want to test the model of an article'], ['Os dados? <strong>Ninguém divulgou.</strong> Só há uma tabela de correlações', 'The data? <strong>Nobody released them.</strong> There is only a correlation table']),
      falas: [
        ['Você lê um artigo e pensa: e se eu tirasse este caminho? E se eu testasse outro modelo?', 'You read an article and think: what if I took out this path? What if I tested another model?', (t) => t.revela(1)],
        ['Pede os dados aos autores, e ninguém responde. Mas o artigo publicou uma tabela de correlações. Ela basta.', 'You ask the authors for the data, and nobody answers. But the article published a correlation table. It is enough.', (t) => t.revela(2)],
      ] },
    { nome: ['Por que a tabela basta', 'Why the table is enough'], tela: ['cartão: respostas, tabela, modelo.', 'card: answers, table, model.'],
      cartao: (t) => d(t.L('O modelo só precisa saber o que anda junto', 'The model only needs to know what moves together'), 1060, 260, `<g data-p="1"><rect x="20" y="50" width="250" height="140" rx="12" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="145" y="112" text-anchor="middle" font-size="28" font-weight="700">${t.L('respostas', 'answers')}</text><text x="145" y="148" text-anchor="middle" font-size="22">${t.L('uma por pessoa', 'one per person')}</text></g><g data-p="2"><line x1="280" y1="120" x2="374" y2="120" stroke="#0f2f36" stroke-width="5"/><path d="M372 108 396 120 372 132z" fill="#0f2f36"/><rect x="405" y="50" width="250" height="140" rx="12" fill="#fbe9cf" stroke="#b45f00" stroke-width="3"/><text x="530" y="112" text-anchor="middle" font-size="28" font-weight="700">${t.L('correlações', 'correlations')}</text><text x="530" y="148" text-anchor="middle" font-size="22">${t.L('uma por par', 'one per pair')}</text></g><g data-p="3"><line x1="665" y1="120" x2="759" y2="120" stroke="#0f2f36" stroke-width="5"/><path d="M757 108 781 120 757 132z" fill="#0f2f36"/><rect x="790" y="50" width="250" height="140" rx="12" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="915" y="112" text-anchor="middle" font-size="28" font-weight="700">${t.L('caminhos', 'paths')}</text><text x="915" y="148" text-anchor="middle" font-size="22">${t.L('e R²', 'and R²')}</text></g>`),
      falas: [
        ['Normalmente a conta começa nas respostas de cada pessoa.', 'Normally the calculation starts from the answers of each person.', (t) => t.revela(1)],
        ['Mas logo no início ela vira isto: o quanto cada par de perguntas anda junto. É a tabela de correlações.', 'But right at the start it becomes this: how much each pair of questions moves together. That is the correlation table.', (t) => t.revela(2)],
        ['Os caminhos e o R² saem daí. Quem tem a tabela entra na conta pelo meio, e chega ao mesmo lugar.', 'The paths and R² come from there. Whoever has the table joins the calculation halfway, and arrives at the same place.', (t) => t.revela(3)],
      ] },
    usar([
      ['Refazer ou <strong>variar</strong> um modelo publicado', 'Redo or <strong>vary</strong> a published model', 'Use para refazer um modelo publicado, ou testar uma variação dele.', 'Use it to redo a published model, or to test a variation of it.'],
      ['A tabela precisa ser das <strong>perguntas</strong>, uma a uma', 'The table must be of the <strong>questions</strong>, one by one', 'A tabela boa é a das perguntas, uma a uma. Muitos artigos publicam só a dos conceitos. Com essa, cada conceito vira um item único.', 'The good table is the one of the questions, one by one. Many articles publish only the one of the concepts. With that one, each concept becomes a single item.'],
    ]),
    { nome: ['Montar a planilha', 'Build the spreadsheet'], tela: ['cartão com um pedaço da planilha.', 'card with a piece of the spreadsheet.'],
      cartao: (t) => tabela(t.L('Um pedaço da planilha', 'A piece of the spreadsheet'), ['item', 'comp_1', 'comp_2', 'comp_3'], [['comp_1', '1', '', ''], ['comp_2', t.L('0,459', '0.459'), '1', ''], ['comp_3', t.L('0,503', '0.503'), t.L('0,645', '0.645'), '1']], t.L('Os nomes se repetem na primeira linha e na primeira coluna', 'The names repeat in the first row and in the first column')),
      falas: [
        ['Copie a tabela para uma planilha. Os nomes vão na primeira linha e, iguais, na primeira coluna.', 'Copy the table into a spreadsheet. The names go in the first row and, identical, in the first column.', (t) => t.revela(1)],
        ['Só metade já serve. A correlação de A com B é a mesma de B com A.', 'Half of it is enough. The correlation of A with B is the same as that of B with A.', (t) => t.revela(2)],
        ['Digite todas as casas que o artigo der. Com três casas, a conta sai quase igual. Com duas, já aparece alguma diferença.', 'Type every decimal place the article gives. With three, the result is almost the same. With two, some difference already shows.', (t) => t.revela(3)],
      ] },
    { nome: ['Importar', 'Import'], tela: ['janela Importar dados, com a matriz reconhecida.', 'Import data window, with the matrix recognized.'],
      falas: [
        ['Para poder conferir no fim, montei a tabela com um exemplo que já conhecemos, o da reputação. Vou importar como um arquivo comum.', 'So that we can check at the end, I built the table from an example we already know, the reputation one. I will import it like any other file.', async (t) => { await t.clica(t.p.locator('.hero').getByRole('button', { name: t.L('Usar meus dados', 'Use my data') })); await t.dialogo().waitFor(); await t.seg(0.8); await t.p.locator('[data-testid=data-file]').setInputFiles(arquivo); await t.seg(0.6) }],
        ['A ferramenta percebe sozinha: isto é uma matriz de correlações, de 10 variáveis, e não uma lista de casos.', 'The tool notices by itself: this is a correlation matrix, of 10 variables, and not a list of cases.', (t) => t.aponta(t.dialogo().locator('p.notice').first())],
        ['E faz uma pergunta. Quantos casos tinha o estudo? Está no artigo, como n. No nosso caso, 344.', 'And it asks a question. How many cases did the study have? It is in the article, as n. In our case, 344.', async (t) => { const c = t.dialogo().locator('input[type=number]'); await t.aponta(c); await t.seg(1.5); await t.digita(c, '344') }],
        ['Importar.', 'Import.', (t) => t.clica(t.dialogo().getByRole('button', { name: t.L('Importar', 'Import'), exact: true }))],
      ] },
    { nome: ['Pessoas de mentira', 'Make-believe people'], tela: ['tela Dados, aviso de casos fictícios.', 'Data screen, notice about fictitious cases.'], segue: true,
      falas: [
        ['Apareceram 344 casos. De onde vieram, se eu só tinha uma tabela?', '344 cases showed up. Where did they come from, if all I had was a table?', (t) => t.aponta(t.L(t.p.getByText(/^344 casos, 10 colunas/).first(), t.p.getByText(/^344 cases, 10 columns/).first()))],
        ['São fictícios. A ferramenta inventa pessoas cujas respostas têm exatamente aquelas correlações. É por isso que o modelo sai igual.', 'They are fictitious. The tool makes up people whose answers have exactly those correlations. That is why the model comes out the same.', (t) => t.aponta(t.p.getByText(t.L(/^Os casos são fictícios/, /^The cases are fictitious/)).first())],
        ['E o aviso diz o que não vale. Já volto nele.', 'And the notice says what does not hold. I will come back to it.'],
      ] },
    { nome: ['Desenhar o modelo do artigo', 'Draw the model of the article'], tela: ['Editar, Modelo em texto; depois, o desenho.', 'Edit, Model as text; then, the drawing.'], segue: true,
      falas: [
        ['Agora desenho o modelo do artigo. Para ir rápido, escrevo em texto. Você pode arrastar, se preferir.', 'Now I draw the model of the article. To go fast, I write it as text. You can drag, if you prefer.', async (t) => { await t.menu(t.L('Editar', 'Edit'), t.L(/Modelo em texto/, /Model as text/)); const a = t.p.locator('textarea'); await t.clica(a); await a.fill(modelo(t)); await t.seg(0.4) }],
        ['São 4 conceitos e 5 caminhos. Atualizar o desenho.', 'There are 4 concepts and 5 paths. Update the drawing.', async (t) => { await t.aponta(t.dialogo().locator('p.notice').first()); await t.seg(1); await t.clica(t.dialogo().locator('.button.primary').last()); await t.pronto() }],
      ] },
    { nome: ['A hora da verdade', 'The moment of truth'], tela: ['números no desenho.', 'numbers in the drawing.'], segue: true,
      falas: [
        ['E os números já aparecem. Com os dados originais, a simpatia levava à lealdade com 0,342. Aqui, 0,342.', 'And the numbers already show. With the original data, likeability led to loyalty with 0.342. Here, 0.342.', (t) => t.aponta(t.num(t.L('0,342', '0.342')))],
        ['Satisfação para lealdade, 0,504. O mesmo número.', 'Satisfaction to loyalty, 0.504. The same number.', (t) => t.aponta(t.num(t.L('0,504', '0.504')))],
        ['E o R² da lealdade, 0,562. Também o mesmo. Sem ver a resposta de uma única pessoa.', 'And the R² of loyalty, 0.562. The same too. Without seeing the answer of a single person.', (t) => t.aponta(t.num(t.L('R² 0,562', 'R² 0.562')))],
        ['Se no seu caso não bater, confira a digitação e o tipo de estimação que os autores usaram.', 'If yours does not match, check the typing and the estimation type that the authors used.'],
      ] },
    { nome: ['A confiabilidade também', 'Reliability too'], tela: ['Relatório, Confiabilidade.', 'Report, Reliability.'], segue: true,
      falas: [
        ['Calculo e abro a confiabilidade.', 'I calculate and open reliability.', async (t) => { await t.calcular(); await t.clica(t.secao(t.L('Confiabilidade', 'Reliability'))) }],
        ['O alfa de competência é 0,776. Se o artigo traz o alfa, compare. É a melhor prova de que você copiou certo.', 'The alpha of competence is 0.776. If the article gives alpha, compare. It is the best proof that you copied it right.', (t) => t.ve([0, 0, 1])],
      ] },
    { nome: ['O que não vale', 'What does not hold'], tela: ['cartão com o que vale e o que não vale.', 'card with what holds and what does not.'],
      cartao: (t) => tabela(t.L('A tabela não conta tudo', 'The table does not tell everything'), t.L(['Análise', 'Vale?'], ['Analysis', 'Does it hold?']), [[t.L('Caminhos, R², confiabilidade, ajuste', 'Paths, R², reliability, fit'), t.L('sim', 'yes')], [t.L('Moderação e curvas', 'Moderation and curves'), t.L('<strong class="lar">não</strong>', '<strong class="lar">no</strong>')], [t.L('Comparar grupos, casos estranhos', 'Comparing groups, odd cases'), t.L('<strong class="lar">não</strong>', '<strong class="lar">no</strong>')], [t.L('Faixas e valores-p', 'Ranges and p-values'), t.L('sim, supondo curva normal', 'yes, assuming a normal curve')]]),
      falas: [
        ['Caminhos retos, R², confiabilidade e ajuste valem.', 'Straight paths, R², reliability and fit hold.', (t) => t.revela(1)],
        ['Moderação e curvas não. A correlação só enxerga linha reta.', 'Moderation and curves do not. Correlation only sees straight lines.', (t) => t.revela(2)],
        ['Grupos e casos estranhos, também não. As pessoas são inventadas, então nenhuma delas é homem, mulher, jovem ou velha.', 'Groups and odd cases do not either. The people are made up, so none of them is a man, a woman, young or old.', (t) => t.revela(3)],
        ['Já as faixas e os valores-p saem, mas supondo respostas em curva normal. Trate como aproximação.', 'Ranges and p-values do come out, but assuming normally distributed answers. Treat them as an approximation.', (t) => t.revela(4)],
      ] },
    relatar([
      ['Que partiu de uma <strong>matriz publicada</strong>, e de onde', 'That it started from a <strong>published matrix</strong>, and where', 'No artigo, diga que partiu de uma matriz publicada, com a fonte e a página.', 'In the paper, say it started from a published matrix, with the source and the page.'],
      ['Quantas <strong>casas decimais</strong> ela tinha', 'How many <strong>decimal places</strong> it had', 'Diga quantas casas decimais ela tinha.', 'Say how many decimal places it had.'],
      ['Se <strong>reproduziu</strong> o resultado original', 'Whether you <strong>reproduced</strong> the original result', 'E, antes de mostrar o seu modelo, mostre que reproduziu o do artigo.', 'And, before showing your model, show that you reproduced the one in the article.'],
    ]),
    enganos([
      ['Copiar o <strong>HTMT</strong> no lugar das correlações', 'Copying the <strong>HTMT</strong> instead of the correlations', 'Erro comum: copiar o HTMT achando que são correlações. Ele costuma estar na parte de cima da mesma tabela.', 'A common mistake: copying the HTMT thinking it is the correlations. It is often in the upper part of the same table.'],
      ['Achar que a diagonal é sempre <strong>1</strong>', 'Thinking the diagonal is always <strong>1</strong>', 'Outro: a diagonal com a raiz da AVE. Muitos artigos fazem isso. Se for o caso, a janela pergunta o que há ali.', 'Another: a diagonal with the square root of AVE. Many articles do that. If so, the window asks what is there.'],
    ]),
    guardar([
      ['A <strong>tabela</strong> basta para refazer o modelo', 'The <strong>table</strong> is enough to redo the model', 'Para guardar. A tabela de correlações basta para refazer o modelo.', 'To remember. The correlation table is enough to redo the model.'],
      ['Primeiro <strong>reproduza</strong>, depois mude', 'First <strong>reproduce</strong>, then change', 'Primeiro reproduza o que foi publicado. Só depois mude.', 'First reproduce what was published. Only then change it.'],
      ['Nada de <strong>grupos, curvas ou moderação</strong>', 'No <strong>groups, curves or moderation</strong>', 'E nada de grupos, curvas ou moderação com pessoas inventadas.', 'And no groups, curves or moderation with made-up people.'],
    ]),
  ],
  fora: {},
  artigo: ['O modelo foi reestimado a partir da matriz de correlações publicada pelos autores (n = 344; três casas decimais), com casos simulados que a reproduzem exatamente. A reestimação reproduziu os coeficientes originais antes do teste do modelo alternativo.', 'The model was re-estimated from the correlation matrix published by the authors (n = 344; three decimal places), using simulated cases that reproduce it exactly. The re-estimation reproduced the original coefficients before the alternative model was tested.'],
  erros: [
    ['Testar moderação ou comparar grupos com os casos fictícios.', 'Testing moderation or comparing groups with the fictitious cases.'],
    ['Confundir a tabela dos conceitos com a das perguntas.', 'Confusing the table of the concepts with that of the questions.'],
    ['Copiar o HTMT ou a raiz da AVE como se fossem correlações.', 'Copying the HTMT or the square root of AVE as if they were correlations.'],
    ['Apresentar os casos fictícios como dados coletados.', 'Presenting the fictitious cases as collected data.'],
  ],
  exercicio: ['Ache um artigo da sua área que publique a tabela de correlações das perguntas. Você consegue reproduzir o alfa de um conceito?', 'Find an article in your field that publishes the correlation table of the questions. Can you reproduce the alpha of one concept?'],
}
