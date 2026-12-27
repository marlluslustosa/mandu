import type { Example } from './examples.ts'
import { sample } from './samples.ts'

const traits: [string, string, string][] = [['moral', 'moral', 'moral'], ['cares', 'se importa', 'cares'], ['know', 'preparo', 'knowledgeable'], ['lead', 'liderança', 'leadership'], ['dishon', 'desonestidade', 'dishonest'], ['intel', 'inteligência', 'intelligent']]
const image = Object.fromEntries((['Gore', 'Bush'] as const).flatMap((who) => traits.map(([k, pt, en]): [string, [string, string]] => [`${k}${who[0]}`, [`${who}: ${pt}`, `${who}: ${en}`]])))
const issues: [string, string][] = [
  ['Pena de morte', 'Death penalty'], ['Gasto militar', 'Military spending'], ['Multiculturalismo', 'Multiculturalism'], ['Penas de prisão duras', 'Stiff jail terms'], ['Eutanásia', 'Euthanasia'], ['Direitos dos gays', 'Gay rights'],
  ['Mais ajuda aos pobres', 'Higher benefits for the poor'], ['Imigração', 'Immigration'], ['Aborto legal', 'Legalised abortion'], ['Menos impostos às empresas', 'Lower business taxes'], ['Governo internacional', 'International government'], ['Reabilitação de presos', 'Rehabilitation of offenders'],
  ['Família tradicional', 'Traditional family'], ['Monogamia', 'Monogamy'], ['Direitos trans', 'Trans rights'], ['Brexit', 'Brexit'], ['Protestos contra o racismo', 'Anti-racism protests'], ['Ajuda internacional', 'International aid'],
]

/** A desonestidade fica fora do modelo: mede o contrário das outras. */
const good = (who: 'G' | 'B') => ['moral', 'cares', 'know', 'lead', 'intel'].map((k) => k + who)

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
    { side: ['Posição política', 'Political position'], lc: ['Esquerda ou centro', 'Left or center'], rc: ['Direita ou centro', 'Right or center'], scale: ['Da esquerda (1) à direita (10)', 'From left (1) to right (10)'], ...Object.fromEntries(issues.map((v, i) => [`p${i + 1}`, v])), TRADITION: ['Tradição e ordem', 'Tradition and order'], OPENNESS: ['Abertura e solidariedade', 'Openness and solidarity'], POSITION: ['Posição à direita', 'Right-wing position'] },
    { onData: false, drawn: true, models: [{ name: { pt: 'Opiniões e posição política', en: 'Opinions and political position' }, constructs: [['TRADITION', 'A', ['p1', 'p2', 'p4', 'p13', 'p16'], 0, 0, 'left'], ['OPENNESS', 'A', ['p3', 'p6', 'p7', 'p8', 'p12', 'p15', 'p17', 'p18'], 0, 340, 'left'], ['POSITION', 'A', ['scale'], 420, 170, 'right']], paths: [['TRADITION', 'POSITION'], ['OPENNESS', 'POSITION']] }] }),
  sample('candidates', ['Imagem dos candidatos e voto', 'Candidate image and vote'],
    ['Que qualidades vistas em Gore e em Bush se ligam entre si, e quais têm relação com o voto?', 'Which qualities seen in Gore and Bush connect to each other, and which are related to the vote?'],
    ['1.785 eleitores · Estados Unidos, 2000, pacote poLCA', '1,785 voters · United States, 2000, poLCA package'], 'https://cran.r-project.org/package=poLCA',
    { vote: ['Voto', 'Vote'], party: ['Partido (1 democrata a 7 republicano)', 'Party (1 Democrat to 7 Republican)'], age: ['Idade', 'Age'], educ: ['Escolaridade (1 a 7)', 'Education (1 to 7)'], sex: ['Sexo', 'Sex'], ...image, PARTY: ['Preferência partidária', 'Party preference'], GORE: ['Imagem de Gore', 'Image of Gore'], BUSH: ['Imagem de Bush', 'Image of Bush'] },
    { onData: false, drawn: true, complete: true, models: [{ name: { pt: 'Partido e imagem', en: 'Party and image' }, constructs: [['PARTY', 'A', ['party'], 0, 170, 'left'], ['GORE', 'A', good('G'), 420, 0, 'right'], ['BUSH', 'A', good('B'), 420, 340, 'right']], paths: [['PARTY', 'GORE'], ['PARTY', 'BUSH']] }] }),
  sample('ukvote', ['Voto no Reino Unido', 'Voting in the United Kingdom'],
    ['A opinião sobre os líderes, a economia e a Europa ajuda a prever o partido em que a pessoa vota?', 'Do opinions about the leaders, the economy and Europe help predict which party a person votes for?'],
    ['1.525 eleitores · Fox e Andersen (2006), pacote carData', '1,525 voters · Fox and Andersen (2006), carData package'], 'https://cran.r-project.org/package=carData',
    { vote: ['Voto', 'Vote'], blair: ['Nota de Blair (trabalhista)', 'Blair rating (Labour)'], hague: ['Nota de Hague (conservador)', 'Hague rating (Conservative)'], kennedy: ['Nota de Kennedy (liberal-democrata)', 'Kennedy rating (Liberal Democrat)'], economy: ['Economia do país', 'National economy'], household: ['Economia da casa', 'Household economy'], europe: ['Rejeição à Europa (1 a 11)', 'Opposition to Europe (1 to 11)'], knowledge: ['Conhecimento político (0 a 3)', 'Political knowledge (0 to 3)'], age: ['Idade', 'Age'], sex: ['Sexo', 'Sex'], ECONOMY: ['Economia vai melhor', 'Economy is better'], EUROPE: ['Rejeição à Europa', 'Opposition to Europe'], BLAIR: ['Blair', 'Blair'], HAGUE: ['Hague', 'Hague'], KENNEDY: ['Kennedy', 'Kennedy'] },
    { onData: false, drawn: true, models: [{ name: { pt: 'Nota dos líderes', en: 'Leader ratings' }, constructs: [['ECONOMY', 'A', ['economy', 'household'], 0, 60, 'left'], ['EUROPE', 'A', ['europe'], 0, 380, 'left'], ['BLAIR', 'A', ['blair'], 440, 0, 'right'], ['HAGUE', 'A', ['hague'], 440, 220, 'right'], ['KENNEDY', 'A', ['kennedy'], 440, 440, 'right']], paths: [['ECONOMY', 'BLAIR'], ['EUROPE', 'BLAIR'], ['ECONOMY', 'HAGUE'], ['EUROPE', 'HAGUE'], ['ECONOMY', 'KENNEDY'], ['EUROPE', 'KENNEDY']] }] }),
]
