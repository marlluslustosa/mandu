import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import type { Reference } from './reference.ts'
import { bayesCell, bayesRule, bayesSays, from, num, percent, pvalue, range95, sizeOf } from './text.ts'

const COHEN: [number, number, number] = [0.2, 0.5, 0.8]
/** O número como a pessoa escreveu, sem casas sobrando. */
export const asWritten = (v: number, t: T) => num(v, t, Math.min(6, (String(v).split('.')[1] ?? '').length))
export function referenceSection(r: Reference, t: T): Section {
  const list = r.means ?? r.shares!
  const several = list.length > 1
  const goal = `${asWritten(r.value, t)}${r.shares ? '%' : ''}`
  const blank = list.filter((x) => x.excluded)
  const lost = blank.length ? ` ${t(`Respostas em branco ficam de fora: ${blank.map((x) => `${x.name} (${x.excluded})`).join(', ')}.`, `Blank answers are left out: ${blank.map((x) => `${x.name} (${x.excluded})`).join(', ')}.`)}` : ''
  const many = several ? [t(`São ${list.length} testes. Quanto mais testes, mais fácil um dar diferença por acaso: para manter o rigor, exija valor-p abaixo de ${num(0.05 / list.length, t, 3)}.`, `There are ${list.length} tests. The more tests, the easier it is for one to show a difference by chance: to keep the rigor, require a p-value below ${num(0.05 / list.length, t, 3)}.`)] : []
  const names = list.map((x) => x.name).join(', ')
  const base = {
    id: 'reference', group: 'data' as const, title: t(`Comparar com ${goal}: ${several ? `${list.length} colunas` : names}`, `Compare with ${goal}: ${several ? `${list.length} columns` : names}`),
  }
  if (r.means) return {
    ...base,
    lead: `${t(`Compara a média de ${names} com ${goal}.`, `Compares the mean of ${names} with ${goal}.`)}${several ? '' : ` ${t(`${r.means[0].n} casos.`, `${r.means[0].n} cases.`)}`}${lost}`,
    criteria: [
      { text: t('Valor-p abaixo de 0,05: dificilmente a distância até o valor de referência é só acaso.', 'P-value below 0.05: the distance to the reference value is hardly just chance.'), source: '' },
      from('cohen1988', t('Tamanho do efeito (d): 0,2 é pequeno, 0,5 é médio e 0,8 é grande.', 'Effect size (d): 0.2 is small, 0.5 is medium and 0.8 is large.')), bayesRule(t),
    ],
    tables: [
      { title: t('Quanto deu nos dados?', 'What did the data give?'), corner: t('Coluna', 'Column'), columns: [t('Casos', 'Cases'), t('Média', 'Mean'), t('Desvio-padrão', 'Standard deviation'), t('Mediana', 'Median')], rows: r.means.map((x) => ({ head: x.name, cells: [{ v: x.n, digits: 0 }, { v: x.mean }, { v: x.sd }, { v: x.median }] })) },
      {
        title: t(`É diferente de ${goal}?`, `Is it different from ${goal}?`), corner: t('Coluna', 'Column'), columns: [t('Diferença', 'Difference'), ...range95(t), 't', t('Graus de liberdade', 'Degrees of freedom'), pvalue(t), t('d de Cohen', 'Cohen’s d')],
        rows: r.means.map((x) => ({ head: x.name, cells: [{ v: x.diff, strong: x.p < 0.05 }, { v: x.low }, { v: x.high }, { v: x.stat, digits: 2 }, { v: x.df, digits: 0 }, { v: x.p, p: true, strong: x.p < 0.05 }, { v: x.effect, digits: 2 }] })),
        note: t('Teste t de uma amostra. Diferença: a média menos o valor de referência.', 'One-sample t-test. Difference: the mean minus the reference value.'),
      },
      {
        title: t('Conferência', 'Check'), corner: t('Coluna', 'Column'), columns: [t('Wilcoxon (só a ordem)', 'Wilcoxon (order only)'), pvalue(t), t('Fator de Bayes', 'Bayes factor')], detail: true,
        rows: r.means.map((x) => ({ head: x.name, cells: [{ v: x.ranks.stat, digits: 1 }, { v: x.ranks.p, p: true }, bayesCell(x.bayes, t)] })),
      },
    ],
    bars: [{ title: t(`Médias, com faixa de 95% (referência: ${goal})`, `Means, with 95% range (reference: ${goal})`), rows: r.means.map((x) => ({ name: x.name, v: x.mean, low: x.low + r.value, high: x.high + r.value })) }],
    advice: [
      ...r.means.map((x) => (x.p < 0.05 ? t(`A média de ${x.name} (${num(x.mean, t)}) está ${x.diff > 0 ? 'acima' : 'abaixo'} de ${goal}, com efeito ${sizeOf(x.effect, COHEN, t)}.`, `The mean of ${x.name} (${num(x.mean, t)}) is ${x.diff > 0 ? 'above' : 'below'} ${goal}, with a ${sizeOf(x.effect, COHEN, t)} effect.`)
        : t(`Não há evidência de que a média de ${x.name} (${num(x.mean, t)}) seja diferente de ${goal}.`, `There is no evidence that the mean of ${x.name} (${num(x.mean, t)}) differs from ${goal}.`))),
      ...(several ? [] : bayesSays(r.means[0].bayes, r.means[0].p, t)),
      ...r.means.filter((x) => x.p < 0.05 !== x.ranks.p < 0.05).map((x) => t(`Em ${x.name}, o teste pela média e o teste pela ordem não concordam. Veja se há valores muito distantes antes de concluir.`, `In ${x.name}, the test by the mean and the test by the order do not agree. See whether there are very distant values before concluding.`)),
      ...many,
    ],
  }
  const shares = r.shares!
  return {
    ...base,
    lead: `${t(`Compara com ${goal} a parte das pessoas que deu cada resposta: ${shares.map((x) => `“${x.level}” em ${x.name}`).join('; ')}.`, `Compares with ${goal} the share of people who gave each answer: ${shares.map((x) => `“${x.level}” in ${x.name}`).join('; ')}.`)}${lost}`,
    criteria: [
      { text: t('Valor-p abaixo de 0,05: dificilmente a distância até o valor de referência é só acaso.', 'P-value below 0.05: the distance to the reference value is hardly just chance.'), source: '' },
      from('cohen1988', t('Tamanho do efeito (h): 0,2 é pequeno, 0,5 é médio e 0,8 é grande.', 'Effect size (h): 0.2 is small, 0.5 is medium and 0.8 is large.')),
    ],
    tables: [{
      title: t(`É diferente de ${goal}?`, `Is it different from ${goal}?`), corner: t('Resposta', 'Answer'), columns: [t('Pessoas', 'People'), t('De', 'Out of'), t('Parte (%)', 'Share (%)'), ...range95(t), pvalue(t), t('h de Cohen', 'Cohen’s h')],
      rows: shares.map((x) => ({ head: `${x.name}: ${x.level}`, cells: [{ v: x.count, digits: 0 }, { v: x.n, digits: 0 }, { v: 100 * x.share, digits: 1, strong: x.p < 0.05 }, { v: 100 * x.low, digits: 1 }, { v: 100 * x.high, digits: 1 }, { v: x.p, p: true, strong: x.p < 0.05 }, { v: x.effect, digits: 2 }] })),
      note: t('Teste binomial exato, com faixa de 95% de Clopper-Pearson.', 'Exact binomial test, with the 95% Clopper-Pearson range.'),
    }, {
      title: t('Conferência', 'Check'), corner: t('Resposta', 'Answer'), columns: ['z', pvalue(t)], detail: true,
      rows: shares.map((x) => ({ head: `${x.name}: ${x.level}`, cells: [{ v: x.z, digits: 2 }, { v: x.pz, p: true }] })), note: t('Teste z, que vale para amostras grandes.', 'Z test, which holds for large samples.'),
    }],
    bars: [{ title: t(`Parte das pessoas, em % (referência: ${goal})`, `Share of people, in % (reference: ${goal})`), digits: 1, rows: shares.map((x) => ({ name: `${x.name}: ${x.level}`, v: 100 * x.share, low: 100 * x.low, high: 100 * x.high })) }],
    advice: [
      ...shares.map((x) => (x.p < 0.05 ? t(`${percent(x.share, t, 1)} responderam “${x.level}” em ${x.name}, ${100 * x.share > r.value ? 'acima' : 'abaixo'} de ${goal}.`, `${percent(x.share, t, 1)} answered “${x.level}” in ${x.name}, ${100 * x.share > r.value ? 'above' : 'below'} ${goal}.`)
        : t(`Não há evidência de que a parte que respondeu “${x.level}” em ${x.name} (${percent(x.share, t, 1)}) seja diferente de ${goal}.`, `There is no evidence that the share who answered “${x.level}” in ${x.name} (${percent(x.share, t, 1)}) differs from ${goal}.`))),
      ...many,
    ],
  }
}
export function referenceScript(r: Reference, t: T, all: string): string {
  const head = `# ${t('Comparar com um valor de referência', 'Compare with a reference value')}\n`
  if (r.means) return `${head}for (v in ${list2r(r.means.map((x) => x.name))}) {
  y <- na.omit(${all}[[v]])
  print(v); print(t.test(y, mu = ${r.value})); print(wilcox.test(y, mu = ${r.value}, exact = FALSE))
  # ${t('Fator de Bayes; requer', 'Bayes factor; requires')} install.packages("BayesFactor")
  if (requireNamespace("BayesFactor", quietly = TRUE)) print(BayesFactor::ttestBF(y, mu = ${r.value}))
}
`
  return head + r.shares!.map((x) => `# ${`${x.name}: ${x.level}`.replace(/\s+/g, ' ')}
y <- na.omit(${all}[[${text2r(x.name)}]])
print(table(y)); print(binom.test(${x.count}, length(y), p = ${r.value / 100}))
`).join('')
}
