import { emptyAudit } from '../audit/log.ts'
import type { Text } from '../i18n.ts'
import { defaultSettings, uid, type Column, type Construct, type Model, type Side } from '../model/types.ts'
import type { Project } from '../state/project.ts'
import { references } from '../report/references.ts'
import { institutional } from './institutional.ts'
import { music } from './music.ts'
import { politics } from './politics.ts'
import { answers, samples } from './samples.ts'

const seq = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`)

type Spec = [name: string, mode: 'A' | 'B', items: string[], x: number, y: number, side: Side]
interface ModelSpec {
  name: Text
  /** Constructos de ordem superior e os que os medem. */
  dimensions?: Record<string, string[]>
  constructs: Spec[]
  paths: [string, string][]
  moderations?: [moderator: string, iv: string, target: string][]
}
export interface Example {
  id: string
  title: Text
  about: Text
  source: Text
  /** Livro aberto, ou a página dos dados públicos. Vazio nos dados simulados. */
  link: string
  /** Página dos dados, quando não é a mesma da fonte. */
  data?: string
  /** Coeficientes que a fonte publicou, para comparar com os daqui. Um termo de moderação é `preditor×moderador`. */
  published?: { table: Text; digits?: number; paths: [from: string, to: string, value: number][] }
  file: string
  dataName: string
  missingCodes: number[]
  models: ModelSpec[]
  /** Modelo que abre ativo, quando o projeto traz mais de um. */
  active?: number
  /** Abre nos dados: o exemplo é para as análises sem modelo. */
  onData?: boolean
  /** Os dados são do estudo citado; o modelo foi desenhado aqui, para ensinar. */
  drawn?: boolean
  /** Muita resposta em branco: entram só os casos completos, em vez da média no lugar do que falta. */
  complete?: boolean
  /** Nomes de colunas e constructos na tela, quando o arquivo traz só identificadores. */
  labels?: Record<string, Text>
}

const simple: ModelSpec = {
  name: { pt: 'Simples', en: 'Simple' },
  constructs: [
    ['COMP', 'A', seq('comp_', 3), 0, 0, 'left'],
    ['LIKE', 'A', seq('like_', 3), 0, 250, 'left'],
    ['CUSA', 'A', ['cusa'], 280, 125, 'top'],
    ['CUSL', 'A', seq('cusl_', 3), 540, 125, 'right'],
  ],
  paths: [['COMP', 'CUSA'], ['COMP', 'CUSL'], ['LIKE', 'CUSA'], ['LIKE', 'CUSL'], ['CUSA', 'CUSL']],
}
const extended: ModelSpec = {
  name: { pt: 'Estendido', en: 'Extended' },
  constructs: [
    ['QUAL', 'B', seq('qual_', 8), 0, 0, 'left'],
    ['PERF', 'B', seq('perf_', 5), 0, 220, 'left'],
    ['CSOR', 'B', seq('csor_', 5), 0, 390, 'left'],
    ['ATTR', 'B', seq('attr_', 3), 0, 540, 'left'],
    ['COMP', 'A', seq('comp_', 3), 340, 110, 'top'],
    ['LIKE', 'A', seq('like_', 3), 340, 430, 'bottom'],
    ['CUSA', 'A', ['cusa'], 600, 270, 'top'],
    ['CUSL', 'A', seq('cusl_', 3), 850, 270, 'right'],
  ],
  paths: [
    ...['QUAL', 'PERF', 'CSOR', 'ATTR'].flatMap((a): [string, string][] => [[a, 'COMP'], [a, 'LIKE']]),
    ...simple.paths,
  ],
}

/** A reputação como um conceito só, visto por competência e simpatia. */
const higher: ModelSpec = {
  name: { pt: 'Ordem superior', en: 'Higher-order' },
  constructs: [
    ['COMP', 'A', seq('comp_', 3), 0, 0, 'left'],
    ['LIKE', 'A', seq('like_', 3), 0, 250, 'left'],
    ['REPU', 'A', [], 260, 125, 'left'],
    ['CUSA', 'A', ['cusa'], 520, 20, 'top'],
    ['CUSL', 'A', seq('cusl_', 3), 780, 125, 'right'],
  ],
  dimensions: { REPU: ['COMP', 'LIKE'] },
  paths: [['REPU', 'CUSA'], ['REPU', 'CUSL'], ['CUSA', 'CUSL']],
}

/** A moderação do capítulo 8 do livro, sobre o modelo simples: o custo de trocar (SC) muda o caminho da satisfação para a lealdade. */
const moderated: ModelSpec = {
  name: { pt: 'Moderação', en: 'Moderation' },
  constructs: [...simple.constructs, ['SC', 'A', seq('switch_', 4), 540, 380, 'bottom']],
  paths: [...simple.paths, ['SC', 'CUSL']],
  moderations: [['SC', 'CUSA', 'CUSL']],
}

const corporate = {
  source: { pt: '344 respostas · livro aberto de Hair et al. (2021)', en: '344 answers · open access book by Hair et al. (2021)' }, link: references.hair2021.link!,
  file: 'corp_rep_data.json', dataName: 'Corporate reputation', missingCodes: [-99], models: [simple, extended, higher, moderated],
}

const ecsi: ModelSpec = {
  name: { pt: 'ECSI', en: 'ECSI' },
  constructs: [
    ['Image', 'A', seq('IMAG', 5), 0, 0, 'left'],
    ['Expectation', 'A', seq('CUEX', 3), 0, 380, 'left'],
    ['Quality', 'A', seq('PERQ', 7), 280, 520, 'bottom'],
    ['Value', 'A', seq('PERV', 2), 480, 400, 'right'],
    ['Satisfaction', 'A', seq('CUSA', 3), 430, 190, 'top'],
    ['Complaints', 'A', ['CUSCO'], 770, 250, 'right'],
    ['Loyalty', 'A', seq('CUSL', 3), 770, 0, 'right'],
  ],
  paths: [
    ['Image', 'Expectation'], ['Image', 'Satisfaction'], ['Image', 'Loyalty'], ['Expectation', 'Quality'],
    ['Expectation', 'Value'], ['Expectation', 'Satisfaction'], ['Quality', 'Value'], ['Quality', 'Satisfaction'],
    ['Value', 'Satisfaction'], ['Satisfaction', 'Complaints'], ['Satisfaction', 'Loyalty'], ['Complaints', 'Loyalty'],
  ],
}
/** O mesmo modelo sem as reclamações, para comparar os dois. */
const uncomplaining: ModelSpec = {
  name: { pt: 'Sem reclamações', en: 'Without complaints' },
  constructs: ecsi.constructs.filter(([name]) => name !== 'Complaints'),
  paths: ecsi.paths.filter((p) => !p.includes('Complaints')),
}

export const examples: Example[] = [
  {
    ...corporate, id: 'corp', active: 0,
    title: { pt: 'Modelo de reputação de empresas (simples)', en: 'Corporate reputation model (simple)' },
    about: {
      pt: 'Tenta explicar como a competência da empresa e a simpatia por ela afetam a satisfação e a lealdade do cliente.',
      en: 'Tries to explain how a company’s competence and likeability affect customer satisfaction and loyalty.',
    },
  },
  {
    ...corporate, id: 'corp-extended', active: 1,
    title: { pt: 'Modelo de reputação de empresas (completo)', en: 'Corporate reputation model (full)' },
    about: {
      pt: 'Acrescenta o que forma a reputação: qualidade, desempenho, responsabilidade social e atratividade, e segue até a lealdade.',
      en: 'Adds what forms the reputation: quality, performance, social responsibility and attractiveness, and goes on to loyalty.',
    },
  },
  {
    id: 'influencer',
    title: { pt: 'Modelo de influenciadores digitais', en: 'Social media influencers model' },
    about: {
      pt: 'Tenta explicar como a conexão com um influenciador afeta a vontade de comprar o que ele divulga e quanto a pessoa pagaria.',
      en: 'Tries to explain how the connection with an influencer affects the wish to buy what they promote and how much the person would pay.',
    },
    source: { pt: '222 respostas · pacote seminr', en: '222 answers · seminr package' }, link: 'https://cran.r-project.org/package=seminr',
    file: 'influencer_data.json', dataName: 'Influencer', missingCodes: [],
    models: [
      {
        name: { pt: 'Influenciadores', en: 'Influencers' },
        constructs: [
          ['SIC', 'B', seq('sic_', 7), 0, 160, 'left'],
          ['PL', 'A', seq('pl_', 4), 280, 0, 'top'],
          ['PQ', 'A', seq('pq_', 4), 280, 320, 'bottom'],
          ['PIC', 'A', seq('pic_', 5), 620, 340, 'bottom'],
          ['PI', 'A', seq('pi_', 5), 580, 60, 'top'],
          ['WTP', 'A', ['wtp'], 820, 60, 'right'],
        ],
        paths: [['SIC', 'PL'], ['SIC', 'PQ'], ['SIC', 'PI'], ['PL', 'PI'], ['PQ', 'PI'], ['PIC', 'PI'], ['PI', 'WTP']],
        moderations: [['PIC', 'PQ', 'PI']],
      },
    ],
  },
  {
    id: 'ecsi',
    title: { pt: 'Modelo de satisfação em telefonia móvel', en: 'Mobile phone satisfaction model' },
    about: {
      pt: 'Tenta explicar o que deixa o cliente satisfeito com a operadora e como a satisfação afeta a lealdade dele.',
      en: 'Tries to explain what makes customers satisfied with their operator and how satisfaction affects their loyalty.',
    },
    source: { pt: '250 respostas · Tenenhaus et al. (2005), pacote seminr', en: '250 answers · Tenenhaus et al. (2005), seminr package' }, link: 'https://cran.r-project.org/package=seminr',
    file: 'mobi.json', dataName: 'Mobi', missingCodes: [],
    models: [ecsi, uncomplaining],
  },
  {
    id: 'bfi', onData: true,
    title: { pt: 'Rede de personalidade', en: 'Personality network' },
    about: {
      pt: 'Mostra como 25 perguntas sobre cinco traços de personalidade se ligam entre si, sem dizer qual causa qual.',
      en: 'Shows how 25 questions about five personality traits connect to each other, without saying which causes which.',
    },
    source: { pt: '2.800 respostas · projeto SAPA, pacote psych', en: '2,800 answers · SAPA project, psych package' }, link: 'https://cran.r-project.org/package=psych',
    file: 'bfi.json', dataName: 'bfi', missingCodes: [],
    models: [
      {
        name: { pt: 'Cinco traços', en: 'Five traits' },
        constructs: [
          ['Agreeableness', 'A', seq('A', 5), 0, 0, 'left'],
          ['Conscientiousness', 'A', seq('C', 5), 0, 300, 'left'],
          ['Extraversion', 'A', seq('E', 5), 380, 0, 'right'],
          ['Neuroticism', 'A', seq('N', 5), 380, 300, 'right'],
          ['Openness', 'A', seq('O', 5), 190, 560, 'bottom'],
        ],
        paths: [],
      },
    ],
  },
  ...institutional,
  ...politics,
  ...music,
  ...samples,
]

function build(s: ModelSpec, lang: 'pt' | 'en', name: (id: string) => string): Model {
  const constructs: Construct[] = s.constructs.map(([id, mode, items, x, y, side]) => ({ id: uid('c'), name: name(id), mode, items: items.map(name), x, y, side }))
  const id = new Map(s.constructs.map(([key], i) => [key, constructs[i].id]))
  s.constructs.forEach(([key], i) => { if (s.dimensions?.[key]) constructs[i].dimensions = s.dimensions[key].map((d) => id.get(d)!) })
  const paths = s.paths.map(([a, b]) => ({ id: uid('r'), source: id.get(a)!, target: id.get(b)! }))
  const moderations = (s.moderations ?? []).map(([m, iv, to]) => ({
    id: uid('w'),
    moderator: id.get(m)!,
    path: paths.find((p) => p.source === id.get(iv) && p.target === id.get(to))!.id,
  }))
  return { id: uid('m'), name: s.name[lang], constructs, paths, moderations, notes: [] }
}

type Stored = { name: string; values: (number | null)[]; levels?: string[] } | { name: string; text: (string | null)[] }
/** `models` vazio abre só os dados, para o tutorial. `model` diz qual modelo abre ativo. */
export async function openExample(e: Example, lang: 'pt' | 'en', withModels = true, model = e.active ?? 0): Promise<Project> {
  const res = await fetch(new URL(`examples/${e.file}`, document.baseURI))
  if (!res.ok) throw new Error(`${e.file}: ${res.status}`)
  const { columns } = (await res.json()) as { columns: Stored[] }
  const name = (id: string) => e.labels?.[id]?.[lang] ?? id
  const models = withModels && e.models.length
    ? e.models.map((m) => build(m, lang, name))
    : [{ id: uid('m'), name: lang === 'pt' ? 'Meu primeiro modelo' : 'My first model', constructs: [], paths: [], moderations: [], notes: [] }]
  const read = (c: Stored): Column => {
    if ('text' in c) return { name: name(c.name), kind: 'text', values: c.text }
    if (!c.levels) return { name: name(c.name), kind: 'number', values: c.values }
    const levels = c.levels.map((v) => answers[v]?.[lang] ?? v)
    return { name: name(c.name), kind: 'text', values: c.values.map((v) => (v === null ? null : levels[v])) }
  }
  const data = columns.map(read)
  return {
    format: 'plsweb', version: 1, id: uid('p'), name: withModels ? e.title[lang].split(/:| \(/)[0] : 'Tutorial', updatedAt: Date.now(),
    dataset: { revision: uid('d'), name: e.labels ? e.title[lang] : e.dataName, rows: data[0].values.length, missingCodes: e.missingCodes, columns: data },
    models, activeModel: (models[withModels ? model : 0] ?? models[0]).id, settings: e.complete ? { ...defaultSettings, missing: 'casewise' } : defaultSettings, results: {}, audit: emptyAudit(),
    ...(withModels ? { example: e.id } : {}),
  }
}
