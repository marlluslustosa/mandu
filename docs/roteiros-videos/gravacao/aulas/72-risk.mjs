import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const gente = (x0, y0, cheias, cor) => Array.from({ length: 10 }, (_, i) => `<circle cx="${x0 + (i % 5) * 62}" cy="${y0 + Math.floor(i / 5) * 62}" r="22" fill="${i < cheias ? cor : '#fff'}" stroke="#1f5c66" stroke-width="3"/>`).join('')
export default {
  titulo: ['Comparar o risco de dois grupos', 'Compare the risk of two groups'],
  arquivo: ['risco-e-chance', 'risk-and-odds'],
  exemplos: ['Peso de bebês ao nascer (n = 189) e passageiros do Titanic (n = 1.309)', 'Birth weight of babies (n = 189) and Titanic passengers (n = 1,309)'],
  receitas: ['data:risk birth', 'data:risk titanic'],
  antes: ['Vídeo 21', 'Video 21'],
  objetivo: ['Comparar com que frequência algo acontece em dois grupos, separar risco de chance e conferir se outra característica confunde a comparação.', 'Compare how often something happens in two groups, tell risk from odds and check whether another trait confounds the comparison.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Fumar na gravidez aumenta o risco?', 'Does smoking in pregnancy raise the risk?'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Fumar na gravidez aumenta o risco?', 'Does smoking in pregnancy raise the risk?'], ['Dois grupos: mães que fumam e mães que não fumam', 'Two groups: mothers who smoke and mothers who do not'], ['Em qual deles nascem mais bebês com <strong>baixo peso</strong>?', 'In which are more babies born with <strong>low weight</strong>?']),
      falas: [
        ['Na saúde, muita pergunta tem a mesma forma. Algo acontece mais em um grupo do que no outro?', 'In health, many questions have the same shape. Does something happen more in one group than in the other?'],
        ['Por exemplo, mães que fumam e mães que não fumam.', 'For example, mothers who smoke and mothers who do not.', (t) => t.revela(1)],
        ['Em qual dos dois grupos nascem mais bebês com baixo peso?', 'In which of the two groups are more babies born with low weight?', (t) => t.revela(2)],
      ] },
    { nome: ['Risco não é chance', 'Risk is not odds'], tela: ['cartão: dez pessoas, quatro com o problema.', 'card: ten people, four with the problem.'],
      cartao: (t) => d(t.L('De 10 pessoas, 4 adoecem', 'Of 10 people, 4 fall ill'), 900, 360, `${gente(100, 90, 4, '#e0a458')}<g data-p="1"><text x="500" y="110" font-size="34" font-weight="700">${t.L('Risco: 4 em 10', 'Risk: 4 in 10')}</text><text x="500" y="150" font-size="24">${t.L('doentes ÷ todos', 'ill ÷ everyone')}</text></g><g data-p="2"><text x="500" y="230" font-size="34" font-weight="700">${t.L('Chance: 4 para 6', 'Odds: 4 to 6')}</text><text x="500" y="270" font-size="24">${t.L('doentes ÷ não doentes', 'ill ÷ not ill')}</text></g>`),
      falas: [
        ['Antes, duas palavras que parecem iguais e não são. Imagine 10 pessoas, e 4 adoecem.', 'First, two words that sound the same and are not. Imagine 10 people, and 4 fall ill.'],
        ['O risco divide por todo mundo. São 4 em 10.', 'Risk divides by everyone. It is 4 in 10.', (t) => t.revela(1)],
        ['A chance divide quem adoeceu por quem não adoeceu. São 4 para 6.', 'Odds divide those who fell ill by those who did not. It is 4 to 6.', (t) => t.revela(2)],
        ['Quando o problema é raro, as duas quase empatam. Quando é comum, a chance exagera.', 'When the problem is rare, the two are almost equal. When it is common, odds exaggerate.'],
      ] },
    usar([
      ['<strong>Dois grupos</strong> e algo que acontece ou não', '<strong>Two groups</strong> and something that happens or not', 'Use quando há dois grupos e algo que acontece ou não, como adoecer, pedir demissão ou abandonar o curso.', 'Use it when there are two groups and something that happens or not, such as falling ill, dropping out or quitting a job.'],
      ['Algo que pode <strong>confundir</strong>, como a idade', 'Something that may <strong>confound</strong>, such as age', 'E quando você quer comparar pessoas parecidas em uma característica, como a faixa de idade.', 'And when you want to compare people who are alike in one trait, such as the age group.'],
      ['Muitas explicações juntas: <strong>Regressão</strong>', 'Many explanations together: <strong>Regression</strong>', 'Se as explicações são muitas, o caminho é a regressão.', 'If there are many explanations, the way is regression.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo do peso dos bebês; grupos, acontecimento e o que pode confundir.', 'birth weight example; groups, event and what may confound.'],
      falas: [
        ['Abro o exemplo do peso dos bebês. Os dois grupos vêm da coluna que diz se a mãe fumou.', 'I open the birth weight example. The two groups come from the column that says whether the mother smoked.', async (t) => { await t.receita('data:risk birth'); await t.aponta(t.campo(0).locator('select')) }],
        ['O que pode acontecer é o bebê nascer com baixo peso.', 'What may happen is the baby being born with low weight.', (t) => t.aponta(t.campo(1).locator('select'))],
        ['E peço para comparar dentro de cada cor ou raça da mãe, que poderia confundir a conta. Iniciar.', 'And I ask to compare within each race of the mother, which could confound the result. Start.', async (t) => { await t.aponta(t.campo(2).locator('select')); await t.seg(2.2); await t.inicia() }],
      ] },
    { nome: ['O risco de cada lado', 'The risk on each side'], tela: ['tabelas Quantos casos? e Qual o tamanho da diferença?', 'How many cases? and How large is the difference? tables.'], segue: true,
      falas: [
        ['Entre as mães que fumaram, 40,5% dos bebês nasceram com baixo peso.', 'Among mothers who smoked, 40.5% of the babies were born with low weight.', (t) => t.ve([0, 0, 3])],
        ['Entre as que não fumaram, 25,2%.', 'Among those who did not, 25.2%.', (t) => t.ve([0, 1, 3])],
        ['Dividindo um pelo outro, o risco é 1,61 vezes maior. Essa é a razão de riscos.', 'Dividing one by the other, the risk is 1.61 times higher. That is the risk ratio.', (t) => t.ve([1, 0, 1])],
        ['A faixa vai de 1,06 a 2,44. Como não inclui o 1, a diferença dificilmente é só acaso.', 'The range goes from 1.06 to 2.44. As it does not include 1, the difference is hardly chance alone.', (t) => t.ve([1, 0, 2], [1, 0, 3])],
      ] },
    { nome: ['Em termos práticos', 'In practical terms'], tela: ['tabela Em termos práticos.', 'In practical terms table.'], segue: true,
      falas: [
        ['Agora, de um jeito que todo mundo entende. A cada 7 mães que fumam, há um bebê a mais com baixo peso.', 'Now, in a way everyone understands. For every 7 mothers who smoke, there is one more baby with low weight.', (t) => t.ve([2, 0, 1])],
        ['Esse número ajuda um gestor a decidir. Uma razão sozinha não diz se o problema é comum ou raro.', 'This number helps a manager decide. A ratio alone does not say whether the problem is common or rare.'],
      ] },
    { nome: ['Comparando dentro dos grupos', 'Comparing within the groups'], tela: ['tabela por cor ou raça e segundo item de O que fazer.', 'table by race and second item in What to do.'], segue: true,
      falas: [
        ['E se mães de grupos diferentes fumam mais ou menos? A comparação pode estar misturada.', 'And what if mothers from different groups smoke more or less? The comparison may be mixed up.'],
        ['Sem separar, a razão de chances era 2,02. Comparando dentro de cada grupo e juntando, ela sobe para 3,09.', 'Without separating, the odds ratio was 2.02. Comparing within each group and joining, it rises to 3.09.', (t) => t.ve([3, 3, 1], [3, 4, 1])],
        ['Ou seja, a mistura escondia parte da diferença. Relate a segunda.', 'In other words, the mixture was hiding part of the difference. Report the second.', (t) => t.conselho(1)],
      ] },
    { nome: ['E o que não foi medido?', 'And what was not measured?'], tela: ['valor E e último item de O que fazer.', 'E-value and last item in What to do.'], segue: true,
      falas: [
        ['Sempre pode haver algo que ninguém anotou, como a alimentação. O valor E diz que força esse algo precisaria ter para explicar tudo sozinho.', 'There may always be something nobody wrote down, such as diet. The E-value says how strong that something would need to be to explain everything on its own.'],
        ['Aqui, 2,60. Ele teria de multiplicar por 2,60 tanto a chance de fumar quanto o risco do bebê.', 'Here, 2.60. It would have to multiply by 2.60 both the chance of smoking and the risk for the baby.', (t) => t.ve([2, 2, 1])],
        ['Quanto mais perto de 1, mais frágil o resultado. E risco maior, sozinho, não é prova de causa.', 'The closer to 1, the more fragile the result. And a higher risk, on its own, is not proof of cause.', (t) => t.conselho(3)],
      ] },
    { nome: ['Quando a chance exagera', 'When odds exaggerate'], tela: ['relatório do Titanic.', 'Titanic report.'], segue: true,
      falas: [
        ['Segundo exemplo: o Titanic. Entre as mulheres, 72,7% sobreviveram. Entre os homens, 19,1%.', 'Second example: the Titanic. Among women, 72.7% survived. Among men, 19.1%.', async (t) => { await t.outra('data:risk titanic'); await t.ve([0, 0, 3], [0, 1, 3]) }],
        ['A razão de riscos é 3,81. A razão de chances, 11,31.', 'The risk ratio is 3.81. The odds ratio, 11.31.', (t) => t.ve([1, 0, 1], [1, 2, 1])],
        ['São os mesmos dados. Quem lê 11,31 como risco diz que a mulher tinha onze vezes mais, e isso está errado.', 'They are the same data. Anyone reading 11.31 as risk would say women had eleven times more, and that is wrong.'],
        ['E a ligação muda conforme a classe. Nesse caso, mostre cada classe, e não um número só.', 'And the link changes with the class. In that case, show each class, and not a single number.', (t) => t.conselho(1)],
      ] },
    relatar([
      ['O <strong>risco</strong> de cada grupo, em porcentagem', 'The <strong>risk</strong> of each group, as a percentage', 'No artigo, comece pelo risco de cada grupo, em porcentagem.', 'In the paper, start with the risk of each group, as a percentage.'],
      ['A <strong>razão</strong>, com a faixa de 95%', 'The <strong>ratio</strong>, with the 95% range', 'Depois, a razão, com a faixa de 95%. E diga qual delas é, a de riscos ou a de chances.', 'Then, the ratio, with the 95% range. And say which one it is, of risks or of odds.'],
      ['O que entrou para <strong>separar os grupos</strong>', 'What was used to <strong>separate the groups</strong>', 'E conte o que você usou para comparar pessoas parecidas.', 'And tell what you used to compare people who are alike.'],
    ]),
    enganos([
      ['Ler razão de <strong>chances</strong> como risco', 'Reading an <strong>odds</strong> ratio as risk', 'O erro mais comum é ler a razão de chances como se fosse risco.', 'The most common mistake is reading the odds ratio as if it were risk.'],
      ['Dar só a razão, <strong>sem</strong> as porcentagens', 'Giving only the ratio, <strong>without</strong> the percentages', 'Outro é dar só a razão. Dobrar um risco muito pequeno ainda dá um risco pequeno.', 'Another is giving only the ratio. Doubling a very small risk still gives a small risk.'],
    ]),
    guardar([
      ['Risco: dividido por <strong>todos</strong>', 'Risk: divided by <strong>everyone</strong>', 'Para guardar. O risco divide por todos, e a chance, por quem ficou de fora.', 'To remember. Risk divides by everyone, and odds, by those left out.'],
      ['Faixa que inclui o 1: <strong>sem evidência</strong>', 'Range including 1: <strong>no evidence</strong>', 'Se a faixa inclui o 1, não há evidência de diferença.', 'If the range includes 1, there is no evidence of a difference.'],
      ['Compare <strong>parecido com parecido</strong>', 'Compare <strong>like with like</strong>', 'E compare sempre parecido com parecido.', 'And always compare like with like.'],
    ]),
  ],
  fora: {},
  artigo: ['Nasceram com baixo peso 40,5% dos bebês de mães que fumaram e 25,2% dos demais (razão de riscos = 1,61; IC 95%: 1,06 a 2,44). Comparando dentro de cada cor ou raça da mãe, a razão de chances de Mantel-Haenszel foi 3,09. O valor E da razão de riscos foi 2,60.', 'Low birth weight occurred in 40.5% of babies of mothers who smoked and 25.2% of the others (risk ratio = 1.61; 95% CI: 1.06 to 2.44). Comparing within each race of the mother, the Mantel-Haenszel odds ratio was 3.09. The E-value of the risk ratio was 2.60.'],
  erros: [
    ['Ler a razão de chances como se fosse razão de riscos.', 'Reading the odds ratio as if it were a risk ratio.'],
    ['Relatar a razão sem o risco de cada grupo.', 'Reporting the ratio without the risk of each group.'],
    ['Juntar em um número só grupos em que a ligação é diferente.', 'Joining in a single number groups in which the link is different.'],
    ['Concluir que um grupo de risco maior prova a causa.', 'Concluding that a group with higher risk proves the cause.'],
  ],
  exercicio: ['No exemplo dos bebês, troque o fumo pela hipertensão. O risco aumenta mais ou menos?', 'In the birth weight example, replace smoking with hypertension. Does the risk rise more or less?'],
}
