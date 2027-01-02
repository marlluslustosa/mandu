import type { T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { levelsOf, shownLevels, valuesOf } from './columns.ts'
import type { DataOptionsOf, DataResultOf } from './compute.ts'
import type { Definition } from './index.ts'
import { MAX_LEVELS } from './regression.ts'
import { arrowsScript, arrowsSection } from './arrows.report.ts'
import { forestScript, forestSection } from './forest.report.ts'
import { lassoScript, lassoSection } from './lasso.report.ts'
import { mappingScript, mappingSection } from './mapping.report.ts'
import { MOST_CASES } from './mapping.ts'
import { riskScript, riskSection } from './risk.report.ts'
import { surveyScript, surveySection } from './survey.report.ts'
import { syntheticScript, syntheticSection } from './synthetic.report.ts'
import { wavesScript, wavesSection } from './waves.report.ts'
import type { DataOptions } from './types.ts'

/** Análises que vieram depois das gerais, cada uma com a sua janela. */
export const wideIds = ['survey', 'risk', 'lasso', 'forest', 'mapping', 'arrows', 'waves', 'synthetic'] as const
export type WideId = (typeof wideIds)[number]
const column = (d: Dataset, name?: string) => d.columns.find((c) => c.name === name)
const numbers = (d: Dataset, name?: string) => { const c = column(d, name); return c ? valuesOf(d, c).filter((v): v is number => typeof v === 'number') : [] }

export function wide(t: T): { [K in WideId]: Definition<DataOptionsOf<K>, DataResultOf<K>> } {
  const model = (o: DataOptions) => o.ask === 'model'
  const seed = { key: 'seed', label: t('Semente aleatória', 'Random seed'), min: 1, max: 2e9, hint: t('A mesma semente repete exatamente o mesmo resultado.', 'The same seed reproduces exactly the same result.') }
  const no = (pt: string, en: string) => ({ text: t(pt, en), blocked: true })
  const last = { value: 'last', label: t('A última, em ordem (1 em 0 e 1; “sim” em “não” e “sim”)', 'The last one, in order (1 in 0 and 1; “yes” in “no” and “yes”)') }
  const first = { value: 'first', label: t('A primeira, em ordem', 'The first one, in order') }
  /** As respostas de uma coluna, com nome, e quantas são. */
  const answers = (d: Dataset, name?: string) => { const c = column(d, name); return c ? shownLevels(d, c) : [] }
  /** Momentos que deixam ao menos três antes. */
  const dates = (d: Dataset, name?: string) => { const c = column(d, name); return c ? levelsOf(d, c).slice(3) : [] }
  const isWord = (o: DataOptions, d: Dataset, n: string) => column(d, n)?.kind === 'text' || !!o.categorical?.includes(n)
  const filled = (d: Dataset, names: string[]) => { const v = names.flatMap((n) => { const c = column(d, n); return c ? [valuesOf(d, c)] : [] }); let n = 0; for (let r = 0; r < d.rows; r++) if (v.every((x) => x[r] !== null)) n++; return n }
  /** O que vale para lasso e floresta: poucas categorias, casos bastantes. */
  const predictable = (o: DataOptions, d: Dataset, y: string, xs: string[]) => {
    const many = xs.filter((x) => isWord(o, d, x) && answers(d, x).length > MAX_LEVELS)
    if (many.length) return no(`${many.join(', ')} tem categorias demais. São aceitas até ${MAX_LEVELS}.`, `${many.join(', ')} has too many categories. Up to ${MAX_LEVELS} are accepted.`)
    const n = filled(d, [y, ...xs])
    return n < 20 ? no(`Só ${n} casos têm todas as respostas. São precisos pelo menos 20.`, `Only ${n} cases have all the answers. At least 20 are needed.`) : null
  }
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
    risk: {
      theme: 'groups',
      name: t('Risco e chance (epidemiologia)', 'Risk and odds (epidemiology)'),
      question: t('Quem foi exposto teve mais casos?', 'Did those exposed have more cases?'),
      lead: t('Compara dois grupos em algo que acontece ou não, como fumar e adoecer: razão de riscos, razão de chances, diferença e quantas pessoas evitam um caso.', 'Compares two groups on something that happens or not, such as smoking and falling ill: risk ratio, odds ratio, difference and how many people prevent one case.'),
      roles: [
        { key: 'exposure', label: t('Os dois grupos', 'The two groups'), hint: t('Exemplo: fuma ou não, tomou a vacina ou não.', 'Example: smokes or not, took the vaccine or not.'), kind: 'category', min: 1, max: 1 },
        { key: 'event', label: t('O que pode acontecer', 'What may happen'), hint: t('Uma coluna com duas respostas, como adoeceu ou não.', 'A column with two answers, such as fell ill or not.'), kind: 'category', min: 1, max: 1 },
        { key: 'strata', label: t('Comparar dentro de cada (opcional)', 'Compare within each (optional)'), hint: t('O que pode confundir a comparação, como a faixa de idade. Usa Mantel-Haenszel.', 'What may confound the comparison, such as the age group. Uses Mantel-Haenszel.'), kind: 'category', min: 0, max: 1 },
        { key: 'time', label: t('Tempo de acompanhamento (opcional)', 'Follow-up time (optional)'), hint: t('Se cada pessoa foi acompanhada por um tempo diferente.', 'If each person was followed for a different time.'), kind: 'number', min: 0, max: 1, more: true },
      ],
      defaults: { roles: {}, target: 'last', side: 'last' }, fields: [],
      choices: [
        { key: 'side', label: t('Qual das duas respostas é a do grupo exposto', 'Which of the two answers is that of the exposed group'), options: [last, first] },
        { key: 'target', label: t('Qual das duas respostas é o acontecimento', 'Which of the two answers is the event'), options: [last, first] },
      ],
      plan(o, d) {
        const [x, y, s] = [o.roles.exposure?.[0], o.roles.event?.[0], o.roles.strata?.[0]]
        if (!x || !y) return null
        for (const c of [x, y]) { const k = answers(d, c).length; if (k !== 2) return no(`${c} tem ${k} respostas diferentes, e aqui precisa ter duas. Junte as categorias em Preparar os dados.`, `${c} has ${k} different answers, and here it needs two. Merge the categories in Prepare the data.`) }
        if (new Set([x, y, s]).size < (s ? 3 : 2)) return no('A mesma coluna está em dois lugares.', 'The same column is in two places.')
        const of = (c: string, which: unknown) => answers(d, c)[which === 'first' ? 0 : 1]
        return { text: t(`Será medido o risco de ${y} ser “${of(y, o.target)}” em quem tem ${x} = “${of(x, o.side)}”.`, `The risk of ${y} being “${of(y, o.target)}” will be measured in those with ${x} = “${of(x, o.side)}”.`) }
      },
      title: (o) => t(`Risco: ${o.roles.event?.[0] ?? ''} conforme ${o.roles.exposure?.[0] ?? ''}`, `Risk: ${o.roles.event?.[0] ?? ''} by ${o.roles.exposure?.[0] ?? ''}`),
      sections: (r) => [riskSection(r, t)], script: (r, _o, all) => riskScript(r, t, all),
    },
    lasso: {
      theme: 'relations',
      name: t('Escolher entre muitas variáveis (lasso)', 'Choosing among many variables (lasso)'),
      question: t('Tenho variáveis demais. Quais valem a pena?', 'I have too many variables. Which are worth it?'),
      lead: t('Parte de muitas explicações possíveis e fica só com as que ajudam a acertar casos novos. Serve até quando há mais variáveis do que casos.', 'Starts from many possible explanations and keeps only those that help to get new cases right. It works even when there are more variables than cases.'),
      roles: [
        { key: 'outcome', label: t('Resultado que você quer explicar', 'Outcome you want to explain'), hint: t('Um número, ou uma coluna de duas respostas.', 'A number, or a column with two answers.'), kind: 'any', min: 1, max: 1 },
        { key: 'predictors', label: t('Todas as explicações possíveis', 'All the possible explanations'), hint: t('Pode marcar muitas. Só o que se sabe antes do resultado.', 'You can check many. Only what is known before the outcome.'), kind: 'any', min: 2, max: 200 },
      ],
      defaults: { roles: {}, mix: '1', size: 'lean', folds: 10, seed: 123 }, categories: ['outcome', 'predictors'],
      fields: [{ key: 'folds', label: t('Partes da validação', 'Validation parts'), min: 3, max: 20, step: 1, hint: t('Cada parte fica de fora uma vez, para medir o erro em casos novos.', 'Each part is left out once, to measure the error in new cases.') }, seed],
      choices: [
        { key: 'size', label: t('Quantas variáveis guardar', 'How many variables to keep'), options: [{ value: 'lean', label: t('O mínimo que erra quase tão pouco (recomendado)', 'The minimum that errs almost as little (recommended)') }, { value: 'best', label: t('As que menos erram em casos novos', 'Those that err least in new cases') }] },
        { key: 'mix', label: t('Quando duas variáveis se parecem', 'When two variables are alike'), options: [{ value: '1', label: t('Ficar com uma só (lasso)', 'Keep only one (lasso)') }, { value: '0.5', label: t('Manter as duas (rede elástica)', 'Keep both (elastic net)') }] },
      ],
      plan(o, d) {
        const [y, xs] = [o.roles.outcome?.[0], o.roles.predictors ?? []]
        if (!y || xs.length < 2) return null
        const k = answers(d, y).length
        if (isWord(o, d, y) && k !== 2) return no(`${y} tem ${k} categorias. Aqui o resultado precisa ser um número ou ter duas respostas.`, `${y} has ${k} categories. Here the outcome must be a number or have two answers.`)
        return predictable(o, d, y, xs) ?? { text: k === 2 ? t(`${xs.length} explicações para a chance de ${y} ser “${answers(d, y)[1]}”.`, `${xs.length} explanations for the chance of ${y} being “${answers(d, y)[1]}”.`) : t(`${xs.length} explicações para ${y}.`, `${xs.length} explanations for ${y}.`) }
      },
      title: (o) => t(`Escolha de variáveis: ${o.roles.outcome?.[0] ?? ''}`, `Choice of variables: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [lassoSection(r, t)], script: (r, _o, all) => lassoScript(r, t, all),
    },
    forest: {
      theme: 'relations',
      name: t('Floresta aleatória, com explicação (SHAP)', 'Random forest, with explanation (SHAP)'),
      question: t('Como prever bem e ainda entender o porquê?', 'How to predict well and still understand why?'),
      lead: t('Junta centenas de árvores de decisão para prever melhor do que uma só, e mostra quanto cada variável pesou em cada previsão.', 'Joins hundreds of decision trees to predict better than a single one, and shows how much each variable weighed in each prediction.'),
      roles: [
        { key: 'outcome', label: t('Resultado que você quer prever', 'Outcome you want to predict'), hint: t('Categorias ou um número.', 'Categories or a number.'), kind: 'any', min: 1, max: 1 },
        { key: 'predictors', label: t('O que pode ajudar a prever', 'What may help to predict'), hint: t('Só o que se sabe antes do resultado.', 'Only what is known before the outcome.'), kind: 'any', min: 2, max: 60 },
      ],
      defaults: { roles: {}, trees: 300, least: 5, seed: 123 }, categories: ['outcome', 'predictors'],
      fields: [
        { key: 'trees', label: t('Número de árvores', 'Number of trees'), min: 50, max: 2000, step: 50, hint: t('Mais árvores dão números mais firmes e demoram mais. O gráfico mostra se já bastam.', 'More trees give firmer numbers and take longer. The chart shows whether they are already enough.') },
        { key: 'least', label: t('Menor número de casos em uma ponta', 'Smallest number of cases in an end'), min: 1, max: 100, step: 1, hint: t('Pontas maiores deixam a previsão mais suave.', 'Larger ends make the prediction smoother.') }, seed,
      ],
      plan(o, d) {
        const [y, xs] = [o.roles.outcome?.[0], o.roles.predictors ?? []]
        if (!y || xs.length < 2) return null
        const k = answers(d, y).length
        const kinds = isWord(o, d, y) || k === 2
        if (kinds && k > MAX_LEVELS) return no(`${y} tem ${k} categorias. São aceitas até ${MAX_LEVELS}.`, `${y} has ${k} categories. Up to ${MAX_LEVELS} are accepted.`)
        return predictable(o, d, y, xs) ?? { text: kinds ? t(`Será prevista a categoria de ${y}.`, `The category of ${y} will be predicted.`) : t(`Será previsto o valor de ${y}.`, `The value of ${y} will be predicted.`) }
      },
      title: (o) => t(`Floresta aleatória: ${o.roles.outcome?.[0] ?? ''}`, `Random forest: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [forestSection(r, t)], script: (r, _o, all) => forestScript(r, t, all),
    },
    mapping: {
      theme: 'relations',
      name: t('Mapa de respostas (correspondência)', 'Map of answers (correspondence)'),
      question: t('Que respostas costumam andar juntas?', 'Which answers tend to go together?'),
      lead: t('Transforma tabelas em um mapa: o que fica perto se parece. Serve para respostas de duas ou mais perguntas, e também para os próprios casos.', 'Turns tables into a map: what is close is alike. It works for answers to two or more questions, and also for the cases themselves.'),
      choices: [
        { key: 'map', first: true, label: t('O que você quer pôr no mapa?', 'What do you want to put on the map?'), options: [{ value: 'many', label: t('Respostas de várias perguntas', 'Answers to several questions') }, { value: 'pair', label: t('Respostas de duas perguntas', 'Answers to two questions') }, { value: 'cases', label: t('Os casos, como cidades ou marcas', 'The cases, such as cities or brands') }] },
        { key: 'distance', label: t('Como medir a distância', 'How to measure the distance'), when: (o) => o.map === 'cases', options: [{ value: 'euclid', label: t('Em linha reta (euclidiana)', 'In a straight line (Euclidean)') }, { value: 'city', label: t('Somando as diferenças (quarteirões)', 'Adding up the differences (city blocks)') }, { value: 'ready', label: t('As colunas já são distâncias', 'The columns are already distances') }] },
      ],
      roles: [
        { key: 'items', label: t('As perguntas', 'The questions'), hint: t('Colunas de categorias, com poucas respostas cada uma.', 'Columns of categories, with few answers each.'), kind: 'category', min: 3, max: 30, when: (o) => o.map === 'many' },
        { key: 'pair', label: t('As duas perguntas', 'The two questions'), hint: t('Com três respostas ou mais cada uma.', 'With three or more answers each.'), kind: 'category', min: 2, max: 2, when: (o) => o.map === 'pair' },
        { key: 'numbers', label: t('O que se mediu de cada caso', 'What was measured of each case'), hint: t('Colunas de números.', 'Columns of numbers.'), kind: 'number', min: 2, max: 300, when: (o) => o.map === 'cases' },
        { key: 'label', label: t('O nome de cada caso (opcional)', 'The name of each case (optional)'), hint: t('Aparece no mapa.', 'It appears on the map.'), kind: 'any', min: 0, max: 1, when: (o) => o.map === 'cases' },
      ],
      defaults: { roles: {}, map: 'many', distance: 'euclid' }, fields: [], categories: ['items', 'pair'],
      plan(o, d) {
        const names = o.roles[o.map === 'many' ? 'items' : o.map === 'pair' ? 'pair' : 'numbers'] ?? []
        if (names.length < (o.map === 'many' ? 3 : 2)) return null
        const n = filled(d, names)
        if (o.map === 'cases') {
          if (n > MOST_CASES) return no(`São ${n} casos, e um mapa legível tem até ${MOST_CASES}. Para muitos casos, use Grupos de casos parecidos.`, `There are ${n} cases, and a readable map has up to ${MOST_CASES}. For many cases, use Groups of similar cases.`)
          if (o.distance === 'ready' && n !== names.length) return no(`São ${names.length} colunas e ${n} linhas. Em uma tabela de distâncias, há uma coluna para cada linha, na mesma ordem.`, `There are ${names.length} columns and ${n} rows. In a table of distances, there is one column for each row, in the same order.`)
          return n < 4 ? no('São precisos pelo menos quatro casos.', 'At least four cases are needed.') : { text: t(`${n} casos no mapa.`, `${n} cases on the map.`) }
        }
        const short = o.map === 'pair' ? names.find((c) => answers(d, c).length < 3) : undefined
        if (short) return no(`${short} tem só duas respostas, e o mapa de duas perguntas precisa de três em cada uma. Use a Tabela cruzada.`, `${short} has only two answers, and the map of two questions needs three in each. Use the Cross-tabulation.`)
        const total = names.reduce((s, c) => s + answers(d, c).length, 0)
        return total > 80 ? no(`São ${total} respostas diferentes, demais para um mapa legível. Junte algumas em Preparar os dados.`, `There are ${total} different answers, too many for a readable map. Merge some in Prepare the data.`) : { text: t(`${total} respostas no mapa, de ${n} casos.`, `${total} answers on the map, from ${n} cases.`) }
      },
      title: (o) => (o.map === 'cases' ? t('Mapa de casos', 'Map of cases') : t(`Mapa de respostas: ${(o.roles[o.map === 'pair' ? 'pair' : 'items'] ?? []).length} perguntas`, `Map of answers: ${(o.roles[o.map === 'pair' ? 'pair' : 'items'] ?? []).length} questions`)),
      sections: (r) => [mappingSection(r, t)], script: (r, _o, all) => mappingScript(r, t, all),
    },
    arrows: {
      theme: 'network',
      name: t('Rede de causas (rede bayesiana)', 'Network of causes (Bayesian network)'),
      question: t('Que variável depende de qual?', 'Which variable depends on which?'),
      lead: t('Procura nos dados, sem você desenhar nada, um esquema de setas entre as variáveis. Serve para levantar hipóteses, antes de um modelo como o PLS-SEM.', 'Looks in the data for a scheme of arrows between the variables, without you drawing anything. It serves to raise hypotheses, before a model such as PLS-SEM.'),
      roles: [
        { key: 'items', label: t('Variáveis', 'Variables'), hint: t('Números ou categorias. Notas de escalas funcionam melhor que perguntas soltas.', 'Numbers or categories. Scale scores work better than single questions.'), kind: 'any', min: 2, max: 20 },
        { key: 'first', label: t('Vêm antes de todas (opcional)', 'Come before all (optional)'), hint: t('Nada aponta para elas. Exemplo: idade e sexo.', 'Nothing points to them. Example: age and sex.'), kind: 'any', min: 0, max: 10 },
        { key: 'last', label: t('Vêm depois de todas (opcional)', 'Come after all (optional)'), hint: t('Não apontam para nenhuma outra. Exemplo: o resultado final.', 'They point to no other. Example: the final outcome.'), kind: 'any', min: 0, max: 5 },
      ],
      defaults: { roles: {}, samples: 200, seed: 123 }, categories: ['items', 'first', 'last'],
      fields: [{ key: 'samples', label: t('Reamostragens', 'Resamples'), min: 50, max: 2000, step: 50, hint: t('Cada uma refaz a busca com outros casos, para ver que setas são firmes.', 'Each one repeats the search with other cases, to see which arrows are firm.') }, seed],
      plan(o, d) {
        const names = ['items', 'first', 'last'].flatMap((k) => o.roles[k] ?? [])
        if ((o.roles.items ?? []).length < 2 || names.length < 3) return names.length ? { text: t('São precisas pelo menos três variáveis ao todo.', 'At least three variables are needed in all.'), blocked: true } : null
        if (new Set(names).size < names.length) return no('A mesma coluna está em dois lugares.', 'The same column is in two places.')
        const n = filled(d, names)
        if (n < 50) return no(`Só ${n} casos têm todas as respostas. São precisos pelo menos 50.`, `Only ${n} cases have all the answers. At least 50 are needed.`)
        const words = names.filter((x) => isWord(o, d, x))
        const many = words.filter((x) => answers(d, x).length > 12)
        if (many.length) return no(`${many.join(', ')} tem categorias demais. São aceitas até 12.`, `${many.join(', ')} has too many categories. Up to 12 are accepted.`)
        const cut = names.filter((x) => !words.includes(x) && answers(d, x).length > 5)
        return words.length && cut.length ? { text: t(`Como há categorias, ${cut.join(', ')} ${cut.length > 1 ? 'serão divididas' : 'será dividida'} em três faixas.`, `As there are categories, ${cut.join(', ')} will be divided into three ranges.`) } : { text: t(`${names.length} variáveis e ${n} casos.`, `${names.length} variables and ${n} cases.`) }
      },
      title: (o) => { const n = ['items', 'first', 'last'].reduce((s, k) => s + (o.roles[k] ?? []).length, 0); return t(`Rede de causas: ${n} variáveis`, `Network of causes: ${n} variables`) },
      sections: (r) => [arrowsSection(r, t)], script: (r, _o, all) => arrowsScript(r, t, all),
    },
    waves: {
      theme: 'time',
      name: t('Diferenças em diferenças, com datas diferentes', 'Difference in differences, with different dates'),
      question: t('E se cada lugar entrou em uma data diferente?', 'What if each place entered on a different date?'),
      lead: t('Para leis, programas e reformas que começaram aos poucos: cada cidade, escola ou empresa em um ano. Compara sempre com quem ainda não tinha entrado.', 'For laws, programs and reforms that started little by little: each city, school or company in a given year. Always compares with those who had not entered yet.'),
      roles: [
        { key: 'outcome', label: t('Resultado', 'Outcome'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'unit', label: t('Quem se repete', 'Who repeats'), hint: t('O nome ou o número da cidade, escola, empresa ou pessoa. Uma linha por momento.', 'The name or number of the city, school, company or person. One row per period.'), kind: 'any', min: 1, max: 1 },
        { key: 'time', label: t('Momento de cada medida', 'Moment of each measure'), hint: t('Um número, como o ano.', 'A number, such as the year.'), kind: 'number', min: 1, max: 1 },
        { key: 'start', label: t('Quando cada um entrou', 'When each one entered'), hint: t('O momento da entrada, repetido em todas as linhas da unidade. Zero ou vazio para quem nunca entrou.', 'The moment of entry, repeated in all the rows of the unit. Zero or blank for those who never entered.'), kind: 'number', min: 1, max: 1 },
      ],
      defaults: { roles: {}, against: 'auto' }, fields: [],
      choices: [{ key: 'against', label: t('Comparar com quem', 'Compare with whom'), options: [{ value: 'auto', label: t('O Mandu escolhe (recomendado)', 'Mandu chooses (recommended)') }, { value: 'never', label: t('Só com quem nunca entrou', 'Only with those who never entered') }, { value: 'later', label: t('Com quem ainda não tinha entrado', 'With those who had not entered yet') }] }],
      plan(o, d) {
        const names = ['unit', 'time', 'start', 'outcome'].map((k) => o.roles[k]?.[0])
        if (names.some((n) => !n)) return null
        if (new Set(names).size < 4) return no('A mesma coluna está em dois lugares.', 'The same column is in two places.')
        const [unit, time, start] = names.map((n) => valuesOf(d, column(d, n)!))
        const moments = new Set(time.filter((v) => v !== null))
        if (moments.size < 3) return no(`${names[1]} tem ${moments.size} momentos. São precisos pelo menos três. Com dois, use Diferenças em diferenças.`, `${names[1]} has ${moments.size} periods. At least three are needed. With two, use Difference in differences.`)
        if (moments.size > 60) return no(`${names[1]} tem ${moments.size} momentos diferentes, e aqui cabem 60. Junte-os, por exemplo, em anos.`, `${names[1]} has ${moments.size} different periods, and 60 fit here. Merge them, for example, into years.`)
        const [when, seen] = [new Map<unknown, unknown>(), new Set<string>()]
        const late = Math.max(...[...moments].map(Number))
        for (let r = 0; r < d.rows; r++) {
          if (unit[r] === null || time[r] === null) continue
          const s = !start[r] || Number(start[r]) > late ? 0 : start[r]
          if (when.has(unit[r]) && when.get(unit[r]) !== s) return no(`Em ${names[0]}, “${unit[r]}” tem mais de uma data de entrada em ${names[2]}. A data precisa se repetir em todas as linhas.`, `In ${names[0]}, “${unit[r]}” has more than one date of entry in ${names[2]}. The date must be repeated in all the rows.`)
          when.set(unit[r], s)
          const key = `${unit[r]}|${time[r]}`
          if (seen.has(key)) return no(`Em ${names[0]}, “${unit[r]}” aparece mais de uma vez em ${names[1]} ${time[r]}. É preciso uma linha por momento.`, `In ${names[0]}, “${unit[r]}” appears more than once in ${names[1]} ${time[r]}. One row per period is needed.`)
          seen.add(key)
        }
        const all = [...when.values()]
        const dates = new Set(all.filter(Boolean))
        const never = all.filter((v) => !v).length
        if (!dates.size) return no(`${names[2]} não traz nenhuma data de entrada.`, `${names[2]} brings no date of entry.`)
        return { text: t(`${when.size} unidades, ${dates.size} ${dates.size > 1 ? 'datas' : 'data'} de entrada; ${never} nunca ${never === 1 ? 'entrou' : 'entraram'}.`, `${when.size} units, ${dates.size} ${dates.size > 1 ? 'dates' : 'date'} of entry; ${never} never entered.`) }
      },
      title: (o) => t(`Entradas em datas diferentes: ${o.roles.outcome?.[0] ?? ''}`, `Entries on different dates: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [wavesSection(r, t)], script: (r, _o, all) => wavesScript(r, t, all),
    },
    synthetic: {
      theme: 'time',
      name: t('Controle sintético', 'Synthetic control'),
      question: t('E se a mudança aconteceu em um lugar só?', 'What if the change happened in a single place?'),
      lead: t('Para uma lei, uma crise ou um programa em uma cidade, um estado ou uma empresa. Mistura outros lugares até obter um que andava igual antes, e vê se os dois se separam depois.', 'For a law, a crisis or a program in one city, state or company. Mixes other places until it gets one that moved the same way before, and sees whether the two part afterwards.'),
      roles: [
        { key: 'outcome', label: t('Resultado', 'Outcome'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'unit', label: t('Lugar', 'Place'), hint: t('O nome da cidade, estado, escola ou empresa. Uma linha por momento.', 'The name of the city, state, school or company. One row per period.'), kind: 'any', min: 1, max: 1 },
        { key: 'time', label: t('Momento de cada medida', 'Moment of each measure'), hint: t('Um número, como o ano.', 'A number, such as the year.'), kind: 'number', min: 1, max: 1 },
        { key: 'covariates', label: t('Características para comparar (opcional)', 'Characteristics to compare (optional)'), hint: t('Sem nenhuma, a mistura acompanha só o resultado, e isso costuma bastar. Exemplo: renda e preço.', 'With none, the mixture follows only the outcome, and that is usually enough. Example: income and price.'), kind: 'number', min: 0, max: 12, more: true },
      ],
      defaults: { roles: {}, place: '', since: '', apart: [] }, fields: [],
      choices: [
        { key: 'place', label: t('Onde aconteceu a mudança', 'Where the change happened'), when: (o) => !!o.roles.unit?.length, options: [], list: (o, d) => [{ value: '', label: t('Escolha o lugar', 'Choose the place') }, ...answers(d, o.roles.unit?.[0]).map((value) => ({ value, label: value }))], value: (o, d) => (answers(d, o.roles.unit?.[0]).includes(String(o.place)) ? String(o.place) : '') },
        { key: 'since', label: t('Primeiro momento com a mudança', 'First period with the change'), when: (o) => !!o.roles.time?.length, options: [], list: (o, d) => [{ value: '', label: t('Escolha o momento', 'Choose the period') }, ...dates(d, o.roles.time?.[0]).map((value) => ({ value, label: value }))], value: (o, d) => (dates(d, o.roles.time?.[0]).includes(String(o.since)) ? String(o.since) : '') },
      ],
      marks: {
        key: 'apart', label: t('Lugares que não servem de comparação', 'Places that do not serve as a comparison'), hint: t('Marque os que passaram por algo parecido ou que sentiram o efeito da mudança, como os vizinhos.', 'Check those that went through something similar or felt the effect of the change, such as neighbors.'),
        list: (o, d) => answers(d, o.roles.unit?.[0]).filter((x) => x !== o.place),
      },
      plan(o, d) {
        const names = ['outcome', 'unit', 'time'].map((k) => o.roles[k]?.[0])
        if (names.some((n) => !n)) return null
        const places = answers(d, names[1])
        if (!places.includes(String(o.place))) return no('Escolha onde aconteceu a mudança.', 'Choose where the change happened.')
        if (!dates(d, names[2]).length) return no(`${names[2]} tem poucos momentos. São precisos pelo menos três antes da mudança e um depois.`, `${names[2]} has few periods. At least three are needed before the change and one after.`)
        if (!dates(d, names[2]).includes(String(o.since))) return no('Escolha o primeiro momento com a mudança.', 'Choose the first period with the change.')
        const [y, unit, time] = names.map((n) => valuesOf(d, column(d, n)!))
        const shown = new Map(levelsOf(d, column(d, names[1])!).map((l, i) => [l, places[i]]))
        const seen = new Map<string, Set<number>>()
        for (let r = 0; r < d.rows; r++) {
          if (unit[r] === null || time[r] === null) continue
          const [k, m] = [shown.get(String(unit[r]))!, Number(time[r])]
          const own = seen.get(k) ?? new Set<number>()
          if (own.has(m)) return no(`“${k}” aparece mais de uma vez em ${names[2]} ${m}. É preciso uma linha por lugar e por momento.`, `“${k}” appears more than once in ${names[2]} ${m}. One row per place and per period is needed.`)
          if (y[r] !== null) own.add(m)
          seen.set(k, own)
        }
        const moments = [...(seen.get(String(o.place)) ?? [])]
        const before = moments.filter((m) => m < Number(o.since)).length
        if (before < 3 || before === moments.length) return no(`${o.place} tem ${before} ${before === 1 ? 'momento medido' : 'momentos medidos'} antes de ${o.since} e ${moments.length - before} a partir daí. São precisos pelo menos três antes e um depois.`, `${o.place} has ${before} measured ${before === 1 ? 'period' : 'periods'} before ${o.since} and ${moments.length - before} from then on. At least three are needed before and one after.`)
        const apart = Array.isArray(o.apart) ? (o.apart as string[]) : []
        const J = [...seen].filter(([k, own]) => k !== o.place && !apart.includes(k) && moments.every((m) => own.has(m))).length
        if (J < 2) return no(`${J ? 'Só um lugar tem' : 'Nenhum outro lugar tem'} medida em todos os momentos de ${o.place}. São precisos pelo menos dois para misturar.`, `${J ? 'Only one place has' : 'No other place has'} a measure in all the periods of ${o.place}. At least two are needed to mix.`)
        const most = o.roles.covariates?.length ? 150 : 400
        if (J > most) return no(`São ${J} lugares para comparar, e aqui cabem ${most}. Deixe só os mais parecidos com ${o.place}: é também o que dá o melhor resultado.`, `There are ${J} places to compare, and ${most} fit here. Keep only those most similar to ${o.place}: that is also what gives the best result.`)
        return { text: t(`${before} momentos antes, ${moments.length - before} depois e ${J} lugares para misturar.${J < 19 ? ' Com menos de 19, o valor-p não chega a ficar abaixo de 0,05.' : ''}${o.roles.covariates?.length ? ' Com características, a conta demora mais.' : ''}`, `${before} periods before, ${moments.length - before} after and ${J} places to mix.${J < 19 ? ' With fewer than 19, the p-value cannot fall below 0.05.' : ''}${o.roles.covariates?.length ? ' With characteristics, the calculation takes longer.' : ''}`) }
      },
      title: (o) => t(`Controle sintético: ${o.roles.outcome?.[0] ?? ''} em ${String(o.place)}`, `Synthetic control: ${o.roles.outcome?.[0] ?? ''} in ${String(o.place)}`),
      sections: (r) => [syntheticSection(r, t)], script: (r, _o, all) => syntheticScript(r, t, all),
    },
  }
}
const valuesOfRow = (d: Dataset, name: string, row: number) => column(d, name)?.values[row]
