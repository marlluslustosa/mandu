import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
export default {
  titulo: ['Comparar pessoas parecidas', 'Compare people who are alike'],
  arquivo: ['escore-de-propensao', 'propensity-score'],
  exemplos: ['Peso de 189 bebês e curso para desempregados (n = 899)', 'Birth weight of 189 babies and a course for unemployed people (n = 899)'],
  receitas: ['data:causal birth', 'data:causal jobs'],
  antes: ['Vídeos 19 e 23', 'Videos 19 and 23'],
  objetivo: ['Comparar quem participou com quem não participou quando não houve sorteio, verificar se os pares ficaram parecidos e medir quanto o resultado resiste ao que não foi medido.', 'Compare those who took part with those who did not when there was no randomization, check whether the pairs became alike and measure how well the result resists what was not measured.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Laranja com laranja', 'Oranges with oranges'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['O cursinho funciona?', 'Does the prep course work?'], ['Quem fez cursinho passou mais', 'Those who took it passed more often'], ['Mas quem fez cursinho <strong>já tinha mais dinheiro</strong> e mais tempo', 'But those who took it <strong>already had more money</strong> and more time']),
      falas: [
        ['Quem fez cursinho passou mais. O cursinho funciona?', 'Those who took a prep course passed more often. Does the course work?', (t) => t.revela(1)],
        ['Talvez. Mas quem fez cursinho já tinha mais dinheiro e mais tempo para estudar.', 'Maybe. But those who took it already had more money and more time to study.', (t) => t.revela(2)],
        ['O ideal seria sortear. Quando não dá, há outra saída: comparar pessoas parecidas.', 'Ideally, we would randomize. When that is not possible, there is another way: comparing people who are alike.'],
      ] },
    { nome: ['Achar o par', 'Find the match'], tela: ['cartão: participantes ligados a não participantes parecidos.', 'card: participants linked to similar non-participants.'],
      cartao: (t) => d(t.L('Cada participante ganha um par', 'Each participant gets a match'), 900, 320, `<text x="150" y="35" text-anchor="middle" font-size="25" font-weight="600" fill="#1f5c66">${t.L('participou', 'took part')}</text><text x="750" y="35" text-anchor="middle" font-size="25" font-weight="600" fill="#b45f00">${t.L('não participou', 'did not')}</text>${[90, 165, 240].map((y, i) => `<circle cx="150" cy="${y}" r="${18 + i * 5}" fill="#1f5c66"/><circle cx="650" cy="${y}" r="${19 + i * 5}" fill="#e08a1e"/><g data-p="1"><line x1="${180 + i * 5}" y1="${y}" x2="${620 - i * 5}" y2="${y}" stroke="#0f2f36" stroke-width="4"/></g>`).join('')}<g data-p="2" opacity=".35"><circle cx="790" cy="110" r="9" fill="#e08a1e"/><circle cx="840" cy="180" r="42" fill="#e08a1e"/><circle cx="780" cy="250" r="11" fill="#e08a1e"/></g>`),
      falas: [
        ['Para cada pessoa que participou, procuramos outra que não participou, mas que tinha a mesma chance de participar.', 'For each person who took part, we look for another who did not, but who had the same chance of taking part.', (t) => t.revela(1)],
        ['Quem não se parece com ninguém fica de fora.', 'Those who resemble nobody are left out.', (t) => t.revela(2)],
        ['Essa chance se chama escore de propensão. Ela resume idade, renda e o que mais você medir em um número só.', 'That chance is called the propensity score. It sums up age, income and whatever else you measure in a single number.'],
      ] },
    usar([
      ['Ninguém <strong>sorteou</strong> quem participa', 'Nobody <strong>randomized</strong> who takes part', 'Use quando as pessoas escolheram participar, e não foram sorteadas.', 'Use it when people chose to take part, and were not randomized.'],
      ['Características medidas <strong>antes</strong>', 'Traits measured <strong>before</strong>', 'E quando você tem características medidas antes da participação. Nunca use algo que a participação pode ter mudado.', 'And when you have traits measured before participation. Never use something that participation may have changed.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos bebês; os campos.', 'babies example; the fields.'],
      falas: [
        ['O exemplo pergunta: fumar na gravidez diminui o peso do bebê? Ninguém pode sortear isso.', 'The example asks: does smoking in pregnancy lower the baby’s weight? Nobody can randomize that.', (t) => t.receita('data:causal birth')],
        ['Aqui o resultado, e aqui quem participou: a mãe que fumou.', 'Here the outcome, and here who took part: mothers who smoked.', (t) => t.aponta(t.campo(0), t.campo(1))],
        ['E as características para achar mães parecidas: idade, peso, cor, partos anteriores e saúde. Iniciar.', 'And the traits to find similar mothers: age, weight, race, earlier births and health. Start.', async (t) => { await t.aponta(t.campo(2)); await t.inicia() }],
      ] },
    { nome: ['Ficaram parecidas?', 'Did they become alike?'], tela: ['tabela Os dois lados ficaram parecidos.', 'Did both sides become alike table.'], segue: true,
      falas: [
        ['Antes do resultado, veja se os pares ficaram bons. O ideal é uma diferença abaixo de 0,10.', 'Before the result, see whether the matches are good. Ideally, the difference is below 0.10.', (t) => t.aponta(t.tab(1).locator('thead'))],
        ['Na primeira linha de cor, a diferença caiu de 0,70 para −0,08. Muito melhor.', 'In the first row for race, the difference went from 0.70 to −0.08. Much better.', (t) => t.ve([1, 2, 1], [1, 2, 2])],
        ['Mas o peso da mãe ficou em −0,20, com aviso. Ainda há diferença. A conta desconta o que sobrou, e você precisa contar isso no texto.', 'But the mother’s weight stayed at −0.20, with a warning. There is still a difference. The calculation discounts what is left, and you need to say so in the text.', (t) => t.ve([1, 1, 2])],
      ] },
    { nome: ['A diferença entre parecidas', 'The difference among similar people'], tela: ['tabela principal.', 'main table.'], segue: true,
      falas: [
        ['Entre mães parecidas, os bebês de quem fumou pesam 359,763 gramas a menos.', 'Among similar mothers, the babies of those who smoked weigh 359.763 grams less.', (t) => t.ve([0, 0, 1])],
        ['Sem descontar nada, seriam 283,777. As outras características estavam escondendo parte da diferença.', 'Without discounting anything, it would be 283.777. The other traits were hiding part of the difference.', (t) => t.ve([0, 2, 1])],
        ['A faixa vai de −651,506 a −68,019. Larga, mas toda do mesmo lado.', 'The range goes from −651.506 to −68.019. Wide, but all on the same side.', (t) => t.ve([0, 0, 4], [0, 0, 5])],
      ] },
    { nome: ['Para quem vale?', 'Who does it hold for?'], tela: ['terceiro item de "O que fazer".', 'third item in "What to do".'], segue: true,
      falas: [
        ['Só 74% das mães que fumaram encontraram par. O resultado vale para elas, e não para todas.', 'Only 74% of the mothers who smoked found a match. The result holds for them, and not for all.', (t) => t.conselho(2)],
        ['É o preço da comparação justa: menos gente, mas gente comparável.', 'It is the price of a fair comparison: fewer people, but comparable people.'],
      ] },
    { nome: ['E o que você não mediu?', 'And what you did not measure?'], tela: ['tabela E se faltou medir alguma coisa.', 'What if something was not measured table.'], segue: true,
      falas: [
        ['Agora a pergunta mais difícil. E se faltou medir algo, como a alimentação da mãe?', 'Now the hardest question. What if something was not measured, such as the mother’s diet?', (t) => t.aponta(t.tab(2).locator('thead'))],
        ['O valor de robustez responde. Para zerar o efeito, essa coisa precisaria explicar 21,8% de quem fuma e 21,8% do peso do bebê. É bastante.', 'The robustness value answers. To cancel the effect, that thing would have to explain 21.8% of who smokes and 21.8% of the baby’s weight. That is a lot.', (t) => t.ve([2, 0, 1])],
        ['Para ele deixar de ser significativo, bastariam 9,4%. Então: o efeito é resistente, mas não é blindado.', 'For it to stop being significant, 9.4% would be enough. So: the effect is resistant, but not bulletproof.', (t) => t.ve([2, 1, 1])],
      ] },
    { nome: ['Quando some tudo', 'When it all goes away'], tela: ['relatório do curso para desempregados.', 'course for unemployed people report.'], segue: true,
      falas: [
        ['Segundo exemplo: um curso para desempregados reduz a depressão? Aqui os dois lados ficaram parecidos em tudo.', 'Second example: does a course for unemployed people reduce depression? Here both sides became alike in everything.', async (t) => { await t.outra('data:causal jobs'); await t.conselho(0) }],
        ['Entre pessoas parecidas, a diferença é −0,064, com valor-p de 0,156. Não há evidência.', 'Among similar people, the difference is −0.064, with a p-value of 0.156. There is no evidence.', (t) => t.ve([0, 0, 1], [0, 0, 3])],
        ['E o valor de robustez é só 5,8%. Qualquer coisinha não medida derrubaria.', 'And the robustness value is only 5.8%. Any small unmeasured thing would knock it down.', (t) => t.ve([2, 0, 1])],
      ] },
    { nome: ['Não é um experimento', 'It is not an experiment'], tela: ['aviso sobre causa.', 'warning about cause.'], segue: true,
      falas: [
        ['Isto vira um experimento? Não. O sorteio equilibra tudo, até o que você nem imagina. Aqui só se equilibra o que foi medido.', 'Does this become an experiment? No. Randomizing balances everything, even what you cannot imagine. Here only what was measured is balanced.', (t) => t.conselho(2)],
      ] },
    relatar([
      ['As <strong>características</strong> usadas e por quê', 'The <strong>traits</strong> used and why', 'No artigo, liste as características usadas e por que as escolheu.', 'In the paper, list the traits used and why you chose them.'],
      ['A tabela de <strong>antes e depois</strong> dos pares', 'The <strong>before and after</strong> matching table', 'Mostre a tabela de equilíbrio, antes e depois.', 'Show the balance table, before and after.'],
      ['Quantos <strong>pares</strong>, efeito e robustez', 'How many <strong>pairs</strong>, effect and robustness', 'E dê quantos pares formou, o efeito com a faixa e o valor de robustez.', 'And give how many pairs you formed, the effect with its range and the robustness value.'],
    ]),
    enganos([
      ['Usar algo medido <strong>depois</strong>', 'Using something measured <strong>afterwards</strong>', 'Erro comum: formar pares com algo medido depois da participação.', 'A common mistake: matching on something measured after participation.'],
      ['Olhar o efeito <strong>antes do equilíbrio</strong>', 'Looking at the effect <strong>before the balance</strong>', 'Outro: olhar o efeito e ir mudando as características até gostar.', 'Another: looking at the effect and changing the traits until you like it.'],
    ]),
    guardar([
      ['Sem sorteio, compare <strong>parecidos</strong>', 'With no randomization, compare <strong>similar</strong> people', 'Para guardar. Sem sorteio, compare pessoas parecidas.', 'To remember. With no randomization, compare similar people.'],
      ['Equilíbrio <strong>antes</strong> do efeito', 'Balance <strong>before</strong> the effect', 'Confira o equilíbrio antes de ver o efeito.', 'Check the balance before looking at the effect.'],
      ['Diga quanto resiste ao <strong>não medido</strong>', 'Say how well it resists the <strong>unmeasured</strong>', 'E diga quanto o resultado resiste ao que você não mediu.', 'And say how well the result resists what you did not measure.'],
    ]),
  ],
  fora: {},
  artigo: ['As mães foram pareadas pelo escore de propensão (vizinho mais próximo, limite de 0,2 desvio-padrão), estimado com idade, peso, cor ou raça, partos prematuros anteriores, hipertensão e irritabilidade uterina. Formaram-se 55 pares, com 74% das fumantes pareadas. Fumar se associou a 360 g a menos no peso do bebê (IC 95% [−652; −68]; p = 0,017). O valor de robustez foi de 21,8%.', 'Mothers were matched on the propensity score (nearest neighbor, caliper of 0.2 standard deviations), estimated with age, weight, race, earlier premature births, hypertension and uterine irritability. There were 55 pairs, with 74% of the smokers matched. Smoking was associated with 360 g less in the baby’s weight (95% CI [−652, −68]; p = 0.017). The robustness value was 21.8%.'],
  erros: [
    ['Chamar o resultado de experimento.', 'Calling the result an experiment.'],
    ['Parear por algo que a participação mudou.', 'Matching on something that participation changed.'],
    ['Não mostrar a tabela de equilíbrio.', 'Not showing the balance table.'],
    ['Generalizar para quem ficou sem par.', 'Generalizing to those left without a match.'],
  ],
  exercicio: ['No exemplo dos bebês, tire a cor da mãe das características. Quanto o efeito muda?', 'In the babies example, remove the mother’s race from the traits. How much does the effect change?'],
}
