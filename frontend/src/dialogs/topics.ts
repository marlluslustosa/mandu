import { definitionOf, type AnalysisId } from '../analyses/index.ts'
import { analysisIds } from '../analyses/compute.ts'
import type { Key, ModelTask } from '../data/recipes.ts'
import type { T } from '../i18n.ts'
import { dataAnalysisIds, type DataAnalysisId } from '../stats/compute.ts'
import { dataDefinition, type Theme } from '../stats/index.ts'

export interface Described { question: string; lead: string; name: string }

const tasks = (t: T): Record<ModelTask, Described> => ({
  pls: { name: t('Modelo de caminhos (PLS-SEM)', 'Path model (PLS-SEM)'), question: t('O que explica o quê?', 'What explains what?'), lead: t('Desenha os conceitos, liga com setas e mostra a força de cada uma.', 'Draws the concepts, links them with arrows and shows how strong each one is.') },
  formative: { name: t('Constructo formativo', 'Formative construct'), question: t('Que partes formam um conceito?', 'Which parts form a concept?'), lead: t('Mostra quanto cada indicador pesa em um conceito feito de partes diferentes.', 'Shows how much each indicator weighs in a concept made of different parts.') },
  moderation: { name: t('Moderação', 'Moderation'), question: t('Uma variável muda a força de um efeito?', 'Does a variable change the strength of an effect?'), lead: t('Vê se o efeito cresce ou diminui conforme outra variável.', 'Sees whether the effect grows or shrinks depending on another variable.') },
  higher: { name: t('Constructo de ordem superior', 'Higher-order construct'), question: t('Dá para juntar conceitos em um maior?', 'Can concepts be joined into a larger one?'), lead: t('Trata duas ou mais dimensões como partes de um conceito só.', 'Treats two or more dimensions as parts of a single concept.') },
  bootstrap: { name: 'Bootstrapping', question: t('Quais efeitos são significativos?', 'Which effects are significant?'), lead: t('Refaz o modelo em milhares de reamostras e dá o intervalo de cada efeito.', 'Refits the model on thousands of resamples and gives the interval of each effect.') },
  predict: { name: 'PLSpredict', question: t('O modelo prevê casos novos?', 'Does the model predict new cases?'), lead: t('Esconde parte dos casos, prevê as respostas deles e mede o erro.', 'Hides part of the cases, predicts their answers and measures the error.') },
  ipma: { name: t('Mapa de importância e desempenho', 'Importance-performance map'), question: t('O que melhorar primeiro?', 'What should be improved first?'), lead: t('Cruza o que mais pesa no resultado com o que ainda vai mal.', 'Crosses what weighs most on the outcome with what is still doing poorly.') },
  sample: { name: t('Tamanho da amostra', 'Sample size'), question: t('Quantos respondentes eu preciso?', 'How many respondents do I need?'), lead: t('Diz o tamanho da amostra para perceber o menor efeito que importa.', 'Tells the sample size needed to detect the smallest effect that matters.') },
})
/** Nome, pergunta e resumo de qualquer análise da ferramenta. */
export function describe(key: Key, t: T): Described {
  const [kind, id] = key.split(':') as ['model' | 'data', string]
  const d = kind === 'data' ? dataDefinition(id as DataAnalysisId, t) : analysisIds.includes(id as AnalysisId) ? definitionOf(id as AnalysisId, t) : tasks(t)[id as ModelTask]
  return { question: d.question, lead: d.lead, name: d.name }
}

/** As análises que partem do modelo, do jeito que a janela Mais análises as separa. */
export const modelTopics = (t: T): { title: string; ids: (AnalysisId | 'sample')[] }[] => [
  { title: t('Sobre as pessoas', 'About the people'), ids: ['groups', 'invariance', 'nested', 'tree', 'fimix', 'pos', 'sample', 'simulation'] },
  { title: t('Sobre os efeitos', 'About the effects'), ids: ['nca', 'curves', 'qca', 'copula', 'pcm'] },
  { title: t('Sobre os constructos', 'About the constructs'), ids: ['cta', 'redundancy'] },
  { title: t('Sobre o modelo inteiro', 'About the whole model'), ids: ['cbsem', 'plausibility', 'models', 'exactFit'] },
]
const themes = (t: T): { id: Theme; title: string }[] => [
  { id: 'prepare', title: t('As perguntas e as respostas estão boas?', 'Are the questions and the answers good?') },
  { id: 'groups', title: t('Há diferença entre grupos?', 'Is there a difference between groups?') },
  { id: 'relations', title: t('O que se relaciona com o quê?', 'What is related to what?') },
  { id: 'network', title: t('Como as perguntas se ligam umas às outras?', 'How do the questions link to each other?') },
  { id: 'time', title: t('O que muda com o tempo?', 'What changes over time?') },
  { id: 'measure', title: t('Avaliadores, testes e outros estudos', 'Raters, tests and other studies') },
]
/** As análises que só precisam dos dados, por tema. */
export const dataTopics = (t: T): { title: string; ids: DataAnalysisId[] }[] =>
  themes(t).map(({ id, title }) => ({ title, ids: dataAnalysisIds.filter((k) => dataDefinition(k, t).theme === id) }))

/** Tudo o que a ferramenta faz, na ordem em que se costuma precisar. */
export const allTopics = (t: T): { title: string; keys: Key[] }[] => [
  { title: t('O que explica o quê, com um modelo', 'What explains what, with a model'), keys: ['pls', 'formative', 'moderation', 'higher', 'bootstrap', 'predict', 'ipma'].map((k) => `model:${k}` as Key) },
  ...dataTopics(t).map((x) => ({ title: x.title, keys: x.ids.map((k): Key => `data:${k}`) })),
  { title: t('Ir mais fundo no modelo', 'Go deeper into the model'), keys: modelTopics(t).flatMap((x) => x.ids.map((k): Key => `model:${k}`)) },
]
