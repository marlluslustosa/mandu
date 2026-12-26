import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const sino = (x, w, c) => `<path d="M${x - w * 2} 230C${x - w} 225 ${x - w * 0.7} 60 ${x} 60C${x + w * 0.7} 60 ${x + w} 225 ${x + w * 2} 230Z" fill="${c}" fill-opacity=".45" stroke="${c}" stroke-width="4"/>`
export default {
  titulo: ['Escolher um ponto de corte', 'Choose a cutoff'],
  arquivo: ['curva-roc-e-ponto-de-corte', 'roc-curve-and-cutoff'],
  exemplos: ['Peso da mãe e baixo peso ao nascer (n = 189) e retorno à prisão (n = 432)', 'Mother’s weight and low birth weight (n = 189) and return to prison (n = 432)'],
  receitas: ['data:roc birth', 'data:roc release'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Avaliar se uma pontuação separa dois grupos, ler área, sensibilidade e especificidade, entender que todo corte troca um erro por outro e saber quando não usar corte nenhum.', 'Assess whether a score separates two groups, read area, sensitivity and specificity, understand that every cutoff trades one error for another and know when not to use a cutoff at all.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A partir de quanto é febre?', 'From what point is it a fever?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['A partir de quanto é febre?', 'From what point is it a fever?'], ['Corte baixo: alarme à toa', 'Low cutoff: false alarms'], ['Corte alto: doente que <strong>escapa</strong>', 'High cutoff: sick people who <strong>slip through</strong>']),
      falas: [
        ['A partir de que temperatura você diz que é febre? Se o corte for baixo demais, muita gente saudável toma remédio à toa.', 'From what temperature do you call it a fever? If the cutoff is too low, many healthy people take medicine for nothing.', (t) => t.revela(1)],
        ['Se for alto demais, gente doente volta para casa sem cuidado.', 'If it is too high, sick people go home without care.', (t) => t.revela(2)],
        ['Todo corte tem esse dilema. A curva ROC mostra todos os cortes de uma vez.', 'Every cutoff has this dilemma. The ROC curve shows all the cutoffs at once.'],
      ] },
    { nome: ['Dois acertos, dois erros', 'Two hits, two errors'], tela: ['cartão: duas curvas sobrepostas com uma linha de corte.', 'card: two overlapping curves with a cutoff line.'],
      cartao: (t) => d(t.L('Mudar o corte troca um erro por outro', 'Moving the cutoff trades one error for another'), 900, 320, `${sino(330, 100, '#1f5c66')}${sino(560, 100, '#e08a1e')}<line x1="100" y1="230" x2="800" y2="230" stroke="#48646a" stroke-width="3"/><text x="290" y="270" text-anchor="middle" font-size="25" fill="#1f5c66">${t.L('sem o problema', 'without the problem')}</text><text x="610" y="270" text-anchor="middle" font-size="25" fill="#b45f00">${t.L('com o problema', 'with the problem')}</text><g data-p="1"><line x1="445" y1="20" x2="445" y2="245" stroke="#8c2f2f" stroke-width="6"/><text x="445" y="310" text-anchor="middle" font-size="25" fill="#8c2f2f">${t.L('corte', 'cutoff')}</text></g>`),
      falas: [
        ['Quase sempre os dois grupos se misturam no meio. Onde quer que você corte, alguém fica do lado errado.', 'The two groups almost always overlap in the middle. Wherever you cut, someone ends up on the wrong side.', (t) => t.revela(1)],
        ['Sensibilidade é, de quem tem o problema, quantos o corte acha.', 'Sensitivity is, of those with the problem, how many the cutoff finds.'],
        ['Especificidade é, de quem não tem, quantos ele deixa em paz.', 'Specificity is, of those without it, how many it leaves in peace.'],
        ['Mova o corte para um lado, e uma sobe enquanto a outra desce.', 'Move the cutoff to one side, and one goes up while the other goes down.'],
      ] },
    usar([
      ['Um resultado de <strong>sim ou não</strong>', 'A <strong>yes or no</strong> outcome', 'Use quando existe uma resposta de sim ou não conhecida: teve a doença, voltou, comprou.', 'Use it when there is a known yes or no answer: had the disease, came back, bought it.'],
      ['Um <strong>número</strong> que talvez o denuncie', 'A <strong>number</strong> that may give it away', 'E um número que talvez a denuncie: uma pontuação, uma idade, um exame.', 'And a number that may give it away: a score, an age, a lab test.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos nascimentos; três campos.', 'births example; three fields.'],
      falas: [
        ['O exemplo tem 189 nascimentos. O que se quer descobrir: quais bebês nasceram com baixo peso.', 'The example has 189 births. What we want to find out: which babies were born with low weight.', async (t) => { await t.receita('data:roc birth'); await t.aponta(t.campo(0)) }],
        ['Os números que podem apontar: a idade e o peso da mãe, em libras.', 'The numbers that may point to it: the mother’s age and weight, in pounds.', (t) => t.aponta(t.campo(1))],
        ['Aqui, qual das respostas é a procurada. No caso, sim.', 'Here, which of the answers we are looking for. In this case, yes.', async (t) => { await t.mais(); await t.aponta(t.campo(2)) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Primeiro: separa mesmo?', 'First: does it really separate?'], tela: ['tabela Separa bem os grupos e seção Critério.', 'Does it separate the groups well table and Criterion section.'], segue: true,
      falas: [
        ['Antes de escolher um corte, veja se o número serve. A área sob a curva do peso da mãe é 0,613.', 'Before choosing a cutoff, see whether the number is any use. The area under the curve for the mother’s weight is 0.613.', (t) => t.ve([0, 0, 1])],
        ['Imagine sortear uma mãe de cada grupo. A área é a chance de o peso apontar a certa.', 'Imagine drawing one mother from each group. The area is the chance that weight points to the right one.'],
        ['Com 0,50 é o mesmo que sortear. A partir de 0,70 é aceitável, e de 0,80, excelente.', 'At 0.50 it is the same as a coin toss. From 0.70 it is acceptable, and from 0.80, excellent.', (t) => t.criterio(0)],
        ['Então 0,613 é pouco. O valor-p de 0,012 diz que não é puro acaso, mas não diz que é bom.', 'So 0.613 is little. The p-value of 0.012 says it is not pure chance, but it does not say it is good.', (t) => t.ve([0, 0, 1], [0, 0, 4])],
      ] },
    { nome: ['Ler a curva', 'Read the curve'], tela: ['gráfico da curva ROC.', 'ROC curve chart.'], segue: true,
      falas: [
        ['Cada ponto da curva é um corte possível. Subir é achar mais casos. Ir para a direita é dar mais alarme à toa.', 'Each point on the curve is a possible cutoff. Going up is finding more cases. Going right is giving more false alarms.', (t) => t.aponta(t.fig(0))],
        ['A curva perfeita encosta no canto de cima, à esquerda. A diagonal é o sorteio. As duas aqui andam perto da diagonal.', 'The perfect curve touches the upper left corner. The diagonal is the coin toss. Both curves here run close to the diagonal.'],
      ] },
    { nome: ['O corte sugerido', 'The suggested cutoff'], tela: ['tabela Onde cortar.', 'Where to cut table.'], segue: true,
      falas: [
        ['O corte sugerido para o peso da mãe é até 111,00 libras. São mães leves, uns 50 quilos.', 'The suggested cutoff for the mother’s weight is up to 111.00 pounds. These are light mothers, about 50 kilos.', (t) => t.ve([1, 0, 1])],
        ['Ele acha 42,4% dos bebês com baixo peso e deixa em paz 78,5% dos outros. Mais da metade dos casos escapa.', 'It finds 42.4% of the babies with low weight and leaves 78.5% of the others in peace. More than half of the cases slip through.', (t) => t.ve([1, 0, 2], [1, 0, 3])],
        ['A idade faz o contrário: com 27,50 anos, acha 88,1%, mas só deixa em paz 27,7%. Quase todo mundo vira alarme.', 'Age does the opposite: at 27.50 years, it finds 88.1%, but leaves only 27.7% in peace. Almost everyone becomes an alarm.', (t) => t.ve([1, 1, 1], [1, 1, 2], [1, 1, 3])],
      ] },
    { nome: ['Quando o corte acusa, acerta?', 'When it raises the alarm, is it right?'], tela: ['coluna Acerto se passar.', 'Right if it passes column.'], segue: true,
      falas: [
        ['Outra pergunta, a de quem recebe o resultado: se o corte me acusou, tenho mesmo o problema? Aqui, 47,2%.', 'Another question, the one asked by whoever gets the result: if it flagged me, do I really have the problem? Here, 47.2%.', (t) => t.ve([1, 0, 4])],
        ['Esse número depende de quantos casos há na amostra. Em um lugar onde o problema é raro, ele cai muito.', 'That number depends on how many cases there are in the sample. Where the problem is rare, it drops a lot.'],
      ] },
    { nome: ['Qual erro custa mais?', 'Which error costs more?'], tela: ['terceiro item de "O que fazer" e corte de Youden.', 'third item in "What to do" and the Youden cutoff.'], segue: true,
      falas: [
        ['O corte sugerido trata os dois erros como iguais. Na vida, raramente são.', 'The suggested cutoff treats both errors as equal. In life, they rarely are.', (t) => t.criterio(1)],
        ['Para uma doença grave e com tratamento simples, prefira errar por alarme. Para uma cirurgia arriscada, prefira ter certeza.', 'For a serious disease with a simple treatment, prefer to err on the side of alarm. For risky surgery, prefer to be sure.'],
        ['E ele foi escolhido nestes mesmos dados, então parece melhor do que é. Confira em outra amostra.', 'And it was chosen in these same data, so it looks better than it is. Check it in another sample.', (t) => t.conselho(2)],
      ] },
    { nome: ['Um corte que mexe com gente', 'A cutoff that touches people'], tela: ['relatório do retorno à prisão.', 'return to prison report.'], segue: true,
      falas: [
        ['Segundo exemplo: 432 homens que saíram da prisão. A idade ou as condenações anteriores apontam quem volta?', 'Second example: 432 men who left prison. Do age or previous convictions point to who goes back?', (t) => t.outra('data:roc release')],
        ['A idade chega a 0,640 de área, e as condenações, a 0,596. Pouco, nos dois casos.', 'Age reaches an area of 0.640, and convictions, 0.596. Little, in both cases.', (t) => t.ve([0, 1, 1], [0, 0, 1])],
        ['Significativo, e mesmo assim a ferramenta diz para não usar o corte. Decidir a vida de alguém com isso seria quase um sorteio.', 'Significant, and even so the tool says not to use the cutoff. Deciding someone’s life with it would be almost a coin toss.', (t) => t.conselho(0)],
      ] },
    relatar([
      ['A área, com a <strong>faixa</strong>', 'The area, with its <strong>range</strong>', 'No artigo, dê a área sob a curva com a faixa de 95%.', 'In the paper, give the area under the curve with the 95% range.'],
      ['O corte e <strong>como foi escolhido</strong>', 'The cutoff and <strong>how it was chosen</strong>', 'Diga o corte e como ele foi escolhido.', 'State the cutoff and how it was chosen.'],
      ['<strong>Sensibilidade e especificidade</strong>, sempre as duas', '<strong>Sensitivity and specificity</strong>, always both', 'E dê a sensibilidade e a especificidade, sempre as duas juntas.', 'And give sensitivity and specificity, always both together.'],
    ]),
    enganos([
      ['Mostrar só o lado <strong>bonito</strong>', 'Showing only the <strong>pretty</strong> side', 'Erro comum: mostrar só a sensibilidade alta e esconder os alarmes à toa.', 'A common mistake: showing only the high sensitivity and hiding the false alarms.'],
      ['Usar o corte de <strong>outra população</strong>', 'Using the cutoff from <strong>another population</strong>', 'Outro: copiar o corte de outro país ou de outra idade sem conferir.', 'Another: copying the cutoff from another country or age group without checking.'],
    ]),
    guardar([
      ['Primeiro a <strong>área</strong>, depois o corte', 'First the <strong>area</strong>, then the cutoff', 'Para guardar. Primeiro veja a área, depois pense no corte.', 'To remember. First look at the area, then think about the cutoff.'],
      ['Todo corte <strong>troca um erro por outro</strong>', 'Every cutoff <strong>trades one error for another</strong>', 'Todo corte troca um erro por outro.', 'Every cutoff trades one error for another.'],
      ['Quem escolhe é o <strong>custo de errar</strong>', 'The <strong>cost of being wrong</strong> decides', 'E quem escolhe o corte é o custo de cada erro.', 'And what chooses the cutoff is the cost of each error.'],
    ]),
  ],
  fora: { 95: 'faixa de confiança', 50: 'conversão de 111 libras' },
  artigo: ['O peso da mãe discriminou pouco os nascimentos com baixo peso (área sob a curva ROC = 0,61; IC 95% [0,52; 0,70]; n = 189). No corte de Youden (≤ 111 libras), a sensibilidade foi de 42,4% e a especificidade, de 78,5%, valores insuficientes para uso individual.', 'Mother’s weight discriminated poorly between births with low weight (area under the ROC curve = 0.61; 95% CI [0.52; 0.70]; n = 189). At the Youden cutoff (≤ 111 pounds), sensitivity was 42.4% and specificity 78.5%, values insufficient for individual use.'],
  erros: [
    ['Escolher o corte sem olhar a área.', 'Choosing the cutoff without looking at the area.'],
    ['Relatar só a sensibilidade.', 'Reporting only the sensitivity.'],
    ['Não testar o corte em outra amostra.', 'Not testing the cutoff in another sample.'],
    ['Confundir sensibilidade com a chance de ter o problema.', 'Confusing sensitivity with the chance of having the problem.'],
  ],
  exercicio: ['Se o seu objetivo fosse não perder nenhum bebê com baixo peso, qual das duas medidas você usaria? A que custo?', 'If your goal were not to miss any baby with low weight, which of the two measurements would you use? At what cost?'],
}
