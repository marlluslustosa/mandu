import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const eixo = '<line x1="50" y1="240" x2="360" y2="240" stroke="#48646a" stroke-width="3"/><line x1="50" y1="240" x2="50" y2="20" stroke="#48646a" stroke-width="3"/>'
const quadro = (c, x, p) => `<div class="v-caixa" data-p="${p}" style="padding:18px"><svg viewBox="0 0 380 260">${eixo}<path d="${c}" fill="none" stroke="#1f5c66" stroke-width="8" stroke-linecap="round"/></svg><p style="text-align:center"><strong>${x}</strong></p></div>`
export default {
  titulo: ['Ver se uma relação é curva', 'See whether a relationship is curved'],
  arquivo: ['relacoes-em-curva', 'curved-relationships'],
  exemplos: ['Reputação corporativa (n = 344) e satisfação de clientes de celular (n = 250)', 'Corporate reputation (n = 344) and satisfaction of mobile phone customers (n = 250)'],
  receitas: ['model:curves corp', 'model:curves ecsi'],
  antes: ['Vídeo 4', 'Video 4'],
  objetivo: ['Testar se um caminho do modelo faz curva, ler o termo ao quadrado e o gráfico, e usar o resultado como verificação de robustez.', 'Test whether a path in the model curves, read the squared term and the chart, and use the result as a robustness check.'],
  prepara: async () => {},
  cenas: [
    { nome: ['O quinto café', 'The fifth coffee'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Mais é sempre melhor?', 'Is more always better?'], ['O primeiro café do dia salva a manhã', 'The first coffee of the day saves the morning'], ['O quinto <strong>tira o sono</strong>', 'The fifth <strong>takes your sleep away</strong>']),
      falas: [
        ['O primeiro café do dia salva a manhã. O segundo ajuda. O quinto só tira o sono.', 'The first coffee of the day saves the morning. The second helps. The fifth only takes your sleep away.', (t) => t.revela(2)],
        ['Mais café nem sempre dá mais disposição na mesma medida. A relação faz curva.', 'More coffee does not always give more energy at the same rate. The relationship curves.'],
        ['O PLS-SEM comum só desenha retas. Aqui a gente testa se a reta basta.', 'Ordinary PLS-SEM only draws straight lines. Here we test whether the straight line is enough.'],
      ] },
    { nome: ['Três formas', 'Three shapes'], tela: ['cartão: reta, perde força, muda de direção.', 'card: straight, loses strength, changes direction.'],
      cartao: (t) => `<h1>${t.L('Como a relação pode ser', 'What the relationship may look like')}</h1><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;width:100%;max-width:1200px">${quadro('M65 220L345 50', t.L('reta', 'straight'), 1)}${quadro('M65 220C120 90 210 62 345 55', t.L('perde força', 'loses strength'), 2)}${quadro('M65 220C130 10 260 10 345 200', t.L('muda de direção', 'changes direction'), 3)}</div>`,
      falas: [
        ['Na reta, cada ponto a mais vale sempre o mesmo.', 'On the straight line, each extra point is always worth the same.', (t) => t.revela(1)],
        ['Aqui, o efeito perde força: no começo ajuda muito, depois quase nada. É o caso mais comum em satisfação.', 'Here, the effect loses strength: at first it helps a lot, then almost nothing. It is the most common case in satisfaction.', (t) => t.revela(2)],
        ['E aqui, passa do ponto e vira. É a história do café.', 'And here, it goes too far and turns. That is the coffee story.', (t) => t.revela(3)],
      ] },
    { nome: ['Como o teste funciona', 'How the test works'], tela: ['cartão com a ideia do quadrado.', 'card with the idea of the square.'],
      cartao: abre(['O truque do quadrado', 'The trick of the square'], ['Entram a variável e <strong>a variável vezes ela mesma</strong>', 'In go the variable and <strong>the variable times itself</strong>'], ['Se o quadrado ajuda, a reta não bastava', 'If the square helps, the line was not enough']),
      falas: [
        ['O truque é colocar no modelo a variável e também o quadrado dela.', 'The trick is to put into the model the variable and also its square.', (t) => t.revela(1)],
        ['O quadrado só ajuda a explicar se houver curva. Sinal negativo: a curva se dobra para baixo. Positivo: para cima.', 'The square only helps to explain if there is a curve. Negative sign: the curve bends down. Positive: up.', (t) => t.revela(2)],
      ] },
    usar([
      ['Como <strong>verificação de robustez</strong>', 'As a <strong>robustness check</strong>', 'Use como verificação de robustez, depois do modelo pronto. Muitas revistas pedem.', 'Use it as a robustness check, once the model is ready. Many journals ask for it.'],
      ['Quando a teoria fala em <strong>ponto ideal</strong>', 'When theory speaks of an <strong>ideal point</strong>', 'E quando a sua teoria fala em ponto ideal, em saturação ou em exagero.', 'And when your theory speaks of an ideal point, saturation or excess.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação corporativa; Subamostras.', 'corporate reputation example; Subsamples.'],
      falas: [
        ['Abro o exemplo da reputação. Não há o que escolher: a ferramenta testa todos os caminhos.', 'I open the reputation example. There is nothing to choose: the tool tests every path.', (t) => t.receita('model:curves corp')],
        ['Aqui ficam as subamostras do bootstrapping, para saber se cada curva é mais que acaso.', 'Here are the bootstrapping subsamples, to know whether each curve is more than chance.', (t) => t.aponta(t.campo(0))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Cada caminho é mesmo uma reta?', 'Is each path really a straight line?'], tela: ['tabela principal.', 'main table.'], segue: true,
      falas: [
        ['São cinco caminhos. Em quatro, a leitura é que a reta basta. Por exemplo, o primeiro, com valor-p de 0,269.', 'There are five paths. In four, the reading is that the straight line is enough. The first, for example, with a p-value of 0.269.', (t) => t.ve([0, 0, 2])],
        ['Em um, há curva: da simpatia para a lealdade, o efeito do quadrado é −0,056, com valor-p de 0,040.', 'In one, there is a curve: from liking to loyalty, the effect of the square is −0.056, with a p-value of 0.040.', (t) => t.ve([0, 3, 1], [0, 3, 2])],
        ['O sinal é negativo: o efeito perde força.', 'The sign is negative: the effect loses strength.', (t) => t.ve([0, 3, 3])],
      ] },
    { nome: ['Ver a curva', 'See the curve'], tela: ['gráfico da curva com a reta.', 'chart with the curve and the straight line.'], segue: true,
      falas: [
        ['No gráfico, a reta e a curva juntas, sobre os clientes. Para quem gosta pouco da empresa, cada ponto a mais de simpatia rende bastante.', 'In the chart, the straight line and the curve together, over the customers. For those who like the company little, each extra point of liking pays off a lot.', (t) => t.aponta(t.fig(0))],
        ['Para quem já gosta muito, ela rende menos. As duas ficam próximas no meio, onde está a maioria.', 'For those who already like it a lot, it pays off less. The two are close in the middle, where most people are.'],
      ] },
    { nome: ['Cuidado com a sorte', 'Beware of luck'], tela: ['segundo item de "O que fazer" e abrir os detalhes.', 'second item in "What to do" and open the details.'], segue: true,
      falas: [
        ['Foram cinco testes de uma vez, e só um passou, raspando. Pode ser acaso, e a ferramenta avisa.', 'There were five tests at once, and only one passed, barely. It may be chance, and the tool says so.', (t) => t.conselho(1)],
        ['Nos detalhes, a faixa vai de −0,106 a 0,002. Ela encosta no zero.', 'In the details, the range goes from −0.106 to 0.002. It touches zero.', async (t) => { await t.dobra(0); await t.ve([1, 3, 4], [1, 3, 5]) }],
        ['E o tamanho, o f ao quadrado, é 0,009. Minúsculo. Eu manteria o modelo reto e contaria isso no artigo.', 'And the size, f squared, is 0.009. Tiny. I would keep the straight model and report this in the paper.', (t) => t.ve([1, 3, 6])],
      ] },
    { nome: ['Uma curva mais convincente', 'A more convincing curve'], tela: ['relatório da satisfação de clientes.', 'customer satisfaction report.'], segue: true,
      falas: [
        ['Segundo exemplo: clientes de celular, com 12 caminhos.', 'Second example: mobile phone customers, with 12 paths.', (t) => t.outra('model:curves ecsi')],
        ['Da satisfação para a lealdade, −0,100, com valor-p de 0,013.', 'From satisfaction to loyalty, −0.100, with a p-value of 0.013.', (t) => t.ve([0, 10, 1], [0, 10, 2])],
        ['Agora a faixa, de −0,180 a −0,023, fica toda abaixo de zero. E faz sentido: sair do insatisfeito para o satisfeito segura o cliente. Do satisfeito para o encantado, nem tanto.', 'Now the range, from −0.180 to −0.023, lies entirely below zero. And it makes sense: going from dissatisfied to satisfied keeps the customer. From satisfied to delighted, not so much.', async (t) => { await t.dobra(0); await t.ve([1, 10, 4], [1, 10, 5]) }],
      ] },
    { nome: ['O que fazer com isso', 'What to do with it'], tela: ['primeiro item de "O que fazer" e Critério.', 'first item in "What to do" and Criterion.'], segue: true,
      falas: [
        ['Achar curva não derruba o seu modelo. O coeficiente continua sendo o efeito médio.', 'Finding a curve does not bring your model down. The coefficient is still the average effect.', (t) => t.conselho(0)],
        ['E, se nenhuma aparecer, melhor ainda: você pode escrever que o modelo em reta está bem sustentado.', 'And, if none shows up, even better: you can write that the straight model is well supported.', (t) => t.criterio(0)],
      ] },
    relatar([
      ['Que testou <strong>todos</strong> os caminhos', 'That you tested <strong>all</strong> the paths', 'No artigo, diga que testou todos os caminhos, e não só o que deu curva.', 'In the paper, say that you tested all the paths, and not just the one that curved.'],
      ['O termo ao quadrado, a <strong>faixa</strong> e o f²', 'The squared term, the <strong>range</strong> and f²', 'Dê o termo ao quadrado, a faixa e o tamanho.', 'Give the squared term, the range and the size.'],
      ['O <strong>gráfico</strong>, se houver curva', 'The <strong>chart</strong>, if there is a curve', 'E mostre o gráfico, se houver curva.', 'And show the chart, if there is a curve.'],
    ]),
    enganos([
      ['Criar a teoria <strong>depois</strong> da curva', 'Making up the theory <strong>after</strong> the curve', 'Erro comum: ver a curva e inventar a teoria depois. Se não esperava, chame de achado a confirmar.', 'A common mistake: seeing the curve and making up the theory afterwards. If you did not expect it, call it a finding to confirm.'],
      ['Ler “perde força” como “<strong>prejudica</strong>”', 'Reading “loses strength” as “<strong>harms</strong>”', 'Outro: ler perde força como prejudica. A linha pode continuar subindo, só mais devagar.', 'Another: reading loses strength as harms. The line may keep climbing, just more slowly.'],
    ]),
    guardar([
      ['Quadrado significativo: <strong>há curva</strong>', 'Significant square: <strong>there is a curve</strong>', 'Para guardar. Quadrado significativo quer dizer curva.', 'To remember. A significant square means a curve.'],
      ['Negativo <strong>perde força</strong>, positivo <strong>ganha</strong>', 'Negative <strong>loses strength</strong>, positive <strong>gains</strong>', 'Em um efeito que sobe, negativo perde força e positivo ganha.', 'In an effect that climbs, negative loses strength and positive gains it.'],
      ['Olhe o <strong>tamanho</strong> e o gráfico', 'Look at the <strong>size</strong> and the chart', 'E olhe sempre o tamanho e o gráfico.', 'And always look at the size and the chart.'],
    ]),
  ],
  fora: {},
  artigo: ['Como verificação de robustez, testaram-se termos quadráticos em todos os caminhos (dois estágios; 1.000 subamostras). Somente o efeito da satisfação sobre a lealdade mostrou curvatura (β do quadrado = −0,10; IC 95% [−0,18; −0,02]; p = 0,013; f² = 0,04): o efeito perde força nos níveis altos de satisfação.', 'As a robustness check, quadratic terms were tested in all paths (two-stage; 1,000 subsamples). Only the effect of satisfaction on loyalty showed curvature (β of the square = −0.10; 95% CI [−0.18; −0.02]; p = 0.013; f² = 0.04): the effect loses strength at high levels of satisfaction.'],
  erros: [
    ['Relatar só o caminho em que a curva apareceu.', 'Reporting only the path where the curve showed up.'],
    ['Inventar a teoria depois do resultado.', 'Making up the theory after the result.'],
    ['Ignorar que muitos testes geram falsos achados.', 'Ignoring that many tests generate false findings.'],
    ['Confundir perder força com mudar de direção.', 'Confusing losing strength with changing direction.'],
  ],
  exercicio: ['No exemplo dos celulares, compare a coluna Reta sozinha com a Parte reta, com o quadrado. O efeito médio mudou muito?', 'In the mobile phone example, compare the column for the straight line alone with the one for the straight part with the square. Did the average effect change much?'],
}
