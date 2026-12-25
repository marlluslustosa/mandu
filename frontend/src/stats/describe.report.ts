import type { T } from '../i18n.ts'
import type { Section, StackPlot, Table } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import type { Describe, Described, Part } from './describe.ts'
import { from, mark, num, percent } from './text.ts'

/** Uma coluna de texto livre não vira um gráfico de cem barras. */
const MOST_LEVELS = 15
export function shorten(c: Described, t: T): Described {
  if (c.as !== 'category' || c.levels!.length <= MOST_LEVELS) return c
  const order = c.levels!.map((_, i) => i).sort((a, b) => c.whole.answers![b] - c.whole.answers![a])
  const [keep, rest] = [order.slice(0, MOST_LEVELS - 1), order.slice(MOST_LEVELS - 1)]
  const cut = (p: Part): Part => ({ ...p, answers: [...keep.map((i) => p.answers![i]), rest.reduce((s, i) => s + p.answers![i], 0)] })
  return { ...c, levels: [...keep.map((i) => c.levels![i]), t(`outras ${rest.length}`, `${rest.length} others`)], whole: cut(c.whole), parts: c.parts.map(cut) }
}
export const listed = (v: string[], t: T, most = 6) =>
  v.length > most ? `${v.slice(0, most).join(', ')} ${t(`e mais ${v.length - most}`, `and ${v.length - most} more`)}` : v.length < 2 ? (v[0] ?? '') : `${v.slice(0, -1).join(', ')} ${t('e', 'and')} ${v.at(-1)}`

