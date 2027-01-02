import type { T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { levelsOf, valuesOf } from './columns.ts'
import type { DataOptionsOf, DataResultOf } from './compute.ts'
import type { Definition } from './index.ts'
import { MAX_LEVELS } from './regression.ts'
import { surveyScript, surveySection } from './survey.report.ts'
import type { DataOptions } from './types.ts'

/** Análises que vieram depois das gerais, cada uma com a sua janela. */
export const wideIds = ['survey'] as const
export type WideId = (typeof wideIds)[number]
const column = (d: Dataset, name?: string) => d.columns.find((c) => c.name === name)
const numbers = (d: Dataset, name?: string) => { const c = column(d, name); return c ? valuesOf(d, c).filter((v): v is number => typeof v === 'number') : [] }

export function wide(t: T): { [K in WideId]: Definition<DataOptionsOf<K>, DataResultOf<K>> } {
  const model = (o: DataOptions) => o.ask === 'model'
  return {
    survey: {
      theme: 'relations',
      name: t('Pesquisa com plano amostral', 'Survey with a sampling design'),
      question: t('E se a amostra foi sorteada em etapas, como as do IBGE?', 'What if the sample was drawn in stages, like official surveys?'),
      lead: t('Para pesquisas com pesos, estratos e conglomerados, como a PNAD. Dá a média, a proporção ou a regressão com a certeza correta.', 'For surveys with weights, strata and clusters, such as official ones. Gives the mean, the proportion or the regression with the right certainty.'),
      choices: [{ key: 'ask', first: true, label: t('O que você quer saber?', 'What do you want to know?'), options: [{ value: 'mean', label: t('A média ou a proporção na população', 'The mean or the proportion in the population') }, { value: 'model', label: t('O que explica um resultado (regressão)', 'What explains an outcome (regression)') }] }],
      roles: [
        { key: 'outcome', label: t('O que você quer medir ou explicar', 'What you want to measure or explain'), hint: t('Um número dá a média. Categorias dão a parte de cada resposta.', 'A number gives the mean. Categories give the share of each answer.'), kind: 'any', min: 1, max: 1 },
        { key: 'predictors', label: t('O que pode explicar', 'What may explain it'), hint: '', kind: 'any', min: 1, max: 20, when: model },
        { key: 'group', label: t('Comparar por (opcional)', 'Compare by (optional)'), hint: t('Por exemplo: região ou sexo.', 'For example: region or sex.'), kind: 'category', min: 0, max: 1, when: (o) => !model(o) },
        { key: 'weight', label: t('Peso', 'Weight'), hint: t('Quantas pessoas da população cada linha representa. Vem no dicionário da pesquisa.', 'How many people of the population each row represents. It comes in the survey dictionary.'), kind: 'number', min: 0, max: 1 },
        { key: 'strata', label: t('Estrato', 'Stratum'), hint: t('A parte do país ou da lista em que o sorteio foi feito em separado.', 'The part of the country or list in which the draw was made separately.'), kind: 'any', min: 0, max: 1 },
        { key: 'cluster', label: t('Conglomerado (UPA)', 'Cluster (PSU)'), hint: t('A primeira coisa sorteada, como o setor ou a escola.', 'The first thing drawn, such as the census tract or the school.'), kind: 'any', min: 0, max: 1 },
        { key: 'population', label: t('Tamanho da população do estrato (opcional)', 'Population size of the stratum (optional)'), hint: t('Quantas unidades havia para sortear. Só faz diferença se a amostra pegou boa parte delas.', 'How many units there were to draw from. It only matters if the sample took a good part of them.'), kind: 'number', min: 0, max: 1, more: true },
      ],
      defaults: { roles: {}, ask: 'mean' }, fields: [], categories: ['group'],
      plan(o, d) {
        const r = o.roles
        const y = column(d, r.outcome?.[0])
        if (!y) return null
        // O estrato pode ser também o grupo que se compara.
        const design = [r.weight, r.strata, r.cluster, r.population].flatMap((v) => v ?? [])
        if (new Set(design).size < design.length || [...design, ...(r.predictors ?? []), ...(r.group ?? [])].includes(y.name)) return { text: t('A mesma coluna está em dois lugares.', 'The same column is in two places.'), blocked: true }
        if (![r.weight, r.strata, r.cluster].some((v) => v?.length)) return { text: t('Marque ao menos o peso, o estrato ou o conglomerado: é isso que esta análise leva em conta.', 'Check at least the weight, the stratum or the cluster: that is what this analysis takes into account.'), blocked: true }
        if (r.weight?.length && numbers(d, r.weight[0]).some((v) => v < 0)) return { text: t('Há peso negativo. Confira a coluna.', 'There is a negative weight. Check the column.'), blocked: true }
        const n = levelsOf(d, y).length
        if (y.kind === 'text' && n > (model(o) ? 2 : MAX_LEVELS)) return { text: model(o) ? t(`${y.name} tem ${n} respostas. Aqui a regressão aceita um número ou duas respostas.`, `${y.name} has ${n} answers. Here the regression accepts a number or two answers.`) : t(`${y.name} tem ${n} respostas diferentes, demais para uma tabela.`, `${y.name} has ${n} different answers, too many for a table.`), blocked: true }
        const g = column(d, r.group?.[0])
        if (g && levelsOf(d, g).length > 30) return { text: t(`${g.name} tem grupos demais para comparar.`, `${g.name} has too many groups to compare.`), blocked: true }
        const units = new Set(Array.from({ length: d.rows }, (_, i) => [r.strata?.[0], r.cluster?.[0]].map((c) => (c ? String(valuesOfRow(d, c, i)) : '')).join(' ')))
        return { text: r.cluster?.length ? t(`${units.size} conglomerados.`, `${units.size} clusters.`) : t('Sem conglomerado: cada linha conta como sorteada sozinha.', 'No cluster: each row counts as drawn on its own.') }
      },
      title: (o) => `${model(o) ? t('Regressão com plano amostral', 'Regression with sampling design') : t('Plano amostral', 'Sampling design')}: ${o.roles.outcome?.[0] ?? ''}${o.roles.group?.length ? t(` por ${o.roles.group[0]}`, ` by ${o.roles.group[0]}`) : ''}`,
      sections: (r) => [surveySection(r, t)], script: (r, _o, all) => surveyScript(r, t, all),
    },
  }
}
const valuesOfRow = (d: Dataset, name: string, row: number) => column(d, name)?.values[row]
