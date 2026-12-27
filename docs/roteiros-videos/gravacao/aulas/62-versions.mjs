import { abre, desenho as d, enganos, guardar, relatar, tabela, usar } from '../cartoes.mjs'
const compara = async (t) => { await t.menu(t.L('Editar', 'Edit'), t.L(/Comparar versões/, /Compare versions/)); await t.dialogo().waitFor(); await t.seg(0.4) }
const cel = (t, tab, l, c) => t.dialogo().locator('table').nth(tab).locator('tbody tr').nth(l).locator('th,td').nth(c)
const fecha = async (t) => { await t.limpa(); if (await t.dialogo().count()) { await t.p.keyboard.press('Escape'); await t.dialogo().waitFor({ state: 'detached' }) } }
const modelo = (t) => t.clica(t.aba(t.L('Modelo', 'Model')))
/** Apaga um caminho do desenho, pelo número que está nele. */
const apaga = async (t, pt, en) => { await t.clica(t.num(t.L(pt, en))); await t.seg(0.9); await t.p.keyboard.press('Delete'); await t.seg(0.6) }
export default {
  titulo: ['Comparar versões do modelo', 'Compare versions of the model'],
  arquivo: ['comparar-versoes', 'compare-versions'],
  exemplos: ['Reputação corporativa, modelo simples (n = 344)', 'Corporate reputation, simple model (n = 344)'],
  receitas: ['tela:corp', 'tela:versions'],
  antes: ['Vídeos 3 e 4', 'Videos 3 and 4'],
  objetivo: ['Mudar o modelo sem medo, ver lado a lado o que cada mudança fez e voltar a qualquer versão.', 'Change the model without fear, see side by side what each change did and go back to any version.'],
  preparo: ['Página inicial aberta, sem projeto.', 'Home page open, with no project.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Qual era o arquivo certo?', 'Which file was the right one?'], tela: ['cartão com nomes de arquivos.', 'card with file names.'],
      cartao: abre(['Qual era o arquivo certo?', 'Which file was the right one?'], ['modelo_final', 'model_final'], ['modelo_final_2', 'model_final_2'], ['modelo_final_<strong>agora_vai</strong>', 'model_final_<strong>this_time_for_real</strong>']),
      falas: [
        ['Você tem um arquivo chamado modelo final.', 'You have a file called model final.', (t) => t.revela(1)],
        ['E outro, modelo final 2.', 'And another one, model final 2.', (t) => t.revela(2)],
        ['E mais um: modelo final, agora vai. Qual deles deu o resultado que está no seu texto?', 'And one more: model final, this time for real. Which one gave the result that is in your text?', (t) => t.revela(3)],
        ['Aqui, você não precisa disso. A ferramenta guarda cada cálculo que você viu.', 'Here, you do not need that. The tool keeps every calculation you have seen.'],
      ] },
    { nome: ['Um álbum de fotos', 'A photo album'], tela: ['cartão com três fotos do modelo.', 'card with three photos of the model.'],
      cartao: (t) => d(t.L('Cada cálculo vira uma foto', 'Each calculation becomes a photo'), 1000, 270, [0, 1, 2].map((i) => `<g data-p="${i + 1}"><rect x="${40 + i * 320}" y="20" width="280" height="200" rx="12" fill="#fff" stroke="${i === 2 ? '#b45f00' : '#1f5c66'}" stroke-width="3"/><ellipse cx="${100 + i * 320}" cy="70" rx="36" ry="24" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><ellipse cx="${100 + i * 320}" cy="160" rx="36" ry="24" fill="#e3efef" stroke="#1f5c66" stroke-width="3"/><ellipse cx="${260 + i * 320}" cy="115" rx="36" ry="24" fill="#fbe9cf" stroke="#b45f00" stroke-width="3"/>${i === 1 ? '' : `<line x1="${138 + i * 320}" y1="76" x2="${222 + i * 320}" y2="106" stroke="#0f2f36" stroke-width="4"/>`}${i === 2 ? '' : `<line x1="${138 + i * 320}" y1="154" x2="${222 + i * 320}" y2="124" stroke="#0f2f36" stroke-width="4"/>`}<text x="${180 + i * 320}" y="256" text-anchor="middle" font-size="24">${t.L('versão', 'version')} ${i + 1}</text></g>`).join('')),
      falas: [
        ['Pense em um álbum. Você calcula, e a ferramenta tira uma foto do modelo inteiro: desenho, opções e números.', 'Think of an album. You calculate, and the tool takes a photo of the whole model: drawing, options and numbers.', (t) => t.revela(1)],
        ['Muda uma seta, calcula de novo, outra foto.', 'You change an arrow, calculate again, another photo.', (t) => t.revela(2)],
        ['Depois é só pôr duas fotos lado a lado.', 'Then just put two photos side by side.', (t) => t.revela(3)],
      ] },
    usar([
      ['Quando você vai <strong>testar uma mudança</strong>', 'When you are going to <strong>test a change</strong>', 'Use sempre que for testar uma mudança no modelo.', 'Use it whenever you are going to test a change in the model.'],
      ['Quando a <strong>banca</strong> pergunta: e se tirar isso?', 'When the <strong>committee</strong> asks: what if you remove this?', 'E quando a banca pergunta: e se você tirar essa variável? Você responde com números.', 'And when the committee asks: what if you remove this variable? You answer with numbers.'],
    ]),
    { nome: ['A primeira foto', 'The first photo'], tela: ['modelo simples, Calcular.', 'simple model, Calculate.'],
      falas: [
        ['Abro o modelo simples da reputação e calculo. Pronto, a primeira foto está guardada.', 'I open the simple reputation model and calculate. Done, the first photo is saved.', async (t) => { await t.exemplo(t.L('empresas (simples)', 'model (simple)')); await t.calcular() }],
        ['Volto ao modelo. O caminho de competência para lealdade é 0,009. Quase nada.', 'I go back to the model. The path from competence to loyalty is 0.009. Almost nothing.', async (t) => { await modelo(t); await t.seg(0.5); await t.aponta(t.num(t.L('0,009', '0.009'))) }],
        ['O que acontece se eu tirar? Clico na seta e aperto Delete. E calculo.', 'What happens if I remove it? I click the arrow and press Delete. And I calculate.', async (t) => { await apaga(t, '0,009', '0.009'); await t.calcular() }],
      ] },
    { nome: ['Lado a lado', 'Side by side'], tela: ['Comparar versões: o que mudou e caminhos.', 'Compare versions: what changed and paths.'], segue: true,
      falas: [
        ['Em Editar, Comparar versões. As duas últimas já vêm escolhidas, com a data e a hora.', 'In Edit, Compare versions. The last two come already chosen, with date and time.', async (t) => { await compara(t); await t.aponta(t.dialogo().locator('select').first(), t.dialogo().locator('select').nth(1)) }],
        ['Primeiro, o que mudou no desenho, em palavras.', 'First, what changed in the drawing, in words.', (t) => t.aponta(t.dialogo().locator('ul li').first())],
        ['Depois, os caminhos. O que eu tirei aparece como saiu.', 'Then, the paths. The one I removed shows as removed.', (t) => t.aponta(cel(t, 0, 1, 3))],
        ['E os outros? Simpatia para lealdade foi de 0,342 para 0,347. Ninguém sentiu falta.', 'And the others? Likeability to loyalty went from 0.342 to 0.347. Nobody missed it.', (t) => t.aponta(cel(t, 0, 3, 1), cel(t, 0, 3, 2))],
        ['O R² da lealdade ficou em 0,562, igual.', 'The R² of loyalty stayed at 0.562, the same.', (t) => t.aponta(cel(t, 1, 1, 1), cel(t, 1, 1, 2))],
      ] },
    { nome: ['Então posso apagar?', 'So can I delete it?'], tela: ['cartão: hipótese testada fica no artigo.', 'card: a tested hypothesis stays in the paper.'],
      cartao: abre(['Então posso apagar?', 'So can I delete it?'], ['Se era uma <strong>hipótese</strong>, não', 'If it was a <strong>hypothesis</strong>, no'], ['“Não encontramos efeito” também é <strong>resultado</strong>', '“We found no effect” is also a <strong>result</strong>']),
      falas: [
        ['Então posso apagar esse caminho do trabalho? Se ele era uma hipótese sua, não.', 'So can I delete this path from my work? If it was one of your hypotheses, no.', (t) => t.revela(1)],
        ['Não encontramos efeito também é um resultado. Sumir com ele é esconder o que você testou.', 'We found no effect is also a result. Making it disappear is hiding what you tested.', (t) => t.revela(2)],
        ['A comparação serve para outra coisa: mostrar que as suas conclusões não dependem dele.', 'The comparison is for something else: showing that your conclusions do not depend on it.'],
      ] },
    { nome: ['Agora, uma que dói', 'Now, one that hurts'], tela: ['modelo sem o caminho de satisfação para lealdade.', 'model without the path from satisfaction to loyalty.'],
      falas: [
        ['Volto ao começo e faço o contrário. Tiro a seta mais forte, de satisfação para lealdade, que vale 0,504.', 'I go back to the start and do the opposite. I remove the strongest arrow, from satisfaction to loyalty, worth 0.504.', async (t) => { await t.corta(async () => { await fecha(t); await t.inicio(); await t.exemplo(t.L('empresas (simples)', 'model (simple)')); await t.calcular(); await modelo(t); await t.seg(0.8) }); await apaga(t, '0,504', '0.504') }],
        ['Calculo e comparo.', 'I calculate and compare.', async (t) => { await t.calcular(); await compara(t) }],
        ['O R² da lealdade caiu de 0,562 para 0,386. Essa seta fazia falta.', 'The R² of loyalty fell from 0.562 to 0.386. That arrow was needed.', (t) => t.aponta(cel(t, 1, 1, 1), cel(t, 1, 1, 2))],
      ] },
    { nome: ['Para onde foi o efeito', 'Where the effect went'], tela: ['linhas LIKE para CUSL e COMP para CUSL.', 'LIKE to CUSL and COMP to CUSL rows.'], segue: true,
      falas: [
        ['E olhe a simpatia. O efeito direto dela pulou de 0,342 para 0,558.', 'And look at likeability. Its direct effect jumped from 0.342 to 0.558.', (t) => t.aponta(cel(t, 0, 3, 1), cel(t, 0, 3, 2))],
        ['Não é que ela ficou mais forte. Antes, uma parte do efeito passava pela satisfação. Sem essa ponte, tudo aparece no caminho direto.', 'It did not get stronger. Before, part of the effect went through satisfaction. Without that bridge, all of it shows up in the direct path.'],
        ['As mudanças de 0,05 ou mais ficam em destaque. É só para você achar rápido. Não é um teste.', 'Changes of 0.05 or more are highlighted. It is only so you can find them fast. It is not a test.', (t) => t.aponta(t.dialogo().locator('p.hint').last())],
      ] },
    { nome: ['Voltar atrás', 'Go back'], tela: ['Abrir esta versão; a versão vira um novo modelo.', 'Open this version; the version becomes a new model.'], segue: true,
      falas: [
        ['Me arrependi. Clico em Abrir esta versão, do lado de antes.', 'I changed my mind. I click Open this version, on the before side.', async (t) => { await t.clica(t.dialogo().getByRole('button', { name: t.L('Abrir esta versão', 'Open this version') }).first()); await t.pronto() }],
        ['A versão antiga volta inteira, com a seta de 0,504.', 'The old version comes back whole, with the arrow of 0.504.', (t) => t.aponta(t.num(t.L('0,504', '0.504')))],
        ['E ela abre como outro modelo do projeto. O que eu tinha feito continua na lista. Nada se perde.', 'And it opens as another model in the project. What I had done is still in the list. Nothing is lost.'],
      ] },
    { nome: ['Vale para as opções também', 'It works for the options too'], tela: ['cartão: o que a comparação mostra.', 'card: what the comparison shows.'],
      cartao: (t) => tabela(t.L('Mudou qualquer coisa? Aparece aqui', 'Did anything change? It shows here'), t.L(['Você mudou', 'A comparação mostra'], ['You changed', 'The comparison shows']), [[t.L('uma seta ou uma pergunta', 'an arrow or a question'), t.L('o que entrou e o que saiu', 'what came in and what went out')], [t.L('o tipo de estimação', 'the estimation type'), t.L('de qual para qual', 'from which to which')], [t.L('os dados', 'the data'), t.L('quantos casos antes e depois', 'how many cases before and after')]]),
      falas: [
        ['Isso vale para qualquer mudança. Uma seta, uma pergunta a menos.', 'This works for any change. An arrow, one question less.', (t) => t.revela(1)],
        ['O tipo de estimação.', 'The estimation type.', (t) => t.revela(2)],
        ['E até os dados: quantos casos havia antes, e quantos há agora.', 'And even the data: how many cases there were before, and how many there are now.', (t) => t.revela(3)],
      ] },
    relatar([
      ['Qual versão era a <strong>planejada</strong>', 'Which version was the <strong>planned</strong> one', 'No artigo, diga qual era o modelo planejado, antes de olhar os dados.', 'In the paper, say which model was planned, before looking at the data.'],
      ['O que mudou <strong>depois</strong>, e por quê', 'What changed <strong>afterwards</strong>, and why', 'Diga o que mudou depois, e por quê.', 'Say what changed afterwards, and why.'],
      ['Se a conclusão <strong>se manteve</strong>', 'Whether the conclusion <strong>held</strong>', 'E diga se a conclusão se manteve.', 'And say whether the conclusion held.'],
    ]),
    enganos([
      ['Testar vinte versões e contar <strong>só a melhor</strong>', 'Testing twenty versions and telling <strong>only the best</strong>', 'Erro grave: testar vinte versões e contar só a melhor. Alguma delas sempre dá certo por sorte.', 'A serious mistake: testing twenty versions and telling only the best. One of them always works by luck.'],
      ['Mudar <strong>duas coisas</strong> de uma vez', 'Changing <strong>two things</strong> at once', 'Outro: mudar duas coisas de uma vez. Depois você não sabe qual delas fez efeito.', 'Another: changing two things at once. Then you do not know which one made the difference.'],
    ]),
    guardar([
      ['Cada cálculo fica <strong>guardado</strong>', 'Each calculation is <strong>kept</strong>', 'Para guardar. Cada cálculo fica guardado no projeto.', 'To remember. Each calculation is kept in the project.'],
      ['Mude <strong>uma coisa por vez</strong>', 'Change <strong>one thing at a time</strong>', 'Mude uma coisa por vez, e compare.', 'Change one thing at a time, and compare.'],
      ['Conte o que <strong>testou</strong>', 'Tell what you <strong>tested</strong>', 'E conte o que você testou, mesmo o que não deu certo.', 'And tell what you tested, even what did not work.'],
    ]),
  ],
  fora: {},
  artigo: ['Em uma verificação posterior, o caminho de competência para lealdade, sem efeito relevante no modelo planejado (0,009), foi retirado. Os demais coeficientes mudaram menos de 0,01 e o R² da lealdade permaneceu em 0,562. O texto mantém o modelo planejado, com todas as hipóteses.', 'In a later check, the path from competence to loyalty, which had no relevant effect in the planned model (0.009), was removed. The other coefficients changed by less than 0.01 and the R² of loyalty stayed at 0.562. The text keeps the planned model, with all hypotheses.'],
  erros: [
    ['Apagar a hipótese que não se confirmou.', 'Deleting the hypothesis that was not confirmed.'],
    ['Testar muitas versões e relatar só uma.', 'Testing many versions and reporting only one.'],
    ['Mudar várias coisas de uma vez.', 'Changing several things at once.'],
    ['Tratar o destaque da tabela como teste de significância.', 'Treating the highlight in the table as a significance test.'],
  ],
  exercicio: ['No modelo simples, retire uma pergunta de competência e compare. Qual número mudou mais?', 'In the simple model, remove one competence question and compare. Which number changed the most?'],
}
