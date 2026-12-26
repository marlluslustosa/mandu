import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const no = (x, y, t, w = 190, cor = '#e3efef') => `<rect x="${x - w / 2}" y="${y - 32}" width="${w}" height="64" rx="12" fill="${cor}" stroke="#1f5c66" stroke-width="3"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="26" font-weight="600" fill="#0f2f36">${t}</text>`
const seta = (a, b, c, e, tr = '') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="#0f2f36" stroke-width="5" marker-end="url(#pt)" ${tr}/>`
const ponta = '<defs><marker id="pt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#0f2f36"/></marker></defs>'
export default {
  titulo: ['Ver por que caminho e em que condição um efeito acontece', 'See by which path and under what condition an effect happens'],
  arquivo: ['mediacao-e-moderacao', 'mediation-and-moderation'],
  exemplos: ['Protesto contra o sexismo (n = 129) e curso para quem procura emprego (n = 899)', 'Protest against sexism (n = 129) and training for job seekers (n = 899)'],
  receitas: ['data:process protest', 'data:process jobs'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Distinguir mediação de moderação, ler o efeito indireto pela faixa, ler a mediação moderada e aceitar quando o caminho não se confirma.', 'Tell mediation from moderation, read the indirect effect by its range, read moderated mediation and accept it when the path is not confirmed.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Por quê? E para quem?', 'Why? And for whom?'], tela: ['cartão com a história da advogada.', 'card with the story of the attorney.'],
      cartao: abre(['Protestar pega bem?', 'Does protesting look good?'], ['Uma advogada perde a promoção por ser mulher', 'An attorney loses a promotion for being a woman'], ['<strong>Por que</strong> isso mudaria a simpatia por ela? E <strong>para quem</strong>?', '<strong>Why</strong> would that change how much people like her? And <strong>for whom</strong>?']),
      falas: [
        ['Uma advogada perde a promoção por ser mulher. Em algumas versões da história ela protesta, em outras se cala.', 'An attorney loses a promotion for being a woman. In some versions of the story she protests, in others she stays silent.', (t) => t.revela(1)],
        ['As pessoas gostam mais dela quando ela protesta? Mais do que isso: por que gostariam, e para quem isso vale?', 'Do people like her more when she protests? More than that: why would they, and for whom does it hold?', (t) => t.revela(2)],
        ['Por que é mediação. Para quem é moderação. Este vídeo trata das duas.', 'Why is mediation. For whom is moderation. This video covers both.'],
      ] },
    { nome: ['Mediação: o caminho', 'Mediation: the path'], tela: ['cartão: protestar, reação adequada, simpatia.', 'card: protesting, appropriate response, liking.'],
      cartao: (t) => d(t.L('Mediação: por onde o efeito passa', 'Mediation: where the effect travels'), 1000, 380, `${ponta}${no(140, 270, t.L('Protestou', 'Protested'))}${no(860, 270, t.L('Simpatia', 'Liking'))}<g data-p="1">${no(500, 80, t.L('Achou adequado', 'Seen as fitting'), 260, '#f9ead2')}${seta(200, 236, 400, 116)}${seta(600, 116, 800, 236)}</g><g data-p="2">${seta(237, 270, 762, 270, 'stroke-dasharray="14 10"')}<text x="500" y="312" text-anchor="middle" font-size="24" fill="#48646a">${t.L('efeito direto', 'direct effect')}</text></g>`),
      falas: [
        ['Na mediação, a causa muda uma coisa no meio, e essa coisa muda o resultado. Protestou, as pessoas acharam a reação adequada, e por isso simpatizaram.', 'In mediation, the cause changes something in the middle, and that changes the outcome. She protested, people saw the response as fitting, and so they liked her.', (t) => t.revela(1)],
        ['Esse é o efeito indireto. O que sobra fora desse caminho é o efeito direto.', 'That is the indirect effect. What is left outside that path is the direct effect.', (t) => t.revela(2)],
      ] },
    { nome: ['Moderação: o botão de volume', 'Moderation: the volume knob'], tela: ['cartão: moderador apontando para a seta.', 'card: moderator pointing at the arrow.'],
      cartao: (t) => d(t.L('Moderação: o botão de volume', 'Moderation: the volume knob'), 1000, 340, `${ponta}${no(170, 260, t.L('Protestou', 'Protested'))}${no(830, 260, t.L('Achou adequado', 'Seen as fitting'), 260)}${seta(267, 260, 697, 260)}<g data-p="1">${no(480, 70, t.L('Percebe sexismo?', 'Perceives sexism?'), 280, '#f9ead2')}${seta(480, 104, 480, 250)}</g>`),
      falas: [
        ['Na moderação, uma terceira coisa funciona como um botão de volume: deixa o efeito mais forte ou mais fraco.', 'In moderation, a third thing works like a volume knob: it makes the effect stronger or weaker.', (t) => t.revela(1)],
        ['Quem enxerga mais sexismo no mundo talvez ache o protesto mais adequado. Aqui, a seta aponta para outra seta.', 'People who see more sexism in the world may find the protest more fitting. Here, the arrow points at another arrow.'],
      ] },
    usar([
      ['Você tem uma ideia de <strong>como</strong> ou <strong>para quem</strong>', 'You have an idea of <strong>how</strong> or <strong>for whom</strong>', 'Use quando a sua teoria diz como o efeito acontece, ou para quem ele é maior.', 'Use it when your theory says how the effect happens, or for whom it is larger.'],
      ['Cada conceito em <strong>uma coluna</strong>', 'Each concept in <strong>one column</strong>', 'Aqui, cada conceito é uma coluna. Se ele tem várias perguntas, desenhe o modelo, porque assim o erro de medida entra na conta.', 'Here, each concept is one column. If it has several questions, draw the model, because then measurement error is taken into account.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do protesto; quatro campos.', 'protest example; four fields.'],
      falas: [
        ['Abro o exemplo do protesto, com 129 pessoas.', 'I open the protest example, with 129 people.', (t) => t.receita('data:process protest')],
        ['Cada um no seu lugar: a causa, o resultado e o mediador.', 'Each in its place: the cause, the outcome and the mediator.', (t) => t.aponta(t.campo(0), t.campo(1), t.campo(2))],
        ['O moderador é a percepção de sexismo, e aqui eu digo qual seta ele muda: a da causa para o mediador.', 'The moderator is the perception of sexism, and here I say which arrow it changes: the one from the cause to the mediator.', (t) => t.aponta(t.campo(3), t.campo(4))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Ver a moderação', 'See the moderation'], tela: ['gráfico das três retas e tabela do efeito que muda.', 'chart with three lines and the table of the changing effect.'], segue: true,
      falas: [
        ['Comece pelo gráfico. Três retas: quem percebe pouco, médio e muito sexismo.', 'Start with the chart. Three lines: those who perceive little, medium and much sexism.', (t) => t.aponta(t.fig(0))],
        ['Se fossem paralelas, não haveria moderação. A de quem percebe muito sobe mais.', 'If they were parallel, there would be no moderation. The line of those who perceive much climbs more.'],
        ['O número confirma: 0,810 a mais no efeito para cada ponto de percepção, com valor-p de 0,005.', 'The number confirms it: 0.810 more in the effect for each point of perception, with a p-value of 0.005.', (t) => t.ve([0, 0, 1], [0, 0, 4])],
      ] },
    { nome: ['O caminho em cada nível', 'The path at each level'], tela: ['tabela Efeito indireto, conforme o moderador.', 'Indirect effect table, by moderator level.'], segue: true,
      falas: [
        ['Agora o caminho inteiro, em cada nível. Para quem percebe pouco sexismo, o efeito indireto é 0,331.', 'Now the whole path, at each level. For those who perceive little sexism, the indirect effect is 0.331.', (t) => t.ve([1, 0, 2])],
        ['Para quem percebe muito, 0,842. Mais que o dobro.', 'For those who perceive much, 0.842. More than double.', (t) => t.ve([1, 2, 2])],
        ['A faixa vai de 0,424 a 1,349 e não contém o zero. É assim que se decide um efeito indireto: pela faixa.', 'The range goes from 0.424 to 1.349 and does not contain zero. That is how an indirect effect is decided: by the range.', (t) => t.ve([1, 2, 3], [1, 2, 4])],
      ] },
    { nome: ['De onde vem a faixa', 'Where the range comes from'], tela: ['seção Critério, efeito indireto.', 'Criterion section, indirect effect.'], segue: true,
      falas: [
        ['O efeito indireto é uma multiplicação de duas setas, e o resultado costuma ser torto. O valor-p comum não serve bem.', 'The indirect effect is two arrows multiplied, and the result is usually skewed. The usual p-value does not work well.', (t) => t.criterio(0)],
        ['Então a ferramenta sorteia as pessoas de novo 5.000 vezes, refaz a conta em cada uma, e olha onde caem 95% dos resultados. É o bootstrapping.', 'So the tool draws the people again 5,000 times, redoes the sums each time, and looks at where 95% of the results fall. That is bootstrapping.'],
      ] },
    { nome: ['O índice que junta os dois', 'The index that joins both'], tela: ['tabela Índice da mediação moderada.', 'Index of moderated mediation table.'], segue: true,
      falas: [
        ['Três níveis diferentes ainda não provam que o caminho muda. Quem prova é este índice: 0,326.', 'Three different levels do not yet prove that the path changes. This index does: 0.326.', (t) => t.ve([2, 0, 1])],
        ['A faixa vai de 0,049 a 0,675, sem o zero. Então o caminho depende mesmo da percepção de sexismo.', 'The range goes from 0.049 to 0.675, without zero. So the path really does depend on the perception of sexism.', (t) => t.ve([2, 0, 2], [2, 0, 3])],
      ] },
    { nome: ['As setas por dentro', 'Inside the arrows'], tela: ['abrir a regressão do resultado.', 'open the regression of the outcome.'], segue: true,
      falas: [
        ['Quer conferir cada seta? Abra as regressões. Quem achou a reação mais adequada gostou mais da advogada: 0,402.', 'Want to check each arrow? Open the regressions. Those who found the response more fitting liked the attorney more: 0.402.', async (t) => { await t.dobra(1); await t.ve([4, 2, 1]) }],
        ['E o efeito direto do protesto foi de −0,101, com valor-p de 0,616. Descontado o caminho, não sobrou efeito visível.', 'And the direct effect of the protest was −0.101, with a p-value of 0.616. Once the path is discounted, no visible effect is left.', (t) => t.ve([4, 1, 1], [4, 1, 3])],
      ] },
    { nome: ['Quando o caminho não aparece', 'When the path does not show up'], tela: ['relatório do curso para quem procura emprego.', 'job seekers training report.'], segue: true,
      falas: [
        ['Segundo exemplo: 899 pessoas procurando emprego, algumas sorteadas para um curso. Ele daria confiança, e a confiança diminuiria a depressão?', 'Second example: 899 people looking for work, some drawn for a course. Would it give confidence, and would confidence reduce depression?', async (t) => { await t.outra('data:process jobs'); await t.aponta(t.tab(0).locator('thead')) }],
        ['O efeito indireto é −0,011, com faixa de −0,030 a 0,007. O zero está dentro.', 'The indirect effect is −0.011, with a range from −0.030 to 0.007. Zero is inside.', (t) => t.ve([0, 2, 1], [0, 2, 3], [0, 2, 4])],
        ['Nesta amostra, o caminho não se sustenta. E isso também é resultado: conte assim no artigo.', 'In this sample, the path does not hold. And that is also a result: report it as it is in the paper.', (t) => t.conselho(0)],
      ] },
    { nome: ['Qual das setas falhou?', 'Which arrow failed?'], tela: ['abrir as duas regressões.', 'open both regressions.'], segue: true,
      falas: [
        ['Onde a corrente quebrou? A confiança diminui a depressão: −0,181.', 'Where did the chain break? Confidence reduces depression: −0.181.', async (t) => { await t.dobra(1); await t.ve([2, 2, 1]) }],
        ['Mas o curso quase não mudou a confiança: 0,060, com valor-p de 0,235. Foi a primeira seta que faltou.', 'But the course hardly changed confidence: 0.060, with a p-value of 0.235. It was the first arrow that was missing.', async (t) => { await t.dobra(0); await t.ve([1, 1, 1], [1, 1, 3]) }],
      ] },
    { nome: ['O que ela não prova', 'What it does not prove'], tela: ['últimos itens de "O que fazer".', 'last items in "What to do".'], segue: true,
      falas: [
        ['A ordem das setas é sua, não dos dados. Se você inverter tudo, a conta também sai.', 'The order of the arrows is yours, not the data’s. If you reverse everything, the sums still come out.', (t) => t.conselho(2)],
        ['O sorteio ajuda na primeira seta. O mediador ninguém sorteou, então ali a teoria precisa ser forte.', 'Random assignment helps with the first arrow. Nobody randomized the mediator, so there the theory must be strong.'],
      ] },
    relatar([
      ['Efeito <strong>direto, indireto e total</strong>', '<strong>Direct, indirect and total</strong> effects', 'No artigo, conte os efeitos direto, indireto e total.', 'In the paper, report the direct, indirect and total effects.'],
      ['A <strong>faixa</strong> e quantas subamostras', 'The <strong>range</strong> and how many subsamples', 'Dê a faixa de cada indireto e quantas subamostras usou.', 'Give the range of each indirect effect and how many subsamples you used.'],
      ['Com moderador: o <strong>índice</strong> e os três níveis', 'With a moderator: the <strong>index</strong> and the three levels', 'Com moderador, some o índice e os três níveis.', 'With a moderator, add the index and the three levels.'],
    ]),
    enganos([
      ['Exigir <strong>efeito total</strong> para falar em mediação', 'Requiring a <strong>total effect</strong> to speak of mediation', 'Erro comum: desistir porque o efeito total não foi significativo. Pode haver caminho mesmo assim.', 'A common mistake: giving up because the total effect was not significant. There may be a path all the same.'],
      ['Trocar mediador por moderador', 'Swapping mediator and moderator', 'Outro: trocar os nomes. O mediador está no caminho, o moderador muda a força.', 'Another: swapping the names. The mediator is on the path, the moderator changes the strength.'],
    ]),
    guardar([
      ['Mediação: <strong>por quê</strong>. Moderação: <strong>para quem</strong>', 'Mediation: <strong>why</strong>. Moderation: <strong>for whom</strong>', 'Para guardar. Mediação diz por quê, moderação diz para quem.', 'To remember. Mediation says why, moderation says for whom.'],
      ['Indireto: <strong>zero fora da faixa</strong>', 'Indirect: <strong>zero outside the range</strong>', 'O efeito indireto existe quando o zero fica fora da faixa.', 'The indirect effect exists when zero is outside the range.'],
      ['A ordem das setas vem da <strong>teoria</strong>', 'The order of the arrows comes from <strong>theory</strong>', 'E a ordem das setas vem da teoria.', 'And the order of the arrows comes from theory.'],
    ]),
  ],
  fora: { 95: 'faixa de confiança' },
  artigo: ['O efeito indireto do protesto sobre a simpatia, por meio da percepção de reação adequada, dependeu da percepção de sexismo (índice da mediação moderada = 0,33; IC 95% [0,05; 0,68]; 5.000 subamostras; n = 129). Ele foi de 0,33 (IC 95% [0,07; 0,61]) com percepção baixa a 0,84 (IC 95% [0,42; 1,35]) com percepção alta.', 'The indirect effect of protest on liking, through perceived appropriateness of the response, depended on perceived sexism (index of moderated mediation = 0.33; 95% CI [0.05; 0.68]; 5,000 subsamples; n = 129). It ranged from 0.33 (95% CI [0.07; 0.61]) at low perceived sexism to 0.84 (95% CI [0.42; 1.35]) at high perceived sexism.'],
  erros: [
    ['Exigir efeito total significativo para testar a mediação.', 'Requiring a significant total effect to test mediation.'],
    ['Comparar os níveis no olho e não relatar o índice.', 'Comparing the levels by eye and not reporting the index.'],
    ['Trocar mediador e moderador.', 'Swapping mediator and moderator.'],
    ['Chamar de causa um caminho medido em um só momento.', 'Calling a path measured at a single moment a cause.'],
  ],
  exercicio: ['No exemplo do protesto, tire o moderador. O efeito indireto continua com a faixa sem o zero?', 'In the protest example, remove the moderator. Does the range of the indirect effect still leave zero out?'],
}
