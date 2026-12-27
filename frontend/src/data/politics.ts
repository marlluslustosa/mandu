import type { Example } from './examples.ts'
import { sample } from './samples.ts'

const traits: [string, string, string][] = [['moral', 'moral', 'moral'], ['cares', 'se importa', 'cares'], ['know', 'preparo', 'knowledgeable'], ['lead', 'liderança', 'leadership'], ['dishon', 'desonestidade', 'dishonest'], ['intel', 'inteligência', 'intelligent']]
const image = Object.fromEntries((['Gore', 'Bush'] as const).flatMap((who) => traits.map(([k, pt, en]): [string, [string, string]] => [`${k}${who[0]}`, [`${who}: ${pt}`, `${who}: ${en}`]])))
const issues: [string, string][] = [
  ['Pena de morte', 'Death penalty'], ['Gasto militar', 'Military spending'], ['Multiculturalismo', 'Multiculturalism'], ['Penas de prisão duras', 'Stiff jail terms'], ['Eutanásia', 'Euthanasia'], ['Direitos dos gays', 'Gay rights'],
  ['Mais ajuda aos pobres', 'Higher benefits for the poor'], ['Imigração', 'Immigration'], ['Aborto legal', 'Legalised abortion'], ['Menos impostos às empresas', 'Lower business taxes'], ['Governo internacional', 'International government'], ['Reabilitação de presos', 'Rehabilitation of offenders'],
  ['Família tradicional', 'Traditional family'], ['Monogamia', 'Monogamy'], ['Direitos das pessoas trans', 'Trans rights'], ['Brexit', 'Brexit'], ['Protestos contra o racismo', 'Anti-racism protests'], ['Ajuda internacional', 'International aid'],
]

/** Ciência política, com grupo próprio na página inicial. Os dados saem de `scripts/exemplos-politica.R`. */
export const politics: Example[] = [
  sample('russett', ['Modelo de desigualdade e instabilidade política', 'Inequality and political instability model'],
    ['Tenta explicar como a desigualdade na posse da terra e a industrialização de um país afetam a instabilidade política dele.', 'Tries to explain how unequal land ownership and a country’s industrialization affect its political instability.'],
    ['47 países · Russett (1964), pacote plspm', '47 countries · Russett (1964), plspm package'], 'https://cran.r-project.org/package=plspm',
    { country: ['País', 'Country'], gini: ['Desigualdade da terra (Gini)', 'Land inequality (Gini)'], farm: ['Terra concentrada (%)', 'Concentrated land (%)'], rent: ['Agricultores que alugam a terra (log)', 'Tenant farmers (log)'], gnpr: ['PIB per capita (log)', 'GNP per capita (log)'], labo: ['Emprego agrícola (log, invertido)', 'Farm employment (log, reversed)'],
      inst: ['Troca de governantes', 'Turnover of leaders'], ecks: ['Conflitos internos (log)', 'Internal conflicts (log)'], death: ['Mortes por violência política (log)', 'Deaths from political violence (log)'], unstable: ['Sem democracia estável', 'No stable democracy'], dictator: ['Ditadura', 'Dictatorship'],
      LAND: ['Desigualdade agrária', 'Land inequality'], INDUSTRY: ['Industrialização', 'Industrialization'], INSTABILITY: ['Instabilidade política', 'Political instability'] },
    { onData: false, models: [{ name: { pt: 'Desigualdade e instabilidade', en: 'Inequality and instability' }, constructs: [['LAND', 'A', ['gini', 'farm', 'rent'], 0, 0, 'left'], ['INDUSTRY', 'A', ['gnpr', 'labo'], 0, 260, 'left'], ['INSTABILITY', 'A', ['inst', 'ecks', 'death', 'unstable', 'dictator'], 400, 130, 'right']], paths: [['LAND', 'INSTABILITY'], ['INDUSTRY', 'INSTABILITY']] }] }),
  sample('beliefs', ['Rede de crenças políticas', 'Political beliefs network'],
    ['Mostra como 18 opiniões, como imigração, impostos e aborto, se ligam entre pessoas de esquerda, de centro e de direita.', 'Shows how 18 opinions, such as immigration, taxes and abortion, connect among people on the left, in the center and on the right.'],
    ['2.058 pessoas · Reino Unido, Bentall et al. (2025)', '2,058 people · United Kingdom, Bentall et al. (2025)'], 'https://doi.org/10.1371/journal.pone.0333595',
    { side: ['Posição política', 'Political position'], lc: ['Esquerda ou centro', 'Left or center'], rc: ['Direita ou centro', 'Right or center'], scale: ['Da esquerda (1) à direita (10)', 'From left (1) to right (10)'], ...Object.fromEntries(issues.map((v, i) => [`p${i + 1}`, v])) }),
  sample('candidates', ['Imagem dos candidatos e voto', 'Candidate image and vote'],
    ['Que qualidades vistas em Gore e em Bush se ligam entre si, e quais têm relação com o voto?', 'Which qualities seen in Gore and Bush connect to each other, and which are related to the vote?'],
    ['1.785 eleitores · Estados Unidos, 2000, pacote poLCA', '1,785 voters · United States, 2000, poLCA package'], 'https://cran.r-project.org/package=poLCA',
    { vote: ['Voto', 'Vote'], party: ['Partido (1 democrata a 7 republicano)', 'Party (1 Democrat to 7 Republican)'], age: ['Idade', 'Age'], educ: ['Escolaridade (1 a 7)', 'Education (1 to 7)'], sex: ['Sexo', 'Sex'], ...image }),
  sample('ukvote', ['Voto no Reino Unido', 'Voting in the United Kingdom'],
    ['A opinião sobre os líderes, a economia e a Europa ajuda a prever o partido em que a pessoa vota?', 'Do opinions about the leaders, the economy and Europe help predict which party a person votes for?'],
    ['1.525 eleitores · Fox e Andersen (2006), pacote carData', '1,525 voters · Fox and Andersen (2006), carData package'], 'https://cran.r-project.org/package=carData',
    { vote: ['Voto', 'Vote'], blair: ['Nota de Blair (trabalhista)', 'Blair rating (Labour)'], hague: ['Nota de Hague (conservador)', 'Hague rating (Conservative)'], kennedy: ['Nota de Kennedy (liberal-democrata)', 'Kennedy rating (Liberal Democrat)'], economy: ['Economia do país', 'National economy'], household: ['Economia da casa', 'Household economy'], europe: ['Rejeição à Europa (1 a 11)', 'Opposition to Europe (1 to 11)'], knowledge: ['Conhecimento político (0 a 3)', 'Political knowledge (0 to 3)'], age: ['Idade', 'Age'], sex: ['Sexo', 'Sex'] }),
]
