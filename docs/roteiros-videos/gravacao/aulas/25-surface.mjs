import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
export default {
  titulo: ['Ver se o acordo entre duas medidas importa', 'See whether agreement between two measures matters'],
  arquivo: ['acordo-e-diferenca', 'agreement-and-difference'],
  exemplos: ['Expectativa, qualidade e satisfação de clientes (n = 250) e notas em provas de aptidão (n = 687)', 'Customer expectation, quality and satisfaction (n = 250) and aptitude test scores (n = 687)'],
  receitas: ['data:surface ecsi', 'data:surface sat'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Entender por que subtrair duas medidas esconde informação e ler a superfície de resposta: linha da igualdade, linha da diferença e o teste do acordo.', 'Understand why subtracting two measures hides information and read the response surface: line of equality, line of difference and the test of agreement.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Esperei uma coisa, veio outra', 'I expected one thing and got another'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O combinado sai caro?', 'Is a match what counts?'], ['Você esperava um hotel nota 8 e recebeu nota 8', 'You expected a hotel worth an 8 and got an 8'], ['Importa <strong>combinar</strong> com o esperado, ou importa <strong>ser bom</strong>?', 'Does it matter to <strong>match</strong> what you expected, or to <strong>be good</strong>?']),
      falas: [
        ['Você esperava um hotel nota 8 e recebeu um hotel nota 8. Ficou satisfeito.', 'You expected a hotel worth an 8 and got a hotel worth an 8. You were satisfied.', (t) => t.revela(1)],
        ['Mas ficou satisfeito porque combinou com o que esperava, ou só porque o hotel era bom?', 'But were you satisfied because it matched what you expected, or just because the hotel was good?', (t) => t.revela(2)],
        ['Essa pergunta aparece em toda parte: o que o chefe acha e o que o funcionário acha, o que a pessoa quer e o que tem.', 'That question is everywhere: what the boss thinks and what the employee thinks, what a person wants and what they have.'],
      ] },
    { nome: ['Por que não subtrair', 'Why not subtract'], tela: ['cartão com três clientes: diferença zero em todos.', 'card with three customers: zero difference in all.'],
      cartao: (t) => tabela(t.L('A mesma diferença, três histórias', 'The same difference, three stories'), t.L(['Cliente', 'Esperava', 'Recebeu', 'Diferença'], ['Customer', 'Expected', 'Received', 'Difference']), [['A', '2', '2', '<strong class="lar">0</strong>'], ['B', '5', '5', '<strong class="lar">0</strong>'], ['C', '9', '9', '<strong class="lar">0</strong>']], t.L('Zero em todos, e a satisfação deles não é igual', 'Zero in all of them, and their satisfaction is not the same')),
      falas: [
        ['O costume é subtrair: recebido menos esperado. Veja o problema.', 'The habit is to subtract: received minus expected. Look at the problem.', (t) => t.revela(1)],
        ['Este cliente esperava 2 e recebeu 2. Este outro esperava 9 e recebeu 9. A diferença é zero nos dois.', 'This customer expected 2 and got 2. This other one expected 9 and got 9. The difference is zero in both.', (t) => t.revela(3)],
        ['Ao subtrair, você joga fora se era tudo ruim ou tudo ótimo, e não sabe qual das duas medidas puxou o resultado.', 'By subtracting, you throw away whether everything was poor or excellent, and you cannot tell which of the two measures drove the outcome.'],
      ] },
    { nome: ['A superfície', 'The surface'], tela: ['cartão: morro com a crista na linha da igualdade.', 'card: a hill whose ridge follows the line of equality.'],
      cartao: (t) => d(t.L('Um morro visto de cima', 'A hill seen from above'), 760, 440, `<defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3efef"/><stop offset=".5" stop-color="#f3a63b"/><stop offset="1" stop-color="#e3efef"/></linearGradient></defs><rect x="190" y="20" width="360" height="360" rx="8" fill="url(#m)" stroke="#1f5c66" stroke-width="2"/><g data-p="1"><line x1="190" y1="380" x2="550" y2="20" stroke="#0f2f36" stroke-width="5"/><text x="566" y="44" font-size="24" fill="#0f2f36">${t.L('as duas iguais', 'both equal')}</text></g><g data-p="2"><line x1="190" y1="20" x2="550" y2="380" stroke="#8c2f2f" stroke-width="5" stroke-dasharray="14 10"/><text x="566" y="378" font-size="24" fill="#8c2f2f">${t.L('afastadas', 'apart')}</text></g><text x="370" y="420" text-anchor="middle" font-size="24" fill="#48646a">${t.L('esperava', 'expected')}</text><text x="170" y="205" text-anchor="end" font-size="24" fill="#48646a">${t.L('recebeu', 'received')}</text>`),
      falas: [
        ['A saída é usar as duas medidas juntas e desenhar uma superfície. Pense em um morro visto de cima.', 'The way out is to use both measures together and draw a surface. Picture a hill seen from above.'],
        ['Andando nesta linha, as duas são iguais, do baixo ao alto. É a linha da igualdade.', 'Walking along this line, both are equal, from low to high. It is the line of equality.', (t) => t.revela(1)],
        ['Nesta outra, elas vão se afastando. Se o resultado cai para os dois lados, o acordo importa.', 'Along this other one, they move apart. If the outcome falls on both sides, agreement matters.', (t) => t.revela(2)],
      ] },
    usar([
      ['Duas medidas da <strong>mesma coisa</strong>', 'Two measures of the <strong>same thing</strong>', 'Use quando você tem duas medidas da mesma coisa: esperado e recebido, chefe e funcionário, desejo e realidade.', 'Use it when you have two measures of the same thing: expected and received, boss and employee, wish and reality.'],
      ['Na <strong>mesma escala</strong>', 'On the <strong>same scale</strong>', 'E na mesma escala. Se uma vai de 1 a 10 e a outra de 1 a 5, igual não quer dizer nada.', 'And on the same scale. If one goes from 1 to 10 and the other from 1 to 5, equal means nothing.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da satisfação de clientes; três campos.', 'customer satisfaction example; three fields.'],
      falas: [
        ['No exemplo, 250 clientes. O resultado é uma pergunta de satisfação.', 'In the example, 250 customers. The outcome is a satisfaction question.', async (t) => { await t.receita('data:surface ecsi'); await t.aponta(t.campo(0)) }],
        ['As duas medidas: o que esperavam e a qualidade que perceberam, na mesma escala.', 'The two measures: what they expected and the quality they perceived, on the same scale.', (t) => t.aponta(t.campo(1), t.campo(2))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Primeiro: há curva?', 'First: is there a curve?'], tela: ['tabela A curva ajuda a explicar.', 'Does the curve help explain table.'], segue: true,
      falas: [
        ['Comece por esta tabela. Só com a linha reta, o modelo explica 0,303. Com a curva, 0,307.', 'Start with this table. With the straight line alone, the model explains 0.303. With the curve, 0.307.', (t) => t.ve([1, 0, 1], [1, 1, 1])],
        ['O ganho não passa do acaso: valor-p de 0,629. Sem curva, não há morro, e sem morro não há efeito do acordo.', 'The gain is no more than chance: p-value of 0.629. Without a curve there is no hill, and without a hill there is no effect of agreement.', (t) => t.ve([1, 1, 3])],
      ] },
    { nome: ['Há gente dos dois lados?', 'Are there people on both sides?'], tela: ['abrir "Quem está em cada lado?".', 'open "Who is on each side?".'], segue: true,
      falas: [
        ['Antes de seguir, confira se existe gente dos dois lados. Se todo mundo recebeu mais do que esperava, metade do morro ficou sem dados.', 'Before moving on, check that there are people on both sides. If everyone got more than they expected, half of the hill has no data.', (t) => t.dobra(0)],
        ['Aqui, 60 esperavam mais do que receberam, 82 ficaram parecidos e 108 receberam mais. Dá para seguir.', 'Here, 60 expected more than they got, 82 were about the same and 108 got more. We can go on.', (t) => t.ve([2, 0, 1], [2, 1, 1], [2, 2, 1])],
      ] },
    { nome: ['Os cinco números', 'The five numbers'], tela: ['tabela O formato da relação.', 'The shape of the relationship table.'], segue: true,
      falas: [
        ['Esta é a tabela central. O a1 diz o que acontece quando as duas sobem juntas: 0,762. Esperar mais e receber mais, satisfação maior.', 'This is the central table. The a1 tells what happens when both rise together: 0.762. Expecting more and getting more, more satisfaction.', (t) => t.ve([0, 0, 1])],
        ['O a3 diz o que muda quando a expectativa passa da qualidade: −0,494. Quem esperava mais do que recebeu ficou menos satisfeito.', 'The a3 tells what changes when expectation goes above quality: −0.494. Those who expected more than they got were less satisfied.', (t) => t.ve([0, 2, 1])],
        ['E o a4 é o que procuramos: a queda para os dois lados. Aqui, 0,045, sem evidência.', 'And the a4 is what we are after: the fall on both sides. Here, 0.045, with no evidence.', (t) => t.ve([0, 3, 1])],
      ] },
    { nome: ['A regra do acordo', 'The rule for agreement'], tela: ['seção Critério, efeito do acordo.', 'Criterion section, effect of agreement.'], segue: true,
      falas: [
        ['Para dizer que o acordo importa, o a4 precisa ser negativo, e o a3 e o a5 sem evidência de serem diferentes de zero.', 'To say that agreement matters, a4 must be negative, with a3 and a5 showing no evidence of being different from zero.', (t) => t.criterio(2)],
        ['São três condições ao mesmo tempo. Uma só não basta.', 'Three conditions at once. One alone is not enough.'],
      ] },
    { nome: ['O que concluir aqui', 'What to conclude here'], tela: ['gráfico e quadro "O que fazer".', 'chart and "What to do" box.'], segue: true,
      falas: [
        ['No gráfico, a linha das duas iguais sobe, e a das afastadas desce em reta, sem formar um pico no meio.', 'In the chart, the line for both equal climbs, and the one for apart goes down straight, with no peak in the middle.', (t) => t.aponta(t.fig(0))],
        ['Conclusão: o cliente não premia o acerto da expectativa. Ele premia qualidade. Para o hotel, isso muda a estratégia.', 'Conclusion: the customer does not reward having expectations met. They reward quality. For the hotel, that changes the strategy.', (t) => t.conselho(0)],
      ] },
    { nome: ['Curva nem sempre é acordo', 'A curve is not always agreement'], tela: ['relatório das notas, curva e a4.', 'scores report, curve and a4.'], segue: true,
      falas: [
        ['Segundo exemplo: nota verbal e nota quantitativa explicando a nota geral de 687 pessoas.', 'Second example: verbal and quantitative scores explaining the overall score of 687 people.', (t) => t.outra('data:surface sat')],
        ['Agora há curva: o R² passa de 0,401 para 0,419, e isso dificilmente é acaso.', 'Now there is a curve: R² goes from 0.401 to 0.419, and that is hardly chance.', (t) => t.ve([1, 0, 1], [1, 1, 1])],
        ['Mas o a4 não é negativo com clareza: valor-p de 0,078. É curva, não é acordo. A ferramenta avisa.', 'But a4 is not clearly negative: p-value of 0.078. It is a curve, not agreement. The tool says so.', (t) => t.ve([0, 3, 3])],
      ] },
    relatar([
      ['As <strong>duas medidas</strong> e a escala comum', 'The <strong>two measures</strong> and the common scale', 'No artigo, diga quais são as duas medidas e que a escala é a mesma.', 'In the paper, say which the two measures are and that the scale is the same.'],
      ['O <strong>ganho da curva</strong> no R²', 'The <strong>gain of the curve</strong> in R²', 'Conte se a curva melhorou o modelo.', 'Report whether the curve improved the model.'],
      ['a1 a a5 com as <strong>faixas</strong>, e o gráfico', 'a1 to a5 with <strong>ranges</strong>, and the chart', 'E dê os cinco números com as faixas, junto com o gráfico.', 'And give the five numbers with their ranges, together with the chart.'],
    ]),
    enganos([
      ['Usar só a <strong>subtração</strong>', 'Using only the <strong>subtraction</strong>', 'Erro comum: usar só a subtração, que esconde quem puxa o resultado.', 'A common mistake: using only the subtraction, which hides who drives the outcome.'],
      ['Chamar qualquer curva de <strong>acordo</strong>', 'Calling any curve <strong>agreement</strong>', 'Outro: ver uma curva e já falar em acordo. Confira as três condições.', 'Another: seeing a curve and already speaking of agreement. Check the three conditions.'],
      ['Ter quase todos do <strong>mesmo lado</strong>', 'Having almost everyone on the <strong>same side</strong>', 'E outro: ter quase todo mundo do mesmo lado. Aí não dá para ver os dois lados do morro.', 'And another: having almost everyone on the same side. Then you cannot see both sides of the hill.'],
    ]),
    guardar([
      ['Não subtraia: use <strong>as duas</strong>', 'Do not subtract: use <strong>both</strong>', 'Para guardar. Não subtraia, use as duas medidas.', 'To remember. Do not subtract, use both measures.'],
      ['Primeiro veja se <strong>há curva</strong>', 'First see whether <strong>there is a curve</strong>', 'Primeiro veja se há curva.', 'First see whether there is a curve.'],
      ['Acordo: a4 <strong>negativo</strong>, a3 e a5 perto de zero', 'Agreement: <strong>negative</strong> a4, a3 and a5 near zero', 'E acordo pede a4 negativo, com a3 e a5 perto de zero.', 'And agreement needs a negative a4, with a3 and a5 near zero.'],
    ]),
  ],
  fora: {},
  artigo: ['Não houve evidência de efeito do acordo entre expectativa e qualidade percebida sobre a satisfação (n = 250): a inclusão dos termos quadráticos não melhorou o modelo (R² de 0,30 para 0,31; p = 0,629) e a curvatura na linha da diferença não se distinguiu de zero (a4 = 0,05; IC 95% [−0,08; 0,17]).', 'There was no evidence of an effect of agreement between expectation and perceived quality on satisfaction (n = 250): adding the quadratic terms did not improve the model (R² from 0.30 to 0.31; p = 0.629) and the curvature along the line of difference was not distinguishable from zero (a4 = 0.05; 95% CI [−0.08; 0.17]).'],
  erros: [
    ['Usar a diferença entre as medidas como variável.', 'Using the difference between the measures as a variable.'],
    ['Comparar medidas em escalas diferentes.', 'Comparing measures on different scales.'],
    ['Concluir acordo só porque a curva foi significativa.', 'Concluding agreement only because the curve was significant.'],
    ['Não olhar quantas pessoas há de cada lado.', 'Not checking how many people there are on each side.'],
  ],
  exercicio: ['Troque as duas medidas de lugar no primeiro exemplo. Que números mudam de sinal, e por quê?', 'Swap the two measures in the first example. Which numbers change sign, and why?'],
}