export function describeSection(r: Describe, t: T): Section {
  const columns = r.columns.map((c) => shorten(c, t))
  const numbers = columns.filter((c) => c.whole.summary)
  const answered = columns.filter((c) => c.levels)
  const parts = (c: Described) => [
    ...(r.group ? r.group.levels.map((l, i) => ({ name: `${c.name}: ${l}`, part: c.parts[i] })) : [{ name: c.name, part: c.whole }]),
    ...(r.group ? [{ name: t(`${c.name}: todos`, `${c.name}: all`), part: c.whole }] : []),
  ]
  const bent = numbers.filter((c) => Math.abs(c.whole.summary!.skewness) > 2 || Math.abs(c.whole.summary!.kurtosis) > 2)
  const apart = numbers.filter((c) => c.as === 'number' && Math.abs(c.whole.summary!.mean - c.whole.summary!.median) > 0.25 * c.whole.summary!.sd)
  const heavy = answered.filter((c) => c.as === 'scale' && c.levels!.length > 2 && c.whole.answers!.some((a) => a > c.whole.n / 2))
  const beyond = numbers.filter((c) => c.as === 'number' && c.whole.shape!.beyond)
  // Só escalas com as mesmas respostas cabem no mesmo gráfico e na mesma comparação.
  const scales = new Map<string, Described[]>()
  for (const c of answered) if (c.as === 'scale') scales.set(c.levels!.join('|'), [...(scales.get(c.levels!.join('|')) ?? []), c])
  const stacks: StackPlot[] = [...scales.values()].filter((v) => v.length > 1).map((v) => ({
    title: scales.size > 1 ? t(`Respostas de ${v[0].levels![0]} a ${v[0].levels!.at(-1)}, pergunta por pergunta`, `Answers from ${v[0].levels![0]} to ${v[0].levels!.at(-1)}, question by question`) : t('Respostas, pergunta por pergunta', 'Answers, question by question'),
    levels: v[0].levels!, rows: v.map((c) => ({ name: c.name, counts: c.whole.answers! })),
  }))
  const compared = [...scales.values()].filter((v) => v.length > 1 && v.every((c) => c.whole.summary)).sort((a, b) => b.length - a.length)[0]
  const ranked = compared && [...compared].sort((a, b) => b.whole.summary!.mean - a.whole.summary!.mean)
  const name = columns.length === 1 ? columns[0].name : t(`${columns.length} colunas`, `${columns.length} columns`)
  const main: Table = {
    title: t('Medidas de cada coluna', 'Measures of each column'), corner: r.group ? t('Coluna e grupo', 'Column and group') : t('Coluna', 'Column'),
    columns: ['N', t('Média', 'Mean'), t('Desvio-padrão', 'Standard deviation'), t('Mínimo', 'Minimum'), t('1º quartil', '1st quartile'), t('Mediana', 'Median'), t('3º quartil', '3rd quartile'), t('Máximo', 'Maximum')],
    rows: numbers.flatMap((c) => parts(c).map(({ name, part }) => { const s = part.summary; return { head: name, cells: [{ v: part.n, digits: 0 }, ...[s?.mean, s?.sd, s?.min, s?.q1, s?.median, s?.q3, s?.max].map((v) => ({ v: v ?? null, digits: 2 }))] } })),
    note: t('Metade dos casos fica entre o 1º e o 3º quartil. A mediana divide os casos ao meio.', 'Half of the cases lie between the 1st and the 3rd quartile. The median splits the cases in half.'),
  }
  const form: Table = {
    title: t('Precisão e forma', 'Precision and shape'), corner: main.corner, detail: true,
    columns: [t('Em branco', 'Blank'), t('Média: 2,5%', 'Mean: 2.5%'), t('Média: 97,5%', 'Mean: 97.5%'), t('Assimetria', 'Skewness'), t('Curtose em excesso', 'Excess kurtosis'), t('Além do traço da caixa', 'Beyond the box line')],
    rows: numbers.flatMap((c) => parts(c).map(({ name, part }, i, all) => {
      const s = part.summary
      return { head: name, cells: [{ v: i === all.length - 1 ? c.missing : null, digits: 0 }, { v: s?.low ?? null, digits: 2 }, { v: s?.high ?? null, digits: 2 }, { v: s?.skewness ?? null, digits: 2, ...(s ? { status: mark(Math.abs(s.skewness) <= 2) } : {}) }, { v: s?.kurtosis ?? null, digits: 2, ...(s ? { status: mark(Math.abs(s.kurtosis) <= 2) } : {}) }, { v: part.shape?.beyond ?? null, digits: 0 }] }
    })),
  }
  const counts = (c: Described): Table => ({
    title: t(`Quantos responderam: ${c.name}`, `How many answered: ${c.name}`), corner: t('Resposta', 'Answer'), detail: c.as !== 'category' || columns.length > 3,
    columns: r.group ? [...r.group.levels.flatMap((l) => [l, `${l} (%)`]), t('Total', 'Total'), t('Total (%)', 'Total (%)')] : [t('Casos', 'Cases'), '%', t('% acumulada', 'Cumulative %')],
    rows: c.levels!.map((l, k) => ({
      head: l,
      cells: r.group
        ? [...c.parts, c.whole].flatMap((p) => [{ v: p.answers![k], digits: 0 }, { v: p.n ? (100 * p.answers![k]) / p.n : null, digits: 1 }])
        : [{ v: c.whole.answers![k], digits: 0 }, { v: (100 * c.whole.answers![k]) / c.whole.n, digits: 1 }, { v: (100 * c.whole.answers!.slice(0, k + 1).reduce((a, b) => a + b, 0)) / c.whole.n, digits: 1 }],
    })),
    note: t(`Porcentagens sobre os ${c.whole.n} casos que responderam${c.missing ? `; ${c.missing} em branco` : ''}.`, `Percentages of the ${c.whole.n} cases that answered${c.missing ? `; ${c.missing} blank` : ''}.`),
  })
  const names = (v: Described[]) => listed(v.map((c) => c.name), t)
  return {
    id: 'describe', group: 'data', title: t(`Descritivas: ${name}${r.group ? `, por ${r.group.name}` : ''}`, `Descriptives: ${name}${r.group ? `, by ${r.group.name}` : ''}`),
    lead: t(`Resume cada coluna: o valor típico, o quanto as respostas variam e a forma da distribuição. ${r.n} casos.`, `Summarizes each column: the typical value, how much the answers vary and the shape of the distribution. ${r.n} cases.`),
    criteria: [
      ...(numbers.length ? [
        from('hair2022', t('Assimetria e curtose em excesso entre −2 e +2 são aceitáveis.', 'Skewness and excess kurtosis between −2 and +2 are acceptable.')),
        from('hyndman1996', t('Quartis pelo tipo 7, o padrão do R. O SPSS usa outra regra e pode diferir um pouco em amostras pequenas.', 'Quartiles by type 7, the R default. SPSS uses another rule and may differ slightly in small samples.')),
        from('allen2021', t('O raincloud mostra a distribuição, a caixa e os casos no mesmo gráfico: a média sozinha esconde a forma dos dados.', 'The raincloud shows the distribution, the box and the cases in the same chart: the mean alone hides the shape of the data.')),
      ] : []),
    ],
    stacks,
    shapes: columns.filter((c) => c.levels || c.whole.shape).map((c) => ({ name: c.name, as: c.as, rows: r.group ? r.group.levels.map((l, i) => ({ name: l, part: c.parts[i] })) : [{ name: '', part: c.whole }], ...(r.group ? { by: r.group.name } : {}), ...(c.levels ? { levels: c.levels } : {}), ...(c.bins ? { bins: c.bins } : {}) })),
    tables: [...(numbers.length ? [main, form] : []), ...answered.map(counts)],
    advice: [
      ...(ranked ? [t(`Entre as perguntas de mesma escala, ${ranked[0].name} tem a maior média (${num(ranked[0].whole.summary!.mean, t)}) e ${ranked.at(-1)!.name}, a menor (${num(ranked.at(-1)!.whole.summary!.mean, t)}).`, `Among the questions with the same scale, ${ranked[0].name} has the highest mean (${num(ranked[0].whole.summary!.mean, t)}) and ${ranked.at(-1)!.name} the lowest (${num(ranked.at(-1)!.whole.summary!.mean, t)}).`)] : []),
      ...(heavy.length ? [t(`Mais da metade marcou a mesma resposta em: ${names(heavy)}. Perguntas assim separam pouco as pessoas.`, `More than half gave the same answer in: ${names(heavy)}. Questions like these tell people apart poorly.`)] : []),
      ...(apart.length ? [t(`A média fica longe da mediana em: ${names(apart)}. Relate também a mediana e os quartis.`, `The mean is far from the median in: ${names(apart)}. Report the median and the quartiles as well.`)] : []),
      ...(bent.length ? [t(`Distribuição muito torta em: ${names(bent)}. Veja o gráfico antes de usar a média.`, `Very skewed distribution in: ${names(bent)}. See the chart before using the mean.`)] : []),
      ...(beyond.length ? [t(`Há casos além do traço da caixa em: ${names(beyond)}. Confira se não é erro de digitação; ser diferente não basta para excluir.`, `There are cases beyond the box line in: ${names(beyond)}. Check for typing errors; being different is not enough to exclude.`)] : []),
      ...(columns.some((c) => c.missing) ? [t(`Respostas em branco ficam fora só da própria coluna. A que mais tem é ${[...columns].sort((a, b) => b.missing - a.missing)[0].name}, com ${percent(Math.max(...columns.map((c) => c.missing)) / r.n, t, 1)}.`, `Blank answers are left out only of their own column. The one with the most is ${[...columns].sort((a, b) => b.missing - a.missing)[0].name}, with ${percent(Math.max(...columns.map((c) => c.missing)) / r.n, t, 1)}.`)] : []),
      ...(r.group ? [t('Diferenças entre os grupos nestas tabelas podem ser acaso. Para testá-las, use Comparar grupos.', 'Differences between the groups in these tables may be chance. To test them, use Compare groups.')] : []),
      ...(!numbers.length && !columns.some((c) => c.missing) ? [t('Relate o número de casos junto com a porcentagem.', 'Report the number of cases along with the percentage.')] : []),
    ],
  }
}

