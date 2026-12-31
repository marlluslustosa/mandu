import type { T } from '../i18n.ts'
import type { FreePlot, Section, Table } from '../report/types.ts'
import type { Chart, ChartKind, ChartOptions } from './chart.ts'
import { text2r } from './columns.ts'

export const chartName = (k: ChartKind, t: T): string => ({
  hist: t('Histograma', 'Histogram'), rain: t('Nuvem, caixa e pontos (raincloud)', 'Cloud, box and dots (raincloud)'), bars: t('Barras de contagem', 'Count bars'),
  means: t('Barras de médias', 'Bars of means'), scatter: t('Dispersão', 'Scatter plot'), line: t('Linha de médias', 'Line of means'),
})[k]
export function chartTitle(r: Pick<Chart, 'x' | 'y' | 'group' | 'type'>, t: T): string {
  const by = r.group ? t(`, por ${r.group}`, `, by ${r.group}`) : ''
  if (r.type === 'scatter') return t(`${r.y} e ${r.x}${by}`, `${r.y} and ${r.x}${by}`)
  if (r.type === 'means' || r.type === 'line') return t(`Média de ${r.y} por ${r.x}${r.group ? ` e ${r.group}` : ''}`, `Mean of ${r.y} by ${r.x}${r.group ? ` and ${r.group}` : ''}`)
  return r.y ? t(`Distribuição de ${r.y} por ${r.x}`, `Distribution of ${r.y} by ${r.x}`) : t(`Distribuição de ${r.x}${by}`, `Distribution of ${r.x}${by}`)
}

export function chartSection(r: Chart, t: T): Section {
  const title = chartTitle(r, t)
  const [one, by] = r.y && r.shape ? [r.y, r.x] : [r.x, r.group]
  const free: FreePlot | null = r.means ? { kind: r.type === 'line' ? 'line' : 'means', title, x: r.x, y: t(`Média de ${r.y}`, `Mean of ${r.y}`), colors: r.colors, group: r.group, ...r.means }
    : r.cloud ? { kind: 'scatter', title, x: r.x, y: r.y!, colors: r.colors, group: r.group, series: r.cloud.series } : null
  const count = (n: number) => ({ v: n, digits: 0 })
  const tables: Table[] = r.means ? [{
    title: t('Valores do gráfico', 'Values of the chart'), corner: r.x, detail: true, columns: [...(r.group ? [r.group] : []), t('Média', 'Mean'), t('De (95%)', 'From (95%)'), t('Até (95%)', 'To (95%)'), 'n'],
    rows: r.means.levels.flatMap((l, k) => r.means!.series.flatMap((s) => { const p = s.spots[k]; return p ? [{ head: l, cells: [...(r.group ? [{ v: s.name }] : []), { v: p.mean, digits: 2 }, { v: p.low, digits: 2 }, { v: p.high, digits: 2 }, count(p.n)] }] : [] })),
  }] : r.cloud ? [{
    title: t('Reta de cada grupo', 'Line of each group'), corner: r.group ?? t('Grupo', 'Group'), detail: true, columns: ['r', 'n'],
    rows: r.cloud.series.flatMap((s) => (s.fit ? [{ head: s.name || t('Todos', 'Everyone'), cells: [{ v: s.fit.r, digits: 2 }, count(s.fit.n)] }] : [])),
  }].filter((x) => x.rows.length) : []
  const parts = r.shape?.rows.flatMap((k) => (k.part.summary ? [{ name: k.name, s: k.part.summary }] : [])) ?? []
  if (parts.length && r.type !== 'bars') tables.push({
    title: t('Valores do gráfico', 'Values of the chart'), corner: by ?? t('Coluna', 'Column'), detail: true, columns: ['n', t('Média', 'Mean'), t('Mediana', 'Median'), t('DP', 'SD'), t('Mínimo', 'Minimum'), t('Máximo', 'Maximum')],
    rows: parts.map(({ name, s }) => ({ head: name || one, cells: [count(s.n), ...[s.mean, s.median, s.sd, s.min, s.max].map((v) => ({ v, digits: 2 }))] })),
  })
  const thin = r.means?.series.some((s) => s.spots.some((p) => p && p.n < 5))
  return {
    id: 'chart', group: 'data', title: t(`Gráfico: ${title}`, `Chart: ${title}`),
    lead: `${{
      hist: t('Cada barra conta os casos de uma faixa de valores.', 'Each bar counts the cases in a range of values.'),
      rain: t('A nuvem mostra onde os valores se concentram; a caixa, a metade do meio; cada ponto, um caso.', 'The cloud shows where the values concentrate; the box, the middle half; each dot, a case.'),
      bars: t('Cada barra é a porcentagem de quem deu aquela resposta.', 'Each bar is the percentage of those who gave that answer.'),
      means: t('Cada barra é uma média, e o traço, a faixa de 95% dela.', 'Each bar is a mean, and the stroke, its 95% range.'),
      line: t('Cada ponto é uma média, e o traço, a faixa de 95% dela.', 'Each dot is a mean, and the stroke, its 95% range.'),
      scatter: t('Cada ponto é um caso.', 'Each dot is a case.'),
    }[r.type]} ${t(`${Math.round(r.n)} casos${r.excluded ? `; ${r.excluded} de fora por resposta em branco` : ''}.`, `${Math.round(r.n)} cases${r.excluded ? `; ${r.excluded} left out for blank answers` : ''}.`)}`,
    criteria: [],
    ...(r.shape ? { shapes: [{ name: one, as: r.shape.as, rows: r.shape.rows, ...(by ? { by } : {}), ...(r.shape.levels ? { levels: r.shape.levels } : {}), ...(r.shape.bins ? { bins: r.shape.bins } : {}), kind: r.type as 'hist' | 'rain' | 'bars', colors: r.colors }] } : {}),
    ...(free ? { charts: [free] } : {}),
    tables,
    advice: [
      ...(r.cloud && r.cloud.shown < r.cloud.series.reduce((s, k) => s + (k.fit?.n ?? k.points.length), 0) ? [t(`São muitos casos: o gráfico mostra ${r.cloud.shown} pontos, bem espalhados pela base. A reta usa todos.`, `There are many cases: the chart shows ${r.cloud.shown} dots, well spread over the data. The line uses all of them.`)] : []),
      ...(thin ? [t('Há médias com menos de cinco casos: a faixa delas é larga, e a média pode enganar.', 'There are means with fewer than five cases: their range is wide, and the mean may mislead.')] : []),
      ...(r.means || r.cloud ? [t('O gráfico descreve; para testar a diferença ou a relação, use Comparar grupos, Relacionar variáveis ou Regressão.', 'The chart describes; to test the difference or the relationship, use Compare groups, Relate variables or Regression.')] : []),
    ],
  }
}

