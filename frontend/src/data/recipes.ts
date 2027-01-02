import type { AnalysisId } from '../analyses/compute.ts'
import type { Text } from '../i18n.ts'
import type { DataAnalysisId } from '../stats/compute.ts'

/** Os primeiros passos do PLS-SEM, que não estão no catálogo das análises do modelo. */
export type ModelTask = 'pls' | 'formative' | 'moderation' | 'higher' | 'bootstrap' | 'predict' | 'ipma' | 'sample'
/** Análise do modelo ou só com os dados. */
export type Key = `model:${ModelTask | AnalysisId}` | `data:${DataAnalysisId}`
export const idOf = (key: Key) => key.slice(key.indexOf(':') + 1)

/** Uma análise pronta para um exemplo. Colunas, constructos e respostas entram pelo identificador, igual nos dois idiomas. */
export interface Recipe {
  example: string
  /** A pergunta que se responde com estes dados. */
  ask: Text
  /** Colunas de cada lugar da janela, nas análises só com os dados. */
  roles?: Record<string, string[]>
  /** O que muda em relação ao padrão da janela. */
  options?: Record<string, string | number | string[]>
  /** Posição do modelo do exemplo que a análise usa. */
  model?: number
}
const r = (example: string, pt: string, en: string, roles?: Recipe['roles'], more?: Omit<Recipe, 'example' | 'ask' | 'roles'>): Recipe => ({ example, ask: { pt, en }, ...(roles ? { roles } : {}), ...more })
const m = (example: string, pt: string, en: string, model = 0, options?: Recipe['options']): Recipe => ({ example, ask: { pt, en }, model, ...(options ? { options } : {}) })
const seq = (k: string, n: number) => Array.from({ length: n }, (_, i) => `${k}${i + 1}`)
const traits = ['A', 'C', 'E', 'N', 'O'].flatMap((k) => seq(k, 5))