export function describeScript(r: Describe, t: T, all: string): string {
  const [numbers, answered] = [r.columns.filter((c) => c.whole.summary).map((c) => c.name), r.columns.filter((c) => c.levels).map((c) => c.name)]
  const g = r.group ? `${all}[[${text2r(r.group.name)}]]` : null
  return `# ${t('Descritivas', 'Descriptives')}
${numbers.length ? `medidas <- function(v) {
  v <- v[!is.na(v)]; n <- length(v); m <- mean(v); s2 <- mean((v - m)^2)
  c(n = n, media = m, dp = sd(v), ic = m + c(-1, 1) * qt(0.975, n - 1) * sd(v) / sqrt(n), quantile(v), assimetria = mean((v - m)^3) / s2^1.5, curtose = mean((v - m)^4) / s2^2 - 3)
}
d <- ${all}[${list2r(numbers)}]
print(round(t(sapply(d, medidas)), 3))
${g ? `print(lapply(split(d, ${g}), function(k) round(t(sapply(k, medidas)), 3)))\n` : ''}` : ''}${answered.length ? `for (k in ${list2r(answered)}) { cat("\\n", k, "\\n"); f <- table(${all}[[k]]${g ? `, ${g}` : ''}); print(f); print(round(100 * prop.table(f${g ? ', 2' : ''}), 1)) }
` : ''}${numbers.length ? `# ${t('Raincloud; requer', 'Raincloud; requires')} install.packages(c("ggplot2", "ggdist"))
if (requireNamespace("ggdist", quietly = TRUE) && requireNamespace("ggplot2", quietly = TRUE)) for (k in names(d)) {
  z <- data.frame(y = d[[k]], g = factor(${g ?? '1'}))
  print(ggplot2::ggplot(z, ggplot2::aes(g, y)) + ggdist::stat_halfeye(justification = -0.2, .width = 0, point_colour = NA) + ggplot2::geom_boxplot(width = 0.12) + ggdist::stat_dots(side = "left", justification = 1.1) + ggplot2::coord_flip() + ggplot2::labs(x = NULL, y = k))
}
` : ''}`
}
