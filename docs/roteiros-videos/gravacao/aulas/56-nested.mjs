import { abre, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
export default {
  titulo: ['O modelo PLS com pessoas dentro de grupos', 'The PLS model with people within groups'],
  arquivo: ['modelo-com-grupos', 'model-with-groups'],
  exemplos: ['Alunos em 216 escolas (n = 4.106) e 50 equipes de trabalho (n = 750, dados simulados)', 'Students in 216 schools (n = 4,106) and 50 work teams (n = 750, simulated data)'],
  receitas: ['model:nested school', 'model:nested teams'],
  antes: ['Vídeos 4 e 55', 'Videos 4 and 55'],
  objetivo: ['Saber quando a estrutura de grupos ameaça as conclusões do PLS-SEM, refazer os caminhos com os grupos na conta e ver se algum muda de um grupo para outro.', 'Know when the group structure threatens PLS-SEM conclusions, redo the paths with the groups counted in and see whether any changes from one group to another.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Uma sala, trinta ecos', 'One classroom, thirty echoes'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O meu n é mesmo 750?', 'Is my n really 750?'], ['750 pessoas, em <strong>50 equipes</strong>', '750 people, in <strong>50 teams</strong>'], ['Colegas têm o mesmo chefe e o <strong>mesmo clima</strong>', 'Colleagues share the same boss and the <strong>same climate</strong>']),
      falas: [
        ['Você coletou 750 questionários. Seu n é mesmo 750?', 'You collected 750 questionnaires. Is your n really 750?'],
        ['São 50 equipes. Quem trabalha junto tem o mesmo chefe, a mesma sala e o mesmo clima.', 'There are 50 teams. People who work together share the same boss, the same room and the same climate.', (t) => t.revela(2)],
        ['O PLS-SEM comum trata todos como desconhecidos. Vamos ver se isso muda as suas conclusões.', 'Ordinary PLS-SEM treats everyone as strangers. Let us see whether that changes your conclusions.'],
      ] },
    { nome: ['O que ela faz', 'What it does'], tela: ['cartão com os três passos.', 'card with the three steps.'],
      cartao: (t) => tabela(t.L('Três passos', 'Three steps'), t.L(['Passo', 'O que faz'], ['Step', 'What it does']), [['1', t.L('usa os escores do seu modelo PLS', 'uses the scores of your PLS model')], ['2', t.L('dá um ponto de partida a cada grupo', 'gives each group its own starting point')], ['3', t.L('compara com o PLS comum', 'compares it with ordinary PLS')]]),
      falas: [
        ['A ferramenta pega os escores que o seu modelo já calculou.', 'The tool takes the scores that your model has already calculated.', (t) => t.revela(1)],
        ['Refaz cada equação dando a cada grupo o seu próprio ponto de partida.', 'It redoes each equation giving each group its own starting point.', (t) => t.revela(2)],
        ['E põe lado a lado com o resultado comum. Se nada muda, ótimo: você ganhou uma prova de robustez.', 'And it puts it side by side with the ordinary result. If nothing changes, great: you have gained a robustness check.', (t) => t.revela(3)],
      ] },
    usar([
      ['Coleta por <strong>escola, equipe ou cidade</strong>', 'Collected by <strong>school, team or city</strong>', 'Use sempre que a coleta foi feita em escolas, equipes, lojas ou cidades.', 'Use it whenever data were collected in schools, teams, shops or cities.'],
      ['Uma <strong>coluna</strong> que diz o grupo', 'A <strong>column</strong> that says the group', 'E tenha uma coluna que diga o grupo de cada pessoa. Lembre dela já no questionário.', 'And have a column that says the group of each person. Remember it when designing the questionnaire.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo das escolas; coluna do grupo.', 'schools example; group column.'],
      falas: [
        ['O primeiro exemplo tem 4.106 alunos. O modelo vai da família e da inteligência até as notas.', 'The first example has 4,106 students. The model goes from family and intelligence to grades.', (t) => t.receita('model:nested school')],
        ['Só há um campo: a coluna do grupo. Aqui, a escola.', 'There is a single field: the group column. Here, the school.', (t) => t.aponta(t.campo(0))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Quanto o grupo pesa', 'How much the group matters'], tela: ['tabela Quanto do conceito depende do grupo.', 'How much of the concept depends on the group table.'], segue: true,
      falas: [
        ['A primeira tabela dá o ICC de cada conceito. Família, 28%: as famílias da mesma escola se parecem.', 'The first table gives the ICC of each concept. Family, 28%: families in the same school are alike.', (t) => t.ve([0, 0, 1])],
        ['Notas depois, 26%. A variância real é 5,77 vezes a calculada sem os grupos.', 'Later grades, 26%. The real variance is 5.77 times the one calculated without the groups.', (t) => t.ve([0, 3, 1], [0, 3, 2])],
      ] },
    { nome: ['Os caminhos mudam?', 'Do the paths change?'], tela: ['tabela Os caminhos com os grupos na conta.', 'The paths with the groups counted in table.'], segue: true,
      falas: [
        ['Agora o que interessa. Da inteligência para as notas de antes, 0,638 no comum e 0,611 com os grupos.', 'Now what matters. From intelligence to earlier grades, 0.638 in the ordinary one and 0.611 with the groups.', (t) => t.ve([1, 1, 1], [1, 1, 2])],
        ['Das notas de antes para as de depois, 0,455 e 0,438. Mudanças pequenas.', 'From earlier to later grades, 0.455 and 0.438. Small changes.', (t) => t.ve([1, 4, 1], [1, 4, 2])],
        ['Nenhuma conclusão muda. Diga isso no artigo, com os dois números.', 'No conclusion changes. Say so in the paper, with both numbers.', (t) => t.conselho(1)],
      ] },
    { nome: ['Um caminho por escola?', 'One path per school?'], tela: ['tabela Algum caminho muda de um grupo para outro.', 'Does any path change from group to group table.'], segue: true,
      falas: [
        ['A última tabela faz uma pergunta mais fina: a força do caminho é a mesma em toda escola?', 'The last table asks a finer question: is the strength of the path the same in every school?', (t) => t.aponta(t.tab(2).locator('thead'))],
        ['Da inteligência para as notas, o desvio entre escolas é 0,167, com valor-p abaixo de 0,001. Em umas, a inteligência decide muito. Em outras, bem menos.', 'From intelligence to grades, the deviation between schools is 0.167, with a p-value below 0.001. In some, intelligence decides a lot. In others, much less.', (t) => t.ve([2, 1, 1], [2, 1, 2])],
        ['Por quê? Talvez o método de ensino. É assim que uma verificação vira uma nova pesquisa.', 'Why? Maybe the teaching method. This is how a check becomes a new study.', (t) => t.conselho(2)],
      ] },
    { nome: ['Um conceito que é do grupo', 'A concept that belongs to the group'], tela: ['relatório das equipes.', 'teams report.'], segue: true,
      falas: [
        ['Segundo exemplo: 50 equipes de trabalho, com 15 pessoas cada. Dados simulados.', 'Second example: 50 work teams, with 15 people each. Simulated data.', (t) => t.outra('model:nested teams')],
        ['Repare na coesão: 100%. Todos da equipe têm o mesmo valor. É uma característica da equipe, e não da pessoa.', 'Notice cohesion: 100%. Everyone in the team has the same value. It is a trait of the team, and not of the person.', (t) => t.ve([0, 1, 1])],
        ['Então, para a coesão, o que conta são 50 equipes, e não 750 pessoas.', 'So, for cohesion, what counts is 50 teams, and not 750 people.'],
      ] },
    { nome: ['O efeito com o tamanho certo', 'The effect at the right size'], tela: ['linha Coesão → Satisfação.', 'Cohesion → Satisfaction row.'], segue: true,
      falas: [
        ['O caminho da coesão continua 0,138, com faixa de 0,038 a 0,238.', 'The path from cohesion stays at 0.138, with a range from 0.038 to 0.238.', (t) => t.ve([1, 1, 2], [1, 1, 5], [1, 1, 6])],
        ['A faixa é larga porque agora a conta sabe que são poucas equipes. É a incerteza honesta.', 'The range is wide because now the calculation knows that there are few teams. That is honest uncertainty.'],
      ] },
    { nome: ['Um limite', 'A limit'], tela: ['nota da tabela dos caminhos.', 'note under the paths table.'], segue: true,
      falas: [
        ['Um limite do método: ele trata os escores como certos, sem a incerteza dos pesos. Use como verificação, ao lado do bootstrapping.', 'A limit of the method: it treats the scores as certain, without the uncertainty of the weights. Use it as a check, alongside bootstrapping.', (t) => t.criterio(1)],
        ['E, com menos de 50 grupos, leia com cautela quanto os grupos variam entre si.', 'And, with fewer than 50 groups, be cautious when reading how much the groups vary.'],
      ] },
    relatar([
      ['O <strong>ICC</strong> de cada constructo', 'The <strong>ICC</strong> of each construct', 'No artigo, dê o ICC de cada constructo.', 'In the paper, give the ICC of each construct.'],
      ['Os caminhos <strong>dos dois jeitos</strong>', 'The paths <strong>both ways</strong>', 'Mostre os caminhos dos dois jeitos.', 'Show the paths both ways.'],
      ['Se a <strong>conclusão</strong> se manteve', 'Whether the <strong>conclusion</strong> held', 'E diga se alguma conclusão mudou.', 'And say whether any conclusion changed.'],
    ]),
    enganos([
      ['Dizer “<strong>amostra de 750</strong>” e parar aí', 'Saying “<strong>a sample of 750</strong>” and stopping there', 'Erro comum: informar 750 pessoas e não contar que são 50 equipes.', 'A common mistake: reporting 750 people and not saying that they are 50 teams.'],
      ['Tirar a média de cada equipe <strong>e perder as pessoas</strong>', 'Averaging each team <strong>and losing the people</strong>', 'Outro: trocar as pessoas pela média da equipe. Você joga fora a diferença entre elas, que muitas vezes é o que mais interessa.', 'Another: replacing people with the team average. You throw away the difference between them, which is often what matters most.'],
    ]),
    guardar([
      ['Coletou em grupos? <strong>Verifique</strong>', 'Collected in groups? <strong>Check it</strong>', 'Para guardar. Coletou em grupos? Verifique.', 'To remember. Collected in groups? Check it.'],
      ['Compare os caminhos <strong>dos dois jeitos</strong>', 'Compare the paths <strong>both ways</strong>', 'Compare os caminhos dos dois jeitos.', 'Compare the paths both ways.'],
      ['Conceito do grupo: conte <strong>grupos</strong>', 'Group-level concept: count <strong>groups</strong>', 'E, se o conceito é do grupo, conte grupos, e não pessoas.', 'And, if the concept belongs to the group, count groups, and not people.'],
    ]),
  ],
  fora: {},
  artigo: ['Como os alunos vinham de 216 escolas, os caminhos foram reestimados com interceptos aleatórios sobre os escores do PLS-SEM (n = 4.106). O ICC variou de 13% (inteligência) a 28% (família). Os coeficientes mudaram pouco (por exemplo, de 0,64 para 0,61 no caminho da inteligência para as notas iniciais), e nenhuma conclusão se alterou.', 'As the students came from 216 schools, the paths were re-estimated with random intercepts on the PLS-SEM scores (n = 4,106). The ICC ranged from 13% (intelligence) to 28% (family). The coefficients changed little (for example, from 0.64 to 0.61 on the path from intelligence to earlier grades), and no conclusion changed.'],
  erros: [
    ['Não guardar a coluna do grupo na coleta.', 'Not keeping the group column when collecting.'],
    ['Omitir o número de grupos.', 'Leaving out the number of groups.'],
    ['Tratar uma característica da equipe como se fosse de cada pessoa.', 'Treating a team trait as if it belonged to each person.'],
    ['Usar esta verificação no lugar do bootstrapping.', 'Using this check in place of bootstrapping.'],
  ],
  exercicio: ['Pense na sua coleta. As pessoas vieram de quantos lugares? Existe uma coluna que diga isso?', 'Think of your data collection. How many places did the people come from? Is there a column that says so?'],
}