/** Pelo menos dois exemplos, com dados diferentes, para cada análise da ferramenta. */
export const recipes: Record<Key, Recipe[]> = {
  // ------------------------------------------------------- modelo de caminhos
  'model:pls': [
    m('corp', 'Competência e simpatia da empresa explicam a lealdade do cliente?', 'Do a company’s competence and likeability explain customer loyalty?'),
    m('ecsi', 'O que leva à satisfação com a operadora de celular?', 'What leads to satisfaction with the mobile operator?'),
    m('school', 'QI e família explicam as notas depois de descontar as anteriores?', 'Do IQ and family explain the scores beyond the earlier ones?'),
    m('russett', 'Desigualdade e industrialização explicam a instabilidade política?', 'Do inequality and industrialization explain political instability?'),
    m('singers', 'Lidar bem com as emoções aumenta o bem-estar de cantores?', 'Does handling emotions well raise singers’ well-being?'),
    m('campus', 'O que leva à satisfação do estudante, e dela à lealdade?', 'What leads to student satisfaction, and from it to loyalty?'),
    m('aiready', 'O que leva os servidores a querer usar IA?', 'What leads staff to want to use AI?'),
  ],
  'model:formative': [
    m('corp-extended', 'O que forma a boa reputação de uma empresa?', 'What makes up a company’s good reputation?', 1),
    m('influencer', 'O que forma a identificação com um influenciador?', 'What makes up the connection with an influencer?'),
  ],
  'model:moderation': [
    m('influencer', 'O envolvimento com o produto muda o efeito da qualidade percebida?', 'Does product involvement change the effect of perceived quality?'),
    m('corp', 'O custo de trocar de empresa muda o efeito da satisfação na lealdade?', 'Does the cost of switching change the effect of satisfaction on loyalty?', 3),
    m('staff', 'O engajamento muda o efeito da formação na permanência do professor?', 'Does engagement change the effect of training on teacher retention?'),
  ],
  'model:higher': [
    m('corp', 'A reputação, vista como um conceito só, explica a lealdade?', 'Does reputation, seen as a single concept, explain loyalty?', 2),
    m('democracy', 'A industrialização explica a democracia dos dois anos juntos?', 'Does industrialization explain democracy in both years together?', 1),
    m('ailiteracy', 'A literacia em IA, vista como um conceito só, aumenta a aceitação?', 'Does AI literacy, seen as a single concept, raise acceptance?'),
  ],
  'model:bootstrap': [
    m('corp', 'Quais caminhos até a lealdade são significativos?', 'Which paths to loyalty are significant?'),
    m('influencer', 'O que influencia a intenção de compra não é acaso?', 'Is what influences purchase intention more than chance?'),
    m('russett', 'Com só 47 países, os efeitos sobre a instabilidade são significativos?', 'With only 47 countries, are the effects on instability significant?'),
    m('singers', 'A ansiedade de palco e a garra ficam no meio do caminho até o bem-estar?', 'Do stage anxiety and grit stand on the way to well-being?'),
  ],
  'model:predict': [
    m('corp', 'O modelo prevê a lealdade de clientes que ele não viu?', 'Does the model predict the loyalty of customers it has not seen?'),
    m('ecsi', 'O modelo prevê a satisfação de clientes que ele não viu?', 'Does the model predict the satisfaction of customers it has not seen?'),
    m('retention', 'O modelo prevê a permanência de estudantes que ele não viu?', 'Does the model predict the retention of students it has not seen?'),
  ],
  'model:ipma': [
    m('corp', 'Onde a empresa deve melhorar primeiro para ganhar lealdade?', 'Where should the company improve first to gain loyalty?'),
    m('ecsi', 'Onde a operadora deve melhorar primeiro?', 'Where should the operator improve first?'),
  ],
  'model:sample': [
    m('corp', '344 clientes bastam para este modelo?', 'Are 344 customers enough for this model?'),
    m('democracy', '75 países bastam para este modelo?', 'Are 75 countries enough for this model?'),
  ],
  // ----------------------------------------------------- mais análises do modelo
  'model:exactFit': [
    m('corp', 'O modelo de reputação se ajusta aos dados?', 'Does the reputation model fit the data?'),
    m('ecsi', 'O modelo de satisfação se ajusta aos dados?', 'Does the satisfaction model fit the data?'),
  ],
  'model:redundancy': [
    m('corp-extended', 'Os oito itens de qualidade cobrem a qualidade como um todo?', 'Do the eight quality items cover quality as a whole?', 1, { construct: 'QUAL', column: 'qual_global' }),
    m('influencer', 'Os sete itens cobrem a identificação com o influenciador?', 'Do the seven items cover the connection with the influencer?', 0, { construct: 'SIC', column: 'sic_global' }),
  ],
  'model:cta': [
    m('ecsi', 'Imagem e qualidade são mesmo reflexivas?', 'Are image and quality really reflective?'),
    m('influencer', 'Os constructos sobre o influenciador são mesmo reflexivos?', 'Are the constructs about the influencer really reflective?'),
  ],
  'model:copula': [
    m('influencer', 'Algo que não foi medido distorce a intenção de compra?', 'Does something unmeasured distort purchase intention?'),
    m('ecsi', 'Algo que não foi medido distorce a satisfação?', 'Does something unmeasured distort satisfaction?'),
  ],
  'model:pcm': [
    m('corp', 'A satisfação ajuda a prever a lealdade?', 'Does satisfaction help predict loyalty?'),
    m('democracy', 'A democracia de 1960 ajuda a prever a de 1965?', 'Does democracy in 1960 help predict that of 1965?'),
  ],
  'model:pos': [
    m('corp', 'Que divisão dos clientes faz o modelo explicar mais?', 'Which split of the customers makes the model explain more?'),
    m('ecsi', 'Há usuários de celular para quem o modelo funciona de outro jeito?', 'Are there mobile users for whom the model works differently?'),
  ],
  'model:tree': [
    m('corp', 'O plano do cliente ou a operadora muda o modelo?', 'Does the customer’s plan or the provider change the model?'),
    m('influencer', 'O influenciador que a pessoa viu muda o modelo?', 'Does the influencer the person saw change the model?'),
  ],
  'model:fimix': [
    m('corp', 'Há grupos escondidos entre os clientes da empresa?', 'Are there hidden groups among the company’s customers?'),
    m('ecsi', 'Há grupos escondidos entre os usuários de celular?', 'Are there hidden groups among the mobile users?'),
  ],
  'model:curves': [
    m('corp', 'Mais simpatia traz sempre a mesma lealdade a mais?', 'Does more likeability always bring the same extra loyalty?'),
    m('ecsi', 'O efeito da qualidade perde força quando ela já é alta?', 'Does the effect of quality weaken when it is already high?'),
  ],
  'model:models': [
    m('corp', 'O modelo simples prevê tão bem quanto o estendido?', 'Does the simple model predict as well as the extended one?'),
    m('ecsi', 'As reclamações fazem falta no modelo de satisfação?', 'Does the satisfaction model need the complaints?'),
  ],
  'model:nca': [
    m('corp', 'Dá para ter lealdade sem competência ou sem simpatia?', 'Can there be loyalty without competence or without likeability?'),
    m('ecsi', 'O que não pode faltar para o cliente ficar satisfeito?', 'What cannot be missing for the customer to be satisfied?'),
  ],
  'model:qca': [
    m('corp', 'Que combinações de reputação e satisfação levam à lealdade?', 'Which combinations of reputation and satisfaction lead to loyalty?', 0, { outcome: 'CUSL' }),
    m('ecsi', 'Que combinações levam à lealdade à operadora?', 'Which combinations lead to loyalty to the operator?', 0, { outcome: 'Loyalty' }),
  ],
  'model:cbsem': [
    m('democracy', 'O que o CB-SEM, método que Bollen usou, diz sobre a democracia?', 'What does CB-SEM, the method Bollen used, say about democracy?'),
    m('abilities', 'Os nove testes medem mesmo três habilidades?', 'Do the nine tests really measure three abilities?'),
  ],
  'model:plausibility': [
    m('intelligence', 'Os treze testes medem só o que se esperava de cada um?', 'Do the thirteen tests measure only what was expected of each one?', 0, { scope: 'measurement', target: 60 }),
    m('chain', 'A cadeia de efeitos é a melhor explicação, ou há uma parecida?', 'Is the chain of effects the best explanation, or is there a similar one?'),
    m('democracy', 'Falta ou sobra alguma seta entre industrialização e democracia?', 'Is any arrow missing or left over between industrialization and democracy?'),
  ],
  'model:invariance': [
    m('abilities', 'Os testes querem dizer o mesmo nas duas escolas?', 'Do the tests mean the same in the two schools?', 0, { column: 'school', a: 'Grant-White', b: 'Pasteur' }),
    m('corp', 'Os itens querem dizer o mesmo para clientes de plano pré-pago e de contrato?', 'Do the items mean the same for prepaid and contract customers?', 0, { column: 'servicetype', a: '1', b: '2' }),
  ],
  'model:groups': [
    m('corp', 'O modelo muda entre clientes de plano pré-pago e de contrato?', 'Does the model change between prepaid and contract customers?', 0, { column: 'servicetype', a: '1', b: '2' }),
    m('influencer', 'O modelo muda conforme o influenciador que a pessoa viu?', 'Does the model change with the influencer the person saw?', 0, { column: 'influencer_group', a: '0', b: '1' }),
  ],
  'model:nested': [
    m('school', 'A escola muda o efeito do QI e da família nas notas?', 'Does the school change the effect of IQ and family on the scores?', 0, { column: 'sch' }),
    m('teams', 'O efeito da liderança na satisfação muda de uma equipe para outra?', 'Does the effect of leadership on satisfaction change from one team to another?', 0, { column: 'team' }),
  ],
  'model:simulation': [
    m('corp', 'Com quantos clientes cada caminho apareceria?', 'With how many customers would each path show up?'),
    m('democracy', 'Com quantos países cada caminho apareceria?', 'With how many countries would each path show up?'),
  ],

  // --------------------------------------------------------- só com os dados
  'data:describe': [
    r('penguins', 'Quanto pesa cada espécie de pinguim?', 'How much does each penguin species weigh?', { columns: ['bill_len', 'flipper', 'mass'], group: ['species'] }),
    r('sat', 'Como se distribuem as notas nas provas?', 'How are the test scores distributed?', { columns: ['act', 'verbal', 'quant', 'age'], group: [] }),
  ],
  'data:chart': [
    r('penguins', 'O bico cresce com a nadadeira, em cada espécie?', 'Does the bill grow with the flipper, in each species?', { x: ['flipper'], y: ['bill_len'], group: ['species'] }),
    r('sat', 'As notas da prova verbal têm forma de sino?', 'Are the verbal test scores bell-shaped?', { x: ['verbal'], y: [], group: [] }),
  ],
  'data:inspect': [
    r('bfi', 'Há respostas estranhas nas 25 perguntas de personalidade?', 'Are there odd answers in the 25 personality questions?', { columns: traits }),
    r('corp', 'Há respostas estranhas na pesquisa de reputação?', 'Are there odd answers in the reputation survey?', { columns: [...seq('comp_', 3), ...seq('like_', 3), 'cusa', ...seq('cusl_', 3)] }),
  ],
  'data:careless': [
    r('attention', 'Os índices encontram quem respondeu qualquer coisa?', 'Do the indices find who answered anything at all?', { items: Array.from({ length: 15 }, (_, k) => seq(`T${String(k + 1).padStart(2, '0')}_`, 4)).flat(), check: ['careless'] }),
    r('bfi', 'Quem se contradiz nas 25 perguntas de personalidade?', 'Who contradicts themselves in the 25 personality questions?', { items: traits }),
    r('influencer', 'Alguém respondeu a pesquisa sobre influenciadores sem ler?', 'Did anyone answer the influencer survey without reading?', { items: [...seq('sic_', 7), ...seq('pl_', 4), ...seq('pq_', 4), ...seq('pic_', 5), ...seq('pi_', 5)] }),
  ],
  'data:reliability': [
    r('bfi', 'Posso somar as cinco perguntas de neuroticismo?', 'Can I add the five neuroticism questions together?', { items: seq('N', 5) }),
    r('ecsi', 'Posso somar as sete perguntas de qualidade?', 'Can I add the seven quality questions together?', { items: seq('PERQ', 7) }),
    r('reward', 'Posso somar as quatro perguntas sobre emoção com a música?', 'Can I add the four questions about emotion with music?', { items: ['q3', 'q9', 'q14', 'q21'] }),
  ],
  'data:factor': [
    r('bfi', 'As 25 perguntas formam mesmo cinco traços?', 'Do the 25 questions really form five traits?', { items: traits }),
    r('abilities', 'Quantas habilidades há por trás dos nove testes?', 'How many abilities are behind the nine tests?', { items: seq('x', 9) }),
    r('reward', 'O prazer com a música tem mesmo seis partes?', 'Does pleasure from music really have six parts?', { items: seq('q', 24) }),
  ],
  'data:compare': [
    r('penguins', 'As três espécies têm o mesmo peso?', 'Do the three species have the same weight?', { outcomes: ['mass'], group: ['species'], second: [], covariates: [] }),
    r('protest', 'Protestar muda a simpatia pela advogada?', 'Does protesting change the liking of the lawyer?', { outcomes: ['liking'], group: ['protest'], second: [], covariates: [] }),
    r('musicians', 'Quem sofre mais com a ansiedade de palco: orquestra, estudante, autônomo ou amador?', 'Who suffers most from stage anxiety: orchestra, student, freelance or amateur?', { outcomes: ['anxiety'], group: ['work'], second: [], covariates: [] }),
  ],
  'data:reference': [
    r('sat', 'A nota de vocabulário está acima da média nacional de 500?', 'Is the vocabulary score above the national mean of 500?', { columns: ['verbal'] }, { options: { value: 500 } }),
    r('approval', 'Mais da metade aprovava o governo?', 'Did more than half approve of the government?', { columns: ['first'] }, { options: { measure: 'share', value: 50 } }),
  ],
  'data:crosstab': [
    r('titanic', 'A classe da passagem mudou a chance de sobreviver?', 'Did the ticket class change the chance of surviving?', { row: ['class'], column: ['survived'] }),
    r('release', 'Quem recebeu ajuda voltou menos à prisão?', 'Did those who received aid return to prison less?', { row: ['fin'], column: ['arrest'] }),
    r('interviews', 'Quem saiu da universidade fala mais de solidão?', 'Do those who left university talk more about loneliness?', { row: ['status'], column: ['alone'] }),
  ],
  'data:change': [
    r('approval', 'A aprovação do governo caiu entre as duas pesquisas?', 'Did approval of the government fall between the two surveys?', { before: ['first'], after: ['second'] }),
    r('verbal', 'Quem sente vontade de xingar xinga mesmo?', 'Do those who want to curse actually curse?', { before: ['S1WantCurse'], after: ['S1DoCurse'] }),
  ],
  'data:loglinear': [
    r('seniors', 'O uso de álcool, cigarro e maconha se liga dois a dois?', 'Is the use of alcohol, cigarettes and marijuana linked in pairs?', { items: ['alcohol', 'cigarette', 'marijuana'] }),
    r('titanic', 'O sexo pesou do mesmo jeito em todas as classes?', 'Did sex weigh the same in every class?', { items: ['class', 'sex', 'survived'] }),
  ],
  'data:clusters': [
    r('crime', 'Que estados americanos se parecem nos crimes?', 'Which American states are alike in crime?', { items: ['murder', 'assault', 'urban', 'rape'] }, { options: { method: 'ward' } }),
    r('penguins', 'As medidas do corpo formam três grupos de pinguins?', 'Do body measurements form three groups of penguins?', { items: ['bill_len', 'bill_dep', 'flipper', 'mass'] }, { options: { groups: '3' } }),
  ],
  'data:rules': [
    r('titanic', 'Que perguntas separam quem sobreviveu ao Titanic?', 'Which questions separate those who survived the Titanic?', { outcome: ['survived'], predictors: ['sex', 'age', 'class'] }, { options: { size: 'best' } }),
    r('spine', 'Que crianças continuam com a coluna curvada depois da cirurgia?', 'Which children still have a curved spine after surgery?', { outcome: ['kyphosis'], predictors: ['age', 'number', 'start'] }, { options: { size: 'best' } }),
  ],
  'data:neural': [
    r('diabetes', 'A rede prevê o diabetes melhor do que a regressão?', 'Does the network predict diabetes better than regression?', { outcome: ['diabetes'], predictors: ['npreg', 'glu', 'bp', 'skin', 'bmi', 'ped', 'age'] }),
    r('penguins', 'A rede reconhece a espécie pelas medidas do corpo?', 'Does the network recognize the species by body measurements?', { outcome: ['species'], predictors: ['bill_len', 'bill_dep', 'flipper', 'mass'] }),
  ],
  'data:discriminant': [
    r('penguins', 'Que medidas separam as três espécies?', 'Which measures separate the three species?', { group: ['species'], predictors: ['bill_len', 'bill_dep', 'flipper', 'mass'] }),
    r('abilities', 'Que testes separam os alunos das duas escolas?', 'Which tests separate the pupils of the two schools?', { group: ['school'], predictors: seq('x', 9) }),
  ],
  'data:types': [
    r('penguins', 'Sem saber a espécie, quantos tipos de pinguim aparecem?', 'Without knowing the species, how many types of penguin show up?', { items: ['bill_len', 'bill_dep', 'flipper'] }),
    r('verbal', 'Há tipos de pessoas pela forma como reagem com raiva?', 'Are there types of people by how they react with anger?', { items: ['S1DoCurse', 'S1DoScold', 'S1DoShout', 'S2DoCurse', 'S2DoScold', 'S2DoShout'] }, { options: { categorical: ['S1DoCurse', 'S1DoScold', 'S1DoShout', 'S2DoCurse', 'S2DoScold', 'S2DoShout'] } }),
  ],
  'data:causal': [
    r('birth', 'Fumar na gravidez muda o peso do bebê, comparando mães parecidas?', 'Does smoking in pregnancy change the baby’s weight, comparing similar mothers?', { outcome: ['bwt'], treatment: ['smoke'], covariates: ['age', 'lwt', 'race', 'ptl', 'ht', 'ui'] }),
    r('birth', 'E usando todas as mães, com pesos?', 'And using all the mothers, with weights?', { outcome: ['bwt'], treatment: ['smoke'], covariates: ['age', 'lwt', 'race', 'ptl', 'ht', 'ui'] }, { options: { how: 'both' } }),
    r('jobs', 'Fazer o curso reduziu a depressão, comparando pessoas parecidas?', 'Did taking the course reduce depression, comparing similar people?', { outcome: ['depress2'], treatment: ['comply'], covariates: ['age', 'sex', 'educ', 'econ_hard', 'depress1'] }),
  ],
  'data:relate': [
    r('sat', 'As notas das provas andam juntas?', 'Do the test scores move together?', { columns: ['act', 'verbal', 'quant', 'educ', 'age'], controls: [] }),
    r('democracy', 'Países mais industrializados são mais democráticos?', 'Are more industrialized countries more democratic?', { columns: ['x1', 'x2', 'x3', 'y1', 'y2', 'y3', 'y4'], controls: [] }),
    r('taste', 'O gosto musical anda junto com a posição política?', 'Does music taste move together with political position?', { columns: ['conservative', 'country', 'religious', 'reggae', 'jazz', 'funk', 'soul'], controls: [] }),
  ],
  'data:regression': [
    r('sat', 'O que explica a nota geral?', 'What explains the overall score?', { outcome: ['act'], predictors: ['verbal', 'quant'], controls: ['age', 'educ'] }),
    r('titanic', 'O que explica quem sobreviveu ao Titanic?', 'What explains who survived the Titanic?', { outcome: ['survived'], predictors: ['sex', 'age', 'class'], controls: [] }),
    r('candidates', 'Que qualidades de Gore e de Bush explicam o voto?', 'Which qualities of Gore and Bush explain the vote?', { outcome: ['vote'], predictors: ['leadG', 'caresG', 'dishonG', 'leadB', 'caresB', 'dishonB'], controls: ['party'] }),
    r('ukvote', 'Os líderes, a economia e a Europa explicam o voto em três partidos?', 'Do leaders, the economy and Europe explain the vote for three parties?', { outcome: ['vote'], predictors: ['blair', 'hague', 'kennedy', 'economy', 'europe'], controls: ['age', 'sex'] }),
  ],
  'data:special': [
    r('traffic', 'O imposto sobre a cerveja reduz as mortes no trânsito?', 'Does the beer tax reduce traffic deaths?', { outcome: ['deaths'], predictors: ['beertax', 'unemp', 'income'], group: ['state'], time: ['year'] }, { options: { method: 'panel' } }),
    r('women', 'O que leva uma mulher casada a trabalhar fora?', 'What leads a married woman to work outside the home?', { outcome: ['works'], predictors: ['education', 'experience', 'age', 'youngkids', 'other'] }, { options: { method: 'binary' } }),
    r('school', 'O que explica a nota, sabendo que colegas de escola se parecem?', 'What explains the score, knowing that schoolmates are alike?', { outcome: ['lpo'], predictors: ['iqv', 'ses'], group: ['sch'] }, { options: { method: 'cluster' } }),
    r('women', 'Estudar mais aumenta o salário, ou quem ganha mais já estudaria de todo jeito?', 'Does more education raise the wage, or would those who earn more study anyway?', { outcome: ['lwage'], endogenous: ['education'], instruments: ['meducation', 'feducation'], controls: ['experience'] }, { options: { method: 'instrument' } }),
    r('women', 'O que explica as horas de trabalho, se quase metade tem zero?', 'What explains the hours of work, if almost half have zero?', { outcome: ['hours'], predictors: ['education', 'experience', 'age', 'youngkids', 'other'] }, { options: { method: 'limit' } }),
    r('women', 'O estudo pesa mais para quem ganha pouco ou para quem ganha muito?', 'Does education weigh more for those who earn little or a lot?', { outcome: ['wage'], predictors: ['education', 'experience', 'city'] }, { options: { method: 'quantile' } }),
    r('women', 'O que explica o salário, se só quem trabalha tem um?', 'What explains the wage, if only those who work have one?', { outcome: ['lwage'], predictors: ['education', 'experience'], select: ['age', 'youngkids', 'oldkids', 'other'] }, { options: { method: 'selection' } }),
    r('senate', 'Ganhar por pouco hoje aumenta os votos na eleição seguinte?', 'Does a narrow win today raise the votes in the next election?', { outcome: ['vote'], running: ['margin'], steady: ['before', 'population'] }, { options: { method: 'cutoff', cut: 0 } }),
    r('articles', 'O que leva a publicar mais artigos, e o que leva a não publicar nenhum?', 'What leads to publishing more articles, and what leads to publishing none?', { outcome: ['art'], predictors: ['sex', 'married', 'kids', 'prestige', 'mentor'] }, { options: { method: 'zeros' } }),
    r('trips', 'O que pesa na escolha entre avião, trem, ônibus e carro?', 'What weighs in the choice between plane, train, coach and car?', { outcome: ['chosen'], predictors: ['mode', 'wait', 'travel', 'cost'], group: ['traveler'] }, { options: { method: 'matched' } }),
    r('otitis', 'O remédio diminui a chance de a criança ter a bactéria?', 'Does the drug lower the odds of the child having the bacteria?', { outcome: ['bacteria'], predictors: ['week', 'drug'], group: ['child'] }, { options: { method: 'mixed' } }),
    r('districts', 'O que explica a parte dos alunos com almoço gratuito?', 'What explains the share of pupils with a free lunch?', { outcome: ['lunch'], predictors: ['income', 'english', 'ratio'] }, { options: { method: 'share' } }),
    r('professors', 'Em quantos por cento o salário muda com o cargo e a área?', 'By what percentage does the salary change with rank and field?', { outcome: ['salary'], predictors: ['rank', 'field', 'service', 'sex'] }, { options: { method: 'positive' } }),
    r('firms', 'Quem empregou mais num ano emprega mais no seguinte?', 'Do those who employed more one year employ more the next?', { outcome: ['lemp'], predictors: ['lwage', 'lcapital', 'loutput'], group: ['firm'], moment: ['year'] }, { options: { method: 'dynamic' } }),
  ],
  'data:survey': [
    r('health', 'Que parte da população tem colesterol alto, em cada faixa de idade?', 'What share of the population has high cholesterol, in each age group?', { outcome: ['cholesterol'], group: ['age'], weight: ['weight'], strata: ['stratum'], cluster: ['cluster'] }, { options: { ask: 'mean' } }),
    r('schools', 'Qual é a nota média das escolas do estado inteiro?', 'What is the mean score of the schools of the entire state?', { outcome: ['score'], group: ['level'], weight: ['weight'], strata: ['level'], population: ['existing'] }, { options: { ask: 'mean' } }),
    r('health', 'Idade e sexo explicam o colesterol alto na população?', 'Do age and sex explain high cholesterol in the population?', { outcome: ['cholesterol'], predictors: ['age', 'sex'], weight: ['weight'], strata: ['stratum'], cluster: ['cluster'] }, { options: { ask: 'model' } }),
  ],
  'data:risk': [
    r('birth', 'Mães que fumam têm mais bebês com baixo peso?', 'Do mothers who smoke have more low-weight babies?', { exposure: ['smoke'], event: ['low'], strata: ['race'] }),
    r('titanic', 'As mulheres tiveram mais chance de sobreviver, em cada classe?', 'Did women have a better chance of surviving, in each class?', { exposure: ['sex'], event: ['survived'], strata: ['class'] }, { options: { side: 'first' } }),
    r('release', 'A ajuda em dinheiro reduziu a volta à prisão, contando o tempo solto?', 'Did financial aid reduce the return to prison, counting the time free?', { exposure: ['fin'], event: ['arrest'], time: ['week'] }),
  ],
  'data:lasso': [
    r('cars', 'De nove características, quais bastam para prever o consumo do carro?', 'Out of nine features, which are enough to predict the car’s fuel consumption?', { outcome: ['kml'], predictors: ['cylinders', 'engine', 'power', 'axle', 'weight', 'sprint', 'manual', 'gears', 'carbs'] }),
    r('diabetes', 'Que exames bastam para apontar quem tem diabetes?', 'Which exams are enough to point to who has diabetes?', { outcome: ['diabetes'], predictors: ['npreg', 'glu', 'bp', 'skin', 'bmi', 'ped', 'age'] }, { options: { size: 'best' } }),
  ],
  'data:forest': [
    r('penguins', 'As medidas do corpo revelam a espécie do pinguim?', 'Do body measurements reveal the penguin’s species?', { outcome: ['species'], predictors: ['bill_len', 'bill_dep', 'flipper', 'mass', 'sex'] }),
    r('districts', 'O que mais pesa na nota de leitura das escolas?', 'What weighs most on the reading score of the schools?', { outcome: ['read'], predictors: ['lunch', 'income', 'english', 'ratio', 'expenditure', 'students'] }),
  ],
  'data:mapping': [
    r('tea', 'Que hábitos de tomar chá andam juntos?', 'Which tea-drinking habits go together?', { items: ['kind', 'added', 'sugar', 'format', 'place', 'often', 'age'] }),
    r('cities', 'As distâncias por estrada redesenham o mapa da Europa?', 'Do road distances redraw the map of Europe?', { numbers: ['Athens', 'Barcelona', 'Brussels', 'Calais', 'Cherbourg', 'Cologne', 'Copenhagen', 'Geneva', 'Gibraltar', 'Hamburg', 'HookofHolland', 'Lisbon', 'Lyons', 'Madrid', 'Marseilles', 'Milan', 'Munich', 'Paris', 'Rome', 'Stockholm', 'Vienna'], label: ['city'] }, { options: { map: 'cases', distance: 'ready' } }),
    r('crime', 'Que estados ficam perto uns dos outros nos crimes?', 'Which states are close to each other in crime?', { numbers: ['murder', 'assault', 'urban', 'rape'], label: ['state'] }, { options: { map: 'cases' } }),
    r('tea', 'O lugar da compra combina com a embalagem do chá?', 'Does the place of purchase match the packaging of the tea?', { pair: ['place', 'format'] }, { options: { map: 'pair' } }),
  ],
  'data:arrows': [
    r('exams', 'O desempenho em que matéria depende de qual outra?', 'Performance in which subject depends on which other?', { items: ['mechanics', 'vectors', 'algebra', 'analysis', 'statistics'], first: [], last: [] }),
    r('titanic', 'Sexo, idade e classe: o que leva à sobrevivência?', 'Sex, age and class: what leads to survival?', { items: ['class', 'age'], first: ['sex'], last: ['survived'] }),
  ],
  'data:waves': [
    r('minimum', 'O aumento do salário mínimo reduziu o emprego de adolescentes?', 'Did raising the minimum wage reduce teen employment?', { outcome: ['lemp'], unit: ['county'], time: ['year'], start: ['start'] }),
    r('traffic', 'Proibir a bebida antes dos 21 anos reduziu as mortes de jovens no trânsito?', 'Did banning drinking before age 21 reduce youth traffic deaths?', { outcome: ['youth'], unit: ['state'], time: ['year'], start: ['law'] }),
  ],
  'data:synthetic': [
    r('smoking', 'A campanha contra o cigarro funcionou na Califórnia?', 'Did the anti-smoking campaign work in California?', { outcome: ['packs'], unit: ['state'], time: ['year'], covariates: [] }, { options: { place: 'California', since: '1989' } }),
    r('basque', 'O terrorismo custou caro à economia do País Basco?', 'Did terrorism cost the economy of the Basque Country dearly?', { outcome: ['gdp'], unit: ['region'], time: ['year'], covariates: ['invest'] }, { options: { place: 'País Vasco', since: '1970' } }),
  ],
  'data:process': [
    r('protest', 'Protestar agrada por parecer a reação adequada? E para quem?', 'Is protesting liked because it seems appropriate? And for whom?', { predictor: ['prot2'], outcome: ['liking'], mediators: ['respappr'], moderator: ['sexism'], controls: [] }),
    r('jobs', 'O curso reduz a depressão por dar confiança para buscar emprego?', 'Does the course reduce depression by giving confidence to look for a job?', { predictor: ['treat'], outcome: ['depress2'], mediators: ['job_seek'], moderator: [], controls: ['depress1', 'econ_hard', 'age', 'sex'] }),
    r('musicians', 'A autoestima baixa pesa na depressão por meio da ansiedade de palco?', 'Does low self-esteem weigh on depression through stage anxiety?', { predictor: ['esteem'], outcome: ['depress'], mediators: ['anxiety'], moderator: [], controls: ['age', 'sex'] }),
  ],
  'data:multilevel': [
    r('school', 'A escola pesa na nota de linguagem?', 'Does the school weigh on the language score?', { outcome: ['lpo'], group: ['sch'], predictors: ['iqv', 'ses'], slopes: [] }),
    r('teams', 'A equipe pesa na satisfação de cada pessoa?', 'Does the team weigh on each person’s satisfaction?', { outcome: ['jobsat'], group: ['team'], predictors: ['neglead', 'cohes', 'wload'], slopes: [] }),
  ],
  'data:canonical': [
    r('school', 'QI e família estão ligados às notas no fim do ano?', 'Are IQ and family linked to the scores at the end of the year?', { first: ['iqv', 'iqp', 'ses'], second: ['lpo', 'apo'] }),
    r('abilities', 'As habilidades verbais e visuais estão ligadas?', 'Are the verbal and visual abilities linked?', { first: ['x1', 'x2', 'x3'], second: ['x4', 'x5', 'x6'] }),
  ],
  'data:surface': [
    r('ecsi', 'A satisfação depende de a qualidade alcançar o que se esperava?', 'Does satisfaction depend on quality matching what was expected?', { outcome: ['CUSA3'], first: ['CUEX1'], second: ['PERQ1'], covariates: [] }),
    r('sat', 'Importa ter notas parecidas em verbal e em matemática?', 'Does it matter to have similar verbal and quantitative scores?', { outcome: ['act'], first: ['verbal'], second: ['quant'], covariates: [] }),
  ],
  'data:dyads': [
    r('bosses', 'O estresse do chefe afeta a satisfação do funcionário?', 'Does the manager’s stress affect the employee’s satisfaction?', { outcomeA: ['satB'], outcomeB: ['satE'], predictorA: ['stressB'], predictorB: ['stressE'] }),
    r('friends', 'O apoio de um amigo aumenta o bem-estar do outro?', 'Does the support of one friend increase the well-being of the other?', { outcomeA: ['well1'], outcomeB: ['well2'], predictorA: ['sup1'], predictorB: ['sup2'] }, { options: { roles2: 'same' } }),
  ],
  'data:network': [
    r('depression', 'Que sintomas de depressão puxam os outros?', 'Which depression symptoms pull the others?', { items: ['depr', 'effort', 'sleep', 'happy', 'lonely', 'unfr', 'enjoy', 'appet', 'sad', 'dislike', 'getgo'] }),
    r('bfi', 'Como as 25 perguntas de personalidade se ligam?', 'How do the 25 personality questions connect?', { items: traits }),
    r('beliefs', 'Como 18 opiniões políticas se ligam?', 'How do 18 political opinions connect?', { items: seq('p', 18) }),
    r('candidates', 'Que qualidades puxam a imagem de um candidato?', 'Which qualities pull a candidate’s image?', { items: ['moral', 'cares', 'know', 'lead', 'dishon', 'intel'].flatMap((k) => [`${k}G`, `${k}B`]) }),
    r('stage', 'O que se liga à ansiedade de palco?', 'What connects to stage anxiety?', { items: ['private', 'public', 'social', 'observe', 'describe', 'act', 'nojudge', 'noreact', 'depression', 'control', 'contexts', 'thoughts', 'negative'] }),
  ],
  'data:networks': [
    r('bfi', 'A rede de ansiedade e humor é a mesma em homens e mulheres?', 'Is the network of anxiety and mood the same in men and women?', { items: [...seq('N', 5), ...seq('E', 5)], group: ['gender'] }),
    r('abilities', 'Os testes se ligam do mesmo jeito nas duas escolas?', 'Do the tests connect in the same way in the two schools?', { items: seq('x', 9), group: ['school'] }),
    r('beliefs', 'As opiniões são mais ligadas na esquerda do que no centro?', 'Are opinions more connected on the left than in the center?', { items: seq('p', 18), group: ['lc'] }),
    r('reward', 'O prazer com a música se organiza do mesmo jeito em quem estudou música?', 'Is pleasure from music organized the same way in those with music training?', { items: seq('q', 24), group: ['training'] }),
  ],
  'data:repeated': [
    r('anorexia', 'O peso mudou mais em algum dos tratamentos?', 'Did weight change more in any of the treatments?', { measures: ['before', 'after'], group: ['therapy'] }),
    r('dental', 'A distância aumenta com a idade em meninos e meninas?', 'Does the distance increase with age in boys and girls?', { measures: ['d8', 'd10', 'd12', 'd14'], group: ['sex'] }),
  ],
  'data:did': [
    r('jobs', 'A depressão caiu mais em quem foi sorteado para o curso?', 'Did depression drop more in those assigned to the course?', { treatment: ['treat'], before: ['depress1'], after: ['depress2'], covariates: [] }),
    r('wellbeing', 'O estresse caiu mais em quem fez o programa?', 'Did stress drop more in those who took the program?', { treatment: ['program'], before: ['stress1'], after: ['stress2', 'stress3', 'stress4'], covariates: [] }),
  ],
  'data:growth': [
    r('dental', 'Como cada criança cresce dos 8 aos 14 anos?', 'How does each child grow from 8 to 14 years old?', { waves: ['d8', 'd10', 'd12', 'd14'], covariates: [] }),
    r('wellbeing', 'O estresse de cada pessoa cai no mesmo ritmo?', 'Does each person’s stress drop at the same pace?', { waves: seq('stress', 4), covariates: ['age'] }),
  ],
  'data:panel': [
    r('wellbeing', 'O estresse tira o sono ou o sono ruim traz estresse?', 'Does stress disturb sleep or does poor sleep bring stress?', { x: seq('stress', 4), y: seq('sleep', 4) }),
    r('school', 'Quem vai bem em linguagem melhora em aritmética, ou o contrário?', 'Do those good at language improve in arithmetic, or the reverse?', { x: ['lpr', 'lpo'], y: ['apr', 'apo'] }),
  ],
  'data:stability': [
    r('democracy', 'As medidas de democracia querem dizer o mesmo em 1960 e em 1965?', 'Do the measures of democracy mean the same in 1960 and in 1965?', { first: ['y1', 'y2', 'y3', 'y4'], second: ['y5', 'y6', 'y7', 'y8'], third: [], fourth: [] }),
    r('wellbeing', 'As perguntas de motivação querem dizer o mesmo nos dois meses?', 'Do the motivation questions mean the same in both months?', { first: seq('m1_', 4), second: seq('m2_', 4), third: [], fourth: [] }),
  ],
  'data:series': [
    r('air', 'Quantos passageiros esperar nos próximos 12 meses?', 'How many passengers to expect in the next 12 months?', { value: ['value'] }, { options: { period: 12, ahead: 12 } }),
    r('air', 'Qual é o modelo ARIMA dos passageiros de avião?', 'What is the ARIMA model of airline passengers?', { value: ['value'] }, { options: { model: 'arima', scale: 'log', period: 12, ahead: 12 } }),
    r('markets', 'A bolsa da Alemanha tem épocas calmas e agitadas?', 'Does the German stock market have calm and turbulent periods?', { value: ['germany'] }, { options: { model: 'garch', ahead: 10 } }),
    r('economy', 'O consumo muda antes do investimento, ou o contrário?', 'Does consumption change before investment, or the other way around?', { value: ['consumption'], others: ['invest'] }, { options: { model: 'var', ahead: 8 } }),
    r('rates', 'Os juros curtos e longos andam juntos? Quem volta quando se afastam?', 'Do short and long interest rates move together? Which one returns when they part?', { value: ['y1'], others: ['y10'] }, { options: { model: 'vec', drift: 'no', ahead: 8 } }),
    r('markets', 'As bolsas da Alemanha e da França andam presas uma à outra?', 'Are the German and French stock markets tied to each other?', { value: ['germany'], others: ['france'] }, { options: { model: 'vec', drift: 'yes', scale: 'log', ahead: 10 } }),
    r('co2', 'Quanto CO₂ esperar nos próximos 12 meses?', 'How much CO₂ to expect in the next 12 months?', { value: ['value'] }, { options: { period: 12, ahead: 12 } }),
  ],
  'data:survival': [
    r('lung', 'Quanto tempo a mais, em porcentagem, vivem as mulheres?', 'How much longer, as a percentage, do women live?', { time: ['time'], event: ['status'], group: ['sex'], covariates: ['age', 'ecog'] }, { options: { form: 'auto' } }),
    r('release', 'A ajuda financeira adia a volta à prisão?', 'Does financial aid delay the return to prison?', { time: ['week'], event: ['arrest'], group: ['fin'], covariates: ['age', 'prio'] }),
    r('lung', 'Homens e mulheres sobrevivem o mesmo tempo?', 'Do men and women survive for the same time?', { time: ['time'], event: ['status'], group: ['sex'], covariates: ['age', 'ecog'] }),
    r('plasma', 'Quantos chegam a ter câncer, se muitos morrem antes?', 'How many come to have cancer, if many die before?', { time: ['months'], event: ['outcome'], group: ['sex'], covariates: ['age', 'mspike'] }, { options: { level: 'cancer', none: 'alive' } }),
  ],
  'data:items': [
    r('verbal', 'Que situações de raiva mais dizem sobre a pessoa?', 'Which anger situations tell the most about the person?', { items: ['S1WantCurse', 'S1WantScold', 'S1WantShout', 'S2WantCurse', 'S2WantScold', 'S2WantShout', 'S3WantCurse', 'S3WantScold', 'S3WantShout', 'S4WantCurse', 'S4WantScold', 'S4WantShout'] }),
    r('bfi', 'Que perguntas de neuroticismo separam melhor as pessoas?', 'Which neuroticism questions separate people best?', { items: seq('N', 5) }),
  ],
  'data:dif': [
    r('verbal', 'Homens e mulheres com a mesma raiva respondem igual?', 'Do men and women with the same anger answer alike?', { items: ['S1DoCurse', 'S1DoScold', 'S1DoShout', 'S2DoCurse', 'S2DoScold', 'S2DoShout', 'S3DoCurse', 'S3DoScold', 'S3DoShout', 'S4DoCurse', 'S4DoScold', 'S4DoShout'], group: ['sex'] }),
    r('bfi', 'As perguntas de neuroticismo funcionam igual para homens e mulheres?', 'Do the neuroticism questions work the same for men and women?', { items: seq('N', 5), group: ['gender'] }),
  ],
  'data:agreement': [
    r('wine', 'Os nove juízes concordam sobre o amargor?', 'Do the nine judges agree on the bitterness?', { raters: seq('j', 9) }, { options: { scale: 'number' } }),
    r('selfreport', 'O peso que a pessoa informa é o peso medido?', 'Is the weight people report the weight measured?', { raters: ['wm', 'wr'] }, { options: { scale: 'number' } }),
    r('interviews', 'As duas pessoas que codificaram as entrevistas viram o mesmo tema?', 'Did the two people who coded the interviews see the same theme?', { raters: ['alone_a', 'alone_b'] }, { options: { scale: 'category' } }),
  ],
  'data:roc': [
    r('birth', 'O peso da mãe aponta o bebê com baixo peso?', 'Does the mother’s weight point to the low-weight baby?', { outcome: ['low'], tests: ['lwt', 'age'] }),
    r('release', 'As condenações anteriores apontam quem volta à prisão?', 'Do prior convictions point to who returns to prison?', { outcome: ['arrest'], tests: ['prio', 'age'] }),
  ],
  'data:meta': [
    r('adherence', 'Pessoas mais organizadas seguem melhor o tratamento?', 'Do more conscientious people follow the treatment better?', { effect: ['r'], precision: ['n'], study: ['study'] }, { options: { kind: 'r' } }),
    r('teachers', 'A expectativa do professor aumenta o QI do aluno?', 'Do teacher expectations raise the pupil’s IQ?', { effect: ['d'], precision: ['se'], study: ['study'] }, { options: { kind: 'effect' } }),
  ],
}
export const keys = Object.keys(recipes) as Key[]

