import { isRare } from './rare.compute.ts'
import { rarePlan } from './rare.plan.ts'
import type { T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { dyadsScript, dyadsSection, surfaceScript, surfaceSection } from './pairs.report.ts'
import { difScript, difSection } from './dif.report.ts'
import { itemsScript, itemsSection, typesScript, typesSection } from './latent.report.ts'
import { causalScript, causalSection, didScript, didSection } from './causal.report.ts'
import { rocScript, rocSection, survivalScript, survivalSection } from './clinic.report.ts'
import { num } from './text.ts'
import { shapes } from './duration.ts'
import { shapeName } from './duration.report.ts'
import { answersOf, levelsOf, shownLevels, valuesOf } from './columns.ts'
import { endings, type SurvivalOptions } from './clinic.ts'
import { compareScript, compareSections, repeatedScript, repeatedSection } from './compare.report.ts'
import type { DataAnalysisId, DataOptionsOf, DataResultOf } from './compute.ts'
import { canonicalScript, canonicalSection, discriminantScript, discriminantSection } from './discriminant.report.ts'
import { factorScript, factorSection, reliabilityScript, reliabilitySection } from './factor.report.ts'
import { changeScript, changeSection } from './change.report.ts'
import { clustersScript, clustersSection } from './clusters.report.ts'
import { MAX_TREE } from './clusters.ts'
import { loglinearScript, loglinearSection } from './loglinear.report.ts'
import { neuralScript, neuralSection } from './neural.report.ts'
import { referenceScript, referenceSection, asWritten } from './reference.report.ts'
import { rulesScript, rulesSection } from './rules.report.ts'
import { MAX_LEVELS } from './regression.ts'
import type { Choice, Definition, Role } from './index.ts'
import { growthScript, growthSection, panelScript, panelSection, stabilityScript, stabilitySection, stem } from './longitudinal.report.ts'
import { timesOf } from './longitudinal.ts'
import { multilevelScript, multilevelSection } from './multilevel.report.ts'
import { enoughGroups } from './multilevel.ts'
import { networkScript, networkSection, networksScript, networksSection } from './network.report.ts'
import { metaScript, metaSection } from './meta.report.ts'
import { agreementScript, agreementSection, crosstabScript, crosstabSection, relateScript, relateSection } from './relate.report.ts'
import { methods, type Method } from './special.ts'
import { methodName, methodShort, specialScript, specialSection } from './special.report.ts'
import { timelineScript, timelineSection } from './timeline.report.ts'
import { togetherScript, togetherSection } from './together.report.ts'
import { seriesScript, seriesSection } from './series.report.ts'
import type { DataOptions } from './types.ts'
import type { WideId } from './wide.ts'

type Own = Exclude<DataAnalysisId, 'describe' | 'chart' | 'inspect' | 'careless' | 'regression' | 'process' | WideId>
/** Casos completos nas colunas, dentro de um grupo quando pedido. */
const whole = (d: Dataset, names: string[], only?: { name: string; value: string }) => {
  const cols = [...names, ...(only ? [only.name] : [])].map((n) => valuesOf(d, d.columns.find((c) => c.name === n)!))
  let n = 0
  for (let r = 0; r < d.rows; r++) if (cols.every((c) => c[r] !== null) && (!only || String(cols.at(-1)![r]) === only.value)) n++
  return n
}
const levels = (d: Dataset, name?: string) => { const c = d.columns.find((x) => x.name === name); return c ? levelsOf(d, c) : [] }
/** O nome de uma resposta, para as frases da janela. */
const naming = (d: Dataset, name?: string) => { const c = d.columns.find((x) => x.name === name); const names = c && answersOf(c); return (l: string) => names?.[l] ?? l }
const isText = (d: Dataset, name: string) => d.columns.find((x) => x.name === name)?.kind === 'text'
/** Primeiro bloco de perguntas do modelo, pelo começo do nome. */
const block = (items: string[]) => { const stem = items[0]?.replace(/[_.\- ]?\d+$/, ''); return items.filter((i) => i.replace(/[_.\- ]?\d+$/, '') === stem) }

/** Combinações de respostas que a tabela do modelo log-linear aceita. */
const MAX_CELLS = 2000
/** Análises estatísticas gerais, cada uma pela pergunta que responde. */
export function general(t: T): { [K in Own]: Definition<DataOptionsOf<K>, DataResultOf<K>> } {
  const seed = { key: 'seed', label: t('Semente aleatória', 'Random seed'), min: 1, max: 2e9, hint: t('A mesma semente repete exatamente o mesmo resultado.', 'The same seed reproduces exactly the same result.') }
  const target: Choice = {
    key: 'target', label: t('Qual das duas respostas é a procurada', 'Which of the two answers is the one you look for'),
    options: [{ value: 'last', label: t('A última, em ordem (1 em 0 e 1; “sim” em “não” e “sim”)', 'The last one, in order (1 in 0 and 1; “yes” in “no” and “yes”)') }, { value: 'first', label: t('A primeira, em ordem', 'The first one, in order') }],
  }
  const two = (o: DataOptions, d: Dataset, name?: string): { text: string; blocked?: boolean } | null => {
    if (!name) return null
    const l = levels(d, name)
    if (l.length !== 2) return { text: t(`${name} tem ${l.length} respostas diferentes, e aqui precisa ter duas. Junte as categorias em Preparar os dados.`, `${name} has ${l.length} different answers, and here it needs two. Merge the categories in Prepare the data.`), blocked: true }
    return { text: t(`Será procurado “${naming(d, name)(o.target === 'first' ? l[0] : l[1])}” em ${name}.`, `“${naming(d, name)(o.target === 'first' ? l[0] : l[1])}” in ${name} will be looked for.`) }
  }
  /** Análises de séries que pedem mais de uma coluna. */
  const pair = (o: Record<string, unknown>) => o.model === 'var' || o.model === 'vec'
  /** As respostas da coluna do acontecimento, quando são três ou mais. */
  const ends = (o: DataOptions, d: Dataset) => { const c = d.columns.find((x) => x.name === o.roles.event?.[0]); const l = c ? shownLevels(d, c) : []; return l.length > 2 && l.length <= 12 ? l : null }
  const picked = (o: DataOptions, d: Dataset) => endings(ends(o, d)!, o as SurvivalOptions)
  const joined: Choice = {
    key: 'target', label: t('Qual das duas respostas é a de quem participou', 'Which of the two answers is that of those who participated'),
    options: [{ value: 'last', label: t('A última, em ordem (1 em 0 e 1; “sim” em “não” e “sim”)', 'The last one, in order (1 in 0 and 1; “yes” in “no” and “yes”)') }, { value: 'first', label: t('A primeira, em ordem', 'The first one, in order') }],
  }
  /** Quantas pessoas completas há em cada lado; bloqueia quando faltam. */
  const sides = (o: DataOptions, d: Dataset, names: string[], least: number) => {
    const g = o.roles.treatment?.[0]
    if (!g) return null
    const l = levels(d, g)
    if (l.length !== 2) return { text: t(`${g} tem ${l.length} respostas diferentes, e aqui precisa ter duas. Junte as categorias em Preparar os dados.`, `${g} has ${l.length} different answers, and here it needs two. Merge the categories in Prepare the data.`), blocked: true }
    const [yes, no] = o.target === 'first' ? l : [l[1], l[0]]
    const n = [yes, no].map((value) => whole(d, names, { name: g, value }))
    const say = naming(d, g)
    return { text: t(`Participou: “${say(yes)}” (${n[0]} pessoas). Comparação: “${say(no)}” (${n[1]}).${Math.min(...n) < least ? ` São precisas pelo menos ${least} de cada lado.` : ''}`, `Participated: “${say(yes)}” (${n[0]} people). Comparison: “${say(no)}” (${n[1]}).${Math.min(...n) < least ? ` At least ${least} are needed on each side.` : ''}`), blocked: Math.min(...n) < least }
  }
  const netChoices: Choice[] = [
    { key: 'search', label: t('Quais ligações desenhar', 'Which links to draw'), options: [{ value: 'usual', label: t('As usuais (recomendado)', 'The usual ones (recommended)') }, { value: 'strict', label: t('Só as mais seguras', 'Only the safest ones') }, { value: 'explore', label: t('Também as fracas, para explorar', 'Also the weak ones, to explore') }] },
    { key: 'method', label: t('Tipo de correlação', 'Type of correlation'), options: [{ value: 'pearson', label: 'Pearson' }, { value: 'spearman', label: t('Spearman: respostas muito tortas', 'Spearman: very skewed answers') }, { value: 'polychoric', label: t('Policórica: poucas opções de resposta (mais lenta)', 'Polychoric: few answer options (slower)') }] },
  ]
  /** A policórica conta combinações de respostas: com muitos valores, demora e não chega a lugar nenhum. */
  const crowded = (o: DataOptions, d: Dataset, items: string[]) => {
    const many = o.method === 'polychoric' ? items.filter((i) => levels(d, i).length > 12) : []
    return many.length ? { text: t(`A correlação policórica serve para poucas opções de resposta, como de 1 a 7. Têm valores demais: ${many.join(', ')}. Escolha Pearson ou Spearman.`, `The polychoric correlation is for few answer options, such as 1 to 7. Too many values: ${many.join(', ')}. Choose Pearson or Spearman.`), blocked: true } : null
  }
  const count = (v: string[] | undefined, one: string, many: string) => ((v ?? []).length === 1 ? v![0] : `${(v ?? []).length} ${(v ?? []).length === 1 ? one : many}`)
  const columns = t('colunas', 'columns')
  // O resultado e as pistas, iguais na árvore de decisão e na rede neural.
  const predicting: Role[] = [
    { key: 'outcome', label: t('Resultado que você quer prever', 'Outcome you want to predict'), hint: t('Categorias ou um número.', 'Categories or a number.'), kind: 'any', min: 1, max: 1 },
    { key: 'predictors', label: t('O que pode ajudar a prever', 'What may help to predict'), hint: t('Só o que se sabe antes do resultado.', 'Only what is known before the outcome.'), kind: 'any', min: 1, max: 40 },
  ]
  const predictable = (o: DataOptions, d: Dataset) => {
    const [y, xs] = [o.roles.outcome?.[0], o.roles.predictors ?? []]
    if (!y || !xs.length) return null
    const word = (n: string) => isText(d, n) || !!o.categorical?.includes(n)
    const many = xs.filter((x) => word(x) && levels(d, x).length > MAX_LEVELS)
    if (many.length) return { text: t(`${many.join(', ')} tem categorias demais. São aceitas até ${MAX_LEVELS}.`, `${many.join(', ')} has too many categories. Up to ${MAX_LEVELS} are accepted.`), blocked: true }
    const k = levels(d, y).length
    const kinds = word(y) || k === 2
    if (kinds && k > MAX_LEVELS) return { text: t(`${y} tem ${k} categorias. São aceitas até ${MAX_LEVELS}.`, `${y} has ${k} categories. Up to ${MAX_LEVELS} are accepted.`), blocked: true }
    const n = whole(d, [y, ...xs])
    if (n < 20) return { text: t(`Só ${n} casos têm todas as respostas. São precisos pelo menos 20.`, `Only ${n} cases have all the answers. At least 20 are needed.`), blocked: true }
    return { text: `${kinds ? t(`Vai prever uma de ${k} categorias, com ${n} casos.`, `It will predict one of ${k} categories, with ${n} cases.`) : t(`Vai prever um número, com ${n} casos.`, `It will predict a number, with ${n} cases.`)}${n < 100 ? t(' São poucos: o resultado pode mudar bastante com outra amostra.', ' That is few: the result may change a lot with another sample.') : ''}` }
  }
  return {
    reliability: {
      theme: 'prepare', name: t('Confiabilidade de uma escala', 'Reliability of a scale'),
      question: t('Posso somar estas perguntas?', 'Can I add these questions together?'),
      lead: t('Vê se as perguntas de um mesmo conceito andam juntas o bastante para virar um número só.', 'Sees whether the questions of the same concept move together enough to become a single number.'),
      roles: [{ key: 'items', label: t('Perguntas da escala', 'Questions of the scale'), hint: t('Só as de um mesmo conceito. Faça uma escala por vez.', 'Only those of the same concept. Do one scale at a time.'), kind: 'number', min: 2, max: 60 }],
      defaults: { roles: {} }, start: (items) => ({ items: block(items).length > 1 ? block(items) : [] }), fields: [],
      title: (o) => t(`Confiabilidade: ${count(o.roles.items, columns, columns)}`, `Reliability: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [reliabilitySection(r, t)], script: (r, _o, all) => reliabilityScript(r, t, all),
    },
    factor: {
      theme: 'prepare', name: t('Análise fatorial', 'Factor analysis'),
      question: t('Quais perguntas medem a mesma coisa?', 'Which questions measure the same thing?'),
      lead: t('Descobre os grupos de perguntas que são respondidas de forma parecida, sem você dizer antes quais são.', 'Finds the groups of questions that are answered in a similar way, without you saying beforehand what they are.'),
      roles: [{ key: 'items', label: t('Perguntas', 'Questions'), hint: t('Perguntas de escala. Deixe de fora idade, renda e códigos.', 'Scale questions. Leave out age, income and codes.'), kind: 'number', min: 3, max: 60 }],
      defaults: { roles: {}, factors: 0, extraction: 'minres', rotation: 'oblimin', samples: 200, seed: 123 }, start: (items) => ({ items }),
      choices: [{ key: 'rotation', label: t('Os fatores podem se relacionar entre si?', 'Can the factors be related to each other?'), options: [{ value: 'oblimin', label: t('Sim (recomendado)', 'Yes (recommended)') }, { value: 'varimax', label: t('Não: varimax', 'No: varimax') }, { value: 'none', label: t('Não girar', 'Do not rotate') }] },
        { key: 'extraction', label: t('Como juntar as perguntas', 'How to gather the questions'), hint: t('Fatores procuram os conceitos por trás das respostas. Componentes só resumem muitas colunas em poucos números.', 'Factors look for the concepts behind the answers. Components only sum up many columns in a few numbers.'), options: [{ value: 'minres', label: t('Fatores (recomendado)', 'Factors (recommended)') }, { value: 'pca', label: t('Componentes principais', 'Principal components') }] }],
      fields: [{ key: 'factors', label: t('Número de fatores', 'Number of factors'), min: 0, max: 20, hint: t('0 deixa os dados decidirem, por análise paralela.', '0 lets the data decide, by parallel analysis.') }, { key: 'samples', label: t('Embaralhamentos da análise paralela', 'Shuffles of the parallel analysis'), min: 50, max: 2000, step: 50, hint: t('200 bastam na maioria dos casos.', '200 are enough in most cases.') }, seed],
      title: (o) => t(`Análise fatorial: ${count(o.roles.items, columns, columns)}`, `Factor analysis: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [factorSection(r, t)], script: (r, _o, all) => factorScript(r, t, all),
    },
    compare: {
      theme: 'groups', name: t('Comparar médias', 'Compare means'),
      question: t('Os grupos são diferentes?', 'Are the groups different?'),
      lead: t('Compara a média de um resultado entre grupos, como homens e mulheres ou três cidades. Não usa o modelo desenhado.', 'Compares the mean of an outcome between groups, such as men and women or three cities. It does not use the drawn model.'),
      roles: [
        { key: 'outcomes', label: t('O que comparar', 'What to compare'), hint: t('Uma ou mais colunas de números.', 'One or more columns of numbers.'), kind: 'number', min: 1, max: 10 },
        { key: 'group', label: t('Grupos', 'Groups'), hint: '', kind: 'category', min: 1, max: 1 },
        { key: 'second', label: t('Segundo agrupamento', 'Second grouping'), hint: t('Para ver se a diferença muda conforme outra característica.', 'To see whether the difference changes with another characteristic.'), kind: 'category', min: 0, max: 1, more: true },
        { key: 'covariates', label: t('Descontar o efeito de', 'Discount the effect of'), hint: t('Exemplo: idade e renda.', 'Example: age and income.'), kind: 'any', min: 0, max: 20, more: true },
      ],
      defaults: { roles: {}, order: 'none', test: 'welch', post: 'holm' }, fields: [], categories: ['covariates'],
      choices: [{
        key: 'test', label: t('Teste principal (sem controles nem segundo agrupamento)', 'Main test (without controls or second grouping)'), hint: t('Os dois aparecem no relatório. O Welch vale com ou sem variação parecida nos grupos; o tradicional é o da tabela principal do SPSS e supõe variação parecida.', 'Both appear in the report. Welch holds with or without similar spread in the groups; the traditional one is in the main SPSS table and assumes similar spread.'),
        options: [{ value: 'welch', label: t('Welch (recomendado)', 'Welch (recommended)') }, { value: 'classic', label: t('Tradicional: t de Student ou ANOVA', 'Traditional: Student’s t or ANOVA') }],
      }, {
        key: 'post', label: t('Como comparar os grupos dois a dois (três grupos ou mais)', 'How to compare the groups two by two (three groups or more)'), hint: t('Holm e Games-Howell aceitam grupos com variação diferente. Tukey e Bonferroni supõem variação parecida, como no SPSS.', 'Holm and Games-Howell accept groups with different spread. Tukey and Bonferroni assume similar spread, as in SPSS.'),
        options: [{ value: 'holm', label: 'Holm' }, { value: 'tukey', label: 'Tukey (HSD)' }, { value: 'games', label: 'Games-Howell' }, { value: 'bonferroni', label: 'Bonferroni' }],
      }, {
        key: 'order', label: t('Você já esperava uma ordem entre os grupos? (três grupos ou mais)', 'Did you already expect an order between the groups? (three groups or more)'), hint: t('Decida antes de ver as médias. Vale a ordem numérica ou alfabética dos grupos.', 'Decide before seeing the means. The numeric or alphabetical order of the groups is used.'),
        options: [{ value: 'none', label: t('Não', 'No') }, { value: 'up', label: t('Sim: a média sobe do primeiro ao último grupo', 'Yes: the mean rises from the first to the last group') }, { value: 'down', label: t('Sim: a média desce do primeiro ao último grupo', 'Yes: the mean falls from the first to the last group') }],
      }],
      plan(o, d) {
        const [g, h] = [o.roles.group?.[0], o.roles.second?.[0]]
        if (!g || !o.roles.outcomes?.length) return null
        const k = levels(d, g).length
        if (h || o.roles.covariates?.length) return { text: t(`Será usada a análise de variância${h ? ' com dois fatores' : ''}${o.roles.covariates?.length ? ' e controles (ANCOVA)' : ''}.`, `The analysis of variance${h ? ' with two factors' : ''}${o.roles.covariates?.length ? ' and controls (ANCOVA)' : ''} will be used.`) }
        if (k > 2 && (o.order === 'up' || o.order === 'down')) { const chain = (o.order === 'up' ? levels(d, g) : levels(d, g).reverse()).map(naming(d, g)).join(' ≤ '); return { text: t(`São ${k} grupos: será usada a análise de variância (ANOVA). Ordem esperada, da menor média para a maior: ${chain}.`, `There are ${k} groups: the analysis of variance (ANOVA) will be used. Expected order, from the lowest mean to the highest: ${chain}.`) } }
        return { text: k === 2 ? t('São dois grupos: será usado o teste t.', 'There are two groups: the t-test will be used.') : t(`São ${k} grupos: será usada a análise de variância (ANOVA).`, `There are ${k} groups: the analysis of variance (ANOVA) will be used.`) }
      },
      title: (o) => t(`Comparar médias: ${count(o.roles.outcomes, columns, columns)} por ${o.roles.group?.[0] ?? ''}`, `Compare means: ${count(o.roles.outcomes, columns, columns)} by ${o.roles.group?.[0] ?? ''}`),
      sections: (r) => compareSections(r, t), script: (r, _o, all) => compareScript(r, t, all),
    },
    reference: {
      theme: 'groups', name: t('Comparar com um valor de referência', 'Compare with a reference value'),
      question: t('A média ou a proporção é diferente de um valor conhecido?', 'Is the mean or the proportion different from a known value?'),
      lead: t('Compara uma média ou uma parte das pessoas com um número que você já tem: a meta, a média nacional ou o meio da escala.', 'Compares a mean or a share of people with a number you already have: the target, the national mean or the middle of the scale.'),
      roles: [{ key: 'columns', label: t('O que comparar', 'What to compare'), hint: t('Para a média, colunas de números. Para a proporção, colunas com duas respostas.', 'For the mean, columns of numbers. For the proportion, columns with two answers.'), kind: 'any', min: 1, max: 20 }],
      defaults: { roles: {}, measure: 'mean', value: 0, target: 'last' },
      fields: [{ key: 'value', label: t('Valor de referência', 'Reference value'), min: -1e12, max: 1e12, decimal: true, always: true, hint: t('Na proporção, em porcentagem: 50 quer dizer metade das pessoas.', 'For the proportion, in percent: 50 means half of the people.') }],
      choices: [
        { key: 'measure', label: t('Comparar', 'Compare'), when: () => true, options: [{ value: 'mean', label: t('A média', 'The mean') }, { value: 'share', label: t('A proporção (parte das pessoas)', 'The proportion (share of people)') }] },
        { key: 'target', label: t('De qual das duas respostas é a proporção', 'Which of the two answers the proportion is of'), when: (o) => o.measure === 'share', options: target.options },
      ],
      plan(o, d) {
        const names = o.roles.columns ?? []
        if (!names.length) return null
        const v = Number(o.value)
        if (o.measure !== 'share') {
          const words = names.filter((n) => isText(d, n))
          if (words.length) return { text: t(`${words.join(', ')} ${words.length > 1 ? 'têm' : 'tem'} palavras, e a média precisa de números. Escolha outra coluna ou compare a proporção.`, `${words.join(', ')} ${words.length > 1 ? 'have' : 'has'} words, and the mean needs numbers. Choose another column or compare the proportion.`), blocked: true }
          return { text: t(`A média ${names.length > 1 ? 'de cada coluna' : `de ${names[0]}`} será comparada com ${asWritten(v, t)}: teste t de uma amostra.`, `The mean of ${names.length > 1 ? 'each column' : names[0]} will be compared with ${asWritten(v, t)}: one-sample t-test.`) }
        }
        const odd = names.filter((n) => levels(d, n).length !== 2)
        if (odd.length) return { text: t(`${odd.join(', ')} ${odd.length > 1 ? 'não têm' : 'não tem'} duas respostas. Junte as respostas em Preparar os dados.`, `${odd.join(', ')} ${odd.length > 1 ? 'do' : 'does'} not have two answers. Merge the answers in Prepare the data.`), blocked: true }
        if (!(v > 0 && v < 100)) return { text: t('Escreva o valor de referência em porcentagem, maior que 0 e menor que 100.', 'Write the reference value in percent, above 0 and below 100.'), blocked: true }
        const wanted = [...new Set(names.map((n) => naming(d, n)(levels(d, n)[o.target === 'first' ? 0 : 1])))]
        return { text: t(`A parte que respondeu ${wanted.map((x) => `“${x}”`).join(', ')} será comparada com ${asWritten(v, t)}%: teste binomial exato.`, `The share who answered ${wanted.map((x) => `“${x}”`).join(', ')} will be compared with ${asWritten(v, t)}%: exact binomial test.`) }
      },
      title: (o) => t(`Comparar com ${asWritten(Number(o.value), t)}${o.measure === 'share' ? '%' : ''}: ${count(o.roles.columns, columns, columns)}`, `Compare with ${asWritten(Number(o.value), t)}${o.measure === 'share' ? '%' : ''}: ${count(o.roles.columns, columns, columns)}`),
      sections: (r) => [referenceSection(r, t)], script: (r, _o, all) => referenceScript(r, t, all),
    },
    repeated: {
      theme: 'time', name: t('Antes e depois', 'Before and after'),
      question: t('As mesmas pessoas mudaram?', 'Did the same people change?'),
      lead: t('Compara duas ou mais medidas das mesmas pessoas, como antes e depois de um curso.', 'Compares two or more measures of the same people, such as before and after a course.'),
      roles: [
        { key: 'measures', label: t('Momentos, na ordem do tempo', 'Moments, in time order'), hint: t('Uma coluna por momento. A ordem em que você marca é a ordem do tempo.', 'One column per moment. The order in which you check them is the time order.'), kind: 'number', min: 2, max: 12 },
        { key: 'group', label: t('Grupos', 'Groups'), hint: t('Exemplo: quem fez e quem não fez o curso. Mostra se um grupo mudou mais.', 'Example: who took and who did not take the course. Shows whether one group changed more.'), kind: 'category', min: 0, max: 1 },
      ],
      defaults: { roles: {} }, fields: [],
      plan: (o) => ((o.roles.measures ?? []).length > 1 ? { text: `${o.roles.measures.join(' → ')}.` } : null),
      title: (o) => t(`Antes e depois: ${(o.roles.measures ?? []).join(', ')}`, `Before and after: ${(o.roles.measures ?? []).join(', ')}`),
      sections: (r) => [repeatedSection(r, t)], script: (r, _o, all) => repeatedScript(r, t, all),
    },
    types: {
      theme: 'groups', name: t('Tipos de pessoas (classes e perfis latentes)', 'Types of people (latent classes and profiles)'),
      question: t('Existem tipos diferentes de pessoas?', 'Are there different types of people?'),
      lead: t('Procura grupos que ninguém marcou no questionário: pessoas que respondem de um jeito parecido entre si e diferente das outras.', 'Looks for groups that nobody marked in the questionnaire: people who answer in a way similar to each other and different from the others.'),
      roles: [{ key: 'items', label: t('Perguntas que podem separar os tipos', 'Questions that may separate the types'), hint: t('Todas em números, ou todas em categorias.', 'All in numbers, or all in categories.'), kind: 'any', min: 2, max: 30 }],
      defaults: { roles: {}, classes: 'auto', spread: 'same', samples: 50, seed: 123 }, categories: ['items'],
      fields: [{ key: 'samples', label: t('Partidas para cada número de tipos', 'Starts for each number of types'), min: 10, max: 1000, step: 10, hint: t('Cada partida começa de pessoas diferentes; fica a melhor.', 'Each start begins from different people; the best one is kept.') }, seed],
      choices: [
        { key: 'classes', label: t('Quantos tipos', 'How many types'), options: [{ value: 'auto', label: t('Deixar os dados dizerem (menor BIC)', 'Let the data say (lowest BIC)') }, ...['2', '3', '4', '5', '6'].map((value) => ({ value, label: value }))] },
        { key: 'spread', label: t('Variação dentro de cada tipo (só em números)', 'Variation within each type (numbers only)'), options: [{ value: 'same', label: t('A mesma em todos: mais estável', 'The same in all: more stable') }, { value: 'own', label: t('Uma para cada tipo: precisa de mais gente', 'One per type: needs more people') }] },
      ],
      plan(o, d) {
        const names = o.roles.items ?? []
        if (names.length < 2) return null
        const word = names.filter((n) => isText(d, n) || o.categorical?.includes(n))
        if (word.length && word.length < names.length) return { text: t(`Há números e categorias misturados. Categorias: ${word.join(', ')}. Deixe só um tipo, ou marque os números como categorias.`, `Numbers and categories are mixed. Categories: ${word.join(', ')}. Keep only one kind, or mark the numbers as categories.`), blocked: true }
        const many = word.filter((n) => levels(d, n).length > 12)
        if (many.length) return { text: t(`${many.join(', ')} tem categorias demais. São aceitas até 12.`, `${many.join(', ')} has too many categories. Up to 12 are accepted.`), blocked: true }
        if (word.length && names.length < 3) return { text: t('Com categorias, escolha pelo menos três perguntas.', 'With categories, choose at least three questions.'), blocked: true }
        const n = whole(d, names)
        if (n < 30) return { text: t(`Só ${n} pessoas responderam a tudo. São precisas pelo menos 30.`, `Only ${n} people answered everything. At least 30 are needed.`), blocked: true }
        return { text: word.length ? t(`Categorias: serão usadas classes latentes, com ${n} pessoas.`, `Categories: latent classes will be used, with ${n} people.`) : t(`Números: serão usados perfis latentes, com ${n} pessoas.`, `Numbers: latent profiles will be used, with ${n} people.`) }
      },
      title: (o) => t(`Tipos de pessoas: ${count(o.roles.items, columns, columns)}`, `Types of people: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [typesSection(r, t)], script: (r, _o, all) => typesScript(r, t, all),
    },
    items: {
      theme: 'measure', name: t('Teoria de resposta ao item (TRI)', 'Item response theory (IRT)'),
      question: t('Cada pergunta separa bem as pessoas?', 'Does each question separate people well?'),
      lead: t('Mostra quais perguntas distinguem melhor quem tem muito de quem tem pouco, e para quem o conjunto mede melhor.', 'Shows which questions best tell apart those who have a lot from those who have little, and for whom the set measures best.'),
      roles: [{ key: 'items', label: t('Perguntas do mesmo assunto', 'Questions on the same subject'), hint: t('Só as que medem uma coisa só, com até 10 respostas possíveis cada.', 'Only those that measure a single thing, with up to 10 possible answers each.'), kind: 'number', min: 3, max: 40 }],
      defaults: { roles: {}, model: 'auto' }, fields: [],
      choices: [{ key: 'model', label: t('Discriminação', 'Discrimination'), options: [{ value: 'auto', label: t('Deixar os dados dizerem', 'Let the data say') }, { value: 'own', label: t('Uma para cada pergunta', 'One per question') }, { value: 'same', label: t('A mesma em todas (Rasch, com duas respostas)', 'The same in all (Rasch, with two answers)') }] }],
      plan(o, d) {
        const names = o.roles.items ?? []
        if (names.length < 3) return null
        const many = names.filter((n) => levels(d, n).length > 10)
        if (many.length) return { text: t(`${many.join(', ')}: há mais de 10 respostas diferentes. Junte respostas em Preparar os dados ou tire a coluna.`, `${many.join(', ')}: there are more than 10 different answers. Merge answers in Prepare the data or remove the column.`), blocked: true }
        const n = whole(d, names)
        const least = Math.max(50, 5 * names.length)
        if (n < least) return { text: t(`Só ${n} pessoas responderam a tudo. São precisas pelo menos ${least}.`, `Only ${n} people answered everything. At least ${least} are needed.`), blocked: true }
        return { text: names.every((x) => levels(d, x).length === 2) ? t(`Duas respostas por pergunta: modelo logístico, com ${n} pessoas.`, `Two answers per question: logistic model, with ${n} people.`) : t(`Várias respostas em ordem: modelo de resposta graduada, com ${n} pessoas.`, `Several ordered answers: graded response model, with ${n} people.`) }
      },
      title: (o) => t(`Resposta ao item: ${count(o.roles.items, columns, columns)}`, `Item response: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [itemsSection(r, t)], script: (r, _o, all) => itemsScript(r, t, all),
    },
    dif: {
      theme: 'measure', name: t('Perguntas que mudam conforme o grupo', 'Questions that change with the group'),
      question: t('As perguntas funcionam igual em todos os grupos?', 'Do the questions work the same in all groups?'),
      lead: t('Antes de comparar grupos, vê se alguma pergunta favorece um deles. Com três grupos ou mais, também alinha as médias.', 'Before comparing groups, sees whether any question favours one of them. With three groups or more, it also aligns the means.'),
      roles: [
        { key: 'items', label: t('Perguntas do mesmo assunto', 'Questions on the same subject'), hint: t('Todas escritas para o mesmo lado, com até 10 respostas possíveis cada.', 'All worded in the same direction, with up to 10 possible answers each.'), kind: 'number', min: 3, max: 40 },
        { key: 'group', label: t('Grupos', 'Groups'), hint: t('De 2 a 10 grupos, como sexo, país ou turma.', 'From 2 to 10 groups, such as sex, country or class.'), kind: 'category', min: 1, max: 1 },
      ],
      defaults: { roles: {} }, fields: [],
      plan(o, d) {
        const [names, g] = [o.roles.items ?? [], o.roles.group?.[0]]
        if (names.length < 3 || !g) return null
        const l = levels(d, g)
        if (l.length < 2 || l.length > 10) return { text: t(`${g} tem ${l.length} ${l.length === 1 ? 'grupo' : 'grupos'}. São aceitos de 2 a 10.`, `${g} has ${l.length} ${l.length === 1 ? 'group' : 'groups'}. From 2 to 10 are accepted.`), blocked: true }
        const many = names.filter((n) => levels(d, n).length > 10)
        if (many.length) return { text: t(`${many.join(', ')}: há mais de 10 respostas diferentes. Junte respostas em Preparar os dados ou tire a coluna.`, `${many.join(', ')}: there are more than 10 different answers. Merge answers in Prepare the data or remove the column.`), blocked: true }
        const n = l.map((value) => whole(d, names, { name: g, value }))
        const text = `${l.map(naming(d, g)).map((v, i) => `${v}: ${n[i]}`).join('; ')}.`
        return Math.min(...n) < 30 ? { text: `${text} ${t('São precisas pelo menos 30 pessoas em cada grupo.', 'At least 30 people are needed in each group.')}`, blocked: true } : { text }
      },
      title: (o) => t(`Perguntas iguais para todos: ${o.roles.group?.[0] ?? ''}`, `Questions equal for everyone: ${o.roles.group?.[0] ?? ''}`),
      sections: (r) => [difSection(r, t)], script: (r, _o, all) => difScript(r, t, all),
    },
    surface: {
      theme: 'relations', name: t('Acordo e diferença (superfície de resposta)', 'Agreement and difference (response surface)'),
      question: t('Importa se duas medidas combinam?', 'Does it matter whether two measures match?'),
      lead: t('Exemplo: a satisfação é maior quando o que a pessoa espera e o que recebe são iguais? Substitui a conta de subtrair uma da outra.', 'Example: is satisfaction higher when what the person expects and what they get are the same? Replaces subtracting one from the other.'),
      roles: [
        { key: 'outcome', label: t('Resultado', 'Outcome'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'first', label: t('Primeira medida', 'First measure'), hint: t('Exemplo: o que esperava.', 'Example: what was expected.'), kind: 'number', min: 1, max: 1 },
        { key: 'second', label: t('Segunda medida, na mesma escala', 'Second measure, on the same scale'), hint: t('Exemplo: o que recebeu.', 'Example: what was received.'), kind: 'number', min: 1, max: 1 },
        { key: 'covariates', label: t('Descontar o efeito de', 'Discount the effect of'), hint: '', kind: 'any', min: 0, max: 10, more: true },
      ],
      defaults: { roles: {} }, fields: [], categories: ['covariates'],
      plan(o, d) {
        const [z, a, b] = [o.roles.outcome?.[0], o.roles.first?.[0], o.roles.second?.[0]]
        if (!z || !a || !b) return null
        const [ra, rb] = [a, b].map((c) => { const v = levels(d, c).map(Number); return [v[0], v.at(-1)!] })
        const n = whole(d, [z, a, b, ...(o.roles.covariates ?? [])])
        if (n < 50) return { text: t(`Só ${n} pessoas responderam a tudo. São precisas pelo menos 50.`, `Only ${n} people answered everything. At least 50 are needed.`), blocked: true }
        const brief = (v: number) => num(v, t, Number.isInteger(v) ? 0 : 1)
        const text = t(`${a} vai de ${brief(ra[0])} a ${brief(ra[1])}; ${b}, de ${brief(rb[0])} a ${brief(rb[1])}.`, `${a} goes from ${brief(ra[0])} to ${brief(ra[1])}; ${b}, from ${brief(rb[0])} to ${brief(rb[1])}.`)
        const [wa, wb] = [ra[1] - ra[0], rb[1] - rb[0]]
        if (Math.max(ra[0], rb[0]) > Math.min(ra[1], rb[1]) || Math.max(wa, wb) > 3 * Math.min(wa, wb)) return { text: `${text} ${t('As escalas não se parecem. Ponha as duas na mesma escala antes.', 'The scales are not alike. Put both on the same scale first.')}`, blocked: true }
        return { text: `${text} ${t('Confira se as duas usam a mesma escala.', 'Check that both use the same scale.')}` }
      },
      title: (o) => t(`Acordo e diferença: ${o.roles.outcome?.[0] ?? ''}`, `Agreement and difference: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [surfaceSection(r, t)], script: (r, _o, all) => surfaceScript(r, t, all),
    },
    dyads: {
      theme: 'relations', name: t('Duplas (ator e parceiro)', 'Pairs (actor and partner)'),
      question: t('Em uma dupla, uma pessoa influencia a outra?', 'In a pair, does one person influence the other?'),
      lead: t('Para casais, chefe e funcionário, mãe e filho. Cada linha dos dados é uma dupla, com as respostas das duas pessoas.', 'For couples, manager and employee, mother and child. Each row of the data is a pair, with the answers of both people.'),
      roles: [
        { key: 'outcomeA', label: t('Resultado da primeira pessoa', "First person's outcome"), hint: t('Exemplo: satisfação do funcionário.', "Example: employee's satisfaction."), kind: 'number', min: 1, max: 1 },
        { key: 'outcomeB', label: t('Resultado da segunda pessoa', "Second person's outcome"), hint: t('A mesma medida, da outra pessoa.', 'The same measure, from the other person.'), kind: 'number', min: 1, max: 1 },
        { key: 'predictorA', label: t('Característica da primeira pessoa', "First person's characteristic"), hint: t('Exemplo: estresse do funcionário.', "Example: employee's stress."), kind: 'number', min: 1, max: 1 },
        { key: 'predictorB', label: t('Característica da segunda pessoa', "Second person's characteristic"), hint: t('A mesma medida, da outra pessoa.', 'The same measure, from the other person.'), kind: 'number', min: 1, max: 1 },
      ],
      defaults: { roles: {}, roles2: 'distinct' }, fields: [],
      choices: [{ key: 'roles2', label: t('As duas pessoas têm papéis diferentes?', 'Do the two people have different roles?'), when: (o) => !!o.roles.predictorB?.length, options: [{ value: 'distinct', label: t('Sim, como chefe e funcionário', 'Yes, such as manager and employee') }, { value: 'same', label: t('Não, são trocáveis, como dois amigos', 'No, they are interchangeable, such as two friends') }] }],
      plan(o, d) {
        const names = ['outcomeA', 'outcomeB', 'predictorA', 'predictorB'].flatMap((k) => o.roles[k] ?? [])
        if (names.length < 4) return null
        if (new Set(names).size < 4) return { text: t('Há coluna repetida. Cada pessoa precisa das próprias colunas.', 'A column is repeated. Each person needs their own columns.'), blocked: true }
        const n = whole(d, names)
        return n < 30 ? { text: t(`Só ${n} duplas completas. São precisas pelo menos 30.`, `Only ${n} complete pairs. At least 30 are needed.`), blocked: true } : { text: t(`${n} duplas completas.`, `${n} complete pairs.`) }
      },
      title: (o) => t(`Duplas: ${o.roles.outcomeA?.[0] ?? ''} e ${o.roles.outcomeB?.[0] ?? ''}`, `Pairs: ${o.roles.outcomeA?.[0] ?? ''} and ${o.roles.outcomeB?.[0] ?? ''}`),
      sections: (r) => [dyadsSection(r, t)], script: (r, _o, all) => dyadsScript(r, t, all),
    },
    causal: {
      theme: 'groups', name: t('Pessoas parecidas (escore de propensão)', 'Similar people (propensity score)'),
      question: t('Participar fez diferença, comparando pessoas parecidas?', 'Did participating make a difference, comparing similar people?'),
      lead: t('Para quando as pessoas não foram sorteadas. Deixa parecidos os que participaram e os que não, por pares ou por pesos, e compara o resultado.', 'For when people were not randomly assigned. Makes those who participated and those who did not alike, by pairs or by weights, and compares the outcome.'),
      roles: [
        { key: 'outcome', label: t('Resultado', 'Outcome'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'treatment', label: t('Quem participou', 'Who participated'), hint: t('Coluna com duas respostas, como fez e não fez o curso.', 'Column with two answers, such as took and did not take the course.'), kind: 'category', min: 1, max: 1 },
        { key: 'covariates', label: t('Características para achar pessoas parecidas', 'Characteristics to find similar people'), hint: t('O que influencia tanto participar quanto o resultado, medido antes. Exemplo: idade, renda e nota anterior.', 'What influences both participating and the outcome, measured before. Example: age, income and previous grade.'), kind: 'any', min: 1, max: 20 },
      ],
      defaults: { roles: {}, target: 'last', how: 'pairs' }, categories: ['covariates'], fields: [],
      choices: [joined, { key: 'how', label: t('Como deixar os dois lados parecidos', 'How to make the two sides alike'), when: () => true, options: [{ value: 'pairs', label: t('Formar pares (fácil de explicar)', 'Form pairs (easy to explain)') }, { value: 'ipw', label: t('Dar pesos, e usar todos (IPW)', 'Give weights, and use everyone (IPW)') }, { value: 'both', label: t('Pesos e regressão: duplamente robusto (AIPW)', 'Weights and regression: doubly robust (AIPW)') }] }],
      plan: (o, d) => sides(o, d, [...(o.roles.outcome ?? []), ...(o.roles.covariates ?? [])], 10),
      title: (o) => t(`Pessoas parecidas: ${o.roles.outcome?.[0] ?? ''}`, `Similar people: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [causalSection(r, t)], script: (r, _o, all) => causalScript(r, t, all),
    },
    did: {
      theme: 'time', name: t('Diferenças em diferenças', 'Difference in differences'),
      question: t('Quem participou mudou mais que os outros?', 'Did those who participated change more than the others?'),
      lead: t('Compara a mudança de dois grupos no mesmo período, antes e depois de um curso, uma lei ou uma campanha. Todos entraram na mesma data.', 'Compares the change of two groups over the same period, before and after a course, a law or a campaign. Everyone entered on the same date.'),
      roles: [
        { key: 'treatment', label: t('Quem participou', 'Who participated'), hint: t('Coluna com duas respostas.', 'Column with two answers.'), kind: 'category', min: 1, max: 1 },
        { key: 'before', label: t('A medida antes', 'The measure before'), hint: t('Uma coluna por momento, na ordem do tempo. Com duas ou mais, dá para conferir a comparação.', 'One column per moment, in time order. With two or more, the comparison can be checked.'), kind: 'number', min: 1, max: 8 },
        { key: 'after', label: t('A mesma medida depois', 'The same measure after'), hint: '', kind: 'number', min: 1, max: 8 },
        { key: 'covariates', label: t('Características a descontar', 'Characteristics to discount'), hint: '', kind: 'any', min: 0, max: 10, more: true },
      ],
      defaults: { roles: {}, target: 'last' }, categories: ['covariates'], fields: [], choices: [joined],
      plan(o, d) {
        const [b, a] = [o.roles.before ?? [], o.roles.after ?? []]
        const s = sides(o, d, [...b, ...a, ...(o.roles.covariates ?? [])], 5)
        return s && b.length && a.length ? { ...s, text: `${t('Antes', 'Before')}: ${b.join(' → ')}. ${t('Depois', 'After')}: ${a.join(' → ')}. ${s.text}` } : s
      },
      title: (o) => t(`Quem mudou mais: ${o.roles.after?.[0] ?? ''}`, `Who changed more: ${o.roles.after?.[0] ?? ''}`),
      sections: (r) => [didSection(r, t)], script: (r, _o, all) => didScript(r, t, all),
    },
    growth: {
      theme: 'time', name: t('Curva de crescimento', 'Growth curve'),
      question: t('Como cada pessoa muda, e por quê?', 'How does each person change, and why?'),
      lead: t('Para três medidas ou mais das mesmas pessoas. Mostra a trajetória média, quanto as pessoas diferem e o que explica a diferença.', 'For three or more measures of the same people. Shows the average trajectory, how much people differ and what explains the difference.'),
      roles: [
        { key: 'waves', label: t('A mesma medida em cada momento', 'The same measure at each moment'), hint: t('Uma coluna por momento, três ou mais.', 'One column per moment, three or more.') + ' ' + t('A ordem em que você marca é a ordem do tempo.', 'The order in which you check them is the time order.'), kind: 'number', min: 3, max: 10 },
        { key: 'covariates', label: t('Características que podem explicar a mudança', 'Characteristics that may explain the change'), hint: t('Opcional. Exemplo: idade, ou 0 e 1 para quem não fez e quem fez o curso.', 'Optional. Example: age, or 0 and 1 for those who did not and those who did take the course.'), kind: 'number', min: 0, max: 5 },
      ],
      defaults: { roles: {}, shape: 'auto', spacing: 'equal' }, fields: [],
      choices: [
        { key: 'spacing', label: t('Distância entre os momentos', 'Distance between the moments'), when: (o) => { const x = timesOf(o.roles.waves ?? []); return !!x && x.length > 2 && x.some((v, i) => v !== i) }, options: [{ value: 'equal', label: t('Todos à mesma distância', 'All at the same distance') }, { value: 'names', label: t('A dos números nos nomes das colunas', 'That of the numbers in the column names') }] },
        { key: 'shape', label: t('Forma da mudança', 'Shape of the change'), options: [{ value: 'auto', label: t('Testar reta e curva (recomendado)', 'Test line and curve (recommended)') }, { value: 'line', label: t('Reta', 'Straight line') }, { value: 'curve', label: t('Curva: acelera ou perde força', 'Curve: speeds up or loses strength') }] },
      ],
      plan: (o, d) => { const w = o.roles.waves ?? []; if (w.length < 2) return null; const need = 2 * (w.length + (o.roles.covariates ?? []).length) + 10; const n = whole(d, [...w, ...(o.roles.covariates ?? [])]); return { text: `${w.join(' → ')}. ${t(`${n} pessoas com todos os momentos.`, `${n} people with all moments.`)}${o.shape === 'curve' && w.length === 3 ? t(' A curva pede quatro momentos: será usada a reta.', ' The curve needs four moments: the line will be used.') : ''}${n < need ? t(` São precisas pelo menos ${need}.`, ` At least ${need} are needed.`) : ''}`, blocked: n < need } },
      title: (o) => t(`Mudança no tempo: ${stem(o.roles.waves ?? [''])}`, `Change over time: ${stem(o.roles.waves ?? [''])}`),
      sections: (r) => [growthSection(r, t)], script: (r, _o, all) => growthScript(r, t, all),
    },
    panel: {
      theme: 'time', name: t('Painel cruzado', 'Cross-lagged panel'),
      question: t('O que vem antes: um leva ao outro ou o contrário?', 'What comes first: does one lead to the other or the reverse?'),
      lead: t('Para duas medidas repetidas das mesmas pessoas. Exemplo: o estresse de hoje prevê o sono de amanhã, ou é o sono que prevê o estresse?', 'For two repeated measures of the same people. Example: does stress today predict sleep tomorrow, or does sleep predict stress?'),
      roles: [
        { key: 'x', label: t('Primeira medida, em cada momento', 'First measure, at each moment'), hint: t('Uma coluna por momento.', 'One column per moment.') + ' ' + t('A ordem em que você marca é a ordem do tempo.', 'The order in which you check them is the time order.'), kind: 'number', min: 2, max: 8 },
        { key: 'y', label: t('Segunda medida, nos mesmos momentos', 'Second measure, at the same moments'), hint: t('O mesmo número de colunas, na mesma ordem.', 'The same number of columns, in the same order.'), kind: 'number', min: 2, max: 8 },
      ],
      defaults: { roles: {} }, fields: [],
      plan(o, d) {
        const [x, y] = [o.roles.x ?? [], o.roles.y ?? []]
        if (!x.length || !y.length) return null
        if (x.length !== y.length) return { text: t(`A primeira medida tem ${x.length} momentos e a segunda, ${y.length}. Marque o mesmo número nas duas.`, `The first measure has ${x.length} moments and the second, ${y.length}. Check the same number in both.`), blocked: true }
        const [n, need] = [whole(d, [...x, ...y]), 4 * x.length + 10]
        return { text: `${x.map((v, i) => t(`Momento ${i + 1}: ${v} e ${y[i]}`, `Moment ${i + 1}: ${v} and ${y[i]}`)).join('. ')}. ${t(`${n} pessoas com todas as respostas.`, `${n} people with all answers.`)}${n < need ? t(` São precisas pelo menos ${need}.`, ` At least ${need} are needed.`) : ''}`, blocked: n < need }
      },
      title: (o) => t(`O que vem antes: ${stem(o.roles.x ?? [''])} ou ${stem(o.roles.y ?? [''])}`, `What comes first: ${stem(o.roles.x ?? [''])} or ${stem(o.roles.y ?? [''])}`),
      sections: (r) => [panelSection(r, t)], script: (r, _o, all) => panelScript(r, t, all),
    },
    stability: {
      theme: 'time', name: t('Mesma medida no tempo (invariância)', 'Same measure over time (invariance)'),
      question: t('As perguntas querem dizer o mesmo em todos os momentos?', 'Do the questions mean the same at all moments?'),
      lead: t('Antes de comparar um conceito entre momentos, veja se as pessoas entendem as perguntas do mesmo jeito.', 'Before comparing a concept between moments, see whether people understand the questions in the same way.'),
      roles: (['first', 'second', 'third', 'fourth'] as const).map((key, i) => ({ key, label: t(`Perguntas no momento ${i + 1}`, `Questions at moment ${i + 1}`), hint: i ? i === 1 ? t('As mesmas perguntas, marcadas na mesma ordem.', 'The same questions, checked in the same order.') : '' : t('Três perguntas ou mais do mesmo conceito.', 'Three or more questions of the same concept.'), kind: 'number' as const, min: i < 2 ? 3 : 0, max: 10, more: i > 1 })),
      defaults: { roles: {} }, fields: [],
      plan(o, d) {
        const w = [o.roles.first, o.roles.second, o.roles.third, o.roles.fourth].map((x) => x ?? [])
        const used = w.filter((x) => x.length)
        if (used.length < 2) return null
        if (!w[2].length && w[3].length) return { text: t('Preencha o momento 3 antes do 4.', 'Fill in moment 3 before 4.'), blocked: true }
        if (used.some((x) => x.length !== used[0].length)) return { text: t(`Cada momento precisa das mesmas perguntas. Marcadas: ${used.map((x) => x.length).join(', ')}.`, `Each moment needs the same questions. Checked: ${used.map((x) => x.length).join(', ')}.`), blocked: true }
        const [n, need] = [whole(d, used.flat()), used.flat().length + 10]
        return { text: `${t('Pares', 'Pairs')}: ${used[0].map((_, i) => used.map((x) => x[i]).join(' = ')).join('; ')}.${n < need ? t(` Só ${n} pessoas têm todas as respostas; são precisas ${need}.`, ` Only ${n} people have all answers; ${need} are needed.`) : ''}`, blocked: n < need }
      },
      title: (o) => t(`Mesma medida no tempo: ${stem(o.roles.first ?? [''])}`, `Same measure over time: ${stem(o.roles.first ?? [''])}`),
      sections: (r) => [stabilitySection(r, t)], script: (r, _o, all) => stabilityScript(r, t, all),
    },
    crosstab: {
      theme: 'groups', name: t('Tabela cruzada', 'Cross-tabulation'),
      question: t('As respostas mudam conforme o grupo?', 'Do the answers change with the group?'),
      lead: t('Cruza duas colunas de categorias, como região e produto preferido, e vê se estão ligadas. Para risco e razão de chances, use Risco e chance.', 'Crosses two columns of categories, such as region and preferred product, and sees whether they are linked. For risk and odds ratio, use Risk and odds.'),
      roles: [
        { key: 'row', label: t('Grupos (linhas)', 'Groups (rows)'), hint: '', kind: 'category', min: 1, max: 1 },
        { key: 'column', label: t('Respostas (colunas)', 'Answers (columns)'), hint: '', kind: 'category', min: 1, max: 1 },
      ],
      defaults: { roles: {}, seed: 123 }, fields: [seed],
      title: (o) => t(`Tabela cruzada: ${o.roles.row?.[0] ?? ''} e ${o.roles.column?.[0] ?? ''}`, `Cross-tabulation: ${o.roles.row?.[0] ?? ''} and ${o.roles.column?.[0] ?? ''}`),
      sections: (r) => [crosstabSection(r, t)], script: (r, _o, all) => crosstabScript(r, t, all),
    },
    change: {
      theme: 'groups', name: t('Mudança de resposta (McNemar)', 'Change of answer (McNemar)'),
      question: t('As mesmas pessoas trocaram de resposta?', 'Did the same people change their answer?'),
      lead: t('Compara duas respostas de categoria da mesma pessoa, como sim ou não antes e depois de um curso.', 'Compares two categorical answers from the same person, such as yes or no before and after a course.'),
      roles: [
        { key: 'before', label: t('Primeira resposta', 'First answer'), hint: t('Uma pessoa por linha.', 'One person per row.'), kind: 'category', min: 1, max: 1 },
        { key: 'after', label: t('Segunda resposta', 'Second answer'), hint: t('Com as mesmas opções da primeira.', 'With the same options as the first.'), kind: 'category', min: 1, max: 1 },
      ],
      defaults: { roles: {} }, fields: [],
      plan(o, d) {
        const [a, b] = [o.roles.before?.[0], o.roles.after?.[0]]
        if (!a || !b) return null
        const [x, y] = [levels(d, a), levels(d, b)]
        const both = x.filter((l) => y.includes(l)).length
        if (!both || both < Math.min(x.length, y.length) - 1) return { text: t(`As respostas de ${a} (${x.join(', ')}) e de ${b} (${y.join(', ')}) não são as mesmas. Para colunas diferentes, use a Tabela cruzada.`, `The answers of ${a} (${x.join(', ')}) and ${b} (${y.join(', ')}) are not the same. For different columns, use the Cross-tabulation.`), blocked: true }
        const k = new Set([...x, ...y]).size
        return { text: k === 2 ? t('Duas respostas: será usado o teste de McNemar.', 'Two answers: the McNemar test will be used.') : t(`${k} respostas: será usado o teste de Bowker, a extensão do McNemar.`, `${k} answers: the Bowker test will be used, the extension of McNemar.`) }
      },
      title: (o) => t(`Mudança de resposta: ${o.roles.before?.[0] ?? ''} → ${o.roles.after?.[0] ?? ''}`, `Change of answer: ${o.roles.before?.[0] ?? ''} → ${o.roles.after?.[0] ?? ''}`),
      sections: (r) => [changeSection(r, t)], script: (r, _o, all) => changeScript(r, t, all),
    },
    loglinear: {
      theme: 'relations', name: t('Modelo log-linear', 'Log-linear model'),
      question: t('Como três ou mais categorias se ligam?', 'How are three or more categories linked?'),
      lead: t('Olha várias colunas de categorias ao mesmo tempo e mostra quais ligações continuam quando se descontam as outras.', 'Looks at several columns of categories at the same time and shows which links remain when the others are discounted.'),
      roles: [{ key: 'items', label: t('Colunas de categorias', 'Columns of categories'), hint: t('De duas a cinco, com poucas respostas cada.', 'From two to five, with few answers each.'), kind: 'category', min: 2, max: 5 }],
      defaults: { roles: {}, model: 'search' }, fields: [],
      choices: [{ key: 'model', label: t('Que ligações testar', 'Which links to test'), options: [{ value: 'search', label: t('Deixar os dados dizerem (tira o que não faz falta)', 'Let the data say (removes what is not needed)') }, { value: 'pairs', label: t('Todas as ligações em pares', 'All links in pairs') }, { value: 'none', label: t('Nenhuma: as colunas são independentes', 'None: the columns are independent') }] }],
      plan(o, d) {
        const names = o.roles.items ?? []
        if (names.length < 2) return null
        const cells = names.reduce((a, n) => a * levels(d, n).length, 1)
        const n = whole(d, names)
        if (cells > MAX_CELLS) return { text: t(`São ${cells} combinações de respostas, e são aceitas até ${MAX_CELLS}. Use menos colunas ou junte respostas.`, `There are ${cells} combinations of answers, and up to ${MAX_CELLS} are accepted. Use fewer columns or merge answers.`), blocked: true }
        if (n < 10) return { text: t(`Só ${n} casos têm todas as respostas. São precisos pelo menos 10.`, `Only ${n} cases have all the answers. At least 10 are needed.`), blocked: true }
        return { text: `${t(`${cells} combinações para ${n} casos.`, `${cells} combinations for ${n} cases.`)}${n < 5 * cells ? t(' É pouco: o ideal são cinco casos ou mais por combinação.', ' That is few: ideally, five cases or more per combination.') : ''}` }
      },
      title: (o) => t(`Ligações entre categorias: ${count(o.roles.items, columns, columns)}`, `Links between categories: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [loglinearSection(r, t)], script: (r, _o, all) => loglinearScript(r, t, all),
    },
    clusters: {
      theme: 'groups', name: t('Agrupamentos (k-médias e hierárquico)', 'Clusters (k-means and hierarchical)'),
      question: t('Que casos se parecem entre si?', 'Which cases are alike?'),
      lead: t('Junta em grupos os casos com números parecidos. Serve para pessoas, empresas, cidades ou países.', 'Puts cases with similar numbers together in groups. It works for people, companies, cities or countries.'),
      roles: [{ key: 'items', label: t('Colunas que definem a semelhança', 'Columns that define the similarity'), hint: t('Só números. Deixe de fora códigos e colunas que dizem quase a mesma coisa.', 'Numbers only. Leave out codes and columns that say almost the same thing.'), kind: 'number', min: 1, max: 40 }],
      defaults: { roles: {}, method: 'kmeans', groups: 'auto', scale: 'standard', starts: 25, seed: 123 },
      fields: [{ key: 'starts', label: t('Partidas para cada número de grupos', 'Starts for each number of groups'), min: 1, max: 500, step: 5, hint: t('Só nas k-médias. Cada partida começa de casos diferentes; fica a melhor.', 'Only in k-means. Each start begins from different cases; the best one is kept.') }, seed],
      choices: [
        { key: 'method', label: t('Método', 'Method'), when: () => true, options: [{ value: 'kmeans', label: t('K-médias', 'K-means') }, { value: 'ward', label: t('Hierárquico de Ward, com dendrograma', 'Ward’s hierarchical, with dendrogram') }, { value: 'average', label: t('Hierárquico pela média das distâncias', 'Average-linkage hierarchical') }, { value: 'complete', label: t('Hierárquico pela maior distância', 'Complete-linkage hierarchical') }] },
        { key: 'groups', label: t('Quantos grupos', 'How many groups'), when: () => true, options: [{ value: 'auto', label: t('Deixar os dados dizerem (maior silhueta)', 'Let the data say (highest silhouette)') }, ...['2', '3', '4', '5', '6', '7', '8'].map((value) => ({ value, label: value }))] },
        { key: 'scale', label: t('Peso das colunas', 'Weight of the columns'), options: [{ value: 'standard', label: t('Igual para todas (recomendado)', 'Equal for all (recommended)') }, { value: 'raw', label: t('Como estão: a de números maiores pesa mais', 'As they are: the one with larger numbers weighs more') }] },
      ],
      plan(o, d) {
        const names = o.roles.items ?? []
        if (!names.length) return null
        const n = whole(d, names)
        if (n < 10) return { text: t(`Só ${n} casos têm todos os números. São precisos pelo menos 10.`, `Only ${n} cases have all the numbers. At least 10 are needed.`), blocked: true }
        if (o.method !== 'kmeans' && n > MAX_TREE) return { text: t(`O método hierárquico compara cada caso com todos os outros e aceita até ${MAX_TREE} casos; aqui são ${n}. Use as k-médias.`, `The hierarchical method compares each case with all the others and accepts up to ${MAX_TREE} cases; here there are ${n}. Use k-means.`), blocked: true }
        return { text: t(`${n} casos serão comparados.`, `${n} cases will be compared.`) }
      },
      title: (o) => t(`Agrupamentos: ${count(o.roles.items, columns, columns)}`, `Clusters: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [clustersSection(r, t)], script: (r, _o, all) => clustersScript(r, t, all),
    },
    rules: {
      theme: 'relations', name: t('Árvore de decisão', 'Decision tree'),
      question: t('Que perguntas separam um resultado do outro?', 'Which questions separate one outcome from another?'),
      lead: t('Monta uma árvore de perguntas de sim ou não que leva a cada resultado, com regras fáceis de ler. Para acertar mais, use a Floresta aleatória.', 'Builds a tree of yes or no questions that leads to each outcome, with rules that are easy to read. For more accuracy, use the Random forest.'),
      roles: predicting, defaults: { roles: {}, least: 7, folds: 10, size: 'safe', seed: 123 }, categories: ['outcome', 'predictors'],
      fields: [
        { key: 'least', label: t('Menor número de casos em uma ponta', 'Smallest number of cases in an end'), min: 2, max: 500, step: 1, hint: t('Pontas maiores dão regras mais firmes.', 'Larger ends give firmer rules.') },
        { key: 'folds', label: t('Partes da validação', 'Validation parts'), min: 2, max: 20, step: 1, hint: t('Cada parte fica de fora uma vez, para medir o erro em casos novos.', 'Each part is left out once, to measure the error in new cases.') }, seed,
      ],
      choices: [{ key: 'size', label: t('Tamanho da árvore', 'Size of the tree'), options: [{ value: 'safe', label: t('A menor que erra quase tão pouco quanto a melhor', 'The smallest that errs almost as little as the best') }, { value: 'best', label: t('A que menos erra em casos novos', 'The one that errs least in new cases') }] }],
      plan: (o, d) => predictable(o, d),
      title: (o) => t(`Árvore de decisão: ${o.roles.outcome?.[0] ?? ''}`, `Decision tree: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [rulesSection(r, t)], script: (r, _o, all) => rulesScript(r, t, all),
    },
    neural: {
      theme: 'relations', name: t('Rede neural', 'Neural network'),
      question: t('Dá para prever melhor do que com a regressão?', 'Can it be predicted better than with regression?'),
      lead: t('Treina uma rede pequena para prever um resultado e a compara com a regressão em casos que nenhuma das duas viu.', 'Trains a small network to predict an outcome and compares it with regression in cases neither of them has seen.'),
      roles: predicting, defaults: { roles: {}, hidden: 5, decay: '0.1', starts: 5, folds: 5, seed: 123 }, categories: ['outcome', 'predictors'],
      fields: [
        { key: 'hidden', label: t('Neurônios na camada escondida', 'Neurons in the hidden layer'), min: 1, max: 20, step: 1, hint: t('Mais neurônios aprendem formas mais complicadas, e também decoram mais.', 'More neurons learn more complicated shapes, and also memorize more.') },
        { key: 'starts', label: t('Partidas por treino', 'Starts per training'), min: 1, max: 50, step: 1, hint: t('Cada partida começa de pesos sorteados; fica a melhor.', 'Each start begins from random weights; the best one is kept.') },
        { key: 'folds', label: t('Partes da validação', 'Validation parts'), min: 2, max: 20, step: 1, hint: t('Cada parte fica de fora uma vez, para medir o erro em casos novos.', 'Each part is left out once, to measure the error in new cases.') }, seed,
      ],
      choices: [{ key: 'decay', label: t('Penalização dos pesos', 'Weight penalty'), hint: t('Mais penalização deixa a rede mais simples.', 'More penalty makes the network simpler.'), options: [{ value: '0.01', label: t('Fraca (0,01)', 'Weak (0.01)') }, { value: '0.1', label: t('Média (0,1)', 'Medium (0.1)') }, { value: '1', label: t('Forte (1)', 'Strong (1)') }, { value: '5', label: t('Muito forte (5)', 'Very strong (5)') }] }],
      plan(o, d) {
        const plan = predictable(o, d)
        if (!plan || plan.blocked) return plan
        // Medido no navegador: por volta de 4 milésimos de milissegundo por caso e por peso, em cada treino.
        const [n, inputs] = [whole(d, [...o.roles.outcome, ...o.roles.predictors]), o.roles.predictors.length]
        const seconds = (4e-6 * n * (Number(o.hidden) * (inputs + 2) + 1) * Number(o.starts) * (Number(o.folds) + 1))
        return seconds > 120 ? { ...plan, text: `${plan.text} ${t('O cálculo é grande e pode levar alguns minutos. Com menos partidas, fica mais rápido.', 'The calculation is large and may take a few minutes. With fewer starts, it is faster.')}` } : plan
      },
      title: (o) => t(`Rede neural: ${o.roles.outcome?.[0] ?? ''}`, `Neural network: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [neuralSection(r, t)], script: (r, o, all) => neuralScript(r, o as never, t, all),
    },
    discriminant: {
      theme: 'groups', name: t('Análise discriminante', 'Discriminant analysis'),
      question: t('O que separa os grupos?', 'What separates the groups?'),
      lead: t('Vê quais variáveis mais distinguem os grupos e se dá para adivinhar o grupo de alguém por elas.', 'Sees which variables best distinguish the groups and whether they can be used to guess the group of someone.'),
      roles: [
        { key: 'group', label: t('Grupos', 'Groups'), hint: '', kind: 'category', min: 1, max: 1 },
        { key: 'predictors', label: t('O que pode separá-los', 'What may separate them'), hint: '', kind: 'number', min: 1, max: 40 },
      ],
      defaults: { roles: {} }, fields: [],
      title: (o) => t(`O que separa os grupos: ${o.roles.group?.[0] ?? ''}`, `What separates the groups: ${o.roles.group?.[0] ?? ''}`),
      sections: (r) => [discriminantSection(r, t)], script: (r, _o, all) => discriminantScript(r, t, all),
    },
    relate: {
      theme: 'relations', name: t('Correlação', 'Correlation'),
      question: t('Quais colunas andam juntas?', 'Which columns move together?'),
      lead: t('Mede a relação entre cada par de colunas, de −1 a 1.', 'Measures the relationship between each pair of columns, from −1 to 1.'),
      roles: [
        { key: 'columns', label: t('Colunas', 'Columns'), hint: '', kind: 'number', min: 2, max: 30 },
        { key: 'controls', label: t('Descontar o efeito de', 'Discount the effect of'), hint: t('Mostra a relação que sobra depois de tirar essas variáveis (correlação parcial).', 'Shows the relationship left after removing these variables (partial correlation).'), kind: 'number', min: 0, max: 10, more: true },
      ],
      defaults: { roles: {}, method: 'pearson' }, fields: [],
      choices: [{ key: 'method', label: t('Tipo de correlação', 'Type of correlation'), options: [{ value: 'pearson', label: t('Pearson: relação em linha reta', 'Pearson: straight-line relationship') }, { value: 'spearman', label: t('Spearman: só a ordem importa', 'Spearman: only the order matters') }, { value: 'kendall', label: t('Kendall: ordem, com amostra pequena ou muitos empates', 'Kendall: order, with a small sample or many ties') }] }],
      plan: (o) => (o.method === 'kendall' && o.roles.controls?.length ? { text: t('O tau de Kendall não tem versão parcial aqui. Use Spearman ou tire as variáveis a descontar.', "Kendall's tau has no partial version here. Use Spearman or remove the variables to discount."), blocked: true } : null),
      title: (o) => t(`Correlação: ${count(o.roles.columns, columns, columns)}`, `Correlation: ${count(o.roles.columns, columns, columns)}`),
      sections: (r) => [relateSection(r, t)], script: (r, _o, all) => relateScript(r, t, all),
    },
    network: {
      theme: 'network', name: t('Rede psicológica', 'Psychological network'), blocks: true,
      question: t('Quais perguntas puxam as outras?', 'Which questions pull the others?'),
      lead: t('Desenha a rede: cada círculo é uma pergunta, cada linha é uma ligação direta. Mostra as mais centrais, as comunidades e se dá para confiar no resultado.', 'Draws the network: each circle is a question, each line is a direct link. Shows the most central ones, the communities and whether the result can be trusted.'),
      roles: [{ key: 'items', label: t('Perguntas ou sintomas', 'Questions or symptoms'), hint: t('De 5 a 30 funciona bem. Evite duas perguntas quase iguais.', 'From 5 to 30 works well. Avoid two nearly identical questions.'), kind: 'number', min: 3, max: 40 }],
      defaults: { roles: {}, method: 'pearson', search: 'usual', samples: 1000, seed: 123 }, start: (items) => ({ items: items.slice(0, 40) }),
      choices: [...netChoices], fields: [{ key: 'samples', label: t('Reamostragens', 'Resamples'), min: 100, max: 5000, step: 100, hint: t('Com muitas perguntas, 1.000 levam cerca de um minuto.', 'With many questions, 1,000 take about a minute.') }, seed],
      plan(o, d) {
        const items = o.roles.items ?? []
        if (items.length < 3) return null
        const n = whole(d, items)
        if (n < items.length + 10) return { text: t(`Só ${n} casos responderam a tudo. É preciso mais gente, ou menos perguntas.`, `Only ${n} cases answered everything. More people are needed, or fewer questions.`), blocked: true }
        const yes = items.every((i) => levels(d, i).length === 2)
        const many = crowded(o, d, items)
        if (many) return many
        const pairs = (items.length * (items.length - 1)) / 2
        return { text: `${yes ? t('Respostas de dois valores: será usado o modelo de Ising.', 'Answers with two values: the Ising model will be used.') : t(`${items.length} perguntas, ${n} casos.`, `${items.length} questions, ${n} cases.`)}${n < pairs ? t(` São ${pairs} ligações possíveis para ${n} casos: a rede pode ficar instável.`, ` There are ${pairs} possible links for ${n} cases: the network may be unstable.`) : ''}` }
      },
      title: (o) => t(`Rede: ${count(o.roles.items, columns, columns)}`, `Network: ${count(o.roles.items, columns, columns)}`),
      sections: (r) => [networkSection(r, t)], script: (r, _o, all) => networkScript(r, t, all),
    },
    networks: {
      theme: 'network', name: t('Comparar redes', 'Compare networks'),
      question: t('A rede é diferente entre dois grupos?', 'Is the network different between two groups?'),
      lead: t('Desenha as duas redes, com as perguntas no mesmo lugar, e testa se a diferença é maior que a do acaso.', 'Draws the two networks, with the questions in the same place, and tests whether the difference is greater than chance.'),
      roles: [
        { key: 'items', label: t('Perguntas ou sintomas', 'Questions or symptoms'), hint: '', kind: 'number', min: 3, max: 40 },
        { key: 'group', label: t('Grupos (dois)', 'Groups (two)'), hint: '', kind: 'category', min: 1, max: 1 },
      ],
      defaults: { roles: {}, method: 'pearson', search: 'usual', samples: 1000, seed: 123 }, start: (items) => ({ items: items.slice(0, 40) }),
      choices: [...netChoices], fields: [{ key: 'samples', label: t('Embaralhamentos', 'Shuffles'), min: 100, max: 5000, step: 100, hint: t('Com muitas perguntas, 1.000 levam cerca de um minuto.', 'With many questions, 1,000 take about a minute.') }, seed],
      plan(o, d) {
        const [items, g] = [o.roles.items ?? [], o.roles.group?.[0]]
        if (items.length < 3 || !g) return null
        const l = levels(d, g)
        if (l.length !== 2) return { text: t(`${g} tem ${l.length} grupos, e aqui são comparados dois. Junte ou retire grupos em Preparar os dados.`, `${g} has ${l.length} groups, and two are compared here. Merge or remove groups in Prepare the data.`), blocked: true }
        const n = l.map((v) => whole(d, items, { name: g, value: v }))
        if (Math.min(...n) < items.length + 10) return { text: t(`Um dos grupos tem só ${Math.min(...n)} casos completos: é pouco para ${items.length} perguntas.`, `One of the groups has only ${Math.min(...n)} complete cases: that is too few for ${items.length} questions.`), blocked: true }
        return crowded(o, d, items) ?? { text: l.map(naming(d, g)).map((v, i) => `${v}: ${n[i]}`).join('; ') + '.' }
      },
      title: (o) => t(`Duas redes: ${o.roles.group?.[0] ?? ''}`, `Two networks: ${o.roles.group?.[0] ?? ''}`),
      sections: (r) => [networksSection(r, t)], script: (r, _o, all) => networksScript(r, t, all),
    },
    multilevel: {
      theme: 'relations', name: t('Pessoas dentro de grupos (multinível)', 'People within groups (multilevel)'),
      question: t('A turma, a equipe ou a loja pesa no resultado?', 'Does the class, team or store weigh on the outcome?'),
      lead: t('Para quando as pessoas vêm de vários grupos. Mostra quanto o grupo pesa e o efeito de cada variável, sem tratar colegas como desconhecidos.', 'For when people come from several groups. Shows how much the group weighs and the effect of each variable, without treating groupmates as strangers.'),
      roles: [
        { key: 'outcome', label: t('O que você quer explicar', 'What you want to explain'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'group', label: t('Grupo de cada pessoa', 'Group of each person'), hint: t('Turma, equipe, loja… Precisa ter 5 grupos ou mais.', 'Class, team, store… It needs 5 groups or more.'), kind: 'cluster', min: 1, max: 1 },
        { key: 'predictors', label: t('O que pode explicar', 'What may explain it'), hint: '', kind: 'any', min: 0, max: 15 },
        { key: 'slopes', label: t('Efeito que pode mudar de um grupo para outro', 'Effect that may change from one group to another'), hint: t('Até duas variáveis. Exemplo: em algumas turmas, estudar rende mais.', 'Up to two variables. Example: in some classes, studying pays off more.'), kind: 'number', min: 0, max: 2, more: true },
      ],
      defaults: { roles: {}, split: 'no' }, categories: ['predictors'], fields: [],
      choices: [{ key: 'split', label: t('Comparar', 'Compare'), options: [{ value: 'no', label: t('Todas as pessoas juntas (recomendado)', 'All people together (recommended)') }, { value: 'yes', label: t('Separar: dentro do grupo e entre grupos', 'Separately: within the group and between groups') }] }],
      plan(o, d) {
        const g = o.roles.group?.[0]
        const used = [...(o.roles.outcome ?? []), ...(o.roles.predictors ?? []), ...(o.roles.slopes ?? [])]
        if (!g || !o.roles.outcome?.length) return null
        const cols = [...used, g].map((name) => valuesOf(d, d.columns.find((c) => c.name === name)!))
        const seen = cols.at(-1)!.filter((_, r) => cols.every((c) => c[r] !== null))
        const [n, k] = [seen.length, new Set(seen).size]
        return enoughGroups(n, k) ? { text: t(`${n} pessoas em ${k} grupos, cerca de ${Math.round(n / k)} por grupo.`, `${n} people in ${k} groups, about ${Math.round(n / k)} per group.`) }
          : { text: t(`Sobram ${n} pessoas com todas as respostas, em ${k} grupos. São precisos 5 grupos ou mais, com 2 pessoas ou mais em média.`, `${n} people with all answers remain, in ${k} groups. It takes 5 groups or more, with 2 people or more on average.`), blocked: true }
      },
      title: (o) => t(`Pessoas em grupos: ${o.roles.outcome?.[0] ?? ''}`, `People in groups: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [multilevelSection(r, t)], script: (r, _o, all) => multilevelScript(r, t, all),
    },
    special: {
      theme: 'relations', name: t('Regressão para casos especiais', 'Regression for special cases'),
      question: t('E se a regressão comum não servir aos meus dados?', 'What if the ordinary regression does not suit my data?'),
      lead: t('Para quando os dados têm algo de particular. Primeiro diga o que é; depois, a janela pede só as colunas necessárias.', 'For when the data have something particular. First say what it is; then the window asks only for the columns needed.'),
      roles: [
        { key: 'outcome', label: t('Resultado que você quer explicar', 'Outcome you want to explain'), hint: '', kind: 'any', min: 1, max: 1 },
        { key: 'endogenous', label: t('A causa que você quer estudar', 'The cause you want to study'), hint: t('É a variável que pode estar misturada com o efeito. Exemplo: anos de estudo, quando o resultado é o salário.', 'It is the variable that may be mixed with the effect. Example: years of education, when the outcome is the wage.'), kind: 'number', min: 1, max: 5, when: (o) => o.method === 'instrument' },
        { key: 'instruments', label: t('O que muda a causa, mas não mexe direto no resultado', 'What changes the cause, but does not touch the outcome directly'), hint: t('São os instrumentos. Exemplo: a escolaridade dos pais. É preciso pelo menos um para cada causa.', 'These are the instruments. Example: the parents’ education. At least one is needed for each cause.'), kind: 'any', min: 1, max: 10, when: (o) => o.method === 'instrument' },
        { key: 'controls', label: t('Outras explicações', 'Other explanations'), hint: t('Se houver, como idade ou experiência.', 'If any, such as age or experience.'), kind: 'any', min: 0, max: 30, when: (o) => o.method === 'instrument' },
        { key: 'predictors', label: t('O que pode explicá-lo', 'What may explain it'), hint: '', kind: 'any', min: 1, max: 30, when: (o) => o.method !== 'instrument' && o.method !== 'cutoff' },
        { key: 'running', label: t('A nota ou medida que decide', 'The score or measure that decides'), hint: t('O número que a regra compara com o corte. Exemplo: a nota da prova que dá a bolsa.', 'The number the rule compares with the cutoff. Example: the exam score that gives the scholarship.'), kind: 'number', min: 1, max: 1, when: (o) => o.method === 'cutoff' },
        { key: 'treated', label: t('Quem recebeu de fato', 'Who actually received it'), hint: t('Só se a regra teve exceções: uma coluna de sim ou não. Vazio, vale que todos de um lado receberam.', 'Only if the rule had exceptions: a yes-or-no column. Empty means everyone on one side received it.'), kind: 'any', min: 0, max: 1, when: (o) => o.method === 'cutoff' },
        { key: 'steady', label: t('O que não deveria mudar no corte', 'What should not change at the cutoff'), hint: t('Coisas decididas antes da regra, como a idade. Servem de conferência.', 'Things decided before the rule, such as age. They serve as a check.'), kind: 'number', min: 0, max: 10, more: true, when: (o) => o.method === 'cutoff' },
        { key: 'always', label: t('O que pode levar a nunca ter nenhum', 'What may lead to never having any'), hint: t('Vazio, entram as mesmas explicações de cima.', 'Empty, the same explanations above are used.'), kind: 'any', min: 0, max: 30, when: (o) => o.method === 'zeros' },
        { key: 'group', label: t('Quem se repete, ou o grupo de cada caso', 'Who repeats, or the group of each case'), hint: t('O nome ou o número da pessoa, empresa, cidade ou turma.', 'The name or number of the person, company, city or class.'), kind: 'cluster', min: 1, max: 1, when: (o) => ['panel', 'cluster', 'dynamic', 'mixed', 'matched'].includes(String(o.method)) },
        { key: 'time', label: t('Momento de cada medida', 'Moment of each measure'), hint: t('Exemplo: o ano. Desconta o que mudou para todos ao mesmo tempo. Pode ficar vazio.', 'Example: the year. It discounts what changed for everyone at the same time. It can stay empty.'), kind: 'any', min: 0, max: 1, when: (o) => o.method === 'panel' },
        { key: 'moment', label: t('Momento de cada medida', 'Moment of each measure'), hint: t('Exemplo: o ano. Diz qual valor veio antes de qual.', 'Example: the year. It says which value came before which.'), kind: 'number', min: 1, max: 1, when: (o) => o.method === 'dynamic' },
        { key: 'select', label: t('O que leva alguém a ter resultado', 'What leads someone to have an outcome'), hint: t('Coisas que influem em ter ou não resultado, mas não no valor dele. Exemplo: filhos pequenos influem em trabalhar ou não. As explicações de cima já entram também aqui.', 'Things that influence having an outcome or not, but not its value. Example: small children influence working or not. The explanations above already enter here too.'), kind: 'any', min: 1, max: 20, when: (o) => o.method === 'selection' },
      ],
      defaults: { roles: {}, method: 'panel', effects: 'auto', errors: 'cluster', link: 'probit', side: 'low', tau: '0.5', cut: 0, counts: 'auto' }, categories: ['predictors', 'controls', 'instruments', 'select', 'always'],
      fields: [{ key: 'cut', label: t('Ponto de corte', 'Cutoff point'), hint: t('O número em que a regra muda. Quem está nele conta como acima.', 'The number at which the rule changes. Those exactly on it count as above.'), min: -1e9, max: 1e9, decimal: true, always: true, when: (o) => o.method === 'cutoff' }],
      choices: [
        { key: 'method', first: true, label: t('O que os seus dados têm de especial?', 'What is special about your data?'), options: methods.map((value) => ({ value, label: methodName(value, t) })) },
        { key: 'side', label: t('Onde as respostas param', 'Where the answers stop'), when: (o) => o.method === 'limit', options: [{ value: 'low', label: t('No valor mais baixo', 'At the lowest value') }, { value: 'high', label: t('No valor mais alto', 'At the highest value') }, { value: 'both', label: t('Nos dois', 'At both') }] },
        { key: 'tau', label: t('Que ponto da fila explicar', 'Which point of the line to explain'), hint: t('A tabela traz também os outros pontos, para comparar.', 'The table also brings the other points, to compare.'), when: (o) => o.method === 'quantile', options: [{ value: '0.1', label: t('10% mais baixos', 'Lowest 10%') }, { value: '0.25', label: t('25% mais baixos', 'Lowest 25%') }, { value: '0.5', label: t('Mediana, o meio da fila', 'Median, the middle of the line') }, { value: '0.75', label: t('75%, perto do alto', '75%, near the top') }, { value: '0.9', label: t('90%, os mais altos', '90%, the highest') }] },
        { key: 'counts', label: t('Como contar', 'How to count'), hidden: (o) => o.method !== 'zeros', options: [{ value: 'auto', label: t('O Mandu compara e escolhe (recomendado)', 'Mandu compares and chooses (recommended)') }, { value: 'poisson', label: 'Poisson' }, { value: 'negbin', label: t('Binomial negativa', 'Negative binomial') }] },
        { key: 'effects', label: t('Que comparação usar', 'Which comparison to use'), hidden: (o) => o.method !== 'panel', options: [{ value: 'auto', label: t('O teste de Hausman decide (recomendado)', 'The Hausman test decides (recommended)') }, { value: 'fixed', label: t('Cada um com ele mesmo: efeitos fixos', 'Each one with itself: fixed effects') }, { value: 'random', label: t('Também uns com os outros: efeitos aleatórios', 'Also with each other: random effects') }] },
        { key: 'errors', label: t('Certeza sobre os efeitos', 'Certainty about the effects'), hidden: (o) => o.method !== 'panel', hint: t('Medidas da mesma pessoa se parecem. Os erros por unidade levam isso em conta e pedem umas 20 unidades ou mais.', 'Measures of the same person are alike. Errors by unit take this into account and need some 20 units or more.'), options: [{ value: 'cluster', label: t('Erros por unidade (recomendado)', 'Errors by unit (recommended)') }, { value: 'usual', label: t('Fórmulas de sempre', 'Usual formulas') }] },
      ],
      plan(o, d) {
        const method = o.method as Method
        const name = o.roles.outcome?.[0]
        if (!name) return null
        const many = levels(d, name)
        const no = (pt: string, en: string) => ({ text: t(pt, en), blocked: true })
        const other = (['endogenous', 'instruments', 'controls', 'predictors', 'group', 'time', 'select', 'running', 'treated', 'always'] as const).flatMap((k) => (o.roles[k] ?? []))
        if (isRare(method)) return rarePlan(o, d, t)
        if (method === 'binary') {
          if (many.length !== 2) return no(`${name} tem ${many.length} respostas diferentes, e aqui são precisas duas, como sim e não.`, `${name} has ${many.length} different answers, and two are needed here, such as yes and no.`)
          return { text: t(`Será medida a probabilidade de ${name} ser “${naming(d, name)(shownLevels(d, d.columns.find((c) => c.name === name)!)[1])}”.`, `The probability of ${name} being “${naming(d, name)(shownLevels(d, d.columns.find((c) => c.name === name)!)[1])}” will be measured.`) }
        }
        if (isText(d, name) && !(method === 'cluster' && many.length === 2)) return no(`${name} está em palavras, e aqui o resultado precisa ser um número.`, `${name} is in words, and here the outcome must be a number.`)
        const n = whole(d, [...other, ...(method === 'selection' ? [] : [name])])
        if (method === 'selection') {
          const seen = whole(d, [...other, name])
          return seen === n ? no(`Todos os casos têm ${name}. Este método é para quando ele só existe para uma parte, com a célula vazia nos outros.`, `All cases have ${name}. This method is for when it only exists for some, with the cell empty for the others.`)
            : { text: t(`${name} existe para ${seen} de ${n} casos.`, `${name} exists for ${seen} of ${n} cases.`) }
        }
        if (method === 'instrument') {
          const [a, b] = [(o.roles.endogenous ?? []).length, (o.roles.instruments ?? []).length]
          return a && b && b < a ? no(`São ${a} causas e só ${b} ${b === 1 ? 'instrumento' : 'instrumentos'}. É preciso pelo menos um para cada causa.`, `There are ${a} causes and only ${b} ${b === 1 ? 'instrument' : 'instruments'}. At least one is needed for each cause.`) : null
        }
        if (method === 'limit') {
          const v = (valuesOf(d, d.columns.find((c) => c.name === name)!) as (number | null)[]).filter((x): x is number => x !== null)
          const ends = [v.reduce((a, x) => Math.min(a, x), Infinity), v.reduce((a, x) => Math.max(a, x), -Infinity)].filter((_, i) => o.side === 'both' || (o.side === 'low') === !i)
          return { text: ends.map((e) => { const k = v.filter((x) => x === e).length; return t(`${k} de ${v.length} casos param em ${e}.`, `${k} of ${v.length} cases stop at ${e}.`) }).join(' ') }
        }
        const g = o.roles.group?.[0]
        if (g && (method === 'panel' || method === 'cluster')) {
          const k = levels(d, g).length
          const when = o.roles.time?.[0]
          if (method === 'panel' && when) {
            const moments = levels(d, when).length
            if (moments > 100) return no(`${when} tem ${moments} momentos diferentes, e aqui cabem 100. Junte-os, por exemplo, em anos.`, `${when} has ${moments} different moments, and 100 fit here. Merge them, for example, into years.`)
            const [a, b] = [g, when].map((x) => valuesOf(d, d.columns.find((c) => c.name === x)!))
            const seen = new Set<string>()
            const twice = a.findIndex((v, r) => { if (v === null || b[r] === null) return false; const key = `${v}|${b[r]}`; if (seen.has(key)) return true; seen.add(key); return false })
            if (twice >= 0) return no(`Em ${g}, “${naming(d, g)(String(a[twice]))}” aparece mais de uma vez em ${when} ${b[twice]}. No painel, cada um tem uma linha por momento.`, `In ${g}, “${naming(d, g)(String(a[twice]))}” appears more than once in ${when} ${b[twice]}. In a panel, each one has one row per moment.`)
          }
          return { text: method === 'panel' ? t(`${k} unidades de ${g}, cerca de ${Math.round(n / k)} linhas de cada uma.`, `${k} units of ${g}, about ${Math.round(n / k)} rows each.`) : t(`${n} casos em ${k} grupos de ${g}.`, `${n} cases in ${k} groups of ${g}.`) + (k < 20 ? t(' São poucos grupos: leia o resultado com cautela.', ' These are few groups: read the result with caution.') : '') }
        }
        return null
      },
      title: (o) => t(`${methodShort(o.method as Method, t)}: ${o.roles.outcome?.[0] ?? ''}`, `${methodShort(o.method as Method, t)}: ${o.roles.outcome?.[0] ?? ''}`).replace(/^./, (x) => x.toUpperCase()),
      sections: (r) => [specialSection(r, t)], script: (r, o, all) => specialScript(r, o as never, t, all),
    },
    canonical: {
      theme: 'relations', name: t('Correlação canônica', 'Canonical correlation'),
      question: t('Dois conjuntos de variáveis estão ligados?', 'Are two sets of variables linked?'),
      lead: t('Exemplo: hábitos de estudo, de um lado, e notas em várias matérias, do outro.', 'Example: study habits on one side, and grades in several subjects on the other.'),
      roles: [
        { key: 'first', label: t('Primeiro conjunto', 'First set'), hint: '', kind: 'number', min: 2, max: 20 },
        { key: 'second', label: t('Segundo conjunto', 'Second set'), hint: '', kind: 'number', min: 2, max: 20 },
      ],
      defaults: { roles: {} }, fields: [],
      title: (o) => t(`Correlação canônica: ${(o.roles.first ?? []).length} e ${(o.roles.second ?? []).length} variáveis`, `Canonical correlation: ${(o.roles.first ?? []).length} and ${(o.roles.second ?? []).length} variables`),
      sections: (r) => [canonicalSection(r, t)], script: (r, _o, all) => canonicalScript(r, t, all),
    },
    agreement: {
      theme: 'measure', name: t('Concordância', 'Agreement'),
      question: t('Os avaliadores concordam?', 'Do the raters agree?'),
      lead: t('Duas ou mais pessoas, ou aparelhos, avaliaram os mesmos casos. Vê se dão o mesmo resultado.', 'Two or more people, or devices, rated the same cases. Sees whether they give the same result.'),
      roles: [{ key: 'raters', label: t('Avaliadores', 'Raters'), hint: t('Uma coluna por avaliador; cada linha é um caso avaliado por todos.', 'One column per rater; each row is a case rated by all.'), kind: 'any', min: 2, max: 20 }],
      defaults: { roles: {}, scale: 'number' }, fields: [],
      choices: [{ key: 'scale', label: t('O que cada um anotou', 'What each one wrote down'), when: (o) => (o.roles.raters ?? []).length > 1, options: [{ value: 'number', label: t('Uma nota ou medida', 'A score or measure') }, { value: 'order', label: t('Categorias em ordem, como leve, médio e grave', 'Ordered categories, such as mild, medium and severe') }, { value: 'category', label: t('Categorias sem ordem', 'Categories without order') }] }],
      plan(o, d) {
        const names = o.roles.raters ?? []
        if (names.length < 2) return null
        if (names.some((n) => isText(d, n))) {
          if (names.some((n) => levels(d, n).length > 12)) return { text: t('Há categorias demais em uma das colunas. São aceitas até 12.', 'There are too many categories in one of the columns. Up to 12 are accepted.'), blocked: true }
          if (o.scale !== 'category') return { text: t('As colunas têm texto: será usado o kappa, sem contar a ordem. Para contar a ordem, troque os textos por números em Preparar os dados.', 'The columns have text: kappa will be used, without counting the order. To count the order, replace the texts with numbers in Prepare the data.') }
        }
        if (o.scale !== 'number' && names.some((n) => levels(d, n).length > 12)) return { text: t('Há valores diferentes demais para tratar como categorias. Escolha “Uma nota ou medida”.', 'There are too many different values to treat as categories. Choose “A score or measure”.'), blocked: true }
        return { text: o.scale === 'number' ? t('Será usado o ICC.', 'The ICC will be used.') : names.length > 2 ? t('Será usado o kappa de Fleiss, que não conta a ordem.', "Fleiss' kappa will be used, which does not count the order.") : t('Será usado o kappa de Cohen.', "Cohen's kappa will be used.") }
      },
      title: (o) => t(`Concordância: ${(o.roles.raters ?? []).join(', ')}`, `Agreement: ${(o.roles.raters ?? []).join(', ')}`),
      sections: (r) => [agreementSection(r, t)], script: (r, _o, all) => agreementScript(r, t, all),
    },
    roc: {
      theme: 'measure', name: t('Curva ROC', 'ROC curve'),
      question: t('A partir de que valor devo decidir?', 'From which value should I decide?'),
      lead: t('Vê se um número, como uma pontuação, separa dois grupos, sugere o corte e diz se vale a pena decidir por ele.', 'Sees whether a number, such as a score, separates two groups, suggests the cut-off and says whether it is worth deciding by it.'),
      roles: [
        { key: 'outcome', label: t('O que se quer descobrir (duas respostas)', 'What you want to find out (two answers)'), hint: t('Exemplo: comprou ou não.', 'Example: bought or not.'), kind: 'category', min: 1, max: 1 },
        { key: 'tests', label: t('Números que podem apontar', 'Numbers that may point to it'), hint: '', kind: 'number', min: 1, max: 5 },
      ],
      defaults: { roles: {}, target: 'last' }, fields: [], choices: [target],
      plan: (o, d) => two(o, d, o.roles.outcome?.[0]),
      title: (o) => t(`Curva ROC: ${o.roles.outcome?.[0] ?? ''}`, `ROC curve: ${o.roles.outcome?.[0] ?? ''}`),
      sections: (r) => [rocSection(r, t)], script: (r, _o, all) => rocScript(r, t, all),
    },
    survival: {
      theme: 'time', name: t('Tempo até acontecer', 'Time until it happens'),
      question: t('Quanto tempo leva até acontecer?', 'How long does it take to happen?'),
      lead: t('Exemplo: meses até o cliente cancelar. Conta também quem ainda não cancelou. É a análise de sobrevivência.', 'Example: months until the customer cancels. Also counts those who have not cancelled yet. It is survival analysis.'),
      roles: [
        { key: 'time', label: t('Tempo observado', 'Observed time'), hint: t('Quanto tempo cada pessoa foi acompanhada.', 'How long each person was followed.'), kind: 'number', min: 1, max: 1 },
        { key: 'event', label: t('Como terminou para cada pessoa', 'How it ended for each person'), hint: t('Exemplo: cancelou ou não. Também pode ter mais respostas, como evadiu, formou-se e ainda cursa.', 'Example: canceled or not. It can also have more answers, such as dropped out, graduated and still enrolled.'), kind: 'category', min: 1, max: 1 },
        { key: 'group', label: t('Comparar grupos', 'Compare groups'), hint: t('Deixe em branco se não houver.', 'Leave blank if there is none.'), kind: 'category', min: 0, max: 1 },
        { key: 'covariates', label: t('O que mais pode apressar ou atrasar', 'What else may speed it up or delay it'), hint: t('Entram na regressão de Cox, ou na curva que você escolher abaixo.', 'They enter the Cox regression, or the curve you choose below.'), kind: 'any', min: 0, max: 20, more: true },
      ],
      defaults: { roles: {}, target: 'last', ties: 'efron', form: 'cox' }, fields: [], categories: ['covariates'],
      choices: [{
        key: 'level', label: t('O acontecimento que interessa', 'The event of interest'), options: [], when: (o, d) => !!ends(o, d),
        list: (o, d) => (ends(o, d) ?? []).map((value) => ({ value, label: value })), value: (o, d) => picked(o, d).event,
      }, {
        key: 'none', label: t('Quem ainda não chegou a nada', 'Those who have not reached anything yet'), options: [], when: (o, d) => !!ends(o, d),
        hint: t('A resposta de quem só parou de ser acompanhado. As outras contam como algo que impede o acontecimento.', 'The answer of those who simply stopped being followed. The others count as something that prevents the event.'),
        list: (o, d) => [...(ends(o, d) ?? []).filter((v) => v !== picked(o, d).event).map((value) => ({ value, label: value })), { value: '-', label: t('Ninguém: todos chegaram a algum desfecho', 'Nobody: everyone reached some outcome') }], value: (o, d) => picked(o, d).none ?? '-',
      }, { ...target, hidden: (o, d) => !!ends(o, d) }, {
        key: 'form', label: t('Como medir o que apressa ou atrasa', 'How to measure what speeds it up or delays it'), hidden: (o, d) => !!ends(o, d),
        hint: t('As curvas com forma conhecida dizem quanto o tempo estica e deixam prever além do que foi observado.', 'Curves with a known shape say how much the time stretches and allow predicting beyond what was observed.'),
        options: [{ value: 'cox', label: t('Cox: sem supor a forma da curva (recomendado)', 'Cox: without assuming the shape of the curve (recommended)') }, { value: 'auto', label: t('Curva com forma conhecida: escolher pelos dados', 'Curve with a known shape: choose from the data') }, ...shapes.map((value) => ({ value, label: shapeName(value, t) }))],
      }, {
        key: 'ties', hidden: (o, d) => !ends(o, d) && !!o.form && o.form !== 'cox', label: t('Empates no tempo, na regressão de Cox', 'Ties in time, in the Cox regression'), hint: t('Quando várias pessoas passam pelo acontecimento no mesmo tempo.', 'When several people go through the event at the same time.'),
        options: [{ value: 'efron', label: t('Efron, mais preciso (recomendado)', 'Efron, more precise (recommended)') }, { value: 'breslow', label: t('Breslow, igual ao SPSS', 'Breslow, same as SPSS') }],
      }],
      plan(o, d) {
        const time = d.columns.find((c) => c.name === o.roles.time?.[0])
        if (time && valuesOf(d, time).some((v) => typeof v === 'number' && v < 0)) return { text: t('Há tempos negativos nesta coluna. Corrija-os antes.', 'There are negative times in this column. Correct them first.'), blocked: true }
        if (!ends(o, d)) return two(o, d, o.roles.event?.[0])
        const e = picked(o, d)
        const quote = (v: string) => `“${v}”`
        return { text: t(`Será medido o tempo até ${quote(e.event)}. ${e.none ? `Quem está em ${quote(e.none)} conta até onde foi acompanhado. ` : ''}Quem chega a ${e.others.map(quote).join(' ou ')} não pode mais chegar a ${quote(e.event)}, e a conta leva isso em consideração.`, `The time until ${quote(e.event)} will be measured. ${e.none ? `Those in ${quote(e.none)} count for as long as they were followed. ` : ''}Those who reach ${e.others.map(quote).join(' or ')} can no longer reach ${quote(e.event)}, and the calculation takes this into account.`) }
      },
      title: (o) => t(`Tempo até acontecer: ${o.roles.event?.[0] ?? ''}`, `Time until it happens: ${o.roles.event?.[0] ?? ''}`),
      sections: (r) => [survivalSection(r, t)], script: (r, _o, all) => survivalScript(r, t, all),
    },
    series: {
      theme: 'time', name: t('Série no tempo', 'Time series'),
      question: t('O que esperar dos próximos meses?', 'What to expect in the coming months?'),
      lead: t('Lê uma coluna em ordem de tempo, vê se sobe ou desce e faz uma previsão.', 'Reads a column in time order, sees whether it goes up or down and makes a forecast.'),
      roles: [{ key: 'value', label: t('Coluna, com uma linha por momento', 'Column, with one row per moment'), hint: t('As linhas precisam estar da mais antiga à mais nova.', 'The rows must go from oldest to newest.'), kind: 'number', min: 1, max: 1 },
        { key: 'others', label: t('As outras séries', 'The other series'), hint: t('Medidas nos mesmos momentos.', 'Measured at the same moments.'), kind: 'number', min: 1, max: 4, when: (o) => pair(o) }],
      defaults: { roles: {}, model: 'smooth', period: 0, ahead: 6, scale: 'level', order: 'auto', p: 1, d: 1, q: 1, P: 0, D: 0, Q: 0, change: 'auto', lags: 0, drift: 'yes', rank: 0 },
      choices: [{
        key: 'model', first: true, label: t('O que você quer saber da série?', 'What do you want to know about the series?'),
        options: [{ value: 'smooth', label: t('A tendência e uma previsão simples (Holt-Winters)', 'The trend and a simple forecast (Holt-Winters)') }, { value: 'arima', label: t('Previsão pelos valores anteriores (ARIMA)', 'Forecast from the previous values (ARIMA)') }, { value: 'garch', label: t('Épocas calmas e agitadas (GARCH)', 'Calm and turbulent periods (GARCH)') }, { value: 'var', label: t('Se uma série ajuda a prever outra (VAR, Granger)', 'Whether one series helps predict another (VAR, Granger)') }, { value: 'vec', label: t('Se as séries andam juntas a longo prazo (VEC)', 'Whether the series move together in the long run (VEC)') }],
      }, {
        key: 'drift', label: t('As séries crescem ou caem ao longo do tempo?', 'Do the series grow or fall over time?'), when: (o) => o.model === 'vec', hidden: (o) => o.model !== 'vec',
        options: [{ value: 'yes', label: t('Sim, como preços, renda ou população', 'Yes, such as prices, income or population') }, { value: 'no', label: t('Não, sobem e descem, como juros ou desemprego', 'No, they go up and down, such as interest rates or unemployment') }],
      }, {
        key: 'scale', label: t('O sobe e desce cresce junto com o valor?', 'Do the ups and downs grow along with the value?'), when: (o) => o.model === 'arima' || o.model === 'vec', hidden: (o) => o.model !== 'arima' && o.model !== 'vec',
        hint: t('Em dinheiro ou passageiros, costuma crescer. Aí a conta usa o logaritmo, e a previsão volta à unidade dos dados.', 'In money or passengers, they usually do. Then the calculation uses the logarithm, and the forecast returns to the unit of the data.'),
        options: [{ value: 'level', label: t('Não: usar os valores como estão', 'No: use the values as they are') }, { value: 'log', label: t('Sim: usar o logaritmo', 'Yes: use the logarithm') }],
      }, {
        key: 'order', label: t('Ordem do modelo', 'Order of the model'), hidden: (o) => o.model !== 'arima',
        options: [{ value: 'auto', label: t('Escolher pelos dados (recomendado)', 'Choose from the data (recommended)') }, { value: 'own', label: t('Eu informo p, d e q', 'I give p, d and q') }],
      }, {
        key: 'change', label: t('O que entra na conta', 'What enters the calculation'), hidden: (o) => o.model !== 'garch' && o.model !== 'var',
        options: [{ value: 'auto', label: t('Escolher pelos dados (recomendado)', 'Choose from the data (recommended)') }, { value: 'yes', label: t('A mudança de um momento ao outro', 'The change from one moment to the next') }, { value: 'no', label: t('Os valores como estão', 'The values as they are') }],
      }],
      fields: [{ key: 'period', when: (o) => o.model !== 'garch' && !pair(o), label: t('Quantos momentos tem um ciclo', 'How many moments a cycle has'), min: 0, max: 60, hint: t('12 para meses em um ano, 4 para trimestres, 7 para dias da semana. 0 se não há estações.', '12 for months in a year, 4 for quarters, 7 for days of the week. 0 if there are no seasons.') }, { key: 'ahead', label: t('Quantos momentos prever', 'How many moments to forecast'), min: 1, max: 36, hint: t('Quanto mais longe, menos certeza.', 'The farther, the less certainty.') },
        ...([['p', t('p: quantos valores anteriores', 'p: how many previous values'), 5], ['d', t('d: quantas vezes usar a mudança', 'd: how many times to use the change'), 2], ['q', t('q: quantos erros anteriores', 'q: how many previous errors'), 5], ['P', t('P: valores de ciclos anteriores', 'P: values of previous cycles'), 2], ['D', t('D: mudança entre ciclos', 'D: change between cycles'), 1], ['Q', t('Q: erros de ciclos anteriores', 'Q: errors of previous cycles'), 2]] as const).map(([key, label, max]) => ({ key, label, hint: '', min: 0, max, when: (o: DataOptions) => o.model === 'arima' && o.order === 'own' && (key === key.toLowerCase() || Number(o.period) > 1) })),
        { key: 'lags', label: t('Quantos momentos olhar para trás', 'How many moments to look back'), min: 0, max: 8, hint: t('0: escolher pelos dados.', '0: choose from the data.'), when: (o) => pair(o) },
        { key: 'rank', label: t('Quantas ligações usar', 'How many links to use'), min: 0, max: 4, hint: t('0: o teste decide.', '0: the test decides.'), when: (o) => o.model === 'vec' }],
      plan(o, d) {
        const c = d.columns.find((x) => x.name === o.roles.value?.[0])
        if (!c) return null
        const n = valuesOf(d, c).filter((v) => v !== null).length
        return n > 2000 ? { text: t('Esta coluna tem mais de 2.000 momentos. Use um trecho mais recente.', 'This column has more than 2,000 moments. Use a more recent stretch.'), blocked: true } : { text: t('As linhas serão lidas como momentos seguidos. Se cada linha é uma pessoa, esta análise não serve.', 'The rows will be read as consecutive moments. If each row is a person, this analysis does not fit.') }
      },
      title: (o) => {
        const v = o.roles.value?.[0] ?? ''
        return o.model === 'arima' ? `ARIMA: ${v}` : o.model === 'garch' ? t(`Volatilidade: ${v}`, `Volatility: ${v}`) : o.model === 'vec' ? t(`Séries que andam juntas: ${[v, ...(o.roles.others ?? [])].join(', ')}`, `Series that move together: ${[v, ...(o.roles.others ?? [])].join(', ')}`) : o.model === 'var' ? t(`Séries que se influenciam: ${[v, ...(o.roles.others ?? [])].join(', ')}`, `Series that influence each other: ${[v, ...(o.roles.others ?? [])].join(', ')}`) : t(`Série no tempo: ${v}`, `Time series: ${v}`)
      },
      sections: (r) => ['kind' in r ? (r.kind === 'vec' ? togetherSection(r, t) : timelineSection(r, t)) : seriesSection(r, t)], script: (r, _o, all) => ('kind' in r ? (r.kind === 'vec' ? togetherScript(r, t, all) : timelineScript(r, t, all)) : seriesScript(r, t, all)),
    },
    meta: {
      theme: 'measure', name: t('Meta-análise', 'Meta-analysis'),
      question: t('O que dizem vários estudos juntos?', 'What do several studies say together?'),
      lead: t('Cada linha dos dados é um estudo. Junta os resultados em um só e vê se eles combinam.', 'Each row of the data is a study. Combines the results into one and sees whether they agree.'),
      roles: [
        { key: 'effect', label: t('Resultado de cada estudo', 'Result of each study'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'precision', label: t('Erro-padrão, ou número de pessoas se o resultado for uma correlação', 'Standard error, or number of people if the result is a correlation'), hint: '', kind: 'number', min: 1, max: 1 },
        { key: 'study', label: t('Nome do estudo', 'Name of the study'), hint: t('Opcional, para o gráfico.', 'Optional, for the chart.'), kind: 'any', min: 0, max: 1 },
      ],
      defaults: { roles: {}, kind: 'effect' }, fields: [],
      choices: [{ key: 'kind', label: t('O resultado de cada estudo é', 'The result of each study is'), when: () => true, options: [{ value: 'effect', label: t('Um efeito com erro-padrão', 'An effect with standard error') }, { value: 'r', label: t('Uma correlação com o número de pessoas', 'A correlation with the number of people') }] }],
      plan(o, d) {
        const get = (k: string) => { const c = d.columns.find((x) => x.name === o.roles[k]?.[0]); return c ? (valuesOf(d, c).filter((v) => typeof v === 'number') as number[]) : null }
        const [e, s] = [get('effect'), get('precision')]
        if (!e || !s) return null
        if (o.kind === 'r' && e.some((v) => Math.abs(v) >= 1)) return { text: t('Uma correlação fica entre −1 e 1. Esta coluna tem valores fora disso.', 'A correlation is between −1 and 1. This column has values outside that.'), blocked: true }
        if (o.kind === 'r' && s.some((v) => v <= 3)) return { text: t('Aqui a segunda coluna é o número de pessoas de cada estudo, e precisa passar de 3.', 'Here the second column is the number of people in each study, and must be above 3.'), blocked: true }
        if (o.kind === 'effect' && s.some((v) => v <= 0)) return { text: t('O erro-padrão precisa ser maior que zero.', 'The standard error must be greater than zero.'), blocked: true }
        return e.length < 3 ? { text: t('São precisos ao menos três estudos.', 'At least three studies are needed.'), blocked: true } : { text: t(`${Math.min(e.length, s.length)} estudos, um por linha.`, `${Math.min(e.length, s.length)} studies, one per row.`) }
      },
      title: (o) => t(`Meta-análise: ${o.roles.effect?.[0] ?? ''}`, `Meta-analysis: ${o.roles.effect?.[0] ?? ''}`),
      sections: (r) => [metaSection(r, t)], script: (r, o, all) => metaScript(r, o as never, t, all),
    },
  }
}
