import type { Key } from '../data/recipes.ts'
import { describe } from '../dialogs/topics.ts'
import type { T } from '../i18n.ts'
import type { CommandId } from './commands.ts'
import { frameOf, type Look } from './look.ts'

/** Um comando, uma análise (`data:` ou `model:`), um traço, um submenu, um atalho com outro nome (`open`) ou uma escolha. */
export type Entry = CommandId | Key | '-' | { label: string; entries: Entry[] } | { label: string; open: Key } | { choice: 'engine' | 'look' | 'language' }
export interface Menu { label: string; entries: Entry[] }

const helpMenu = (t: T, look: Look): Menu => ({
  label: t('Ajuda', 'Help'),
  entries: ['help', 'ask', 'hints', 'videos', 'guide', 'replica', 'plan', 'tutorial', ...(look === 'command' ? ['stata' as const] : look !== 'sheet' ? ['smartpls' as const] : []), 'shortcuts', '-', 'offline', 'install', 'mandu', 'about'],
})

/** A base como está agora, fora do projeto. */
const getData = (t: T): Entry => ({ label: t('Baixar a base de dados', 'Download the data'), entries: ['dataXlsx', 'dataCsv'] })

const mandu = (t: T): Menu[] => [
  { label: t('Arquivo', 'File'), entries: ['home', 'blank', 'projects', 'examples', '-', 'import', 'tidy', 'prepare', getData(t), '-', 'open', 'save'] },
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
  { label: t('Arquivo', 'File'), entries: ['home', 'blank', 'projects', 'examples', '-', 'import', getData(t), '-', 'open', 'save'] },
  { label: t('Editar', 'Edit'), entries: ['undo', 'redo', '-', 'copy', 'paste', 'selectAll', 'remove'] },
  { label: t('Exibir', 'View'), entries: ['viewRows', 'viewColumns', 'viewModel', 'viewReport', '-', { choice: 'look' }, '-', { choice: 'language' }] },
  { label: t('Dados', 'Data'), entries: ['tidy', '-', 'labels', 'cases', 'split', 'weight', '-', 'join', 'reshape', '-', 'prepare'] },
  { label: t('Transformar', 'Transform'), entries: ['formula', 'combine', 'values', 'reverse', '-', 'fill', 'scores'] },
  {
    label: t('Analisar', 'Analyze'),
    entries: [
      { label: t('Análise de poder', 'Power analysis'), entries: ['sample', 'model:simulation'] },
      { label: t('Meta-análise', 'Meta-analysis'), entries: ['data:meta'] },
      { label: t('Estatísticas descritivas', 'Descriptive statistics'), entries: ['data:describe', 'data:inspect', 'data:crosstab', 'data:risk', 'data:survey'] },
      { label: t('Comparar médias', 'Compare means'), entries: ['data:compare', 'data:reference', 'data:repeated', 'data:did', 'data:waves', 'data:synthetic'] },
      {
        label: t('Modelo linear geral', 'General linear model'),
        entries: [
          { label: t('Univariado: ANOVA e ANCOVA…', 'Univariate: ANOVA and ANCOVA…'), open: 'data:compare' },
          { label: t('Medidas repetidas…', 'Repeated measures…'), open: 'data:repeated' },
        ],
      },
      { label: t('Modelos mistos', 'Mixed models'), entries: ['data:multilevel', 'data:growth', 'data:dyads'] },
      { label: t('Correlacionar', 'Correlate'), entries: ['data:relate', 'data:canonical'] },
      { label: t('Regressão', 'Regression'), entries: ['data:regression', 'data:special', 'data:process', 'data:surface', 'data:lasso'] },
      { label: t('Log-linear', 'Loglinear'), entries: ['data:loglinear'] },
      { label: t('Redes neurais', 'Neural networks'), entries: ['data:neural'] },
      { label: t('Classificar', 'Classify'), entries: ['data:clusters', 'data:types', 'data:rules', 'data:forest', 'data:discriminant', 'data:roc', 'data:causal'] },
      { label: t('Redução de dimensão', 'Dimension reduction'), entries: ['data:factor', 'data:mapping'] },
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
      { label: t('Redes', 'Networks'), entries: ['data:network', 'data:networks', 'data:arrows'] },
      '-',
      { label: t('Equações estruturais: montar', 'Structural equations: build'), entries: ['viewModel', 'fromData', 'modelText', 'organize', 'versions'] },
      { label: t('Equações estruturais: calcular', 'Structural equations: calculate'), entries: ['pls', 'bootstrap', 'predict', 'ipma', '-', ...modelAnalyses, '-', 'settings'] },
    ],
  },
  { label: t('Gráficos', 'Graphs'), entries: ['data:chart', '-', 'figure', 'svg', 'png'] },
  { label: t('Utilitários', 'Utilities'), entries: ['studio', 'rcode', 'console', 'verify', '-', { choice: 'engine' }] },
]

