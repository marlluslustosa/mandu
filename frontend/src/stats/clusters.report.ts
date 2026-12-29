import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import type { Clusters } from './clusters.ts'
import { list2r } from './columns.ts'
import { cases, from, mark, num, percent } from './text.ts'

export const groupName = (i: number, t: T) => t(`Grupo ${i + 1}`, `Group ${i + 1}`)
export const methodName = (m: Clusters['method'], t: T) =>
  m === 'kmeans' ? t('k-médias', 'k-means') : m === 'ward' ? t('hierárquico de Ward', 'Ward’s hierarchical') : m === 'average' ? t('hierárquico pela média das distâncias', 'average-linkage hierarchical') : t('hierárquico pela maior distância', 'complete-linkage hierarchical')
/** Cortes de Kaufman e Rousseeuw (1990) para a silhueta média. */
export const SILHOUETTE = [0.25, 0.5, 0.7] as const

export function clustersSection(r: Clusters, t: T): Section {
  const pick = r.fits.find((f) => f.k === r.chosen)!
  const best = r.fits.reduce((a, f) => (f.silhouette > a.silhouette ? f : a))
  const s = pick.silhouette
  const names = r.groups.map((_, i) => groupName(i, t))
  const marks = r.groups.map((g) => {
    const top = g.gaps.map((v, j) => ({ v, j })).filter((x) => Math.abs(x.v) >= 0.3).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 2)
    return top.length ? top.map(({ v, j }) => `${r.names[j]} ${v > 0 ? t('acima da média', 'above the mean') : t('abaixo da média', 'below the mean')}`).join('; ') : t('perto da média em tudo', 'close to the mean on everything')
  })
  const gaps = r.groups.flatMap((g) => g.gaps)
  return {
    id: 'clusters', group: 'data', title: t(`Agrupamentos: ${r.names.length === 1 ? r.names[0] : `${r.names.length} colunas`}`, `Clusters: ${r.names.length === 1 ? r.names[0] : `${r.names.length} columns`}`),
    lead: `${t(`Junta os casos parecidos em ${r.chosen} grupos, pelo método ${methodName(r.method, t)}.`, `Puts similar cases together in ${r.chosen} groups, by the ${methodName(r.method, t)} method.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      r.method === 'kmeans' ? from('macqueen1967', t('K-médias: cada caso fica no grupo de centro mais próximo, e os centros se ajustam até a distância total não diminuir mais.', 'K-means: each case goes to the group with the closest centre, and the centres adjust until the total distance no longer decreases.'))
        : r.method === 'ward' ? from('ward1963', t('Método de Ward: começa com um caso por grupo e junta, a cada passo, os dois grupos cuja união menos aumenta as diferenças internas.', 'Ward’s method: starts with one case per group and joins, at each step, the two groups whose union least increases the internal differences.'))
          : from('kaufman1990', t('Hierárquico: começa com um caso por grupo e junta, a cada passo, os dois grupos mais próximos.', 'Hierarchical: starts with one case per group and joins, at each step, the two closest groups.')),
      from('rousseeuw1987', t('Silhueta: compara a distância de cada caso ao próprio grupo com a distância ao grupo vizinho. Vai de −1 a 1; quanto maior, mais separados.', 'Silhouette: compares the distance of each case to its own group with the distance to the neighbouring group. It goes from −1 to 1; the higher, the more separated.')),
      from('kaufman1990', t('Silhueta média: até 0,25, não há grupos claros; até 0,50, a separação é fraca; até 0,70, razoável; acima, forte.', 'Mean silhouette: up to 0.25, there are no clear groups; up to 0.50, the separation is weak; up to 0.70, reasonable; above, strong.')),
    ],
    tables: [
      { title: t('Quem são os grupos?', 'Who are the groups?'), corner: t('Grupo', 'Group'), columns: [t('Casos', 'Cases'), t('Parte do total', 'Share of the total'), t('Silhueta média', 'Mean silhouette'), t('O que mais marca', 'What marks it most')], rows: r.groups.map((g, i) => ({ head: names[i], cells: [{ v: g.n, digits: 0 }, { v: percent(g.n / r.n, t, 1) }, { v: g.silhouette, digits: 2, status: mark(g.silhouette > SILHOUETTE[0]) }, { v: marks[i] }] })) },
      { title: t('Como é cada grupo?', 'What is each group like?'), corner: t('Coluna', 'Column'), columns: [...names, t('Todos', 'Everyone')], rows: r.names.map((name, j) => ({ head: name, cells: [...r.groups.map((g) => ({ v: g.means[j], digits: 2, strong: Math.abs(g.gaps[j]) >= 0.5 })), { v: r.overall[j].mean, digits: 2 }] })), note: t('Médias na unidade original. Em negrito, a meio desvio-padrão ou mais da média de todos.', 'Means in the original unit. In bold, half a standard deviation or more from the mean of everyone.') },
      { title: t('Quantos grupos?', 'How many groups?'), corner: t('Grupos', 'Groups'), columns: [t('Silhueta média', 'Mean silhouette'), t('Diferença entre os grupos', 'Difference between the groups'), t('Menor grupo', 'Smallest group')], rows: r.fits.map((f) => ({ head: String(f.k), cells: [{ v: f.silhouette, strong: f === best }, { v: percent(f.between, t, 1) }, { v: f.smallest, digits: 0 }] })), note: t('Em negrito, a maior silhueta. A segunda coluna é a parte da variação total que fica entre os grupos; ela sempre cresce com mais grupos, e por isso não decide sozinha.', 'In bold, the highest silhouette. The second column is the share of the total variation that lies between the groups; it always grows with more groups, so it does not decide by itself.') },
    ],
    ...(r.merges ? { trees: [{ kind: 'joins' as const, title: t(r.n > r.leaves!.length ? `As últimas ${r.merges.length} junções (dendrograma)` : 'Como os casos se juntam (dendrograma)', r.n > r.leaves!.length ? `The last ${r.merges.length} joins (dendrogram)` : 'How the cases join (dendrogram)'), leaves: r.leaves!, merges: r.merges, cut: r.cut!, unit: t('Distância da junção (à esquerda, os casos de cada ramo)', 'Distance of the join (on the left, the cases in each branch)') }] } : {}),
    ...(r.names.length > 1 ? { scatters: [{
      title: t('O perfil de cada grupo', 'The profile of each group'), whole: true, distinct: true, zero: true, x: t(`Coluna (1 = ${r.names[0]})`, `Column (1 = ${r.names[0]})`), y: t('Distância da média (desvios-padrão)', 'Distance from the mean (standard deviations)'), points: [],
      lines: r.groups.map((g, i) => ({ name: names[i], points: g.gaps.map((v, j): [number, number] => [j + 1, v]) })),
      xRange: [0.7, r.names.length + 0.3] as [number, number], yRange: [Math.min(-1, ...gaps) - 0.2, Math.max(1, ...gaps) + 0.2] as [number, number],
    }] } : {}),
    segment: 'clusters',
    advice: [
      s <= SILHOUETTE[0] ? t(`A separação é muito fraca (silhueta de ${num(s, t)}). O método sempre forma grupos, mesmo quando eles não existem: aqui, não os trate como tipos reais.`, `The separation is very weak (silhouette of ${num(s, t)}). The method always forms groups, even when they do not exist: here, do not treat them as real types.`)
        : s <= SILHOUETTE[1] ? t(`A separação é fraca (silhueta de ${num(s, t)}). Os grupos podem ajudar a descrever, mas se misturam nas bordas.`, `The separation is weak (silhouette of ${num(s, t)}). The groups may help to describe, but they blend at the edges.`)
          : t(`A separação é ${s <= SILHOUETTE[2] ? 'razoável' : 'forte'} (silhueta de ${num(s, t)}).`, `The separation is ${s <= SILHOUETTE[2] ? 'reasonable' : 'strong'} (silhouette of ${num(s, t)}).`),
      t('Dê um nome a cada grupo pelo que mais o marca. O nome é uma interpretação sua, e não um resultado.', 'Name each group by what marks it most. The name is your interpretation, not a result.'),
      ...(!r.automatic && best.k !== r.chosen ? [t(`Com ${best.k} grupos, a separação seria maior (${num(best.silhouette, t)}).`, `With ${best.k} groups, the separation would be larger (${num(best.silhouette, t)}).`)] : []),
      ...(pick.smallest < Math.max(5, 0.05 * r.n) ? [t(`O menor grupo tem só ${pick.smallest} ${pick.smallest === 1 ? 'caso' : 'casos'}. Veja se não são casos estranhos, em Exame dos dados.`, `The smallest group has only ${pick.smallest} ${pick.smallest === 1 ? 'case' : 'cases'}. See whether they are odd cases, in Data check.`)] : []),
      ...(r.repeated === 1 && r.starts > 1 ? [t('Só uma partida chegou a esta solução. Aumente as partidas, em Mais opções.', 'Only one start reached this solution. Increase the starts, in More options.')] : []),
      ...(r.sampled ? [t(`Com ${r.n} casos, a silhueta foi calculada em ${r.sampled} deles, sorteados.`, `With ${r.n} cases, the silhouette was calculated on ${r.sampled} of them, drawn at random.`)] : []),
      t('Não teste se os grupos diferem nestas mesmas colunas: eles foram montados para diferir. Compare-os em outra coluna.', 'Do not test whether the groups differ on these same columns: they were built to differ. Compare them on another column.'),
    ],
  }
}
export function clustersScript(r: Clusters, t: T, all: string): string {
  const x = `d <- na.omit(${all}[${list2r(r.names)}])
x <- ${r.standard ? 'scale(d)' : 'as.matrix(d)'}
`
  const end = `if (requireNamespace("cluster", quietly = TRUE)) print(summary(cluster::silhouette(grupo, dist(x)))$avg.width)
print(table(grupo)); print(aggregate(d, list(grupo = grupo), mean))
`
  return r.method === 'kmeans' ? `# ${t('Agrupamento por k-médias', 'K-means clustering')}
${x}set.seed(${r.seed}); m <- kmeans(x, ${r.chosen}, nstart = ${Math.max(25, r.starts)}, iter.max = 100); print(m$tot.withinss)
grupo <- m$cluster
${end}` : `# ${t('Agrupamento hierárquico', 'Hierarchical clustering')}
${x}m <- hclust(dist(x), method = "${r.method === 'ward' ? 'ward.D2' : r.method}"); plot(m, labels = FALSE)
grupo <- cutree(m, ${r.chosen})
${end}`
}
