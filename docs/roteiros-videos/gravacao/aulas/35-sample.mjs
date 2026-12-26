import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const sel = (t, k) => t.campo(k).locator('select, input').first()
const saida = (t) => t.dialogo().locator('.sample-size')
export default {
  titulo: ['Quantas pessoas eu preciso?', 'How many people do I need?'],
  arquivo: ['tamanho-da-amostra', 'sample-size'],
  exemplos: ['Reputação corporativa (n = 344) e democracia em 75 países', 'Corporate reputation (n = 344) and democracy in 75 countries'],
  receitas: ['model:sample corp'],
  antes: ['nenhum', 'none'],
  objetivo: ['Calcular quantas pessoas são necessárias antes de coletar, entender poder e efeito mínimo, e saber o que os dados que já existem conseguem perceber.', 'Work out how many people are needed before collecting, understand power and minimum effect, and know what existing data can detect.'],
  preparo: ['Página inicial aberta, sem projeto. A janela calcula enquanto se digita, sem Iniciar.', 'Home page open, with no project. The window calculates as you type, with no Start button.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A lupa certa', 'The right magnifying glass'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Quantas pessoas eu preciso?', 'How many people do I need?'], ['Para ver um elefante, basta olhar', 'To see an elephant, just look'], ['Para ver uma formiga, você precisa de uma <strong>lupa</strong>', 'To see an ant, you need a <strong>magnifying glass</strong>']),
      falas: [
        ['Quantas pessoas eu preciso? É a pergunta mais comum de quem começa uma pesquisa.', 'How many people do I need? It is the most common question of anyone starting a study.'],
        ['A resposta depende do tamanho do que você procura. Para ver um elefante, basta olhar. Para ver uma formiga, você precisa de uma lupa.', 'The answer depends on the size of what you are looking for. To see an elephant, just look. To see an ant, you need a magnifying glass.', (t) => t.revela(2)],
        ['A amostra é a sua lupa. Efeito pequeno pede muita gente.', 'The sample is your magnifying glass. A small effect needs many people.'],
      ] },
    { nome: ['Poder: a chance de achar', 'Power: the chance of finding it'], tela: ['cartão: dez estudos, oito acham o efeito.', 'card: ten studies, eight find the effect.'],
      cartao: (t) => d(t.L('Poder de 80%: dez estudos do mesmo efeito', 'Power of 80%: ten studies of the same effect'), 960, 230, Array.from({ length: 10 }, (_, i) => `<g data-p="${i < 8 ? 1 : 2}"><circle cx="${60 + i * 93}" cy="90" r="38" fill="${i < 8 ? '#1f5c66' : '#fff'}" stroke="${i < 8 ? '#1f5c66' : '#b45f00'}" stroke-width="4"/><text x="${60 + i * 93}" y="102" text-anchor="middle" font-size="36" style="fill:${i < 8 ? '#fff' : '#b45f00'}">${i < 8 ? '✓' : '?'}</text></g>`).join('') + `<text x="480" y="200" text-anchor="middle" font-size="26" fill="#48646a">${t.L('✓ percebeu     ? o efeito existia, e passou batido', '✓ detected     ? the effect existed, and went unnoticed')}</text>`),
      falas: [
        ['Imagine dez pesquisas sobre um efeito que existe de verdade. Com poder de 80%, oito delas o percebem.', 'Imagine ten studies of an effect that truly exists. With a power of 80%, eight of them detect it.', (t) => t.revela(1)],
        ['As outras duas saem dizendo que não há nada. O efeito estava lá, faltou lupa.', 'The other two end up saying there is nothing. The effect was there, the glass was too weak.', (t) => t.revela(2)],
        ['Poder é essa chance de achar o que existe. O combinado, na maior parte das áreas, é pelo menos 80%.', 'Power is that chance of finding what exists. The convention, in most fields, is at least 80%.'],
      ] },
    usar([
      ['<strong>Antes</strong> de coletar', '<strong>Before</strong> collecting', 'Use antes de coletar. É no projeto que esse número muda alguma coisa.', 'Use it before collecting. It is in the planning that this number changes anything.'],
      ['Com dados prontos: que efeito eles <strong>percebem</strong>', 'With data in hand: what effect they <strong>detect</strong>', 'Com os dados prontos, a pergunta vira outra: que tamanho de efeito eles conseguem perceber?', 'With the data in hand, the question becomes another: what size of effect can they detect?'],
    ]),
    { nome: ['Abrir a janela', 'Open the window'], tela: ['exemplo da reputação; campo O que você vai testar.', 'reputation example; What you are going to test field.'],
      falas: [
        ['Abro o exemplo da reputação corporativa. A janela já calcula, sem precisar iniciar nada.', 'I open the corporate reputation example. The window already calculates, with nothing to start.', (t) => t.receita('model:sample corp')],
        ['Aqui escolho o que vou testar. No nosso caso, os caminhos de um modelo PLS.', 'Here I choose what I am going to test. In our case, the paths of a PLS model.', (t) => t.aponta(t.campo(0))],
      ] },
    { nome: ['O menor caminho que importa', 'The smallest path that matters'], tela: ['campo do caminho e o número de respondentes.', 'path field and the number of respondents.'], segue: true,
      falas: [
        ['O campo mais importante é este: o menor caminho que importa para você.', 'The most important field is this one: the smallest path that matters to you.', (t) => t.aponta(t.campo(1))],
        ['Não é o que você espera achar. É o menor que ainda faria diferença. Se 0,20 já mudaria uma decisão, é 0,20.', 'It is not what you hope to find. It is the smallest one that would still make a difference. If 0.20 would already change a decision, it is 0.20.'],
        ['Resposta: 155 respondentes.', 'Answer: 155 respondents.', (t) => t.aponta(saida(t))],
      ] },
    { nome: ['Metade do efeito, quatro vezes mais gente', 'Half the effect, four times as many people'], tela: ['trocar 0,20 por 0,10 e depois por 0,30.', 'change 0.20 to 0.10 and then to 0.30.'], segue: true,
      falas: [
        ['E se o que importa for menor, 0,10? A conta pula para 619.', 'And if what matters is smaller, 0.10? The sum jumps to 619.', async (t) => { await t.digita(sel(t, 1), t.L('0,10', '0.10')); await t.aponta(saida(t)) }],
        ['Metade do efeito, quatro vezes mais gente. É o preço de enxergar formiga.', 'Half the effect, four times as many people. That is the price of seeing ants.'],
        ['Se for 0,30, bastam 69.', 'If it is 0.30, 69 are enough.', async (t) => { await t.digita(sel(t, 1), t.L('0,30', '0.30')); await t.aponta(saida(t)) }],
      ] },
    { nome: ['Mais poder', 'More power'], tela: ['Mais opções: Poder em 90%.', 'More options: Power at 90%.'], segue: true,
      falas: [
        ['Volto para 0,20 e abro Mais opções. Aqui fica o poder.', 'I go back to 0.20 and open More options. The power is here.', async (t) => { await t.digita(sel(t, 1), t.L('0,20', '0.20')); await t.mais(); await t.aponta(t.campo(2)) }],
        ['Aqui embaixo aparece um segundo método, menos exigente, que pede 142. Eu fico com o maior dos dois.', 'Down here there is a second method, less demanding, which asks for 142. I stay with the larger of the two.', (t) => t.aponta(t.dialogo().locator('details.more .hint').last())],
        ['Com 90%, em vez de 155, são 215 pessoas. Se a coleta for barata, vale a pena.', 'With 90%, instead of 155, it is 215 people. If collecting is cheap, it is worth it.', async (t) => { await sel(t, 2).selectOption('90'); await t.aponta(saida(t)) }],
      ] },
    { nome: ['E os dados que eu já tenho?', 'And the data I already have?'], tela: ['frase sobre os casos do projeto.', 'sentence about the cases in the project.'], segue: true,
      falas: [
        ['Quando há dados abertos, a janela responde ao contrário. Volto o poder para 80%.', 'When data are open, the window answers the other way around. I set the power back to 80%.', (t) => sel(t, 2).selectOption('80')],
        ['Estes 344 casos percebem caminhos a partir de 0,13. Um efeito menor pode existir e passar batido.', 'These 344 cases detect paths from 0.13 up. A smaller effect may exist and go unnoticed.', (t) => t.aponta(saida(t).locator('xpath=following-sibling::p[1]'))],
        ['Com os 75 países do exemplo da democracia, o menor que se percebe é 0,29. Lupa bem mais fraca.', 'With the 75 countries of the democracy example, the smallest one detected is 0.29. A much weaker glass.', (t) => t.corta(async () => { await t.limpa(); await t.p.keyboard.press('Escape'); await t.inicio(); await t.p.locator('.start-gallery [data-recipe="model:sample democracy"]').evaluate((e) => e.click()); await t.dialogo().waitFor(); await saida(t).locator('xpath=following-sibling::p[1]').waitFor(); await t.aponta(saida(t).locator('xpath=following-sibling::p[1]')) })],
      ] },
    { nome: ['Sem modelo: comparar grupos', 'Without a model: compare groups'], tela: ['opção A diferença entre dois grupos; efeito médio e pequeno.', 'option The difference between two groups; medium and small effect.'], segue: true,
      falas: [
        ['A mesma janela serve para outros testes. Por exemplo, a diferença entre dois grupos.', 'The same window works for other tests. For example, the difference between two groups.', async (t) => { await sel(t, 0).selectOption('two'); await t.aponta(t.campo(0)) }],
        ['Um efeito médio pede 128 pessoas, 64 em cada grupo.', 'A medium effect needs 128 people, 64 in each group.', (t) => t.aponta(saida(t))],
        ['Um efeito pequeno pede 788. Na dúvida, planeje para o pequeno.', 'A small effect needs 788. When in doubt, plan for the small one.', async (t) => { await sel(t, 1).selectOption('small'); await t.aponta(saida(t)) }],
      ] },
    { nome: ['A regra de dez não serve', 'The rule of ten will not do'], tela: ['cartão comparando a regra antiga e a conta.', 'card comparing the old rule and the calculation.'],
      cartao: (t) => tabela(t.L('Um conceito com três setas chegando', 'A concept with three arrows coming in'), t.L(['Jeito', 'Amostra', 'O que olha'], ['Way', 'Sample', 'What it looks at']), [[t.L('Regra das dez vezes', 'Ten times rule'), '30', t.L('só o número de setas', 'only the number of arrows')], [t.L('Raiz quadrada inversa', 'Inverse square root'), '<strong class="lar">155</strong>', t.L('o tamanho do efeito', 'the size of the effect')]], t.L('Para um caminho de 0,20, com poder de 80%', 'For a path of 0.20, with a power of 80%')),
      falas: [
        ['Você talvez já tenha ouvido a regra de dez pessoas por seta. Com três setas, daria 30.', 'You may have heard the rule of ten people per arrow. With three arrows, that would be 30.', (t) => t.revela(1)],
        ['Ela ignora o tamanho do efeito, e por isso está abandonada. Para o mesmo modelo, a conta pede 155.', 'It ignores the size of the effect, and so it has been abandoned. For the same model, the calculation asks for 155.', (t) => t.revela(2)],
      ] },
    relatar([
      ['O <strong>efeito mínimo</strong> e de onde ele veio', 'The <strong>minimum effect</strong> and where it came from', 'No artigo, diga qual foi o efeito mínimo e de onde ele veio.', 'In the paper, say what the minimum effect was and where it came from.'],
      ['<strong>Poder</strong>, nível de significância e método', '<strong>Power</strong>, significance level and method', 'Informe o poder, o nível de significância e o método.', 'State the power, the significance level and the method.'],
      ['Quantos precisava e <strong>quantos ficaram</strong>', 'How many you needed and <strong>how many were left</strong>', 'E conte quantos eram precisos e quantos ficaram no fim.', 'And report how many were needed and how many were left at the end.'],
    ]),
    enganos([
      ['Calcular o poder <strong>depois</strong>, com o efeito achado', 'Calculating power <strong>afterwards</strong>, with the effect found', 'Erro comum: calcular o poder depois, usando o efeito que você achou. Isso só repete o valor-p.', 'A common mistake: calculating power afterwards, using the effect you found. That only repeats the p-value.'],
      ['Esquecer quem <strong>desiste</strong>', 'Forgetting those who <strong>drop out</strong>', 'Outro: não contar com quem desiste. Convide uns 20% a mais.', 'Another: not allowing for those who drop out. Invite about 20% more.'],
    ]),
    guardar([
      ['Decida o <strong>menor efeito que importa</strong>', 'Decide the <strong>smallest effect that matters</strong>', 'Para guardar. Decida primeiro o menor efeito que importa.', 'To remember. First decide the smallest effect that matters.'],
      ['Metade do efeito, <strong>quatro vezes</strong> a amostra', 'Half the effect, <strong>four times</strong> the sample', 'Metade do efeito pede quatro vezes a amostra.', 'Half the effect needs four times the sample.'],
      ['A conta é feita <strong>antes</strong>', 'The calculation is done <strong>before</strong>', 'E a conta se faz antes da coleta.', 'And the calculation is done before collecting.'],
    ]),
  ],
  fora: { '0,20': 'digitado na janela', '0,10': 'digitado', '0,30': 'digitado', '0,13': 'conta da janela, conferida em src/core/power.ts', '0,29': 'idem', 155: 'idem', 619: 'idem', 142: 'idem', 69: 'idem', 215: 'idem', 344: 'casos do exemplo', 75: 'casos do exemplo', 128: 'conta', 64: 'conta', 788: 'conta', 90: 'poder', 80: 'poder', 30: 'regra das dez vezes', 20: 'folga usual' },
  artigo: ['O tamanho mínimo da amostra foi calculado pelo método da raiz quadrada inversa: 155 casos para perceber um caminho de 0,20, com poder de 80% e nível de significância de 5% (unicaudal). A amostra final, de 344 casos, percebe caminhos a partir de 0,13.', 'The minimum sample size was calculated with the inverse square root method: 155 cases to detect a path of 0.20, with a power of 80% and a 5% significance level (one-tailed). The final sample of 344 cases detects paths from 0.13 up.'],
  erros: [
    ['Usar a regra das dez vezes.', 'Using the ten times rule.'],
    ['Escolher o efeito mínimo pelo número de pessoas disponível.', 'Choosing the minimum effect by the number of people available.'],
    ['Calcular o poder depois do estudo com o efeito observado.', 'Calculating power after the study with the observed effect.'],
    ['Não somar folga para respostas incompletas.', 'Not adding slack for incomplete answers.'],
  ],
  exercicio: ['Procure um estudo parecido com o seu e veja o menor caminho dele. Quantas pessoas a janela pede?', 'Find a study similar to yours and look at its smallest path. How many people does the window ask for?'],
}
