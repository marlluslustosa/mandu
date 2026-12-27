import { abre, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const area = (t) => t.p.locator('textarea')
/** Seleciona um trecho do texto, como quem arrasta o mouse, e digita outro no lugar. */
const troca = async (t, de, para) => {
  await t.limpa(); await t.clica(area(t)); await t.seg(0.2)
  await area(t).evaluate((e, de) => { const i = e.value.lastIndexOf(de); if (i < 0) throw new Error(`sem “${de}”`); e.focus(); e.setSelectionRange(i, i + de.length) }, de)
  await t.seg(0.6); await t.p.keyboard.type(para, { delay: 45 }); await t.seg(0.3)
}
const aviso = (t) => t.dialogo().locator('.notice').first()
const abreTexto = async (t) => { await t.menu(t.L('Editar', 'Edit'), t.L(/Modelo em texto/, /Model as text/)); await area(t).waitFor(); await t.seg(0.4) }
export default {
  titulo: ['Escrever o modelo em texto', 'Write the model as text'],
  arquivo: ['modelo-em-texto', 'model-as-text'],
  exemplos: ['Reputação corporativa, modelo simples', 'Corporate reputation, simple model'],
  receitas: ['tela:corp'],
  antes: ['Vídeo 3', 'Video 3'],
  objetivo: ['Ler e escrever o modelo com quatro símbolos, corrigir a linha que o aviso aponta e mudar muita coisa de uma vez.', 'Read and write the model with four symbols, fix the line the notice points to and change many things at once.'],
  preparo: ['Página inicial aberta, sem projeto.', 'Home page open, with no project.'],
  prepara: async () => {},
  cenas: [
    { nome: ['O desenho tem uma receita', 'The drawing has a recipe'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O desenho tem uma receita', 'The drawing has a recipe'], ['Arrastar é ótimo para <strong>dez</strong> perguntas', 'Dragging is great for <strong>ten</strong> questions'], ['E para <strong>oitenta</strong>?', 'And for <strong>eighty</strong>?']),
      falas: [
        ['Desenhar arrastando é ótimo. Com dez perguntas, você termina em um minuto.', 'Drawing by dragging is great. With ten questions, you finish in a minute.', (t) => t.revela(1)],
        ['E com oitenta perguntas? Ou quando o orientador pede para trocar cinco caminhos de uma vez?', 'And with eighty questions? Or when your advisor asks you to change five paths at once?', (t) => t.revela(2)],
        ['Todo desenho pode ser escrito em poucas linhas. É como a receita do bolo: dá para copiar, corrigir e mandar para um colega.', 'Every drawing can be written in a few lines. It is like the recipe of the cake: you can copy it, fix it and send it to a colleague.'],
      ] },
    { nome: ['Quatro símbolos', 'Four symbols'], tela: ['cartão com os símbolos.', 'card with the symbols.'],
      cartao: (t) => tabela(t.L('Quatro símbolos, e só', 'Four symbols, and that is it'), t.L(['Você escreve', 'Quer dizer'], ['You write', 'It means']), [['A =~ a1 + a2', t.L('A é medido por a1 e a2, como sintomas', 'A is measured by a1 and a2, as symptoms')], ['B &lt;~ b1 + b2', t.L('B é feito de b1 e b2, como ingredientes', 'B is made of b1 and b2, as ingredients')], ['C ~ A + B', t.L('A e B explicam C', 'A and B explain C')], ['A:B', t.L('B muda a força do efeito de A', 'B changes the strength of the effect of A')]]),
      falas: [
        ['São quatro símbolos. Igual e til quer dizer é medido por. É o conceito com sintomas, o reflexivo.', 'There are four symbols. Equals and tilde means is measured by. That is the concept with symptoms, the reflective one.', (t) => t.revela(1)],
        ['Menor e til é o contrário: o conceito é feito desses ingredientes. É o formativo.', 'Less than and tilde is the opposite: the concept is made of these ingredients. That is the formative one.', (t) => t.revela(2)],
        ['O til sozinho quer dizer é explicado por. Repare: o resultado vem antes, à esquerda.', 'Tilde alone means is explained by. Notice: the outcome comes first, on the left.', (t) => t.revela(3)],
        ['E os dois pontos fazem a moderação.', 'And the colon makes the moderation.', (t) => t.revela(4)],
      ] },
    usar([
      ['Modelos <strong>grandes</strong>', '<strong>Large</strong> models', 'Use em modelos grandes, com muitas perguntas.', 'Use it for large models, with many questions.'],
      ['Quem vem do <strong>R</strong>, com o lavaan', 'If you come from <strong>R</strong>, with lavaan', 'Use se você vem do R. É quase a mesma escrita do pacote lavaan.', 'Use it if you come from R. It is almost the same writing as the lavaan package.'],
      ['Se prefere <strong>arrastar</strong>, continue', 'If you prefer <strong>dragging</strong>, keep doing it', 'E, se você prefere arrastar, continue arrastando. O resultado é o mesmo.', 'And, if you prefer dragging, keep dragging. The result is the same.'],
    ]),
    { nome: ['Ler o que já está desenhado', 'Read what is already drawn'], tela: ['Editar, Modelo em texto.', 'Edit, Model as text.'],
      falas: [
        ['Abro o modelo simples da reputação. Em Editar, Modelo em texto.', 'I open the simple reputation model. In Edit, Model as text.', async (t) => { await t.corta(() => t.exemplo(t.L('empresas (simples)', 'model (simple)'))); await t.seg(0.8); await abreTexto(t) }],
        ['A receita do desenho já está escrita. Em cima, a mensuração: competência é medida por três perguntas.', 'The recipe of the drawing is already written. At the top, the measurement: competence is measured by three questions.', (t) => t.aponta(area(t))],
        ['Embaixo, os caminhos: satisfação é explicada por competência e simpatia.', 'Below, the paths: satisfaction is explained by competence and likeability.'],
        ['E aqui a conferência: 4 constructos e 5 caminhos.', 'And here the check: 4 constructs and 5 paths.', (t) => t.aponta(aviso(t))],
      ] },
    { nome: ['Errar sem medo', 'Make mistakes without fear'], tela: ['nome de coluna errado e o aviso da linha.', 'wrong column name and the notice of the line.'], segue: true,
      falas: [
        ['Erro de propósito. Troco like 1 por lik 1, sem o e.', 'I make a mistake on purpose. I change like 1 to lik 1, without the e.', (t) => troca(t, 'like_1', 'lik_1')],
        ['Na hora, o aviso: linha 3, não há essa coluna nos dados. Ele diz a linha e o problema.', 'Right away, the notice: line 3, there is no such column in the data. It tells you the line and the problem.', (t) => t.aponta(aviso(t))],
        ['Enquanto houver aviso, o botão de atualizar fica apagado. Não dá para estragar o desenho.', 'While there is a notice, the update button stays off. You cannot spoil the drawing.', (t) => t.aponta(t.dialogo().locator('.button.primary').last())],
        ['Conserto o nome, e o aviso some.', 'I fix the name, and the notice goes away.', (t) => troca(t, 'lik_1', 'like_1')],
      ] },
    { nome: ['Tirar um caminho', 'Remove a path'], tela: ['texto sem COMP na última linha.', 'text without COMP in the last line.'], segue: true,
      falas: [
        ['Agora uma mudança de verdade. Na última linha, tiro a competência da explicação da lealdade.', 'Now a real change. In the last line, I take competence out of the explanation of loyalty.', (t) => troca(t, 'CUSL ~ COMP + LIKE + CUSA', 'CUSL ~ LIKE + CUSA')],
        ['A conta passa a 4 caminhos. Atualizar o desenho.', 'The count becomes 4 paths. Update the drawing.', async (t) => { await t.aponta(aviso(t)); await t.seg(1); await t.clica(t.dialogo().locator('.button.primary').last()); await t.dialogo().waitFor({ state: 'detached' }) }],
        ['A seta sumiu, e o resto ficou onde estava. O texto muda o modelo, e não a arrumação da tela.', 'The arrow is gone, and the rest stayed where it was. The text changes the model, not the layout of the screen.', async (t) => { await t.pronto(); await t.aponta(t.elipse('COMP')) }],
      ] },
    { nome: ['Pôr uma moderação', 'Add a moderation'], tela: ['texto com a moderação e o desenho atualizado.', 'text with the moderation and the updated drawing.'], segue: true,
      falas: [
        ['Mais uma. A satisfação pesa menos na lealdade de quem já gosta muito da empresa? Isso é uma moderação.', 'One more. Does satisfaction weigh less on the loyalty of those who already like the company a lot? That is a moderation.', (t) => abreTexto(t)],
        ['No fim da linha da lealdade, acrescento satisfação, dois pontos, simpatia.', 'At the end of the loyalty line, I add satisfaction, colon, likeability.', (t) => troca(t, 'CUSL ~ LIKE + CUSA', 'CUSL ~ LIKE + CUSA + CUSA:LIKE')],
        ['Atualizo, e a moderação aparece no desenho. Uma palavra a mais, sem arrastar nada.', 'I update, and the moderation shows up in the drawing. One more word, without dragging anything.', async (t) => { await t.clica(t.dialogo().locator('.button.primary').last()); await t.dialogo().waitFor({ state: 'detached' }); await t.pronto() }],
      ] },
    { nome: ['Arrependeu?', 'Changed your mind?'], tela: ['Editar, Desfazer.', 'Edit, Undo.'], segue: true,
      falas: [
        ['Não gostou? Editar, Desfazer. A moderação sai.', 'Did not like it? Edit, Undo. The moderation goes away.', (t) => t.menu(t.L('Editar', 'Edit'), t.L(/^Desfazer/, /^Undo/))],
        ['O texto e o desenho são a mesma coisa, vista de dois jeitos. Mexa no que for mais fácil na hora.', 'The text and the drawing are the same thing, seen in two ways. Change whichever is easier at the moment.'],
      ] },
    { nome: ['Um atalho para começar do zero', 'A shortcut to start from scratch'], tela: ['cartão com o passo a passo.', 'card with the step by step.'],
      cartao: abre(['Um atalho para modelos grandes', 'A shortcut for large models'], ['1. Escreva em um arquivo comum, com calma', '1. Write it in a plain file, without hurry'], ['2. Cole na janela', '2. Paste it into the window'], ['3. Deixe a ferramenta <strong>organizar</strong> o desenho', '3. Let the tool <strong>arrange</strong> the drawing']),
      falas: [
        ['Para um modelo grande, eu faço assim. Escrevo em um arquivo comum, com calma, olhando o questionário.', 'For a large model, this is what I do. I write it in a plain file, without hurry, looking at the questionnaire.', (t) => t.revela(1)],
        ['Depois colo na janela e corrijo o que o aviso apontar.', 'Then I paste it into the window and fix whatever the notice points to.', (t) => t.revela(2)],
        ['E, no menu Editar, uso Organizar automaticamente. O desenho sai arrumado.', 'And, in the Edit menu, I use Arrange automatically. The drawing comes out tidy.', (t) => t.revela(3)],
      ] },
    relatar([
      ['O texto do modelo cabe no <strong>apêndice</strong>', 'The model text fits in the <strong>appendix</strong>', 'No artigo, o texto do modelo pode ir no apêndice. São poucas linhas.', 'In the paper, the model text can go in the appendix. It is just a few lines.'],
      ['Com ele, outra pessoa <strong>refaz o seu modelo</strong>', 'With it, someone else can <strong>redo your model</strong>', 'Com ele, qualquer pessoa refaz o seu modelo sem adivinhar a figura.', 'With it, anyone can redo your model without guessing from the figure.'],
    ]),
    enganos([
      ['Escrever o caminho <strong>ao contrário</strong>', 'Writing the path <strong>the wrong way round</strong>', 'Erro comum: escrever o caminho ao contrário. O resultado vem sempre à esquerda do til.', 'A common mistake: writing the path the wrong way round. The outcome always goes on the left of the tilde.'],
      ['Usar =~ para um conceito de <strong>ingredientes</strong>', 'Using =~ for a concept made of <strong>ingredients</strong>', 'Outro: usar igual e til em tudo. Se o conceito é feito de ingredientes, o símbolo é menor e til.', 'Another: using equals and tilde for everything. If the concept is made of ingredients, the symbol is less than and tilde.'],
    ]),
    guardar([
      ['O desenho e o texto são <strong>o mesmo modelo</strong>', 'The drawing and the text are <strong>the same model</strong>', 'Para guardar. O desenho e o texto são o mesmo modelo.', 'To remember. The drawing and the text are the same model.'],
      ['Resultado à <strong>esquerda</strong>, causas à direita', 'Outcome on the <strong>left</strong>, causes on the right', 'O resultado fica à esquerda, e as causas à direita.', 'The outcome goes on the left, and the causes on the right.'],
      ['O aviso diz a <strong>linha</strong> do erro', 'The notice tells the <strong>line</strong> of the mistake', 'E, se errar, o aviso diz a linha.', 'And, if you make a mistake, the notice tells you the line.'],
    ]),
  ],
  fora: {},
  artigo: ['A especificação completa do modelo, na sintaxe do lavaan, está no Apêndice A.', 'The full specification of the model, in lavaan syntax, is in Appendix A.'],
  erros: [
    ['Inverter o resultado e a causa em volta do til.', 'Swapping the outcome and the cause around the tilde.'],
    ['Usar =~ para um constructo formativo.', 'Using =~ for a formative construct.'],
    ['Pôr A:B sem ter A e B na mesma linha.', 'Adding A:B without having A and B in the same line.'],
    ['Escrever o nome da coluna diferente do que está nos dados.', 'Writing the column name differently from the data.'],
  ],
  exercicio: ['Escreva no papel o seu modelo com os quatro símbolos. Quantas linhas deu?', 'Write your model on paper with the four symbols. How many lines did it take?'],
}
