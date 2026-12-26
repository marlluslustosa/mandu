import { abre, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
export default {
  titulo: ['Achar receitas que levam ao resultado', 'Find recipes that lead to the outcome'],
  arquivo: ['combinacoes-que-bastam', 'sufficient-combinations'],
  exemplos: ['Satisfação de clientes de celular (n = 250) e reputação corporativa (n = 344)', 'Satisfaction of mobile phone customers (n = 250) and corporate reputation (n = 344)'],
  receitas: ['model:qca ecsi', 'model:qca corp'],
  antes: ['Vídeo 37', 'Video 37'],
  objetivo: ['Pensar em combinações de condições, ler consistência e cobertura, entender a tabela-verdade e completar o PLS-SEM com o fsQCA.', 'Think in combinations of conditions, read consistency and coverage, understand the truth table and complement PLS-SEM with fsQCA.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Mais de um caminho', 'More than one way'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Só existe um jeito de passar no concurso?', 'Is there only one way to pass the exam?'], ['Uma pessoa: <strong>muito tempo</strong> de estudo', 'One person: <strong>a lot of time</strong> to study'], ['Outra: pouco tempo, mas <strong>método e base boa</strong>', 'Another: little time, but <strong>method and a good base</strong>']),
      falas: [
        ['Só existe um jeito de passar em um concurso? Não. Uma pessoa passou porque teve muito tempo.', 'Is there only one way to pass an exam? No. One person passed because they had a lot of time.', (t) => t.revela(1)],
        ['Outra tinha pouco tempo, mas tinha método e uma base boa. São duas receitas para o mesmo bolo.', 'Another had little time, but had method and a good base. Two recipes for the same cake.', (t) => t.revela(2)],
        ['O coeficiente do modelo pergunta quanto cada coisa ajuda, na média. O fsQCA pergunta: que combinações bastam?', 'The model coefficient asks how much each thing helps, on average. fsQCA asks: which combinations are enough?'],
      ] },
    { nome: ['Consistência e cobertura', 'Consistency and coverage'], tela: ['cartão com as duas medidas.', 'card with the two measures.'],
      cartao: (t) => tabela(t.L('Duas perguntas para cada receita', 'Two questions for each recipe'), t.L(['Medida', 'Pergunta', 'Como ler'], ['Measure', 'Question', 'How to read']), [[t.L('Consistência', 'Consistency'), t.L('quem segue a receita chega lá?', 'do those who follow it get there?'), t.L('0,80 ou mais', '0.80 or more')], [t.L('Cobertura', 'Coverage'), t.L('quantos chegaram por ela?', 'how many got there through it?'), t.L('quanto do resultado ela explica', 'how much of the outcome it explains')]]),
      falas: [
        ['Cada receita ganha duas notas. A consistência: de quem segue a receita, quase todos chegam ao resultado?', 'Each recipe gets two grades. Consistency: of those who follow it, do almost all reach the outcome?', (t) => t.revela(1)],
        ['E a cobertura: de quem chegou, quantos vieram por ela?', 'And coverage: of those who got there, how many came this way?', (t) => t.revela(2)],
        ['Uma receita pode funcionar sempre, e quase ninguém usar.', 'A recipe may always work, and hardly anyone use it.'],
      ] },
    usar([
      ['Você suspeita de <strong>mais de um perfil</strong>', 'You suspect <strong>more than one profile</strong>', 'Use quando você suspeita que há mais de um perfil que leva ao mesmo resultado.', 'Use it when you suspect that more than one profile leads to the same outcome.'],
      ['Como <strong>complemento</strong> do PLS-SEM', 'As a <strong>complement</strong> to PLS-SEM', 'Como complemento do PLS-SEM: ele mede e gera os escores, e o fsQCA combina.', 'As a complement to PLS-SEM: it measures and produces the scores, and fsQCA combines them.'],
      ['<strong>Poucas</strong> condições', '<strong>Few</strong> conditions', 'E com poucas condições, porque cada uma dobra o número de combinações.', 'And with few conditions, because each one doubles the number of combinations.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos clientes; resultado e limites.', 'customers example; outcome and limits.'],
      falas: [
        ['Abro o exemplo dos clientes de celular. O resultado que quero explicar é a lealdade, Loyalty.', 'I open the mobile phone customers example. The outcome I want to explain is Loyalty.', async (t) => { await t.receita('model:qca ecsi'); await t.aponta(t.campo(0)) }],
        ['Exijo consistência mínima de 80%. É o padrão, e é um bom padrão.', 'I require a minimum consistency of 80%. It is the default, and a good one.', async (t) => { await t.mais(); await t.aponta(t.campo(1)) }],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['As receitas', 'The recipes'], tela: ['tabela Receitas para Loyalty alto.', 'Recipes for high Loyalty table.'], segue: true,
      falas: [
        ['Achamos duas receitas para a lealdade alta. A primeira: satisfação alta. Só isso basta, o resto tanto faz.', 'We found two recipes for high loyalty. The first: high satisfaction. That alone is enough, the rest does not matter.', (t) => t.ve([0, 0, 2])],
        ['A segunda: imagem alta junto com reclamações bem resolvidas. Aqui nem aparece a satisfação.', 'The second: a high image together with well-handled complaints. Satisfaction does not even appear here.', (t) => t.ve([0, 1, 1], [0, 1, 3])],
        ['Que informação valiosa! Um cliente não tão satisfeito ainda fica, se admira a marca e foi bem atendido ao reclamar.', 'What valuable information! A customer who is not so satisfied still stays, if they admire the brand and were treated well when complaining.'],
      ] },
    { nome: ['As notas de cada receita', 'The grades of each recipe'], tela: ['colunas Consistência, Cobertura e Cobertura única.', 'Consistency, Coverage and Unique coverage columns.'], segue: true,
      falas: [
        ['As duas passam na consistência: 0,848 e 0,883.', 'Both pass on consistency: 0.848 and 0.883.', (t) => t.ve([0, 0, 4], [0, 1, 4])],
        ['A cobertura da primeira é 0,810: é o caminho mais usado. Juntas, cobrem 0,870.', 'The coverage of the first is 0.810: it is the most used way. Together, they cover 0.870.', (t) => t.ve([0, 0, 5], [0, 2, 5])],
        ['A cobertura única da segunda é só 0,060. Ela explica poucos casos que a primeira não explica.', 'The unique coverage of the second is only 0.060. It explains few cases that the first does not.', (t) => t.ve([0, 1, 6])],
      ] },
    { nome: ['Alguma é indispensável?', 'Is any indispensable?'], tela: ['tabela Alguma condição é indispensável.', 'Is any condition indispensable table.'], segue: true,
      falas: [
        ['Será que alguma condição está em todos os casos? Para isso, a consistência teria de passar de 0,90.', 'Is there a condition present in every case? For that, consistency would have to pass 0.90.', (t) => t.criterio(2)],
        ['A maior é 0,810, da satisfação. Então nenhuma é indispensável: ninguém está sem saída.', 'The largest is 0.810, for satisfaction. So none is indispensable: nobody is without a way.', (t) => t.ve([2, 1, 1])],
      ] },
    { nome: ['De onde vêm as receitas', 'Where the recipes come from'], tela: ['abrir "Tabela-verdade".', 'open "Truth table".'], segue: true,
      falas: [
        ['As receitas vêm da tabela-verdade. Com 3 condições, são 8 combinações possíveis de alto e baixo.', 'The recipes come from the truth table. With 3 conditions, there are 8 possible combinations of high and low.', (t) => t.dobra(1)],
        ['Na primeira, tudo alto: 81 clientes, consistência de 0,919. Conta como receita.', 'In the first, everything high: 81 customers, consistency of 0.919. It counts as a recipe.', (t) => t.ve([3, 0, 4], [3, 0, 5], [3, 0, 7])],
        ['Na sexta, só a imagem é alta. A consistência até passa, mas a PRI, 0,482, não. Ela servia também para a lealdade baixa, e uma receita assim não serve.', 'In the sixth, only image is high. Its consistency does pass, but its PRI, 0.482, does not. It also worked for low loyalty, and such a recipe is useless.', (t) => t.ve([3, 5, 5], [3, 5, 6])],
      ] },
    { nome: ['O contrário não é o espelho', 'The opposite is not the mirror'], tela: ['abrir "Receitas para Loyalty baixo".', 'open "Recipes for low Loyalty".'], segue: true,
      falas: [
        ['E o que leva à lealdade baixa? Não é só inverter. Veja: as duas receitas pedem satisfação baixa.', 'And what leads to low loyalty? It is not just the reverse. Look: both recipes need low satisfaction.', async (t) => { await t.dobra(0); await t.ve([1, 0, 2], [1, 1, 2]) }],
        ['Satisfação alta basta para ficar. Mas satisfação baixa, sozinha, não basta para ir embora: precisa de imagem ruim ou de reclamação mal resolvida.', 'High satisfaction is enough to stay. But low satisfaction, on its own, is not enough to leave: it takes a poor image or a badly handled complaint.', (t) => t.ve([1, 0, 1], [1, 1, 3])],
      ] },
    { nome: ['Outro exemplo', 'Another example'], tela: ['relatório da reputação.', 'reputation report.'], segue: true,
      falas: [
        ['No exemplo da reputação, há duas receitas de um ingrediente só: simpatia alta, ou satisfação alta.', 'In the reputation example, there are two recipes with a single ingredient: high liking, or high satisfaction.', async (t) => { await t.outra('model:qca corp'); await t.ve([0, 0, 2], [0, 1, 3]) }],
        ['Já para a lealdade baixa, é preciso faltar as duas ao mesmo tempo.', 'For low loyalty, on the other hand, both must be missing at the same time.', async (t) => { await t.dobra(0); await t.ve([1, 0, 2], [1, 0, 3]) }],
        ['Uma compensa a outra. Um coeficiente sozinho não contaria isso.', 'One makes up for the other. A coefficient alone would not tell you that.'],
      ] },
    { nome: ['Alto em relação a quem?', 'High compared to whom?'], tela: ['abrir "Como os escores viraram alto e baixo".', 'open "How the scores became high and low".'], segue: true,
      falas: [
        ['Um cuidado: alto quer dizer alto dentro desta amostra. A ferramenta usa os percentis 95, 50 e 5 como régua.', 'One caution: high means high within this sample. The tool uses the 95th, 50th and 5th percentiles as a ruler.', (t) => t.dobra(2)],
        ['Essa régua muda as receitas. Diga no artigo qual usou.', 'This ruler changes the recipes. Say in the paper which one you used.'],
      ] },
    relatar([
      ['A <strong>régua</strong> de alto e baixo', 'The <strong>ruler</strong> for high and low', 'No artigo, diga como transformou os escores em alto e baixo.', 'In the paper, say how you turned the scores into high and low.'],
      ['Os <strong>limites</strong> de consistência, PRI e casos', 'The <strong>limits</strong> for consistency, PRI and cases', 'Dê os limites de consistência, de PRI e de casos.', 'Give the limits for consistency, PRI and cases.'],
      ['As receitas do <strong>alto e do baixo</strong>', 'The recipes for <strong>high and low</strong>', 'E mostre as receitas do resultado alto e também do baixo.', 'And show the recipes for the high outcome and also for the low one.'],
    ]),
    enganos([
      ['Usar <strong>condições demais</strong>', 'Using <strong>too many conditions</strong>', 'Erro comum: pôr condições demais. Sobram combinações sem ninguém.', 'A common mistake: too many conditions. You end up with combinations that nobody has.'],
      ['Dizer que a receita <strong>causa</strong>', 'Saying the recipe <strong>causes</strong>', 'Outro: escrever que a receita causa o resultado. Ela descreve quem chegou lá.', 'Another: writing that the recipe causes the outcome. It describes who got there.'],
    ]),
    guardar([
      ['Coeficiente: <strong>quanto ajuda</strong>. Receita: <strong>o que basta</strong>', 'Coefficient: <strong>how much it helps</strong>. Recipe: <strong>what is enough</strong>', 'Para guardar. O coeficiente diz quanto ajuda. A receita diz o que basta.', 'To remember. The coefficient says how much it helps. The recipe says what is enough.'],
      ['Consistência <strong>0,80</strong> ou mais', 'Consistency of <strong>0.80</strong> or more', 'Procure consistência de 0,80 ou mais.', 'Look for a consistency of 0.80 or more.'],
      ['Olhe também o <strong>resultado baixo</strong>', 'Look at the <strong>low outcome</strong> too', 'E olhe também as receitas do resultado baixo.', 'And look at the recipes for the low outcome too.'],
    ]),
  ],
  fora: { '0,80': 'limite mínimo da janela', 90: 'sugestão do exercício', 95: 'percentil da calibração', 50: 'percentil', 80: 'opção da janela' },
  artigo: ['Os escores do PLS-SEM foram calibrados pelos percentis 95, 50 e 5 e analisados por fsQCA (consistência mínima de 0,80; PRI de 0,50; 3 casos por linha; n = 250). Duas configurações bastaram para a lealdade alta: satisfação alta (consistência = 0,85; cobertura = 0,81) e imagem alta com bom tratamento de reclamações (0,88; 0,71). A solução cobriu 87% do resultado. Nenhuma condição foi necessária.', 'PLS-SEM scores were calibrated with the 95th, 50th and 5th percentiles and analyzed with fsQCA (minimum consistency of 0.80; PRI of 0.50; 3 cases per row; n = 250). Two configurations were sufficient for high loyalty: high satisfaction (consistency = 0.85; coverage = 0.81) and high image with good complaint handling (0.88; 0.71). The solution covered 87% of the outcome. No condition was necessary.'],
  erros: [
    ['Usar muitas condições para poucos casos.', 'Using many conditions for few cases.'],
    ['Não informar a calibração.', 'Not reporting the calibration.'],
    ['Supor que o resultado baixo é o inverso do alto.', 'Assuming that the low outcome is the reverse of the high one.'],
    ['Escrever receita como prova de causa.', 'Writing a recipe as proof of cause.'],
  ],
  exercicio: ['Suba a consistência mínima para 90% no primeiro exemplo. Quantas receitas sobram?', 'Raise the minimum consistency to 90% in the first example. How many recipes are left?'],
}