export function chartScript(r: Chart, o: Partial<ChartOptions>, t: T, all: string): string {
  const col = (name: string) => `${all}[[${text2r(name)}]]`
  const few = r.type !== 'scatter' && (r.type !== 'hist' && r.type !== 'rain')
  const own = r.shape && r.y ? { v: r.y, g: r.x } : { v: r.x, g: r.group }
  const colors = `c(${r.colors.map(text2r).join(', ')})`
  const uses = r.shape ? ['fill'] : r.cloud ? ['colour', 'shape'] : ['colour', 'fill']
  const scale = (many: boolean) => (many ? ` +\n  ${uses.filter((u) => u !== 'shape').map((u) => `scale_${u}_manual(values = cores)`).join(' + ')}` : '')
  const labels = (x: string, y: string) => ` +\n  labs(x = ${text2r(x)}, y = ${text2r(y)}${own.g ? uses.map((u) => `, ${u} = ${text2r(own.g!)}`).join('') : ''}) + theme_classic()`
  const many = !!(r.shape ? own.g : r.group)
  const tint = many ? '' : 'fill = cores[1], '
  const body = r.type === 'hist' ? `ggplot(d, aes(x${many ? ', fill = g' : ''})) + geom_histogram(${tint}binwidth = ${r.shape!.bins!.width}, boundary = ${r.shape!.bins!.from}, colour = "white")${many ? ' + facet_grid(g ~ .)' : ''}${scale(many)}${labels(own.v, t('Casos', 'Cases'))}`
    : r.type === 'rain' ? `ggplot(d, aes(${many ? 'g' : '""'}, x${many ? ', fill = g' : ''})) + geom_violin(${tint}alpha = 0.4) + geom_boxplot(width = 0.15, fill = "white") + geom_jitter(width = 0.05, alpha = 0.3) + coord_flip()${scale(many)}${labels(own.g ?? '', own.v)}`
      : r.type === 'bars' ? `ggplot(d, aes(factor(x)${many ? ', fill = g' : ''})) + geom_bar(${tint}position = "dodge")${scale(many)}${labels(own.v, t('Casos', 'Cases'))}`
        : r.type === 'scatter' ? `ggplot(d, aes(x, y${many ? ', colour = g, shape = g' : ''})) + geom_point(${many ? '' : 'colour = cores[1], '}alpha = 0.5)${o.trend === 'none' ? '' : ` + geom_smooth(method = "lm", formula = y ~ x, se = FALSE${many ? '' : ', colour = "black"'})`}${scale(many)}${labels(r.x, r.y!)}`
          : `ggplot(d, aes(${r.means!.at && r.type === 'line' ? 'x' : 'factor(x)'}, y${many ? ', colour = g, fill = g, group = g' : ', group = 1'})) + stat_summary(fun = mean, ${r.type === 'line' ? `geom = "line"${many ? '' : ', colour = cores[1]'}` : `${tint}geom = "col", position = position_dodge(0.8), width = 0.7`}) +\n  stat_summary(fun.data = mean_t, geom = "${r.type === 'line' ? 'pointrange' : 'errorbar'}", colour = "black"${r.type === 'line' ? '' : ', width = 0.15, position = position_dodge(0.8)'})${scale(many)}${labels(r.x, t(`Média de ${r.y}`, `Mean of ${r.y}`))}`
  const pairs = r.shape ? [`x = ${col(own.v)}`, ...(own.g ? [`g = factor(${col(own.g)})`] : [])] : [`x = ${col(r.x)}`, `y = ${col(r.y!)}`, ...(r.group ? [`g = factor(${col(r.group)})`] : [])]
  return `# ${t('Gráfico', 'Chart')}: ${chartTitle(r, t).replace(/\s+/g, ' ')}. ${t('Requer', 'Requires')} install.packages("ggplot2")
if (requireNamespace("ggplot2", quietly = TRUE)) { library(ggplot2)
cores <- ${colors}
${few && r.means ? 'mean_t <- function(v) data.frame(y = mean(v), ymin = mean(v) - qt(0.975, length(v) - 1) * sd(v) / sqrt(length(v)), ymax = mean(v) + qt(0.975, length(v) - 1) * sd(v) / sqrt(length(v)))\n' : ''}d <- na.omit(data.frame(${pairs.join(', ')}))
print(${body}) }
`
}
