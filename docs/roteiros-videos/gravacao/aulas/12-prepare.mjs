import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const dados = (t) => t.p.getByRole('button', { name: t.L('Preparar os dados', 'Prepare the data') })
const fim = (t) => t.dialogo().waitFor({ state: 'detached', timeout: 60000 })
const tarefa = async (t, k) => { await t.clica(dados(t)); await t.dialogo().waitFor(); await t.seg(0.5); await t.clica(t.dialogo().locator('.cards button').nth(k)); await t.seg(0.4) }
const caixa = (t, n) => t.dialogo().locator('.checks label').filter({ hasText: new RegExp(`^${n}$`) })
const aplica = async (t) => { await t.clica(t.dialogo().locator('.button.primary').last()); await fim(t); await t.seg(0.3) }
const alfa = (t, colunas) => t.corta(async () => {
  await t.limpa()
  await t.p.getByRole('menuitem', { name: t.L('Calcular', 'Calculate'), exact: true }).click(); await t.p.getByRole('menuitem', { name: t.L(/Outras análises/, /Other analyses/) }).click()
  await t.dialogo().getByText(t.L('As perguntas e as respostas estão boas?', 'Are the questions and the answers good?')).first().click()
  await t.dialogo().locator('button:visible', { hasText: t.L('Confiabilidade de uma escala', 'Reliability of a scale') }).last().click()
  await t.dialogo().locator('.checks input:checked').evaluateAll((l) => l.forEach((x) => x.click()))
  for (const c of colunas) await caixa(t, c).locator('input').click()
  await t.dialogo().getByRole('button', { name: t.L('Iniciar', 'Start'), exact: true }).click(); await fim(t); await t.p.locator('.job').waitFor({ state: 'detached', timeout: 60000 }); await t.p.locator('.report-body h1').waitFor(); await t.seg(0.8)
})
const volta = (t) => t.corta(async () => { await t.limpa(); await t.aba(t.L('Dados', 'Data')).click(); await dados(t).waitFor(); await t.seg(0.5) })
const linha = (t, n, k) => t.p.locator('table.data tbody tr').filter({ has: t.p.locator('th,td').first().and(t.p.getByText(n, { exact: true })) }).first().locator('th,td').nth(k)
export default {
  titulo: ['Preparar os dados antes de calcular', 'Prepare the data before calculating'],
  arquivo: ['preparar-os-dados', 'prepare-the-data'],
  exemplos: ['Personalidade em 25 perguntas (n = 2.800)', 'Personality in 25 questions (n = 2,800)'],
  receitas: ['tela:prepare'],
  objetivo: ['Escolher os casos, preencher respostas em branco, inverter perguntas escritas ao contrário e criar faixas e médias, na ordem certa e sem mexer no arquivo original.', 'Choose the cases, fill blank answers, reverse questions worded the other way and create ranges and means, in the right order and without touching the original file.'],
  preparo: ['Página inicial aberta, sem projeto.', 'Home page open, with no project.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Lavar antes de cozinhar', 'Wash before cooking'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Lavar antes de cozinhar', 'Wash before cooking'], ['Ninguém põe a alface na salada <strong>com terra</strong>', 'Nobody puts lettuce in the salad <strong>with dirt on it</strong>'], ['Com os dados é igual: primeiro <strong>preparar</strong>, depois calcular', 'Data are the same: first <strong>prepare</strong>, then calculate']),
      falas: [
        ['Ninguém põe a alface na salada com terra. Primeiro lava.', 'Nobody puts lettuce in the salad with dirt on it. You wash it first.', (t) => t.revela(1)],
        ['Com os dados é igual. Idade errada, resposta em branco, pergunta escrita ao contrário. Se isso entra na conta, o resultado sai ruim, e ninguém percebe.', 'Data are the same. A wrong age, a blank answer, a question worded the other way. If that enters the calculation, the result comes out bad, and nobody notices.', (t) => t.revela(2)],
      ] },
    { nome: ['A pergunta ao contrário', 'The reversed question'], tela: ['cartão com duas perguntas em sentidos opostos.', 'card with two questions in opposite directions.'],
      cartao: (t) => d(t.L('Uma pessoa gentil, dois números opostos?', 'A kind person, two opposite numbers?'), 1040, 300, `<g data-p="1"><rect x="20" y="20" width="620" height="80" rx="10" fill="#fff" stroke="#1f5c66" stroke-width="3"/><text x="46" y="69" font-size="26">${t.L('Procuro saber como os outros estão', 'I ask how others are doing')}</text><circle cx="760" cy="60" r="40" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="760" y="73" text-anchor="middle" font-size="36" font-weight="700">6</text></g><g data-p="2"><rect x="20" y="130" width="620" height="80" rx="10" fill="#fff" stroke="#b45f00" stroke-width="3"/><text x="46" y="179" font-size="26">${t.L('Não ligo para os sentimentos dos outros', 'I do not care about others’ feelings')}</text><circle cx="760" cy="170" r="40" fill="#fbe9cf" stroke="#b45f00" stroke-width="3"/><text x="760" y="183" text-anchor="middle" font-size="36" font-weight="700">1</text></g><g data-p="3"><line x1="812" y1="170" x2="888" y2="170" stroke="#0f2f36" stroke-width="5"/><path d="M886 158 910 170 886 182z" fill="#0f2f36"/><circle cx="960" cy="170" r="40" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><text x="960" y="183" text-anchor="middle" font-size="36" font-weight="700">6</text><text x="860" y="262" text-anchor="middle" font-size="24">${t.L('inverter: 1 vira 6', 'reverse: 1 becomes 6')}</text></g>`),
      falas: [
        ['Pense em uma pessoa gentil. Na frase procuro saber como os outros estão, ela marca 6.', 'Think of a kind person. On the sentence I ask how others are doing, they choose 6.', (t) => t.revela(1)],
        ['Na frase não ligo para os sentimentos dos outros, a mesma pessoa marca 1.', 'On the sentence I do not care about others’ feelings, the same person chooses 1.', (t) => t.revela(2)],
        ['Se você somar as duas, uma apaga a outra. Inverter é virar a régua: o 1 vira 6, o 2 vira 5, e assim por diante. Agora as duas apontam para o mesmo lado.', 'If you add the two, one erases the other. To reverse is to flip the ruler: 1 becomes 6, 2 becomes 5, and so on. Now both point the same way.', (t) => t.revela(3)],
      ] },
    usar([
      ['Sempre, <strong>antes</strong> do primeiro cálculo', 'Always, <strong>before</strong> the first calculation', 'Faça isso sempre, antes do primeiro cálculo. Não depois de ver um resultado de que não gostou.', 'Always do this, before the first calculation. Not after seeing a result you did not like.'],
      ['O arquivo original <strong>não muda</strong>', 'The original file <strong>does not change</strong>', 'E sem medo: o seu arquivo original não muda, e tudo pode ser desfeito.', 'And do not worry: your original file does not change, and everything can be undone.'],
    ]),
    { nome: ['Achar o que está sujo', 'Find the dirt'], tela: ['tela Dados, linha da idade.', 'Data screen, age row.'],
      falas: [
        ['Abri um questionário de personalidade, com 25 perguntas e 2.800 pessoas.', 'I opened a personality questionnaire, with 25 questions and 2,800 people.', (t) => t.corta(async () => { const b = t.p.locator('.cards button', { hasText: t.L('Personalidade em 25', 'Personality in 25') }).last(); await b.click(); await t.p.locator('nav, .topbar').first().waitFor(); await t.seg(1); await t.aba(t.L('Dados', 'Data')).click(); await dados(t).waitFor(); await t.seg(0.6) })],
        ['Olhe a coluna da idade. A menor é 3 anos. Uma criança de 3 anos respondeu a um questionário de personalidade? Difícil.', 'Look at the age column. The lowest is 3 years. Did a 3-year-old answer a personality questionnaire? Unlikely.', (t) => t.aponta(linha(t, 'age', 6))],
        ['E a coluna dos ausentes mostra respostas em branco em quase todas as perguntas.', 'And the missing column shows blank answers in almost every question.', (t) => t.aponta(linha(t, 'A1', 3), linha(t, 'A2', 3), linha(t, 'A3', 3))],
      ] },
    { nome: ['Primeiro: quem fica', 'First: who stays'], tela: ['Preparar os dados, Escolher os casos, coluna age, a partir de 18.', 'Prepare the data, Choose the cases, age column, from 18.'], segue: true,
      falas: [
        ['Clico em Preparar os dados. Cada cartão é uma pergunta. Quero usar só parte das pessoas.', 'I click Prepare the data. Each card is a question. I want to use only some of the people.', (t) => tarefa(t, 2)],
        ['Meu estudo é com adultos. Escolho a coluna da idade, e escrevo 18 como menor valor.', 'My study is about adults. I choose the age column, and write 18 as the lowest value.', async (t) => { await t.escolhe(t.dialogo().locator('select').last(), 'age'); await t.seg(0.4); await t.digita(t.dialogo().locator('.pair input').first(), '18') }],
        ['A janela já avisa: ficam 2552 dos 2800 casos.', 'The window already tells me: 2552 of the 2800 cases remain.', (t) => t.aponta(t.dialogo().locator('p.notice').last())],
        ['Aplicar. Os 248 que saíram não foram apagados. Este botão traz todos de volta.', 'Apply. The 248 that left were not deleted. This button brings them all back.', async (t) => { await aplica(t); await t.aponta(t.p.getByRole('button', { name: t.L('Trazer de volta', 'Bring back') })) }],
      ] },
    { nome: ['Segundo: respostas em branco', 'Second: blank answers'], tela: ['Preencher respostas em branco, com as 25 perguntas marcadas.', 'Fill blank answers, with the 25 questions checked.'], segue: true,
      falas: [
        ['Agora, as respostas em branco. As 25 perguntas já vêm marcadas.', 'Now, the blank answers. The 25 questions come already checked.', (t) => tarefa(t, 1)],
        ['A ferramenta não chuta a média. Ela olha as outras respostas da mesma pessoa e prevê a que falta.', 'The tool does not just guess the mean. It looks at the other answers of the same person and predicts the missing one.', (t) => t.aponta(t.dialogo().locator('fieldset.field').first())],
        ['Aplicar. Foram 424 respostas preenchidas, em mais de sessenta mil. É pouco, e por isso é seguro. Com muito em branco, eu não faria isso sem pensar.', 'Apply. It filled 424 answers, out of more than sixty thousand. That is little, and so it is safe. With a lot of blanks, I would not do this without thinking.', async (t) => { await aplica(t); await t.aponta(t.p.locator('details.more > summary').first()) }],
      ] },
    { nome: ['Como achar a pergunta ao contrário', 'How to spot the reversed question'], tela: ['relatório de confiabilidade das cinco perguntas de amabilidade.', 'reliability report for the five agreeableness questions.'], segue: true,
      falas: [
        ['Terceiro: a pergunta ao contrário. Rodei a confiabilidade das cinco perguntas sobre gentileza com os outros.', 'Third: the reversed question. I ran the reliability of the five questions about kindness to others.', (t) => alfa(t, ['A1', 'A2', 'A3', 'A4', 'A5'])],
        ['O alfa deu 0,425. Péssimo. Quem visse só isso jogaria a escala fora.', 'Alpha came out at 0.425. Terrible. Anyone seeing only this would throw the scale away.', (t) => t.ve([0, 1, 1])],
        ['Mas olhe a primeira pergunta. Ela anda ao contrário das outras: menos 0,30.', 'But look at the first question. It goes against the others: minus 0.30.', (t) => t.ve([1, 0, 3])],
        ['E o relatório já diz o que fazer.', 'And the report already says what to do.', (t) => t.conselho(0)],
      ] },
    { nome: ['Terceiro: inverter', 'Third: reverse'], tela: ['Inverter a escala, com A1, C4 e C5.', 'Reverse the scale, with A1, C4 and C5.'], segue: true,
      falas: [
        ['Volto aos dados e escolho a primeira opção, inverter a escala.', 'I go back to the data and choose the first option, reverse the scale.', async (t) => { await volta(t); await tarefa(t, 0) }],
        ['Marco a A1, e mais duas que li no questionário e que também estão ao contrário.', 'I check A1, and two more that I read in the questionnaire and that are also reversed.', async (t) => { for (const c of ['A1', 'C4', 'C5']) { await t.clica(caixa(t, c).locator('input')); await t.seg(0.2) } }],
        ['Confira a escala: vai de 1 a 6. Vale a régua do questionário, e não o que as pessoas marcaram.', 'Check the scale: it goes from 1 to 6. What counts is the ruler of the questionnaire, not what people chose.', (t) => t.aponta(t.dialogo().locator('.pair'))],
        ['Aplicar. Nasceram três colunas novas, com o nome terminado em inv. As antigas continuam lá.', 'Apply. Three new columns were born, with names ending in inv. The old ones are still there.', (t) => aplica(t)],
      ] },
    { nome: ['Valeu a pena?', 'Was it worth it?'], tela: ['relatório de confiabilidade com A1_inv.', 'reliability report with A1_inv.'], segue: true,
      falas: [
        ['Rodo de novo, agora com a pergunta invertida no lugar da original.', 'I run it again, now with the reversed question instead of the original.', (t) => alfa(t, ['A1_inv', 'A2', 'A3', 'A4', 'A5'])],
        ['O alfa foi de 0,425 para 0,697. As mesmas pessoas, as mesmas respostas. Só a régua mudou de lado.', 'Alpha went from 0.425 to 0.697. The same people, the same answers. Only the ruler was flipped.', (t) => t.ve([0, 1, 1])],
        ['O ômega, que é o mais indicado, chegou a 0,706. Passou.', 'Omega, which is the preferred one, reached 0.706. It passed.', (t) => t.ve([0, 0, 1])],
      ] },
    { nome: ['Faixas e médias', 'Ranges and means'], tela: ['Trocar valores, idade em faixas; depois Média de colunas.', 'Change values, age in ranges; then Mean of columns.'], segue: true,
      falas: [
        ['Outra tarefa comum: dividir a idade em faixas, para comparar grupos.', 'Another common task: splitting age into ranges, to compare groups.', async (t) => { await volta(t); await tarefa(t, 3) }],
        ['Escolho a idade e escrevo os limites, 30 e 50. Saem três faixas.', 'I choose age and write the limits, 30 and 50. Three ranges come out.', async (t) => { await t.escolhe(t.dialogo().locator('select').first(), 'age'); await t.seg(0.3); await t.digita(t.dialogo().locator('input[placeholder="30 45 60"]'), '30 50') }],
        ['Também dá para juntar várias perguntas em uma média. Mas leia o aviso: no PLS-SEM não precisa.', 'You can also combine several questions into a mean. But read the notice: in PLS-SEM you do not need it.', async (t) => { await aplica(t); await tarefa(t, 4); await t.aponta(t.dialogo().locator('p.notice').last()) }],
        ['O constructo já junta as perguntas, com o peso de cada uma. A média serve para as análises só com os dados.', 'The construct already combines the questions, with the weight of each one. The mean is for the analyses that use only the data.'],
      ] },
    { nome: ['A ordem importa', 'Order matters'], tela: ['cartão com a ordem.', 'card with the order.'],
      cartao: (t) => tabela(t.L('A ordem do preparo', 'The order of preparation'), t.L(['Passo', 'Por quê'], ['Step', 'Why']), [[t.L('1. Escolher os casos', '1. Choose the cases'), t.L('quem não é do estudo não ensina nada', 'who is not in the study teaches nothing')], [t.L('2. Preencher', '2. Fill'), t.L('a coluna invertida já nasce completa', 'the reversed column is born complete')], [t.L('3. Inverter', '3. Reverse'), t.L('todas para o mesmo lado', 'all pointing the same way')], [t.L('4. Faixas e médias', '4. Ranges and means'), t.L('feitas com os dados já limpos', 'made with clean data')]]),
      falas: [
        ['Repare na ordem. Primeiro, quem fica. Quem não é do estudo não deve ajudar a prever as respostas dos outros.', 'Notice the order. First, who stays. People outside the study should not help predict the answers of others.', (t) => t.revela(1)],
        ['Depois, preencher. Assim a coluna invertida já nasce completa.', 'Then, fill. That way the reversed column is born complete.', (t) => t.revela(2)],
        ['Depois, inverter.', 'Then, reverse.', (t) => t.revela(3)],
        ['E as faixas e médias por último, já com tudo limpo.', 'And ranges and means last, with everything clean.', (t) => t.revela(4)],
      ] },
    { nome: ['O diário do preparo', 'The preparation diary'], tela: ['tela Dados, Preparo feito aberto.', 'Data screen, Preparation done open.'],
      falas: [
        ['E como lembrar de tudo isso na hora de escrever? Abra Preparo feito.', 'And how do you remember all this when writing? Open Preparation done.', async (t) => { await t.corta(async () => { if (await t.dialogo().count()) { await t.p.keyboard.press('Escape'); await fim(t) } }); await t.clica(t.p.locator('details.more > summary').first()); await t.seg(0.5) }],
        ['Está tudo aqui, na ordem, com os números. É só passar para o seu método.', 'It is all here, in order, with the numbers. Just carry it into your method section.', (t) => t.aponta(t.p.locator('details.more ol').first())],
      ] },
    relatar([
      ['Quantos casos <strong>saíram</strong> e por quê', 'How many cases <strong>left</strong> and why', 'No artigo, diga quantos casos saíram e por quê.', 'In the paper, say how many cases left and why.'],
      ['Quantas respostas foram <strong>preenchidas</strong> e como', 'How many answers were <strong>filled</strong> and how', 'Diga quantas respostas foram preenchidas, e como.', 'Say how many answers were filled, and how.'],
      ['Quais perguntas foram <strong>invertidas</strong>', 'Which questions were <strong>reversed</strong>', 'E liste as perguntas invertidas.', 'And list the reversed questions.'],
    ]),
    enganos([
      ['Tirar gente <strong>porque o resultado melhora</strong>', 'Removing people <strong>because the result improves</strong>', 'Erro grave: tirar pessoas porque o resultado melhora sem elas. A regra vem antes de olhar o resultado.', 'A serious mistake: removing people because the result improves without them. The rule comes before looking at the result.'],
      ['Pôr no modelo a original <strong>e</strong> a invertida', 'Putting the original <strong>and</strong> the reversed one in the model', 'Outro: usar no modelo a pergunta original e a invertida ao mesmo tempo. Use só a invertida.', 'Another: using the original and the reversed question in the model at the same time. Use only the reversed one.'],
    ]),
    guardar([
      ['Casos, preencher, inverter, <strong>nessa ordem</strong>', 'Cases, fill, reverse, <strong>in that order</strong>', 'Para guardar. Casos, preencher, inverter, nessa ordem.', 'To remember. Cases, fill, reverse, in that order.'],
      ['Alfa muito baixo? Procure a <strong>pergunta ao contrário</strong>', 'Very low alpha? Look for the <strong>reversed question</strong>', 'Alfa muito baixo? Antes de desistir, procure a pergunta ao contrário.', 'Very low alpha? Before giving up, look for the reversed question.'],
      ['<strong>Conte tudo</strong> no método', '<strong>Tell everything</strong> in the method', 'E conte tudo no método. O Preparo feito já escreveu para você.', 'And tell everything in the method. Preparation done has already written it for you.'],
    ]),
  ],
  fora: {},
  artigo: ['Dos 2.800 respondentes, 248 tinham menos de 18 anos e foram excluídos, por não pertencerem à população do estudo (n = 2.552). As 424 respostas em branco nas 25 perguntas foram preenchidas com o valor previsto pelas demais respostas do mesmo caso, pelo algoritmo EM. As perguntas A1, C4 e C5, redigidas em sentido contrário, tiveram a escala de 1 a 6 invertida.', 'Of the 2,800 respondents, 248 were under 18 and were excluded, since they did not belong to the study population (n = 2,552). The 424 blank answers in the 25 questions were filled with the value predicted from the other answers of the same case, using the EM algorithm. Questions A1, C4 and C5, worded in reverse, had their 1-to-6 scale reversed.'],
  erros: [
    ['Excluir casos depois de ver o resultado.', 'Excluding cases after seeing the result.'],
    ['Inverter a escala com os limites errados, porque ninguém marcou o menor valor.', 'Reversing the scale with the wrong ends, because nobody chose the lowest value.'],
    ['Usar a pergunta original e a invertida no mesmo constructo.', 'Using the original and the reversed question in the same construct.'],
    ['Preencher respostas em branco e não contar no método.', 'Filling blank answers and not telling it in the method.'],
  ],
  exercicio: ['No mesmo exemplo, rode a confiabilidade das cinco perguntas que começam com E. Quais duas estão ao contrário?', 'In the same example, run the reliability of the five questions that start with E. Which two are reversed?'],
}
