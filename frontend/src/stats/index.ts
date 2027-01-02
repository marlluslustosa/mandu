import type { T } from '../i18n.ts'
import { slowNote } from '../report/slow.ts'
import { chartName, chartScript, chartSection } from './chart.report.ts'
import { kindsFor, MOST_COLORS, type ChartKind } from './chart.ts'
import type { NumberField } from '../analyses/index.ts'
export type { NumberField }
import { matrixNotice } from '../data/matrix.ts'
import type { Column, Dataset } from '../model/types.ts'
import type { Missing, Section } from '../report/types.ts'
import { blankRows, dataKey, levelsOf, namedInR } from './columns.ts'
import { onlyName, scoped, scopeInR, scopeText, weightFor } from './scope.ts'
import { weightedScript } from './weighted.report.ts'
import { isDataAnalysis, type DataAnalysisId, type DataOptionsOf, type DataResultOf, type DataRun } from './compute.ts'
import { describeScript, describeSection } from './describe.report.ts'
import { general } from './general.ts'
import { inspectScript, inspectSection } from './inspect.report.ts'
import { FEW_SCALES, carelessScript, carelessSection } from './careless.report.ts'
import { LEAST_SCALES, scalesOf } from './careless.ts'
import { processName, processScript, processSection } from './process.report.ts'
import { fillIds, type FillId } from './filled.ts'
import { filledScript, withFilled } from './filled.report.ts'
import { familyName, regressionScript, regressionSection } from './regression.report.ts'
import { familyOf, MAX_LEVELS } from './regression.ts'
import { spssNotes } from './spss.ts'
import { wide } from './wide.ts'
import type { DataOptions } from './types.ts'

/** Um lugar que a janela pede para preencher com colunas dos dados. */
export interface Role {
  key: string
  label: string
  hint: string
  /** `cluster` são muitos grupos com várias pessoas em cada um, como turmas. */
  kind: 'number' | 'category' | 'any' | 'cluster'
  min: number
  max: number
  /** Fica recolhido em Mais opções. */
  more?: boolean
  /** Só aparece com estas escolhas. */
  when?(o: DataOptions): boolean
}
/** Os lugares que valem com as escolhas feitas. */
export const rolesFor = (d: { roles: Role[] }, o: DataOptions): Role[] => d.roles.filter((r) => r.when?.(o) ?? true)
/** Colunas que cabem em um papel: categorias precisam de poucos valores. */
export const fits = (role: Role, c: Column, levels: number) => levels > 1 && (role.kind === 'cluster' ? levels >= 5 && levels <= c.values.length / 2 : role.kind === 'any' || (role.kind === 'number' ? c.kind === 'number' : levels <= 12))
export interface Choice {
  key: string
  label: string
  /** Vem antes das colunas, porque decide quais são pedidas. */
  first?: boolean
  hint?: string
  options: { value: string; label: string }[]
  /** Fica à vista, fora de Mais opções, quando as colunas escolhidas pedem a decisão. */
  when?(o: DataOptions, d: Dataset): boolean
  /** Só estas opções cabem nas colunas escolhidas. */
  allowed?(o: DataOptions, d: Dataset): string[]
  /** As opções vêm das respostas de uma coluna; `value` diz qual vale quando ninguém escolheu. */
  list?(o: DataOptions, d: Dataset): { value: string; label: string }[]
  value?(o: DataOptions, d: Dataset): string
  /** Não se aplica às colunas escolhidas. */
  hidden?(o: DataOptions, d: Dataset): boolean
}
/** Agrupa as perguntas na janela Outras análises. */
export type Theme = 'prepare' | 'groups' | 'relations' | 'network' | 'time' | 'measure'
export interface Definition<O, R> {
  theme: Theme
  name: string
  question: string
  lead: string
  roles: Role[]
  defaults: O
  /** Guarda de que constructo do modelo aberto é cada coluna. */
  blocks?: boolean
  /** Primeira escolha, a partir dos indicadores do modelo aberto. */
  start?(items: string[]): DataOptions['roles']
  fields: NumberField[]
  choices?: Choice[]
  /** Papéis cujas colunas de poucos números podem ser lidas como categorias. */
  categories?: string[]
  /** Respostas de uma coluna que se podem marcar, em Mais opções. */
  marks?: { key: string; label: string; hint: string; list(o: DataOptions, d: Dataset): string[] }
  /** O que vai ser feito com as colunas escolhidas, ou por que não dá. */
  plan?(o: DataOptions, d: Dataset): { text: string; blocked?: boolean } | null
  title(o: DataOptions): string
  sections(r: R): Section[]
  script(r: R, o: DataOptions, all: string): string
}
const seed = (t: T): NumberField => ({ key: 'seed', label: t('Semente aleatória', 'Random seed'), min: 1, max: 2e9, hint: t('A mesma semente repete exatamente o mesmo resultado.', 'The same seed reproduces exactly the same result.') })

