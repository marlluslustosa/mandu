import type { Key } from '../data/recipes.ts'
import type { T } from '../i18n.ts'
import type { CommandId } from './commands.ts'
import type { Look } from './look.ts'

/** Um comando, uma análise (`data:` ou `model:`), um traço, um submenu, um atalho com outro nome (`open`) ou uma escolha. */
export type Entry = CommandId | Key | '-' | { label: string; entries: Entry[] } | { label: string; open: Key } | { choice: 'engine' | 'look' | 'language' }
export interface Menu { label: string; entries: Entry[] }

const helpMenu = (t: T, look: Look): Menu => ({
  label: t('Ajuda', 'Help'),
  entries: ['help', 'ask', 'videos', 'guide', 'replica', 'plan', 'tutorial', ...(look !== 'sheet' ? ['smartpls' as const] : []), 'shortcuts', '-', 'install', 'mandu', 'about'],
})

const mandu = (t: T): Menu[] => [
  { label: t('Arquivo', 'File'), entries: ['home', 'projects', 'examples', '-', 'import', 'prepare', '-', 'open', 'save'] },
  { label: t('Editar', 'Edit'), entries: ['undo', 'redo', '-', 'copy', 'paste', 'selectAll', 'remove', '-', 'fromData', 'modelText', 'versions', 'organize'] },
  { label: t('Calcular', 'Calculate'), entries: ['pls', 'bootstrap', 'predict', 'more', 'dataMore', '-', 'sample', 'settings'] },
  { label: 'R', entries: ['studio', 'rcode', 'console', 'verify', '-', { choice: 'engine' }] },
]

/** Na ordem em que quem calcula modelos de caminhos procura. A simulação fica com o tamanho da amostra. */
const modelAnalyses: Key[] = [
  'model:groups', 'model:invariance', 'model:nested', 'model:fimix', 'model:pos', 'model:tree', 'model:nca', 'model:qca', 'model:curves', 'model:copula', 'model:pcm',
  'model:cta', 'model:redundancy', 'model:cbsem', 'model:plausibility', 'model:models', 'model:exactFit',
]

