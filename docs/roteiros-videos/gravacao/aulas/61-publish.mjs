import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const exporta = async (t, item) => { await t.limpa(); await t.clica(t.p.getByRole('button', { name: t.L('Exportar', 'Export'), exact: true }).first()); await t.seg(0.6); if (item) await t.clica(t.p.getByRole('menuitem', { name: item })) }
const lista = (t) => t.clica(t.secao(t.L('Lista para', 'Checklist')))
const fecha = async (t) => { await t.limpa(); if (await t.dialogo().count()) { await t.p.keyboard.press('Escape'); await t.dialogo().waitFor({ state: 'detached' }) } }
const linha = (t, k) => t.tab(0).locator('tbody tr').nth(k)
export default {
  titulo: ['Preparar a entrega do trabalho', 'Prepare the submission'],
  arquivo: ['preparar-a-entrega', 'prepare-the-submission'],
  exemplos: ['Reputação corporativa, modelo simples (n = 344)', 'Corporate reputation, simple model (n = 344)'],
  receitas: ['tela:corp'],
  antes: ['Vídeos 4 a 6', 'Videos 4 to 6'],
  objetivo: ['Usar a lista para revisores, tirar a figura no padrão da revista, baixar o relatório escrito e montar o pacote que permite repetir a análise.', 'Use the checklist for reviewers, produce the figure to the journal’s standard, download the written report and build the package that lets others repeat the analysis.'],
  preparo: ['Página inicial aberta, sem projeto. Os arquivos baixados vão para uma pasta temporária.', 'Home page open, with no project. The downloaded files go to a temporary folder.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Antes de apertar enviar', 'Before pressing send'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Antes de apertar “enviar”', 'Before pressing “send”'], ['O revisor abre o arquivo e pergunta: <strong>e o HTMT?</strong>', 'The reviewer opens the file and asks: <strong>what about HTMT?</strong>'], ['Você perde <strong>três meses</strong> por uma tabela', 'You lose <strong>three months</strong> over one table']),
      falas: [
        ['Você envia o artigo. O revisor abre e pergunta: e o HTMT? E o tamanho da amostra?', 'You submit the paper. The reviewer opens it and asks: what about HTMT? And the sample size?', (t) => t.revela(1)],
        ['O texto volta, e você perde três meses por uma tabela que já estava pronta.', 'The paper comes back, and you lose three months over a table that was already done.', (t) => t.revela(2)],
        ['Dá para conferir antes, em cinco minutos.', 'You can check it beforehand, in five minutes.'],
      ] },
    { nome: ['Três leitores', 'Three readers'], tela: ['cartão com três leitores e o que cada um quer.', 'card with three readers and what each one wants.'],
      cartao: (t) => tabela(t.L('Três leitores, três necessidades', 'Three readers, three needs'), t.L(['Quem', 'O que quer'], ['Who', 'What they want']), [[t.L('O revisor', 'The reviewer'), t.L('saber se nada falta', 'to know nothing is missing')], [t.L('O leitor', 'The reader'), t.L('entender a figura e o texto', 'to understand the figure and the text')], [t.L('Outro pesquisador', 'Another researcher'), t.L('repetir a sua conta', 'to repeat your calculation')]]),
      falas: [
        ['Pense em três leitores. O revisor quer saber se não falta nada.', 'Think of three readers. The reviewer wants to know nothing is missing.', (t) => t.revela(1)],
        ['O leitor quer entender a figura e o texto.', 'The reader wants to understand the figure and the text.', (t) => t.revela(2)],
        ['E outro pesquisador quer repetir a sua conta e chegar ao mesmo número. Vamos servir os três.', 'And another researcher wants to repeat your calculation and reach the same number. Let us serve all three.', (t) => t.revela(3)],
      ] },
    usar([
      ['Quando o modelo está <strong>decidido</strong>', 'When the model is <strong>settled</strong>', 'Faça isso quando o modelo já estiver decidido.', 'Do this when the model is already settled.'],
      ['Antes de enviar a <strong>revista, banca ou orientador</strong>', 'Before sending it to a <strong>journal, committee or advisor</strong>', 'E antes de enviar para a revista, para a banca ou para o orientador.', 'And before sending it to the journal, the committee or your advisor.'],
    ]),
    { nome: ['A lista do revisor', 'The reviewer’s checklist'], tela: ['Relatório, Lista para revisores.', 'Report, Checklist for reviewers.'],
      falas: [
        ['Abri o modelo simples da reputação e calculei. No fim do relatório está a Lista para revisores.', 'I opened the simple reputation model and calculated. At the end of the report is the Checklist for reviewers.', async (t) => { await t.corta(async () => { await t.exemplo(t.L('empresas (simples)', 'model (simple)')); await t.calcular() }); await t.seg(0.5); await lista(t) }],
        ['Cada linha é uma coisa que um revisor costuma procurar. Estas já estão feitas.', 'Each row is something a reviewer usually looks for. These are already done.', (t) => t.aponta(...[0, 1, 2, 3].map((k) => linha(t, k).locator('th,td').nth(1)))],
        ['E o aviso diz o que falta: a significância dos caminhos, o tipo de mediação e o poder preditivo.', 'And the notice says what is missing: the significance of the paths, the type of mediation and the predictive power.', (t) => t.conselho(0)],
      ] },
    { nome: ['Completar o que falta', 'Complete what is missing'], tela: ['rodar bootstrapping e PLSpredict; a lista de novo.', 'run bootstrapping and PLSpredict; the checklist again.'], segue: true,
      falas: [
        ['São duas contas: o bootstrapping e o PLSpredict. Rodo as duas, e volto para a lista.', 'It takes two calculations: bootstrapping and PLSpredict. I run both, and go back to the checklist.', (t) => t.corta(async () => {
          await t.limpa()
          for (const nome of [/^Bootstrapping/, /^PLSpredict/]) { await t.p.getByRole('menuitem', { name: t.L('Calcular', 'Calculate'), exact: true }).click(); await t.p.getByRole('menuitem', { name: nome }).click(); await t.botao(t.L('Iniciar', 'Start'), { exact: true }).click(); await t.dialogo().waitFor({ state: 'detached' }); await t.seg(1.5); await t.p.locator('.job').waitFor({ state: 'detached', timeout: 100000 }); await t.seg(0.6) }
          await t.secao(t.L('Lista para', 'Checklist')).click(); await t.seg(0.5)
        })],
        ['Agora estas linhas também aparecem como feitas.', 'Now these rows also show as done.', (t) => t.aponta(...[6, 9, 10].map((k) => linha(t, k).locator('th,td').nth(1)))],
        ['O que ficou opcional são provas extras de robustez. Boas de ter, mas ninguém exige todas.', 'What stayed optional are extra robustness checks. Good to have, but nobody demands all of them.', (t) => t.aponta(linha(t, 11).locator('th,td').nth(1))],
        ['Um cuidado: a lista vê os números, e não o seu texto. A teoria por trás de cada seta é com você.', 'One caution: the checklist sees the numbers, not your text. The theory behind each arrow is up to you.', (t) => t.conselho(-1)],
      ] },
    { nome: ['A figura que a revista pede', 'The figure the journal asks for'], tela: ['Exportar, Figura para revista.', 'Export, Figure for a journal.'], segue: true,
      falas: [
        ['Agora a figura. Em Exportar, Figura para revista.', 'Now the figure. In Export, Figure for a journal.', async (t) => { await exporta(t, t.L(/Figura para revista/, /Figure for a journal/)); await t.dialogo().waitFor() }],
        ['Ela já vem em preto e branco, com 17 centímetros de largura e 300 dpi. É o que a maioria das revistas pede.', 'It comes in black and white, 17 centimeters wide and at 300 dpi. That is what most journals ask for.', (t) => t.aponta(t.campo(0), t.campo(2), t.campo(3))],
        ['Print de tela não serve. Impresso, ele fica borrado.', 'A screenshot will not do. In print, it comes out blurred.'],
      ] },
    { nome: ['Se a coluna é estreita', 'If the column is narrow'], tela: ['largura de uma coluna e indicadores escondidos.', 'one-column width and hidden indicators.'], segue: true,
      falas: [
        ['Se a revista usa duas colunas, escolha uma coluna. A largura cai pela metade.', 'If the journal uses two columns, choose one column. The width is cut in half.', (t) => t.escolhe(t.campo(2).locator('select'), 'one')],
        ['Para as letras não sumirem, esconda os indicadores. As cargas já estão na tabela.', 'So that the letters do not vanish, hide the indicators. The loadings are already in the table.', (t) => t.clica(t.dialogo().locator('label.check input'))],
        ['SVG é para quem vai editar a figura depois. PNG é para enviar.', 'SVG is for editing the figure later. PNG is for sending.', (t) => t.aponta(t.dialogo().locator('footer button, .button').filter({ hasText: 'SVG' }).last(), t.dialogo().locator('footer button, .button').filter({ hasText: 'PNG' }).last())],
      ] },
    { nome: ['O texto já escrito', 'The text already written'], tela: ['Exportar, Relatório de análise.', 'Export, Analysis report.'], segue: true,
      falas: [
        ['Em Exportar, Relatório de análise, sai o texto pronto, em Word, PDF ou ODT.', 'In Export, Analysis report, you get the finished text, in Word, PDF or ODT.', async (t) => { await t.corta(() => fecha(t)); await exporta(t, t.L(/Relatório de análise/, /Analysis report/)); await t.dialogo().waitFor(); await t.seg(0.6) }],
        ['Ele descreve os dados, o método e os resultados, com as tabelas numeradas e as referências.', 'It describes the data, the method and the results, with numbered tables and references.', (t) => t.aponta(t.dialogo().getByText(t.L('1.1 Dados e amostra', '1.1 Data and sample')).first())],
        ['O que ele não faz é dizer o que os números significam para a sua área. Essa parte é a sua contribuição.', 'What it does not do is say what the numbers mean for your field. That part is your contribution.'],
      ] },
    { nome: ['O pacote de replicação', 'The replication package'], tela: ['menu Exportar, Pacote de replicação.', 'Export menu, Replication package.'], segue: true,
      falas: [
        ['Por fim, o Pacote de replicação. Um clique, e sai um arquivo zip.', 'Finally, the Replication package. One click, and out comes a zip file.', async (t) => { await t.corta(() => fecha(t)); await exporta(t); const i = t.p.getByRole('menuitem', { name: t.L(/Pacote de replicação/, /Replication package/) }); await t.aponta(i); await t.seg(1); await t.limpa(); await i.click() }],
      ] },
    { nome: ['O que vai dentro', 'What goes inside'], tela: ['cartão com os seis arquivos.', 'card with the six files.'],
      cartao: (t) => tabela(t.L('Dentro do pacote', 'Inside the package'), t.L(['Arquivo', 'Para quê'], ['File', 'What for']), [[t.L('LEIA-ME.txt', 'README.txt'), t.L('explica como repetir', 'explains how to repeat it')], [t.L('dados.csv', 'mydata.csv'), t.L('as respostas usadas', 'the answers used')], [t.L('modelo.R', 'model.R'), t.L('a mesma conta, no R', 'the same calculation, in R')], [t.L('relatorio.html, resultados.json', 'report.html, results.json'), t.L('todas as tabelas', 'all the tables')], [t.L('projeto.mandu', 'project.mandu'), t.L('o projeto inteiro, para abrir aqui', 'the whole project, to open here')]]),
      falas: [
        ['Dentro vai um leia-me, que explica como repetir.', 'Inside goes a readme, which explains how to repeat it.', (t) => t.revela(1)],
        ['Os dados usados.', 'The data used.', (t) => t.revela(2)],
        ['O código em R, para quem não usa esta ferramenta fazer a mesma conta.', 'The R code, so that someone who does not use this tool can do the same calculation.', (t) => t.revela(3)],
        ['Todas as tabelas, para ler e para o computador.', 'All the tables, for people and for computers.', (t) => t.revela(4)],
        ['E o projeto inteiro, que abre aqui do jeito que você deixou.', 'And the whole project, which opens here just as you left it.', (t) => t.revela(5)],
      ] },
    { nome: ['Pode publicar os dados?', 'May you publish the data?'], tela: ['cartão com três perguntas.', 'card with three questions.'],
      cartao: abre(['Pode publicar os dados?', 'May you publish the data?'], ['Alguém pode ser <strong>reconhecido</strong>?', 'Can someone be <strong>recognized</strong>?'], ['O termo de <strong>consentimento</strong> permite?', 'Does the <strong>consent</strong> form allow it?'], ['O <strong>comitê de ética</strong> autorizou?', 'Did the <strong>ethics committee</strong> authorize it?']),
      falas: [
        ['Pare antes de publicar esse zip. Alguém pode ser reconhecido? Idade, cargo e cidade juntos já entregam uma pessoa.', 'Stop before publishing that zip. Can someone be recognized? Age, job and city together already give a person away.', (t) => t.revela(1)],
        ['O termo que as pessoas assinaram permite divulgar?', 'Does the form that people signed allow release?', (t) => t.revela(2)],
        ['E o comitê de ética autorizou? Se a resposta for não, tire os dados e publique o resto. O código sozinho já ajuda.', 'And did the ethics committee authorize it? If the answer is no, take out the data and publish the rest. The code alone already helps.', (t) => t.revela(3)],
      ] },
    relatar([
      ['O <strong>programa e a versão</strong> usados', 'The <strong>software and version</strong> used', 'No artigo, diga o programa e a versão. O relatório já traz a frase.', 'In the paper, say the software and the version. The report already has the sentence.'],
      ['<strong>Onde</strong> estão os dados e o código', '<strong>Where</strong> the data and the code are', 'Diga onde estão os dados e o código. Ou por que não estão.', 'Say where the data and the code are. Or why they are not available.'],
    ]),
    enganos([
      ['Mandar <strong>print de tela</strong> como figura', 'Sending a <strong>screenshot</strong> as a figure', 'Erro comum: mandar um print de tela como figura.', 'A common mistake: sending a screenshot as a figure.'],
      ['Copiar o relatório <strong>sem ler</strong>', 'Copying the report <strong>without reading it</strong>', 'Outro: copiar o relatório sem ler. A banca vai perguntar, e quem responde é você.', 'Another: copying the report without reading it. The committee will ask, and you are the one who answers.'],
    ]),
    guardar([
      ['A <strong>lista</strong> mostra o que falta', 'The <strong>checklist</strong> shows what is missing', 'Para guardar. A lista mostra o que falta.', 'To remember. The checklist shows what is missing.'],
      ['Figura com <strong>300 dpi</strong>', 'Figure at <strong>300 dpi</strong>', 'A figura sai com 300 dpi.', 'The figure comes out at 300 dpi.'],
      ['O pacote deixa os outros <strong>conferirem</strong>', 'The package lets others <strong>check</strong>', 'E o pacote deixa os outros conferirem. Mas só com autorização para os dados.', 'And the package lets others check. But only with authorization for the data.'],
    ]),
  ],
  fora: {},
  artigo: ['As análises foram feitas no Mandu, versão 4.0. O código em R, os resultados e as instruções para repetir a análise estão no material suplementar; os dados podem ser solicitados aos autores, conforme o termo de consentimento.', 'The analyses were run in Mandu, version 4.0. The R code, the results and the instructions to repeat the analysis are in the supplementary material; the data can be requested from the authors, according to the consent form.'],
  erros: [
    ['Enviar a figura como print de tela.', 'Submitting the figure as a screenshot.'],
    ['Publicar os dados sem autorização ou com pessoas identificáveis.', 'Publishing the data without authorization or with identifiable people.'],
    ['Copiar o relatório sem ler nem interpretar.', 'Copying the report without reading or interpreting it.'],
    ['Não informar o programa e a versão.', 'Not stating the software and the version.'],
  ],
  exercicio: ['Abra a lista para revisores do seu projeto. Quais linhas ainda dizem falta?', 'Open the checklist for reviewers in your project. Which rows still say missing?'],
}