const diagram = (t: T): Menu[] => [
  { label: t('Arquivo', 'File'), entries: ['home', 'blank', 'projects', 'examples', '-', 'import', 'tidy', 'prepare', getData(t), '-', 'open', 'save', '-', 'figure', 'svg', 'png'] },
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

/** Na ordem do menu Statistics: resumos, modelos lineares, respostas por tipo, tempo, medidas. */
const command = (t: T): Menu[] => [
  { label: t('Arquivo', 'File'), entries: ['home', 'blank', 'projects', 'examples', '-', 'import', getData(t), '-', 'open', 'save'] },
  { label: t('Editar', 'Edit'), entries: ['undo', 'redo', '-', 'copy', 'paste', 'selectAll', 'remove'] },
  {
    label: t('Dados', 'Data'),
    entries: [
      'viewRows', 'viewColumns', 'labels', '-',
      { label: t('Criar ou mudar dados', 'Create or change data'), entries: ['formula', 'combine', 'values', 'reverse', 'fill', 'scores'] },
      { label: t('Combinar e reestruturar', 'Combine and restructure'), entries: ['join', 'reshape'] },
      '-', 'cases', 'split', 'weight', '-', 'tidy', 'prepare',
    ],
  },
  { label: t('Gráficos', 'Graphics'), entries: ['data:chart', '-', 'figure', 'svg', 'png'] },
  {
    label: t('Estatísticas', 'Statistics'),
    entries: [
      {
        label: t('Resumos, tabelas e testes', 'Summaries, tables, and tests'),
        entries: [
          'data:describe', 'data:inspect', 'data:crosstab', '-', 'data:compare', 'data:reference', 'data:repeated', 'data:change', '-', 'data:relate',
          { label: t('Não paramétricos: Mann-Whitney e Kruskal-Wallis…', 'Nonparametric: Mann-Whitney and Kruskal-Wallis…'), open: 'data:compare' },
          { label: t('Não paramétricos: Wilcoxon e Friedman…', 'Nonparametric: Wilcoxon and Friedman…'), open: 'data:repeated' },
        ],
      },
      {
        label: t('Modelos lineares e relacionados', 'Linear models and related'),
        entries: [
          'data:regression', 'data:special', { label: t('ANOVA e ANCOVA…', 'ANOVA and ANCOVA…'), open: 'data:compare' }, 'data:process', 'data:surface', 'data:loglinear', 'data:lasso',
        ],
      },
      {
        label: t('Resultados binários, ordinais e contagens', 'Binary, ordinal, and count outcomes'),
        entries: [
          { label: t('Logística, ordinal, multinomial e Poisson…', 'Logistic, ordinal, multinomial, and Poisson…'), open: 'data:regression' }, { label: t('Probit, tobit e proporções…', 'Probit, tobit and proportions…'), open: 'data:special' },
          { label: t('Logística condicional…', 'Conditional logistic…'), open: 'data:special' }, { label: t('Contagens com zeros em excesso…', 'Counts with excess zeros…'), open: 'data:special' }, 'data:roc',
        ],
      },
      { label: t('Modelos multinível', 'Multilevel models'), entries: ['data:multilevel', { label: t('Multinível logístico e de contagem…', 'Multilevel logistic and count…'), open: 'data:special' }, 'data:growth', 'data:dyads'] },
      { label: t('Causa e efeito misturados', 'Mixed cause and effect'), entries: [{ label: t('Variáveis instrumentais e seleção de Heckman…', 'Instrumental variables and Heckman selection…'), open: 'data:special' }] },
      { label: t('Dados longitudinais e séries', 'Longitudinal data and series'), entries: [{ label: t('Painel: efeitos fixos e aleatórios…', 'Panel: fixed and random effects…'), open: 'data:special' }, { label: t('Painel dinâmico: Arellano-Bond…', 'Dynamic panel: Arellano-Bond…'), open: 'data:special' }, 'data:panel', 'data:stability', 'data:series'] },
      { label: t('Sobrevivência', 'Survival analysis'), entries: ['data:survival'] },
      { label: t('Epidemiologia', 'Epidemiology and related'), entries: ['data:risk'] },
      { label: t('Efeitos de tratamento', 'Treatment effects'), entries: ['data:causal', 'data:did', 'data:waves', 'data:synthetic', { label: t('Regressão descontínua…', 'Regression discontinuity…'), open: 'data:special' }] },
      { label: t('Pesquisas com plano amostral', 'Survey data analysis'), entries: ['data:survey'] },
      { label: t('Meta-análise', 'Meta-analysis'), entries: ['data:meta'] },
      { label: t('Análise multivariada', 'Multivariate analysis'), entries: ['data:factor', 'data:canonical', 'data:discriminant', 'data:clusters', 'data:types', 'data:mapping'] },
      { label: t('Escalas e itens (TRI)', 'Scales and items (IRT)'), entries: ['data:reliability', 'data:items', 'data:dif', 'data:agreement', 'data:careless'] },
      { label: t('Árvores e redes neurais', 'Trees and neural networks'), entries: ['data:rules', 'data:forest', 'data:neural'] },
      { label: t('Redes psicológicas e de causas', 'Psychological and causal networks'), entries: ['data:network', 'data:networks', 'data:arrows'] },
      '-',
      { label: t('Equações estruturais: montar', 'Structural equations: build'), entries: ['viewModel', 'fromData', 'modelText', 'organize', 'versions'] },
      { label: t('Equações estruturais: calcular', 'Structural equations: calculate'), entries: ['pls', 'bootstrap', 'predict', 'ipma', '-', ...modelAnalyses, '-', 'settings'] },
      '-',
      { label: t('Poder e tamanho da amostra', 'Power and sample size'), entries: ['sample', 'model:simulation'] },
    ],
  },
  { label: 'R', entries: ['studio', 'rcode', 'console', 'verify', '-', { choice: 'engine' }] },
  { label: t('Janela', 'Window'), entries: ['viewModel', 'viewReport', '-', { choice: 'look' }, '-', { choice: 'language' }] },
]

/** Sem projeto aberto só cabe a ajuda: os outros menus não teriam sobre o que agir. */
export const menusOf = (look: Look, t: T, open: boolean): Menu[] =>
  [...(open ? { mandu, sheet, diagram, command }[frameOf(look)](t) : []), helpMenu(t, look)]

/** Comandos que a análise guiada também cita pelo nome. */
export const commandLabels = (t: T) => ({
  pls: t('Algoritmo PLS-SEM', 'PLS-SEM algorithm'),
  bootstrap: 'Bootstrapping…',
  predict: 'PLSpredict…',
  sample: t('Tamanho da amostra…', 'Sample size…'),
  dataMore: t('Outras análises, só com os dados…', 'Other analyses, data only…'),
})
export type Named = Key | keyof ReturnType<typeof commandLabels>

/** Nomes que quem usa o menu Analisar procura; as outras análises ficam com o nome da ferramenta. */
const known = (t: T): Partial<Record<Key, string>> => ({
  'data:compare': t('Teste t e ANOVA', 't-test and ANOVA'),
  'data:repeated': t('Amostras emparelhadas e medidas repetidas', 'Paired samples and repeated measures'),
  'data:items': t('Teoria de resposta ao item', 'Item response theory'),
  'data:survival': t('Análise de sobrevivência', 'Survival analysis'),
  'data:types': t('Classes e perfis latentes', 'Latent classes and profiles'),
  'data:multilevel': t('Modelos multinível', 'Multilevel models'),
  'model:invariance': t('Permutação e invariância (MICOM)', 'Permutation and invariance (MICOM)'),
  'model:groups': t('Análise multigrupo (MGA)', 'Multigroup analysis (MGA)'),
  'model:cbsem': 'CB-SEM',
})
export const analysisLabel = (key: Key, t: T) => `${known(t)[key] ?? describe(key, t).name}…`

/** O caminho em uma frase, sem o ponto. */
export function sayPath(p: MenuPath, t: T): string {
  const [first, ...rest] = p.names
  const last = rest.pop()!.replace(/…$/, '')
  const middle = rest.map((n) => t(`, depois em ${n}`, `, then ${n}`)).join('')
  return t(`No alto, clique em ${first}${middle} e escolha ${last}`, `At the top, click ${first}${middle} and choose ${last}`)
}

/** O caminho até um item: `at` marca cada menu na tela (`data-menu`), do primeiro ao item, e `names` é o que se lê neles. */
export interface MenuPath { at: string[]; names: string[] }
export function pathTo(look: Look, t: T, item: Named): MenuPath | null {
  const walk = (es: Entry[], up: MenuPath): MenuPath | null => {
    for (const [i, e] of es.entries()) {
      const at = [...up.at, `${up.at.at(-1)}.${i}`]
      if (e === item) return { at, names: [...up.names, item.includes(':') ? analysisLabel(item as Key, t) : commandLabels(t)[item as keyof ReturnType<typeof commandLabels>]] }
      const found = typeof e === 'object' && 'entries' in e ? walk(e.entries, { at, names: [...up.names, e.label] }) : null
      if (found) return found
    }
    return null
  }
  for (const [i, m] of menusOf(look, t, true).entries()) {
    const found = walk(m.entries, { at: [`${i}`], names: [m.label] })
    if (found) return found
  }
  return null
}
