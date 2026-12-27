import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const lista = (t) => t.dialogo().locator('select').first()
const opcoes = (t) => t.menu(t.L('Calcular', 'Calculate'), t.L(/Opções do algoritmo/, /Algorithm options/))
const conclui = async (t) => { await t.clica(t.dialogo().locator('.button.primary').last()); await t.dialogo().waitFor({ state: 'detached' }) }
/** Abre Comparar versões com o primeiro cálculo de um lado e o último do outro. */
const compara = async (t) => {
  await t.menu(t.L('Editar', 'Edit'), t.L(/Comparar versões/, /Compare versions/)); await t.dialogo().waitFor()
  const n = await lista(t).locator('option').count(); await lista(t).selectOption({ index: n - 1 }); await t.seg(0.3)
}
const cel = (t, tab, l, c) => t.dialogo().locator('table').nth(tab).locator('tbody tr').nth(l).locator('th,td').nth(c)
const troca = (t, tipo) => t.corta(async () => {
  await t.limpa(); if (await t.dialogo().count()) { await t.p.keyboard.press('Escape'); await t.dialogo().waitFor({ state: 'detached' }) }
  await opcoes(t); await lista(t).selectOption(tipo); await t.dialogo().locator('.button.primary').last().click(); await t.dialogo().waitFor({ state: 'detached' }); await t.seg(2.5)
  await compara(t)
})
export default {
  titulo: ['Escolher o tipo de estimação', 'Choose the estimation type'],
  arquivo: ['tipo-de-estimacao', 'estimation-type'],
  exemplos: ['Reputação corporativa, modelo simples (n = 344)', 'Corporate reputation, simple model (n = 344)'],
  receitas: ['tela:estimation', 'tela:corp'],
  antes: ['Vídeos 4 e 5', 'Videos 4 and 5'],
  objetivo: ['Saber o que muda entre o PLS-SEM padrão, o PLSc e os outros tipos, escolher pela teoria e usar a troca como prova de firmeza do resultado.', 'Know what changes between standard PLS-SEM, PLSc and the other types, choose by theory and use the switch as a test of how firm the result is.'],
  preparo: ['Página inicial aberta, sem projeto.', 'Home page open, with no project.'],
  prepara: async () => {},
  cenas: [
    { nome: ['A mesma paisagem, outra lente', 'Same landscape, another lens'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['E se eu mudar o jeito de calcular?', 'What if I change how it is calculated?'], ['A mesma paisagem, <strong>outra lente</strong>', 'The same landscape, <strong>another lens</strong>'], ['Se a montanha <strong>continua lá</strong>, ela não era defeito da lente', 'If the mountain <strong>is still there</strong>, it was not a flaw of the lens']),
      falas: [
        ['Você fotografa uma montanha. Depois troca a lente e fotografa de novo.', 'You photograph a mountain. Then you change the lens and photograph it again.', (t) => t.revela(1)],
        ['A cor muda um pouco, o tamanho também. Mas, se a montanha continua lá, ela não era defeito da lente.', 'The color changes a little, the size too. But, if the mountain is still there, it was not a flaw of the lens.', (t) => t.revela(2)],
        ['O PLS também tem lentes. Neste vídeo eu troco a lente e vejo o que fica de pé.', 'PLS has lenses too. In this video I change the lens and see what is left standing.'],
      ] },
    { nome: ['O chiado da medida', 'The noise in the measure'], tela: ['cartão: sinal e ruído dentro de cada pergunta.', 'card: signal and noise inside each question.'],
      cartao: (t) => d(t.L('Toda resposta tem um pouco de chiado', 'Every answer has a bit of noise'), 1000, 300, `<g data-p="1">${[0, 1, 2].map((i) => `<rect x="${190 + i * 220}" y="20" width="180" height="90" rx="10" fill="#1f5c66"/><rect x="${325 + i * 220}" y="20" width="45" height="90" rx="10" fill="#f0a33c"/><text x="${280 + i * 220}" y="146" text-anchor="middle" font-size="24">${t.L('pergunta', 'question')} ${i + 1}</text>`).join('')}</g><g data-p="2"><rect x="60" y="186" width="420" height="90" rx="12" fill="#fff" stroke="#1f5c66" stroke-width="3"/><text x="270" y="224" text-anchor="middle" font-size="26" font-weight="700">${t.L('PLS padrão', 'Standard PLS')}</text><text x="270" y="258" text-anchor="middle" font-size="22">${t.L('soma tudo, com o chiado', 'adds everything, noise included')}</text></g><g data-p="3"><rect x="520" y="186" width="420" height="90" rx="12" fill="#fff" stroke="#b45f00" stroke-width="3"/><text x="730" y="224" text-anchor="middle" font-size="26" font-weight="700">PLSc</text><text x="730" y="258" text-anchor="middle" font-size="22">${t.L('desconta o chiado da conta', 'takes the noise out')}</text></g>`),
      falas: [
        ['Toda resposta tem uma parte que vale e uma parte de chiado: distração, pressa, pergunta mal entendida. É a faixa laranja.', 'Every answer has a part that counts and a part that is noise: distraction, hurry, a misread question. That is the orange strip.', (t) => t.revela(1)],
        ['O PLS padrão junta as perguntas em uma nota, com um pouco do chiado. O chiado esconde parte da relação.', 'Standard PLS combines the questions into a score, with some of the noise. The noise hides part of the relationship.', (t) => t.revela(2)],
        ['O PLSc, ou PLS consistente, tenta descontar esse chiado. Por isso, os caminhos fortes costumam crescer.', 'PLSc, or consistent PLS, tries to take that noise out. That is why strong paths tend to grow.', (t) => t.revela(3)],
      ] },
    usar([
      ['Na dúvida, <strong>PLS-SEM padrão</strong>', 'When in doubt, <strong>standard PLS-SEM</strong>', 'Na dúvida, fique com o PLS padrão.', 'When in doubt, keep standard PLS.'],
      ['<strong>PLSc</strong>: a teoria fala em fator comum', '<strong>PLSc</strong>: theory speaks of a common factor', 'Use o PLSc quando a teoria diz que uma causa única gera todas as respostas, como um traço de personalidade.', 'Use PLSc when theory says a single cause generates all the answers, such as a personality trait.'],
      ['Os outros: <strong>casos especiais</strong> e conferência', 'The others: <strong>special cases</strong> and checking', 'Os outros tipos são para casos especiais, ou para conferir se o resultado se mantém.', 'The other types are for special cases, or for checking whether the result holds.'],
    ]),
    { nome: ['A primeira foto', 'The first photo'], tela: ['modelo simples calculado.', 'simple model calculated.'],
      falas: [
        ['Abro o modelo simples da reputação. Simpatia e competência explicam satisfação e lealdade.', 'I open the simple reputation model. Likeability and competence explain satisfaction and loyalty.', (t) => t.exemplo(t.L('empresas (simples)', 'model (simple)'))],
        ['Este caminho, de simpatia para lealdade, é 0,342.', 'This path, from likeability to loyalty, is 0.342.', (t) => t.aponta(t.num(t.L('0,342', '0.342')))],
        ['Calculo. Assim, esta primeira versão fica guardada para comparar.', 'I calculate. That way, this first version is kept for comparison.', (t) => t.calcular()],
      ] },
    { nome: ['Onde se troca', 'Where to change it'], tela: ['Calcular, Opções do algoritmo, Tipo de estimação.', 'Calculate, Algorithm options, Estimation type.'], segue: true,
      falas: [
        ['Em Calcular, Opções do algoritmo, o primeiro campo é o tipo de estimação.', 'In Calculate, Algorithm options, the first field is the estimation type.', async (t) => { await opcoes(t); await t.aponta(lista(t)) }],
        ['Escolho o PLS consistente. Esta linha explica quando ele serve.', 'I choose consistent PLS. This line explains when it fits.', async (t) => { await lista(t).selectOption('plsc'); await t.seg(0.3); await t.aponta(t.dialogo().locator('.hint').first()) }],
        ['Concluir. O relatório já se refaz sozinho.', 'Done. The report redoes itself.', async (t) => { await conclui(t); await t.seg(1.5) }],
      ] },
    { nome: ['O que cresceu', 'What grew'], tela: ['Comparar versões: caminhos e R².', 'Compare versions: paths and R².'], segue: true,
      falas: [
        ['Para ver lado a lado, Editar, Comparar versões.', 'To see them side by side, Edit, Compare versions.', (t) => compara(t)],
        ['Simpatia para lealdade foi de 0,342 para 0,532. Sem o chiado, a relação aparece mais forte.', 'Likeability to loyalty went from 0.342 to 0.532. Without the noise, the relationship looks stronger.', (t) => t.aponta(cel(t, 0, 3, 1), cel(t, 0, 3, 2))],
        ['O R² da lealdade foi de 0,562 para 0,705.', 'The R² of loyalty went from 0.562 to 0.705.', (t) => t.aponta(cel(t, 1, 1, 1), cel(t, 1, 1, 2))],
        ['Bonito. Mas isso não quer dizer que o PLSc é melhor. Ele responde a outra pergunta.', 'Nice. But that does not mean PLSc is better. It answers another question.'],
      ] },
    { nome: ['O que mudou de lado', 'What switched sides'], tela: ['linha COMP para CUSL na comparação.', 'COMP to CUSL row in the comparison.'], segue: true,
      falas: [
        ['Agora esta linha. Competência para lealdade era 0,009, quase zero. Virou 0,111 negativo.', 'Now this row. Competence to loyalty was 0.009, almost zero. It became a negative 0.111.', (t) => t.aponta(cel(t, 0, 1, 1), cel(t, 0, 1, 2))],
        ['Empresa competente perde cliente? Calma. Quando dois conceitos são parecidos, descontar o chiado mexe muito nos caminhos pequenos.', 'Does a competent company lose customers? Hold on. When two concepts are alike, taking the noise out shakes the small paths a lot.'],
        ['Um caminho que troca de sinal com a lente não sustenta uma conclusão. Rode o bootstrapping antes de dizer qualquer coisa sobre ele.', 'A path that changes sign with the lens does not support a conclusion. Run bootstrapping before saying anything about it.'],
      ] },
    { nome: ['As perguntas também mudam', 'The questions change too'], tela: ['Comparar versões, tabela Cargas.', 'Compare versions, Loadings table.'], segue: true,
      falas: [
        ['Abro as cargas. A segunda pergunta de competência caiu de 0,798 para 0,608.', 'I open the loadings. The second competence question fell from 0.798 to 0.608.', async (t) => { await t.clica(t.dialogo().locator('details.more > summary').first()); await t.seg(0.4); await t.aponta(cel(t, 2, 1, 1), cel(t, 2, 1, 2)) }],
        ['No PLSc, as cargas ficam mais exigentes. Se for usar, confira de novo a confiabilidade e a validade. Não vale copiar as do PLS padrão.', 'In PLSc, the loadings become more demanding. If you use it, check reliability and validity again. You cannot copy those of standard PLS.'],
      ] },
    { nome: ['A lente que resiste a exagero', 'The lens that resists extremes'], tela: ['Comparar versões com o PLS robusto.', 'Compare versions with robust PLS.'], segue: true,
      falas: [
        ['Agora o robusto. Ele olha a ordem das respostas, e não o tamanho. Um valor absurdo deixa de puxar o resultado.', 'Now the robust one. It looks at the order of the answers, not their size. One absurd value no longer pulls the result.', (t) => troca(t, 'robust')],
        ['Simpatia para satisfação: 0,424 virou 0,451. Quase nada. Ninguém estava puxando a conta sozinho.', 'Likeability to satisfaction: 0.424 became 0.451. Almost nothing. Nobody was pulling the numbers alone.', (t) => t.aponta(cel(t, 0, 2, 1), cel(t, 0, 2, 2))],
      ] },
    { nome: ['A conta mais simples', 'The simplest sum'], tela: ['Comparar versões com a soma dos itens.', 'Compare versions with the sum of the items.'], segue: true,
      falas: [
        ['E a soma dos itens, em que todas as perguntas valem o mesmo, como em uma prova de escola.', 'And the sum of the items, where all questions count the same, as in a school test.', (t) => troca(t, 'sum')],
        ['O R² da lealdade foi de 0,562 para 0,560. A montanha continua lá.', 'The R² of loyalty went from 0.562 to 0.560. The mountain is still there.', (t) => t.aponta(cel(t, 1, 1, 1), cel(t, 1, 1, 2))],
        ['Isso é um bom sinal. O seu resultado não depende de um peso mágico.', 'That is a good sign. Your result does not depend on some magic weight.'],
      ] },
    { nome: ['O mapa das lentes', 'The map of the lenses'], tela: ['cartão com os tipos e quando usar.', 'card with the types and when to use them.'],
      cartao: (t) => tabela(t.L('Qual lente, e quando', 'Which lens, and when'), t.L(['Tipo', 'Quando'], ['Type', 'When']), [[t.L('Ordinal', 'Ordinal'), t.L('escala curta, de 2 a 5 pontos, com respostas concentradas', 'short scale, 2 to 5 points, with concentrated answers')], [t.L('Robusto', 'Robust'), t.L('há respostas muito fora do comum', 'there are very unusual answers')], [t.L('GSCA, componentes, soma', 'GSCA, components, sum'), t.L('para conferir se o resultado se mantém', 'to check whether the result holds')]]),
      falas: [
        ['Falta o ordinal. Ele é para escalas curtas, de 2 a 5 pontos, quando quase todo mundo marca as mesmas opções. Aqui a escala vai até 7, e ele não é preciso.', 'The ordinal one is missing. It is for short scales, 2 to 5 points, when almost everyone chooses the same options. Here the scale goes up to 7, and it is not needed.', (t) => t.revela(1)],
        ['O robusto, quando há respostas muito fora do comum.', 'The robust one, when there are very unusual answers.', (t) => t.revela(2)],
        ['E os outros, para conferir.', 'And the others, for checking.', (t) => t.revela(3)],
      ] },
    { nome: ['Pesos da amostra', 'Sampling weights'], tela: ['Opções do algoritmo, campo de pesos.', 'Algorithm options, weights field.'],
      falas: [
        ['Na mesma janela há os pesos amostrais. Só use se a sua pesquisa já trouxe uma coluna de pesos.', 'The same window has the sampling weights. Use them only if your survey already came with a column of weights.', async (t) => { await t.corta(async () => { if (await t.dialogo().count()) { await t.p.keyboard.press('Escape'); await t.dialogo().waitFor({ state: 'detached' }) } await opcoes(t); await lista(t).selectOption('pls') }); await t.aponta(t.dialogo().getByText(t.L(/Só se a sua pesquisa/, /Only if your survey/))) }],
        ['Isso é comum em pesquisas grandes, em que um grupo foi mais entrevistado do que devia. Volto para o padrão e concluo.', 'That is common in large surveys, where one group was interviewed more than it should. I go back to the standard and finish.', async (t) => { await t.aponta(lista(t)); await t.seg(1.5); await conclui(t) }],
      ] },
    relatar([
      ['O <strong>tipo</strong> usado e o motivo', 'The <strong>type</strong> used and the reason', 'No artigo, diga qual tipo usou, e o motivo teórico.', 'In the paper, say which type you used, and the theoretical reason.'],
      ['Se trocou para conferir, <strong>o que mudou</strong>', 'If you switched to check, <strong>what changed</strong>', 'Se trocou só para conferir, diga o que mudou e o que ficou igual.', 'If you switched only to check, say what changed and what stayed the same.'],
    ]),
    enganos([
      ['Escolher o tipo com o <strong>maior R²</strong>', 'Choosing the type with the <strong>highest R²</strong>', 'Erro comum: escolher a lente que deu o maior R². Isso é escolher a resposta, e não o método.', 'A common mistake: choosing the lens with the highest R². That is choosing the answer, not the method.'],
      ['PLSc com constructo <strong>formativo</strong> no papel de sintoma', 'PLSc treating a <strong>formative</strong> construct as symptoms', 'Outro: usar o PLSc em conceitos feitos de ingredientes. A correção é só para os reflexivos.', 'Another: using PLSc on concepts made of ingredients. The correction is only for the reflective ones.'],
    ]),
    guardar([
      ['Na dúvida, <strong>o padrão</strong>', 'When in doubt, <strong>the standard</strong>', 'Para guardar. Na dúvida, o padrão.', 'To remember. When in doubt, the standard.'],
      ['Quem escolhe é a <strong>teoria</strong>', '<strong>Theory</strong> does the choosing', 'Quem escolhe o tipo é a teoria, antes de ver os números.', 'Theory chooses the type, before seeing the numbers.'],
      ['O que <strong>resiste à troca</strong> merece confiança', 'What <strong>survives the switch</strong> deserves trust', 'E o que resiste à troca de lente merece mais confiança.', 'And what survives the change of lens deserves more trust.'],
    ]),
  ],
  fora: {},
  artigo: ['O modelo foi estimado por PLS-SEM, com esquema de ponderação por caminhos. Como verificação de robustez, foi reestimado com PLS baseado em correlações de Spearman e com escores somados: o R² da lealdade variou de 0,560 a 0,562, e nenhum caminho mudou de sentido.', 'The model was estimated with PLS-SEM, using the path weighting scheme. As a robustness check, it was re-estimated with PLS based on Spearman correlations and with sum scores: the R² of loyalty ranged from 0.560 to 0.562, and no path changed direction.'],
  erros: [
    ['Trocar de tipo até o resultado agradar.', 'Switching types until the result pleases.'],
    ['Usar o PLSc e relatar a confiabilidade e as cargas do PLS padrão.', 'Using PLSc and reporting the reliability and loadings of standard PLS.'],
    ['Comparar o R² de tipos diferentes para dizer qual é melhor.', 'Comparing the R² of different types to say which one is better.'],
    ['Interpretar um caminho pequeno que troca de sinal.', 'Interpreting a small path that changes sign.'],
  ],
  exercicio: ['No seu modelo, troque para a soma dos itens. Algum caminho importante mudou mais de 0,05?', 'In your model, switch to the sum of the items. Did any important path change by more than 0.05?'],
}