const reputation = [...seq('comp_', 3), ...seq('like_', 3), ...seq('cusl_', 3)]
const phone = [...seq('CUEX', 3), ...seq('PERQ', 7), ...seq('CUSA', 3)]
const follower = [...seq('sic_', 7), ...seq('pl_', 4), ...seq('pi_', 5)]
/** Outros olhares sobre os mesmos dados. Não aparecem na página inicial, e sim com o exemplo aberto, entre as análises prontas. */
export const also: Partial<Record<Key, Recipe[]>> = {
  'model:pls': [
    m('beliefs', 'Que grupo de opiniões mais separa a esquerda da direita?', 'Which group of opinions best separates left from right?'),
    m('candidates', 'A preferência por um partido muda a imagem dos candidatos?', 'Does party preference change the image of the candidates?'),
    m('ukvote', 'A economia e a Europa mudam a nota dos líderes?', 'Do the economy and Europe change the leaders’ ratings?'),
    m('democracy', 'A industrialização explica a democracia dos países?', 'Does industrialization explain countries’ democracy?'),
    m('stage', 'O que mais pesa na ansiedade de palco?', 'What weighs most on stage anxiety?'),
    m('reward', 'O que leva alguém a se perder dentro da música?', 'What leads someone to get lost in music?'),
    m('musicians', 'Quanto a autoestima e a ansiedade de palco explicam da depressão?', 'How much of depression do self-esteem and stage anxiety explain?'),
    m('taste', 'O gosto musical ajuda a explicar o conservadorismo?', 'Does music taste help explain conservatism?'),
    m('retention', 'O ensino de qualidade faz o estudante querer ficar?', 'Does quality teaching make students want to stay?'),
    m('ailiteracy', 'Quem entende mais de IA a aceita mais?', 'Do those who understand AI better accept it more?'),
    m('staff', 'O que segura e o que afasta os professores?', 'What keeps teachers and what pushes them away?'),
  ],
  'model:bootstrap': [
    m('beliefs', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('candidates', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('ukvote', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('democracy', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('stage', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('reward', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('musicians', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('taste', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('retention', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('campus', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('aiready', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('ailiteracy', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
    m('staff', 'Estes efeitos podem ser acaso?', 'Could these effects be chance?'),
  ],
  'data:inspect': [
    r('ecsi', 'Há respostas estranhas na pesquisa da operadora?', 'Are there odd answers in the phone survey?', { columns: phone }),
    r('influencer', 'Há respostas estranhas na pesquisa sobre influenciadores?', 'Are there odd answers in the influencer survey?', { columns: follower }),
  ],
  'data:reliability': [
    r('corp', 'Posso somar as três perguntas de simpatia?', 'Can I add the three likeability questions together?', { items: seq('like_', 3) }),
    r('influencer', 'Posso somar as cinco perguntas de intenção de compra?', 'Can I add the five purchase intention questions together?', { items: seq('pi_', 5) }),
    r('verbal', 'Posso somar as reações em uma nota de raiva?', 'Can I add the reactions into an anger score?', { items: ['Want', 'Do'].flatMap((w) => ['S1', 'S2'].flatMap((s) => ['Curse', 'Scold', 'Shout'].map((a) => `${s}${w}${a}`))) }),
  ],
  'data:factor': [
    r('corp', 'Competência, simpatia e lealdade se separam sozinhas?', 'Do competence, likeability and loyalty separate on their own?', { items: reputation }),
    r('ecsi', 'Expectativa, qualidade e satisfação são coisas diferentes?', 'Are expectation, quality and satisfaction different things?', { items: phone }),
    r('influencer', 'Quantos assuntos há nas perguntas sobre o influenciador?', 'How many topics are there in the influencer questions?', { items: follower }),
  ],
  'data:compare': [
    r('corp', 'A satisfação muda conforme a operadora?', 'Does satisfaction change with the provider?', { outcomes: ['cusa'], group: ['serviceprovider'], second: [], covariates: [] }),
    r('influencer', 'Quem viu outro influenciador pagaria mais?', 'Would those who saw another influencer pay more?', { outcomes: ['wtp'], group: ['influencer_group'], second: [], covariates: [] }),
    r('abilities', 'As duas escolas vão igual em compreensão de parágrafos?', 'Do the two schools do equally well in paragraph comprehension?', { outcomes: ['x4'], group: ['school'], second: [], covariates: [] }),
  ],
  'data:relate': [
    r('corp', 'O que anda junto com a satisfação?', 'What moves together with satisfaction?', { columns: ['cusa', ...reputation], controls: [] }),
    r('abilities', 'Os nove testes andam juntos?', 'Do the nine tests move together?', { columns: seq('x', 9), controls: [] }),
    r('penguins', 'Pinguins maiores têm bico maior?', 'Do larger penguins have larger bills?', { columns: ['bill_len', 'bill_dep', 'flipper', 'mass'], controls: [] }),
  ],
  'data:network': [
    r('corp', 'Que perguntas de reputação fazem a ponte até a lealdade?', 'Which reputation questions bridge to loyalty?', { items: ['cusa', ...reputation] }),
    r('ecsi', 'Que ponto da qualidade puxa a satisfação com a operadora?', 'Which quality point pulls satisfaction with the provider?', { items: phone }),
    r('influencer', 'Como identificação, produto e compra se ligam?', 'How do identification, product and purchase connect?', { items: follower }),
    r('abilities', 'Como os nove testes se ligam?', 'How do the nine tests connect?', { items: seq('x', 9) }),
  ],
}
