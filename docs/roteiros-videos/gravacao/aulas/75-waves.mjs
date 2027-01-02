import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const faixa = (y, nome, entra) => `<text x="150" y="${y + 29}" text-anchor="end" font-size="24">${nome}</text>${[0, 1, 2, 3, 4].map((i) => `<rect x="${180 + i * 130}" y="${y}" width="122" height="42" rx="6" fill="${i >= entra ? '#e0a458' : '#e4eff0'}" stroke="#1f5c66" stroke-width="2"/>`).join('')}`
export default {
  titulo: ['Quando cada um entrou em uma data', 'When each one joined on a different date'],
  arquivo: ['datas-diferentes', 'different-dates'],
  exemplos: ['Salário mínimo e emprego de jovens e proibição da bebida antes dos 21 anos, nos Estados Unidos', 'Minimum wage and youth employment and the drinking age of 21, in the United States'],
  receitas: ['data:waves minimum', 'data:waves traffic'],
  antes: ['Vídeo 59', 'Video 59'],
  objetivo: ['Medir o efeito de uma lei ou de um programa que começou em datas diferentes, sem comparar quem entrou com quem já tinha entrado.', 'Measure the effect of a law or program that started on different dates, without comparing those who joined with those who had already joined.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A lei que chegou aos poucos', 'The law that arrived little by little'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['A lei que chegou aos poucos', 'The law that arrived little by little'], ['Um lugar em 2004, outro em 2006, outro em 2007', 'One place in 2004, another in 2006, another in 2007'], ['Como saber se ela <strong>fez diferença</strong>?', 'How do we know if it <strong>made a difference</strong>?']),
      falas: [
        ['Uma lei nova raramente começa no mesmo dia em todo lugar.', 'A new law rarely starts on the same day everywhere.'],
        ['Um lugar adota em 2004, outro em 2006, outro em 2007.', 'One place adopts it in 2004, another in 2006, another in 2007.', (t) => t.revela(1)],
        ['O mesmo acontece com programas em escolas e empresas. Como saber se fez diferença?', 'The same happens with programs in schools and companies. How do we know if it made a difference?', (t) => t.revela(2)],
      ] },
    { nome: ['O erro escondido da conta comum', 'The hidden error of the usual calculation'], tela: ['cartão: três grupos ao longo de cinco anos.', 'card: three groups over five years.'],
      cartao: (t) => d(t.L('Compare com quem ainda não entrou', 'Compare with those who have not joined yet'), 900, 350, `${faixa(40, t.L('Entrou cedo', 'Joined early'), 1)}${faixa(110, t.L('Entrou tarde', 'Joined late'), 3)}${faixa(180, t.L('Nunca entrou', 'Never joined'), 9)}${[1, 2, 3, 4, 5].map((n, i) => `<text x="${241 + i * 130}" y="255" text-anchor="middle" font-size="22">${t.L('ano', 'year')} ${n}</text>`).join('')}<g data-p="1"><rect x="561" y="30" width="270" height="133" rx="12" fill="none" stroke="#a33" stroke-width="5"/><text x="450" y="312" text-anchor="middle" font-size="26" fill="#a33">${t.L('Errado: comparar quem entrou com quem já tinha entrado', 'Wrong: comparing those who joined with those who already had')}</text></g>`),
      falas: [
        ['No vídeo 59, todos entravam juntos, e a conta era simples. Com datas diferentes, aparece um problema.', 'In video 59, everyone joined together, and the calculation was simple. With different dates, a problem appears.'],
        ['A conta comum usa, às vezes, quem entrou cedo como comparação para quem entrou tarde. Mas quem entrou cedo já mudou.', 'The usual calculation sometimes uses those who joined early as the comparison for those who joined late. But those who joined early have already changed.', (t) => t.revela(1)],
        ['O resultado pode sair errado, até com o sinal trocado. A saída é comparar só com quem ainda não entrou.', 'The result may come out wrong, even with the opposite sign. The way out is to compare only with those who have not joined yet.'],
      ] },
    usar([
      ['Entradas em <strong>datas diferentes</strong>', 'Joining on <strong>different dates</strong>', 'Use quando cada cidade, escola ou empresa entrou em uma data.', 'Use it when each city, school or company joined on its own date.'],
      ['Medidas <strong>antes e depois</strong> de cada uma', 'Measures <strong>before and after</strong> for each one', 'Você precisa de medidas antes e depois da entrada, e de alguém para comparar.', 'You need measures before and after joining, and someone to compare with.'],
      ['Todos na mesma data: <strong>vídeo 59</strong>', 'Everyone on the same date: <strong>video 59</strong>', 'Se todos entraram na mesma data, a janela do vídeo 59 basta.', 'If everyone joined on the same date, the window in video 59 is enough.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do salário mínimo; quem se repete, momento e data de entrada.', 'minimum wage example; who repeats, time and date of joining.'],
      falas: [
        ['Abro o exemplo do salário mínimo. O resultado é o emprego de adolescentes em cada condado americano.', 'I open the minimum wage example. The outcome is the employment of teenagers in each American county.', async (t) => { await t.receita('data:waves minimum'); await t.aponta(t.campo(0).locator('select')) }],
        ['Digo quem se repete, o condado, e o momento de cada medida, o ano.', 'I say who repeats, the county, and the time of each measure, the year.', (t) => t.aponta(t.campo(1).locator('select'), t.campo(2).locator('select'))],
        ['E a coluna com o ano em que cada um entrou. Iniciar.', 'And the column with the year in which each one joined. Start.', async (t) => { await t.aponta(t.campo(3).locator('select')); await t.seg(1.4); await t.inicia() }],
      ] },
    { nome: ['Entrar fez diferença?', 'Did joining make a difference?'], tela: ['tabela Entrar fez diferença?', 'Did joining make a difference? table.'], segue: true,
      falas: [
        ['No conjunto, o efeito é -0,031. O emprego está em logaritmo, e isso dá uma queda de cerca de três por cento.', 'Overall, the effect is -0.031. Employment is on a log scale, and that means a drop of about three percent.', (t) => t.ve([0, 0, 1])],
        ['O valor-p é 0,013. Dificilmente é só acaso.', 'The p-value is 0.013. It is hardly chance alone.', (t) => t.ve([0, 0, 3])],
        ['Quem entrou em 2004 caiu mais: -0,080. Nos outros dois grupos, sozinhos, não há evidência de queda.', 'Those who joined in 2004 fell more: -0.080. In the other two groups, on their own, there is no evidence of a drop.', (t) => t.ve([0, 1, 1])],
      ] },
    { nome: ['O efeito com o tempo', 'The effect over time'], tela: ['gráfico do efeito antes e depois da entrada.', 'chart of the effect before and after joining.'], segue: true,
      falas: [
        ['Este gráfico é o coração da análise. O zero é o momento da entrada. À esquerda, o antes. À direita, o depois.', 'This chart is the heart of the analysis. Zero is the moment of joining. On the left, before. On the right, after.', (t) => t.aponta(t.fig(0))],
        ['No ano da entrada, a queda é pequena: -0,020.', 'In the year of joining, the drop is small: -0.020.', (t) => t.ve([1, 3, 1])],
        ['Dois anos depois, chega a -0,137. Uma lei pode demorar a mostrar o efeito.', 'Two years later, it reaches -0.137. A law may take time to show its effect.', (t) => t.ve([1, 5, 1])],
      ] },
    { nome: ['Eles andavam juntos antes?', 'Did they move together before?'], tela: ['tabela Os grupos andavam juntos antes?', 'Did the groups move together before? table.'], segue: true,
      falas: [
        ['E o lado esquerdo? Antes da entrada, o efeito deveria ser zero. Se não for, os grupos já andavam separados.', 'And the left side? Before joining, the effect should be zero. If it is not, the groups were already drifting apart.'],
        ['O teste junta todos os momentos de antes. O valor-p é 0,168. Não há sinal de que andassem separados.', 'The test joins all the moments before. The p-value is 0.168. There is no sign that they were drifting apart.', (t) => t.ve([2, 0, 3])],
        ['Isso apoia a comparação, mas não prova. Olhe também o gráfico.', 'This supports the comparison, but does not prove it. Look at the chart too.', (t) => t.conselho(2)],
      ] },
    { nome: ['Quando não dá para concluir', 'When we cannot conclude'], tela: ['relatório da proibição da bebida antes dos 21 anos.', 'drinking age report.'], segue: true,
      falas: [
        ['Segundo exemplo: proibir a bebida antes dos 21 anos reduziu as mortes de jovens no trânsito?', 'Second example: did the drinking age of 21 reduce the traffic deaths of young people?', (t) => t.outra('data:waves traffic')],
        ['O efeito é 0,206, com faixa de -0,461 a 0,874. Ela passa pelo zero.', 'The effect is 0.206, with a range from -0.461 to 0.874. It crosses zero.', (t) => t.ve([0, 0, 1], [0, 0, 4], [0, 0, 5])],
        ['Não é prova de que a lei não funciona. São só 18 estados, divididos em grupos pequenos.', 'It is not proof that the law does not work. There are only 18 states, divided into small groups.', (t) => t.ve([0, 0, 6])],
        ['O próprio relatório avisa: com tão poucos, não dá nem para testar o antes.', 'The report itself warns: with so few, we cannot even test the before.', (t) => t.conselho(1)],
      ] },
    relatar([
      ['Quantos entraram <strong>em cada data</strong>', 'How many joined <strong>on each date</strong>', 'No artigo, diga quantos entraram em cada data, e com quem foram comparados.', 'In the paper, say how many joined on each date, and with whom they were compared.'],
      ['O efeito <strong>médio</strong>, com a faixa', 'The <strong>average</strong> effect, with the range', 'Dê o efeito médio, com a faixa de 95%.', 'Give the average effect, with the 95% range.'],
      ['O <strong>gráfico</strong> do antes e do depois', 'The <strong>chart</strong> of before and after', 'E mostre o gráfico. Quem avalia o seu trabalho vai procurar por ele.', 'And show the chart. Reviewers will look for it.'],
    ]),
    enganos([
      ['Um efeito só para todos, <strong>sem conferir</strong>', 'A single effect for everyone, <strong>unchecked</strong>', 'O erro mais comum é usar a conta de um efeito só e não conferir. O relatório mostra as duas lado a lado.', 'The most common mistake is using the single effect calculation and not checking. The report shows both side by side.'],
      ['Não olhar o <strong>antes</strong>', 'Not looking at <strong>before</strong>', 'Outro é não olhar o antes. Sem ele, ninguém sabe se a diferença já existia.', 'Another is not looking at before. Without it, no one knows if the difference was already there.'],
    ]),
    guardar([
      ['Compare com quem <strong>ainda não entrou</strong>', 'Compare with those who <strong>have not joined yet</strong>', 'Para guardar. Compare com quem ainda não entrou.', 'To remember. Compare with those who have not joined yet.'],
      ['Antes: perto de <strong>zero</strong>', 'Before: close to <strong>zero</strong>', 'Antes da entrada, os pontos devem ficar perto do zero.', 'Before joining, the points should be close to zero.'],
      ['O efeito pode <strong>mudar</strong> com o tempo', 'The effect may <strong>change</strong> over time', 'E o efeito pode mudar com o tempo.', 'And the effect may change over time.'],
    ]),
  ],
  fora: { 59: 'número de outro vídeo' },
  artigo: ['Como o aumento do salário mínimo ocorreu em anos diferentes, estimamos o efeito por grupo de entrada (Callaway e Sant’Anna). Em média, o logaritmo do emprego de adolescentes caiu 0,031 (EP = 0,012; IC 95%: −0,055 a −0,007). Antes da entrada, não houve sinal de trajetórias diferentes (qui-quadrado = 7,79; gl = 5; p = 0,168).', 'As the minimum wage increase took place in different years, we estimated the effect by entry group (Callaway and Sant’Anna). On average, log teen employment fell by 0.031 (SE = 0.012; 95% CI: −0.055 to −0.007). Before entry, there was no sign of different trends (chi-square = 7.79; df = 5; p = 0.168).'],
  erros: [
    ['Usar um efeito só para todos quando as datas são diferentes.', 'Using a single effect for everyone when the dates differ.'],
    ['Não mostrar os momentos antes da entrada.', 'Not showing the moments before joining.'],
    ['Ler um teste sem evidência, com poucas unidades, como prova de que os grupos andavam juntos.', 'Reading a test without evidence, with few units, as proof that the groups moved together.'],
    ['Concluir que não há efeito porque a faixa inclui o zero.', 'Concluding that there is no effect because the range includes zero.'],
  ],
  exercicio: ['No exemplo do salário mínimo, peça para comparar só com quem nunca entrou. O efeito muda muito?', 'In the minimum wage example, ask to compare only with those who never joined. Does the effect change much?'],
}
