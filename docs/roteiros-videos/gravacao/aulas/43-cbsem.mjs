import { abre, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
export default {
  titulo: ['O mesmo modelo no PLS-SEM e no CB-SEM', 'The same model in PLS-SEM and CB-SEM'],
  arquivo: ['comparar-com-cb-sem', 'compare-with-cb-sem'],
  exemplos: ['Habilidades de alunos (n = 301) e democracia em 75 países', 'Student abilities (n = 301) and democracy in 75 countries'],
  receitas: ['model:cbsem abilities', 'model:cbsem democracy'],
  antes: ['Vídeos 3 e 4', 'Videos 3 and 4'],
  objetivo: ['Entender o que muda entre os dois métodos, ler CFI, TLI, RMSEA e SRMR, comparar os caminhos e usar os índices de modificação com cuidado.', 'Understand what changes between the two methods, read CFI, TLI, RMSEA and SRMR, compare the paths and use modification indices with care.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Prever ou explicar?', 'Predict or explain?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['PLS-SEM ou CB-SEM?', 'PLS-SEM or CB-SEM?'], ['Um pergunta: <strong>consigo prever</strong> o resultado?', 'One asks: <strong>can I predict</strong> the outcome?'], ['O outro: <strong>a minha teoria</strong> recria os dados?', 'The other: <strong>does my theory</strong> recreate the data?']),
      falas: [
        ['PLS-SEM ou CB-SEM? É a pergunta que toda banca faz.', 'PLS-SEM or CB-SEM? It is the question every committee asks.'],
        ['O PLS-SEM quer prever: quanto do resultado eu consigo explicar?', 'PLS-SEM wants to predict: how much of the outcome can I explain?', (t) => t.revela(1)],
        ['O CB-SEM, que é o do AMOS, quer testar: se a minha teoria fosse verdade, os dados sairiam assim?', 'CB-SEM, the one in AMOS, wants to test: if my theory were true, would the data look like this?', (t) => t.revela(2)],
      ] },
    { nome: ['A receita e o bolo', 'The recipe and the cake'], tela: ['cartão: três passos do ajuste.', 'card: three steps of fit.'],
      cartao: (t) => tabela(t.L('O que é ajuste', 'What fit means'), t.L(['Passo', 'No CB-SEM'], ['Step', 'In CB-SEM']), [[t.L('1. Suposição', '1. Assumption'), t.L('cada conceito causa as suas perguntas', 'each concept causes its questions')], [t.L('2. Recriar', '2. Recreate'), t.L('que correlações sairiam daí?', 'what correlations would that give?')], [t.L('3. Comparar', '3. Compare'), t.L('parecem com as correlações reais?', 'do they look like the real correlations?')]]),
      falas: [
        ['O CB-SEM supõe que cada conceito é a causa única das suas perguntas.', 'CB-SEM assumes that each concept is the only cause of its questions.', (t) => t.revela(1)],
        ['Com essa receita, ele calcula que correlações deveriam aparecer.', 'With that recipe, it calculates which correlations should appear.', (t) => t.revela(2)],
        ['E compara com as que você tem. Se parecem, dizemos que o modelo se ajusta.', 'And it compares them with the ones you have. If they look alike, we say the model fits.', (t) => t.revela(3)],
      ] },
    usar([
      ['Um revisor pediu o <strong>CFI</strong>', 'A reviewer asked for the <strong>CFI</strong>', 'Use quando um revisor pedir CFI e RMSEA, ou para ver se a conclusão depende do método.', 'Use it when a reviewer asks for CFI and RMSEA, or to see whether the conclusion depends on the method.'],
      ['Conceitos <strong>reflexivos</strong>', '<strong>Reflective</strong> concepts', 'E com conceitos reflexivos, que é o que ele supõe.', 'And with reflective concepts, which is what it assumes.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo das habilidades; Subamostras.', 'abilities example; Subsamples.'],
      falas: [
        ['Abro o exemplo clássico das habilidades: 301 alunos e 9 testes. O desenho é o mesmo, não preciso refazer nada.', 'I open the classic abilities example: 301 students and 9 tests. The drawing is the same, I do not have to redo anything.', (t) => t.receita('model:cbsem abilities')],
        ['O bootstrapping aqui é opcional. Deixo em zero.', 'Bootstrapping here is optional. I leave it at zero.', async (t) => { await t.mais(); await t.aponta(t.campo(0)) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['O modelo recria os dados?', 'Does the model recreate the data?'], tela: ['tabela de ajuste e Critério.', 'fit table and Criterion.'], segue: true,
      falas: [
        ['São quatro medidas. Nas duas primeiras, CFI e TLI, maior é melhor, e o ideal é perto de 0,95. Aqui, 0,930 e 0,895.', 'There are four measures. In the first two, CFI and TLI, larger is better, and the ideal is close to 0.95. Here, 0.930 and 0.895.', (t) => t.ve([0, 0, 1], [0, 1, 1])],
        ['Nas outras, menor é melhor. O RMSEA deu 0,092, e o ideal é perto de 0,06. O SRMR, 0,065, passou.', 'In the others, smaller is better. RMSEA came out at 0.092, and the ideal is close to 0.06. SRMR, at 0.065, passed.', (t) => t.ve([0, 2, 1], [0, 3, 1])],
        ['Uma de quatro. O modelo recria só em parte o que os alunos fizeram.', 'One out of four. The model recreates only part of what the students did.', (t) => t.conselho(0)],
      ] },
    { nome: ['E o qui-quadrado?', 'What about chi-square?'], tela: ['linhas do qui-quadrado e do valor-p.', 'chi-square and p-value rows.'], segue: true,
      falas: [
        ['O qui-quadrado testa se o modelo é perfeito. O valor-p abaixo de 0,001 diz que não é.', 'Chi-square tests whether the model is perfect. The p-value below 0.001 says that it is not.', (t) => t.ve([0, 4, 1], [0, 6, 1])],
        ['Repare que aqui o bom seria um valor-p alto. E, com muita gente, ele quase sempre cai. Por isso as quatro medidas vêm primeiro.', 'Notice that here a high p-value would be good. And, with many people, it almost always drops. That is why the four measures come first.'],
      ] },
    { nome: ['Os caminhos lado a lado', 'The paths side by side'], tela: ['tabela Os caminhos nos dois métodos.', 'The paths in both methods table.'], segue: true,
      falas: [
        ['Agora os caminhos. De visual para verbal, 0,349 no PLS e 0,459 no CB-SEM.', 'Now the paths. From visual to verbal, 0.349 in PLS and 0.459 in CB-SEM.', (t) => t.ve([1, 0, 1], [1, 0, 2])],
        ['O CB-SEM desconta o erro de medida, e o caminho costuma sair maior. Não é que um esteja errado.', 'CB-SEM discounts measurement error, and the path tends to come out larger. It is not that one of them is wrong.'],
        ['O que importa: a conclusão é a mesma? De verbal para velocidade, 0,119 e 0,085, e o valor-p é 0,296. Fraco nos dois.', 'What matters: is the conclusion the same? From verbal to speed, 0.119 and 0.085, and the p-value is 0.296. Weak in both.', (t) => t.ve([1, 2, 1], [1, 2, 2], [1, 2, 4])],
      ] },
    { nome: ['Onde ele erra', 'Where it misses'], tela: ['abrir "Onde o modelo mais se afasta dos dados".', 'open "Where the model strays most from the data".'], segue: true,
      falas: [
        ['Por que o ajuste não foi bom? Esta lista mostra onde o modelo mais se afasta dos dados.', 'Why was the fit not good? This list shows where the model strays most from the data.', (t) => t.dobra(3)],
        ['O maior índice é 36,41: o teste de letras retas e curvas também pede capacidade visual. Faz todo o sentido, é um teste de olhar figuras.', 'The largest index is 36.41: the test of straight and curved letters also calls for visual ability. It makes perfect sense, it is a test of looking at shapes.', (t) => t.ve([5, 0, 0], [5, 0, 1])],
        ['Mas não saia ligando tudo. Só mude com motivo teórico, uma ligação por vez, e conte no artigo.', 'But do not go linking everything. Only change with a theoretical reason, one link at a time, and report it in the paper.'],
      ] },
    { nome: ['Depende do jeito de calcular?', 'Does it depend on the calculation?'], tela: ['abrir "O resultado depende do jeito de calcular?".', 'open "Does the result depend on the calculation?".'], segue: true,
      falas: [
        ['Há ainda uma prova de resistência: calcular os caminhos de outros dois jeitos.', 'There is also a stress test: calculating the paths in two other ways.', (t) => t.dobra(0)],
        ['De visual para velocidade, 0,431 vira 0,038 no último. Quando muda tanto, a conclusão é frágil.', 'From visual to speed, 0.431 becomes 0.038 in the last one. When it changes this much, the conclusion is fragile.', (t) => t.ve([2, 1, 1], [2, 1, 3])],
      ] },
    { nome: ['Um ajuste melhor', 'A better fit'], tela: ['relatório da democracia.', 'democracy report.'], segue: true,
      falas: [
        ['Segundo exemplo: a democracia em 75 países. CFI de 0,952 e SRMR de 0,055. Esses passam.', 'Second example: democracy in 75 countries. CFI of 0.952 and SRMR of 0.055. These pass.', async (t) => { await t.outra('model:cbsem democracy'); await t.ve([0, 0, 1], [0, 3, 1]) }],
        ['O RMSEA, 0,102, não passa. Com amostra pequena, ele costuma sair mais alto. Relate os quatro, inclusive o que não agradou.', 'RMSEA, 0.102, does not. With a small sample, it tends to come out higher. Report all four, including the one you did not like.', (t) => t.ve([0, 2, 1])],
        ['E os caminhos contam a mesma história: 0,786 e 0,913. A democracia de antes prevê a de depois.', 'And the paths tell the same story: 0.786 and 0.913. Earlier democracy predicts later democracy.', (t) => t.ve([1, 2, 1], [1, 2, 2])],
      ] },
    { nome: ['Escolher antes, não depois', 'Choose before, not after'], tela: ['segundo item de "O que fazer".', 'second item in "What to do".'], segue: true,
      falas: [
        ['Então, qual usar? O que combina com o seu objetivo, decidido antes de ver os números.', 'So, which one to use? The one that matches your goal, decided before seeing the numbers.', (t) => t.conselho(1)],
        ['Rodar os dois e publicar o que ficou mais bonito não vale. Mostrar os dois, vale.', 'Running both and publishing the prettier one is not fair. Showing both is.'],
      ] },
    relatar([
      ['O <strong>motivo</strong> da escolha do método', 'The <strong>reason</strong> for choosing the method', 'No artigo, diga por que escolheu o método principal.', 'In the paper, say why you chose the main method.'],
      ['CFI, TLI, RMSEA e SRMR, <strong>os quatro</strong>', 'CFI, TLI, RMSEA and SRMR, <strong>all four</strong>', 'Dê as quatro medidas e o qui-quadrado com os graus de liberdade.', 'Give the four measures and the chi-square with its degrees of freedom.'],
      ['Se a <strong>conclusão</strong> foi a mesma', 'Whether the <strong>conclusion</strong> was the same', 'E diga se as conclusões coincidiram.', 'And say whether the conclusions agreed.'],
    ]),
    enganos([
      ['Tratar os limites como <strong>lei</strong>', 'Treating the limits as <strong>law</strong>', 'Erro comum: tratar 0,95 como lei. São referências.', 'A common mistake: treating 0.95 as law. They are references.'],
      ['Seguir a lista de modificações <strong>até passar</strong>', 'Following the modification list <strong>until it passes</strong>', 'Outro: seguir a lista de modificações até o modelo passar. Aí ele serve só para a sua amostra.', 'Another: following the modification list until the model passes. Then it works only for your sample.'],
    ]),
    guardar([
      ['PLS: <strong>prever</strong>. CB-SEM: <strong>testar</strong>', 'PLS: <strong>predict</strong>. CB-SEM: <strong>test</strong>', 'Para guardar. PLS para prever, CB-SEM para testar.', 'To remember. PLS to predict, CB-SEM to test.'],
      ['CFI e TLI altos, RMSEA e SRMR <strong>baixos</strong>', 'High CFI and TLI, <strong>low</strong> RMSEA and SRMR', 'CFI e TLI altos, RMSEA e SRMR baixos.', 'High CFI and TLI, low RMSEA and SRMR.'],
      ['Compare a <strong>conclusão</strong>, não o decimal', 'Compare the <strong>conclusion</strong>, not the decimal', 'E compare a conclusão, não a casa decimal.', 'And compare the conclusion, not the decimal place.'],
    ]),
  ],
  fora: { 9: 'número de testes do exemplo' },
  artigo: ['O modelo foi estimado também por CB-SEM (n = 301). O ajuste foi parcial: χ² corrigido(24) = 87,13; p < 0,001; CFI = 0,930; TLI = 0,895; RMSEA = 0,092 (IC 90% [0,072; 0,114]); SRMR = 0,065. As conclusões sobre os caminhos foram iguais nos dois métodos.', 'The model was also estimated with CB-SEM (n = 301). Fit was partial: corrected χ²(24) = 87.13; p < 0.001; CFI = 0.930; TLI = 0.895; RMSEA = 0.092 (90% CI [0.072, 0.114]); SRMR = 0.065. The conclusions about the paths were the same in both methods.'],
  erros: [
    ['Escolher o método depois de ver os resultados.', 'Choosing the method after seeing the results.'],
    ['Relatar somente as medidas de ajuste favoráveis.', 'Reporting only the favorable fit measures.'],
    ['Modificar o modelo sem motivo teórico.', 'Modifying the model without a theoretical reason.'],
    ['Usar os limites do CB-SEM para julgar um modelo PLS-SEM.', 'Using CB-SEM limits to judge a PLS-SEM model.'],
  ],
  exercicio: ['No segundo exemplo, abra a lista de onde o modelo se afasta dos dados. Por que a oposição livre de 1960 e a de 1965 andam juntas?', 'In the second example, open the list of where the model strays from the data. Why do free opposition in 1960 and in 1965 go together?'],
}