const blanksChoice = (id: DataAnalysisId, t: T): Choice => ({
  key: 'blanks', label: t('Quem deixou resposta em branco', 'Those who left a blank answer'),
  when: (o, d) => o.method !== 'kendall' && !weightFor(d, id) && blankRows(o, d) > 0,
  hint: t('Preencher usa todos os casos e leva em conta a dúvida do preenchimento. Saem também os números sem preencher, para comparar.', 'Filling uses all the cases and takes the uncertainty of the filling into account. The numbers without filling also come out, to compare.'),
  options: [{ value: 'drop', label: t('Fica de fora desta análise', 'Stays out of this analysis') }, { value: 'multiple', label: t('Preencher várias vezes (imputação múltipla)', 'Fill several times (multiple imputation)') }],
})
const helpersRole = (t: T): Role => ({
  key: 'helpers', label: t('Outras colunas que ajudam a preencher', 'Other columns that help to fill'), hint: t('Não entram na análise. Marque as que têm relação com as respostas que faltam ou com o motivo de faltarem. Exemplo: idade e escolaridade.', 'They do not enter the analysis. Check those related to the missing answers or to the reason they are missing. Example: age and education.'),
  kind: 'any', min: 0, max: 20, more: true, when: (o) => o.blanks === 'multiple' && o.method !== 'kendall',
})
/** A análise passa a oferecer o preenchimento das respostas em branco. */
function filling<K extends FillId>(id: K, d: Definition<DataOptionsOf<K>, DataResultOf<K>>, t: T): typeof d {
  const choice = blanksChoice(id, t)
  if (id === 'relate') choice.options = [{ value: 'drop', label: t('Fica de fora só dos pares em que não respondeu', 'Stays out only of the pairs they did not answer') }, choice.options[1]]
  return {
    ...d, roles: [...d.roles, helpersRole(t)], defaults: { ...d.defaults, blanks: 'drop', seed: 123 }, choices: [...(d.choices ?? []), choice],
    fields: [...d.fields.filter((f) => f.key !== 'seed'), { ...seed(t), ...(d.fields.some((f) => f.key === 'seed') ? {} : { when: (o: DataOptions) => o.blanks === 'multiple' && o.method !== 'kendall' }) }],
    sections: (r) => withFilled(id, r, d.sections(r), t), script: (r, o, all) => d.script(r, o, all) + filledScript(id, r, o, t, all),
  }
}

