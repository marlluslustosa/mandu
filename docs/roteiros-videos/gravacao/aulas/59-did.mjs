import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Quem mudou mais: diferenças em diferenças', 'Who changed more: difference in differences'],
  arquivo: ['diferencas-em-diferencas', 'difference-in-differences'],
  exemplos: ['Programa de bem-estar (n = 320, dados simulados) e curso para desempregados (n = 899)', 'Wellness program (n = 320, simulated data) and a course for unemployed people (n = 899)'],
  receitas: ['data:did wellbeing', 'data:did jobs'],
  antes: ['Vídeo 20', 'Video 20'],
  objetivo: ['Descontar o que mudou para todo mundo, ler o efeito de um programa ou de uma lei e entender a suposição das trajetórias paralelas.', 'Discount what changed for everyone, read the effect of a program or a law and understand the parallel trends assumption.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Melhorou, mas todo mundo melhorou', 'It got better, but so did everyone'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['A nova lei diminuiu os acidentes?', 'Did the new law reduce accidents?'], ['Na cidade <strong>com</strong> a lei: menos 30', 'In the town <strong>with</strong> the law: 30 fewer'], ['Na cidade <strong>sem</strong> a lei: menos 20', 'In the town <strong>without</strong> it: 20 fewer']),
      falas: [
        ['A cidade fez uma lei de trânsito, e os acidentes caíram 30. Sucesso?', 'The town passed a traffic law, and accidents dropped by 30. A success?', (t) => t.revela(1)],
        ['Na cidade vizinha, sem lei nenhuma, caíram 20. A gasolina tinha ficado mais cara, e todo mundo dirigiu menos.', 'In the next town, with no law at all, they dropped by 20. Fuel had become more expensive, and everyone drove less.', (t) => t.revela(2)],
        ['O efeito da lei é a diferença das diferenças: 10.', 'The effect of the law is the difference between the differences: 10.'],
      ] },
    { nome: ['O que teria acontecido', 'What would have happened'], tela: ['cartão: duas linhas e a trajetória imaginada.', 'card: two lines and the imagined trajectory.'],
      cartao: (t) => d(t.L('Uma diferença menos a outra', 'One difference minus the other'), 860, 350, `<line x1="80" y1="310" x2="800" y2="310" stroke="#48646a" stroke-width="3"/><text x="180" y="342" text-anchor="middle" font-size="24" fill="#48646a">${t.L('antes', 'before')}</text><text x="620" y="342" text-anchor="middle" font-size="24" fill="#48646a">${t.L('depois', 'after')}</text><line x1="180" y1="110" x2="620" y2="160" stroke="#b45f00" stroke-width="7"/><text x="400" y="105" text-anchor="middle" font-size="24" fill="#b45f00">${t.L('sem o programa', 'without the program')}</text><line x1="180" y1="150" x2="620" y2="275" stroke="#1f5c66" stroke-width="7"/><text x="360" y="262" text-anchor="middle" font-size="24" fill="#1f5c66">${t.L('com o programa', 'with the program')}</text><g data-p="1"><line x1="180" y1="150" x2="620" y2="200" stroke="#1f5c66" stroke-width="5" stroke-dasharray="12 9"/></g><g data-p="2"><path d="M640 200H655V275H640" fill="none" stroke="#8c2f2f" stroke-width="5"/><text x="670" y="247" font-size="26" font-weight="700" fill="#8c2f2f">${t.L('efeito', 'effect')}</text></g>`),
      falas: [
        ['O grupo sem o programa mostra o que mudaria de qualquer jeito.', 'The group without the program shows what would change anyway.'],
        ['Então imaginamos o grupo com programa andando em paralelo. É a linha tracejada.', 'So we imagine the group with the program moving in parallel. That is the dashed line.', (t) => t.revela(1)],
        ['A distância entre ela e o que aconteceu de verdade é o efeito.', 'The distance between it and what really happened is the effect.', (t) => t.revela(2)],
      ] },
    usar([
      ['Dois grupos, <strong>antes e depois</strong>', 'Two groups, <strong>before and after</strong>', 'Use quando um grupo recebeu algo novo, o outro não, e você mediu os dois antes e depois.', 'Use it when one group received something new, the other did not, and you measured both before and after.'],
      ['Uma lei, um curso, <strong>uma campanha</strong>', 'A law, a course, <strong>a campaign</strong>', 'Serve para uma lei, um curso, uma campanha, uma mudança na empresa.', 'It works for a law, a course, a campaign, a change in the company.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do bem-estar; os campos.', 'well-being example; the fields.'],
      falas: [
        ['O exemplo traz um programa de bem-estar com 320 pessoas. Metade fez, metade não. Dados simulados.', 'The example has a wellness program with 320 people. Half took it, half did not. Simulated data.', (t) => t.receita('data:did wellbeing')],
        ['Aqui, quem participou. Depois, o estresse antes, no mês 1, e o estresse nos três meses seguintes.', 'Here, who took part. Then, the stress before, in month 1, and the stress in the three following months.', (t) => t.aponta(t.campo(0), t.campo(1), t.campo(2))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quanto cada um mudou', 'How much each one changed'], tela: ['tabela Quanto cada grupo mudou.', 'How much each group changed table.'], segue: true,
      falas: [
        ['Quem fez o programa: o estresse caiu 3,137. Se você só olhasse para eles, diria que o efeito é esse.', 'Those who took the program: stress dropped by 3.137. If you looked only at them, you would say that is the effect.', (t) => t.ve([0, 0, 6])],
        ['Mas quem não fez também melhorou: 0,932. O tempo ajuda um pouco todo mundo.', 'But those who did not also improved: 0.932. Time helps everyone a little.', (t) => t.ve([0, 1, 6])],
      ] },
    { nome: ['O efeito', 'The effect'], tela: ['tabela Qual é o efeito.', 'What is the effect table.'], segue: true,
      falas: [
        ['Uma menos a outra: −2,205. É o que o programa trouxe a mais.', 'One minus the other: −2.205. That is what the program added.', (t) => t.ve([1, 0, 1])],
        ['A faixa vai de −3,164 a −1,246, toda abaixo de zero.', 'The range goes from −3.164 to −1.246, all below zero.', (t) => t.ve([1, 0, 4], [1, 0, 5])],
        ['Em desvios-padrão, −0,29. Entre pequeno e médio.', 'In standard deviations, −0.29. Between small and medium.', (t) => t.ve([1, 0, 6])],
      ] },
    { nome: ['O efeito cresce com o tempo', 'The effect grows over time'], tela: ['tabela Como a diferença evoluiu e gráfico.', 'How the difference evolved table and chart.'], segue: true,
      falas: [
        ['Com vários meses depois, dá para ver a evolução. No mês 2, −1,127. No mês 4, −3,229.', 'With several months afterwards, you can see how it evolved. In month 2, −1.127. In month 4, −3.229.', (t) => t.ve([2, 1, 1], [2, 3, 1])],
        ['O programa não age de uma vez. Ele vai acumulando.', 'The program does not act all at once. It builds up.'],
        ['No gráfico, a linha de quem fez se afasta da linha tracejada, a que imagina como seria sem o programa.', 'In the chart, the line of those who took it moves away from the dashed one, which imagines how it would be without the program.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['Andavam em paralelo?', 'Were they moving in parallel?'], tela: ['segundo item de "O que fazer" e Critério.', 'second item in "What to do" and Criterion.'], segue: true,
      falas: [
        ['Tudo depende de uma suposição: sem o programa, os dois grupos andariam em paralelo.', 'It all depends on one assumption: without the program, both groups would move in parallel.', (t) => t.criterio(0)],
        ['Com um só momento antes, não dá para conferir. A ferramenta pede para dizer isso como limitação.', 'With a single moment before, this cannot be checked. The tool asks you to state it as a limitation.', (t) => t.conselho(1)],
        ['Se puder, meça duas ou três vezes antes. Se as linhas já andavam juntas, você ganha um argumento forte.', 'If you can, measure two or three times before. If the lines were already moving together, you gain a strong argument.'],
      ] },
    { nome: ['Um caso sem efeito', 'A case with no effect'], tela: ['relatório do curso para desempregados.', 'course for unemployed people report.'], segue: true,
      falas: [
        ['Segundo exemplo, com dados reais: 899 desempregados. Parte foi sorteada para um curso. A depressão caiu mais?', 'Second example, with real data: 899 unemployed people. Some were randomly assigned to a course. Did depression drop more?', (t) => t.outra('data:did jobs')],
        ['No grupo do curso caiu 0,140. No outro, 0,106.', 'In the course group it dropped by 0.140. In the other, 0.106.', (t) => t.ve([0, 0, 4], [0, 1, 4])],
        ['A diferença é −0,034, com valor-p de 0,468. Quase tudo o que melhorou melhoraria sem o curso.', 'The difference is −0.034, with a p-value of 0.468. Almost everything that improved would have improved without the course.', (t) => t.ve([1, 0, 1], [1, 0, 3])],
      ] },
    { nome: ['Mudança por turma ou cidade', 'Change by class or town'], tela: ['seção Critério, segundo item.', 'Criterion section, second item.'], segue: true,
      falas: [
        ['Um último cuidado: se a mudança veio por escola ou cidade, e não pessoa por pessoa, a certeza daqui sai exagerada.', 'One last caution: if the change came by school or town, and not person by person, the certainty here is exaggerated.', (t) => t.criterio(1)],
        ['Mil alunos em duas escolas são, para esta pergunta, quase só duas escolas.', 'A thousand students in two schools are, for this question, almost just two schools.'],
      ] },
    relatar([
      ['Médias dos dois grupos, <strong>antes e depois</strong>', 'Means of both groups, <strong>before and after</strong>', 'No artigo, mostre as médias dos dois grupos, antes e depois.', 'In the paper, show the means of both groups, before and after.'],
      ['O <strong>efeito</strong> com a faixa', 'The <strong>effect</strong> with its range', 'Dê o efeito com a faixa.', 'Give the effect with its range.'],
      ['Por que <strong>andariam em paralelo</strong>', 'Why they <strong>would move in parallel</strong>', 'E defenda por que os grupos andariam em paralelo.', 'And defend why the groups would move in parallel.'],
    ]),
    enganos([
      ['Comparar só o <strong>depois</strong>', 'Comparing only the <strong>after</strong>', 'Erro comum: comparar só o depois, sem ver que um grupo já partia melhor.', 'A common mistake: comparing only the after, without seeing that one group already started better.'],
      ['Outra coisa mudou <strong>só em um grupo</strong>', 'Something else changed <strong>in one group only</strong>', 'Outro: esquecer que algo mais aconteceu só em um dos grupos, como um chefe novo.', 'Another: forgetting that something else happened in only one group, such as a new boss.'],
    ]),
    guardar([
      ['Desconte o que mudou <strong>para todos</strong>', 'Discount what changed <strong>for everyone</strong>', 'Para guardar. Desconte o que mudou para todos.', 'To remember. Discount what changed for everyone.'],
      ['O efeito é a <strong>diferença das diferenças</strong>', 'The effect is the <strong>difference in differences</strong>', 'O efeito é a diferença das diferenças.', 'The effect is the difference in differences.'],
      ['Meça <strong>mais de uma vez antes</strong>', 'Measure <strong>more than once before</strong>', 'E, se puder, meça mais de uma vez antes.', 'And, if you can, measure more than once before.'],
    ]),
  ],
  fora: { 10: 'exemplo da lei', 20: 'exemplo da lei', 30: 'exemplo da lei' },
  artigo: ['O efeito do programa foi estimado por diferenças em diferenças (160 participantes e 160 não participantes; um momento antes e três depois). O estresse caiu 3,14 pontos no grupo do programa e 0,93 no de comparação, uma diferença de −2,21 (IC 95% [−3,16; −1,25]; p < 0,001). Com um só momento anterior, a suposição de trajetórias paralelas não pôde ser verificada.', 'The effect of the program was estimated with difference in differences (160 participants and 160 non-participants; one moment before and three after). Stress dropped 3.14 points in the program group and 0.93 in the comparison group, a difference of −2.21 (95% CI [−3.16, −1.25]; p < 0.001). With a single previous moment, the parallel trends assumption could not be checked.'],
  erros: [
    ['Relatar a queda do grupo tratado como se fosse o efeito.', 'Reporting the drop in the treated group as if it were the effect.'],
    ['Não mencionar a suposição das trajetórias paralelas.', 'Not mentioning the parallel trends assumption.'],
    ['Ignorar que a mudança foi feita por turma ou cidade.', 'Ignoring that the change was made by class or town.'],
    ['Usar grupos que já caminhavam em direções opostas.', 'Using groups that were already moving in opposite directions.'],
  ],
  exercicio: ['No primeiro exemplo, deixe só o mês 2 como depois. O efeito fica maior ou menor? Por quê?', 'In the first example, leave only month 2 as after. Does the effect get larger or smaller? Why?'],
}
