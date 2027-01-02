import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { text2r } from './columns.ts'
import type { Mapping, Spot } from './mapping.ts'
import { cases, freedom, from, named, num, percent } from './text.ts'

export const spotName = (r: Mapping, s: Spot) => (r.map === 'cases' ? s.name : named(s.group, s.name))
/** A parte da variação que as duas dimensões do mapa mostram. */
export const seen = (r: Mapping) => r.roots.slice(0, 2).reduce((a, v) => a + v.share, 0)
/** Pares mais próximos no mapa, entre perguntas diferentes, só com o que o mapa mostra bem e longe do centro. */
export function closest(r: Mapping): [Spot, Spot][] {
  const far = Math.max(...r.spots.map((s) => Math.hypot(...s.at)))
  const good = r.spots.filter((s) => (s.shown ?? 1) >= (r.map === 'many' ? 0.2 : 0.4) && Math.hypot(...s.at) > 0.25 * far)
  const out: { a: Spot; b: Spot; d: number }[] = []
  good.forEach((a, i) => good.slice(i + 1).forEach((b) => {
    if (r.map !== 'cases' && a.group === b.group) return
    const d = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1])
    if (d < 0.25 * far) out.push({ a, b, d })
  }))
  return out.sort((x, y) => x.d - y.d).slice(0, 4).map((x) => [x.a, x.b])
}
export const stressWord = (v: number, t: T) => (v < 0.05 ? t('ótimo', 'excellent') : v < 0.1 ? t('bom', 'good') : v < 0.2 ? t('razoável', 'fair') : t('fraco', 'poor'))
export function mappingSection(r: Mapping, t: T): Section {
  const people = r.map === 'cases'
  // Com muitas perguntas, cada resposta tem muitas dimensões, e o mapa mostra menos de cada uma.
  const faint = r.map === 'many' ? 0.1 : 0.3
  const [x, y] = r.roots
  const both = seen(r)
  const all = r.spots.flatMap((s) => [s.at[0], s.at[1]])
  const [lo, hi] = [0, 1].map((z) => { const v = r.spots.map((s) => s.at[z]); return [Math.min(...v), Math.max(...v)] })
  const pad = (Math.max(...all) - Math.min(...all)) * 0.1 || 0.1
  const near = closest(r)
  const digits = Math.max(...all.map(Math.abs)) > 100 ? 0 : 2
  const weak = r.spots.filter((s) => s.shown !== undefined && s.shown < faint)
  const axis = (k: number, v?: { share: number }) => t(`Dimensão ${k} (${percent(v?.share ?? 0, t)})`, `Dimension ${k} (${percent(v?.share ?? 0, t)})`)
  const independent = r.test && r.test.p >= 0.05
  return {
    id: 'mapping', group: 'data', title: r.map === 'pair' ? t(`Mapa de ${r.names[0]} e ${r.names[1]}`, `Map of ${r.names[0]} and ${r.names[1]}`) : people ? t('Mapa de casos parecidos', 'Map of similar cases') : t(`Mapa das respostas de ${r.names.length} perguntas`, `Map of the answers to ${r.names.length} questions`),
    lead: `${people ? t('Põe cada caso em um mapa: quanto mais perto, mais parecidos.', 'Puts each case on a map: the closer, the more alike.') : t('Põe cada resposta em um mapa: as que ficam perto costumam vir juntas.', 'Puts each answer on a map: those that are close usually come together.')} ${cases(r.n, r.excluded, t)}`,
    criteria: people ? [
      from('torgerson1952', t('Escalonamento multidimensional: procura os lugares em que as distâncias do mapa mais se parecem com as verdadeiras.', 'Multidimensional scaling: looks for the places where the distances on the map are most like the true ones.')),
      from('kruskal1964', t('Estresse: quanto o mapa deforma as distâncias. Até 0,05 é ótimo; 0,10, bom; 0,20, fraco.', 'Stress: how much the map distorts the distances. Up to 0.05 is excellent; 0.10, good; 0.20, poor.')),
    ] : [
      from('greenacre2017', t('Análise de correspondência: cada resposta fica perto das que aparecem com ela mais do que o acaso faria. No centro ficam as respostas comuns a todos.', 'Correspondence analysis: each answer is close to those that appear with it more than chance would make it. In the center are the answers common to all.')),
      { text: t('Mostrado no mapa: quanto do perfil da resposta cabe nas duas dimensões. Quando é pouco, não interprete o lugar dela.', 'Shown on the map: how much of the profile of the answer fits in the two dimensions. When it is little, do not interpret its place.'), source: '' },
    ],
    scatters: [{ title: people ? t('O mapa dos casos', 'The map of the cases') : t('O mapa das respostas', 'The map of the answers'), x: axis(1, x), y: axis(2, y), points: r.spots.map((s) => ({ x: s.at[0], y: s.at[1], name: s.name, ...(people ? {} : { group: s.group }) })), cross: { x: 0, y: 0 }, xRange: [lo[0] - pad, lo[1] + pad], yRange: [hi[0] - pad, hi[1] + pad] }],
    tables: [
      { title: t('Quanto o mapa mostra?', 'How much does the map show?'), corner: t('Dimensão', 'Dimension'), columns: [t('Variação', 'Variation'), t('Parte do total', 'Share of the total'), t('Acumulado', 'Cumulative')], rows: r.roots.filter((v) => v.share > 0).slice(0, 6).map((v, i) => ({ head: String(i + 1), cells: [{ v: v.value, ...(v.value > 1000 ? { digits: 0 } : {}) }, { v: percent(v.share, t, 1) }, { v: percent(r.roots.slice(0, i + 1).reduce((a, w) => a + w.share, 0), t, 1) }] })), note: r.map === 'many' ? t('As partes seguem a correção de Benzécri e Greenacre: sem ela, o mapa pareceria mostrar menos do que mostra.', 'The shares follow the Benzécri and Greenacre correction: without it, the map would seem to show less than it does.') : people ? t(`Estresse do mapa: ${num(r.stress!, t, 3)} (${stressWord(r.stress!, t)}).`, `Stress of the map: ${num(r.stress!, t, 3)} (${stressWord(r.stress!, t)}).`) : t(`Qui-quadrado (${freedom(r.test!.df, t)}): ${num(r.test!.stat, t)}; valor-p ${r.test!.p < 0.001 ? '< 0,001' : num(r.test!.p, t, 3)}.`, `Chi-square (${freedom(r.test!.df, t)}): ${num(r.test!.stat, t)}; p-value ${r.test!.p < 0.001 ? '< 0.001' : num(r.test!.p, t, 3)}.`) },
      { title: t('Os lugares no mapa', 'The places on the map'), corner: people ? t('Caso', 'Case') : t('Resposta', 'Answer'), columns: [t('Dimensão 1', 'Dimension 1'), t('Dimensão 2', 'Dimension 2'), ...(people ? [] : [t('Parte dos casos', 'Share of cases'), t('Peso na dimensão 1', 'Weight in dimension 1'), t('Peso na dimensão 2', 'Weight in dimension 2'), t('Mostrado no mapa', 'Shown on the map')])], detail: people, rows: r.spots.map((s) => ({ head: spotName(r, s), cells: [{ v: s.at[0], digits }, { v: s.at[1], digits }, ...(people ? [] : [{ v: percent(s.mass!, t) }, { v: percent(s.share![0], t), strong: s.share![0] > 1 / r.spots.length * 2 }, { v: percent(s.share![1], t), strong: s.share![1] > 1 / r.spots.length * 2 }, { v: percent(s.shown!, t), status: s.shown! >= faint ? 'ok' as const : 'warn' as const }])] })) },
    ],
    advice: [
      independent ? t(`As duas perguntas não têm ligação clara (valor-p ${num(r.test!.p, t, 3)}). Não interprete o mapa.`, `The two questions have no clear link (p-value ${num(r.test!.p, t, 3)}). Do not interpret the map.`) : near.length ? t(`Ficam perto: ${near.map(([a, b]) => `${spotName(r, a)} e ${spotName(r, b)}`).join('; ')}.`, `They are close: ${near.map(([a, b]) => `${spotName(r, a)} and ${spotName(r, b)}`).join('; ')}.`) : t('Nenhum par se destaca por ficar muito perto.', 'No pair stands out for being very close.'),
      people ? (r.stress! >= 0.2 ? t('O mapa deforma bastante as distâncias: duas dimensões são pouco para estes dados.', 'The map distorts the distances considerably: two dimensions are too few for these data.') : t('As distâncias do mapa são fiéis o bastante para interpretar.', 'The distances on the map are faithful enough to interpret.')) : t(`As duas dimensões mostram ${percent(both, t)} do que há para mostrar.`, `The two dimensions show ${percent(both, t)} of what there is to show.`),
      weak.length ? t(`Não interprete o lugar de ${weak.slice(0, 5).map((s) => spotName(r, s)).join('; ')}${weak.length > 5 ? ` e mais ${weak.length - 5}` : ''}: o mapa mostra pouco delas.`, `Do not interpret the place of ${weak.slice(0, 5).map((s) => spotName(r, s)).join('; ')}${weak.length > 5 ? ` and ${weak.length - 5} more` : ''}: the map shows little of them.`) : '',
      r.few ? t('Há respostas com menos de cinco casos, e elas puxam o mapa. Junte-as com outras em Preparar os dados.', 'There are answers with fewer than five cases, and they pull the map. Merge them with others in Prepare the data.') : '',
      people ? t('O que importa são as distâncias: os eixos não têm nome, e o mapa pode ser girado sem mudar nada.', 'What matters are the distances: the axes have no name, and the map can be rotated without changing anything.') : t('Estar perto no mapa quer dizer que aparecem juntas, e não que uma causa a outra.', 'Being close on the map means they appear together, not that one causes the other.'),
    ].filter(Boolean),
  }
}
export function mappingScript(r: Mapping, t: T, all: string): string {
  const d = `d <- na.omit(${all}[c(${r.names.map(text2r).join(', ')})])`
  if (r.map === 'cases') return `# ${t('Escalonamento multidimensional clássico', 'Classical multidimensional scaling')}
${d}
D <- ${r.distance === 'ready' ? 'as.dist(as.matrix(d))' : `dist(scale(d), method = "${r.distance === 'city' ? 'manhattan' : 'euclidean'}")`}
m <- cmdscale(D, k = 2, eig = TRUE)
print(m$points); print(m$GOF)
cat("${t('Estresse', 'Stress')}:", sqrt(sum((dist(m$points) - D)^2) / sum(D^2)), "\\n")
plot(m$points, type = "n", asp = 1); text(m$points, labels = rownames(d))
`
  return `# ${t('Análise de correspondência; requer', 'Correspondence analysis; requires')} install.packages("FactoMineR")
${d}
d[] <- lapply(d, factor)
if (requireNamespace("FactoMineR", quietly = TRUE)) {
  m <- ${r.map === 'pair' ? 'FactoMineR::CA(table(d[[1]], d[[2]]), graph = FALSE)' : 'FactoMineR::MCA(d, graph = FALSE)'}
  print(m$eig); print(${r.map === 'pair' ? 'list(m$row$coord, m$col$coord)' : 'm$var$coord'})
  plot(m${r.map === 'pair' ? '' : ', invisible = "ind"'})
}
`
}
