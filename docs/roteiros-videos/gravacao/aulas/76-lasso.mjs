import { abre, desenho as d, enganos, guardar, relatar, usar } from '../cartoes.mjs'
const barra = (y, s, v, fica) => `<text x="250" y="${y + 27}" text-anchor="end" font-size="23">${s}</text><rect x="270" y="${y}" width="${v}" height="38" rx="6" fill="#e4eff0" stroke="#1f5c66" stroke-width="2"/>${fica ? `<rect data-p="2" x="270" y="${y}" width="${v - 130}" height="38" rx="6" fill="#e0a458"/>` : `<path data-p="2" d="M262 ${y + 19}H${282 + v}" stroke="#a33" stroke-width="5"/>`}`
export default {
  titulo: ['Ficar só com o que importa', 'Keep only what matters'],
  arquivo: ['escolher-variaveis', 'choose-variables'],
  exemplos: ['Consumo de combustível de carros (n = 32) e diabetes (n = 532)', 'Fuel consumption of cars (n = 32) and diabetes (n = 532)'],
  receitas: ['data:lasso cars', 'data:lasso diabetes'],
  antes: ['Vídeo 23', 'Video 23'],
  objetivo: ['Partir de muitas explicações possíveis e ficar com poucas, escolhidas pelo acerto em casos novos.', 'Start from many possible explanations and keep a few, chosen by how well they do in new cases.'],
  prepara: async () => {},
  cenas: [
    { nome: ['Explicações demais', 'Too many explanations'], tela: ['cartão com a pergunta.', 'card with the question.'],
      cartao: abre(['Explicações demais', 'Too many explanations'], ['Peso, motor, cilindros, potência, marchas…', 'Weight, engine, cylinders, horsepower, gears…'], ['Quais <strong>bastam</strong> para prever o consumo do carro?', 'Which ones are <strong>enough</strong> to predict the fuel consumption?']),
      falas: [
        ['Você mediu muita coisa e não sabe o que importa. Acontece em quase toda pesquisa.', 'You measured a lot and do not know what matters. It happens in almost every study.'],
        ['Um carro tem peso, motor, cilindros, potência, marchas.', 'A car has weight, engine, cylinders, horsepower, gears.', (t) => t.revela(1)],
        ['Quais dessas informações bastam para prever o consumo?', 'Which of these are enough to predict the fuel consumption?', (t) => t.revela(2)],
      ] },
    { nome: ['Cada variável paga para entrar', 'Each variable pays to enter'], tela: ['cartão: quatro barras; duas encolhem e duas somem.', 'card: four bars; two shrink and two vanish.'],
      cartao: (t) => d(t.L('Cada variável paga um preço para entrar', 'Each variable pays a price to enter'), 900, 320, `${barra(30, t.L('peso', 'weight'), 480, true)}${barra(95, t.L('cilindros', 'cylinders'), 330, true)}${barra(160, t.L('marchas', 'gears'), 110, false)}${barra(225, t.L('câmbio', 'transmission'), 80, false)}<g data-p="1"><text x="640" y="250" text-anchor="middle" font-size="27" font-weight="700">${t.L('preço igual para todas', 'the same price for all')}</text></g>`),
      falas: [
        ['O lasso funciona como uma mala pequena. Cada variável paga um preço para entrar.', 'The lasso works like a small suitcase. Each variable pays a price to get in.', (t) => t.revela(1)],
        ['Quem ajuda muito paga e continua, só que um pouco menor. Quem ajuda pouco não consegue pagar, e sai.', 'Those that help a lot pay and stay, only a little smaller. Those that help little cannot pay, and leave.', (t) => t.revela(2)],
        ['E qual é o preço justo? A ferramenta testa vários, em casos que ficaram escondidos, e vê qual erra menos.', 'And what is the fair price? The tool tries several, on cases that were hidden, and sees which one errs least.'],
      ] },
    usar([
      ['<strong>Muitas</strong> explicações possíveis', '<strong>Many</strong> possible explanations', 'Use quando há muitas explicações possíveis, às vezes mais do que casos.', 'Use it when there are many possible explanations, sometimes more than cases.'],
      ['O objetivo é <strong>prever</strong>', 'The goal is to <strong>predict</strong>', 'E quando o objetivo é prever, com um modelo enxuto.', 'And when the goal is to predict, with a lean model.'],
      ['Testar uma hipótese: <strong>Regressão</strong>', 'Testing a hypothesis: <strong>Regression</strong>', 'Se você já tem uma hipótese da teoria, fique com a regressão. Lá quem escolhe as variáveis é você.', 'If you already have a hypothesis from theory, stay with regression. There, you are the one who chooses the variables.'],
    ]),
    { nome: ['Abrir o exemplo', 'Open the example'], tela: ['exemplo dos carros; explicações possíveis e quantas guardar.', 'cars example; possible explanations and how many to keep.'],
      falas: [
        ['Abro o exemplo dos carros. Quero explicar quantos quilômetros eles fazem por litro.', 'I open the cars example. I want to explain how many kilometers they run per liter.', async (t) => { await t.receita('data:lasso cars'); await t.aponta(t.campo(0).locator('select')) }],
        ['Marco nove explicações possíveis, sem medo de exagerar.', 'I check nine possible explanations, without fear of overdoing it.', (t) => t.aponta(t.campo(1))],
        ['E deixo a opção recomendada: o mínimo de variáveis que erra quase tão pouco. Iniciar.', 'And I leave the recommended option: the fewest variables that err almost as little. Start.', async (t) => { await t.mais(); await t.aponta(t.campo(2)); await t.seg(1.2); await t.inicia() }],
      ] },
    { nome: ['O que ficou', 'What stayed'], tela: ['tabela O que ficou?', 'What stayed? table.'], segue: true,
      falas: [
        ['De nove, ficaram três: peso, cilindros e potência.', 'Out of nine, three stayed: weight, cylinders and horsepower.', (t) => t.conselho(0)],
        ['O peso do carro é o que mais conta: -0,864 no peso padronizado. O sinal negativo diz que carro pesado anda menos por litro.', 'The weight of the car counts the most: -0.864 in the standardized weight. The negative sign says that a heavy car runs less per liter.', (t) => t.ve([0, 0, 2])],
        ['A potência quase não entrou: -0,098.', 'Horsepower barely got in: -0.098.', (t) => t.ve([0, 2, 2])],
      ] },
    { nome: ['Acerta em casos novos?', 'Is it right in new cases?'], tela: ['segundo item de O que fazer e tabela dos erros.', 'second item in What to do and table of errors.'], segue: true,
      falas: [
        ['Com só três, o modelo explica 66% da variação em carros que ele não viu.', 'With only three, the model explains 66% of the variation in cars it has not seen.', (t) => t.conselho(1)],
        ['O erro cai de 6,875, sem variável nenhuma, para 2,164.', 'The error falls from 6.875, with no variable, to 2.164.', (t) => t.ve([1, 2, 2], [1, 0, 2])],
        ['Neste gráfico, o erro despenca no começo e depois para de cair. Dali em diante, mais variáveis não ajudam.', 'In this chart, the error plunges at first and then stops falling. From there on, more variables do not help.', (t) => t.aponta(t.fig(0))],
      ] },
    { nome: ['Sair não é não importar', 'Leaving does not mean not mattering'], tela: ['avisos de O que fazer.', 'warnings in What to do.'], segue: true,
      falas: [
        ['O tamanho do motor ficou de fora. Ele não importa? Importa, sim.', 'Engine size was left out. Does it not matter? It does.'],
        ['É que motor, cilindros e peso andam juntos. Quando duas variáveis dizem quase o mesmo, o lasso costuma ficar com uma só.', 'The thing is that engine, cylinders and weight go together. When two variables say almost the same, the lasso usually keeps only one.', (t) => t.conselho(3)],
        ['Com outra amostra, parecida com esta, ela poderia ficar com o motor e largar os cilindros. Por isso, não se apegue à lista.', 'With another sample, similar to this one, it could keep the engine and drop the cylinders. So do not get attached to the list.'],
        ['E repare: não há valor-p. É de propósito, porque a escolha já usou estes dados.', 'And notice: there is no p-value. It is on purpose, because the choice already used these data.', (t) => t.conselho(2)],
      ] },
    { nome: ['Um segundo exemplo: diabetes', 'A second example: diabetes'], tela: ['relatório do diabetes.', 'diabetes report.'], segue: true,
      falas: [
        ['Segundo exemplo: que exames apontam quem tem diabetes? Agora o resultado é sim ou não.', 'Second example: which exams point out who has diabetes? Now the outcome is yes or no.', (t) => t.outra('data:lasso diabetes')],
        ['Ficaram seis de sete. A glicose lidera, com 1,019 no peso padronizado.', 'Six out of seven stayed. Glucose leads, with 1.019 in the standardized weight.', (t) => t.ve([0, 0, 3])],
        ['Por ser sim ou não, o relatório traz também a razão de chances de cada exame.', 'As it is yes or no, the report also brings the odds ratio of each exam.', (t) => t.ve([0, 0, 0])],
        ['Nem sempre o lasso corta muito. Aqui quase todas ajudam um pouco, e só a pressão saiu.', 'The lasso does not always cut a lot. Here almost all help a little, and only blood pressure left.', (t) => t.conselho(0)],
      ] },
    relatar([
      ['<strong>Todas</strong> as que você testou', '<strong>All</strong> the ones you tried', 'No artigo, liste todas as variáveis que você testou, e não só as que ficaram.', 'In the paper, list all the variables you tried, and not only those that stayed.'],
      ['Como o <strong>preço</strong> foi escolhido, e a semente', 'How the <strong>price</strong> was chosen, and the seed', 'Diga como o preço foi escolhido, em quantas partes, e qual foi a semente.', 'Say how the price was chosen, in how many parts, and which seed was used.'],
      ['O acerto em <strong>casos novos</strong>', 'How well it does in <strong>new cases</strong>', 'E o acerto em casos novos.', 'And how well it does in new cases.'],
    ]),
    enganos([
      ['Pôr as escolhidas em uma regressão e <strong>relatar o valor-p</strong>', 'Putting the chosen ones in a regression and <strong>reporting the p-value</strong>', 'O erro mais comum é pegar as que ficaram, fazer uma regressão nos mesmos dados e relatar o valor-p. Ele sai bom demais.', 'The most common mistake is taking those that stayed, running a regression on the same data and reporting the p-value. It comes out too good.'],
      ['Dizer que a que saiu <strong>não tem efeito</strong>', 'Saying that the one that left <strong>has no effect</strong>', 'Outro é dizer que a variável que saiu não tem efeito.', 'Another is saying that the variable that left has no effect.'],
    ]),
    guardar([
      ['Muitas entram, <strong>poucas ficam</strong>', 'Many go in, <strong>few stay</strong>', 'Para guardar. Muitas entram, poucas ficam.', 'To remember. Many go in, few stay.'],
      ['Quem decide são os <strong>casos novos</strong>', '<strong>New cases</strong> decide', 'Quem decide quantas ficam são os casos novos.', 'New cases decide how many stay.'],
      ['Serve para <strong>prever</strong>, não para testar', 'It is for <strong>predicting</strong>, not testing', 'E o lasso serve para prever, e não para testar hipóteses.', 'And the lasso is for predicting, and not for testing hypotheses.'],
    ]),
  ],
  fora: {},
  artigo: ['Partimos de nove características dos carros e usamos o lasso, com a penalidade escolhida por validação cruzada em dez partes (regra de um erro-padrão, semente 123). Ficaram três: peso, cilindros e potência. Em casos novos, o modelo explicou 66% da variação do consumo.', 'We started from nine car features and used the lasso, with the penalty chosen by ten-fold cross-validation (one-standard-error rule, seed 123). Three remained: weight, cylinders and horsepower. In new cases, the model explained 66% of the variation in fuel consumption.'],
  erros: [
    ['Fazer uma regressão só com as que ficaram, nos mesmos dados, e relatar o valor-p.', 'Running a regression only with those that stayed, on the same data, and reporting the p-value.'],
    ['Dizer que uma variável que saiu não tem efeito.', 'Saying that a variable that left has no effect.'],
    ['Não contar quantas variáveis foram testadas.', 'Not telling how many variables were tried.'],
    ['Incluir algo que só se sabe depois do resultado.', 'Including something only known after the outcome.'],
  ],
  exercicio: ['No exemplo dos carros, troque o lasso pela rede elástica, que mantém as variáveis parecidas. Quantas ficam agora?', 'In the cars example, replace the lasso with the elastic net, which keeps variables that are alike. How many stay now?'],
}
