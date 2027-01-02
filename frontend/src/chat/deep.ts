import type { Key } from '../data/recipes.ts'
import { specialDeep } from './cards-special.ts'
import { wideDeep } from './cards-wide.ts'
import { latestDeep } from './cards-latest.ts'
import { dataDeep } from './deep-data.ts'
import { toolDeep } from './deep-tool.ts'
import { moreDeep } from './deep-more.ts'
import { startDeep, withInterviews } from './deep-start.ts'
import type { P } from './types.ts'

/** Uma dúvida própria do assunto, dita como a pessoa a diria, com a resposta. */
export interface Doubt { q: P; a: P; /** O assunto que ela abre em seguida. */ to?: string }
/** O exemplo que mostra o assunto na prática. */
export interface See {
  /** Depois de "Carregar um exemplo e": o que vai acontecer. */
  does: P
  example: string
  /** Posição do modelo no exemplo. */
  model?: number
  /** O que calcular além do modelo. */
  run?: Key
  /** Colunas e opções da análise, quando não são as da receita do exemplo. */
  roles?: Record<string, string[]>
  options?: Record<string, string | number | string[]>
  /** Abre a tela Dados nesta aba, sem calcular nada. */
  view?: 'stats' | 'rows'
  /** A coluna de que o texto fala, que pode estar fora da vista. */
  column?: string
  /** Parte do relatório a abrir; sem ela, abre o desenho. */
  section?: string
  /** Tabela da parte a apontar, a partir de zero. */
  table?: number
  /** A primeira coisa a olhar. */
  look: P
}
/** O que um assunto precisa para ser entendido sem sair da conversa. */
export interface Deep {
  /** O botão que pergunta por ele. */
  ask: P
  /** Segunda explicação, sem sigla e com um caso do dia a dia. */
  plain?: P
  /** Nos assuntos da ferramenta, o que a palavra quer dizer, antes do passo a passo. */
  lead?: P
  /** O que convém saber antes, do mais importante para o menos. */
  base: string[]
  doubts: Doubt[]
  /** Falta nos assuntos em que não há o que mostrar, como a privacidade. */
  see?: See
  /** O assunto é uma porta de entrada: depois dele vêm todas as dúvidas, ou todos os assuntos de base. */
  menu?: 'doubts' | 'base'
  /** A mesma ideia com entrevistas e temas, para quem vem da pesquisa qualitativa. Continua a frase "Com entrevistas:". */
  quali?: P
}
const q = (pt: string, en: string, aPt: string, aEn: string): Doubt => ({ q: [pt, en], a: [aPt, aEn] })
const corp = (does: P, section: string, look: P, more: Partial<See> = {}): See => ({ does, example: 'corp', section, look, ...more })

