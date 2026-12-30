import { abre, enganos, guardar, usar } from '../cartoes.mjs'
const csv = new URL('../../material/pesquisa-de-satisfacao.csv', import.meta.url)
const b = (t, pt, en) => t.dialogo().getByRole('button', { name: t.L(pt, en) })
const proxima = (t) => t.clica(b(t, 'Próxima decisão', 'Next decision'))
const planilha = [['Pesquisa de satisfação dos alunos 2026', '', '', ''], ['E-mail', 'Idade', 'Curso', 'Gosto do curso'], ['aluno001@…', '34 anos', 'Medicina', 'Nem concordo nem discordo'], ['aluno009@…', '39 anos', 'Direito', 'Concordo parcialmemte'], ['aluno018@…', 'dezenove', 'Medicina', 'Concordo totalmente'], ['aluno024@…', '37 anos', 'Dirieto', 'Concordo parcialmente']]
export default {
  titulo: ['Arrumar os dados', 'Tidy the data'],
  arquivo: ['arrumar-os-dados', 'clean-table'],
  exemplos: ['`material/pesquisa-de-satisfacao.csv`, planilha inventada com 120 respostas', '`material/pesquisa-de-satisfacao.csv`, a made-up spreadsheet with 120 answers'],
  objetivo: ['Importar uma planilha bagunçada, decidir o que a ferramenta deixou em dúvida e chegar a uma tabela pronta para analisar.', 'Import a messy spreadsheet, decide what the tool left in doubt and reach a table ready to analyze.'],
  preparo: ['Página inicial aberta, sem projeto.', 'Home page open, with no project.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A planilha bagunçada', 'The messy spreadsheet'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Sua planilha chegou bagunçada?', 'Did your spreadsheet arrive messy?'], ['Respostas em palavras, erros de digitação, linhas repetidas', 'Answers in words, typos, repeated rows'], ['Vamos arrumar tudo <strong>com alguns cliques</strong>', 'Let us tidy it all <strong>with a few clicks</strong>']),
      falas: [
        ['Sua planilha chegou bagunçada? Calma, isso acontece com todo mundo.', 'Did your spreadsheet arrive messy? Relax, it happens to everyone.', (t) => t.revela(1)],
        ['Hoje eu vou mostrar como arrumar tudo com alguns cliques, sem fórmula e sem sair do Mandu.', 'Today I will show how to tidy it all with a few clicks, with no formulas and without leaving Mandu.', (t) => t.revela(2)],
      ] },
    { nome: ['O que há de errado', 'What is wrong'], tela: ['cartão com um pedaço da planilha.', 'card with a piece of the spreadsheet.'],
      cartao: (t) => `<h1>${t.L('O que há de errado aqui?', 'What is wrong here?')}</h1><table class="v-plan"><tbody>${planilha.map((r) => `<tr>${r.map((c) => `<td>${c || '&nbsp;'}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
      falas: [
        ['Esta é uma pesquisa inventada, com 120 respostas. Veja os problemas.', 'This is a made-up survey, with 120 answers. Look at the problems.'],
        ['Tem um título em cima da tabela.', 'There is a title above the table.', (t) => t.aponta(t.p.locator('.v-plan tr').nth(0))],
        ['A idade veio com a palavra anos, e alguém escreveu dezenove por extenso.', 'Age came with the word anos, years, and someone wrote nineteen in full.', (t) => t.aponta(t.p.locator('.v-plan tr').nth(2).locator('td').nth(1), t.p.locator('.v-plan tr').nth(4).locator('td').nth(1))],
        ['E há erros de digitação, no curso e na resposta.', 'And there are typos, in the course and in the answer.', (t) => t.aponta(t.p.locator('.v-plan tr').nth(5).locator('td').nth(2), t.p.locator('.v-plan tr').nth(3).locator('td').nth(3))],
      ] },
    usar([
      ['A planilha do <strong>formulário</strong>, do jeito que veio', 'The <strong>form</strong> spreadsheet, just as it came', 'Use com a planilha do seu formulário, do jeito que ela veio.', 'Use it with the spreadsheet from your form, just as it came.'],
      ['O arquivo original <strong>não muda</strong>', 'The original file <strong>does not change</strong>', 'E pode mexer sem medo. O arquivo original não muda.', 'And feel free to try things. The original file does not change.'],
    ]),
    { nome: ['Abrir o arquivo', 'Open the file'], tela: ['janela Importar dados, com o arquivo escolhido.', 'Import data window, with the file chosen.'],
      falas: [
        ['Clico em Usar meus dados, e escolho o arquivo.', 'I click Use my data, and choose the file.', async (t) => { await t.clica(t.botao(t.L('Usar meus dados', 'Use my data')).first()); await t.seg(0.8); await t.aponta(t.p.locator('.dropzone')) }],
        ['A ferramenta leu tudo e já deixou o título de fora.', 'The tool read everything and already left the title out.', async (t) => { await t.limpa(); await t.p.getByTestId('data-file').setInputFiles(csv.pathname); await t.dialogo().locator('.tidy').waitFor(); await t.seg(0.3); await t.aponta(t.dialogo().locator('p.notice').first()) }],
        ['Do lado esquerdo, ela separa o que precisa de você. São só 4 decisões.', 'On the left, it sets apart what needs you. There are only 4 decisions.', (t) => t.aponta(t.dialogo().getByText(t.L(/^Precisa de você/, /^Needs you/)).first())],
      ] },
    { nome: ['Palavras viram números', 'Words become numbers'], tela: ['escala de 5 pontos reconhecida.', '5-point scale recognized.'], segue: true,
      falas: [
        ['Ela percebeu que três perguntas usam a mesma escala, de discordo totalmente a concordo totalmente.', 'It noticed that three questions use the same scale, from strongly disagree to strongly agree.', (t) => t.aponta(t.dialogo().locator('.points'))],
        ['Cada resposta já ganhou o seu número, de 1 a 5. Você só confere a ordem.', 'Each answer already got its number, from 1 to 5. You only check the order.'],
        ['Este aviso amarelo é a primeira dúvida. Alguém trocou uma letra em concordo parcialmente.', 'This yellow notice is the first doubt. Someone got one letter wrong in partly agree.', (t) => t.aponta(t.dialogo().locator('.doubts').first())],
        ['Um clique, e a resposta vai para o lugar certo.', 'One click, and the answer goes to the right place.', (t) => t.clica(b(t, 'É “Concordo parcialmente” (4)', 'It is “Concordo parcialmente” (4)'))],
      ] },
    { nome: ['Tirar o ponto do meio?', 'Remove the middle point?'], tela: ['aviso antes de tirar o ponto 3.', 'warning before removing point 3.'], segue: true,
      falas: [
        ['Muita gente pergunta se pode tirar o ponto do meio. Pode, mas veja o preço antes.', 'Many people ask if they can remove the middle point. You can, but look at the cost first.', (t) => t.clica(b(t, 'Tirar o ponto 3', 'Remove point 3'))],
        ['Aqui, 100 das 360 respostas ficariam em branco. São 28%. É muita coisa.', 'Here, 100 of the 360 answers would become blank. That is 28%. It is a lot.', (t) => t.aponta(t.dialogo().getByRole('alert'))],
        ['Ficar no meio também é uma opinião. Por isso, eu mantenho o ponto.', 'Staying in the middle is also an opinion. So I keep the point.', (t) => t.clica(b(t, 'Manter o ponto', 'Keep the point'))],
      ] },
    { nome: ['A idade', 'Age'], tela: ['coluna Idade, com a resposta por extenso.', 'Idade column, with the answer written in full.'], segue: true,
      falas: [
        ['Próxima decisão. A idade já perdeu a palavra anos e virou número.', 'Next decision. Age already lost the word anos and became a number.', async (t) => { await proxima(t); await t.seg(0.4); await t.aponta(t.dialogo().locator('.tidy table').first()) }],
        ['Faltou só quem escreveu dezenove. A ferramenta sugere 19, e eu confirmo.', 'Only the person who wrote nineteen was missing. The tool suggests 19, and I confirm.', async (t) => { await t.aponta(t.dialogo().locator('.doubts').first()); await t.seg(2.2); await t.clica(b(t, 'É 19', 'It is 19')) }],
      ] },
    { nome: ['O curso', 'The course'], tela: ['coluna Curso, com respostas quase iguais.', 'Curso column, with nearly equal answers.'], segue: true,
      falas: [
        ['Agora, o curso. Direito apareceu escrito de dois jeitos. Sem arrumar, seriam dois grupos diferentes.', 'Now, the course. Direito, law, appeared written in two ways. Left alone, they would be two different groups.', async (t) => { await proxima(t); await t.seg(0.4); await t.aponta(t.dialogo().locator('.doubts').first()) }],
        ['Confirmo que é Direito, e os dois viram um só.', 'I confirm it is Direito, and the two become one.', (t) => t.clica(b(t, 'É “Direito”', 'It is “Direito”'))],
      ] },
    { nome: ['Quem respondeu duas vezes', 'Who answered twice'], tela: ['Respostas repetidas.', 'Repeated answers.'], segue: true,
      falas: [
        ['Por último, o mesmo e-mail respondeu duas vezes. Uma pessoa não pode contar por duas.', 'Last, the same e-mail answered twice. One person cannot count as two.', async (t) => { await proxima(t); await t.seg(0.4); await t.aponta(t.dialogo().getByLabel(t.L('Usar só a primeira de cada', 'Use only the first of each')).locator('xpath=..')) }],
        ['Marco para usar só a primeira resposta de cada um.', 'I choose to use only the first answer of each one.', (t) => t.clica(t.dialogo().getByLabel(t.L('Usar só a primeira de cada', 'Use only the first of each')))],
      ] },
    { nome: ['A tabela limpa', 'The clean table'], tela: ['prévia, depois a tela Dados.', 'preview, then the Data screen.'], segue: true,
      falas: [
        ['Pronto, nenhuma dúvida sobrou. Aqui eu vejo como a tabela vai ficar.', 'Done, no doubt is left. Here I see how the table will look.', (t) => t.clica(b(t, 'Como a tabela vai ficar', 'How the table will look'))],
        ['Clico em Importar. As perguntas entraram como números, prontas para a conta.', 'I click Import. The questions came in as numbers, ready to calculate.', async (t) => { await t.clica(t.dialogo().getByRole('button', { name: t.L('Importar', 'Import'), exact: true })); await t.p.locator('.page-head').waitFor(); await t.seg(0.5); await t.aponta(t.p.locator('table.data tbody tr').filter({ hasText: 'Gosto do curso' }).first()) }],
        ['O e-mail ficou de fora sozinho, porque é dado pessoal. Nenhuma análise precisa dele.', 'The e-mail was left out on its own, because it is personal data. No analysis needs it.', (t) => t.limpa()],
      ] },
    { nome: ['O diário', 'The diary'], tela: ['tela Dados, Preparo feito aberto.', 'Data screen, Preparation done open.'], segue: true,
      falas: [
        ['E tudo o que você decidiu fica anotado em Preparo feito.', 'And everything you decided is written down in Preparation done.', async (t) => { await t.clica(t.p.locator('details.more > summary').first()); await t.seg(0.5); await t.aponta(t.p.locator('details.more ol, details.more ul').first()) }],
        ['Na hora de escrever o método, é só consultar esta lista.', 'When you write the method section, just look at this list.'],
      ] },
    enganos([
      ['Tirar o ponto do meio <strong>só para forçar</strong> um lado', 'Removing the middle point <strong>just to force</strong> a side', 'Dois erros comuns. O primeiro é tirar o ponto do meio só para forçar um lado.', 'Two common mistakes. The first is removing the middle point just to force a side.'],
      ['Arrumar e <strong>não contar</strong> no artigo', 'Tidying and <strong>not telling</strong> it in the paper', 'O segundo é arrumar os dados e não contar no artigo.', 'The second is tidying the data and not telling it in the paper.'],
    ]),
    guardar([
      ['Olhe primeiro o que <strong>precisa de você</strong>', 'Look first at what <strong>needs you</strong>', 'Para guardar. Olhe primeiro o que precisa de você.', 'To remember. Look first at what needs you.'],
      ['Na dúvida, <strong>leia o aviso</strong> antes de clicar', 'In doubt, <strong>read the notice</strong> before clicking', 'Na dúvida, leia o aviso antes de clicar.', 'In doubt, read the notice before clicking.'],
      ['Tudo pode ser <strong>desfeito</strong>', 'Everything can be <strong>undone</strong>', 'E fique tranquilo, porque tudo pode ser desfeito.', 'And do not worry, because everything can be undone.'],
    ]),
  ],
  fora: { 120: 'casos da planilha', 100: 'aviso da janela', 360: 'aviso da janela', 28: 'aviso da janela', 19: 'aviso da janela' },
  artigo: ['A planilha tinha 120 respostas. Uma foi excluída por repetir o e-mail de outro participante (n = 119). As respostas em palavras foram convertidas em números de 1 a 5, na ordem da escala, e três erros de digitação ou de formato foram corrigidos.', 'The spreadsheet had 120 answers. One was excluded for repeating the e-mail of another participant (n = 119). The answers in words were converted into numbers from 1 to 5, in the order of the scale, and three typing or format errors were corrected.'],
  erros: [
    ['Tirar o ponto do meio só para forçar as pessoas a escolher um lado.', 'Removing the middle point just to force people to pick a side.'],
    ['Deixar o mesmo grupo escrito de dois jeitos.', 'Leaving the same group written in two ways.'],
    ['Arrumar os dados e não contar no método.', 'Tidying the data and not telling it in the method.'],
  ],
  convite: ['Agora é com você. Pause o vídeo e experimente, com a sua própria planilha.', 'Now it is your turn. Pause the video and try it, with your own spreadsheet.'],
  exercicio: ['Veja a lista do que precisa de você. Quantas decisões apareceram?', 'Look at the list of what needs you. How many decisions appeared?'],
}
