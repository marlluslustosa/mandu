/**
 * Gera descrições de pesquisa ("comparar a renda de homens e mulheres, que teste uso?")
 * juntando peças. Servem só para calcular as tabelas de pesos: nada disto vai para o site.
 * A ordem é fixa, então o resultado é sempre o mesmo.
 */
type Lang = 'pt' | 'en'
const parts: Record<Lang, Record<string, string>> = {
  pt: {
    num: 'nota|renda|salário|peso|pressão|satisfação|ansiedade|idade|tempo de estudo|desempenho|nível de estresse|pontuação|altura|consumo|produtividade|glicose',
    num2: 'horas de sono|escolaridade|motivação|uso de celular|exercício|autoestima|gasto|experiência',
    dois: 'homens e mulheres|meninos e meninas|duas turmas|dois grupos|fumantes e não fumantes|escola pública e particular|controle e tratamento|duas cidades|quem fez o curso e quem não fez|casados e solteiros|dois tipos de cliente|dois países',
    tres: 'três turmas|quatro cursos|cinco regiões|vários bairros|três grupos|4 grupos|mais de dois grupos|três faixas de idade|seis lojas|níveis de escolaridade',
    torto: 'dados não normais|sem normalidade|a normalidade não passou|dados muito tortos|amostra pequena e sem distribuição normal|resposta ordinal',
    momento: 'do curso|do treinamento|do tratamento|da intervenção|da campanha|do remédio|da aula',
    cat: 'sexo|gênero|cor|estado civil|religião|tipo de escola|cidade|profissão',
    cat2: 'ter comprado ou não|preferência de marca|aprovação|partido|opinião a favor ou contra|usar ou não o aplicativo|curso escolhido|ter a doença',
    sim: 'sim ou não|comprou ou não comprou|passou ou reprovou|doente ou saudável|ficou ou saiu da empresa|zero ou um|aceitou ou recusou|tem ou não tem a doença',
    conta: 'visitas ao médico|faltas|acidentes|filhos|consultas|reclamações|compras|internações|gols',
    membro: 'alunos|pacientes|funcionários|moradores|professores|clientes|atletas',
    casa: 'escolas|hospitais|empresas|bairros|cidades|lojas|times|turmas',
    mes: 'mês|ano|semana|dia|trimestre',
    venda: 'vendas|faturamento|produção|demanda|visitas ao site|casos|preços|gastos',
    evento: 'a pessoa pedir demissão|a morte|o cliente cancelar|a recaída|a máquina quebrar|o aluno desistir|a cura',
    juiz: 'juízes|avaliadores|professores|médicos|codificadores|pesquisadores',
    coisa: 'textos|vídeos|redações|exames|entrevistas|imagens|alunos',
    quando: 'que teste uso|qual teste devo usar|qual análise faço|que análise uso|qual teste|o que eu uso|qual o teste certo|que método serve|qual técnica|que estatística uso',
    fazer: 'como faço|como testo isso|como analiso isso aqui|onde faço isso|como calculo|como vejo isso|como eu rodo isso',
  },
  en: {
    num: 'score|income|salary|weight|blood pressure|satisfaction|anxiety|age|study time|performance|stress level|height|spending|productivity|glucose',
    num2: 'hours of sleep|education|motivation|phone use|exercise|self-esteem|experience',
    dois: 'men and women|boys and girls|two classes|two groups|smokers and non-smokers|public and private schools|control and treatment|two cities|people who took the course and people who did not|married and single people|two types of customer|two countries',
    tres: 'three classes|four courses|five regions|several neighborhoods|three groups|4 groups|more than two groups|three age bands|six stores|levels of education',
    torto: 'non-normal data|without normality|normality failed|very skewed data|a small sample that is not normal|an ordinal outcome',
    momento: 'the course|training|treatment|the intervention|the campaign|the drug|the class',
    cat: 'sex|gender|race|marital status|religion|type of school|city|occupation',
    cat2: 'buying or not|brand preference|passing|party|being for or against|using the app or not|chosen major|having the disease',
    sim: 'yes or no|bought or did not buy|pass or fail|sick or healthy|stayed or left|zero or one|accepted or refused|has the disease or not',
    conta: 'doctor visits|absences|accidents|children|appointments|complaints|purchases|hospital stays|goals',
    membro: 'students|patients|employees|residents|teachers|customers|athletes',
    casa: 'schools|hospitals|companies|neighborhoods|cities|stores|teams|classrooms',
    mes: 'month|year|week|day|quarter',
    venda: 'sales|revenue|production|demand|site visits|cases|prices|spending',
    evento: 'someone quits|death|a customer cancels|relapse|the machine fails|a student drops out|recovery',
    juiz: 'judges|raters|teachers|doctors|coders|researchers',
    coisa: 'texts|videos|essays|exams|interviews|images|students',
    quando: 'which test do I use|which test should I use|what analysis should I run|which analysis|what test|what do I use|what is the right test|which method fits|which technique|what statistic do I need',
    fazer: 'how do I do it|how do I test this|how do I analyze this here|where do I do this|how do I calculate that|how do I check this|how do I run this',
  },
}
const frames: Record<Lang, Record<string, string[]>> = {
  pt: {
    testet: ['quero comparar a {num} de {dois}', 'a {num} é diferente entre {dois}', 'comparar a média de {num} entre {dois}', 'ver se {dois} têm {num} diferente', 'tenho {dois} e quero comparar a {num}'],
    anova: ['quero comparar a {num} de {tres}', 'comparar a média de {num} entre {tres}', 'ver se a {num} muda entre {tres}', 'tenho {tres} e quero comparar a {num}'],
    mann: ['comparar {dois} com {torto}', 'comparar a {num} de {dois}, {torto}', '{torto} e dois grupos'],
    kruskal: ['comparar {tres} com {torto}', '{torto} e {tres}', 'comparar a {num} de {tres}, {torto}'],
    antesdepois: ['medi a {num} antes e depois {momento}', 'comparar a {num} das mesmas pessoas antes e depois {momento}', 'mesmas pessoas medidas duas vezes, antes e depois {momento}', 'ver se a {num} mudou depois {momento}'],
    wilcoxon: ['medi antes e depois {momento} com {torto}', 'mesmas pessoas em dois momentos, {torto}'],
    quiquadrado: ['ver se {cat} tem relação com {cat2}', 'relação entre {cat} e {cat2}', 'tenho {cat} e {cat2}, quero saber se tem relação', 'cruzar {cat} com {cat2}', 'saber se {cat2} depende de {cat}'],
    logistica: ['minha variável dependente é {sim}', 'o resultado é {sim}', 'prever se é {sim}', 'o que quero explicar é {sim}', 'desfecho {sim}'],
    contagem: ['minha variável dependente é número de {conta}', 'o resultado é quantidade de {conta}', 'explicar quantas {conta} a pessoa teve', 'contagem de {conta}'],
    correlacao: ['ver se {num} anda junto com {num2}', 'relação entre {num} e {num2}', 'saber se quanto maior {num2} maior a {num}', 'duas variáveis numéricas, {num} e {num2}'],
    regressao: ['ver o que influencia a {num}', 'prever a {num} usando {num2} e idade', 'saber quanto {num2} explica da {num}', 'quais fatores afetam a {num}'],
    multinivel: ['{membro} dentro de {casa}', '{membro} agrupados em {casa}', 'tenho {membro} de várias {casa}', 'meus dados são de {membro} em {casa} diferentes'],
    serie: ['tenho {venda} por {mes}', 'prever {venda} do próximo {mes}', 'como vão ficar as {venda} no próximo {mes}', '{venda} ao longo do tempo', 'estimar {venda} para os próximos meses'],
    sobrevivencia: ['quanto tempo leva até {evento}', 'tempo até {evento}', 'medir o tempo que passa até {evento}'],
    concordancia: ['dois {juiz} avaliaram os mesmos {coisa}, quero saber se concordam', 'ver se os {juiz} concordam nas notas dos {coisa}', 'três {juiz} classificaram os {coisa}'],
    fatorial: ['descobrir quantas dimensões tem meu questionário', 'ver quais perguntas andam juntas', 'agrupar as perguntas do questionário em temas', 'montei um questionário novo e quero ver os fatores'],
    classes: ['achar tipos de {membro} parecidos', 'separar os {membro} em perfis', 'descobrir perfis escondidos de {membro}', 'dividir {membro} em grupos pelo jeito de responder'],
    curvas: ['relação em forma de u', 'relação em u invertido entre {num} e {num2}', 'a {num} sobe até certo ponto e depois cai', 'a relação não é uma reta', 'efeito que cresce e depois diminui'],
    did: ['uma lei mudou em uma cidade e na outra não, comparar antes e depois', 'política pública começou em algumas {casa}, comparar antes e depois com as outras', 'grupo tratado e grupo controle, antes e depois'],
    propensao: ['quem participou do programa escolheu participar, quero comparar pessoas parecidas', 'comparar participantes com não participantes parecidos', 'não houve sorteio de quem recebeu o tratamento'],
    meta: ['juntar os resultados de vários estudos', 'combinar artigos publicados sobre {num}', 'resumir estudos com efeitos diferentes'],
    diades: ['casais em que os dois responderam', 'marido e esposa responderam o mesmo questionário', 'pares de chefe e subordinado', 'pai e filho responderam'],
    painel: ['as mesmas pessoas responderam em três ondas', 'medi {num} e {num2} em vários anos nas mesmas pessoas', 'saber quem vem primeiro, {num} ou {num2}, com dados repetidos'],
    mediacao: ['{num2} afeta a {num} por meio da motivação', 'o efeito passa por outra variável', 'quero testar uma variável no meio do caminho', '{num2} influencia a {num} através da autoestima'],
    moderacao: ['o efeito de {num2} na {num} depende da idade', 'o efeito é mais forte para homens do que para mulheres', 'a relação entre {num2} e {num} muda conforme a renda'],
    roc: ['achar o ponto de corte do teste para o diagnóstico', 'saber se o exame separa bem doentes de saudáveis', 'qual nota de corte acerta mais o diagnóstico'],
    qualteste: ['tenho um questionário pronto', 'coletei os dados da pesquisa', 'não sei nada de análise', 'tenho uma planilha com respostas', 'não sei por qual método começar'],
  },
  en: {
    testet: ['I want to compare the {num} of {dois}', 'is {num} different between {dois}', 'compare the mean {num} of {dois}', 'see if {dois} differ in {num}', 'I have {dois} and want to compare {num}', 'compare two group means'],
    anova: ['I want to compare the {num} of {tres}', 'compare the mean {num} across {tres}', 'does {num} change between {tres}', 'I have {tres} and want to compare {num}'],
    mann: ['compare {dois} with {torto}', '{torto} and two groups', 'compare the {num} of {dois}, {torto}'],
    kruskal: ['compare {tres} with {torto}', '{torto} and {tres}', '{torto} with {tres}', 'compare the {num} of {tres}, {torto}'],
    antesdepois: ['I measured {num} before and after {momento}', 'compare {num} of the same people before and after {momento}', 'same people measured twice, before and after {momento}', 'did {num} change after {momento}'],
    wilcoxon: ['measured before and after {momento} with {torto}', 'same people at two time points, {torto}'],
    quiquadrado: ['see if {cat} is related to {cat2}', 'relationship between {cat} and {cat2}', 'I have {cat} and {cat2} and want to know if they are related', 'two categorical variables, are they related', 'does {cat2} depend on {cat}', 'cross {cat} with {cat2}'],
    logistica: ['my dependent variable is {sim}', 'my outcome is {sim}', 'predict whether it is {sim}', 'what I want to explain is {sim}', 'outcome {sim}'],
    contagem: ['my dependent variable is the number of {conta}', 'my outcome is how many {conta}', 'explain how many {conta} a person had', 'counts of {conta}'],
    correlacao: ['see if {num} goes along with {num2}', 'relationship between {num} and {num2}', 'does {num} rise when {num2} rises', 'two numeric variables, {num} and {num2}'],
    regressao: ['see what influences {num}', 'predict {num} from {num2} and age', 'how much of {num} does {num2} explain', 'which factors affect {num}'],
    multinivel: ['{membro} within {casa}', '{membro} nested in {casa}', '{membro} grouped in {casa}', 'I have {membro} from several {casa}', 'my data are {membro} in different {casa}'],
    serie: ['I have {venda} per {mes}', 'predict {venda} for the next {mes}', '{venda} over time', 'what will {venda} be next {mes}', 'forecast {venda}'],
    sobrevivencia: ['how long until {evento}', 'time until {evento}', 'measure the time it takes until {evento}'],
    concordancia: ['two {juiz} rated the same {coisa}, do they agree', 'check whether the {juiz} agree on the {coisa}', 'three {juiz} classified the {coisa}'],
    fatorial: ['find out how many dimensions my questionnaire has', 'see which questions go together', 'group the questions into themes', 'I built a new questionnaire and want to see the factors'],
    classes: ['find types of similar {membro}', 'split {membro} into profiles', 'discover hidden profiles of {membro}', 'divide {membro} by how they answer'],
    curvas: ['u-shaped relationship', 'inverted u between {num} and {num2}', '{num} rises to a point and then falls', 'the relationship is not a straight line', 'an effect that grows and then shrinks'],
    did: ['a law changed in one city and not in the other, compare before and after', 'a policy started in some {casa}, compare before and after with the others', 'treated group and control group, before and after'],
    propensao: ['people chose to join the program, I want to compare similar people', 'compare participants with similar non-participants', 'treatment was not randomized'],
    meta: ['combine the results of several studies', 'combine published papers about {num}', 'summarize studies with different effects'],
    diades: ['couples in which both answered', 'husband and wife answered the same questionnaire', 'pairs of boss and employee', 'parent and child both answered'],
    painel: ['the same people answered in three waves', 'I measured {num} and {num2} over several years in the same people', 'which comes first, {num} or {num2}, with repeated data'],
    mediacao: ['{num2} affects {num} by means of motivation', 'the effect goes through another variable', 'I want to test a variable in the middle of the path', '{num2} influences {num} through self-esteem'],
    moderacao: ['the effect of {num2} on {num} depends on age', 'the effect is stronger for men than for women', 'the relationship between {num2} and {num} changes with income'],
    roc: ['find the cut point of the test for the diagnosis', 'does the exam separate the sick from the healthy', 'which cut score gets the diagnosis right'],
    qualteste: ['I have a finished questionnaire', 'I collected my survey data', 'I do not know which one to pick', 'I have a spreadsheet of answers', 'I do not know which method to start with'],
  },
}
/** Situações com o pedido junto: `quando` pergunta qual teste, `fazer` pergunta onde e como. */
export function generated(lang: Lang, each = 70): { topic: string; intent: 'quando' | 'fazer'; text: string }[] {
  let s = 11
  const pick = (list: string[]) => list[(s = (s * 48271) % 2147483647) % list.length]
  const p = parts[lang]
  return Object.entries(frames[lang]).flatMap(([topic, list]) => Array.from({ length: each }, (_, k) => {
    const intent = k % 3 ? 'quando' as const : 'fazer' as const
    const body = list[k % list.length].replace(/\{(\w+)\}/g, (_m, n: string) => pick(p[n].split('|')))
    const ask = pick(p[intent].split('|'))
    return { topic, intent, text: k % 7 === 1 ? body : k % 2 ? `${body}, ${ask}` : `${ask} ${lang === 'pt' ? pick(['para', 'se', 'quando']) : pick(['to', 'if', 'when'])} ${body}` }
  }))
}