/** Modelo de caminhos: desenhar, medir, ler e concluir. */
const modelDeep: Record<string, Deep> = {
  // ------------------------------------------------------------ as ideias de base
  correlacao: {
    ask: ['O que é correlação?', 'What is correlation?'],
    plain: ['Pense em altura e peso: em geral, quem é mais alto pesa mais. As duas coisas andam juntas, e a correlação diz o quanto. Ela vai de −1 a +1. Perto de +1, sobem juntas; perto de −1, uma sobe e a outra desce; perto de 0, uma não diz nada sobre a outra em linha reta.', 'Think of height and weight: in general, taller people weigh more. The two go together, and correlation tells how much. It goes from −1 to +1. Close to +1, they rise together; close to −1, one rises while the other falls; close to 0, one says nothing about the other in a straight line.'],
    base: [],
    doubts: [
      q('Se andam juntas, uma causa a outra?', 'If they go together, does one cause the other?', 'Não necessariamente. A venda de sorvete e os afogamentos sobem juntos porque as duas coisas crescem no calor. Para falar de causa é preciso teoria, a ordem certa no tempo e cuidado com o que ficou de fora.', 'Not necessarily. Ice cream sales and drownings rise together because both grow in hot weather. To speak of cause you need theory, the right order in time and care with what was left out.'),
      q('0,30 é fraco?', 'Is 0.30 weak?', 'Nas ciências humanas, a referência mais usada diz que 0,10 é pequeno, 0,30 é médio e 0,50 é grande. Vale mais comparar com estudos do seu tema.', 'In the social sciences, the most used reference says 0.10 is small, 0.30 is medium and 0.50 is large. Comparing with studies on your topic is worth more.'),
    ],
    see: { does: ['calcular correlações', 'calculate correlations'], example: 'sat', run: 'data:relate', look: ['Procure o par com o número mais longe de zero: é a ligação mais forte. Depois veja o sinal, que diz se as duas colunas sobem juntas ou em sentidos contrários.', 'Look for the pair with the number farthest from zero: it is the strongest link. Then see the sign, which tells whether the two columns rise together or in opposite directions.'] },
  },
  sem: {
    ask: ['O que é um modelo de equações estruturais?', 'What is a structural equation model?'],
    plain: ['É transformar a sua teoria em um desenho e testar o desenho com dados. Por exemplo: “bom atendimento deixa o cliente satisfeito, e cliente satisfeito volta”. Cada ideia vira um círculo, cada “leva a” vira uma seta, e a conta diz a força de cada seta.', 'It means turning your theory into a drawing and testing the drawing with data. For example: “good service makes customers satisfied, and satisfied customers come back”. Each idea becomes a circle, each “leads to” becomes an arrow, and the calculation tells the strength of each arrow.'],
    base: ['constructo', 'hipotese', 'indicador'],
    doubts: [
      q('O que são os círculos, os retângulos e as setas?', 'What are the circles, the rectangles and the arrows?', 'O círculo é a ideia, como satisfação. Os retângulos são as perguntas do questionário que medem essa ideia. A seta entre dois círculos é uma hipótese: a ideia de onde ela sai ajuda a explicar a ideia aonde ela chega.', 'The circle is the idea, such as satisfaction. The rectangles are the questionnaire questions that measure it. The arrow between two circles is a hypothesis: the idea it leaves helps explain the idea it reaches.'),
      q('De onde vêm as hipóteses?', 'Where do the hypotheses come from?', 'Da teoria, de estudos anteriores e também de pesquisas qualitativas, em que as pessoas contam o que pesa para elas. Os dados servem para testar a hipótese, e não para inventá-la depois de ver o resultado.', 'From theory, from earlier studies and also from qualitative research, in which people tell what matters to them. The data are there to test the hypothesis, not to invent it after seeing the result.'),
    ],
    see: { does: ['ver um modelo pronto', 'see a ready model'], example: 'corp', look: ['Comece pela seta que chega mais à direita. Siga de trás para a frente: lealdade (CUSL) é explicada por satisfação (CUSA), competência (COMP) e simpatia (LIKE) da empresa. O número em cada seta é a força dela.', 'Start with the arrow that arrives farthest to the right. Follow it backwards: loyalty (CUSL) is explained by satisfaction (CUSA) and by the company’s competence (COMP) and likeability (LIKE). The number on each arrow is its strength.'] },
  },
  constructo: {
    ask: ['O que é um constructo?', 'What is a construct?'],
    plain: ['É uma ideia que existe, mas que nenhuma régua mede. Ninguém vê a “confiança” de alguém; o que se vê são as respostas: “acredito no que essa empresa diz”, “compraria de olhos fechados”. Juntas, elas dão uma boa noção da confiança. Na pesquisa qualitativa, lembra um tema que reúne várias falas.', 'It is an idea that exists but that no ruler measures. Nobody sees someone’s “trust”; what we see are the answers: “I believe what this company says”, “I would buy with my eyes closed”. Together they give a good sense of trust. In qualitative research, it resembles a theme that gathers several statements.'],
    base: ['indicador'],
    doubts: [
      q('Quantas perguntas preciso por conceito?', 'How many questions do I need per concept?', 'Três ou mais é uma boa meta. Com menos, a medida fica frágil. Se o conceito já tem uma escala publicada e testada, use as perguntas dela em vez de criar outras.', 'Three or more is a good goal. With fewer, the measure is fragile. If the concept already has a published and tested scale, use its questions instead of creating new ones.'),
      q('Qual a diferença para variável?', 'How is it different from a variable?', 'Variável é qualquer coisa que muda de um caso para outro, como idade ou uma resposta. O constructo também é uma variável, mas escondida: por isso se chama variável latente. Ele é calculado a partir das perguntas.', 'A variable is anything that changes from one case to another, such as age or an answer. The construct is a variable too, but a hidden one: that is why it is called a latent variable. It is calculated from the questions.'),
    ],
    see: { does: ['ver constructos no desenho', 'see constructs on the drawing'], example: 'corp', look: ['Cada elipse é um constructo. Veja LIKE, a simpatia da empresa: os três retângulos ligados a ela são as três perguntas que a medem.', 'Each ellipse is a construct. See LIKE, the company’s likeability: the three rectangles linked to it are the three questions that measure it.'] },
  },
  indicador: {
    ask: ['O que é um indicador?', 'What is an indicator?'],
    plain: ['É uma pergunta do questionário. Para saber se alguém está com febre, você olha a testa quente, o termômetro e o cansaço: são sinais da mesma coisa. Os indicadores são os sinais de uma ideia que não se vê.', 'It is a question from the questionnaire. To know whether someone has a fever, you look at the hot forehead, the thermometer and the tiredness: signs of the same thing. Indicators are the signs of an idea that cannot be seen.'],
    base: ['constructo'],
    doubts: [
      q('Uma pergunta só serve?', 'Is a single question enough?', 'Serve para algo simples e direto, como idade ou satisfação geral. Para ideias mais ricas é pouco: não dá para saber se a pergunta mediu bem, porque não há outra com que comparar.', 'It is enough for something simple and direct, such as age or overall satisfaction. For richer ideas it is too little: you cannot tell whether the question measured well, because there is no other to compare it with.'),
      q('Que tipo de resposta ele aceita?', 'What kind of answer does it accept?', 'Números: notas, escalas de concordância (de “discordo” a “concordo”), quantidades ou 0 e 1. Uma coluna com categorias sem ordem, como cidade, não entra como indicador; ela serve para comparar grupos.', 'Numbers: scores, agreement scales (from “disagree” to “agree”), quantities, or 0 and 1. A column with unordered categories, such as city, cannot be an indicator; it is used to compare groups.'),
    ],
    see: { does: ['ver indicadores e suas cargas', 'see indicators and their loadings'], example: 'corp', section: 'loadings', look: ['Cada linha é uma pergunta do questionário, ao lado do conceito que ela mede. O número diz o quanto a pergunta representa esse conceito: quanto mais perto de 1, melhor.', 'Each row is a question from the questionnaire, next to the concept it measures. The number tells how well the question represents that concept: the closer to 1, the better.'] },
  },
  reflexivo: {
    ask: ['O que é um constructo reflexivo?', 'What is a reflective construct?'],
    plain: ['Pense na febre: ela causa testa quente, rosto vermelho e calafrio. Os sinais vêm dela e aparecem juntos. No constructo reflexivo é assim: a ideia vem primeiro, e as respostas são reflexo dela. Se a satisfação cai, todas as respostas sobre satisfação caem juntas.', 'Think of a fever: it causes a hot forehead, a red face and chills. The signs come from it and appear together. In a reflective construct it is the same: the idea comes first, and the answers reflect it. If satisfaction falls, all the answers about satisfaction fall together.'],
    base: ['constructo', 'formativo'],
    doubts: [
      q('Como sei se o meu é reflexivo?', 'How do I know whether mine is reflective?', 'Faça três perguntas. A ideia causa as respostas? As respostas devem subir e descer juntas? Se eu tirar uma pergunta, a ideia continua a mesma? Com três “sim”, é reflexivo. A maioria das escalas de opinião é assim.', 'Ask three questions. Does the idea cause the answers? Should the answers rise and fall together? If I remove a question, is the idea still the same? With three “yes” answers, it is reflective. Most opinion scales are like this.'),
      q('O que muda na conta?', 'What changes in the calculation?', 'No reflexivo, confere-se se as perguntas andam juntas: cargas, confiabilidade e AVE. No formativo, essas medidas não valem; olha-se o peso de cada parte e se as partes não se repetem.', 'In the reflective one, you check whether the questions go together: loadings, reliability and AVE. In the formative one, those measures do not apply; you look at the weight of each part and whether the parts repeat each other.'),
    ],
    see: corp(['ver constructos reflexivos', 'see reflective constructs'], 'reliability', ['Estas medidas dizem se as perguntas de cada conceito andam juntas, como se espera de um constructo reflexivo. Olhe a coluna da AVE: a partir de 0,50, passou.', 'These measures tell whether the questions of each concept go together, as expected from a reflective construct. Look at the AVE column: from 0.50 on, it passed.']),
  },
  formativo: {
    ask: ['O que é um constructo formativo?', 'What is a formative construct?'],
    plain: ['Pense em uma receita de bolo: farinha, ovos e açúcar formam o bolo. Um não depende do outro, e sem um deles já não é o mesmo bolo. No constructo formativo, cada pergunta é um ingrediente do conceito. Renda, estudo e profissão, por exemplo, formam a posição social.', 'Think of a cake recipe: flour, eggs and sugar make the cake. One does not depend on the other, and without one of them it is no longer the same cake. In a formative construct, each question is an ingredient of the concept. Income, education and occupation, for example, form social position.'],
    base: ['reflexivo', 'peso'],
    doubts: [
      q('Por que não uso o alfa aqui?', 'Why not use alpha here?', 'O alfa pergunta se as respostas andam juntas. Os ingredientes não precisam andar juntos: alguém pode ter muito estudo e pouca renda. Por isso um alfa baixo não é defeito em um constructo formativo.', 'Alpha asks whether the answers go together. Ingredients do not have to go together: someone may have a lot of education and little income. So a low alpha is not a flaw in a formative construct.'),
      q('Posso tirar uma parte que não pesou?', 'Can I remove a part that carried no weight?', 'Com cuidado. Tirar um ingrediente muda o conceito. Retire só se o peso não for significativo, a carga também for baixa e a teoria permitir ficar sem aquela parte.', 'With care. Removing an ingredient changes the concept. Remove it only if the weight is not significant, the loading is also low and theory allows doing without that part.'),
    ],
    see: { does: ['ver constructos formativos', 'see formative constructs'], example: 'corp-extended', model: 1, section: 'weights', look: ['Aqui a qualidade (QUAL), o desempenho (PERF) e outras ideias são formadas por partes. Dentro do mesmo conceito, procure o peso maior: é a parte que mais conta.', 'Here quality (QUAL), performance (PERF) and other ideas are made of parts. Within the same concept, look for the largest weight: it is the part that counts most.'] },
  },
  itemunico: {
    ask: ['O que é um constructo de um item só?', 'What is a single-item construct?'],
    plain: ['É quando você mede uma ideia com uma pergunta, como “de 0 a 10, qual a sua satisfação geral?”. É rápido de responder, mas você confia em uma testemunha só: se ela se enganar, não há outra para conferir.', 'It is when you measure an idea with one question, such as “from 0 to 10, how satisfied are you overall?”. It is quick to answer, but you rely on a single witness: if it is wrong, there is no other to check.'],
    base: ['constructo', 'indicador'],
    doubts: [q('O revisor vai reclamar?', 'Will the reviewer complain?', 'Pode reclamar se o conceito for rico e houver escala pronta. Explique a escolha: o conceito é concreto, a pergunta é clara ou já foi usada em outros estudos. Se ainda não coletou, prefira três perguntas ou mais.', 'They may if the concept is rich and a ready scale exists. Explain the choice: the concept is concrete, the question is clear or has been used in other studies. If you have not collected data yet, prefer three questions or more.')],
    see: { does: ['ver um constructo de uma pergunta', 'see a one-question construct'], example: 'corp', look: ['Veja CUSA, a satisfação, no meio do desenho: ela tem um retângulo só. Os outros conceitos têm três perguntas cada.', 'See CUSA, satisfaction, in the middle of the drawing: it has a single rectangle. The other concepts have three questions each.'] },
  },
  pls: {
    ask: ['O que é PLS-SEM?', 'What is PLS-SEM?'],
    plain: ['É um jeito de calcular o seu desenho de ideias e setas. Ele procura os números que melhor explicam o resultado final, como a lealdade do cliente. É como ajustar os botões de um rádio até o som ficar o mais nítido possível: ele ajusta tudo até explicar o máximo.', 'It is a way of calculating your drawing of ideas and arrows. It looks for the numbers that best explain the final outcome, such as customer loyalty. It is like turning the knobs of a radio until the sound is as clear as possible: it adjusts everything until it explains the most.'],
    base: ['sem', 'constructo', 'caminho'],
    doubts: [
      q('PLS-SEM ou CB-SEM: qual escolho?', 'PLS-SEM or CB-SEM: which one do I choose?', 'Se quer explicar ou prever um resultado, ou se o modelo é grande ou tem constructos formativos, o PLS-SEM é boa escolha. Se quer testar se uma teoria já madura combina com os dados, prefira o CB-SEM. A escolha vem do objetivo, e não de qual dá o resultado mais bonito.', 'If you want to explain or predict an outcome, or if the model is large or has formative constructs, PLS-SEM is a good choice. If you want to test whether an already mature theory matches the data, prefer CB-SEM. The choice comes from the goal, not from which gives the nicer result.'),
      q('O que respondo ao revisor?', 'What do I answer the reviewer?', 'Diga o objetivo primeiro: “o estudo busca explicar e prever X”. Depois, as características do modelo que pedem o método. Não justifique só com amostra pequena ou dados não normais: esse argumento, sozinho, é considerado fraco.', 'State the goal first: “the study seeks to explain and predict X”. Then the features of the model that call for the method. Do not justify it only with a small sample or non-normal data: on its own, that argument is considered weak.'),
      q('Por onde começo a ler o resultado?', 'Where do I start reading the result?', 'Em duas etapas. Primeiro veja se as perguntas medem bem os conceitos: cargas, confiabilidade, AVE e HTMT. Só depois leia as setas: força, significância e R². Se a medida falhar, a força das setas não diz muito.', 'In two stages. First see whether the questions measure the concepts well: loadings, reliability, AVE and HTMT. Only then read the arrows: strength, significance and R². If the measurement fails, the strength of the arrows does not say much.'),
    ],
    see: corp(['calcular um modelo PLS-SEM', 'calculate a PLS-SEM model'], 'summary', ['Este é o Resumo. A primeira tabela diz quanto o modelo explica de cada resultado; a segunda, se as medidas são confiáveis. Comece pelo que estiver em “Não atendem”.', 'This is the Summary. The first table tells how much of each outcome the model explains; the second, whether the measures can be trusted. Start with what is under “Not met”.']),
  },
  cbsem: {
    ask: ['O que é CB-SEM?', 'What is CB-SEM?'],
    plain: ['É o outro jeito de calcular o desenho, o do AMOS. Ele faz uma pergunta diferente: “se a minha teoria estivesse certa, os dados teriam esta cara?”. Depois compara a cara esperada com a real. O PLS-SEM pergunta quanto o modelo explica; o CB-SEM, se a teoria inteira combina com os dados.', 'It is the other way of calculating the drawing, the one in AMOS. It asks a different question: “if my theory were right, would the data look like this?”. Then it compares the expected look with the real one. PLS-SEM asks how much the model explains; CB-SEM, whether the whole theory matches the data.'],
    base: ['pls', 'reflexivo'],
    doubts: [
      q('O que são CFI, TLI e RMSEA?', 'What are CFI, TLI and RMSEA?', 'São notas de ajuste. CFI e TLI comparam o seu modelo com um em que nada se liga a nada: perto de 1 é melhor. O RMSEA mede o erro: perto de 0 é melhor. Olhe o conjunto, e não uma nota só.', 'They are fit scores. CFI and TLI compare your model with one in which nothing is linked to anything: close to 1 is better. RMSEA measures the error: close to 0 is better. Look at the set, not at a single score.'),
      q('Os dois métodos deram diferente: e agora?', 'The two methods gave different results: what now?', 'Diferenças pequenas na força são esperadas, porque as contas são outras. Se a conclusão é a mesma, diga isso no trabalho: ela não depende do método. Se uma seta muda de sinal ou perde o efeito, trate essa hipótese com cautela.', 'Small differences in strength are expected, because the calculations differ. If the conclusion is the same, say so in the paper: it does not depend on the method. If an arrow changes sign or loses its effect, treat that hypothesis with caution.'),
    ],
    see: { does: ['calcular pelos dois métodos', 'calculate with both methods'], example: 'democracy', run: 'model:cbsem', section: 'cbsem', look: ['Compare os dois métodos linha por linha. O que importa primeiro é se a conclusão é a mesma, e não se os números são idênticos.', 'Compare the two methods row by row. What matters first is whether the conclusion is the same, not whether the numbers are identical.'] },
  },
  plsc: {
    ask: ['O que é PLS consistente (PLSc)?', 'What is consistent PLS (PLSc)?'],
    plain: ['Toda medida tem um pouco de ruído, como um rádio com chiado. O PLS-SEM comum calcula com o chiado junto, e por isso as setas costumam sair um pouco mais fracas do que são. O PLSc desconta o chiado. Ele só serve para constructos reflexivos.', 'Every measure has some noise, like a radio with static. Ordinary PLS-SEM calculates with the static included, so the arrows usually come out a little weaker than they are. PLSc discounts the static. It applies only to reflective constructs.'],
    base: ['pls', 'reflexivo', 'rhoa'],
    doubts: [q('Qual eu relato: o comum ou o consistente?', 'Which one do I report: ordinary or consistent?', 'Escolha um antes de ver o resultado e diga qual foi. O comum é o mais usado para explicar e prever. O consistente é indicado quando todos os constructos são reflexivos e o objetivo se parece com o do CB-SEM.', 'Choose one before seeing the result and say which. The ordinary one is the most used to explain and predict. The consistent one is suited when all constructs are reflective and the goal resembles that of CB-SEM.')],
    see: corp(['ver o modelo antes da correção', 'see the model before the correction'], 'paths', ['Estes são os coeficientes do PLS-SEM comum. Para ver a correção, abra Opções do algoritmo e troque o tipo de estimação: as setas em geral ficam mais fortes.', 'These are the ordinary PLS-SEM coefficients. To see the correction, open Algorithm options and change the estimation type: the arrows usually become stronger.']),
  },
  // ------------------------------------------------------------ a medida é boa?
  carga: {
    ask: ['O que é carga externa?', 'What is an outer loading?'],
    plain: ['É a nota que diz se a pergunta combina com a ideia. Em um coral, a carga mostra quem canta afinado com o grupo. Perto de 1, a pergunta está bem afinada com o conceito. Perto de 0, ela canta outra música.', 'It is the score that tells whether the question matches the idea. In a choir, the loading shows who sings in tune with the group. Close to 1, the question is well in tune with the concept. Close to 0, it is singing another song.'],
    base: ['indicador', 'correlacao', 'constructo'],
    doubts: [
      q('Carga abaixo de 0,708: tiro a pergunta?', 'Loading below 0.708: do I remove the question?', 'Não na hora. Entre 0,40 e 0,708, tire só se isso fizer a AVE ou a confiabilidade passar do mínimo e se o conceito continuar completo. Abaixo de 0,40, tire.', 'Not right away. Between 0.40 and 0.708, remove it only if that takes the AVE or reliability above the minimum and the concept remains complete. Below 0.40, remove it.'),
      q('Carga negativa é erro?', 'Is a negative loading an error?', 'Quase sempre é uma pergunta escrita ao contrário, como “não confio nesta empresa”, que não foi invertida. Inverta-a em Preparar os dados e calcule de novo.', 'It is almost always a reverse-worded question, such as “I do not trust this company”, that was not recoded. Reverse it in Prepare the data and calculate again.'),
      q('Por que justo 0,708?', 'Why exactly 0.708?', 'Porque 0,708 ao quadrado dá cerca de 0,50. A partir daí, o conceito explica pelo menos metade do que varia naquela pergunta; abaixo disso, a maior parte é ruído.', 'Because 0.708 squared is about 0.50. From there on, the concept explains at least half of what varies in that question; below it, most of it is noise.'),
    ],
    see: corp(['ver as cargas', 'see the loadings'], 'loadings', ['Procure o menor número da tabela. Se ele passa de 0,708, todas as perguntas estão bem afinadas com os seus conceitos. CUSA tem carga 1 porque é medida por uma pergunta só.', 'Look for the smallest number in the table. If it is above 0.708, all the questions are well in tune with their concepts. CUSA has a loading of 1 because it is measured by a single question.']),
  },
  peso: {
    ask: ['O que é peso externo?', 'What is an outer weight?'],
    plain: ['É quanto cada ingrediente conta na receita. Na nota final de uma disciplina, a prova pode valer 6 e o trabalho, 4: esses são os pesos. Aqui, a conta descobre quanto cada pergunta vale para formar o conceito.', 'It is how much each ingredient counts in the recipe. In the final grade of a course, the exam may be worth 6 and the paper 4: those are the weights. Here, the calculation finds out how much each question is worth in forming the concept.'],
    base: ['formativo', 'carga'],
    doubts: [
      q('Qual a diferença para a carga?', 'How is it different from the loading?', 'A carga olha a pergunta sozinha com o conceito. O peso olha a mesma pergunta ao lado das outras e diz o que ela acrescenta. Uma pergunta pode ter carga alta e peso baixo: combina com o conceito, mas repete o que as outras já dizem.', 'The loading looks at the question alone with the concept. The weight looks at the same question next to the others and tells what it adds. A question may have a high loading and a low weight: it matches the concept but repeats what the others already say.'),
      q('Peso negativo é erro?', 'Is a negative weight an error?', 'Nem sempre. O motivo mais comum é duas perguntas que dizem quase a mesma coisa. Veja o VIF delas. Se a carga for positiva e o peso negativo, é esse o caso mais provável.', 'Not always. The most common reason is two questions that say almost the same thing. Check their VIF. If the loading is positive and the weight negative, that is the most likely case.'),
    ],
    see: { does: ['ver os pesos', 'see the weights'], example: 'corp-extended', model: 1, section: 'weights', look: ['Compare os pesos dentro do mesmo conceito. O maior é a parte que mais o forma. Não compare pesos de conceitos diferentes: quem tem mais perguntas divide o peso entre elas.', 'Compare the weights within the same concept. The largest is the part that forms it most. Do not compare weights of different concepts: those with more questions split the weight among them.'] },
  },
  alfa: {
    ask: ['O que é o alfa de Cronbach?', 'What is Cronbach’s alpha?'],
    plain: ['Imagine perguntar três vezes, de jeitos diferentes, se alguém gosta de café. Se a pessoa gosta mesmo, as três respostas combinam. O alfa mede essa coerência em todas as pessoas. Perto de 1, as perguntas contam a mesma história; baixo, cada uma conta a sua.', 'Imagine asking three times, in different ways, whether someone likes coffee. If they really do, the three answers match. Alpha measures that consistency across all people. Close to 1, the questions tell the same story; when it is low, each tells its own.'],
    base: ['correlacao', 'indicador', 'reflexivo'],
    doubts: [
      q('0,65 serve?', 'Is 0.65 enough?', 'Só em pesquisa exploratória, quando o tema é novo e a escala está nascendo. Fora disso, o mínimo usual é 0,70. Veja também a confiabilidade composta: com poucas perguntas, o alfa costuma sair baixo demais.', 'Only in exploratory research, when the topic is new and the scale is being born. Otherwise the usual minimum is 0.70. Also see composite reliability: with few questions, alpha tends to come out too low.'),
      q('Alfa alto demais é problema?', 'Is too high an alpha a problem?', 'Acima de 0,95, sim. As perguntas devem estar quase iguais, e a pessoa responde a mesma coisa várias vezes. O questionário fica mais longo sem medir melhor.', 'Above 0.95, yes. The questions are probably almost the same, and the person answers the same thing several times. The questionnaire gets longer without measuring better.'),
      q('Tiro uma pergunta para ele subir?', 'Do I remove a question to raise it?', 'Só se a pergunta também parecer fora do lugar quando você a lê. Um ganho de 0,01 não compensa perder parte do conceito. Se a escala é publicada, tirar perguntas impede a comparação com outros estudos.', 'Only if the question also looks out of place when you read it. A gain of 0.01 is not worth losing part of the concept. If the scale is published, removing questions prevents comparison with other studies.'),
      q('Por que há quatro medidas parecidas?', 'Why are there four similar measures?', 'Alfa, ρA e ρC medem a coerência das perguntas com contas diferentes: o alfa costuma ser o valor mais baixo, a ρC, o mais alto, e a ρA fica no meio. A AVE é outra pergunta: quanto do que varia nas respostas vem do conceito.', 'Alpha, ρA and ρC measure the consistency of the questions with different calculations: alpha is usually the lowest value, ρC the highest, and ρA lies in between. AVE is another question: how much of what varies in the answers comes from the concept.'),
    ],
    see: corp(['calcular o alfa', 'calculate alpha'], 'reliability', ['Olhe a primeira coluna de números. O alfa de cada conceito deve ficar entre 0,70 e 0,95. CUSA não entra nessa leitura, porque tem uma pergunta só.', 'Look at the first column of numbers. The alpha of each concept should be between 0.70 and 0.95. CUSA is left out of this reading, because it has a single question.']),
  },
  rhoc: {
    ask: ['O que é confiabilidade composta?', 'What is composite reliability?'],
    plain: ['É uma prima do alfa. As duas medem se as perguntas contam a mesma história. A diferença é que o alfa trata todas como iguais, e a confiabilidade composta dá mais voz às perguntas que representam melhor o conceito.', 'It is a cousin of alpha. Both measure whether the questions tell the same story. The difference is that alpha treats them all as equal, while composite reliability gives more voice to the questions that represent the concept better.'],
    base: ['alfa', 'carga'],
    doubts: [q('Alfa baixo e ela alta: em qual acredito?', 'Low alpha and high composite reliability: which do I believe?', 'O valor verdadeiro costuma ficar entre as duas: o alfa puxa para baixo e a composta, para cima. Relate as duas e olhe a ρA, que fica no meio. Se as três passam de 0,70, está resolvido.', 'The true value usually lies between the two: alpha pulls down and composite reliability pulls up. Report both and look at ρA, which lies in between. If all three are above 0.70, it is settled.')],
    see: corp(['calcular a confiabilidade composta', 'calculate composite reliability'], 'reliability', ['Compare a coluna da confiabilidade composta com a do alfa, na mesma linha. Ela costuma ser um pouco maior. O bom é ficar entre 0,70 e 0,95.', 'Compare the composite reliability column with the alpha column in the same row. It is usually a little higher. Between 0.70 and 0.95 is good.']),
  },
  rhoa: {
    ask: ['O que é ρA?', 'What is ρA?'],
    plain: ['É o meio-termo entre duas medidas. O alfa costuma ser pessimista, e a confiabilidade composta, otimista. A ρA fica entre as duas e dá uma ideia mais justa de quanto as perguntas combinam.', 'It is the middle ground between two measures. Alpha tends to be pessimistic, and composite reliability optimistic. ρA lies between them and gives a fairer idea of how well the questions match.'],
    base: ['alfa', 'rhoc'],
    doubts: [q('Preciso relatar as três?', 'Do I need to report all three?', 'É o mais comum hoje: uma tabela com alfa, ρA, ρC e AVE, uma linha por conceito. O leitor vê de uma vez que a conclusão não depende da medida escolhida.', 'It is the most common practice today: a table with alpha, ρA, ρC and AVE, one row per concept. The reader sees at once that the conclusion does not depend on the chosen measure.')],
    see: corp(['calcular a ρA', 'calculate ρA'], 'reliability', ['Na linha de cada conceito, veja se a ρA fica entre o alfa e a confiabilidade composta. O mínimo é o mesmo: 0,70.', 'In the row of each concept, see whether ρA lies between alpha and composite reliability. The minimum is the same: 0.70.']),
  },
  ave: {
    ask: ['O que é AVE?', 'What is AVE?'],
    plain: ['Cada resposta tem uma parte que vem da ideia medida e outra que é ruído: cansaço, distração, uma palavra confusa. A AVE diz o tamanho da parte boa, em média. AVE de 0,60 quer dizer 60% de sinal e 40% de ruído. Por isso se pede ao menos 0,50: mais sinal do que ruído.', 'Each answer has a part that comes from the measured idea and a part that is noise: tiredness, distraction, a confusing word. AVE tells the size of the good part, on average. An AVE of 0.60 means 60% signal and 40% noise. That is why at least 0.50 is required: more signal than noise.'],
    base: ['carga', 'constructo'],
    doubts: [
      q('AVE baixa com alfa bom: e agora?', 'Low AVE with a good alpha: what now?', 'Acontece quando há muitas perguntas razoáveis: juntas são coerentes, mas cada uma traz ruído. Veja as cargas mais baixas e teste tirar uma por vez. Se o conceito perder uma parte importante, mantenha a pergunta e explique no trabalho.', 'It happens when there are many fair questions: together they are consistent, but each brings noise. See the lowest loadings and test removing one at a time. If the concept loses an important part, keep the question and explain it in the paper.'),
      q('0,48 reprova o meu modelo?', 'Does 0.48 fail my model?', 'Fica abaixo do critério, e é preciso dizer isso. Primeiro veja a pergunta de menor carga. Se não der para melhorar sem empobrecer o conceito, relate o valor, mostre que a confiabilidade é boa e trate como limitação.', 'It is below the criterion, and you need to say so. First see the question with the lowest loading. If you cannot improve it without impoverishing the concept, report the value, show that reliability is good and treat it as a limitation.'),
    ],
    see: corp(['calcular a AVE', 'calculate the AVE'], 'reliability', ['Olhe a coluna da AVE. Cada conceito precisa de 0,50 ou mais. Troque a vírgula por porcentagem para ler: 0,68 quer dizer que 68% do que varia nas respostas vem do conceito.', 'Look at the AVE column. Each concept needs 0.50 or more. Read it as a percentage: 0.68 means that 68% of what varies in the answers comes from the concept.']),
  },
  convergente: {
    ask: ['O que é validade convergente?', 'What is convergent validity?'],
    plain: ['É conferir se as perguntas de um conceito apontam para o mesmo lugar, como setas que chegam ao mesmo alvo. Se três perguntas dizem medir confiança, as três devem concordar. Quem dá a nota dessa conferência é a AVE.', 'It means checking whether the questions of a concept point to the same place, like arrows reaching the same target. If three questions claim to measure trust, all three should agree. The score of that check is the AVE.'],
    base: ['ave', 'carga'],
    doubts: [q('Qual a diferença para a discriminante?', 'How is it different from discriminant validity?', 'A convergente olha para dentro: as perguntas do mesmo conceito concordam? A discriminante olha para fora: este conceito é diferente dos outros? Um bom modelo precisa das duas.', 'Convergent validity looks inside: do the questions of the same concept agree? Discriminant validity looks outside: is this concept different from the others? A good model needs both.')],
    see: corp(['ver a validade convergente', 'see convergent validity'], 'reliability', ['Olhe a coluna da AVE: com 0,50 ou mais, as perguntas daquele conceito apontam para o mesmo lugar.', 'Look at the AVE column: with 0.50 or more, the questions of that concept point to the same place.']),
  },
  htmt: {
    ask: ['O que é HTMT?', 'What is HTMT?'],
    plain: ['Imagine que você mediu “satisfação” e “lealdade”. Se quem dá nota alta em uma sempre dá nota alta na outra, talvez as pessoas nem percebam a diferença, e você mediu a mesma coisa com dois nomes. O HTMT dá um número para isso. Perto de 1, as duas ideias se confundem. Abaixo de 0,85, são mesmo diferentes.', 'Imagine you measured “satisfaction” and “loyalty”. If whoever scores high on one always scores high on the other, perhaps people do not even notice the difference, and you measured the same thing under two names. HTMT gives a number for that. Close to 1, the two ideas blend. Below 0.85, they are really different.'],
    base: ['constructo', 'correlacao', 'discriminante'],
    doubts: [
      q('Uso 0,85 ou 0,90?', 'Do I use 0.85 or 0.90?', 'Use 0,90 quando os dois conceitos são vizinhos, como satisfação e lealdade. Use 0,85 quando são bem diferentes, como satisfação e renda. Escolha pela teoria, antes de ver o número.', 'Use 0.90 when the two concepts are neighbors, such as satisfaction and loyalty. Use 0.85 when they are clearly different, such as satisfaction and income. Choose by theory, before seeing the number.'),
      q('Passou de 0,90: junto os dois conceitos?', 'It went over 0.90: do I merge the two concepts?', 'É uma das saídas, e não a primeira. Antes, procure nas cargas cruzadas uma pergunta que combine com os dois e avalie tirá-la. Junte só se a teoria aceitar que sejam uma ideia só. Se não aceitar, mostre o intervalo do bootstrapping e discuta.', 'It is one of the ways out, not the first. Before that, look in the cross-loadings for a question that matches both and consider removing it. Merge only if theory accepts that they are a single idea. If it does not, show the bootstrapping interval and discuss it.'),
      q('Por que falta um dos meus conceitos?', 'Why is one of my concepts missing?', 'O HTMT vale para conceitos reflexivos. O formativo fica de fora, porque os ingredientes dele não precisam andar juntos. O de uma pergunta só aparece na tabela, mas ali o número diz menos: não há ligação entre perguntas dele para comparar.', 'HTMT applies to reflective concepts. A formative one is left out, because its ingredients do not have to go together. A single-question one appears in the table, but there the number tells less: there is no link between its own questions to compare.'),
    ],
    see: corp(['calcular o HTMT', 'calculate HTMT'], 'discriminant', ['Cada número compara dois conceitos. Procure o maior da tabela: é o par mais parecido. Se ele fica abaixo de 0,85, todos os conceitos são diferentes. De 0,85 a 0,90, só se aceita entre conceitos vizinhos.', 'Each number compares two concepts. Look for the largest in the table: it is the most similar pair. If it is below 0.85, all the concepts are different. From 0.85 to 0.90, it is accepted only between neighboring concepts.']),
  },
  discriminante: {
    ask: ['O que é validade discriminante?', 'What is discriminant validity?'],
    plain: ['É a prova de que as gavetas não estão misturadas. Se você tem uma gaveta “confiança” e outra “simpatia”, cada pergunta deve caber melhor na sua. Se as duas gavetas têm o mesmo conteúdo, não faz sentido dizer que uma explica a outra.', 'It is the proof that the drawers are not mixed up. If you have one drawer for “trust” and another for “likeability”, each question should fit better in its own. If both drawers hold the same things, it makes no sense to say that one explains the other.'],
    base: ['htmt', 'constructo'],
    doubts: [q('Há três critérios: qual eu uso?', 'There are three criteria: which one do I use?', 'O HTMT decide. Ele percebe o problema quando os outros dois deixam passar. Muitos trabalhos ainda mostram Fornell-Larcker e cargas cruzadas ao lado, por costume ou porque o revisor pede.', 'HTMT decides. It notices the problem when the other two let it pass. Many papers still show Fornell-Larcker and cross-loadings alongside, out of habit or because the reviewer asks.')],
    see: corp(['ver a validade discriminante', 'see discriminant validity'], 'discriminant', ['Comece pela primeira tabela, a do HTMT, e procure o maior número. As outras duas, Fornell-Larcker e cargas cruzadas, são complemento.', 'Start with the first table, HTMT, and look for the largest number. The other two, Fornell-Larcker and cross-loadings, are a complement.']),
  },
  fornell: {
    ask: ['O que é o critério de Fornell-Larcker?', 'What is the Fornell-Larcker criterion?'],
    plain: ['A ideia é simples: cada conceito deve combinar mais com as próprias perguntas do que com outro conceito. Como em uma família: você espera que os irmãos se pareçam mais entre si do que com o vizinho.', 'The idea is simple: each concept should match its own questions more than another concept. As in a family: you expect siblings to look more like each other than like the neighbor.'],
    base: ['ave', 'correlacao', 'discriminante'],
    doubts: [q('Passou aqui e falhou no HTMT: em qual acredito?', 'It passed here and failed in HTMT: which do I believe?', 'No HTMT. O critério de Fornell-Larcker costuma aprovar conceitos que se confundem. Relate os dois, se quiser, mas resolva o problema que o HTMT mostrou.', 'HTMT. The Fornell-Larcker criterion tends to approve concepts that blend. Report both if you like, but solve the problem HTMT showed.')],
    see: corp(['ver a tabela de Fornell-Larcker', 'see the Fornell-Larcker table'], 'discriminant', ['Olhe a diagonal da tabela. O número da diagonal precisa ser maior que todos os outros da sua linha e da sua coluna.', 'Look at the diagonal of the table. The number on the diagonal must be larger than all others in its row and column.'], { table: 1 }),
  },
  cruzada: {
    ask: ['O que são cargas cruzadas?', 'What are cross-loadings?'],
    plain: ['É testar cada pergunta em todas as gavetas, e não só na dela. Uma pergunta sobre simpatia deve combinar mais com simpatia do que com competência. Se combinar mais com a outra, está na gaveta errada ou foi escrita de um jeito confuso.', 'It means trying each question in every drawer, not only its own. A question about likeability should match likeability more than competence. If it matches the other more, it is in the wrong drawer or was worded in a confusing way.'],
    base: ['carga', 'discriminante'],
    doubts: [q('A pergunta combina com dois conceitos: e agora?', 'The question matches two concepts: what now?', 'Leia o texto dela: talvez misture duas ideias, como “é simpática e competente”. Se for isso, avalie retirá-la e confira se o HTMT melhora. Não mude a pergunta de conceito só porque o número mandou.', 'Read its text: it may mix two ideas, such as “it is likeable and competent”. If so, consider removing it and check whether HTMT improves. Do not move the question to another concept just because the number says so.')],
    see: corp(['ver as cargas cruzadas', 'see the cross-loadings'], 'discriminant', ['Leia uma linha por vez. O maior número da linha deve estar na coluna do conceito a que a pergunta pertence.', 'Read one row at a time. The largest number in the row should be in the column of the concept the question belongs to.'], { table: 2 }),
  },
  ordem: {
    ask: ['O que é um constructo de ordem superior?', 'What is a higher-order construct?'],
    plain: ['É uma ideia grande feita de ideias menores. “Qualidade do hotel” junta limpeza, atendimento e conforto. Cada parte tem as suas perguntas, e as partes juntas formam a ideia maior. O desenho fica mais simples: uma seta sai da ideia grande em vez de três.', 'It is a big idea made of smaller ideas. “Hotel quality” brings together cleanliness, service and comfort. Each part has its own questions, and the parts together form the bigger idea. The drawing gets simpler: one arrow leaves the big idea instead of three.'],
    base: ['constructo', 'reflexivo', 'formativo'],
    doubts: [
      q('Quando vale a pena?', 'When is it worth it?', 'Quando a teoria já trata o conceito como algo com dimensões, ou quando você quer falar do todo e não de cada parte. Não use só para esconder dois conceitos que ficaram parecidos demais.', 'When theory already treats the concept as something with dimensions, or when you want to talk about the whole and not each part. Do not use it just to hide two concepts that turned out too similar.'),
      q('O que avalio primeiro?', 'What do I assess first?', 'Cada parte, como um conceito comum: cargas, confiabilidade, AVE e HTMT. Depois a ideia maior, com as partes no lugar das perguntas.', 'Each part, as an ordinary concept: loadings, reliability, AVE and HTMT. Then the bigger idea, with the parts in the place of the questions.'),
    ],
    see: corp(['ver um conceito com dimensões', 'see a concept with dimensions'], 'dimensions', ['Aqui a reputação (REPU) é a ideia grande, e competência (COMP) e simpatia (LIKE) são as partes. Veja quanto cada parte está ligada ao todo.', 'Here reputation (REPU) is the big idea, and competence (COMP) and likeability (LIKE) are the parts. See how strongly each part is linked to the whole.'], { model: 2 }),
  },
  vies: {
    ask: ['O que é viés do método comum?', 'What is common method bias?'],
    plain: ['Você pede a uma pessoa que avalie o almoço e o atendimento na mesma folha, no mesmo minuto. Se ela está de mau humor, dá nota baixa para tudo. As duas notas ficam parecidas por causa do momento, e não porque uma causa a outra. Esse é o viés.', 'You ask a person to rate the lunch and the service on the same sheet, at the same minute. If they are in a bad mood, they give everything a low score. The two scores look alike because of the moment, not because one causes the other. That is the bias.'],
    base: ['vif', 'correlacao'],
    doubts: [
      q('O teste de Harman basta?', 'Is Harman’s test enough?', 'Não. Ele quase sempre aprova, mesmo quando há viés. Use-o no máximo como complemento. O VIF de colinearidade completa é mais informativo, e nenhum dos dois substitui uma boa coleta.', 'No. It almost always approves, even when there is bias. Use it at most as a complement. The full collinearity VIF is more informative, and neither replaces good data collection.'),
      q('Como evito antes de coletar?', 'How do I avoid it before collecting?', 'Garanta o anonimato, misture a ordem das perguntas, varie o formato das escalas e, se puder, meça a causa e o resultado em dias diferentes ou com pessoas diferentes.', 'Guarantee anonymity, mix the order of the questions, vary the format of the scales and, if you can, measure cause and outcome on different days or from different people.'),
    ],
    see: corp(['conferir o viés', 'check the bias'], 'bias', ['Olhe o VIF de cada conceito. Com todos até 3,3, não há sinal do viés por esse critério.', 'Look at the VIF of each concept. With all of them up to 3.3, there is no sign of the bias by this criterion.']),
  },
  cta: {
    ask: ['O que é CTA-PLS?', 'What is CTA-PLS?'],
    plain: ['É um teste que ajuda a decidir se as perguntas são reflexos da ideia (como os sinais da febre) ou ingredientes dela (como os do bolo). Ele procura um padrão que só aparece quando as perguntas são reflexos. Se o padrão falha, os dados contrariam o reflexivo.', 'It is a test that helps decide whether the questions are reflections of the idea (like the signs of a fever) or its ingredients (like those of the cake). It looks for a pattern that appears only when the questions are reflections. If the pattern fails, the data contradict the reflective form.'],
    base: ['reflexivo', 'formativo', 'bootstrap'],
    doubts: [
      q('O que é uma tétrade?', 'What is a tetrad?', 'É uma conta feita com quatro perguntas de cada vez: compara o produto de dois pares de ligações com o produto de outros dois. Quando as quatro são reflexos da mesma ideia, a diferença fica perto de zero.', 'It is a calculation made with four questions at a time: it compares the product of two pairs of links with the product of two other pairs. When the four are reflections of the same idea, the difference is close to zero.'),
      q('O teste contraria a teoria: quem decide?', 'The test contradicts the theory: who decides?', 'A teoria. O teste é um alerta para reler as perguntas: elas vêm do conceito ou o formam? Só troque o tipo se essa leitura também apontar para isso.', 'Theory. The test is a warning to reread the questions: do they come from the concept or form it? Change the type only if that reading also points there.'),
    ],
    see: { does: ['rodar o teste', 'run the test'], example: 'ecsi', run: 'model:cta', section: 'cta', look: ['Cada linha é um conceito com quatro perguntas ou mais. Veja se alguma tétrade ficou diferente de zero: nesse conceito, os dados contrariam o reflexivo.', 'Each row is a concept with four questions or more. See whether any tetrad differs from zero: in that concept, the data contradict the reflective form.'] },
  },
  redundancia: {
    ask: ['O que é análise de redundância?', 'What is redundancy analysis?'],
    plain: ['Você juntou os ingredientes e quer saber se deu mesmo o bolo. Então pergunta também: “no geral, como você avalia este bolo?”. Se a soma dos ingredientes combina com essa resposta geral, a receita está completa.', 'You put the ingredients together and want to know whether it really made the cake. So you also ask: “overall, how do you rate this cake?”. If the sum of the ingredients matches that overall answer, the recipe is complete.'],
    base: ['formativo', 'convergente'],
    doubts: [q('Não fiz a pergunta geral: e agora?', 'I did not ask the overall question: what now?', 'Sem ela não dá para fazer esta conferência. Diga isso como limitação e mostre que os ingredientes vieram da teoria. Em uma próxima coleta, inclua uma pergunta geral para cada conceito formativo.', 'Without it this check cannot be done. State it as a limitation and show that the ingredients came from theory. In a future collection, include an overall question for each formative concept.')],
    see: { does: ['rodar a análise de redundância', 'run the redundancy analysis'], example: 'corp-extended', model: 1, run: 'model:redundancy', section: 'redundancy', look: ['Procure o caminho até a pergunta geral. Com 0,70 ou mais, as partes cobrem bem o conceito.', 'Look for the path to the overall question. With 0.70 or more, the parts cover the concept well.'] },
  },
  // ------------------------------------------------------------ ler e concluir
  caminho: {
    ask: ['O que é coeficiente de caminho?', 'What is a path coefficient?'],
    plain: ['É a força do empurrão. Se a satisfação sobe, a lealdade sobe quanto? O número na seta responde. Perto de 0, quase não empurra; perto de 1, empurra muito. Com sinal de menos, empurra para baixo: quando uma sobe, a outra desce.', 'It is the strength of the push. If satisfaction rises, how much does loyalty rise? The number on the arrow answers. Close to 0, it hardly pushes; close to 1, it pushes a lot. With a minus sign, it pushes down: when one rises, the other falls.'],
    base: ['hipotese', 'padronizado', 'correlacao'],
    doubts: [
      q('0,20 é pouco?', 'Is 0.20 too little?', 'Depende do tema. Em ciências humanas, 0,20 é comum e pode importar. Veja três coisas juntas: se é significativo, o f² e o que estudos parecidos encontraram.', 'It depends on the topic. In the social sciences, 0.20 is common and may matter. See three things together: whether it is significant, the f² and what similar studies found.'),
      q('O que quer dizer “com os outros parados”?', 'What does “with the others held still” mean?', 'Várias setas podem chegar ao mesmo resultado. O coeficiente de cada uma mostra só a parte dela, como se comparasse pessoas iguais em tudo, menos naquilo. Por isso ele costuma ser menor que a correlação simples.', 'Several arrows may reach the same outcome. The coefficient of each shows only its own part, as if comparing people who are alike in everything except that. That is why it is usually smaller than the plain correlation.'),
      q('Posso dizer que uma coisa causa a outra?', 'Can I say that one thing causes the other?', 'Com um questionário respondido uma vez, escreva “explica”, “está associado a” ou “tem efeito no modelo”. A seta vem da sua teoria; os dados mostram que são compatíveis com ela, e não que a causa está provada.', 'With a questionnaire answered once, write “explains”, “is associated with” or “has an effect in the model”. The arrow comes from your theory; the data show they are compatible with it, not that the cause is proven.'),
    ],
    see: corp(['calcular os caminhos', 'calculate the paths'], 'paths', ['Leia da linha para a coluna. Procure o maior número: é a seta que mais pesa. Aqui ainda falta saber quais setas não são obra do acaso; isso vem do bootstrapping.', 'Read from the row to the column. Look for the largest number: it is the arrow that weighs most. You still do not know which arrows are not due to chance; that comes from bootstrapping.']),
  },
  padronizado: {
    ask: ['O que é um coeficiente padronizado?', 'What is a standardized coefficient?'],
    plain: ['É pôr tudo na mesma régua. Comparar “um ponto a mais de satisfação” com “um real a mais de renda” não faz sentido. Padronizado, cada coisa é medida pelo quanto ela costuma variar. Aí dá para dizer qual pesa mais.', 'It means putting everything on the same ruler. Comparing “one more point of satisfaction” with “one more dollar of income” makes no sense. Standardized, each thing is measured by how much it usually varies. Then you can tell which weighs more.'],
    base: ['caminho'],
    doubts: [q('O que é um desvio-padrão, nesta leitura?', 'What is a standard deviation in this reading?', 'É a distância típica entre as respostas e a média. Se a média é 5 e quase todos respondem entre 4 e 6, o desvio-padrão é perto de 1. “Subir um desvio-padrão” quer dizer subir uma quantidade comum naquele grupo.', 'It is the typical distance between the answers and the mean. If the mean is 5 and almost everyone answers between 4 and 6, the standard deviation is close to 1. “Rising one standard deviation” means rising by an amount common in that group.')],
    see: corp(['ver coeficientes padronizados', 'see standardized coefficients'], 'paths', ['Todos estes números já estão na mesma régua. Por isso dá para comparar duas setas que chegam ao mesmo conceito e dizer qual pesa mais.', 'All these numbers are already on the same ruler. That is why you can compare two arrows that reach the same concept and tell which weighs more.']),
  },
  bootstrap: {
    ask: ['O que é bootstrapping?', 'What is bootstrapping?'],
    plain: ['Imagine um saco com as respostas de todas as pessoas. Você sorteia um grupo do mesmo tamanho, podendo repetir pessoas, e faz a conta. Devolve tudo e sorteia de novo, milhares de vezes. Se o efeito aparece em quase todos os sorteios, ele é firme. Se some e volta, pode ser acaso.', 'Imagine a bag with everyone’s answers. You draw a group of the same size, where people may repeat, and do the calculation. You put everything back and draw again, thousands of times. If the effect appears in almost every draw, it is firm. If it comes and goes, it may be chance.'],
    base: ['valorp', 'ic'],
    doubts: [
      q('Por que o número muda um pouco a cada vez?', 'Why does the number change a little each time?', 'Porque os grupos são sorteados. A semente é o número que fixa o sorteio: com a mesma semente e a mesma ferramenta, sai sempre o mesmo resultado. Anote-a no trabalho.', 'Because the groups are drawn at random. The seed is the number that fixes the draw: with the same seed and the same tool, the result is always the same. Write it down in your paper.'),
      q('Isso cria respostas novas?', 'Does this create new answers?', 'Não. Ele só reorganiza as respostas que você já tem, para ver quanto o resultado depende de quem entrou na amostra. Por isso não conserta uma amostra pequena nem mal escolhida.', 'No. It only rearranges the answers you already have, to see how much the result depends on who is in the sample. So it does not fix a small or badly chosen sample.'),
    ],
    see: corp(['rodar o bootstrapping', 'run bootstrapping'], 'boot-paths', ['Cada linha é uma seta, ou seja, uma hipótese. Vá à coluna do valor-p: abaixo de 0,05, o efeito não parece obra do acaso. Aqui usei 1.000 subamostras, para ser rápido; no seu trabalho, use 10.000.', 'Each row is an arrow, that is, a hypothesis. Go to the p value column: below 0.05, the effect does not look like chance. Here I used 1,000 subsamples, to be quick; in your paper, use 10,000.'], { run: 'model:bootstrap' }),
  },
  hipotese: {
    ask: ['O que é uma hipótese?', 'What is a hypothesis?'],
    plain: ['É um palpite com motivo, escrito antes de ver os dados. “Quem é bem atendido fica mais satisfeito” é uma hipótese: dá para testar e pode dar errado. A pesquisa qualitativa costuma gerar palpites assim; a quantitativa os põe à prova em mais gente.', 'It is a guess with a reason, written before seeing the data. “Those who are well served are more satisfied” is a hypothesis: it can be tested and can turn out wrong. Qualitative research often generates guesses like this; quantitative research puts them to the test with more people.'],
    base: ['caminho', 'valorp'],
    doubts: [
      q('Escrevo “aceita” ou “suportada”?', 'Do I write “accepted” or “supported”?', 'Prefira “suportada” ou “não suportada”. Os dados apoiam uma hipótese; não provam que ela é verdadeira para sempre.', 'Prefer “supported” or “not supported”. The data support a hypothesis; they do not prove it true forever.'),
      q('Uma hipótese caiu: meu trabalho perdeu o valor?', 'A hypothesis failed: is my work worthless?', 'Não. Saber que um efeito não apareceu também é achado. Discuta por quê: amostra pequena, medida fraca, contexto diferente ou teoria que não vale ali. Não esconda nem apague a seta.', 'No. Knowing that an effect did not show up is also a finding. Discuss why: small sample, weak measure, different context or a theory that does not hold there. Do not hide or delete the arrow.'),
      q('O que é hipótese nula?', 'What is the null hypothesis?', 'É a versão “não há efeito nenhum”. O teste começa supondo que ela vale e pergunta se os seus dados seriam estranhos nesse caso. Se forem muito estranhos, fica difícil acreditar que não há efeito.', 'It is the “there is no effect at all” version. The test starts by assuming it holds and asks whether your data would be strange in that case. If they are very strange, it is hard to believe there is no effect.'),
    ],
    see: corp(['testar as hipóteses', 'test the hypotheses'], 'boot-paths', ['Cada linha é uma hipótese. Veja duas coisas: se o valor-p fica abaixo de 0,05 e se o sinal do coeficiente é o que se esperava. Só com as duas a hipótese é suportada.', 'Each row is a hypothesis. See two things: whether the p value is below 0.05 and whether the sign of the coefficient is the expected one. Only with both is the hypothesis supported.'], { run: 'model:bootstrap' }),
  },
  valorp: {
    ask: ['O que é valor-p?', 'What is a p value?'],
    plain: ['Alguém diz que adivinha cara ou coroa e acerta 10 de 10. Você pensa: “isso seria raro por sorte”. O valor-p é esse número: a chance de um resultado assim aparecer só por sorte. Quando é menor que 0,05, a sorte vira uma explicação ruim.', 'Someone claims to guess heads or tails and gets 10 out of 10. You think: “that would be rare by luck”. The p value is that number: the chance of a result like this showing up by luck alone. When it is below 0.05, luck becomes a poor explanation.'],
    base: ['hipotese', 'bootstrap'],
    doubts: [
      q('Significativo quer dizer importante?', 'Does significant mean important?', 'Não. Quer dizer só que o acaso explica mal o resultado. Com muita gente, um efeito minúsculo fica significativo. Para saber se importa, olhe o tamanho: o coeficiente e o f².', 'No. It only means that chance explains the result poorly. With many people, a tiny effect becomes significant. To know whether it matters, look at the size: the coefficient and the f².'),
      q('Deu 0,06: e agora?', 'It came out 0.06: what now?', 'Não passou no nível de 5%. Escreva o valor exato e diga que não houve evidência suficiente. Não escreva “quase significativo” nem mude o limite depois de ver o número. Mostre o intervalo de confiança, que conta mais.', 'It did not pass at the 5% level. Write the exact value and say there was not enough evidence. Do not write “almost significant” or change the limit after seeing the number. Show the confidence interval, which tells more.'),
      q('Por que 0,05?', 'Why 0.05?', 'É um costume, e não uma lei. Aceitar 5% quer dizer que, quando não há efeito nenhum, o teste ainda se engana em cerca de 5 de cada 100 vezes. Áreas em que o erro custa caro usam 1%.', 'It is a custom, not a law. Accepting 5% means that, when there is no effect at all, the test is still wrong about 5 times in 100. Fields where errors are costly use 1%.'),
    ],
    see: corp(['ver o valor-p de cada seta', 'see the p value of each arrow'], 'boot-paths', ['Procure a coluna do valor-p. As linhas abaixo de 0,05 são os efeitos que o acaso explica mal. Depois olhe o coeficiente, para saber o tamanho deles.', 'Look for the p value column. The rows below 0.05 are the effects chance explains poorly. Then look at the coefficient to know their size.'], { run: 'model:bootstrap' }),
  },
  valort: {
    ask: ['O que é valor t?', 'What is a t value?'],
    plain: ['É o efeito dividido pela dúvida. Um efeito de 0,30 com dúvida de 0,05 é seis vezes maior que a dúvida: dá para confiar. O mesmo 0,30 com dúvida de 0,25 mal passa dela. Acima de 1,96, em geral, é significativo a 5%.', 'It is the effect divided by the doubt. An effect of 0.30 with a doubt of 0.05 is six times larger than the doubt: you can trust it. The same 0.30 with a doubt of 0.25 barely exceeds it. Above 1.96, in general, it is significant at 5%.'],
    base: ['valorp', 'bootstrap'],
    doubts: [q('O que é erro-padrão?', 'What is the standard error?', 'É o tamanho da dúvida: quanto o efeito mudaria se você sorteasse outra amostra. No bootstrapping, sai da variação entre os sorteios. Com mais respostas, em geral ele diminui.', 'It is the size of the doubt: how much the effect would change if you drew another sample. In bootstrapping, it comes from the variation among the draws. With more answers, it usually shrinks.')],
    see: corp(['ver o valor t', 'see the t value'], 'boot-paths', ['Na coluna do t, procure valores acima de 1,96. Compare com a do valor-p na mesma linha: as duas dizem quase sempre a mesma coisa.', 'In the t column, look for values above 1.96. Compare with the p value in the same row: the two almost always say the same thing.'], { run: 'model:bootstrap' }),
  },
  ic: {
    ask: ['O que é intervalo de confiança?', 'What is a confidence interval?'],
    plain: ['É como dizer “chego entre 8h10 e 8h30” em vez de “chego às 8h20”. O número sozinho parece exato; a faixa mostra a margem. Faixa estreita, boa precisão; faixa larga, muita dúvida. Se ela inclui o zero, o efeito pode não existir.', 'It is like saying “I will arrive between 8:10 and 8:30” instead of “I will arrive at 8:20”. The number alone looks exact; the range shows the margin. A narrow range means good precision; a wide one, a lot of doubt. If it includes zero, the effect may not exist.'],
    base: ['valorp', 'bootstrap'],
    doubts: [
      q('O que o 95% quer dizer?', 'What does the 95% mean?', 'Se a pesquisa fosse repetida muitas vezes, cada vez com a sua faixa, cerca de 95 de cada 100 faixas conteriam o valor verdadeiro. A sua é uma delas.', 'If the study were repeated many times, each with its own range, about 95 out of 100 ranges would contain the true value. Yours is one of them.'),
      q('O intervalo e o valor-p discordam: qual vale?', 'The interval and the p value disagree: which one counts?', 'Acontece perto do limite, porque são contas diferentes. Nos efeitos indiretos, siga o intervalo. Nos outros, relate os dois e não conclua com força em um resultado de fronteira.', 'It happens near the limit, because they are different calculations. For indirect effects, follow the interval. For the others, report both and do not draw strong conclusions from a borderline result.'),
    ],
    see: corp(['ver os intervalos', 'see the intervals'], 'boot-paths', ['Veja as duas pontas do intervalo em cada linha. Se as duas têm o mesmo sinal, o zero está fora e o efeito é significativo.', 'See the two ends of the interval in each row. If both have the same sign, zero is outside and the effect is significant.'], { run: 'model:bootstrap' }),
  },
  r2: {
    ask: ['O que é R²?', 'What is R²?'],
    plain: ['Por que uns clientes são mais leais que outros? O R² diz que parte dessa diferença o seu modelo consegue explicar. Com 0,56, ele explica 56%. Os outros 44% vêm de coisas que você não mediu: preço, costume, um dia ruim.', 'Why are some customers more loyal than others? R² tells what part of that difference your model can explain. With 0.56, it explains 56%. The other 44% comes from things you did not measure: price, habit, a bad day.'],
    base: ['caminho', 'constructo'],
    doubts: [
      q('R² baixo é ruim?', 'Is a low R² bad?', 'Nem sempre. Comportamento humano tem muitas causas, e 0,10 pode bastar em alguns temas. Compare com estudos parecidos. Um R² baixo ainda pode trazer um efeito importante; ele só não conta a história toda.', 'Not always. Human behavior has many causes, and 0.10 may be enough in some topics. Compare with similar studies. A low R² can still bring an important effect; it just does not tell the whole story.'),
      q('Por que alguns conceitos não têm R²?', 'Why do some concepts have no R²?', 'Só tem R² o conceito que recebe seta, porque só ele é explicado por outros. Os que apenas enviam setas são o ponto de partida do modelo.', 'Only a concept that receives an arrow has an R², because only it is explained by others. Those that only send arrows are the starting point of the model.'),
      q('Posso pôr mais setas para ele subir?', 'Can I add arrows to make it rise?', 'Ele sobe com qualquer seta, mesmo inútil. Ponha só setas com motivo na teoria e acompanhe o R² ajustado, que desconta as que não ajudam.', 'It rises with any arrow, even a useless one. Add only arrows with a reason in theory and follow the adjusted R², which discounts those that do not help.'),
    ],
    see: corp(['calcular o R²', 'calculate R²'], 'r2', ['Há um R² para cada conceito que recebe setas. Veja o de CUSL, a lealdade, que é o resultado final do modelo, e leia como porcentagem.', 'There is an R² for each concept that receives arrows. See that of CUSL, loyalty, the final outcome of the model, and read it as a percentage.']),
  },
  r2aj: {
    ask: ['O que é R² ajustado?', 'What is adjusted R²?'],
    plain: ['O R² comum é generoso: sobe toda vez que você põe mais uma explicação, até uma inútil. O ajustado cobra uma taxa por explicação. Só sobe se ela valer o preço.', 'The ordinary R² is generous: it rises every time you add another explanation, even a useless one. The adjusted one charges a fee per explanation. It rises only if the explanation is worth the price.'],
    base: ['r2'],
    doubts: [q('Qual dos dois eu relato?', 'Which of the two do I report?', 'Os dois, lado a lado. Use o R² para dizer quanto o modelo explica e o ajustado quando comparar modelos com números diferentes de setas.', 'Both, side by side. Use R² to say how much the model explains and the adjusted one when comparing models with different numbers of arrows.')],
    see: corp(['ver o R² ajustado', 'see the adjusted R²'], 'r2', ['Compare as duas colunas em cada linha. Se o ajustado fica bem perto do R², as setas que chegam ali valem a pena.', 'Compare the two columns in each row. If the adjusted one is very close to R², the arrows arriving there are worth it.']),
  },
  f2: {
    ask: ['O que é f²?', 'What is f²?'],
    plain: ['É descobrir a falta que uma explicação faz. Tire um jogador do time e veja quanto o time piora. O f² faz isso com cada seta: tira, calcula de novo e mede a queda. Quanto maior, mais falta ela faz.', 'It means finding out how much an explanation is missed. Take a player out of the team and see how much worse it gets. f² does this with each arrow: it removes it, recalculates and measures the drop. The larger it is, the more it is missed.'],
    base: ['r2', 'caminho'],
    doubts: [
      q('Significativo com f² minúsculo: o que escrevo?', 'Significant with a tiny f²: what do I write?', 'Escreva as duas coisas: o efeito existe, mas é pequeno. Abaixo de 0,02, costuma-se dizer que ele não tem efeito prático no modelo.', 'Write both things: the effect exists, but it is small. Below 0.02, it is usually said to have no practical effect in the model.'),
      q('Qual a diferença para o coeficiente?', 'How is it different from the coefficient?', 'O coeficiente diz quanto o resultado muda quando a causa sobe. O f² diz quanto a explicação piora sem ela. Se duas causas são parecidas, o coeficiente pode ser razoável e o f², baixo: uma cobre a falta da outra.', 'The coefficient tells how much the outcome changes when the cause rises. f² tells how much the explanation gets worse without it. If two causes are alike, the coefficient may be fair and f² low: one covers for the other.'),
    ],
    see: corp(['calcular o f²', 'calculate f²'], 'f2', ['Cada linha é uma seta. Procure o maior f²: é a explicação que mais faria falta. De 0,02 em diante, já é um efeito pequeno; 0,15 é médio e 0,35, grande.', 'Each row is an arrow. Look for the largest f²: it is the explanation that would be missed most. From 0.02 on, it is already a small effect; 0.15 is medium and 0.35 large.']),
  },
  vif: {
    ask: ['O que é VIF?', 'What is VIF?'],
    plain: ['Duas pessoas empurram o mesmo carro, lado a lado, sempre ao mesmo tempo. Como saber quem fez mais força? Não dá. Com explicações que andam sempre juntas acontece o mesmo, e a conta se atrapalha para dividir o mérito. O VIF avisa quando isso ocorre: abaixo de 3, tranquilo; de 5 em diante, problema.', 'Two people push the same car, side by side, always at the same time. How do you know who pushed harder? You cannot. The same happens with explanations that always go together, and the calculation struggles to split the credit. VIF warns when this happens: below 3, fine; from 5 on, a problem.'],
    base: ['correlacao', 'caminho'],
    doubts: [
      q('VIF alto: o que tiro?', 'High VIF: what do I remove?', 'Veja quais explicações dizem quase a mesma coisa. Fique com a mais importante para a teoria, ou junte as duas em uma só. Depois calcule de novo.', 'See which explanations say almost the same thing. Keep the most important one for theory, or merge the two into one. Then calculate again.'),
      q('Há duas tabelas de VIF: qual olho?', 'There are two VIF tables: which do I look at?', 'O das setas diz se os conceitos que explicam o mesmo resultado se repetem: olhe sempre. O das perguntas só decide algo nos conceitos formativos, em que cada pergunta é um ingrediente.', 'The one for the arrows tells whether the concepts explaining the same outcome repeat each other: always look at it. The one for the questions only matters for formative concepts, where each question is an ingredient.'),
    ],
    see: corp(['calcular o VIF', 'calculate the VIF'], 'vif', ['Procure o maior número. Abaixo de 3, as explicações não se atrapalham. De 3 a 5, fique atento; de 5 em diante, não leia o coeficiente antes de resolver.', 'Look for the largest number. Below 3, the explanations do not get in each other’s way. From 3 to 5, keep an eye on it; from 5 on, do not read the coefficient before solving it.']),
  },
  indireto: {
    ask: ['O que é efeito indireto?', 'What is an indirect effect?'],
    plain: ['É o efeito que faz escala. A simpatia da empresa aumenta a satisfação, e a satisfação aumenta a lealdade. Parte do efeito da simpatia chega à lealdade passando pela satisfação, como um recado levado por um amigo.', 'It is an effect with a stopover. The company’s likeability raises satisfaction, and satisfaction raises loyalty. Part of the effect of likeability reaches loyalty by passing through satisfaction, like a message carried by a friend.'],
    base: ['caminho', 'mediacao'],
    doubts: [q('Por que ele é tão pequeno?', 'Why is it so small?', 'Porque é o produto de dois números menores que 1. Com 0,40 e 0,50, o indireto é 0,20. Não compare com as setas diretas: compare com outros efeitos indiretos e veja se o intervalo deixa o zero de fora.', 'Because it is the product of two numbers below 1. With 0.40 and 0.50, the indirect effect is 0.20. Do not compare it with direct arrows: compare it with other indirect effects and see whether the interval leaves zero out.')],
    see: corp(['calcular os efeitos indiretos', 'calculate the indirect effects'], 'boot-indirect', ['Cada linha é um trajeto com uma parada no meio. Veja se as duas pontas do intervalo têm o mesmo sinal: aí o efeito que passa pelo meio é significativo.', 'Each row is a route with a stop in the middle. See whether the two ends of the interval have the same sign: then the effect passing through the middle is significant.'], { run: 'model:bootstrap' }),
  },
  total: {
    ask: ['O que é efeito total?', 'What is the total effect?'],
    plain: ['É somar todos os caminhos. Uma notícia chega a você pelo jornal e também por um amigo: o total é o que chegou pelos dois. Aqui, soma-se o que vai direto com o que passa por outros conceitos.', 'It means adding up all the routes. News reaches you through the newspaper and also through a friend: the total is what came through both. Here, what goes straight is added to what passes through other concepts.'],
    base: ['caminho', 'indireto'],
    doubts: [q('Quando olho o total e não o direto?', 'When do I look at the total instead of the direct effect?', 'Quando quer saber quanto uma causa importa no fim das contas, por exemplo para decidir onde investir. O direto sozinho pode ser pequeno e esconder uma causa que age por meio de outras.', 'When you want to know how much a cause matters in the end, for example to decide where to invest. The direct effect alone may be small and hide a cause that acts through others.')],
    see: corp(['calcular os efeitos totais', 'calculate the total effects'], 'totals', ['Leia a coluna do resultado final, CUSL. Ela mostra quanto cada conceito pesa na lealdade, somando o que vai direto e o que passa pela satisfação.', 'Read the column of the final outcome, CUSL. It shows how much each concept weighs on loyalty, adding what goes straight and what passes through satisfaction.']),
  },
  mediacao: {
    ask: ['O que é mediação?', 'What is mediation?'],
    plain: ['É responder ao “por quê?”. Exercício melhora o humor. Por quê? Porque a pessoa dorme melhor, e quem dorme melhor fica de bom humor. O sono é o mediador: o meio pelo qual o efeito acontece.', 'It answers the “why?”. Exercise improves mood. Why? Because the person sleeps better, and those who sleep better are in a good mood. Sleep is the mediator: the means by which the effect happens.'],
    base: ['indireto', 'caminho', 'moderacao'],
    doubts: [
      q('Total ou parcial: o que é isso?', 'Full or partial: what is that?', 'Se o efeito passa todo pelo meio, e a seta direta perde a força, chama-se total. Se uma parte passa pelo meio e outra vai direto, chama-se parcial. Hoje se prefere dizer de que tipo é: só indireta, complementar (mesmo sentido) ou competitiva (sentidos contrários).', 'If the whole effect passes through the middle and the direct arrow loses its strength, it is called full. If part passes through the middle and part goes straight, it is called partial. Today it is preferred to name the type: indirect-only, complementary (same direction) or competitive (opposite directions).'),
      q('O efeito direto não deu significativo: ainda há mediação?', 'The direct effect was not significant: is there still mediation?', 'Sim, se o indireto for significativo. É o caso da mediação só indireta, a que mais combina com a ideia de “passa por aqui”. Não é preciso que o efeito direto exista antes.', 'Yes, if the indirect one is significant. That is indirect-only mediation, the one that best matches the idea of “it goes through here”. The direct effect does not have to exist first.'),
      q('O que é VAF?', 'What is VAF?', 'É a parte do efeito total que passa pelo meio, em porcentagem. Ajuda a ter uma noção, mas não decide se há mediação: quem decide é o intervalo do efeito indireto. Com efeitos de sinais contrários, ele perde o sentido.', 'It is the part of the total effect that passes through the middle, as a percentage. It helps to get a sense, but it does not decide whether there is mediation: the interval of the indirect effect does. With effects of opposite signs, it loses its meaning.'),
    ],
    see: corp(['testar a mediação', 'test mediation'], 'mediation', ['Aqui a pergunta é se a satisfação leva o efeito da reputação até a lealdade. Veja primeiro o efeito indireto de cada linha e depois a conclusão, que diz o tipo de mediação.', 'Here the question is whether satisfaction carries the effect of reputation to loyalty. First see the indirect effect in each row and then the conclusion, which names the type of mediation.'], { run: 'model:bootstrap' }),
  },
  pcm: {
    ask: ['O que é a contribuição do mediador (PCM)?', 'What is the mediator’s contribution (PCM)?'],
    plain: ['Você já viu que o efeito passa pelo meio. Agora a pergunta é prática: saber do meio ajuda a acertar o resultado de gente nova? É como saber que uma rua fica no caminho e depois conferir se passar por ela ajuda mesmo a chegar.', 'You have already seen that the effect passes through the middle. Now the question is practical: does knowing the middle help get the outcome right for new people? It is like knowing a street is on the way and then checking whether taking it really helps you arrive.'],
    base: ['mediacao', 'plspredict'],
    doubts: [q('Mediação significativa, mas contribuição baixa: e agora?', 'Significant mediation but a low contribution: what now?', 'As duas coisas podem ser verdade. O mediador ajuda a entender por que o efeito acontece, mas acrescenta pouco para prever. Escreva assim e não prometa predição.', 'Both can be true. The mediator helps understand why the effect happens but adds little to prediction. Write it that way and do not promise prediction.')],
    see: corp(['medir a contribuição do mediador', 'measure the mediator’s contribution'], 'pcm', ['Veja se incluir a satisfação no meio do caminho diminui o erro de previsão da lealdade. Quanto maior a contribuição, mais útil o mediador para prever.', 'See whether including satisfaction on the way reduces the error in predicting loyalty. The larger the contribution, the more useful the mediator is for prediction.'], { run: 'model:pcm' }),
  },
  moderacao: {
    ask: ['O que é moderação?', 'What is moderation?'],
    plain: ['É responder “depende de quê?”. Café tira o sono? Depende do costume: em quem toma todo dia, tira menos. O costume é o moderador, porque muda a força do efeito. Mediação é o porquê; moderação é o depende.', 'It answers “it depends on what?”. Does coffee keep you awake? It depends on habit: for those who drink it every day, less so. Habit is the moderator, because it changes the strength of the effect. Mediation is the why; moderation is the it depends.'],
    base: ['caminho', 'mediacao'],
    doubts: [
      q('Como leio o gráfico das retas?', 'How do I read the plot with the lines?', 'Cada reta mostra o efeito para um tipo de pessoa: quem tem o moderador baixo, médio e alto. Retas com inclinações diferentes: o efeito muda. Retas paralelas: não há moderação.', 'Each line shows the effect for one type of person: those with a low, medium and high moderator. Lines with different slopes: the effect changes. Parallel lines: there is no moderation.'),
      q('O que é −1 DP e +1 DP?', 'What are −1 SD and +1 SD?', 'DP é desvio-padrão, a distância típica até a média. −1 DP é quem está abaixo da média por essa distância, e +1 DP, acima. São só dois pontos de referência: “baixo” e “alto”.', 'SD is the standard deviation, the typical distance to the mean. −1 SD is someone below the mean by that distance, and +1 SD above it. They are just two reference points: “low” and “high”.'),
      q('O efeito é pequeno: vale a pena relatar?', 'The effect is small: is it worth reporting?', 'Sim. Moderação costuma ser pequena. Por isso os limites do f² dela são menores: 0,005 já é pequeno, 0,01 é médio e 0,025 é grande.', 'Yes. Moderation is usually small. That is why its f² limits are lower: 0.005 is already small, 0.01 is medium and 0.025 is large.'),
    ],
    see: corp(['testar uma moderação', 'test a moderation'], 'moderation', ['A pergunta aqui: o custo de trocar de empresa (SC) muda o efeito da satisfação na lealdade? Veja primeiro as retas do gráfico e depois o efeito de interação, na tabela.', 'The question here: does the cost of switching (SC) change the effect of satisfaction on loyalty? First see the lines in the plot and then the interaction effect in the table.'], { model: 3, run: 'model:bootstrap' }),
  },
  plspredict: {
    ask: ['O que é PLSpredict?', 'What is PLSpredict?'],
    plain: ['É esconder uma parte das respostas e pedir ao modelo que adivinhe. É como estudar com nove provas antigas e testar o que aprendeu na décima. Se ele acerta quem nunca viu, serve para prever; se só acerta quem já conhecia, decorou.', 'It means hiding part of the answers and asking the model to guess. It is like studying with nine old exams and testing what you learned on the tenth. If it gets right people it has never seen, it can predict; if it only gets right those it already knew, it memorized.'],
    base: ['r2', 'q2predict'],
    doubts: [
      q('Explicar e prever não são a mesma coisa?', 'Are explaining and predicting not the same?', 'Não. O R² diz quanto o modelo explica das pessoas que ele já viu. O PLSpredict diz como ele se sai com pessoas novas. Um modelo pode explicar bem e prever mal.', 'No. R² tells how much the model explains of people it has already seen. PLSpredict tells how it does with new people. A model can explain well and predict poorly.'),
      q('O que são RMSE e LM?', 'What are RMSE and LM?', 'RMSE é o tamanho médio do erro: quanto menor, melhor. LM é o modelo linear, um concorrente simples que usa as perguntas direto, sem a sua teoria. Se o PLS erra menos que o LM, a teoria ajudou a prever.', 'RMSE is the average size of the error: the smaller, the better. LM is the linear model, a simple competitor that uses the questions directly, without your theory. If PLS errs less than the LM, the theory helped predict.'),
      q('O modelo previu mal: invalida tudo?', 'The model predicted poorly: does that invalidate everything?', 'Não. Ele ainda pode explicar as relações. Só não escreva que ele prevê. Se prever é o objetivo, veja se faltam causas importantes ou se há perguntas fracas.', 'No. It can still explain the relationships. Just do not write that it predicts. If prediction is the goal, see whether important causes are missing or some questions are weak.'),
    ],
    see: corp(['testar a previsão', 'test the prediction'], 'predict-items', ['Veja primeiro se o Q²predict é maior que zero. Depois compare o erro do PLS com o do modelo linear em cada pergunta: quanto mais vezes o PLS erra menos, melhor ele prevê.', 'First see whether Q²predict is above zero. Then compare the PLS error with that of the linear model for each question: the more often PLS errs less, the better it predicts.'], { run: 'model:predict' }),
  },
  q2predict: {
    ask: ['O que é Q²predict?', 'What is Q²predict?'],
    plain: ['É a primeira prova do modelo: ele acerta melhor do que quem chuta a média? Se a nota média da turma é 7, qualquer um pode chutar 7 para todos. O modelo precisa errar menos que esse chute. Acima de zero, ele consegue.', 'It is the first exam of the model: does it do better than someone who guesses the mean? If the class average is 7, anyone can guess 7 for everybody. The model must err less than that guess. Above zero, it does.'],
    base: ['plspredict'],
    doubts: [q('Existe um valor bom?', 'Is there a good value?', 'O que se exige é ser maior que zero. Quanto maior, menos ele erra em relação à média, mas não há faixa única de “bom”. O passo seguinte é comparar com o modelo linear.', 'What is required is being above zero. The larger it is, the less it errs compared with the mean, but there is no single “good” range. The next step is comparing with the linear model.')],
    see: corp(['calcular o Q²predict', 'calculate Q²predict'], 'predict-items', ['Olhe a coluna do Q²predict. Todo número acima de zero quer dizer que o modelo acertou melhor do que chutar a média.', 'Look at the Q²predict column. Every number above zero means the model did better than guessing the mean.'], { run: 'model:predict' }),
  },
  q2: {
    ask: ['O que é Q²?', 'What is Q²?'],
    plain: ['É um jeito mais antigo de perguntar se o modelo acerta melhor do que chutar a média. Ele apaga respostas salteadas e tenta reconstruí-las. Hoje se prefere o Q²predict, que testa com pessoas que o modelo nunca viu.', 'It is an older way of asking whether the model does better than guessing the mean. It erases scattered answers and tries to rebuild them. Today Q²predict is preferred, because it tests with people the model has never seen.'],
    base: ['r2', 'q2predict'],
    doubts: [q('O revisor pediu o Q²: o que faço?', 'The reviewer asked for Q²: what do I do?', 'Informe o valor, que deve ser maior que zero, e acrescente o PLSpredict, explicando que é a recomendação atual.', 'Report the value, which should be above zero, and add PLSpredict, explaining that it is the current recommendation.')],
    see: corp(['ver o Q²', 'see Q²'], 'r2', ['O Q² fica na tabela abaixo da do R². O que importa é ser maior que zero.', 'Q² is in the table below the R² one. What matters is being above zero.'], { table: 1 }),
  },
  cvpat: {
    ask: ['O que é CVPAT?', 'What is CVPAT?'],
    plain: ['Dois amigos fazem previsões. Um acertou um pouco mais. Foi talento ou sorte? O CVPAT responde isso para o modelo: ele erra menos que um concorrente simples, e a diferença é grande demais para ser sorte?', 'Two friends make predictions. One got slightly more right. Was it talent or luck? CVPAT answers that for the model: does it err less than a simple competitor, and is the difference too large to be luck?'],
    base: ['plspredict', 'valorp'],
    doubts: [q('Venceu a média e perdeu do modelo linear: é ruim?', 'It beat the mean and lost to the linear model: is that bad?', 'Ele cumpre o mínimo, que é vencer a média. Perder do modelo linear quer dizer que a previsão ainda pode melhorar. Relate os dois resultados.', 'It meets the minimum, which is beating the mean. Losing to the linear model means prediction can still improve. Report both results.')],
    see: corp(['rodar o CVPAT', 'run CVPAT'], 'predict-items', ['O CVPAT vem na segunda tabela. Veja o valor-p de cada comparação: abaixo de 0,05, a diferença entre o modelo e o concorrente não parece sorte.', 'CVPAT is in the second table. See the p value of each comparison: below 0.05, the difference between the model and its competitor does not look like luck.'], { run: 'model:predict', table: 1 }),
  },
  srmr: {
    ask: ['O que é SRMR?', 'What is SRMR?'],
    plain: ['Você desenhou o mapa de uma cidade. O SRMR diz quanto o mapa se afasta das ruas de verdade. Zero é um mapa perfeito. Até 0,08, costuma-se aceitar.', 'You drew the map of a city. SRMR tells how far the map is from the real streets. Zero is a perfect map. Up to 0.08 is usually accepted.'],
    base: ['correlacao', 'pls'],
    doubts: [
      q('Preciso informar o ajuste no PLS-SEM?', 'Do I need to report fit in PLS-SEM?', 'Não é obrigatório. No PLS-SEM, a avaliação se apoia na qualidade da medida, no que o modelo explica e no que ele prevê. Informe o SRMR se a revista ou o revisor pedir, e diga que é complementar.', 'It is not mandatory. In PLS-SEM, assessment rests on the quality of the measurement, on what the model explains and on what it predicts. Report SRMR if the journal or the reviewer asks, and say it is complementary.'),
      q('Passou de 0,08: o modelo não presta?', 'It went over 0.08: is the model useless?', 'Não por isso. É um sinal para conferir se falta uma seta com apoio na teoria ou se alguma pergunta está no conceito errado. Não mude o modelo só para baixar o número.', 'Not because of that. It is a sign to check whether an arrow backed by theory is missing or a question is in the wrong concept. Do not change the model just to lower the number.'),
    ],
    see: corp(['calcular o SRMR', 'calculate SRMR'], 'fit', ['Procure o SRMR. Até 0,08, o modelo reproduz bem as ligações que existem nos dados.', 'Look for SRMR. Up to 0.08, the model reproduces well the links found in the data.']),
  },
  nfi: {
    ask: ['O que é NFI?', 'What is NFI?'],
    plain: ['É comparar o seu mapa com uma folha em branco. Quanto o seu mapa é melhor do que não ter mapa nenhum? Perto de 1, muito melhor. Como qualquer mapa bate uma folha em branco, essa nota ajuda pouco.', 'It compares your map with a blank sheet. How much better is your map than having none? Close to 1, much better. Since any map beats a blank sheet, this score helps little.'],
    base: ['srmr'],
    doubts: [q('Ficou abaixo de 0,90: preciso me preocupar?', 'It was below 0.90: should I worry?', 'Pouco, no PLS-SEM. Olhe antes o SRMR, a qualidade das medidas e o que o modelo prevê. Se alguém pedir o NFI, informe e explique isso.', 'Little, in PLS-SEM. Look first at SRMR, the quality of the measures and what the model predicts. If someone asks for NFI, report it and explain this.')],
    see: corp(['ver o NFI', 'see NFI'], 'fit', ['O NFI fica na tabela das outras medidas de ajuste. Perto de 1 é melhor, e 0,90 é a referência usual.', 'NFI is in the table of other fit measures. Close to 1 is better, and 0.90 is the usual reference.'], { table: 1 }),
  },
  ajusteexato: {
    ask: ['O que é o teste de ajuste exato?', 'What is the exact fit test?'],
    plain: ['O seu mapa nunca será igual à cidade. A pergunta é se a diferença é pequena o bastante para ser só tremor da mão. O teste sorteia milhares de cidades em que o mapa estaria certo e vê se a sua diferença cabe entre elas.', 'Your map will never match the city exactly. The question is whether the difference is small enough to be just a shaky hand. The test draws thousands of cities in which the map would be right and sees whether your difference fits among them.'],
    base: ['srmr', 'bootstrap'],
    doubts: [q('O modelo foi rejeitado: e agora?', 'The model was rejected: what now?', 'Com muitas respostas, até diferenças pequenas rejeitam o modelo. Veja se falta uma seta com apoio na teoria. Se o seu objetivo é prever, este teste pesa pouco.', 'With many answers, even small differences reject the model. See whether an arrow backed by theory is missing. If your goal is to predict, this test matters little.')],
    see: corp(['testar o ajuste', 'test the fit'], 'exact-fit', ['Compare o valor do seu modelo com o limite de 95%. Abaixo do limite, a diferença pode ser só acaso.', 'Compare the value of your model with the 95% limit. Below the limit, the difference may be just chance.'], { run: 'model:exactFit' }),
  },
  ipma: {
    ask: ['O que é o mapa de importância e desempenho?', 'What is the importance-performance map?'],
    plain: ['Você tem dinheiro para melhorar uma coisa só. Escolhe a que mais pesa no resultado e está com nota baixa. O mapa mostra isso: para a direita, o que pesa mais; para cima, o que já vai bem. O canto de baixo, à direita, é onde vale agir primeiro.', 'You have money to improve only one thing. You choose the one that weighs most on the outcome and has a low score. The map shows this: to the right, what weighs more; up, what already does well. The bottom right corner is where to act first.'],
    base: ['total', 'caminho'],
    doubts: [
      q('O que são os quatro cantos?', 'What are the four corners?', 'Embaixo à direita: pesa muito e vai mal, comece por aqui. Em cima à direita: pesa muito e vai bem, mantenha. Embaixo à esquerda: pesa pouco e vai mal, pode esperar. Em cima à esquerda: pesa pouco e vai bem, talvez haja esforço demais ali.', 'Bottom right: weighs a lot and does poorly, start here. Top right: weighs a lot and does well, keep it. Bottom left: weighs little and does poorly, it can wait. Top left: weighs little and does well, perhaps there is too much effort there.'),
      q('De onde sai o desempenho?', 'Where does performance come from?', 'Das próprias respostas: a nota média de cada conceito, posta em uma escala de 0 a 100. 70 quer dizer que as pessoas deram, em média, 70% do caminho entre a pior e a melhor nota.', 'From the answers themselves: the mean score of each concept, put on a scale from 0 to 100. 70 means that, on average, people scored 70% of the way between the worst and the best score.'),
    ],
    see: corp(['montar o mapa', 'build the map'], 'ipma', ['Procure o ponto mais à direita e mais embaixo. É o conceito que mais pesa na lealdade e ainda tem espaço para melhorar.', 'Look for the point farthest to the right and lowest. It is the concept that weighs most on loyalty and still has room to improve.']),
  },
  controle: {
    ask: ['O que é variável de controle?', 'What is a control variable?'],
    plain: ['Quem lê mais ganha mais? Talvez porque estudou por mais tempo. Para ser justo, compare pessoas com o mesmo estudo. Pôr o estudo como controle é isso: descontar o que também influencia, para ver o que sobra do efeito que interessa.', 'Do people who read more earn more? Perhaps because they studied longer. To be fair, compare people with the same education. Adding education as a control means this: discounting what also has an influence, to see what is left of the effect that matters.'],
    base: ['caminho', 'hipotese'],
    doubts: [q('Quantas variáveis de controle ponho?', 'How many control variables do I add?', 'Só as que têm motivo na teoria ou em estudos anteriores. Pôr tudo o que foi perguntado gasta amostra e confunde a leitura.', 'Only those with a reason in theory or earlier studies. Adding everything that was asked uses up sample and confuses the reading.')],
    see: corp(['ver setas lado a lado', 'see arrows side by side'], 'paths', ['Três setas chegam à lealdade (CUSL). Cada número já desconta as outras duas. Uma variável de controle entraria do mesmo jeito: mais uma seta para o mesmo resultado.', 'Three arrows reach loyalty (CUSL). Each number already discounts the other two. A control variable would enter the same way: one more arrow to the same outcome.']),
  },
  relatorio: {
    ask: ['Como leio o relatório?', 'How do I read the report?'],
    plain: ['Leia como o exame médico: primeiro o resumo, depois o que está marcado. ✓ quer dizer que passou, ! pede atenção e ✕ não atende. Resolva o que é medida antes de olhar as setas. Você não precisa ler todas as tabelas.', 'Read it like a medical test: first the summary, then what is marked. ✓ means it passed, ! asks for attention and ✕ is not met. Solve what concerns measurement before looking at the arrows. You do not need to read every table.'],
    base: ['pls', 'caminho', 'r2'],
    doubts: [
      q('Em que ordem eu leio?', 'In what order do I read it?', '1) Cargas, confiabilidade e AVE. 2) HTMT. 3) VIF. 4) Caminhos e valor-p. 5) R² e f². 6) Predição, se for o objetivo. Se um passo falhar, resolva antes de seguir.', '1) Loadings, reliability and AVE. 2) HTMT. 3) VIF. 4) Paths and p values. 5) R² and f². 6) Prediction, if that is the goal. If a step fails, solve it before going on.'),
      q('Que tabelas vão para o trabalho?', 'Which tables go into the paper?', 'Em geral três: confiabilidade e AVE, HTMT, e os caminhos com valor-p, intervalo e f². O R² pode ir na figura do modelo. O resto fica no apêndice.', 'Usually three: reliability and AVE, HTMT, and the paths with p value, interval and f². R² can go in the model figure. The rest goes in the appendix.'),
    ],
    see: corp(['abrir um relatório pronto', 'open a ready report'], 'summary', ['Comece por aqui. A segunda tabela diz quantos valores atendem a cada critério. Clique, na lista à esquerda, na parte que tiver ! ou ✕.', 'Start here. The second table tells how many values meet each criterion. In the list on the left, click the part marked ! or ✕.']),
  },
}

export const deep: Record<string, Deep> = { ...modelDeep, ...startDeep, ...dataDeep, ...moreDeep, ...specialDeep, ...wideDeep, ...latestDeep, ...toolDeep }
for (const [id, quali] of Object.entries(withInterviews)) deep[id] = { ...deep[id], quali }

/** O exemplo de um assunto. */
export const seeOf = (topic: string): See | undefined => deep[topic]?.see
