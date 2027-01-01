import type { Deep, Doubt, See } from './deep.ts'
import type { P } from './types.ts'

/** Assuntos da ferramenta e da escrita: as dúvidas que vêm depois do passo a passo. */
const q = (pt: string, en: string, aPt: string, aEn: string, to?: string): Doubt => ({ q: [pt, en], a: [aPt, aEn], ...(to ? { to } : {}) })
const corp = (does: P, section: string, look: P, more: Partial<See> = {}): See => ({ does, example: 'corp', section, look, ...more })

const writeDeep: Record<string, Deep> = {
  escrever: {
    ask: ['Como escrevo os resultados?', 'How do I write up the results?'], menu: 'doubts', base: ['relatorio', 'revisor'],
    plain: ['Conte como quem explica a um colega: o que você perguntou, o que encontrou e quanto confia nisso. O número entra entre parênteses, para quem quiser conferir; a frase precisa ser entendida sem ele.', 'Tell it as you would to a colleague: what you asked, what you found and how much you trust it. The number goes in parentheses, for those who want to check; the sentence must be understood without it.'],
    doubts: [
      q('O que é obrigatório informar?', 'What must I report?', 'Quantas pessoas responderam e quantas entraram na conta; o método, o programa e a versão; as opções que mudam números, como subamostras e semente; a qualidade das medidas; e, para cada hipótese, o coeficiente, o intervalo e o valor-p. Diga também o que não deu significativo.', 'How many people answered and how many entered the calculation; the method, the software and its version; the options that change numbers, such as subsamples and seed; the quality of the measures; and, for each hypothesis, the coefficient, the interval and the p value. Also say what was not significant.'),
      q('Quantas tabelas eu uso?', 'How many tables do I use?', 'Poucas. Num modelo de caminhos, costumam bastar três: qualidade das medidas, HTMT e hipóteses. O resto vai para o apêndice. Não repita no texto todos os números da tabela: comente só os que respondem à pergunta.', 'Few. In a path model, three are usually enough: quality of the measures, HTMT and hypotheses. The rest goes in the appendix. Do not repeat every number of the table in the text: comment only on those that answer the question.', 'relatorio'),
      q('Posso copiar o texto do Mandu?', 'Can I copy the text from Mandu?', 'Pode usar como rascunho. Ele descreve os números com regras fixas, mas não sabe por que a sua teoria esperava aquele efeito nem o que ele muda na prática. Essa parte é sua. Reescreva com as suas palavras e cite a ferramenta.', 'You can use it as a draft. It describes the numbers with fixed rules, but it does not know why your theory expected that effect or what it changes in practice. That part is yours. Rewrite it in your own words and cite the tool.', 'citar'),
      q('O que vai em Resultados e o que vai em Discussão?', 'What goes in Results and what goes in Discussion?', 'Em Resultados, o que apareceu nos dados, sem explicar por quê. Em Discussão, o que aquilo quer dizer, se combina com outros estudos, o que limita a conclusão e para que serve.', 'In Results, what appeared in the data, without explaining why. In Discussion, what it means, whether it agrees with other studies, what limits the conclusion and what it is useful for.'),
      q('Posso escrever que uma coisa causa a outra?', 'Can I write that one thing causes another?', 'Com um questionário respondido uma vez só, prefira “está associado a” ou “o modelo sustenta o efeito previsto”. Dizer “causa” pede mais do que o número: ordem no tempo, grupos comparáveis ou um experimento.', 'With a questionnaire answered only once, prefer “is associated with” or “the model supports the predicted effect”. Saying “causes” asks for more than the number: order in time, comparable groups or an experiment.', 'causalidade'),
    ],
    see: corp(['ler um texto de resultados pronto', 'read a ready results text'], 'writeup', ['Leia um parágrafo por vez e veja o padrão: primeiro o que foi avaliado, depois se atendeu e, entre parênteses, o número. É esse o esqueleto para adaptar.', 'Read one paragraph at a time and notice the pattern: first what was assessed, then whether it was met and, in parentheses, the number. That is the skeleton to adapt.']),
  },
  revisor: {
    ask: ['Como respondo ao revisor ou à banca?', 'How do I answer a reviewer or committee?'], menu: 'doubts', base: ['naodeu', 'relatorio', 'pls'],
    plain: ['O revisor quer saber três coisas: o que você fez, por que fez assim e se o resultado muda quando se faz de outro jeito. Responda nessa ordem, sem se defender.', 'The reviewer wants to know three things: what you did, why you did it that way and whether the result changes when it is done differently. Answer in that order, without being defensive.'],
    doubts: [
      q('Por que este método, e não outro?', 'Why this method and not another?', 'Responda pelo objetivo da pesquisa. O PLS-SEM combina com prever e explicar resultados, modelos grandes e constructos formativos. O CB-SEM combina com testar se uma teoria inteira se ajusta aos dados. “Minha amostra é pequena” não basta como motivo. Se houver dúvida, rode os dois e mostre se a conclusão se mantém.', 'Answer with the goal of the research. PLS-SEM fits predicting and explaining outcomes, large models and formative constructs. CB-SEM fits testing whether a whole theory agrees with the data. “My sample is small” is not enough as a reason. If in doubt, run both and show whether the conclusion holds.', 'cbsem'),
      q('Por que esta amostra é suficiente?', 'Why is this sample enough?', 'Diga o menor efeito que importa no seu tema e quantas pessoas são precisas para percebê-lo; a janela Tamanho da amostra faz essa conta. Não calcule o poder com o efeito que você já encontrou: isso só repete o valor-p. Diga também como as pessoas foram escolhidas, porque muita gente não corrige uma escolha ruim.', 'State the smallest effect that matters in your topic and how many people are needed to detect it; the Sample size window does this calculation. Do not compute power from the effect you already found: that only repeats the p value. Also say how people were chosen, because a large number does not fix a poor selection.', 'amostra'),
      q('Por que este limite?', 'Why this cutoff?', 'Cite quem propôs o limite; cada tabela do relatório mostra a fonte. Lembre que limites são convenções. Se um valor ficou um pouco fora, diga o número, explique por que manteve o item e mostre se o resultado muda sem ele.', 'Cite who proposed the cutoff; each table of the report shows the source. Remember that cutoffs are conventions. If a value is slightly off, state the number, explain why you kept the item and show whether the result changes without it.', 'relatorio'),
      q('Pediram uma análise que eu não fiz', 'They asked for an analysis I did not do', 'Se ela ajuda a responder à pergunta, faça e mostre, mesmo que atrapalhe a conclusão. Se não cabe nos seus dados, explique por quê com uma fonte. Diga no texto que ela foi feita depois, a pedido.', 'If it helps answer the question, do it and show it, even if it weakens the conclusion. If it does not fit your data, explain why with a source. Say in the text that it was done afterwards, upon request.'),
      q('Como provo que não errei a conta?', 'How do I prove the calculation is right?', 'Mande o Pacote de replicação ou o Arquivo de replicação: com os dados e as mesmas opções, outra pessoa refaz os números. A conferência com o seminr, no menu R, também serve.', 'Send the Replication package or the Replication file: with the data and the same options, another person redoes the numbers. The check against seminr, in the R menu, also helps.', 'replicacao'),
    ],
    see: corp(['treinar a resposta', 'practice the answer'], 'summary', ['Use a tabela dos critérios como roteiro: para cada linha, diga o que foi avaliado, o limite, a fonte e se atendeu. São essas as perguntas mais comuns de um revisor.', 'Use the criteria table as a script: for each row, say what was assessed, the cutoff, the source and whether it was met. These are the most common questions from a reviewer.']),
  },
  naodeu: {
    ask: ['O resultado não deu certo. E agora?', 'The result did not work out. Now what?'], menu: 'doubts', base: ['valorp', 'poder', 'hipotese'],
    plain: ['Você procurou a chave na gaveta e não achou. Isso não prova que a chave não existe: talvez a gaveta fosse a errada ou a luz estivesse fraca. Mas contar que procurou ali poupa o trabalho de quem vem depois.', 'You looked for the key in the drawer and did not find it. That does not prove the key does not exist: maybe it was the wrong drawer or the light was poor. But telling others you looked there saves them the work.'],
    doubts: [
      q('Posso esconder a hipótese que falhou?', 'Can I hide the hypothesis that failed?', 'Não. Se ela estava no plano, tem de aparecer no texto, com o número. Esconder faz o leitor acreditar que tudo deu certo e leva outros a repetir o caminho.', 'No. If it was in the plan, it has to appear in the text, with the number. Hiding it makes the reader believe everything worked and leads others to repeat the path.'),
      q('Troco de método até dar significativo?', 'Do I switch methods until it is significant?', 'Não. Cada tentativa é mais uma chance de a sorte produzir um “achado” falso. Escolha o método pela pergunta e pelos dados. Se testar outro, diga que testou e mostre os dois resultados.', 'No. Each attempt is one more chance for luck to produce a false “finding”. Choose the method by the question and the data. If you try another, say so and show both results.'),
      q('Não significativo quer dizer que não há efeito?', 'Does not significant mean there is no effect?', 'Não. Quer dizer que estes dados não bastam para afirmar que há. Veja o intervalo: se ele é largo, faltou precisão, e a amostra pode ser pequena; se é estreito e perto de zero, um efeito grande é improvável.', 'No. It means these data are not enough to claim there is one. See the interval: if it is wide, precision was lacking, and the sample may be small; if it is narrow and close to zero, a large effect is unlikely.', 'ic'),
      q('Posso tirar respondentes ou perguntas?', 'Can I remove respondents or questions?', 'Só por um motivo que valha para todos e não olhe o resultado: resposta sem atenção, caso impossível, pergunta com carga baixa. Diga quantos saíram e por quê, e mostre o resultado com e sem eles.', 'Only for a reason that applies to everyone and does not look at the result: careless answers, an impossible case, a question with a low loading. Say how many left and why, and show the result with and without them.', 'desatencao'),
      q('Como escrevo isso com honestidade?', 'How do I write this honestly?', 'Exemplo: “O efeito de A em B não foi significativo, e a hipótese não foi suportada. O intervalo inclui o zero.” Depois, na discussão, diga as explicações possíveis: amostra, medida, contexto ou teoria.', 'Example: “The effect of A on B was not significant, and the hypothesis was not supported. The interval includes zero.” Then, in the discussion, give the possible explanations: sample, measure, context or theory.', 'escrever'),
      q('O sinal veio ao contrário do esperado', 'The sign came out opposite to what I expected', 'Confira primeiro se há perguntas com a escala invertida e se duas origens são quase iguais (VIF alto): as duas coisas viram o sinal. Se estiver tudo certo, a hipótese não foi suportada, mesmo com valor-p baixo.', 'First check whether any questions have a reversed scale and whether two sources are almost the same (high VIF): both flip the sign. If everything is fine, the hypothesis was not supported, even with a low p value.', 'inverter'),
    ],
    see: corp(['achar uma hipótese que falhou', 'find a hypothesis that failed'], 'boot-paths', ['Procure a linha com valor-p acima de 0,05 e veja o intervalo dela: ele passa pelo zero. É assim que aparece uma hipótese não suportada, e ela continua na tabela.', 'Look for the row with a p value above 0.05 and see its interval: it crosses zero. That is how an unsupported hypothesis looks, and it stays in the table.'], { run: 'model:bootstrap' }),
  },
}
const comeDeep: Record<string, Deep> = {
  stata: {
    ask: ['Eu usava o Stata. Meus comandos servem?', 'I used Stata. Do my commands work?'], base: ['aparencia', 'importar', 'codigor'],
    doubts: [
      q('Posso rodar o meu do-file?', 'Can I run my do-file?', 'Copie as linhas e cole na linha de comando: o Mandu roda uma por uma e para na primeira que não conhece, dizendo por quê. Laços e macros do Stata não funcionam aqui.', 'Copy the lines and paste them in the command line: Mandu runs them one by one and stops at the first one it does not know, saying why. Stata loops and macros do not work here.'),
      q('Os números saem iguais aos do Stata?', 'Are the numbers the same as in Stata?', 'Nas contas iguais, sim: o teste t supõe variâncias iguais e a regressão de Cox usa Breslow, como lá. Quando o Mandu calcula de outro jeito, ele avisa ao lado do comando.', 'For the same calculations, yes: the t-test assumes equal variances and the Cox regression uses Breslow, as there. When Mandu calculates in another way, it says so next to the command.'),
      q('E se eu preferir os menus?', 'What if I prefer the menus?', 'O menu Estatísticas segue a ordem do Stata. Cada análise feita pelos menus aparece no histórico já escrita como comando.', 'The Statistics menu follows the order of Stata. Each analysis run from the menus appears in the history already written as a command.'),
    ],
    see: { does: ['explicar um resultado', 'explain an outcome'], example: 'sat', run: 'data:regression', look: ['Olhe os coeficientes e os valores-p: a tabela traz as mesmas colunas que você já lia no Stata.', 'Look at the coefficients and the p values: the table has the same columns you used to read in Stata.'] },
  },
  spss: {
    ask: ['Eu usava o SPSS. Onde fica tudo?', 'I used SPSS. Where is everything?'], base: ['aparencia', 'importar', 'codigor'],
    doubts: [
      q('O meu arquivo .sav abre aqui?', 'Does my .sav file open here?', 'Sim, pelo botão Importar. Os nomes das respostas e os códigos de resposta ausente vêm junto. O arquivo de resultados (.spv) e o de comandos (.sps) não abrem: refaça a análise a partir dos dados.', 'Yes, with the Import button. The answer names and the missing value codes come along. The output file (.spv) and the command file (.sps) do not open: redo the analysis from the data.'),
      q('Onde está o teste t? E a regressão?', 'Where is the t-test? And regression?', 'Na aparência SPSS-like, no menu Analisar: teste t e ANOVA em Comparar médias; regressão linear e logística em Regressão; alfa em Escala; análise fatorial em Redução de dimensão. Aqui uma janela só escolhe o teste pelas colunas que você marcar.', 'In the SPSS-like appearance, in the Analyze menu: t-test and ANOVA in Compare means; linear and logistic regression in Regression; alpha in Scale; factor analysis in Dimension reduction. Here a single window chooses the test from the columns you check.', 'qualteste'),
      q('Os números saem iguais?', 'Are the numbers the same?', 'Nas contas iguais, sim. Quando há mais de uma versão do teste, o padrão pode mudar: no teste t, o Mandu põe na frente o de Welch, que não supõe variação parecida, e mostra o de Student logo abaixo. Compare sempre a mesma linha.', 'For the same calculations, yes. When a test has more than one version, the default may differ: for the t-test, Mandu puts Welch first, which does not assume similar spread, and shows Student right below. Always compare the same row.', 'testet'),
    ],
    see: { does: ['comparar grupos', 'compare groups'], example: 'penguins', run: 'data:compare', look: ['Olhe primeiro as médias e, depois, a tabela do teste. É a mesma ordem que você já lia no SPSS.', 'Look at the means first and then at the test table. It is the same order you used to read in SPSS.'] },
  },
  smartpls: {
    ask: ['Eu usava o SmartPLS. O que muda?', 'I used SmartPLS. What changes?'], base: ['aparencia', 'conferir', 'pls'],
    doubts: [
      q('Onde está o botão PLS Algorithm?', 'Where is the PLS Algorithm button?', 'É o botão Calcular, no rodapé. O Bootstrapping e o PLSpredict ficam na seta ao lado dele. Na aparência SmartPLS-like os botões ficam grandes, no alto.', 'It is the Calculate button, in the footer. Bootstrapping and PLSpredict are in the arrow next to it. In the SmartPLS-like appearance the buttons are large, at the top.', 'calcular'),
      q('Por que o bootstrapping deu um pouco diferente?', 'Why did bootstrapping come out slightly different?', 'Cada programa sorteia outras subamostras, e por isso o valor t e o valor-p mudam um pouco. Cargas, caminhos e R² não dependem de sorteio e devem bater, com as mesmas opções.', 'Each program draws other subsamples, so the t value and the p value change a little. Loadings, paths and R² do not depend on drawing and should match, with the same options.', 'semente'),
      q('Meu projeto do SmartPLS abre aqui?', 'Does my SmartPLS project open here?', 'Não. Importe a mesma planilha e refaça o desenho: com nomes como SAT1, SAT2, SAT3, Montar a partir dos dados cria os constructos de uma vez.', 'No. Import the same spreadsheet and redo the drawing: with names like SAT1, SAT2, SAT3, Build from the data creates the constructs at once.', 'montar'),
    ],
    see: corp(['ver um modelo conhecido', 'see a familiar model'], 'paths', ['É o modelo de reputação de empresas, muito usado em livros de PLS-SEM. Compare os caminhos com os que você já viu em outro programa.', 'This is the corporate reputation model, widely used in PLS-SEM books. Compare the paths with those you have seen in another program.']),
  },
  rstudio: {
    ask: ['Eu usava o R. Onde escrevo código?', 'I used R. Where do I write code?'], base: ['codigor', 'rlocal', 'conferir'],
    doubts: [
      q('Meu script roda aqui?', 'Does my script run here?', 'Em geral, sim, se os pacotes existirem para o navegador. Envie a tabela e o script para a mesma tela e leia o arquivo só pelo nome, sem o caminho da pasta do seu computador.', 'Usually yes, if the packages exist for the browser. Upload the table and the script to the same screen and read the file by its name only, without the folder path of your computer.'),
      q('Preciso ter o R instalado?', 'Do I need R installed?', 'Não. O R abre dentro do navegador; na primeira vez ele baixa alguns megabytes. Só use o R do seu computador se um pacote não existir aqui.', 'No. R opens inside the browser; the first time it downloads some megabytes. Use the R on your computer only if a package does not exist here.', 'rlocal'),
    ],
  },
  codigor: {
    ask: ['O que é o código R?', 'What is the R code?'], base: ['conferir', 'rlocal', 'replicacao'],
    plain: ['É a receita da sua análise, escrita na língua do R, um programa livre de estatística. Quem tiver a receita e os mesmos ingredientes, que são os dados, chega ao mesmo bolo. Você não precisa saber ler para guardar e anexar.', 'It is the recipe of your analysis, written in the language of R, a free statistics program. Anyone with the recipe and the same ingredients, which are the data, gets the same cake. You do not need to be able to read it to save and attach it.'],
    doubts: [
      q('Preciso saber programar?', 'Do I need to know how to program?', 'Não. O código sai pronto do que você fez clicando. Ele serve para outra pessoa conferir e para você continuar no R, se quiser.', 'No. The code comes ready from what you did by clicking. It lets another person check and lets you go on in R if you want.'),
      q('Onde anexo isso no trabalho?', 'Where do I attach it in my paper?', 'No apêndice ou no material suplementar. Muitas revistas pedem. Junte a versão dos pacotes e, se puder, os dados.', 'In the appendix or the supplementary material. Many journals ask for it. Add the package versions and, if possible, the data.', 'replicacao'),
    ],
    see: corp(['ver o código de um modelo', 'see the code of a model'], 'paths', ['Estes são os caminhos já calculados. Clique em Abrir e veja, no código, as mesmas relações escritas uma por linha.', 'These are the paths already calculated. Click Open and see, in the code, the same relationships written one per line.']),
  },
  conferir: {
    ask: ['Posso confiar nos números?', 'Can I trust the numbers?'], base: ['codigor', 'smartpls'],
    doubts: [
      q('O que é o seminr?', 'What is seminr?', 'É um pacote livre do R para PLS-SEM, usado no livro aberto de Hair et al. (2021). Serve de segunda opinião: dois programas independentes chegando ao mesmo número.', 'It is a free R package for PLS-SEM, used in the open book by Hair et al. (2021). It works as a second opinion: two independent programs reaching the same number.'),
      q('Apareceu uma diferença. É erro?', 'A difference showed up. Is it an error?', 'Diferenças minúsculas, na casa dos milionésimos, são arredondamento. Se for maior, veja se a estimação escolhida existe no seminr: PLSc ordinal, robusto e pesos amostrais, por exemplo, não existem lá.', 'Tiny differences, in the millionths, are rounding. If larger, see whether the chosen estimation exists in seminr: ordinal PLSc, robust PLS and sampling weights, for example, do not exist there.', 'contato'),
    ],
  },
  rlocal: {
    ask: ['Uso o R do meu computador?', 'Do I use the R on my computer?'], base: ['codigor', 'demora'],
    doubts: [
      q('Fica mais rápido?', 'Is it faster?', 'Em geral não: o núcleo rápido do navegador costuma terminar antes, com os mesmos números. O R local serve para quem precisa de um pacote que não existe no navegador.', 'Usually not: the fast core in the browser tends to finish earlier, with the same numbers. Local R is for those who need a package that does not exist in the browser.'),
    ],
  },
}
const deliverDeep: Record<string, Deep> = {
  exportar: {
    ask: ['Como levo os resultados para o Word?', 'How do I take the results to Word?'], base: ['relatorioanalise', 'figura', 'replicacao'],
    doubts: [
      q('Word, figura ou pacote de replicação?', 'Word, figure or replication package?', 'Para escrever: Relatório em Word, com as tabelas que dá para editar. Para mostrar o modelo: Figura para revista. Para outra pessoa refazer tudo: Pacote ou Arquivo de replicação. Para guardar o seu trabalho: Projeto completo (.mandu).', 'To write: Report in Word, with tables you can edit. To show the model: Figure for a journal. For another person to redo everything: Replication package or file. To keep your work: Whole project (.mandu).', 'replicacao'),
      q('Como copio só uma tabela?', 'How do I copy a single table?', 'Exporte em Word ou Excel e copie de lá a tabela que interessa: ela já vem com título, colunas e notas, e dá para mudar a letra e as bordas.', 'Export to Word or Excel and copy the table you want from there: it already has title, columns and notes, and you can change font and borders.'),
      q('Preciso refazer se mudar os dados?', 'Do I redo it if the data change?', 'Sim. O documento é uma foto do momento em que foi salvo. Calcule e exporte de novo, e apague o antigo para não misturar números.', 'Yes. The document is a snapshot of the moment it was saved. Calculate and export again, and delete the old one so numbers do not get mixed.'),
    ],
    see: corp(['exportar um relatório', 'export a report'], 'summary', ['Com este relatório aberto, clique em Exportar, no alto, e escolha Relatório em Word. O arquivo vai para a pasta de downloads.', 'With this report open, click Export, at the top, and choose Report in Word. The file goes to the downloads folder.']),
  },
  relatorioanalise: {
    ask: ['O Mandu escreve o relatório por mim?', 'Does Mandu write the report for me?'], base: ['escrever', 'exportar', 'passos'],
    doubts: [
      q('Isso é inteligência artificial?', 'Is this artificial intelligence?', 'Não. São frases escritas antes, por gente, que se completam com os seus números. O mesmo resultado gera sempre o mesmo texto, e nada é enviado para fora.', 'No. They are sentences written beforehand, by people, completed with your numbers. The same result always gives the same text, and nothing is sent out.'),
      q('O que eu preciso completar?', 'What do I need to complete?', 'O objetivo do estudo, quem respondeu, como os dados foram coletados e por que as variáveis se relacionam. A janela pergunta os três primeiros; o último é a sua teoria.', 'The aim of the study, who answered, how the data were collected and why the variables are related. The window asks the first three; the last is your theory.', 'escrever'),
    ],
    see: corp(['abrir um relatório de análise', 'open an analysis report'], 'summary', ['Clique em Abrir para ver o texto pronto deste exemplo: a prévia aparece antes de baixar, e dá para copiar só um trecho.', 'Click Open to see the ready text of this example: the preview appears before downloading, and you can copy just a passage.']),
  },
  passos: {
    ask: ['Como mostro tudo o que eu fiz?', 'How do I show everything I did?'], base: ['relatorioanalise', 'versoes'],
    doubts: [
      q('Para que serve esse documento?', 'What is this document for?', 'Para provar o caminho: que arquivo entrou, que casos saíram, que opções foram usadas e em que ordem. Ajuda o orientador a conferir e ajuda você a lembrar, meses depois, por que tirou uma pergunta.', 'To prove the path: which file came in, which cases left, which options were used and in what order. It helps the advisor check and helps you remember, months later, why you removed a question.'),
      q('É como um diário de pesquisa?', 'Is it like a research diary?', 'Parecido. Como o diário de campo, ele registra as decisões no momento em que aconteceram. A diferença é que a ferramenta anota sozinha o que foi feito; o porquê ainda precisa ser escrito por você.', 'Similar. Like a field diary, it records decisions when they happen. The difference is that the tool notes by itself what was done; the why still has to be written by you.'),
    ],
  },
  replicacao: {
    ask: ['O que é um pacote de replicação?', 'What is a replication package?'], base: ['refazer', 'codigor', 'privacidade'],
    plain: ['É entregar o bolo junto com a receita e os ingredientes. Com os dados, o código e as instruções, outra pessoa chega aos mesmos números sem ter de perguntar nada a você.', 'It is handing over the cake with the recipe and the ingredients. With the data, the code and the instructions, another person gets the same numbers without having to ask you anything.'],
    doubts: [
      q('Posso publicar os dados das pessoas?', 'Can I publish people’s data?', 'Só se o termo de consentimento permitir. Tire nome, e-mail, telefone e tudo que identifique alguém; a combinação de cargo, idade e cidade às vezes também identifica. Na dúvida, pergunte ao comitê de ética.', 'Only if the consent form allows it. Remove name, e-mail, phone and anything that identifies someone; the combination of job, age and city sometimes identifies too. If in doubt, ask the ethics committee.', 'privacidade'),
      q('Qual a diferença para o arquivo de replicação?', 'How does it differ from the replication file?', 'O pacote (.zip) é para refazer no R. O arquivo (.mandu) é para refazer aqui mesmo, clicando, com a ferramenta comparando cada número.', 'The package (.zip) is for redoing it in R. The file (.mandu) is for redoing it right here, by clicking, with the tool comparing each number.', 'refazer'),
    ],
  },
  refazer: {
    ask: ['Como alguém refaz a minha análise aqui?', 'How can someone redo my analysis here?'], base: ['replicacao', 'salvar'],
    doubts: [
      q('E se algum número não bater?', 'What if a number does not match?', 'A ferramenta mostra qual e de quanto é a diferença. Os motivos comuns são opções ou sementes diferentes e dados alterados depois. O arquivo guarda as opções usadas justamente para evitar isso.', 'The tool shows which one and how large the difference is. Common reasons are different options or seeds and data changed afterwards. The file keeps the options used precisely to avoid that.', 'semente'),
    ],
  },
  citar: {
    ask: ['Como cito o Mandu?', 'How do I cite Mandu?'], base: ['escrever', 'sobre'],
    doubts: [
      q('Em que parte do texto eu cito?', 'In which part of the text do I cite it?', 'Na metodologia, na frase que diz como a análise foi feita, e na lista de referências. Exemplo: “As análises foram feitas no Mandu, versão 4.0 (LUSTOSA, 2026).”', 'In the methods, in the sentence that says how the analysis was done, and in the reference list. Example: “The analyses were carried out in Mandu, version 4.0 (Lustosa, 2026).”'),
      q('Preciso citar o método também?', 'Do I also need to cite the method?', 'Sim. O programa faz a conta, mas quem propôs o método e o limite foi outra pessoa. Cada tabela do relatório mostra a fonte, e aqui o botão “Qual é a fonte?” traz a referência inteira.', 'Yes. The program does the calculation, but someone else proposed the method and the cutoff. Each table of the report shows the source, and here the “What is the source?” button gives the full reference.'),
    ],
  },
  figura: {
    ask: ['Como baixo a figura do modelo?', 'How do I download the model figure?'], base: ['rotulos', 'organizar', 'exportar'],
    doubts: [
      q('SVG ou PNG?', 'SVG or PNG?', 'SVG não perde qualidade ao aumentar e pode ser editado; é a melhor escolha se a revista aceitar. PNG abre em qualquer lugar; use 300 dpi ou mais.', 'SVG keeps its quality when enlarged and can be edited; it is the best choice if the journal accepts it. PNG opens anywhere; use 300 dpi or more.'),
      q('A letra ficou pequena no artigo', 'The letters are too small in the paper', 'Em Figura para revista, escolha página inteira ou esconda os indicadores. Arrumar o desenho, com os constructos mais perto uns dos outros, também aumenta a letra.', 'In Figure for a journal, choose full page or hide the indicators. Arranging the drawing, with the constructs closer together, also makes the letters larger.', 'organizar'),
    ],
  },
}
const runDeep: Record<string, Deep> = {
  calcular: {
    ask: ['Como calculo o modelo?', 'How do I calculate the model?'], base: ['bloqueado', 'bootstrap', 'relatorio'],
    doubts: [
      q('Calculei. E agora?', 'I calculated it. Now what?', 'Leia o resumo, que diz o que atende e o que não atende. Depois rode o Bootstrapping: sem ele há coeficientes, mas ainda não dá para dizer que hipóteses foram suportadas.', 'Read the summary, which says what is met and what is not. Then run Bootstrapping: without it there are coefficients, but you cannot yet say which hypotheses were supported.', 'bootstrap'),
      q('Preciso calcular de novo quando mudo algo?', 'Do I calculate again when I change something?', 'Depois do primeiro cálculo, os coeficientes se refazem sozinhos a cada mudança no desenho. O bootstrapping e as outras análises demoradas saem da tela e precisam ser rodados de novo.', 'After the first calculation, the coefficients are redone by themselves with each change in the drawing. Bootstrapping and the other long analyses leave the screen and need to be run again.', 'sumiu'),
    ],
    see: corp(['calcular um modelo pronto', 'calculate a ready model'], 'paths', ['Cada número é a força de uma seta do desenho, quase sempre entre −1 e +1. Quanto mais longe de zero, mais forte.', 'Each number is the strength of an arrow in the drawing, almost always between −1 and +1. The farther from zero, the stronger.']),
  },
  bloqueado: {
    ask: ['Por que não calcula?', 'Why does it not calculate?'], base: ['conectar', 'desenhar', 'palavras'],
    doubts: [
      q('O que é um constructo sem indicador?', 'What is a construct without an indicator?', 'É uma elipse sem nenhuma pergunta dentro. Arraste para ela as colunas que medem o conceito, ou apague-a.', 'It is an ellipse with no question inside. Drag to it the columns that measure the concept, or delete it.', 'tirarindicador'),
      q('O que é um ciclo de setas?', 'What is a cycle of arrows?', 'É quando, seguindo as setas, você volta ao ponto de partida: A leva a B, e B leva a A. O PLS-SEM precisa de um começo e de um fim; escolha, pela teoria, qual seta fica.', 'It is when, following the arrows, you return to the starting point: A leads to B, and B leads to A. PLS-SEM needs a beginning and an end; choose, by theory, which arrow stays.'),
      q('A coluna é de texto. O que faço?', 'The column is text. What do I do?', 'Se são respostas como “Concordo”, transforme em números em Preparar os dados. Se é nome, curso ou cidade, ela não mede um conceito: use-a para comparar grupos.', 'If they are answers such as “Agree”, turn them into numbers in Prepare the data. If it is a name, course or city, it does not measure a concept: use it to compare groups.', 'palavras'),
    ],
  },
  sumiu: {
    ask: ['Por que o resultado sumiu?', 'Why did the result disappear?'], base: ['salvar', 'versoes', 'desfazer'],
    doubts: [
      q('Por que não deixa o resultado antigo?', 'Why not keep the old result?', 'Porque ele responderia a uma pergunta que não está mais na tela. Mostrar números de outro desenho levaria você a copiar o valor errado para o trabalho.', 'Because it would answer a question that is no longer on the screen. Showing numbers from another drawing would lead you to copy the wrong value into your paper.'),
      q('Como vejo o resultado de antes?', 'How do I see the earlier result?', 'Em Editar, Comparar versões: os caminhos, o R² e as cargas de cada cálculo ficam guardados, lado a lado com os de agora.', 'In Edit, Compare versions: the paths, the R² and the loadings of each calculation are kept, side by side with the current ones.', 'versoes'),
      q('Foi o projeto inteiro que sumiu', 'The whole project disappeared', 'Olhe Arquivo, Meus projetos, no mesmo navegador e no mesmo computador. Janela anônima e limpeza de dados do navegador apagam o que estava lá. Se você exportou um .mandu, abra-o em Importar.', 'Look in File, My projects, in the same browser and on the same computer. A private window and clearing browser data erase what was there. If you exported a .mandu file, open it with Import.', 'salvar'),
    ],
  },
  demora: {
    ask: ['Por que está demorando?', 'Why is it taking long?'], base: ['bootstrap', 'semente'],
    doubts: [
      q('Posso mexer em outra coisa enquanto isso?', 'Can I do something else meanwhile?', 'Pode usar outras abas e programas, mas não feche esta. No celular, deixe a tela ligada: com ela apagada, o sistema costuma pausar a conta.', 'You can use other tabs and programs, but do not close this one. On a phone, keep the screen on: with it off, the system usually pauses the calculation.'),
      q('1.000 subamostras servem?', 'Are 1,000 subsamples enough?', 'Para testar, sim. Para o resultado que vai ao trabalho, a recomendação é 10.000.', 'For testing, yes. For the result that goes into the paper, the recommendation is 10,000.', 'bootstrap'),
    ],
  },
  semente: {
    ask: ['O que é a semente?', 'What is the seed?'], base: ['bootstrap', 'replicacao'],
    plain: ['Imagine embaralhar cartas seguindo uma lista de movimentos anotada. Quem repetir a lista deixa o baralho na mesma ordem. A semente é o número dessa lista: o sorteio continua sendo sorteio, mas pode ser repetido.', 'Imagine shuffling cards following a written list of moves. Whoever repeats the list leaves the deck in the same order. The seed is the number of that list: the draw is still a draw, but it can be repeated.'],
    doubts: [
      q('Que número eu uso?', 'Which number do I use?', 'Qualquer um. O valor em si não melhora nem piora nada. Só não fique trocando até o valor-p agradar: escolha um antes e mantenha.', 'Any. The value itself makes nothing better or worse. Just do not keep changing it until the p value pleases you: choose one beforehand and keep it.', 'naodeu'),
      q('O resultado mudou com outra semente', 'The result changed with another seed', 'Se mudou pouco, é normal. Se um efeito deixou de ser significativo, ele está bem no limite: use 10.000 subamostras e, no texto, diga que a evidência é fraca.', 'If it changed little, it is normal. If an effect stopped being significant, it is right at the limit: use 10,000 subsamples and, in the text, say the evidence is weak.', 'ic'),
    ],
    see: corp(['rodar um sorteio', 'run a draw'], 'boot-paths', ['Veja o desvio-padrão de cada linha: é o quanto o coeficiente varia de um sorteio para outro. Com a mesma semente, estes números se repetem exatamente.', 'See the standard deviation in each row: it is how much the coefficient varies from one draw to another. With the same seed, these numbers repeat exactly.'], { run: 'model:bootstrap' }),
  },
  configurar: {
    ask: ['Preciso mudar as opções do cálculo?', 'Do I need to change the calculation options?'], base: ['plsc', 'ausentes', 'semente'],
    doubts: [
      q('O que é o esquema de ponderação?', 'What is the weighting scheme?', 'É como o algoritmo decide quanto cada constructo puxa os vizinhos durante a conta. Deixe em Caminhos, que é o recomendado; trocar quase nunca muda a conclusão.', 'It is how the algorithm decides how much each construct pulls its neighbors during the calculation. Leave it on Path, the recommended one; changing it rarely alters the conclusion.'),
      q('Por que há limite de iterações?', 'Why is there an iteration limit?', 'O PLS repete a conta até os pesos pararem de mudar. Em geral bastam poucas rodadas. Se ele chega ao máximo sem parar, há algo errado: perguntas repetidas ou amostra muito pequena.', 'PLS repeats the calculation until the weights stop changing. A few rounds are usually enough. If it reaches the maximum without stopping, something is wrong: repeated questions or a very small sample.'),
    ],
  },
  sinal: {
    ask: ['O que são o ✓, o ! e o ✕?', 'What are the ✓, the ! and the ✕?'], base: ['relatorio', 'naodeu'],
    plain: ['São como o semáforo. Verde: pode seguir. Amarelo: olhe antes de passar. Vermelho: pare e veja o que houve. O semáforo não diz se a viagem vale a pena; isso é com você.', 'They are like traffic lights. Green: go on. Yellow: look before you cross. Red: stop and see what happened. The traffic light does not say whether the trip is worth it; that is up to you.'],
    doubts: [
      q('Um ✕ invalida a pesquisa?', 'Does a ✕ invalidate the research?', 'Não. Ele aponta um valor fora do limite da fonte citada. Veja qual é, se atinge a conclusão principal e o que dá para fazer. Um ✕ em uma carga é bem menos grave que em um HTMT.', 'No. It points to a value outside the cutoff of the cited source. See which one it is, whether it affects the main conclusion and what can be done. A ✕ on a loading is much less serious than on an HTMT.', 'naodeu'),
      q('Há números sem sinal. Por quê?', 'Some numbers have no mark. Why?', 'Porque não existe um mínimo certo para eles. Um coeficiente de caminho ou um R² se lê comparando com outros estudos do tema, e não com uma linha de corte.', 'Because there is no right minimum for them. A path coefficient or an R² is read by comparing with other studies on the topic, not with a cutoff.', 'caminho'),
    ],
    see: corp(['ver os sinais', 'see the marks'], 'summary', ['Procure a tabela com as colunas “Atenção” e “Não atendem”: ela conta quantos sinais há em cada parte. Clique na parte que tiver algum.', 'Look for the table with the columns “Attention” and “Not met”: it counts how many marks there are in each part. Click the part that has any.'], { table: 1 }),
  },
  salvar: {
    ask: ['Onde está o meu projeto?', 'Where is my project?'], base: ['privacidade', 'versoes'],
    doubts: [
      q('Fechei a aba. Perdi tudo?', 'I closed the tab. Did I lose everything?', 'Não. Volte ao site no mesmo navegador: o projeto está em Arquivo, Meus projetos. Só se perde em janela anônima ou se os dados do navegador forem apagados.', 'No. Go back to the site in the same browser: the project is in File, My projects. It is lost only in a private window or if the browser data are cleared.'),
      q('Como mando para o meu orientador?', 'How do I send it to my advisor?', 'Exportar, Projeto completo (.mandu). Mande o arquivo; do outro lado, basta abrir o site e usar Importar. Ele leva os dados junto: confira se pode compartilhá-los.', 'Export, Whole project (.mandu). Send the file; on the other side, just open the site and use Import. It carries the data: check whether you may share them.', 'privacidade'),
      q('Duas pessoas podem editar juntas?', 'Can two people edit together?', 'Ao mesmo tempo, não: cada uma tem a sua cópia. Combinem quem mexe e passem o arquivo .mandu de uma para a outra.', 'Not at the same time: each has their own copy. Agree on who works on it and pass the .mandu file from one to the other.'),
    ],
  },
}
const drawDeep: Record<string, Deep> = {
  desenhar: {
    ask: ['Como desenho um constructo?', 'How do I draw a construct?'], base: ['constructo', 'conectar', 'montar'],
    doubts: [
      q('Arrastei e nada aconteceu', 'I dragged and nothing happened', 'Veja se a coluna é de números: as de texto não entram no desenho. Segure o clique sobre a pergunta, leve até a área do desenho e solte em um espaço vazio. Para juntar a um constructo que já existe, solte sobre a elipse.', 'See whether the column is numeric: text columns do not go into the drawing. Hold the click on the question, take it to the drawing area and drop it on an empty space. To add it to an existing construct, drop it on the ellipse.', 'palavras'),
      q('Que perguntas vão em cada constructo?', 'Which questions go in each construct?', 'As que medem a mesma ideia, como a escala que você usou foi pensada. Essa decisão vem da teoria e do questionário, e não do que dá número melhor.', 'Those that measure the same idea, as the scale you used was designed. This decision comes from theory and from the questionnaire, not from what gives a better number.', 'indicador'),
    ],
    see: corp(['ver um modelo desenhado', 'see a drawn model'], 'paths', ['Abra a aba Modelo: cada elipse é um conceito e os retângulos ao lado são as perguntas dele. Experimente arrastar uma elipse.', 'Open the Model tab: each ellipse is a concept and the rectangles beside it are its questions. Try dragging an ellipse.']),
  },
  conectar: {
    ask: ['Como ligo dois constructos?', 'How do I connect two constructs?'], base: ['hipotese', 'caminho', 'desenhar'],
    doubts: [
      q('Para que lado vai a seta?', 'Which way does the arrow go?', 'Do que influencia para o que é influenciado. Se a hipótese diz “a qualidade aumenta a satisfação”, a seta sai de qualidade e chega em satisfação.', 'From what influences to what is influenced. If the hypothesis says “quality increases satisfaction”, the arrow leaves quality and reaches satisfaction.', 'causaresultado'),
      q('Dá para escrever em vez de desenhar?', 'Can I type instead of drawing?', 'Sim. Na aba Hipóteses, no painel à direita, escreva “Qualidade -> Satisfação” com os nomes dos seus constructos. A seta aparece no desenho.', 'Yes. In the Hypotheses tab, in the panel on the right, type “Quality -> Satisfaction” with the names of your constructs. The arrow appears in the drawing.', 'modelotexto'),
    ],
  },
  montar: {
    ask: ['O Mandu monta o modelo para mim?', 'Can Mandu build the model for me?'], base: ['desenhar', 'conectar'],
    doubts: [
      q('E se os nomes não têm um começo igual?', 'What if the names do not share a beginning?', 'Ele não tem como adivinhar. Renomeie as colunas na planilha, como SAT1, SAT2, SAT3, ou arraste as perguntas para o desenho você mesmo.', 'It cannot guess. Rename the columns in the spreadsheet, such as SAT1, SAT2, SAT3, or drag the questions to the drawing yourself.', 'desenhar'),
      q('Ele escolhe as hipóteses?', 'Does it choose the hypotheses?', 'Não. Ele junta perguntas de nome parecido. As setas vêm da sua teoria, e nenhum programa sabe qual é ela.', 'No. It groups questions with similar names. The arrows come from your theory, and no program knows what it is.', 'hipotese'),
    ],
  },
  renomear: {
    ask: ['Como mudo o nome de um constructo?', 'How do I rename a construct?'], base: ['desenhar', 'rotulos'],
    doubts: [q('Mudar o nome altera o resultado?', 'Does renaming change the result?', 'Não. O nome é só etiqueta: muda no desenho, nas tabelas e nos textos, e os números continuam os mesmos.', 'No. The name is only a label: it changes in the drawing, the tables and the texts, and the numbers stay the same.')],
  },
  apagar: {
    ask: ['Como apago algo do desenho?', 'How do I delete something from the drawing?'], base: ['desfazer', 'tirarindicador'],
    doubts: [q('Posso apagar a seta que não deu significativa?', 'Can I delete the arrow that was not significant?', 'Se ela era uma hipótese, não. Deixe no modelo e relate. Apagar depois de ver o resultado muda os outros números e esconde um achado.', 'If it was a hypothesis, no. Leave it in the model and report it. Deleting it after seeing the result changes the other numbers and hides a finding.', 'naodeu')],
  },
  tirarindicador: {
    ask: ['Como tiro uma pergunta do constructo?', 'How do I remove a question from a construct?'], base: ['carga', 'desfazer'],
    doubts: [q('Quando vale a pena tirar?', 'When is it worth removing?', 'Quando a carga é baixa, tirar melhora a AVE ou a confiabilidade, e o conceito continua bem coberto sem ela. Tire uma por vez, olhe o que mudou e conte no texto.', 'When the loading is low, removing improves the AVE or reliability, and the concept is still well covered without it. Remove one at a time, see what changed and say so in the text.', 'carga')],
  },
  organizar: {
    ask: ['Como arrumo o desenho?', 'How do I tidy the drawing?'], base: ['figura', 'rotulos'],
    doubts: [q('Os indicadores cobrem as setas', 'The indicators cover the arrows', 'Clique com o botão direito no constructo e mude o lado dos indicadores, ou esconda-os. Causas à esquerda e resultados à direita deixam a leitura mais fácil.', 'Right-click the construct and change the side of the indicators, or hide them. Causes on the left and outcomes on the right make reading easier.', 'figura')],
  },
  rotulos: {
    ask: ['O que são os números no desenho?', 'What are the numbers on the drawing?'], base: ['caminho', 'r2', 'carga'],
    doubts: [
      q('O que são os asteriscos?', 'What are the asterisks?', 'Depois do bootstrapping, eles dizem o quanto o efeito é confiável. Um asterisco: valor-p abaixo de 5%; dois: abaixo de 1%; três: abaixo de um em mil. Sem asterisco: não significativo.', 'After bootstrapping, they say how reliable the effect is. One asterisk: p value below 5%; two: below 1%; three: below one in a thousand. No asterisk: not significant.', 'valorp'),
      q('Por que há uma seta mais clara?', 'Why is one arrow lighter?', 'É um caminho que não deu significativo no bootstrapping. Ele continua no desenho porque faz parte do que você testou.', 'It is a path that was not significant in bootstrapping. It stays in the drawing because it is part of what you tested.', 'naodeu'),
    ],
    see: corp(['ver os números no desenho', 'see the numbers on the drawing'], 'paths', ['Compare esta tabela com a aba Modelo: cada número daqui está em cima de uma seta de lá.', 'Compare this table with the Model tab: each number here is on an arrow there.']),
  },
  modelotexto: {
    ask: ['Dá para escrever o modelo?', 'Can I type the model?'], base: ['montar', 'codigor'],
    doubts: [q('Para que serve, se já há o desenho?', 'What is it for, if there is the drawing?', 'Para copiar um modelo de um artigo, mudar várias setas de uma vez ou colar em um e-mail. O desenho e o texto são a mesma coisa: mudou um, muda o outro.', 'To copy a model from a paper, change several arrows at once or paste it in an e-mail. The drawing and the text are the same thing: change one and the other changes.')],
  },
  versoes: {
    ask: ['Posso ter mais de um modelo?', 'Can I have more than one model?'], base: ['modelos', 'desfazer'],
    doubts: [
      q('Crio outro modelo ou mudo este?', 'Do I create another model or change this one?', 'Para testar uma ideia diferente, duplique na aba de baixo: o original fica intacto, e dá para comparar. Para corrigir um erro, mude este mesmo.', 'To test a different idea, duplicate it in the tab below: the original stays intact, and you can compare. To fix a mistake, change this one.', 'modelos'),
    ],
  },
  desfazer: {
    ask: ['Como desfaço o que fiz?', 'How do I undo what I did?'], base: ['versoes', 'apagar'],
    doubts: [q('Até onde dá para voltar?', 'How far back can I go?', 'Até as últimas 300 mudanças, enquanto o projeto está aberto. Para voltar mais, use Comparar versões e abra um cálculo antigo.', 'Up to the last 300 changes, while the project is open. To go further back, use Compare versions and open an old calculation.', 'versoes')],
  },
}
const dataToolDeep: Record<string, Deep> = {
  quantositens: {
    ask: ['Quantas perguntas por constructo?', 'How many questions per construct?'], base: ['indicador', 'itemunico'],
    plain: ['Uma pergunta só é como perguntar as horas a uma pessoa: se o relógio dela estiver errado, você erra junto. Com três ou quatro, o erro de uma some no meio das outras.', 'A single question is like asking one person the time: if their watch is wrong, so are you. With three or four, the error of one fades among the others.'],
    doubts: [q('Quanto mais perguntas, melhor?', 'The more questions, the better?', 'Até certo ponto. Muitas perguntas quase iguais cansam quem responde e não acrescentam nada. Use a escala validada inteira e evite inventar itens extras.', 'Up to a point. Many almost identical questions tire respondents and add nothing. Use the whole validated scale and avoid making up extra items.', 'desatencao')],
  },
  formula: {
    ask: ['Como crio uma coluna com uma conta?', 'How do I create a column with a calculation?'], base: ['juntar', 'trocarvalores'],
    doubts: [
      q('O que é escore z?', 'What is a z score?', 'É a nota dita em desvios-padrão: zero é a média, 1 é um desvio-padrão acima. Serve para comparar coisas medidas em unidades diferentes.', 'It is the score told in standard deviations: zero is the mean, 1 is one standard deviation above. It lets you compare things measured in different units.', 'dispersao'),
      q('A coluna nova se atualiza sozinha?', 'Does the new column update by itself?', 'Não. Ela é calculada uma vez, com os dados daquele momento. Se corrigir um valor depois, crie a coluna de novo.', 'No. It is calculated once, with the data of that moment. If you fix a value later, create the column again.'),
    ],
  },
  escores: {
    ask: ['O que é o escore de um constructo?', 'What is a construct score?'], base: ['constructo', 'juntar'],
    plain: ['É a nota final de cada pessoa naquele conceito. Em vez de cinco respostas sobre satisfação, um número só, em que as perguntas que medem melhor pesam mais.', 'It is the final grade of each person in that concept. Instead of five answers about satisfaction, a single number, in which the questions that measure better weigh more.'],
    doubts: [q('Uso o escore ou a média das perguntas?', 'Do I use the score or the mean of the questions?', 'Para continuar o que veio do modelo, o escore. Para apresentar a um público geral, a média das perguntas, que fica na escala do questionário e é mais fácil de explicar.', 'To continue what came from the model, the score. To present to a general audience, the mean of the questions, which stays on the questionnaire scale and is easier to explain.', 'juntar')],
  },
  editardado: {
    ask: ['Como corrijo um valor errado?', 'How do I fix a wrong value?'], base: ['substituir', 'atipicos'],
    doubts: [q('Posso mudar a resposta de alguém?', 'Can I change someone’s answer?', 'Só para corrigir erro de digitação que você consiga provar, como idade 330 no lugar de 33. Resposta estranha, mas possível, fica como está.', 'Only to fix a typing mistake you can prove, such as age 330 instead of 33. A strange but possible answer stays as it is.', 'atipicos')],
  },
  substituir: {
    ask: ['Como troco o arquivo de dados?', 'How do I replace the data file?'], base: ['importar', 'versoes'],
    doubts: [q('Chegaram mais respostas. Refaço tudo?', 'More answers arrived. Do I redo everything?', 'O desenho não. Baixe a planilha nova, com todas as respostas, e use Substituir dados. A ferramenta oferece repetir as correções e as colunas que você criou. Depois, Recalcular tudo refaz as análises. Falta só atualizar os números no seu texto.', 'Not the drawing. Download the new spreadsheet, with all the answers, and use Replace data. The tool offers to repeat the corrections and the columns you created. Then Recalculate all redoes the analyses. You only need to update the numbers in your text.', 'calcular')],
  },
}
const startToolDeep: Record<string, Deep> = {
  guiada: {
    ask: ['Por onde começo?', 'Where do I start?'], base: ['qualteste', 'importar', 'exemplos'],
    doubts: [
      q('Nunca fiz estatística. Dou conta?', 'I have never done statistics. Can I do it?', 'Dá. Comece por um exemplo pronto, só para ver onde cada coisa aparece. Depois volte com uma pergunta sua, de uma frase, e escolha a análise por ela.', 'Yes. Start with a ready example, just to see where each thing appears. Then come back with a question of yours, in one sentence, and choose the analysis from it.', 'estatistica'),
      q('E se eu escolher a análise errada?', 'What if I choose the wrong analysis?', 'Nada se estraga: os dados não mudam, e dá para apagar o resultado. O cuidado é não sair testando várias até uma dar certo.', 'Nothing breaks: the data do not change, and you can delete the result. Just do not try several until one works.', 'naodeu'),
      q('Ainda não tenho dados', 'I do not have data yet', 'Use os exemplos para aprender e a janela Tamanho da amostra para planejar quantas pessoas ouvir. Ela abre sem projeto.', 'Use the examples to learn and the Sample size window to plan how many people to survey. It opens without a project.', 'amostra'),
    ],
  },
  exemplos: {
    ask: ['Há exemplos prontos?', 'Are there ready examples?'], base: ['guiada', 'videos'],
    doubts: [
      q('Os dados dos exemplos são reais?', 'Are the example data real?', 'A maioria vem de estudos e livros publicados, com a fonte indicada no próprio exemplo. Alguns foram criados para ensinar, e isso também está escrito lá.', 'Most come from published studies and books, with the source shown in the example itself. Some were created for teaching, and that is stated there too.'),
      q('Abrir um exemplo apaga o meu projeto?', 'Does opening an example erase my project?', 'Não. O seu fica guardado em Meus projetos, e o botão Voltar ao meu projeto leva de volta à tela em que você estava.', 'No. Yours is kept in My projects, and the Back to my project button takes you back to the screen you were on.', 'salvar'),
    ],
  },
  oquefaz: {
    ask: ['O que o Mandu faz?', 'What does Mandu do?'], base: ['qualteste', 'exemplos', 'qualitativo'],
    doubts: [q('O que ele não faz?', 'What does it not do?', 'Não coleta respostas, não transcreve nem codifica entrevistas, não escreve a sua teoria e não diz se a sua pesquisa é boa. Ele faz a conta, diz o critério e mostra de onde ele veio.', 'It does not collect answers, transcribe or code interviews, write your theory or say whether your research is good. It does the calculation, states the criterion and shows where it came from.', 'entrevistas')],
  },
}
const aboutDeep: Record<string, Deep> = {
  privacidade: {
    ask: ['Meus dados ficam seguros?', 'Are my data safe?'], base: ['salvar', 'replicacao'],
    doubts: [
      q('Posso usar dados de saúde ou de empresa?', 'Can I use health or company data?', 'A conta acontece no seu aparelho, sem envio. Ainda assim, siga o que foi prometido a quem respondeu: tire os nomes, use um computador seu e proteja com senha. Cuidado também com o arquivo .mandu, que leva os dados dentro.', 'The calculation happens on your device, with nothing sent. Even so, follow what was promised to respondents: remove names, use your own computer and protect it with a password. Be careful with the .mandu file too, which carries the data inside.'),
      q('Uso um computador compartilhado', 'I use a shared computer', 'Quem abrir o mesmo navegador vê os projetos guardados nele. No fim, exporte o .mandu para um lugar seu e apague o projeto em Meus projetos.', 'Anyone who opens the same browser sees the projects kept in it. At the end, export the .mandu file to a place of yours and delete the project in My projects.', 'salvar'),
    ],
  },
  seminternet: {
    ask: ['Funciona sem internet?', 'Does it work without internet?'], base: ['instalar', 'privacidade'],
    doubts: [q('Como preparo para usar em campo?', 'How do I prepare to use it in the field?', 'Abra o site uma vez com internet, no mesmo navegador que vai levar, vá em Ajuda, Usar sem internet, e clique em Baixar. Quando aparecer “Pronto”, desligue a internet e abra um exemplo para conferir.', 'Open the site once with internet, in the same browser you will take, go to Help, Use without internet, and click Download. When “Ready” appears, turn off the internet and open an example to check.', 'instalar')],
  },
  instalar: {
    ask: ['Preciso instalar alguma coisa?', 'Do I need to install anything?'], base: ['seminternet', 'celular'],
    doubts: [q('O computador da universidade bloqueia instalação', 'The university computer blocks installation', 'Não é problema: basta um navegador atual e abrir o endereço do site. Nada precisa de senha de administrador.', 'Not a problem: an up-to-date browser and the site address are enough. Nothing needs an administrator password.')],
  },
  celular: {
    ask: ['Funciona no celular?', 'Does it work on a phone?'], base: ['salvar', 'seminternet'],
    doubts: [q('Comecei no celular. Continuo no computador?', 'I started on the phone. Can I go on at the computer?', 'Sim, mas o projeto não passa sozinho. No celular, use Exportar, Projeto completo (.mandu), mande o arquivo para você e abra no computador com Importar.', 'Yes, but the project does not move by itself. On the phone, use Export, Whole project (.mandu), send the file to yourself and open it on the computer with Import.', 'salvar')],
  },
  idioma: {
    ask: ['Dá para usar em inglês?', 'Can I use it in Portuguese?'], base: ['exportar', 'aparencia'],
    doubts: [q('Escrevo o artigo em outro idioma', 'I write my paper in another language', 'Mude o idioma antes de exportar: tabelas, texto e casas decimais saem no padrão da língua escolhida, com vírgula em português e ponto em inglês.', 'Change the language before exporting: tables, text and decimals follow the chosen language, with a comma in Portuguese and a point in English.', 'exportar')],
  },
  aparencia: {
    ask: ['Posso mudar a cara do Mandu?', 'Can I change how Mandu looks?'], base: ['spss', 'stata', 'smartpls', 'rstudio'],
    doubts: [q('Qual aparência eu escolho?', 'Which appearance do I choose?', 'Se você é novo nisso, fique na original, que foi feita para quem começa. Se já usou outro programa, escolha a parecida com ele: os menus estarão onde a sua mão procura.', 'If you are new to this, stay with the original, made for beginners. If you have used another program, choose the one that resembles it: the menus will be where your hand looks for them.')],
  },
  atalhos: {
    ask: ['Há atalhos do teclado?', 'Are there keyboard shortcuts?'], base: ['conectar', 'desfazer'],
    doubts: [q('E no Mac?', 'And on a Mac?', 'Use a tecla Command no lugar do Ctrl. As teclas de uma letra só, como C e N, funcionam do mesmo jeito.', 'Use the Command key instead of Ctrl. Single-letter keys, such as C and N, work the same way.')],
  },
  videos: {
    ask: ['Há vídeos ensinando?', 'Are there tutorial videos?'], base: ['guiada', 'exemplos'],
    doubts: [q('Prefiro ler a assistir', 'I would rather read than watch', 'Cada tema tem também o passo a passo escrito. Na tela em que você está, a tecla F1 abre o dela.', 'Each topic also has written steps. On the screen you are on, the F1 key opens its own.', 'guiada')],
  },
  sobre: {
    ask: ['Quem fez o Mandu? É de graça?', 'Who made Mandu? Is it free?'], base: ['citar', 'mandu'],
    doubts: [q('Posso usar no trabalho ou em aula?', 'Can I use it at work or in class?', 'Pode, sem pedir autorização nem pagar. Por ser software livre (GPL 3), também dá para copiar, estudar o código e distribuir, mantendo a mesma licença.', 'Yes, without asking permission or paying. As free software (GPL 3), you can also copy it, study the code and distribute it, keeping the same license.')],
  },
  mandu: {
    ask: ['Quem foi Mandu Ladino?', 'Who was Mandu Ladino?'], base: ['sobre'],
    doubts: [q('Por que dar o nome dele à ferramenta?', 'Why name the tool after him?', 'Como homenagem a um líder indígena do Nordeste cuja história é pouco conhecida fora da região, e para que mais gente pergunte quem ele foi.', 'As a tribute to an Indigenous leader from the Northeast of Brazil whose story is little known outside the region, and so that more people ask who he was.')],
  },
  contato: {
    ask: ['Achei um erro. A quem aviso?', 'I found an error. Whom do I tell?'], base: ['conferir', 'sobre'],
    doubts: [q('O que devo contar no aviso?', 'What should I say in the report?', 'Três coisas: o que você fez, o que esperava e o que apareceu. Uma foto da tela ajuda. Não mande dados de pessoas: se puder, repita o problema com um exemplo pronto.', 'Three things: what you did, what you expected and what appeared. A screenshot helps. Do not send people’s data: if you can, repeat the problem with a ready example.', 'privacidade')],
  },
  chat: {
    ask: ['Como este chat funciona?', 'How does this chat work?'], base: ['oquefaz', 'privacidade'],
    doubts: [
      q('Ele pode errar?', 'Can it make mistakes?', 'Pode entender mal a pergunta, e por isso diz sobre qual assunto está falando. Os números são copiados do relatório, sem conta nova, e cada limite traz a fonte para você conferir.', 'It can misunderstand the question, which is why it says which subject it is talking about. The numbers are copied from the report, with no new calculation, and each cutoff shows the source for you to check.'),
      q('Por que ele às vezes não sabe?', 'Why does it sometimes not know?', 'Porque só responde o que foi escrito e conferido antes. Tente com o nome da medida ou do teste, ou use o botão Outros assuntos.', 'Because it only answers what was written and checked beforehand. Try the name of the measure or test, or use the Other subjects button.'),
    ],
  },
}
export const toolDeep: Record<string, Deep> = { ...writeDeep, ...comeDeep, ...deliverDeep, ...runDeep, ...drawDeep, ...dataToolDeep, ...startToolDeep, ...aboutDeep }