export function describeData(t: T): { [K in DataAnalysisId]: Definition<DataOptionsOf<K>, DataResultOf<K>> } {
  const all = describeAll(t)
  for (const id of fillIds) Object.assign(all, { [id]: filling(id, all[id] as never, t) })
  return all
}
function describeAll(t: T): { [K in DataAnalysisId]: Definition<DataOptionsOf<K>, DataResultOf<K>> } {
  return {
    ...general(t),
    ...wide(t),
    describe: {
      theme: 'prepare',
      name: t('Descritivas', 'Descriptives'),
      question: t('Como as respostas se distribuem?', 'How are the answers distributed?'),
      lead: t('Média, mediana, desvio-padrão e quartis, com um gráfico da distribuição de cada coluna.', 'Mean, median, standard deviation and quartiles, with a chart of the distribution of each column.'),
      roles: [
        { key: 'columns', label: t('Colunas a descrever', 'Columns to describe'), hint: t('Números ou categorias, como idade e curso.', 'Numbers or categories, such as age and course.'), kind: 'any', min: 1, max: 60 },
        { key: 'group', label: t('Separar por grupo (opcional)', 'Separate by group (optional)'), hint: '', kind: 'category', min: 0, max: 1 },
      ],
      defaults: { roles: {} },
      categories: ['columns'],
      start: (items) => ({ columns: items }),
      fields: [],
      title: (o) => { const c = o.roles.columns ?? []; return t(`Descritivas: ${c.length === 1 ? c[0] : `${c.length} colunas`}`, `Descriptives: ${c.length === 1 ? c[0] : `${c.length} columns`}`) },
      sections: (r) => [describeSection(r, t)],
      script: (r, _o, all) => describeScript(r, t, all),
    },
    chart: {
      theme: 'prepare',
      name: t('Montar um gráfico', 'Build a chart'),
      question: t('Como ver isto em um gráfico?', 'How can I see this in a chart?'),
      lead: t('Escolha uma ou duas colunas e veja o gráfico na hora: histograma, barras, dispersão, linha ou raincloud, com as suas cores.', 'Choose one or two columns and see the chart right away: histogram, bars, scatter plot, line or raincloud, with your colors.'),
      roles: [
        { key: 'x', label: t('Coluna no eixo de baixo', 'Column on the bottom axis'), hint: t('Sozinha, mostra como as respostas se distribuem.', 'Alone, it shows how the answers are distributed.'), kind: 'any', min: 1, max: 1 },
        { key: 'y', label: t('Número no eixo do lado (opcional)', 'Number on the side axis (optional)'), hint: t('Com ele, o gráfico mostra a relação entre as duas ou a média em cada grupo.', 'With it, the chart shows the relationship between the two or the mean in each group.'), kind: 'number', min: 0, max: 1 },
        { key: 'group', label: t('Uma cor por grupo (opcional)', 'One color per group (optional)'), hint: '', kind: 'category', min: 0, max: 1 },
      ],
      defaults: { roles: {}, type: 'auto', trend: 'line', palette: 'mandu', color: '' },
      choices: [
        {
          key: 'type', label: t('Tipo de gráfico', 'Type of chart'), when: () => true,
          options: [{ value: 'auto', label: t('Escolher pelos dados (recomendado)', 'Choose from the data (recommended)') }, ...(['hist', 'rain', 'bars', 'means', 'line', 'scatter'] as const).map((value) => ({ value, label: chartName(value, t) }))],
          allowed: (o, d) => { const k = chartKinds(o, d); return k ? ['auto', ...k] : ['auto'] },
        },
        { key: 'trend', label: t('Reta de tendência', 'Trend line'), when: (o, d) => { const k = chartKinds(o, d); return !!k && (o.type === 'scatter' ? k.includes('scatter') : k[0] === 'scatter') }, options: [{ value: 'line', label: t('Mostrar', 'Show') }, { value: 'none', label: t('Não mostrar', 'Do not show') }] },
      ],
      fields: [],
      plan(o, d) {
        const count = (name?: string) => { const c = d.columns.find((x) => x.name === name); return c ? levelsOf(d, c).length : 0 }
        const [x, g] = [o.roles.x?.[0], o.roles.group?.[0]]
        const k = chartKinds(o, d)
        if (!k) return null
        if (g && count(g) > MOST_COLORS) return { text: t(`${g} tem ${count(g)} grupos, e o gráfico só distingue bem até ${MOST_COLORS} cores. Junte alguns em Preparar os dados.`, `${g} has ${count(g)} groups, and the chart only tells apart up to ${MOST_COLORS} colors. Merge some in Prepare the data.`), blocked: true }
        const c = d.columns.find((q) => q.name === x)
        if (c?.kind === 'text' && count(x) > 30) return { text: t(`${x} tem ${count(x)} respostas diferentes, e o gráfico ficaria ilegível. Junte algumas em Preparar os dados.`, `${x} has ${count(x)} different answers, and the chart would be unreadable. Merge some in Prepare the data.`), blocked: true }
        const type = o.type !== 'auto' && k.includes(o.type as never) ? (o.type as never) : k[0]
        return g && o.roles.y?.length && type === 'rain' ? { text: t('Neste desenho, os grupos são as respostas da coluna de baixo; a cor por grupo não entra.', 'In this drawing, the groups are the answers of the bottom column; the color by group does not enter.') } : null
      },
      title: (o) => t(`Gráfico: ${[o.roles.y?.[0], o.roles.x?.[0]].filter(Boolean).join(' e ')}`, `Chart: ${[o.roles.y?.[0], o.roles.x?.[0]].filter(Boolean).join(' and ')}`),
      sections: (r) => [chartSection(r, t)],
      script: (r, o, all) => chartScript(r, o as never, t, all),
    },
    inspect: {
      theme: 'prepare',
      name: t('Exame dos dados', 'Data check'),
      question: t('Há algo estranho nos meus dados?', 'Is there anything odd in my data?'),
      lead: t('Respostas em branco, distribuições tortas, casos distantes e quem marcou tudo igual, de uma vez.', 'Blank answers, skewed distributions, distant cases and who gave the same answer to everything, at once.'),
      roles: [{ key: 'columns', label: t('Colunas a examinar', 'Columns to check'), hint: t('Escolha as perguntas do questionário. Deixe de fora idade, renda e códigos.', 'Choose the questions of the questionnaire. Leave out age, income and codes.'), kind: 'number', min: 1, max: 60 }],
      defaults: { roles: {} },
      start: (items) => ({ columns: items }),
      fields: [],
      title: (o) => { const c = o.roles.columns ?? []; return t(`Exame dos dados: ${c.length === 1 ? c[0] : `${c.length} colunas`}`, `Data check: ${c.length === 1 ? c[0] : `${c.length} columns`}`) },
      sections: (r) => [inspectSection(r, t)],
      script: (r, _o, all) => inspectScript(r, t, all),
    },
    careless: {
      theme: 'prepare', blocks: true,
      name: t('Respostas sem atenção', 'Careless responding'),
      question: t('Alguém respondeu sem ler as perguntas?', 'Did anyone answer without reading the questions?'),
      lead: t('Procura quem se contradiz entre perguntas do mesmo assunto, quem respondeu muito diferente de todos e quem marcou tudo igual. Não apaga ninguém.', 'Looks for who contradicts themselves among questions on the same subject, who answered very differently from everyone and who gave the same answer to everything. It deletes no one.'),
      roles: [
        { key: 'items', label: t('Perguntas de escala', 'Scale questions'), hint: t('Marque todas as do questionário, de vários assuntos: quanto mais assuntos, melhor. Deixe de fora idade, renda e códigos.', 'Check all those in the questionnaire, on several subjects: the more subjects, the better. Leave out age, income and codes.'), kind: 'number', min: 5, max: 300 },
        { key: 'check', label: t('Quem respondeu sem atenção, se você já sabe', 'Who answered without attention, if you already know'), hint: t('Uma coluna com dois valores, como errar uma pergunta de controle. O grupo menor é lido como o dos desatentos, e a análise mostra se os índices o encontram.', 'A column with two values, such as failing a control question. The smaller group is read as the careless one, and the analysis shows whether the indices find it.'), kind: 'category', min: 0, max: 1, more: true },
      ],
      defaults: { roles: {}, cut: 30, splits: 25, seed: 123 },
      categories: ['check'],
      start: (items) => ({ items }),
      fields: [
        { key: 'cut', label: t('Corte da consistência, em centésimos', 'Consistency cutoff, in hundredths'), min: -90, max: 90, step: 5, hint: t('30 quer dizer 0,30, o ponto de partida mais usado. Com 15 escalas ou mais e perguntas precisas, 55 ainda acusa poucos por engano.', '30 means 0.30, the most used starting point. With 15 or more scales and precise questions, 55 still accuses few by mistake.') },
        { key: 'splits', label: t('Divisões sorteadas', 'Random splits'), min: 1, max: 200, step: 5, hint: t('25 bastam, segundo Goldammer et al. (2024b).', '25 are enough, according to Goldammer et al. (2024b).') },
        seed(t),
      ],
      plan(o, d) {
        const items = o.roles.items ?? []
        if (items.length < 5) return null
        const check = o.roles.check?.[0]
        if (check && items.includes(check)) return { text: t('A coluna que diz quem respondeu sem atenção não pode estar também entre as perguntas.', 'The column that says who answered without attention cannot also be among the questions.'), blocked: true }
        const c = check ? d.columns.find((x) => x.name === check) : undefined
        if (c && levelsOf(d, c).length !== 2) return { text: t(`A coluna ${check} precisa ter exatamente dois valores.`, `The column ${check} must have exactly two values.`), blocked: true }
        const scales = scalesOf(items, (o as { blocks?: Record<string, string> }).blocks)
        const named = scales.slice(0, 8).map((s) => `${s.name} (${s.items.length})`).join(', ')
        if (scales.length < LEAST_SCALES) return { text: t(`Só ${scales.length} ${scales.length === 1 ? 'escala reconhecida' : 'escalas reconhecidas'}. Sem ${LEAST_SCALES}, a análise vê só a distância e quem marcou tudo igual. Para ligar cada pergunta à sua escala, desenhe os constructos no modelo.`, `Only ${scales.length} ${scales.length === 1 ? 'scale' : 'scales'} recognized. Without ${LEAST_SCALES}, the analysis only sees the distance and who gave the same answer to everything. To link each question to its scale, draw the constructs in the model.`) }
        return { text: `${t(`${scales.length} escalas: ${named}${scales.length > 8 ? '…' : '.'}`, `${scales.length} scales: ${named}${scales.length > 8 ? '…' : '.'}`)}${scales.length < FEW_SCALES ? t(' Com menos de 15, a consistência acusa também quem leu com atenção: leia junto com a distância.', ' With fewer than 15, consistency also accuses those who read with attention: read it together with the distance.') : ''}` }
      },
      title: (o) => t(`Respostas sem atenção: ${(o.roles.items ?? []).length} perguntas`, `Careless responding: ${(o.roles.items ?? []).length} questions`),
      sections: (r) => [carelessSection(r, t)],
      script: (r, o, all) => carelessScript(r, o.roles.items, t, all),
    },
    regression: {
      theme: 'relations',
      name: t('Regressão', 'Regression'),
      question: t('O que explica este resultado?', 'What explains this outcome?'),
      lead: t('Escolha o resultado e o que pode explicá-lo. A ferramenta escolhe o tipo de regressão pelos seus dados.', 'Choose the outcome and what may explain it. The tool chooses the type of regression from your data.'),
      roles: [
        { key: 'outcome', label: t('Resultado que você quer explicar', 'Outcome you want to explain'), hint: '', kind: 'any', min: 1, max: 1 },
        { key: 'predictors', label: t('O que pode explicá-lo', 'What may explain it'), hint: '', kind: 'any', min: 1, max: 40 },
        { key: 'controls', label: t('Controles', 'Controls'), hint: t('Entram antes, para mostrar o que as outras variáveis acrescentam a eles. Exemplo: idade e renda.', 'They enter first, to show what the other variables add to them. Example: age and income.'), kind: 'any', min: 0, max: 40, more: true },
        helpersRole(t),
      ],
      defaults: { roles: {}, type: 'auto', blanks: 'drop', errors: 'auto', samples: 0, seed: 123 },
      categories: ['predictors', 'controls'],
      choices: [blanksChoice('regression', t), {
        key: 'errors', label: t('Erros-padrão', 'Standard errors'),
        hidden: (o, d) => o.type !== 'auto' || !!weightFor(d, 'regression') || d.columns.some((c) => c.name === o.roles.outcome?.[0] && (c.kind === 'text' || levelsOf(d, c).length === 2)),
        hint: t('Dizem o tamanho da dúvida sobre cada efeito. Os robustos valem também quando a variação é desigual.', 'They tell the size of the doubt about each effect. The robust ones also hold when the spread is unequal.'),
        options: [{ value: 'auto', label: t('O Mandu confere a variação e escolhe (recomendado)', 'Mandu checks the spread and chooses (recommended)') }, { value: 'usual', label: t('Fórmulas de sempre', 'Usual formulas') }, { value: 'hc1', label: t('Robustos, HC1', 'Robust, HC1') }],
      }, {
        key: 'type', label: t('Como ler o resultado', 'How to read the outcome'),
        options: [
          { value: 'auto', label: t('Decidir pelos dados (recomendado)', 'Decide from the data (recommended)') },
          { value: 'ordinal', label: t('Respostas em ordem, de pouco a muito', 'Ordered answers, from little to much') },
          { value: 'multinomial', label: t('Categorias sem ordem', 'Categories without order') },
          { value: 'count', label: t('Contagem: quantas vezes', 'Count: how many times') },
        ],
      }],
      fields: [
        { key: 'samples', label: t('Subamostras de bootstrapping', 'Bootstrapping subsamples'), min: 0, max: 10000, step: 100, hint: t('0 usa as fórmulas, que bastam na maioria dos casos. Com 1.000, vêm também as faixas por reamostragem.', '0 uses the formulas, enough in most cases. With 1,000, the resampling ranges also come.') },
        seed(t),
      ],
      plan(o, d) {
        const c = d.columns.find((x) => x.name === o.roles.outcome?.[0])
        if (!c) return null
        const levels = levelsOf(d, c)
        if (levels.length < 2) return { text: t('Esta coluna tem sempre o mesmo valor; não há o que explicar.', 'This column always has the same value; there is nothing to explain.'), blocked: true }
        const f = familyOf(o.type as 'auto', c.kind === 'text' ? levels : undefined, levels.length)
        if ((f === 'ordinal' || f === 'multinomial') && levels.length > MAX_LEVELS) return { text: t(`Esta coluna tem ${levels.length} categorias. A regressão aceita até ${MAX_LEVELS}; junte algumas ou escolha outro resultado.`, `This column has ${levels.length} categories. The regression takes up to ${MAX_LEVELS}; merge some or choose another outcome.`), blocked: true }
        if (f === 'poisson' && levels.some((v) => Number(v) < 0 || !Number.isInteger(Number(v)))) return { text: t('Uma contagem só tem números inteiros a partir de zero.', 'A count only has whole numbers from zero up.'), blocked: true }
        const why = f === 'logistic' ? t('o resultado tem duas categorias', 'the outcome has two categories') : f === 'linear' ? t('o resultado é um número', 'the outcome is a number') : f === 'poisson' ? t('o resultado é uma contagem', 'the outcome is a count') : f === 'ordinal' ? t('as respostas têm ordem', 'the answers are ordered') : t('o resultado tem várias categorias', 'the outcome has several categories')
        const away = weightFor(d, 'regression') ? 0 : blankRows(o, d)
        const left = away ? t(` ${away} de ${d.rows} casos têm resposta em branco nestas colunas.`, ` ${away} of ${d.rows} cases have a blank answer in these columns.`) : ''
        return { text: t(`Será usada a ${familyName(f, t)}, porque ${why}.`, `The ${familyName(f, t)} will be used, because ${why}.`) + left }
      },
      title: (o) => t(`Regressão: ${o.roles.outcome?.[0] ?? ''}`, `Regression: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [regressionSection(r, t)],
      script: (r, o, all) => regressionScript(r, o as never, t, all),
    },
    process: {
      theme: 'relations',
      name: t('Mediação e moderação', 'Mediation and moderation'),
      question: t('Por que caminho, ou para quem, X afeta Y?', 'Through which path, or for whom, does X affect Y?'),
      lead: t('Mediador: o caminho pelo qual o efeito passa. Moderador: quem deixa o efeito mais forte ou mais fraco.', 'Mediator: the path the effect goes through. Moderator: what makes the effect stronger or weaker.'),
      roles: [
        { key: 'predictor', label: t('Causa (X)', 'Cause (X)'), hint: '', kind: 'any', min: 1, max: 1 },
        { key: 'outcome', label: t('Resultado (Y)', 'Outcome (Y)'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'mediators', label: t('Mediadores', 'Mediators'), hint: t('Deixe em branco se não houver. Até quatro.', 'Leave blank if there is none. Up to four.'), kind: 'number', min: 0, max: 4 },
        { key: 'moderator', label: t('Moderador', 'Moderator'), hint: t('Deixe em branco se não houver.', 'Leave blank if there is none.'), kind: 'any', min: 0, max: 1 },
        { key: 'controls', label: t('Controles', 'Controls'), hint: t('Variáveis que também podem afetar o resultado. Exemplo: idade e renda.', 'Variables that may also affect the outcome. Example: age and income.'), kind: 'any', min: 0, max: 20, more: true },
      ],
      defaults: { roles: {}, order: 'parallel', where: 'first', samples: 5000, seed: 123 },
      categories: ['controls'],
      choices: [
        {
          key: 'order', label: t('Como os mediadores se ligam', 'How the mediators connect'), when: (o) => (o.roles.mediators ?? []).length > 1,
          options: [
            { value: 'parallel', label: t('Lado a lado: cada um é um caminho', 'Side by side: each one is a path') },
            { value: 'serial', label: t('Em sequência: um leva ao outro, na ordem marcada', 'In sequence: one leads to the next, in the order checked') },
          ],
        },
        {
          key: 'where', label: t('O que o moderador muda', 'What the moderator changes'), when: (o) => !!o.roles.mediators?.length && !!o.roles.moderator?.length,
          options: [
            { value: 'first', label: t('O efeito da causa no mediador', 'The effect of the cause on the mediator') },
            { value: 'second', label: t('O efeito do mediador no resultado', 'The effect of the mediator on the outcome') },
            { value: 'direct', label: t('O efeito direto da causa no resultado', 'The direct effect of the cause on the outcome') },
          ],
        },
      ],
      fields: [{ key: 'samples', label: t('Subamostras de bootstrapping', 'Bootstrapping subsamples'), min: 100, max: 20000, step: 1000, hint: t('Dão a faixa de 95% dos efeitos indiretos.', 'They give the 95% range of the indirect effects.') }, seed(t)],
      plan(o, d) {
        const [x, y, w] = [o.roles.predictor?.[0], o.roles.outcome?.[0], o.roles.moderator?.[0]]
        const m = o.roles.mediators ?? []
        if (!x || !y) return null
        if (!m.length && !w) return { text: t('Agora marque um mediador, um moderador ou os dois.', 'Now check a mediator, a moderator or both.'), blocked: true }
        if (w && d.matrix) return { text: t('Os casos vieram de uma matriz de correlação, que não traz a informação da moderação. Tire o moderador ou importe os dados originais.', 'The cases came from a correlation matrix, which does not carry the information about moderation. Remove the moderator or import the original data.'), blocked: true }
        const count = (name: string) => { const c = d.columns.find((k) => k.name === name)!; return { text: c.kind === 'text', n: levelsOf(d, c).length } }
        const binary = [y, ...m].find((k) => count(k).n <= 2)
        if (binary) return { text: t(`${binary} tem só duas respostas, e esta análise pede números no resultado e nos mediadores. Para explicar duas categorias, use a Regressão.`, `${binary} has only two answers, and this analysis needs numbers in the outcome and the mediators. To explain two categories, use Regression.`), blocked: true }
        const many = [x, ...(w ? [w] : [])].find((k) => count(k).text && count(k).n > 2)
        if (many) return { text: t(`${many} tem mais de duas categorias. Aqui a causa e o moderador precisam ser números ou ter duas categorias.`, `${many} has more than two categories. Here the cause and the moderator must be numbers or have two categories.`), blocked: true }
        const paths = !m.length ? `${x} → ${y}` : o.order === 'serial' && m.length > 1 ? [x, ...m, y].join(' → ') : m.map((k) => `${x} → ${k} → ${y}`).join('; ')
        const [a, b] = !m.length || o.where === 'direct' ? [x, y] : o.where === 'first' ? [x, o.order === 'serial' ? m[0] : m.join(', ')] : [o.order === 'serial' ? m.at(-1)! : m.join(', '), y]
        return { text: `${processName(m.length, !!w, t)}: ${paths}.${w ? ` ${t(`${w} pode mudar o efeito de ${a} em ${b}.`, `${w} may change the effect of ${a} on ${b}.`)}` : ''}` }
      },
      title: (o) => `${processName((o.roles.mediators ?? []).length, !!o.roles.moderator?.length, t)}: ${o.roles.predictor?.[0] ?? ''} → ${o.roles.outcome?.[0] ?? ''}`,
      sections: (r) => [processSection(r, t)],
      script: (r, o, all) => processScript(r, o as never, t, all),
    },
  }
}
/** Os desenhos que cabem nas colunas escolhidas. */
function chartKinds(o: DataOptions, d: Dataset): ChartKind[] | null {
  const c = d.columns.find((x) => x.name === o.roles.x?.[0])
  return c ? kindsFor({ words: c.kind === 'text', few: levelsOf(d, c).length <= 12 }, !!o.roles.y?.length) : null
}
/** Definição de uma análise, sem o tipo específico, para quem trata todas do mesmo jeito. O título diz de que grupo se trata. */
export function dataDefinition(id: DataAnalysisId, t: T): Definition<DataOptions, unknown> {
  const d = describeData(t)[id] as unknown as Definition<DataOptions, unknown>
  return { ...d, title: (o) => [d.title(o), onlyName(o)].filter(Boolean).join(' · ') }
}
/** As partes de um resultado, com o grupo e o peso que ele usou. */
export function runSections(id: DataAnalysisId, options: DataOptions, value: unknown, t: T): Section[] {
  const [who, used] = [onlyName(options), scopeText(options, t)]
  return dataDefinition(id, t).sections(value).map((s, i) => ({ ...s, ...(who ? { title: `${s.title} · ${who}` } : {}), ...(!i && used.length ? { lead: [...used, s.lead].join(' ') } : {}) }))
}

export const runSection = (uid: string, i = 0) => `data:${uid}${i ? `:${i}` : ''}`
/** Partes do relatório que vêm só dos dados. Não dependem do desenho. */
export function dataReport(runs: DataRun[], d: Dataset | null, t: T): { sections: Section[]; missing: Missing[] } {
  const sections: Section[] = []
  const missing: Missing[] = []
  for (const run of runs) {
    // Uma análise de versão futura fica guardada, mas não aparece.
    if (!isDataAnalysis(run.id)) continue
    const definition = dataDefinition(run.id, t)
    const stale = () => missing.push({ id: runSection(run.uid), group: 'data', title: definition.title(run.options), needs: run.id as DataAnalysisId, stale: true, run: run.uid })
    if (!d || dataKey(d, run.id, run.options) !== run.key) stale()
    else
      try {
        const notes = spssNotes(run.id, run.value, t)
        sections.push(...runSections(run.id, run.options, run.value, t).map((s, i) => ({ ...s, ...(run.layout && s.graphs ? { graphs: s.graphs.map((g) => ({ ...g, nodes: g.nodes.map((n) => { const at = Object.hasOwn(run.layout!, n.name) ? run.layout![n.name] : null; return at ? { ...n, x: at[0], y: at[1] } : n }) })) } : {}), ...(d.matrix ? { advice: [...s.advice, matrixNotice(t)] } : {}), id: runSection(run.uid, i), run: run.uid, ...(!i && notes.length ? { spss: notes } : {}) })))
      } catch {
        stale()
      }
  }
  return { sections, missing }
}
export const allName = (t: T) => ({ object: t('todos', 'alldata'), file: t('dados_completos.csv', 'all_data.csv') })
/** Script de uma análise, com o nome das respostas no lugar dos códigos quando o arquivo os traz. */
export function runScript(id: DataAnalysisId, value: unknown, o: DataOptions, d: Dataset, t: T): string {
  const definition = dataDefinition(id, t)
  const { text: before, object, w } = scopeInR(d, o, allName(t).object, t)
  const kinds = new Map(definition.roles.map((r) => [r.key, r.kind]))
  const category = (role: string) => ['category', 'cluster'].includes(kinds.get(role)!)
    || (role === 'outcome' && !!(value as { levels?: unknown }).levels) || (role === 'raters' && o.scale !== 'number')
  const own = t('nomeados', 'named')
  const names = namedInR(scoped(d, o).d, o, category, object, own)
  const code = w ? weightedScript(id, value, o, names ? own : object, w, t) : definition.script(value, o, names ? own : object)
  return `${before}${names && `# ${t('Nome das respostas, como no arquivo original', 'Names of the answers, as in the original file')}\n${names}`}${code}`
}
/** Script R de todas as análises só com os dados. */
export function dataScript(runs: DataRun[], d: Dataset, t: T): string {
  const { object, file } = allName(t)
  const parts = runs.filter((r) => isDataAnalysis(r.id) && r.key === dataKey(d, r.id, r.options)).map((r) => runScript(r.id as DataAnalysisId, r.value, r.options, d, t))
  return parts.length ? `${slowNote(parts.join('\n'), t)}# ${t('Análises só com os dados. Deixe o arquivo na mesma pasta deste script.', 'Analyses with the data only. Keep the file in the same folder as this script.')}
${object} <- read.csv("${file}", check.names = FALSE, na.strings = "")

${parts.join('\n')}` : ''
}
