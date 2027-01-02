import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const casa = (x, y, cor) => `<path d="M${x} ${y}l20 -18l20 18v28h-40z" fill="${cor}" stroke="#1f5c66" stroke-width="2.5"/>`
const bairro = (x, y, sorteado) => `<rect x="${x}" y="${y}" width="170" height="120" rx="12" fill="${sorteado ? '#fbe6cf' : '#fff'}" stroke="${sorteado ? '#c77d2e' : '#9aa8ae'}" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map((i) => casa(x + 17 + (i % 3) * 48, y + 34 + Math.floor(i / 3) * 52, sorteado ? '#e0a458' : '#e4eff0')).join('')}`
export default {
  titulo: ['Analisar uma pesquisa nacional', 'Analyze a national survey'],
  arquivo: ['plano-amostral', 'sampling-design'],
  exemplos: ['Pesquisa nacional de saúde dos Estados Unidos (n = 7.846) e escolas da Califórnia (n = 200)', 'National health survey of the United States (n = 7,846) and California schools (n = 200)'],
  receitas: ['data:survey health', 'data:survey schools'],
  antes: ['Vídeo 14', 'Video 14'],
  objetivo: ['Usar peso, estrato e conglomerado para falar da população, e não só de quem respondeu, com a certeza correta.', 'Use weight, stratum and cluster to speak about the population, and not only about who answered, with the right certainty.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Poucos respondem por muitos', 'A few answer for many'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Poucos respondem por muitos', 'A few answer for many'], ['7846 pessoas entrevistadas', '7846 people interviewed'], ['O que dá para dizer de um <strong>país inteiro</strong>?', 'What can be said about a <strong>whole country</strong>?']),
      falas: [
        ['As grandes pesquisas, como as do IBGE, não entrevistam todo mundo. Elas sorteiam algumas pessoas.', 'Large surveys, such as the official ones, do not interview everyone. They draw some people.'],
        ['Neste exemplo, 7846 pessoas respondem por um país.', 'In this example, 7846 people answer for a country.', (t) => t.revela(1)],
        ['Como falar do país inteiro com base em tão poucas?', 'How can we speak about the whole country based on so few?', (t) => t.revela(2)],
      ] },
    { nome: ['O sorteio tem um desenho', 'The draw has a design'], tela: ['cartão: bairros, dois deles sorteados.', 'card: neighborhoods, two of them drawn.'],
      cartao: (t) => d(t.L('Sorteiam-se bairros, e depois pessoas', 'Neighborhoods are drawn, and then people'), 900, 340, `${bairro(20, 20, false)}${bairro(210, 20, true)}${bairro(520, 20, true)}${bairro(710, 20, false)}<g data-p="1"><text x="200" y="185" text-anchor="middle" font-size="25">${t.L('Região A', 'Region A')}</text><text x="700" y="185" text-anchor="middle" font-size="25">${t.L('Região B', 'Region B')}</text><path d="M450 10V200" stroke="#48646a" stroke-width="3" stroke-dasharray="8 7"/></g><g data-p="2"><text x="450" y="255" text-anchor="middle" font-size="27">${t.L('Região = <tspan font-weight="700">estrato</tspan>. Bairro = <tspan font-weight="700">conglomerado</tspan>.', 'Region = <tspan font-weight="700">stratum</tspan>. Neighborhood = <tspan font-weight="700">cluster</tspan>.')}</text></g><g data-p="3"><text x="450" y="305" text-anchor="middle" font-size="27">${t.L('<tspan font-weight="700">Peso</tspan> = quantas pessoas cada uma representa.', '<tspan font-weight="700">Weight</tspan> = how many people each one represents.')}</text></g>`),
      falas: [
        ['O sorteio costuma ter etapas. Primeiro, divide-se o país em partes, e cada parte tem o seu sorteio.', 'The draw usually has stages. First, the country is divided into parts, and each part has its own draw.', (t) => t.revela(1)],
        ['Cada parte é um estrato. Dentro dele, sorteiam-se bairros, e só depois pessoas. O bairro é o conglomerado.', 'Each part is a stratum. Within it, neighborhoods are drawn, and only then people. The neighborhood is the cluster.', (t) => t.revela(2)],
        ['E o peso diz quantas pessoas da população cada entrevistado representa.', 'And the weight says how many people in the population each respondent represents.', (t) => t.revela(3)],
        ['Vizinhos se parecem. Por isso, cem vizinhos informam menos do que cem pessoas espalhadas.', 'Neighbors are alike. So a hundred neighbors tell less than a hundred people spread around.'],
      ] },
    usar([
      ['Pesquisas <strong>oficiais</strong>, com coluna de peso', '<strong>Official</strong> surveys, with a weight column', 'Use em pesquisas oficiais, que trazem uma coluna de peso. O dicionário da pesquisa diz qual é.', 'Use it with official surveys, which bring a weight column. The survey dictionary tells which one.'],
      ['Sorteio de <strong>escolas</strong>, bairros ou empresas', 'A draw of <strong>schools</strong>, neighborhoods or companies', 'E também se você mesmo sorteou escolas e entrevistou os alunos.', 'And also if you drew schools yourself and interviewed the students.'],
      ['Questionário pela internet: <strong>não</strong> houve sorteio', 'Online questionnaire: there was <strong>no</strong> draw', 'Já em um questionário divulgado pela internet, não houve sorteio. Esta janela não conserta isso.', 'But in a questionnaire shared online, there was no draw. This window does not fix that.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo da pesquisa de saúde; peso, estrato e conglomerado.', 'health survey example; weight, stratum and cluster.'],
      falas: [
        ['Abro o exemplo da pesquisa de saúde. Quero saber quantos têm colesterol alto em cada faixa de idade.', 'I open the health survey example. I want to know how many have high cholesterol in each age group.', async (t) => { await t.receita('data:survey health'); await t.aponta(t.campo(1).locator('select'), t.campo(2).locator('select')) }],
        ['Aqui entram o peso, o estrato e o conglomerado. Cada um é uma coluna da planilha.', 'Here go the weight, the stratum and the cluster. Each one is a column of the spreadsheet.', (t) => t.aponta(t.campo(3).locator('select'), t.campo(4).locator('select'), t.campo(5).locator('select'))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['A resposta para a população', 'The answer for the population'], tela: ['primeira tabela e gráfico.', 'first table and chart.'], segue: true,
      falas: [
        ['Dos 40 aos 59 anos, 17,8% da população tem colesterol alto.', 'From 40 to 59 years, 17.8% of the population has high cholesterol.', (t) => t.ve([0, 2, 1])],
        ['Até os 19 anos, só 0,9%.', 'Up to 19 years, only 0.9%.', (t) => t.ve([0, 0, 1])],
        ['A faixa de 95% mostra a margem de erro. Aqui, de 15,6% a 20,3%.', 'The 95% range shows the margin of error. Here, from 15.6% to 20.3%.', (t) => t.ve([0, 2, 2], [0, 2, 3])],
        ['E o teste confirma que as idades são diferentes.', 'And the test confirms that the ages are different.', (t) => t.conselho(0)],
      ] },
    { nome: ['O que o plano mudou', 'What the design changed'], tela: ['tabela O que o plano mudou?', 'What did the design change? table.'], segue: true,
      falas: [
        ['Esta tabela compara a conta certa com a conta comum, aquela de qualquer programa que trata todos como sorteados um a um.', 'This table compares the right calculation with the ordinary one, which treats everyone as drawn one by one.', (t) => t.aponta(t.tab(2))],
        ['E se eu ignorasse o desenho do sorteio? Veja dos 20 aos 39 anos.', 'And what if I ignored the design of the draw? See from 20 to 39 years.', (t) => t.ve([2, 1, 0])],
        ['A conta comum daria um erro-padrão de 0,63%. O verdadeiro é 0,91%.', 'The ordinary calculation would give a standard error of 0.63%. The true one is 0.91%.', (t) => t.ve([2, 1, 3], [0, 1, 4])],
        ['Você pareceria ter mais certeza do que tem. E poderia ver diferença onde não há.', 'You would seem more certain than you are. And you could see a difference where there is none.', (t) => t.conselho(2)],
      ] },
    { nome: ['O efeito do plano', 'The design effect'], tela: ['coluna Efeito do plano.', 'Design effect column.'], segue: true,
      falas: [
        ['Esta coluna resume isso. Nesta faixa, o efeito do plano é 2,16.', 'This column sums it up. In this age group, the design effect is 2.16.', (t) => t.ve([2, 1, 4])],
        ['Quer dizer que as pessoas entrevistadas ali valem por menos da metade, se comparadas a um sorteio simples.', 'It means that the people interviewed there are worth less than half, compared with a simple draw.'],
        ['Perto de 1, o plano quase não pesa. Acima de 2, ignorar o plano é um erro sério.', 'Close to 1, the design hardly matters. Above 2, ignoring the design is a serious mistake.'],
      ] },
    { nome: ['Quando o plano quase não pesa', 'When the design hardly matters'], tela: ['relatório das escolas.', 'schools report.'], segue: true,
      falas: [
        ['Segundo exemplo: 200 escolas, sorteadas em separado por nível de ensino. Aqui não há conglomerado, porque a própria escola foi sorteada.', 'Second example: 200 schools, drawn separately by school level. Here there is no cluster, because the school itself was drawn.', (t) => t.outra('data:survey schools')],
        ['Nos anos iniciais do ensino fundamental, a nota média é 674,43. Nos outros dois níveis, ela é menor.', 'In elementary schools, the mean score is 674.43. At the other two levels, it is lower.', (t) => t.ve([0, 0, 1])],
        ['E o efeito do plano é 0,98. Praticamente igual a um sorteio simples.', 'And the design effect is 0.98. Practically the same as a simple draw.', (t) => t.ve([2, 0, 4])],
        ['Você só descobre isso fazendo a conta certa. Então, faça sempre.', 'You only find that out by doing the right calculation. So always do it.', (t) => t.conselho(2)],
      ] },
    relatar([
      ['<strong>Peso, estrato e conglomerado</strong> usados', '<strong>Weight, stratum and cluster</strong> used', 'No artigo, diga que colunas de peso, estrato e conglomerado você usou.', 'In the paper, say which weight, stratum and cluster columns you used.'],
      ['Entrevistados <strong>e</strong> população representada', 'Respondents <strong>and</strong> population represented', 'Conte quantas pessoas responderam e que população elas representam.', 'Tell how many people answered and which population they represent.'],
      ['A estimativa, com a <strong>faixa</strong>', 'The estimate, with the <strong>range</strong>', 'E dê cada estimativa com a sua faixa de 95%.', 'And give each estimate with its 95% range.'],
    ]),
    enganos([
      ['Usar só o <strong>peso</strong>', 'Using only the <strong>weight</strong>', 'O erro mais comum é usar só o peso. Ele corrige o valor, mas não a certeza.', 'The most common mistake is using only the weight. It corrects the value, but not the certainty.'],
      ['<strong>Apagar linhas</strong> antes da conta', '<strong>Deleting rows</strong> before the calculation', 'Outro é apagar linhas para ficar só com um grupo. Use o campo de comparar, e deixe a planilha inteira.', 'Another is deleting rows to keep only one group. Use the compare field, and keep the whole spreadsheet.'],
    ]),
    guardar([
      ['Peso corrige o <strong>valor</strong>', 'Weight corrects the <strong>value</strong>', 'Para guardar. O peso corrige o valor.', 'To remember. The weight corrects the value.'],
      ['Estrato e conglomerado corrigem a <strong>certeza</strong>', 'Stratum and cluster correct the <strong>certainty</strong>', 'O estrato e o conglomerado corrigem a certeza.', 'The stratum and the cluster correct the certainty.'],
      ['Procure os três no <strong>dicionário</strong>', 'Look for all three in the <strong>dictionary</strong>', 'E os três estão no dicionário da pesquisa.', 'And all three are in the survey dictionary.'],
    ]),
  ],
  fora: {},
  artigo: ['As estimativas consideraram o peso, os 15 estratos e as 31 unidades sorteadas da pesquisa (n = 7.846), com erros-padrão por linearização de Taylor. A proporção com colesterol alto foi de 17,8% (IC 95%: 15,6% a 20,3%) entre 40 e 59 anos e de 0,9% até os 19 anos (Rao-Scott, p < 0,001).', 'Estimates took into account the weight, the 15 strata and the 31 sampled units of the survey (n = 7,846), with standard errors by Taylor linearization. The proportion with high cholesterol was 17.8% (95% CI: 15.6% to 20.3%) between 40 and 59 years and 0.9% up to 19 years (Rao-Scott, p < 0.001).'],
  erros: [
    ['Usar o peso e esquecer o estrato e o conglomerado.', 'Using the weight and forgetting the stratum and the cluster.'],
    ['Apagar linhas antes da conta, em vez de comparar grupos na janela.', 'Deleting rows before the calculation, instead of comparing groups in the window.'],
    ['Tratar um questionário aberto na internet como se fosse sorteio.', 'Treating an open online questionnaire as if it were a draw.'],
    ['Escrever só o número de entrevistados, sem dizer que população eles representam.', 'Writing only the number of respondents, without saying which population they represent.'],
  ],
  exercicio: ['No exemplo da saúde, troque a faixa de idade pelo sexo. Homens e mulheres são diferentes?', 'In the health example, replace the age group with sex. Are men and women different?'],
}
