import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const cx = (x, y, t) => `<rect x="${x}" y="${y}" width="250" height="72" rx="11" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="${x + 125}" y="${y + 45}" text-anchor="middle" font-size="24" fill="#0f2f36">${t}</text>`
export default {
  titulo: ['Duplas: o que vem de mim e o que vem do outro', 'Pairs: what comes from me and what comes from the other'],
  arquivo: ['duplas', 'pairs'],
  exemplos: ['Chefes e funcionários (220 duplas) e amigos (180 duplas), dados simulados', 'Managers and employees (220 pairs) and friends (180 pairs), simulated data'],
  receitas: ['data:dyads bosses', 'data:dyads friends'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Entender o efeito do ator e o do parceiro, separar duplas com papéis e duplas trocáveis, e montar a planilha com uma linha por dupla.', 'Understand the actor and the partner effects, tell pairs with roles from exchangeable pairs, and set up the spreadsheet with one row per pair.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Ninguém vive sozinho', 'Nobody lives alone'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Se o seu chefe está estressado…', 'If your manager is stressed…'], ['…a satisfação <strong>dele</strong> cai?', '…does <strong>their</strong> satisfaction drop?'], ['…e a <strong>sua</strong>?', '…and <strong>yours</strong>?']),
      falas: [
        ['Se o seu chefe está estressado, a satisfação dele com o trabalho cai. Isso é esperado.', 'If your manager is stressed, their satisfaction with work drops. That is expected.', (t) => t.revela(1)],
        ['Mas e a sua? O estresse de uma pessoa pode pesar na outra.', 'But what about yours? The stress of one person may weigh on another.', (t) => t.revela(2)],
        ['Casais, mãe e filho, médico e paciente, dois amigos. Aqui, quem se analisa é a dupla.', 'Couples, mother and child, doctor and patient, two friends. Here, what we analyze is the pair.'],
      ] },
    { nome: ['Ator e parceiro', 'Actor and partner'], tela: ['cartão: setas retas e cruzadas entre chefe e funcionário.', 'card: straight and crossed arrows between manager and employee.'],
      cartao: (t) => d(t.L('Duas setas de cada pessoa', 'Two arrows from each person'), 900, 330, `<defs><marker id="dy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="context-stroke"/></marker></defs>${cx(15, 40, t.L('estresse do chefe', 'manager’s stress'))}${cx(15, 215, t.L('estresse do func.', 'employee’s stress'))}${cx(635, 40, t.L('satisf. do chefe', 'manager’s satisf.'))}${cx(635, 215, t.L('satisf. do func.', 'employee’s satisf.'))}<g data-p="1"><line x1="267" y1="70" x2="631" y2="70" stroke="#1f5c66" stroke-width="7" marker-end="url(#dy)"/><line x1="267" y1="258" x2="631" y2="258" stroke="#1f5c66" stroke-width="7" marker-end="url(#dy)"/><text x="450" y="50" text-anchor="middle" font-size="24" font-weight="600" fill="#1f5c66">${t.L('ator', 'actor')}</text></g><g data-p="2"><line x1="267" y1="92" x2="631" y2="232" stroke="#b45f00" stroke-width="7" marker-end="url(#dy)"/><line x1="267" y1="236" x2="631" y2="98" stroke="#b45f00" stroke-width="7" marker-end="url(#dy)"/><text x="450" y="132" text-anchor="middle" font-size="24" font-weight="600" fill="#b45f00">${t.L('parceiro', 'partner')}</text></g>`),
      falas: [
        ['O efeito do ator é o que a pessoa faz consigo mesma: o meu estresse na minha satisfação.', 'The actor effect is what a person does to themselves: my stress on my satisfaction.', (t) => t.revela(1)],
        ['O efeito do parceiro cruza: o meu estresse na satisfação do outro.', 'The partner effect crosses: my stress on the other’s satisfaction.', (t) => t.revela(2)],
        ['Se você analisa cada pessoa sozinha, nunca vê as setas cruzadas.', 'If you analyze each person alone, you never see the crossed arrows.'],
      ] },
    usar([
      ['As <strong>duas pessoas</strong> responderam', '<strong>Both people</strong> answered', 'Use quando as duas pessoas da dupla responderam as mesmas coisas.', 'Use it when both people in the pair answered the same things.'],
      ['<strong>Uma linha por dupla</strong> na planilha', '<strong>One row per pair</strong> in the spreadsheet', 'Na planilha, uma linha por dupla, com as respostas de cada um em colunas separadas.', 'In the spreadsheet, one row per pair, with each person’s answers in separate columns.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo de chefes e funcionários; os campos.', 'managers and employees example; the fields.'],
      falas: [
        ['O exemplo traz 220 duplas de chefe e funcionário. São dados simulados, feitos para treinar.', 'The example has 220 pairs of manager and employee. These are simulated data, made for practice.', (t) => t.receita('data:dyads bosses')],
        ['Primeiro os resultados: a satisfação de cada um. Depois a característica: o estresse de cada um.', 'First the outcomes: the satisfaction of each. Then the characteristic: the stress of each.', (t) => t.aponta(t.campo(0), t.campo(1), t.campo(2), t.campo(3))],
        ['E uma pergunta importante: os papéis são diferentes? Chefe e funcionário, sim.', 'And an important question: are the roles different? Manager and employee, yes.', (t) => t.aponta(t.campo(4))],
        ['Iniciar.', 'Start.', (t) => t.inicia()],
      ] },
    { nome: ['Cada um consigo mesmo', 'Each with themselves'], tela: ['linhas do tipo Ator.', 'Actor rows.'], segue: true,
      falas: [
        ['Os efeitos do ator: −0,448 no chefe e −0,435 no funcionário. Quem está estressado fica menos satisfeito.', 'The actor effects: −0.448 for the manager and −0.435 for the employee. Those who are stressed are less satisfied.', (t) => t.ve([0, 0, 2], [0, 1, 2])],
      ] },
    { nome: ['As setas que cruzam', 'The crossing arrows'], tela: ['linhas do tipo Parceiro.', 'Partner rows.'], segue: true,
      falas: [
        ['Agora as cruzadas. O estresse do chefe derruba a satisfação do funcionário: −0,345, com valor-p abaixo de 0,001.', 'Now the crossed ones. The manager’s stress lowers the employee’s satisfaction: −0.345, with a p-value below 0.001.', (t) => t.ve([0, 3, 2], [0, 3, 4])],
        ['E o contrário? −0,066, com valor-p de 0,109. Não há evidência.', 'And the other way around? −0.066, with a p-value of 0.109. There is no evidence.', (t) => t.ve([0, 2, 2], [0, 2, 4])],
        ['O estresse desce a hierarquia, e não sobe. Que achado! Uma regressão só com funcionários não veria.', 'Stress goes down the hierarchy, and not up. What a finding! A regression with employees alone would not see it.', (t) => t.conselho(0)],
      ] },
    { nome: ['Os papéis importam?', 'Do the roles matter?'], tela: ['tabela Os efeitos são iguais nos dois papéis.', 'Are the effects equal in both roles table.'], segue: true,
      falas: [
        ['Será que essa diferença entre os papéis é real? O teste dá valor-p abaixo de 0,001: é real, sim.', 'Is this difference between the roles real? The test gives a p-value below 0.001: it is.', (t) => t.ve([1, 0, 3])],
        ['Então relate os dois lados separados.', 'So report both sides separately.', (t) => t.conselho(2)],
      ] },
    { nome: ['Duplas trocáveis', 'Exchangeable pairs'], tela: ['relatório dos amigos.', 'friends report.'], segue: true,
      falas: [
        ['Segundo exemplo: 180 duplas de amigos. Quem é a pessoa 1 e quem é a 2? Tanto faz. São trocáveis.', 'Second example: 180 pairs of friends. Who is person 1 and who is person 2? It does not matter. They are exchangeable.', (t) => t.outra('data:dyads friends')],
        ['Por isso só há duas linhas. O próprio apoio soma 3,405 ao bem-estar, e o do amigo, 1,778.', 'That is why there are only two rows. One’s own support adds 3.405 to well-being, and the friend’s, 1.778.', (t) => t.ve([0, 0, 2], [0, 1, 2])],
        ['O teste confirma que são trocáveis: valor-p de 0,200. Aqui, um valor alto é o que se quer.', 'The test confirms that they are exchangeable: p-value of 0.200. Here, a high value is what you want.', (t) => t.ve([1, 0, 3])],
      ] },
    { nome: ['O que a dupla tem em comum', 'What the pair has in common'], tela: ['abrir "O que a dupla tem em comum".', 'open "What the pair has in common".'], segue: true,
      falas: [
        ['E há o que a dupla tem em comum. Amigos se parecem no apoio: 0,228. E ainda sobra 0,305 entre os resultados.', 'And there is what the pair has in common. Friends are alike in support: 0.228. And there is still 0.305 left between the outcomes.', async (t) => { await t.dobra(0); await t.ve([2, 0, 1], [2, 1, 1]) }],
        ['Essa sobra são coisas que atingem os dois: a mesma cidade, a mesma festa, a mesma perda.', 'What is left are things that affect both: the same city, the same party, the same loss.'],
      ] },
    { nome: ['Pesa não é causa', 'Weighing is not causing'], tela: ['último item de "O que fazer".', 'last item in "What to do".'], segue: true,
      falas: [
        ['E o cuidado de sempre: os dados são de um só momento. A ferramenta diz pesa, e não causa.', 'And the usual caution: the data come from a single moment. The tool says weighs on, and not causes.', (t) => t.conselho(2)],
        ['Talvez um funcionário insatisfeito é que estresse o chefe. Medir em dois momentos ajudaria a separar.', 'Maybe it is a dissatisfied employee who stresses the manager. Measuring at two moments would help to tell them apart.'],
      ] },
    relatar([
      ['Quantas <strong>duplas</strong>, não pessoas', 'How many <strong>pairs</strong>, not people', 'No artigo, diga quantas duplas, e não quantas pessoas.', 'In the paper, say how many pairs, and not how many people.'],
      ['Efeitos do <strong>ator</strong> e do <strong>parceiro</strong>', '<strong>Actor</strong> and <strong>partner</strong> effects', 'Dê os efeitos do ator e do parceiro, com a faixa. O nome do modelo é APIM.', 'Give the actor and partner effects, with their ranges. The model is called APIM.'],
      ['Se são <strong>trocáveis</strong>, e o teste', 'Whether they are <strong>exchangeable</strong>, and the test', 'E diga se tratou as pessoas como trocáveis, com o teste.', 'And say whether you treated the people as exchangeable, with the test.'],
    ]),
    enganos([
      ['Pôr cada pessoa em <strong>uma linha</strong>', 'Putting each person on <strong>one row</strong>', 'Erro comum: pôr cada pessoa em uma linha e fazer a regressão comum, como se não se conhecessem.', 'A common mistake: putting each person on one row and running ordinary regression, as if they did not know each other.'],
      ['Sortear <strong>quem é a pessoa 1</strong> quando há papéis', 'Drawing lots for <strong>person 1</strong> when there are roles', 'Outro: misturar os papéis, com o chefe às vezes em uma coluna e às vezes na outra.', 'Another: mixing the roles, with the manager sometimes in one column and sometimes in the other.'],
    ]),
    guardar([
      ['Ator: <strong>eu em mim</strong>. Parceiro: <strong>eu no outro</strong>', 'Actor: <strong>me on me</strong>. Partner: <strong>me on you</strong>', 'Para guardar. Ator sou eu em mim. Parceiro sou eu no outro.', 'To remember. Actor is me on me. Partner is me on you.'],
      ['Uma linha por <strong>dupla</strong>', 'One row per <strong>pair</strong>', 'Uma linha por dupla.', 'One row per pair.'],
      ['Diga se são <strong>trocáveis</strong>', 'Say whether they are <strong>exchangeable</strong>', 'E decida se as pessoas têm papéis ou são trocáveis.', 'And decide whether the people have roles or are exchangeable.'],
    ]),
  ],
  fora: { 1: 'pessoa 1', 2: 'pessoa 2' },
  artigo: ['O modelo de interdependência ator-parceiro (APIM; 220 duplas) mostrou efeito do próprio estresse na satisfação de chefes (b = −0,45; p < 0,001) e de funcionários (b = −0,44; p < 0,001). O estresse do chefe também se associou à satisfação do funcionário (b = −0,35; IC 95% [−0,44; −0,25]), sem evidência do efeito contrário (b = −0,07; p = 0,109).', 'The actor-partner interdependence model (APIM; 220 pairs) showed an effect of one’s own stress on the satisfaction of managers (b = −0.45; p < 0.001) and employees (b = −0.44; p < 0.001). The manager’s stress was also associated with the employee’s satisfaction (b = −0.35; 95% CI [−0.44, −0.25]), with no evidence of the opposite effect (b = −0.07; p = 0.109).'],
  erros: [
    ['Analisar as pessoas como se fossem independentes.', 'Analyzing the people as if they were independent.'],
    ['Misturar os papéis nas colunas.', 'Mixing the roles in the columns.'],
    ['Usar só as duplas em que uma pessoa respondeu.', 'Using pairs in which only one person answered.'],
    ['Escrever causa com dados de um só momento.', 'Writing cause with data from a single moment.'],
  ],
  exercicio: ['No exemplo dos chefes, responda que as pessoas são trocáveis. O teste concorda?', 'In the managers example, answer that the people are exchangeable. Does the test agree?'],
}
