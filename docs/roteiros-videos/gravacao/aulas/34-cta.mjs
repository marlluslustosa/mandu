import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const item = (x, y, t) => `<rect x="${x - 78}" y="${y - 24}" width="156" height="48" rx="8" fill="#fff" stroke="#1f5c66" stroke-width="2.5"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="21" fill="#0f2f36">${t}</text>`
const alvo = (t) => `<ellipse cx="260" cy="60" rx="135" ry="46" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="260" y="69" text-anchor="middle" font-size="26" font-weight="600" fill="#0f2f36">${t}</text>`
const linhas = (sobe) => `<defs><marker id="q${sobe}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="#0f2f36"/></marker></defs>` + [90, 260, 430].map((x) => (sobe ? `<line x1="${x}" y1="196" x2="${260 + (x - 260) * 0.5}" y2="106" stroke="#0f2f36" stroke-width="4" marker-end="url(#q${sobe})"/>` : `<line x1="${260 + (x - 260) * 0.5}" y1="104" x2="${x}" y2="194" stroke="#0f2f36" stroke-width="4" marker-end="url(#q${sobe})"/>`)).join('')
export default {
  titulo: ['Reflexivo ou formativo? O teste das tétrades', 'Reflective or formative? The tetrad test'],
  arquivo: ['reflexivo-ou-formativo', 'reflective-or-formative'],
  exemplos: ['Satisfação de clientes de celular (n = 250) e influenciadores (n = 222)', 'Satisfaction of mobile phone customers (n = 250) and influencers (n = 222)'],
  receitas: ['model:cta ecsi', 'model:cta influencer'],
  antes: ['Vídeos 3 e 4', 'Videos 3 and 4'],
  objetivo: ['Entender a diferença entre mensuração reflexiva e formativa, ler o CTA-PLS e usar o teste como apoio, nunca no lugar da teoria.', 'Understand the difference between reflective and formative measurement, read CTA-PLS and use the test as support, never in place of theory.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Febre ou receita?', 'Fever or recipe?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Sintoma ou ingrediente?', 'Symptom or ingredient?'], ['Tosse, febre e dor são <strong>sintomas</strong> da gripe', 'Cough, fever and pain are <strong>symptoms</strong> of the flu'], ['Farinha, ovo e leite são <strong>ingredientes</strong> do bolo', 'Flour, eggs and milk are <strong>ingredients</strong> of the cake']),
      falas: [
        ['Tosse, febre e dor são sintomas da gripe. A gripe vem primeiro, e eles aparecem juntos.', 'Cough, fever and pain are symptoms of the flu. The flu comes first, and they show up together.', (t) => t.revela(1)],
        ['Farinha, ovo e leite são ingredientes do bolo. Eles vêm primeiro, e o bolo é feito deles.', 'Flour, eggs and milk are ingredients of the cake. They come first, and the cake is made of them.', (t) => t.revela(2)],
        ['As perguntas do seu questionário são sintomas ou ingredientes do conceito? Errar isso muda o modelo inteiro.', 'Are the questions in your questionnaire symptoms or ingredients of the concept? Getting this wrong changes the whole model.'],
      ] },
    { nome: ['As duas setas', 'The two arrows'], tela: ['cartão: conceito refletivo e conceito formativo.', 'card: reflective concept and formative concept.'],
      cartao: (t) => `<h1>${t.L('Para que lado vai a seta?', 'Which way does the arrow go?')}</h1><div class="v-duas"><div class="v-caixa" data-p="1"><h2>${t.L('Reflexivo', 'Reflective')}</h2>${d.svg(520, 230, alvo(t.L('Satisfação', 'Satisfaction')) + linhas(false) + item(90, 205, t.L('gostei', 'liked it')) + item(260, 205, t.L('voltaria', 'would return')) + item(430, 205, t.L('contente', 'pleased')))}<p>${t.L('Tirar uma pergunta não muda o conceito', 'Dropping a question does not change the concept')}</p></div><div class="v-caixa" data-p="2"><h2>${t.L('Formativo', 'Formative')}</h2>${d.svg(520, 230, alvo(t.L('Qualidade', 'Quality')) + linhas(true) + item(90, 205, t.L('preço', 'price')) + item(260, 205, t.L('entrega', 'delivery')) + item(430, 205, t.L('garantia', 'warranty')))}<p>${t.L('Tirar uma pergunta tira um pedaço', 'Dropping a question drops a piece')}</p></div></div>`,
      falas: [
        ['No reflexivo, o conceito causa as respostas. As perguntas dizem quase a mesma coisa, e tirar uma não faz falta.', 'In the reflective case, the concept causes the answers. The questions say almost the same thing, and one of them would not be missed.', (t) => t.revela(1)],
        ['No formativo, cada pergunta traz um pedaço diferente. Se você tira a entrega, a qualidade fica incompleta.', 'In the formative case, each question brings a different piece. If you drop delivery, quality is incomplete.', (t) => t.revela(2)],
      ] },
    { nome: ['O que é uma tétrade', 'What a tetrad is'], tela: ['cartão com quatro itens e dois pares de produtos.', 'card with four items and two pairs of products.'],
      cartao: abre(['Quatro perguntas, uma conta', 'Four questions, one sum'], ['Se há uma só causa por trás, uma diferença dá <strong>zero</strong>', 'If there is a single cause behind, a difference comes out as <strong>zero</strong>'], ['Longe de zero: <strong>a causa única não basta</strong>', 'Far from zero: <strong>a single cause is not enough</strong>']),
      falas: [
        ['Quando quatro perguntas são sintomas da mesma causa, as covariâncias entre elas seguem um padrão exato.', 'When four questions are symptoms of the same cause, the covariances between them follow an exact pattern.'],
        ['Multiplique duas delas, tire o produto de outras duas, e o resultado é zero. Essa diferença se chama tétrade.', 'Multiply two of them, subtract the product of two others, and the result is zero. That difference is called a tetrad.', (t) => t.revela(1)],
        ['Se as tétrades ficam longe de zero, os dados não combinam com uma causa só.', 'If the tetrads are far from zero, the data do not match a single cause.', (t) => t.revela(2)],
      ] },
    usar([
      ['Quando a teoria deixa <strong>dúvida</strong>', 'When theory leaves <strong>doubt</strong>', 'Use quando a teoria deixa dúvida sobre a direção da seta, ou quando um revisor pergunta.', 'Use it when theory leaves doubt about the direction of the arrow, or when a reviewer asks.'],
      ['Conceitos com <strong>quatro perguntas</strong> ou mais', 'Concepts with <strong>four questions</strong> or more', 'O ideal é ter quatro perguntas ou mais em cada conceito. Com menos, a ferramenta pega emprestado de um vizinho.', 'Ideally, each concept has four questions or more. With fewer, the tool borrows from a neighbor.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da satisfação de clientes; Subamostras.', 'customer satisfaction example; Subsamples.'],
      falas: [
        ['Abro o exemplo dos clientes de celular. Todos os conceitos foram desenhados como reflexivos.', 'I open the mobile phone customers example. All the concepts were drawn as reflective.', (t) => t.receita('model:cta ecsi')],
        ['Só há as subamostras do bootstrapping, que dizem se cada tétrade está mesmo longe de zero.', 'There are only the bootstrapping subsamples, which tell whether each tetrad is really far from zero.', (t) => t.aponta(t.campo(0))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ler a tabela', 'Read the table'], tela: ['tabela principal, linhas Image e Quality.', 'main table, Image and Quality rows.'], segue: true,
      falas: [
        ['Uma linha por conceito. Na imagem da empresa, 10 tétrades testadas e nenhuma diferente de zero.', 'One row per concept. For the company image, 10 tetrads tested and none different from zero.', (t) => t.ve([0, 0, 2], [0, 0, 3])],
        ['Leitura: compatível com reflexivo. Ótimo, nada a fazer.', 'Reading: compatible with reflective. Great, nothing to do.', (t) => t.ve([0, 0, 5])],
        ['Na qualidade, 70 testadas e 6 diferentes de zero. Os dados contrariam o reflexivo.', 'For quality, 70 tested and 6 different from zero. The data contradict the reflective form.', (t) => t.ve([0, 2, 2], [0, 2, 3])],
      ] },
    { nome: ['O que fazer com isso', 'What to do about it'], tela: ['segundo item de "O que fazer".', 'second item in "What to do".'], segue: true,
      falas: [
        ['Não mude o modelo ainda. A ferramenta diz: releia os itens.', 'Do not change the model yet. The tool says: reread the items.', (t) => t.conselho(1)],
        ['Eles falam de rede, atendimento, serviços e preço. Cada um traz uma parte? Então o formativo faz sentido.', 'Do they speak of the network, service, features and price? Does each bring a part? Then the formative form makes sense.'],
        ['Ou dizem o mesmo com outras palavras? Então mantenha, e procure duas perguntas parecidas demais. Elas também causam isso.', 'Or do they say the same in other words? Then keep it, and look for two questions that are too similar. They cause this too.'],
      ] },
    { nome: ['Itens emprestados', 'Borrowed items'], tela: ['linha Expectation, coluna Itens emprestados.', 'Expectation row, Borrowed items column.'], segue: true,
      falas: [
        ['Atenção a esta linha. A expectativa tem só três perguntas, e o teste pede quatro. Uma veio emprestada da qualidade.', 'Mind this row. Expectation has only three questions, and the test needs four. One was borrowed from quality.', (t) => t.ve([0, 1, 4])],
        ['Deu contra, mas a culpa pode ser da pergunta emprestada, que mede outra coisa. A ferramenta avisa para não mudar só por isso.', 'It came out against, but the borrowed question, which measures something else, may be to blame. The tool warns you not to change it for that alone.', (t) => t.conselho(0)],
      ] },
    { nome: ['Olhar uma tétrade de perto', 'Look at one tetrad closely'], tela: ['abrir as tétrades da imagem.', 'open the tetrads of the image.'], segue: true,
      falas: [
        ['Se quiser ver a conta, abra uma delas. Esta vale 0,083, com faixa de −0,011 a 0,197. O zero está dentro.', 'If you want to see the sum, open one of them. This one is 0.083, with a range from −0.011 to 0.197. Zero is inside.', async (t) => { await t.dobra(0); await t.ve([1, 0, 1], [1, 0, 2], [1, 0, 3]) }],
        ['Como são muitas contas, a ferramenta corrige o valor-p, para não achar problema por sorte.', 'As there are many sums, the tool corrects the p-value, so as not to find trouble by luck.', (t) => t.ve([1, 0, 5])],
      ] },
    { nome: ['Um conceito formativo', 'A formative concept'], tela: ['relatório dos influenciadores.', 'influencers report.'], segue: true,
      falas: [
        ['Segundo exemplo. Aqui a afinidade com o influenciador, SIC, foi desenhada como formativa.', 'Second example. Here the match with the influencer, SIC, was drawn as formative.', async (t) => { await t.outra('model:cta influencer'); await t.ve([0, 0, 1]) }],
        ['Das 70 tétrades, 23 são diferentes de zero. Compatível com formativo, como o autor pensou.', 'Of 70 tetrads, 23 are different from zero. Compatible with formative, as the author thought.', (t) => t.ve([0, 0, 2], [0, 0, 3])],
        ['Mas quatro conceitos reflexivos também foram contrariados. Todos estariam errados? Difícil. O teste é exigente, e a última palavra é da teoria.', 'But four reflective concepts were also contradicted. Would all of them be wrong? Unlikely. The test is demanding, and theory has the last word.', (t) => t.ve([0, 1, 5], [0, 2, 5], [0, 3, 5], [0, 4, 5])],
      ] },
    relatar([
      ['Por que cada conceito é <strong>um ou outro</strong>', 'Why each concept is <strong>one or the other</strong>', 'No artigo, justifique primeiro com a teoria por que cada conceito é reflexivo ou formativo.', 'In the paper, first justify with theory why each concept is reflective or formative.'],
      ['Tétrades testadas e <strong>quantas falharam</strong>', 'Tetrads tested and <strong>how many failed</strong>', 'Depois, conte quantas tétrades testou e quantas foram diferentes de zero.', 'Then report how many tetrads you tested and how many were different from zero.'],
      ['A <strong>correção</strong> e os itens emprestados', 'The <strong>correction</strong> and the borrowed items', 'Diga qual correção usou e quais itens foram emprestados.', 'Say which correction you used and which items were borrowed.'],
    ]),
    enganos([
      ['Trocar a seta <strong>só pelo teste</strong>', 'Turning the arrow <strong>only because of the test</strong>', 'Erro comum: virar a seta só porque o teste mandou.', 'A common mistake: turning the arrow only because the test said so.'],
      ['Achar que passar <strong>prova</strong> o reflexivo', 'Thinking that passing <strong>proves</strong> reflective', 'Outro: achar que passar prova que é reflexivo. Só diz que os dados não contrariam.', 'Another: thinking that passing proves it is reflective. It only says that the data do not contradict it.'],
    ]),
    guardar([
      ['Sintoma é <strong>reflexivo</strong>, ingrediente é <strong>formativo</strong>', 'Symptom is <strong>reflective</strong>, ingredient is <strong>formative</strong>', 'Para guardar. Sintoma é reflexivo, ingrediente é formativo.', 'To remember. A symptom is reflective, an ingredient is formative.'],
      ['Falhou? <strong>Releia os itens</strong>', 'Failed? <strong>Reread the items</strong>', 'Se falhou, releia os itens antes de mudar qualquer coisa.', 'If it failed, reread the items before changing anything.'],
      ['Quem decide é a <strong>teoria</strong>', '<strong>Theory</strong> decides', 'E quem decide é a teoria.', 'And theory decides.'],
    ]),
  ],
  fora: {},
  artigo: ['A análise confirmatória de tétrades (CTA-PLS; 1.000 subamostras; correção de Benjamini e Hochberg a 5%) não contrariou a mensuração reflexiva de imagem (0 de 10 tétrades), valor, satisfação e lealdade. Em qualidade, 6 de 70 tétrades diferiram de zero; a mensuração reflexiva foi mantida [ou alterada] pela seguinte razão teórica: [...].', 'Confirmatory tetrad analysis (CTA-PLS; 1,000 subsamples; Benjamini and Hochberg correction at 5%) did not contradict the reflective measurement of image (0 of 10 tetrads), value, satisfaction and loyalty. For quality, 6 of 70 tetrads differed from zero; the reflective measurement was kept [or changed] for the following theoretical reason: [...].'],
  erros: [
    ['Mudar a mensuração só pelo resultado do teste.', 'Changing the measurement only because of the test result.'],
    ['Ignorar que itens emprestados podem causar a rejeição.', 'Ignoring that borrowed items may cause the rejection.'],
    ['Testar sem corrigir para muitas tétrades.', 'Testing without correcting for many tetrads.'],
    ['Escrever que o teste provou o tipo de mensuração.', 'Writing that the test proved the type of measurement.'],
  ],
  exercicio: ['Pegue um conceito do seu questionário. Se você apagar uma pergunta, o conceito continua inteiro? Qual é a seta, então?', 'Take one concept from your questionnaire. If you erase one question, is the concept still whole? Which way does the arrow go, then?'],
}
