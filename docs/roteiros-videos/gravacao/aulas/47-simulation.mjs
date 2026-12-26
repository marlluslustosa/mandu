import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Ensaiar a pesquisa antes de coletar', 'Rehearse the study before collecting'],
  arquivo: ['simulacao-de-poder', 'power-simulation'],
  exemplos: ['Reputação corporativa (n = 344) e democracia em 75 países', 'Corporate reputation (n = 344) and democracy in 75 countries'],
  receitas: ['model:simulation corp', 'model:simulation democracy'],
  antes: ['Vídeo 35', 'Video 35'],
  objetivo: ['Planejar a amostra repetindo a pesquisa no computador, ler o poder de cada caminho e não usar a simulação para desculpar um resultado.', 'Plan the sample by repeating the study on the computer, read the power of each path and not use the simulation to excuse a result.'],
  prepara: async () => {},
  cenas: [
    { nome: ['O simulador de voo', 'The flight simulator'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['E se eu pudesse ensaiar a pesquisa?', 'What if I could rehearse the study?'], ['O piloto cai <strong>mil vezes no simulador</strong>', 'The pilot crashes <strong>a thousand times in the simulator</strong>'], ['Para não cair <strong>nenhuma no ar</strong>', 'So as not to crash <strong>once in the air</strong>']),
      falas: [
        ['O piloto treina no simulador. Cai mil vezes lá, para não cair nenhuma no ar.', 'Pilots train in the simulator. They crash a thousand times there, so as not to crash once in the air.', (t) => t.revela(2)],
        ['Você só tem uma coleta. E se pudesse ensaiar antes, centenas de vezes, com amostras de tamanhos diferentes?', 'You only have one data collection. What if you could rehearse it first, hundreds of times, with samples of different sizes?'],
      ] },
    { nome: ['Pesquisas de mentira', 'Make-believe studies'], tela: ['cartão: supor, sortear, testar, contar.', 'card: assume, draw, test, count.'],
      cartao: (t) => d(t.L('Contar quantas vezes dá certo', 'Count how many times it works'), 1000, 230, [t.L('suponha\no efeito', 'assume\nthe effect'), t.L('sorteie\npessoas', 'draw\npeople'), t.L('faça\no teste', 'run\nthe test'), t.L('conte os\nacertos', 'count the\nhits')].map((x, i) => { const [a, b] = x.split('\n'); return `<g data-p="${Math.min(i + 1, 3)}"><rect x="${15 + i * 250}" y="50" width="205" height="120" rx="14" fill="${i === 3 ? '#f9ead2' : '#e3efef'}" stroke="${i === 3 ? '#b45f00' : '#1f5c66'}" stroke-width="3"/><text x="${117 + i * 250}" y="103" text-anchor="middle" font-size="27" fill="#0f2f36">${a}</text><text x="${117 + i * 250}" y="138" text-anchor="middle" font-size="27" fill="#0f2f36">${b}</text>${i < 3 ? `<path d="M${224 + i * 250} 110h18" stroke="#0f2f36" stroke-width="5"/><path d="M${240 + i * 250} 99l20 11l-20 11z" fill="#0f2f36"/>` : ''}</g>` }).join('')),
      falas: [
        ['Você supõe que o efeito existe e diz o tamanho dele.', 'You assume that the effect exists and say how large it is.', (t) => t.revela(1)],
        ['O computador sorteia pessoas de mentira, com esse efeito dentro.', 'The computer draws make-believe people, with that effect inside.', (t) => t.revela(2)],
        ['Faz o teste, anota se deu significativo, e recomeça. Se deu em 80 de cada 100, o poder é 80%.', 'It runs the test, notes whether it was significant, and starts again. If it was in 80 out of 100, the power is 80%.', (t) => t.revela(3)],
      ] },
    usar([
      ['Planejar a <strong>próxima coleta</strong>', 'Planning the <strong>next collection</strong>', 'Use para planejar a próxima coleta, com dados de um piloto ou de um estudo parecido.', 'Use it to plan the next collection, with data from a pilot or a similar study.'],
      ['Quando a <strong>calculadora</strong> é simples demais', 'When the <strong>calculator</strong> is too simple', 'A calculadora do vídeo de tamanho da amostra olha um caminho só. A simulação olha o seu modelo inteiro.', 'The calculator in the sample size video looks at a single path. The simulation looks at your whole model.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da reputação; Força, tamanho e pesquisas.', 'reputation example; Strength, size and studies.'],
      falas: [
        ['Abro o exemplo da reputação. Primeiro campo: a força dos caminhos. Em 100%, ele supõe os efeitos que o seu modelo achou.', 'I open the reputation example. First field: the strength of the paths. At 100%, it assumes the effects that your model found.', async (t) => { await t.receita('model:simulation corp'); await t.aponta(t.campo(0)) }],
        ['E são 200 pesquisas simuladas para cada tamanho.', 'And there are 200 simulated studies for each size.', async (t) => { await t.mais(); await t.aponta(t.campo(2)) }],
        ['Iniciar. É a conta mais longa da ferramenta, tenha um pouco de paciência.', 'Start. It is the longest calculation in the tool, so be a little patient.', (t) => t.inicia()],
      ] },
    { nome: ['Ler a tabela', 'Read the table'], tela: ['tabela Chance de cada caminho sair significativo.', 'Chance of each path being significant table.'], segue: true,
      falas: [
        ['Cada coluna é um tamanho de amostra. Os números em negrito passam de 80%.', 'Each column is a sample size. The numbers in bold pass 80%.', (t) => t.aponta(t.tab(0).locator('thead'))],
        ['Da simpatia para a satisfação: 100% até com 150 pessoas. Efeito grande, fácil de ver.', 'From liking to satisfaction: 100% even with 150 people. A large effect, easy to see.', (t) => t.ve([0, 1, 2])],
        ['Da competência para a satisfação, 0,162. Com 150 pessoas, só 36% das pesquisas percebem. Com 344, 67%.', 'From competence to satisfaction, 0.162. With 150 people, only 36% of the studies detect it. With 344, 67%.', (t) => t.ve([0, 0, 2], [0, 0, 5])],
      ] },
    { nome: ['Quantas pessoas, então?', 'How many people, then?'], tela: ['coluna de 520 pessoas e quadro "O que fazer".', '520 people column and "What to do" box.'], segue: true,
      falas: [
        ['Com 520, a chance passa a 89%. É o tamanho para planejar.', 'With 520, the chance goes to 89%. That is the size to plan for.', (t) => t.ve([0, 0, 6])],
        ['A regra é essa: a amostra é decidida pelo caminho mais difícil que importa.', 'That is the rule: the sample is decided by the hardest path that matters.', (t) => t.conselho(0)],
        ['E este, de 0,009? Nem com mil pessoas. Ele é tão pequeno que não tem peso prático. Não planeje por ele.', 'And this one, 0.009? Not even with a thousand people. It is so small that it has no practical weight. Do not plan for it.', (t) => t.ve([0, 2, 1])],
      ] },
    { nome: ['A curva do poder', 'The power curve'], tela: ['gráfico.', 'chart.'], segue: true,
      falas: [
        ['O gráfico conta a mesma história. Cada linha é um caminho, e a que sobe devagar é a que manda no tamanho.', 'The chart tells the same story. Each line is a path, and the one that rises slowly is the one that rules the size.', (t) => t.aponta(t.fig(0))],
        ['Repare que depois de um ponto a curva deita. Dali em diante, mais gente custa e quase não ajuda.', 'Notice that after a point the curve flattens. From there on, more people cost money and hardly help.'],
      ] },
    { nome: ['O método acerta?', 'Does the method get it right?'], tela: ['tabela O PLS-SEM acerta com 344 pessoas.', 'Does PLS-SEM get it right with 344 people table.'], segue: true,
      falas: [
        ['Outra pergunta que só a simulação responde: com esta amostra, o PLS-SEM acerta o valor?', 'Another question that only simulation answers: with this sample, does PLS-SEM get the value right?', (t) => t.aponta(t.tab(1).locator('thead'))],
        ['Foi posto 0,162 e, em média, saiu 0,157. Desvio de −3%, pequeno.', 'We put in 0.162 and, on average, 0.157 came out. A deviation of −3%, small.', (t) => t.ve([1, 0, 1], [1, 0, 2], [1, 0, 3])],
        ['E o intervalo de 95% pegou o valor certo em 95% das vezes. Está funcionando.', 'And the 95% interval caught the right value 95% of the time. It is working.', (t) => t.ve([1, 0, 4])],
      ] },
    { nome: ['Seja pessimista', 'Be pessimistic'], tela: ['terceiro item de "O que fazer".', 'third item in "What to do".'], segue: true,
      falas: [
        ['Este aviso vale ouro: pesquisas pequenas costumam exagerar os efeitos.', 'This warning is gold: small studies tend to exaggerate effects.', (t) => t.conselho(2)],
        ['Então refaça com a força em 75%, como se os efeitos fossem um quarto menores. A amostra que sair daí é mais segura.', 'So do it again with the strength at 75%, as if the effects were a quarter smaller. The sample that comes out of that is safer.'],
      ] },
    { nome: ['Uma amostra pequena que basta', 'A small sample that is enough'], tela: ['relatório da democracia.', 'democracy report.'], segue: true,
      falas: [
        ['Segundo exemplo: 75 países. O caminho mais fraco, 0,196, já é percebido em 97% das vezes.', 'Second example: 75 countries. The weakest path, 0.196, is already detected 97% of the time.', async (t) => { await t.outra('model:simulation democracy'); await t.ve([0, 1, 1], [0, 1, 3]) }],
        ['Curioso: 0,162 pedia mais de 344 pessoas, e aqui 75 bastam para 0,196. É que este modelo explica quase tudo da democracia de 1965. Sobra pouco ruído.', 'Curious: 0.162 needed more than 344 people, and here 75 are enough for 0.196. That is because this model explains almost all of democracy in 1965. There is little noise left.'],
        ['Uma regra geral não veria isso. Simular o seu modelo vê.', 'A general rule would not see this. Simulating your model does.'],
      ] },
    { nome: ['Não serve de desculpa', 'It is no excuse'], tela: ['seção Critério, terceiro item.', 'Criterion section, third item.'], segue: true,
      falas: [
        ['Um último cuidado. Não use isto depois, para dizer que o caminho não deu significativo por falta de gente.', 'One last caution. Do not use this afterwards, to say that a path was not significant for lack of people.', (t) => t.criterio(2)],
        ['O poder calculado com o efeito que você acabou de achar só repete o valor-p. A simulação é para a próxima pesquisa.', 'Power calculated with the effect you have just found only repeats the p-value. The simulation is for the next study.'],
      ] },
    relatar([
      ['Os efeitos <strong>supostos</strong> e a fonte', 'The <strong>assumed</strong> effects and their source', 'No projeto, diga que efeitos supôs e de onde vieram.', 'In the project, say which effects you assumed and where they came from.'],
      ['Quantas <strong>simulações</strong>, em que tamanhos', 'How many <strong>simulations</strong>, at which sizes', 'Diga quantas simulações fez e em que tamanhos.', 'Say how many simulations you ran and at which sizes.'],
      ['O poder do <strong>caminho mais difícil</strong>', 'The power of the <strong>hardest path</strong>', 'E o poder do caminho mais difícil no tamanho escolhido.', 'And the power of the hardest path at the size you chose.'],
    ]),
    enganos([
      ['Planejar pelo efeito <strong>mais otimista</strong>', 'Planning for the <strong>most optimistic</strong> effect', 'Erro comum: planejar pelo efeito mais otimista.', 'A common mistake: planning for the most optimistic effect.'],
      ['Ler <strong>67%</strong> como certeza quase total', 'Reading <strong>67%</strong> as almost certain', 'Outro: achar 67% bom. De cada três pesquisas, uma não veria o efeito.', 'Another: thinking 67% is good. One study out of three would miss the effect.'],
    ]),
    guardar([
      ['Ensaie <strong>antes</strong> de coletar', 'Rehearse <strong>before</strong> collecting', 'Para guardar. Ensaie antes de coletar.', 'To remember. Rehearse before collecting.'],
      ['O <strong>caminho mais difícil</strong> decide', 'The <strong>hardest path</strong> decides', 'O caminho mais difícil que importa decide o tamanho.', 'The hardest path that matters decides the size.'],
      ['Refaça com <strong>75%</strong> da força', 'Do it again at <strong>75%</strong> strength', 'E refaça com 75% da força, por segurança.', 'And do it again at 75% strength, to be safe.'],
    ]),
  ],
  fora: {},
  artigo: ['O tamanho da amostra foi planejado por simulação de Monte Carlo (200 pesquisas por tamanho, teste bilateral a 5%), com os efeitos observados em um estudo anterior. O caminho mais difícil (0,16) alcança 89% de poder com 520 respondentes, contra 67% com 344.', 'The sample size was planned with a Monte Carlo simulation (200 studies per size, two-tailed test at 5%), with the effects observed in a previous study. The hardest path (0.16) reaches 89% power with 520 respondents, against 67% with 344.'],
  erros: [
    ['Usar a simulação para justificar um resultado não significativo.', 'Using the simulation to justify a non-significant result.'],
    ['Supor efeitos sem dizer de onde vieram.', 'Assuming effects without saying where they came from.'],
    ['Planejar a amostra por um caminho sem peso prático.', 'Planning the sample for a path with no practical weight.'],
    ['Usar poucas simulações e confiar na casa decimal.', 'Using few simulations and trusting the decimal place.'],
  ],
  exercicio: ['Refaça o primeiro exemplo com a força em 75%. Quantas pessoas são precisas agora?', 'Do the first example again with the strength at 75%. How many people are needed now?'],
}
