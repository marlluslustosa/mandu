import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Quanto tempo leva até acontecer', 'How long until it happens'],
  arquivo: ['tempo-ate-acontecer', 'time-to-event'],
  exemplos: ['Pacientes com câncer de pulmão (n = 227) e pessoas que saíram da prisão (n = 432)', 'Patients with lung cancer (n = 227) and people released from prison (n = 432)'],
  receitas: ['data:survival lung', 'data:survival release'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Entender por que quem ainda não chegou lá também conta, ler a curva de Kaplan-Meier, o log-rank e a razão de risco de Cox.', 'Understand why those who have not got there yet also count, read the Kaplan-Meier curve, the log-rank test and the Cox hazard ratio.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Quem ainda não saiu', 'Those who have not left yet'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Quanto tempo um cliente fica?', 'How long does a customer stay?'], ['Ana cancelou no mês 5. Beto, no mês 9', 'Ana cancelled in month 5. Beto, in month 9'], ['Caio <strong>ainda é cliente</strong>. O que fazer com o Caio?', 'Caio <strong>is still a customer</strong>. What do we do with Caio?']),
      falas: [
        ['Quanto tempo um cliente fica? Ana cancelou no mês 5, e Beto, no mês 9.', 'How long does a customer stay? Ana cancelled in month 5, and Beto, in month 9.', (t) => t.revela(1)],
        ['Mas Caio ainda é cliente. O que fazer com ele?', 'But Caio is still a customer. What do we do with Caio?', (t) => t.revela(2)],
        ['Se você tirar o Caio da conta, joga fora justamente os clientes mais fiéis. A média sai baixa demais.', 'If you leave Caio out, you throw away the most loyal customers. The average comes out too low.'],
      ] },
    { nome: ['Contar até onde se viu', 'Count as far as you saw'], tela: ['cartão: três linhas de tempo.', 'card: three timelines.'],
      cartao: (t) => d(t.L('Cada linha é uma pessoa', 'Each line is a person'), 900, 300, `<line x1="140" y1="255" x2="860" y2="255" stroke="#48646a" stroke-width="3"/><text x="500" y="292" text-anchor="middle" font-size="24" fill="#48646a">${t.L('meses', 'months')}</text>${[['Ana', 300, 60, 1], ['Beto', 588, 120, 1], ['Caio', 800, 180, 0]].map(([n, x, y, fim]) => `<g data-p="${fim ? 1 : 2}"><text x="120" y="${y + 9}" text-anchor="end" font-size="27" fill="#0f2f36">${n}</text><line x1="140" y1="${y}" x2="${x}" y2="${y}" stroke="${fim ? '#1f5c66' : '#b45f00'}" stroke-width="8"/>${fim ? `<path d="M${x - 14} ${y - 14}L${x + 14} ${y + 14}M${x + 14} ${y - 14}L${x - 14} ${y + 14}" stroke="#8c2f2f" stroke-width="7"/>` : `<path d="M${x - 4} ${y - 17}L${x + 26} ${y}L${x - 4} ${y + 17}z" fill="#b45f00"/><text x="${x - 60}" y="${y + 45}" text-anchor="middle" font-size="23" fill="#b45f00">${t.L('até aqui, não', 'not so far')}</text>`}</g>`).join('')}`),
      falas: [
        ['Para Ana e Beto, sabemos o dia em que aconteceu.', 'For Ana and Beto, we know the day it happened.', (t) => t.revela(1)],
        ['Para o Caio, sabemos só que até hoje não aconteceu. Isso é informação, e das boas. Chama-se dado censurado.', 'For Caio, we only know that it has not happened so far. That is information, and good information. It is called censored data.', (t) => t.revela(2)],
        ['A análise de sobrevivência usa cada um até onde foi observado. O nome vem da medicina, mas serve para qualquer espera.', 'Survival analysis uses each one as far as they were observed. The name comes from medicine, but it works for any waiting time.'],
      ] },
    usar([
      ['Você tem <strong>tempo</strong> e <strong>sim ou não</strong>', 'You have <strong>time</strong> and <strong>yes or no</strong>', 'Use quando você tem duas colunas: quanto tempo observou e se aconteceu ou não.', 'Use it when you have two columns: how long you observed and whether it happened.'],
      ['Cancelar, desistir, <strong>conseguir emprego</strong>', 'Cancel, drop out, <strong>get a job</strong>', 'Tempo até cancelar, até desistir do curso, até conseguir emprego.', 'Time until cancelling, until dropping out of a course, until getting a job.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos pacientes; os campos.', 'patients example; the fields.'],
      falas: [
        ['O primeiro exemplo é da medicina: pacientes com câncer de pulmão. É um tema duro, e é também onde o método mais ajuda.', 'The first example is from medicine: patients with lung cancer. It is a hard subject, and also where the method helps the most.', (t) => t.receita('data:survival lung')],
        ['Aqui o tempo, em dias acompanhados. E aqui o acontecimento: morreu ou não.', 'Here the time, in days of follow-up. And here the event: whether they died.', (t) => t.aponta(t.campo(0), t.campo(1))],
        ['Vamos comparar homens e mulheres, e considerar também a idade e a limitação no dia a dia.', 'Let us compare men and women, and also consider age and how limited they are in daily life.', (t) => t.aponta(t.campo(2))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Tempo mediano', 'Median time'], tela: ['tabela Quanto tempo leva.', 'How long does it take table.'], segue: true,
      falas: [
        ['O tempo mediano é quando metade do grupo já passou pelo acontecimento. Entre as mulheres, 426 dias. Entre os homens, 270.', 'The median time is when half of the group has had the event. Among women, 426 days. Among men, 270.', (t) => t.ve([0, 0, 3], [0, 1, 3])],
        ['As faixas nem se tocam. A das mulheres começa em 348, e a dos homens termina em 320.', 'The ranges do not even touch. The one for women starts at 348, and the one for men ends at 320.', (t) => t.ve([0, 0, 4], [0, 1, 5])],
      ] },
    { nome: ['A curva', 'The curve'], tela: ['gráfico de Kaplan-Meier.', 'Kaplan-Meier chart.'], segue: true,
      falas: [
        ['O gráfico começa em 100% e desce um degrau a cada acontecimento. Curva mais alta quer dizer que demora mais.', 'The chart starts at 100% and goes down one step at each event. A higher curve means it takes longer.', (t) => t.aponta(t.fig(0))],
        ['No fim, há pouca gente em observação, e a curva fica instável. Não leia demais a ponta direita.', 'At the end, few people are still under observation, and the curve becomes unstable. Do not read too much into the right end.'],
      ] },
    { nome: ['As curvas são diferentes?', 'Are the curves different?'], tela: ['tabela do log-rank.', 'log-rank table.'], segue: true,
      falas: [
        ['O teste log-rank compara as curvas inteiras. Valor-p de 0,002: são diferentes.', 'The log-rank test compares the whole curves. P-value of 0.002: they are different.', (t) => t.ve([1, 0, 3])],
      ] },
    { nome: ['O que apressa ou atrasa', 'What speeds it up or slows it down'], tela: ['tabela da razão de risco.', 'hazard ratio table.'], segue: true,
      falas: [
        ['A última tabela junta tudo. A razão de risco compara a chance de acontecer a cada momento. Acima de 1, acontece mais cedo.', 'The last table puts everything together. The hazard ratio compares the chance of it happening at each moment. Above 1, it happens sooner.', (t) => t.aponta(t.tab(2).locator('thead'))],
        ['Nos homens, 1,738: risco 74% maior que o das mulheres, com a mesma idade e a mesma limitação.', 'For men, 1.738: a risk 74% higher than for women, with the same age and the same limitation.', (t) => t.ve([2, 0, 1])],
        ['A idade, 1,011, tem valor-p de 0,232. Depois de contar a limitação, ela não acrescenta.', 'Age, 1.011, has a p-value of 0.232. Once limitation is counted, it adds nothing.', (t) => t.ve([2, 1, 1], [2, 1, 4])],
      ] },
    { nome: ['Quando poucos chegam lá', 'When few get there'], tela: ['relatório da reincidência.', 'release report.'], segue: true,
      falas: [
        ['Segundo exemplo: 432 pessoas que saíram da prisão. Metade recebeu ajuda financeira. Quanto tempo até uma nova prisão?', 'Second example: 432 people released from prison. Half of them received financial aid. How long until a new arrest?', (t) => t.outra('data:survival release')],
        ['O tempo mediano aparece como travessão. Não é erro: menos da metade foi presa de novo, então a mediana ainda não existe.', 'The median time appears as a dash. It is not an error: fewer than half were arrested again, so the median does not exist yet.', (t) => t.ve([0, 0, 3], [0, 1, 3])],
        ['Com a ajuda, 22% voltaram. Sem ela, 31%.', 'With the aid, 22% went back. Without it, 31%.', (t) => t.ve([0, 1, 2], [0, 0, 2])],
      ] },
    { nome: ['Bem na fronteira', 'Right on the border'], tela: ['log-rank e linha da ajuda.', 'log-rank and aid row.'], segue: true,
      falas: [
        ['E o valor-p é 0,050, bem na fronteira. Não brigue com a terceira casa decimal.', 'And the p-value is 0.050, right on the border. Do not fight over the third decimal place.', (t) => t.ve([1, 0, 3])],
        ['Olhe o tamanho e a faixa: a razão de risco é 0,707, de 0,487 a 1,026. Pode reduzir muito, ou não mudar nada.', 'Look at the size and the range: the hazard ratio is 0.707, from 0.487 to 1.026. It may reduce it a lot, or change nothing.', (t) => t.ve([2, 0, 1], [2, 0, 2], [2, 0, 3])],
        ['Escreva assim: resultado promissor e incerto.', 'Write it like this: a promising and uncertain result.'],
      ] },
    { nome: ['A suposição do método', 'What the method assumes'], tela: ['último item de "O que fazer" e Critério.', 'last item in "What to do" and Criterion.'], segue: true,
      falas: [
        ['A regressão de Cox supõe que a razão de risco é a mesma o tempo todo. Se as curvas se cruzam no gráfico, essa suposição cai.', 'Cox regression assumes that the hazard ratio is the same all the time. If the curves cross in the chart, that assumption fails.', (t) => t.criterio(2)],
        ['E ela supõe que quem saiu da pesquisa saiu por outro motivo. Se os mais doentes somem, o resultado engana.', 'And it assumes that those who left the study left for some other reason. If the sickest disappear, the result misleads.'],
      ] },
    relatar([
      ['Quantos casos e <strong>quantos acontecimentos</strong>', 'How many cases and <strong>how many events</strong>', 'No artigo, dê o número de casos e o de acontecimentos.', 'In the paper, give the number of cases and the number of events.'],
      ['Mediana com faixa e o <strong>gráfico</strong>', 'Median with its range and the <strong>chart</strong>', 'A mediana com a faixa, e o gráfico das curvas.', 'The median with its range, and the chart of the curves.'],
      ['Razão de risco com <strong>faixa</strong>', 'Hazard ratio with its <strong>range</strong>', 'E a razão de risco, com a faixa e as outras variáveis da conta.', 'And the hazard ratio, with its range and the other variables in the calculation.'],
    ]),
    enganos([
      ['Tirar quem <strong>ainda não chegou lá</strong>', 'Dropping those who <strong>have not got there</strong>', 'Erro comum: apagar quem ainda não passou pelo acontecimento.', 'A common mistake: deleting those who have not had the event yet.'],
      ['Ler 1,74 como “<strong>74% morreram</strong>”', 'Reading 1.74 as “<strong>74% died</strong>”', 'Outro: ler a razão de risco como porcentagem de pessoas. Ela compara ritmos, e não contagens.', 'Another: reading the hazard ratio as a percentage of people. It compares pace, and not counts.'],
    ]),
    guardar([
      ['“Ainda não” <strong>também é dado</strong>', '“Not yet” <strong>is data too</strong>', 'Para guardar. Ainda não também é dado.', 'To remember. Not yet is data too.'],
      ['Curva mais alta: <strong>demora mais</strong>', 'Higher curve: <strong>takes longer</strong>', 'Curva mais alta quer dizer que demora mais.', 'A higher curve means it takes longer.'],
      ['Razão acima de 1: <strong>mais cedo</strong>', 'Ratio above 1: <strong>sooner</strong>', 'E razão de risco acima de 1 quer dizer mais cedo.', 'And a hazard ratio above 1 means sooner.'],
    ]),
  ],
  fora: { 426: '426,0 no relatório', 270: '270,0', 348: '348,0', 320: '320,0', 5: 'exemplo do cartão', 9: 'exemplo do cartão', 100: 'início da curva', '1,74': '1,738 arredondado' },
  artigo: ['O tempo até a morte foi analisado em 227 pacientes, com 164 mortes. A mediana foi de 426 dias entre as mulheres (IC 95% [348; 550]) e de 270 entre os homens (IC 95% [218; 320]), com curvas diferentes no log-rank, χ²(1) = 10,01; p = 0,002. Na regressão de Cox, ajustada por idade e limitação, o risco dos homens foi maior (razão de risco = 1,74; IC 95% [1,25; 2,41]).', 'Time to death was analyzed in 227 patients, with 164 deaths. The median was 426 days for women (95% CI [348, 550]) and 270 for men (95% CI [218, 320]), with different curves in the log-rank test, χ²(1) = 10.01; p = 0.002. In the Cox regression, adjusted for age and limitation, the risk for men was higher (hazard ratio = 1.74; 95% CI [1.25, 2.41]).'],
  erros: [
    ['Excluir os casos sem o acontecimento.', 'Excluding cases without the event.'],
    ['Calcular a média do tempo como se todos tivessem terminado.', 'Averaging the time as if everyone had finished.'],
    ['Não olhar se as curvas se cruzam.', 'Not looking at whether the curves cross.'],
    ['Tratar 0,050 como diferente de 0,049.', 'Treating 0.050 as different from 0.049.'],
  ],
  exercicio: ['No segundo exemplo, leia a linha da idade. Ser mais velho aumenta ou diminui o risco de uma nova prisão?', 'In the second example, read the age row. Does being older raise or lower the risk of a new arrest?'],
}