const sheet = (t: T): Menu[] => [
  { label: t('Arquivo', 'File'), entries: ['home', 'projects', 'examples', '-', 'import', 'open', '-', 'save'] },
  { label: t('Editar', 'Edit'), entries: ['undo', 'redo', '-', 'copy', 'paste', 'selectAll', 'remove'] },
  { label: t('Exibir', 'View'), entries: ['viewRows', 'viewColumns', 'viewModel', 'viewReport', '-', { choice: 'look' }, '-', { choice: 'language' }] },
  { label: t('Dados', 'Data'), entries: ['labels', 'cases', '-', 'prepare'] },
  { label: t('Transformar', 'Transform'), entries: ['combine', 'values', 'reverse', '-', 'fill', 'scores'] },
  {
    label: t('Analisar', 'Analyze'),
    entries: [
      { label: t('Análise de poder', 'Power analysis'), entries: ['sample', 'model:simulation'] },
      { label: t('Meta-análise', 'Meta-analysis'), entries: ['data:meta'] },
      { label: t('Estatísticas descritivas', 'Descriptive statistics'), entries: ['data:describe', 'data:inspect', 'data:crosstab'] },
      { label: t('Comparar médias', 'Compare means'), entries: ['data:compare', 'data:repeated', 'data:did'] },
      {
        label: t('Modelo linear geral', 'General linear model'),
        entries: [
          { label: t('Univariado: ANOVA e ANCOVA…', 'Univariate: ANOVA and ANCOVA…'), open: 'data:compare' },
          { label: t('Medidas repetidas…', 'Repeated measures…'), open: 'data:repeated' },
        ],
      },
      { label: t('Modelos mistos', 'Mixed models'), entries: ['data:multilevel', 'data:growth', 'data:dyads'] },
      { label: t('Correlacionar', 'Correlate'), entries: ['data:relate', 'data:canonical'] },
      { label: t('Regressão', 'Regression'), entries: ['data:regression', 'data:process', 'data:surface'] },
      { label: t('Log-linear', 'Loglinear'), entries: ['data:loglinear'] },
      { label: t('Redes neurais', 'Neural networks'), entries: ['data:neural'] },
      { label: t('Classificar', 'Classify'), entries: ['data:clusters', 'data:types', 'data:rules', 'data:discriminant', 'data:roc', 'data:causal'] },
      { label: t('Redução de dimensão', 'Dimension reduction'), entries: ['data:factor'] },
      { label: t('Escala', 'Scale'), entries: ['data:reliability', 'data:agreement', 'data:items', 'data:dif', 'data:careless'] },
      {
        label: t('Testes não paramétricos', 'Nonparametric tests'),
        entries: [
          { label: t('Amostras independentes: Mann-Whitney e Kruskal-Wallis…', 'Independent samples: Mann-Whitney and Kruskal-Wallis…'), open: 'data:compare' },
          { label: t('Amostras relacionadas: Wilcoxon e Friedman…', 'Related samples: Wilcoxon and Friedman…'), open: 'data:repeated' },
          'data:change',
          { label: t('Qui-quadrado…', 'Chi-square…'), open: 'data:crosstab' },
        ],
      },
      { label: t('Previsão e tempo', 'Forecasting and time'), entries: ['data:series', 'data:panel', 'data:stability'] },
      { label: t('Sobrevivência', 'Survival'), entries: ['data:survival'] },
      { label: t('Redes', 'Networks'), entries: ['data:network', 'data:networks'] },
      '-',
      { label: t('Equações estruturais: montar', 'Structural equations: build'), entries: ['viewModel', 'fromData', 'modelText', 'organize', 'versions'] },
      { label: t('Equações estruturais: calcular', 'Structural equations: calculate'), entries: ['pls', 'bootstrap', 'predict', 'ipma', '-', ...modelAnalyses, '-', 'settings'] },
    ],
  },
  { label: t('Gráficos', 'Graphs'), entries: ['figure', 'svg', 'png'] },
  { label: t('Utilitários', 'Utilities'), entries: ['studio', 'rcode', 'console', 'verify', '-', { choice: 'engine' }] },
]

const diagram = (t: T): Menu[] => [
  { label: t('Arquivo', 'File'), entries: ['home', 'projects', 'examples', '-', 'import', 'prepare', '-', 'open', 'save', '-', 'figure', 'svg', 'png'] },
  { label: t('Editar', 'Edit'), entries: ['undo', 'redo', '-', 'copy', 'paste', 'selectAll', 'remove', '-', 'fromData', 'modelText', 'organize', 'versions'] },
  { label: t('Exibir', 'View'), entries: ['viewRows', 'viewColumns', 'viewModel', 'viewReport'] },
  { label: t('Aparência', 'Appearance'), entries: [{ choice: 'look' }] },
  {
    label: t('Calcular', 'Calculate'),
    entries: [
      'pls', 'bootstrap', 'predict', 'ipma', '-',
      { label: t('Grupos e segmentos', 'Groups and segments'), entries: ['model:groups', 'model:invariance', 'model:nested', 'model:fimix', 'model:pos', 'model:tree'] },
      { label: t('Efeitos', 'Effects'), entries: ['model:nca', 'model:qca', 'model:curves', 'model:copula', 'model:pcm'] },
      { label: t('Mensuração e modelo', 'Measurement and model'), entries: ['model:cta', 'model:redundancy', 'model:cbsem', 'model:plausibility', 'model:models', 'model:exactFit'] },
      '-', 'data:regression', 'data:process', 'dataMore', '-', 'sample', 'model:simulation', 'settings',
    ],
  },
  { label: 'R', entries: ['studio', 'rcode', 'console', 'verify', '-', { choice: 'engine' }] },
  { label: t('Idioma', 'Language'), entries: [{ choice: 'language' }] },
]

/** Sem projeto aberto só cabe a ajuda: os outros menus não teriam sobre o que agir. */
export const menusOf = (look: Look, t: T, open: boolean): Menu[] =>
  [...(open ? { mandu, sheet, diagram }[look](t) : []), helpMenu(t, look)]
