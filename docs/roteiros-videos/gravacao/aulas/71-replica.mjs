import fs from 'node:fs'
import { abre, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const roteiro = (t) => t.p.locator('aside.plan')
const linha = (t, l, c) => t.dialogo().locator('table.data tbody tr').nth(l).locator('th,td').nth(c)
const arquivo = (t) => `${t.TMP}/estudo-replicacao-${t.L('pt', 'en')}.mandu`
/** Salva o arquivo e o guarda, para abrir depois como quem o recebeu. */
const salva = async (t) => {
  const baixa = t.p.waitForEvent('download')
  await t.clica(t.botao(t.L('Salvar o arquivo', 'Save the file')))
  fs.mkdirSync(t.TMP, { recursive: true })
  await (await baixa).saveAs(arquivo(t))
}
const espera = (t) => t.corta(async () => { await t.seg(1.5); await t.p.locator('.job').waitFor({ state: 'detached', timeout: 90000 }); await roteiro(t).waitFor({ timeout: 90000 }); await t.p.locator('.toast').first().waitFor({ state: 'detached', timeout: 12000 }).catch(() => {}) })
export default {
  titulo: ['Refazer o estudo de outra pessoa', 'Redo another person’s study'],
  arquivo: ['refazer-um-estudo', 'redo-a-study'],
  exemplos: ['Reputação corporativa, modelo simples (n = 344)', 'Corporate reputation, simple model (n = 344)'],
  receitas: ['tela:replica'],
  antes: ['Vídeo 5', 'Video 5'],
  objetivo: ['Salvar um arquivo com os dados, o modelo e os cálculos do seu estudo, e refazer o estudo de outra pessoa conferindo cada número.', 'Save a file with the data, the model and the calculations of your study, and redo another person’s study checking each number.'],
  preparo: ['Página inicial aberta, sem projeto.', 'Home page open, with no project.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Você confia nesse número?', 'Do you trust that number?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['De onde saiu esse número?', 'Where did this number come from?'], ['Os dados estão com o autor', 'The author has the data'], ['As opções, em algum lugar do método', 'The options, somewhere in the methods section'], ['E a <strong>semente</strong>, ninguém anotou', 'And the <strong>seed</strong>, nobody wrote it down']),
      falas: [
        ['Você lê um artigo e quer conferir um resultado. Escreve para o autor e pede os dados.', 'You read a paper and want to check a result. You write to the author and ask for the data.', (t) => t.revela(1)],
        ['Depois tenta descobrir que opções foram usadas.', 'Then you try to find out which options were used.', (t) => t.revela(2)],
        ['E a semente dos sorteios? Ninguém anotou. O seu número sai parecido, mas nunca igual.', 'And the seed of the random draws? Nobody wrote it down. Your number comes out similar, but never the same.', (t) => t.revela(3)],
      ] },
    { nome: ['A receita com a foto do bolo', 'The recipe with the photo of the cake'], tela: ['cartão: o que vai no arquivo.', 'card: what goes in the file.'],
      cartao: (t) => tabela(t.L('O que vai no arquivo', 'What goes in the file'), t.L(['Na receita', 'No estudo'], ['In the recipe', 'In the study']), [[t.L('os ingredientes', 'the ingredients'), t.L('os dados e o modelo', 'the data and the model')], [t.L('o modo de fazer', 'the directions'), t.L('os cálculos, com as opções e as sementes', 'the calculations, with the options and the seeds')], [t.L('a foto do bolo pronto', 'the photo of the finished cake'), t.L('os números do autor, para comparar', 'the author’s numbers, to compare')]]),
      falas: [
        ['O arquivo de replicação resolve isso. Pense em uma receita. Ele leva os ingredientes: os dados e o modelo.', 'The replication file solves this. Think of a recipe. It carries the ingredients: the data and the model.', (t) => t.revela(1)],
        ['Leva o modo de fazer: cada cálculo, com as opções e as sementes.', 'It carries the directions: each calculation, with the options and the seeds.', (t) => t.revela(2)],
        ['E leva a foto do bolo: os números que o autor encontrou. Quem refaz compara com eles.', 'And it carries the photo of the cake: the numbers the author found. Whoever redoes it compares with them.', (t) => t.revela(3)],
      ] },
    usar([
      ['Ao <strong>entregar</strong> a tese ou o artigo', 'When <strong>submitting</strong> the thesis or paper', 'Use ao entregar a tese ou o artigo, para a banca ou o revisor conferir.', 'Use it when submitting the thesis or paper, so the committee or the reviewer can check.'],
      ['Em <strong>sala de aula</strong>', 'In the <strong>classroom</strong>', 'Use em aula: o professor manda o arquivo, e a turma refaz o estudo passo a passo.', 'Use it in class: the teacher sends the file, and the students redo the study step by step.'],
      ['Se os dados <strong>podem</strong> ser mostrados', 'If the data <strong>can</strong> be shown', 'Mas só se os dados podem ser mostrados. Eles vão dentro do arquivo.', 'But only if the data can be shown. They go inside the file.'],
    ]),
    { nome: ['Do lado de quem fez o estudo', 'On the side of who did the study'], tela: ['modelo simples, Calcular e Bootstrapping.', 'simple model, Calculate and Bootstrapping.'],
      falas: [
        ['Primeiro, sou o autor. Abro o modelo simples da reputação e calculo.', 'First, I am the author. I open the simple reputation model and calculate.', async (t) => { await t.exemplo(t.L('empresas (simples)', 'model (simple)')); await t.calcular() }],
        ['Depois faço o bootstrapping, para saber o que é significativo.', 'Then I run bootstrapping, to know what is significant.', (t) => t.bootstrap()],
        ['Pronto, o meu estudo tem dois cálculos.', 'Done, my study has two calculations.'],
      ] },
    { nome: ['Criar o arquivo', 'Create the file'], tela: ['Exportar, Arquivo de replicação; preencher e salvar.', 'Export, Replication file; fill in and save.'], segue: true,
      falas: [
        ['Em Exportar, escolho Arquivo de replicação.', 'In Export, I choose Replication file.', async (t) => { await t.clica(t.botao(t.L('Exportar', 'Export'))); await t.seg(0.5); await t.clica(t.p.getByRole('menuitem', { name: t.L(/Arquivo de replicação/, /Replication file/) })); await t.dialogo().waitFor() }],
        ['Leia este aviso com calma. Os dados vão junto. Nome, CPF, e-mail: nada disso pode estar nas colunas.', 'Read this notice carefully. The data go along. Name, ID number, email: none of that can be in the columns.', (t) => t.aponta(t.dialogo().locator('p.notice').first())],
        ['Escrevo quem assina o estudo.', 'I write who signs the study.', (t) => t.digita(t.p.getByLabel(t.L('Quem assina o estudo', 'Who signs the study')), 'Ana Souza')],
        ['Aqui embaixo estão os cálculos que eu fiz. Em cada um, posso deixar um recado. Neste, peço para olhar qual caminho não é significativo.', 'Down here are the calculations I did. In each one, I can leave a note. In this one, I ask to look at which path is not significant.', (t) => t.digita(t.p.getByLabel(t.L(/O que observar em Bootstrapping/, /What to look at in Bootstrapping/)), t.L('Veja qual caminho não é significativo.', 'See which path is not significant.'))],
        ['E salvo o arquivo.', 'And I save the file.', salva],
      ] },
    { nome: ['Do lado de quem recebe', 'On the side of who receives it'], tela: ['página inicial, Importar projeto; janela Refazer um estudo.', 'home page, Import project; Redo a study window.'],
      falas: [
        ['Agora troco de cadeira. Sou outra pessoa, em outro computador, e recebi esse arquivo. Clico em Importar projeto.', 'Now I switch chairs. I am another person, on another computer, and I received this file. I click Import project.', async (t) => { await t.corta(async () => { await t.limpa(); await t.inicio() }); const pede = t.p.waitForEvent('filechooser'); await t.clica(t.botao(t.L('Importar projeto (.mandu)', 'Import project (.mandu)'))); await (await pede).setFiles(arquivo(t)); await t.dialogo().waitFor() }],
        ['A janela conta de quem é o estudo, e que ele tem 344 casos.', 'The window tells whose study it is, and that it has 344 cases.', (t) => t.aponta(t.dialogo().locator('dl.replica-about'))],
        ['E mostra os dois passos, ainda por fazer.', 'And it shows the two steps, still to do.', (t) => t.aponta(linha(t, 0, 3), linha(t, 1, 3))],
        ['Posso executar tudo de uma vez, ou seguir passo a passo. Vou passo a passo.', 'I can run everything at once, or follow step by step. I will go step by step.', async (t) => { await t.clica(t.botao(t.L('Seguir passo a passo', 'Follow step by step'))); await espera(t) }],
      ] },
    { nome: ['Passo a passo', 'Step by step'], tela: ['roteiro da replicação no pé da tela; Bootstrapping.', 'replication roadmap at the foot of the screen; Bootstrapping.'], segue: true,
      falas: [
        ['O primeiro passo já foi: o modelo deu os mesmos números da autora. E aqui está o recado dela.', 'The first step is done: the model gave the same numbers as the author. And here is her note.', (t) => t.aponta(roteiro(t).locator('p').first())],
        ['Clico em Fazer o próximo. A janela já vem preenchida, com os mesmos 10.000 sorteios e a mesma semente, 123.', 'I click Do the next one. The window comes already filled in, with the same 10,000 draws and the same seed, 123.', async (t) => { await t.clica(roteiro(t).getByRole('button', { name: t.L('Fazer o próximo', 'Do the next one') })); await t.dialogo().waitFor(); await t.seg(0.5); await t.aponta(t.p.getByLabel(t.L(/Semente aleatória/, /Random seed/))) }],
        ['Iniciar.', 'Start.', async (t) => { await t.clica(t.dialogo().getByRole('button', { name: t.L('Iniciar', 'Start'), exact: true })); await espera(t) }],
      ] },
    { nome: ['A conferência', 'The check'], tela: ['Ver a conferência; janela Replicação concluída.', 'See the check; Replication finished window.'], segue: true,
      falas: [
        ['Pronto. Peço para ver a conferência.', 'Done. I ask to see the check.', async (t) => { await t.clica(roteiro(t).getByRole('button', { name: t.L('Ver a conferência', 'See the check') })); await t.dialogo().waitFor() }],
        ['Foram comparados 189 números no modelo, e 503 no bootstrapping.', 'It compared 189 numbers in the model, and 503 in bootstrapping.', (t) => t.aponta(linha(t, 0, 1), linha(t, 1, 1))],
        ['A maior diferença? 0. Todos iguais aos da autora.', 'The largest difference? 0. All the same as the author’s.', (t) => t.aponta(linha(t, 0, 2), linha(t, 1, 2))],
      ] },
    { nome: ['E se eu mudar alguma coisa?', 'What if I change something?'], tela: ['refazer o Bootstrapping com outra semente; opções mudadas.', 'redo Bootstrapping with another seed; options changed.'], segue: true,
      falas: [
        ['E se eu mudar alguma coisa? Refaço o bootstrapping com outra semente: 999.', 'What if I change something? I redo bootstrapping with another seed: 999.', async (t) => { await t.limpa(); await t.p.keyboard.press('Escape'); await t.dialogo().waitFor({ state: 'detached' }); await t.clica(roteiro(t).getByRole('button', { name: /Bootstrapping/ })); await t.dialogo().waitFor(); await t.seg(0.3); await t.digita(t.p.getByLabel(t.L(/Semente aleatória/, /Random seed/)), '999'); await t.clica(t.dialogo().getByRole('button', { name: t.L('Iniciar', 'Start'), exact: true })); await espera(t) }],
        ['A ferramenta não deixa passar. Ela avisa que as opções foram mudadas.', 'The tool does not let it pass. It warns that the options were changed.', async (t) => { await t.clica(roteiro(t).getByRole('button', { name: t.L('Ver a conferência', 'See the check') })); await t.dialogo().waitFor(); await t.aponta(linha(t, 1, 3)) }],
        ['Isso não é erro. É até um bom teste: com outra semente, a conclusão deve continuar a mesma.', 'That is not an error. It is even a good test: with another seed, the conclusion should stay the same.'],
      ] },
    { nome: ['Fica no relatório', 'It stays in the report'], tela: ['Ver no relatório; Conferência da replicação.', 'See in the report; Replication check.'], segue: true,
      falas: [
        ['Em Ver no relatório, a conferência vira uma seção, com a tabela pronta para copiar.', 'In See in the report, the check becomes a section, with the table ready to copy.', async (t) => { await t.clica(t.botao(t.L('Ver no relatório', 'See in the report'))); await t.p.locator('.report-body h1').waitFor(); await t.seg(0.4); await t.aponta(t.tab(0)) }],
        ['É a prova de que alguém refez as contas. Dá para anexar ao parecer, ou ao trabalho da disciplina.', 'It is evidence that someone redid the calculations. You can attach it to the review, or to the class assignment.'],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['cartão: refazer a conta e repetir a pesquisa.', 'card: redoing the calculation and repeating the study.'],
      cartao: abre(['Números iguais provam o quê?', 'What do equal numbers prove?'], ['Que a <strong>conta</strong> está certa', 'That the <strong>calculation</strong> is right'], ['Não que a <strong>conclusão</strong> vale para outras pessoas', 'Not that the <strong>conclusion</strong> holds for other people']),
      falas: [
        ['Números iguais mostram que a conta pode ser refeita. Ninguém digitou errado, ninguém escondeu uma opção.', 'Equal numbers show that the calculation can be redone. Nobody mistyped, nobody hid an option.', (t) => t.revela(1)],
        ['Mas os dados são os mesmos. Para saber se a conclusão vale para outras pessoas, é preciso coletar dados novos.', 'But the data are the same. To know whether the conclusion holds for other people, you need to collect new data.', (t) => t.revela(2)],
      ] },
    relatar([
      ['<strong>Onde</strong> está o arquivo', '<strong>Where</strong> the file is', 'No artigo, diga onde está o arquivo. Um repositório público, com endereço fixo, é o ideal.', 'In the paper, say where the file is. A public repository, with a permanent address, is ideal.'],
      ['A <strong>versão</strong> da ferramenta', 'The <strong>version</strong> of the tool', 'Diga a versão da ferramenta.', 'Say the version of the tool.'],
      ['As <strong>sementes</strong> dos sorteios', 'The <strong>seeds</strong> of the random draws', 'E as sementes, que também estão no arquivo.', 'And the seeds, which are also in the file.'],
    ]),
    enganos([
      ['Publicar dados que <strong>identificam</strong> pessoas', 'Publishing data that <strong>identify</strong> people', 'Erro grave: publicar dados que identificam pessoas. Confira coluna por coluna antes de salvar.', 'A serious mistake: publishing data that identify people. Check column by column before saving.'],
      ['Mudar os dados <strong>depois</strong> de salvar', 'Changing the data <strong>after</strong> saving', 'Outro: mudar os dados ou o modelo e esquecer de salvar o arquivo de novo.', 'Another: changing the data or the model and forgetting to save the file again.'],
    ]),
    guardar([
      ['Dados, modelo, opções e números, <strong>em um arquivo</strong>', 'Data, model, options and numbers, <strong>in one file</strong>', 'Para guardar. Dados, modelo, opções e números vão em um arquivo só.', 'To remember. Data, model, options and numbers go in a single file.'],
      ['Quem recebe refaz e <strong>compara</strong>', 'Whoever receives it redoes and <strong>compares</strong>', 'Quem recebe refaz tudo, e a ferramenta compara cada número.', 'Whoever receives it redoes everything, and the tool compares each number.'],
      ['Conta certa não é <strong>conclusão certa</strong>', 'A right calculation is not a <strong>right conclusion</strong>', 'E lembre: conta certa ainda não é conclusão certa.', 'And remember: a right calculation is not yet a right conclusion.'],
    ]),
  ],
  fora: { 999: 'semente digitada na aula', 123: 'semente padrão, dentro do campo da janela' },
  artigo: ['Os dados, o modelo e os cálculos deste estudo, com as opções e as sementes, estão em um arquivo de replicação disponível em [endereço]. O arquivo pode ser aberto na ferramenta, que refaz cada cálculo e compara os números com os relatados aqui.', 'The data, the model and the calculations of this study, with the options and the seeds, are in a replication file available at [address]. The file can be opened in the tool, which redoes each calculation and compares the numbers with those reported here.'],
  erros: [
    ['Publicar o arquivo com colunas que identificam pessoas.', 'Publishing the file with columns that identify people.'],
    ['Salvar o arquivo antes da última mudança no modelo.', 'Saving the file before the last change in the model.'],
    ['Tratar números iguais como prova de que a conclusão vale para outras amostras.', 'Treating equal numbers as proof that the conclusion holds for other samples.'],
    ['Chamar de erro uma diferença que vem de uma opção mudada.', 'Calling an error a difference that comes from a changed option.'],
  ],
  convite: ['Agora é com você. Pause o vídeo e experimente, com um estudo seu ou com o mesmo exemplo.', 'Now it is your turn. Pause the video and try it, with a study of yours or with the same example.'],
  exercicio: ['Salve o arquivo de um estudo seu, abra em outro computador e execute tudo de uma vez. Todos os passos saem iguais?', 'Save the file of a study of yours, open it on another computer and run everything at once. Do all the steps come out the same?'],
}
