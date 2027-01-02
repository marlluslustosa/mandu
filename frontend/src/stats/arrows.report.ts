import type { T } from '../i18n.ts'
import type { GraphPlot, Section } from '../report/types.ts'
import type { Arc, Arrows } from './arrows.ts'
import { list2r, text2r } from './columns.ts'
import { cases, from, named, num, percent } from './text.ts'

/** Com as causas em cima: cada variável fica abaixo de todas as que apontam para ela. */
function places(r: Arrows): { x: number; y: number; group: number }[] {
  const depth = (j: number): number => (r.parents[j].length ? 1 + Math.max(...r.parents[j].map(depth)) : 0)
  const rows = r.names.map((_, j) => depth(j))
  const deep = Math.max(...rows, 1)
  const at = r.names.map(() => 0)
  for (let k = 0; k <= deep; k++) {
    const own = rows.flatMap((v, j) => (v === k ? [j] : []))
    const pull = (j: number) => (r.parents[j].length ? r.parents[j].reduce((s, i) => s + at[i], 0) / r.parents[j].length : 0.5)
    own.sort((a, b) => pull(a) - pull(b) || a - b)
    // As pontas de cada fila alternam de altura, para uma seta não passar por cima de um nome.
    own.forEach((j, i) => { at[j] = own.length === 1 ? (k % 2 ? 0.58 : 0.42) : i / (own.length - 1) })
  }
  return r.names.map((_, j) => ({ x: at[j], y: rows[j] / deep, group: 0 }))
}
export const arcName = (r: Arrows, a: Arc) => `${r.names[a.from]} ${a.sure ? '→' : '–'} ${r.names[a.to]}`
export function arrowsSection(r: Arrows, t: T): Section {
  const [strong, weak] = [r.arcs.filter((a) => a.strength >= 0.85), r.arcs.filter((a) => a.strength < 0.5)]
  const open = r.arcs.filter((a) => !a.sure)
  const numbers = r.kind === 'numbers'
  const graph: GraphPlot = {
    title: t('A rede: a seta vai de quem vem antes para quem vem depois', 'The network: the arrow goes from what comes first to what comes after'), directed: true, top: 1,
    nodes: r.names.map((name, j) => ({ name, ...places(r)[j] })), edges: r.arcs.map((a) => ({ a: a.from, b: a.to, v: Math.max(a.strength, 0.05), arrow: a.sure })),
  }
  return {
    id: 'arrows', group: 'data', title: t(`Rede de causas: ${r.names.length} variáveis`, `Network of causes: ${r.names.length} variables`),
    lead: `${t('Procura, sem você desenhar nada, o esquema de setas que melhor resume como as variáveis dependem umas das outras.', 'Looks for the scheme of arrows that best sums up how the variables depend on each other, without you drawing anything.')} ${cases(r.n, r.excluded, t)}`,
    graphs: [graph],
    criteria: [
      from('heckerman1995', t('Cada desenho recebe uma nota: quanto explica os dados, menos um preço por seta (BIC). O Mandu põe, tira e vira setas enquanto a nota melhora.', 'Each drawing receives a score: how much it explains the data, minus a price per arrow (BIC). Mandu adds, removes and turns arrows while the score improves.')),
      from('scutari2010', t(`Força: em quantas de ${r.samples} reamostragens a ligação aparece. Acima de 85% é firme; abaixo de 50%, não a interprete.`, `Strength: in how many of ${r.samples} resamples the link appears. Above 85% it is firm; below 50%, do not interpret it.`)),
    ],
    tables: [
      { title: t('Que ligações apareceram?', 'Which links appeared?'), corner: t('Ligação', 'Link'), columns: [t('Força', 'Strength'), t('Com este sentido', 'In this direction'), ...(numbers ? [t('Efeito padronizado', 'Standardized effect')] : [])], rows: r.arcs.map((a) => ({ head: arcName(r, a), cells: [{ v: percent(a.strength, t), strong: a.strength >= 0.85, status: a.strength >= 0.85 ? 'ok' as const : a.strength >= 0.5 ? 'warn' as const : 'bad' as const }, { v: percent(a.direction, t) }, ...(numbers ? [{ v: a.b ?? null, digits: 2 }] : [])] })), note: t('Seta (→): o sentido vem dos dados ou do que você indicou. Traço (–): os dois sentidos explicam os dados igualmente bem, e só a teoria decide.', 'Arrow (→): the direction comes from the data or from what you indicated. Dash (–): both directions explain the data equally well, and only theory decides.') },
      ...(r.others.length ? [{ title: t('Ligações que ficaram de fora por pouco', 'Links that were narrowly left out'), corner: t('Ligação', 'Link'), columns: [t('Força', 'Strength')], rows: r.others.map((a) => ({ head: `${r.names[a.a]} – ${r.names[a.b]}`, cells: [{ v: percent(a.strength, t) }] })), detail: true }] : []),
      ...(r.r2 && r.r2.some((v) => v !== null) ? [{ title: t('Quanto de cada variável as setas explicam?', 'How much of each variable do the arrows explain?'), corner: t('Variável', 'Variable'), columns: [t('Recebe setas de', 'Receives arrows from'), t('Parte explicada', 'Share explained')], rows: r.names.flatMap((name, j) => (r.r2![j] === null ? [] : [{ head: name, cells: [{ v: r.parents[j].map((i) => r.names[i]).join(', ') }, { v: percent(r.r2![j]!, t) }] }])) }] : []),
      ...(r.tables ?? []).slice(0, 12).map((x) => ({
        title: t(`${r.names[x.to]}, conforme ${r.parents[x.to].map((i) => r.names[i]).join(' e ')}`, `${r.names[x.to]}, by ${r.parents[x.to].map((i) => r.names[i]).join(' and ')}`), corner: r.parents[x.to].map((i) => r.names[i]).join('; '), columns: [...r.levels[x.to]!, t('Casos', 'Cases')], detail: true,
        rows: x.rows.slice(0, 40).map((row) => ({ head: row.given.map((g, i) => named(r.names[r.parents[x.to][i]], r.levels[r.parents[x.to][i]]![g])).join('; '), cells: [...row.p.map((v) => ({ v: percent(v, t) })), { v: row.n, digits: 0 }] })), ...(x.rows.length > 40 ? { note: t('Aparecem as 40 primeiras combinações.', 'The first 40 combinations are shown.') } : {}),
      })),
    ],
    advice: [
      !r.arcs.length ? t('Nenhuma ligação melhorou a nota: nestes dados, as variáveis parecem não depender umas das outras.', 'No link improved the score: in these data, the variables do not seem to depend on each other.') : strong.length ? t(`Ligações firmes: ${strong.slice(0, 6).map((a) => arcName(r, a)).join('; ')}${strong.length > 6 ? ` e mais ${strong.length - 6}` : ''}.`, `Firm links: ${strong.slice(0, 6).map((a) => arcName(r, a)).join('; ')}${strong.length > 6 ? ` and ${strong.length - 6} more` : ''}.`) : t('Nenhuma ligação passou de 85% das reamostragens. Trate o desenho como rascunho.', 'No link passed 85% of the resamples. Treat the drawing as a draft.'),
      open.length ? t(`Em ${open.length} ${open.length > 1 ? 'ligações' : 'ligação'} os dados não dizem o sentido. Se você sabe o que vem antes, indique-o na janela e refaça.`, `In ${open.length} ${open.length > 1 ? 'links' : 'link'} the data do not tell the direction. If you know what comes first, indicate it in the window and redo it.`) : '',
      weak.length ? t(`Não interprete: ${weak.map((a) => arcName(r, a)).join('; ')}. Aparecem em menos da metade das reamostragens.`, `Do not interpret: ${weak.map((a) => arcName(r, a)).join('; ')}. They appear in fewer than half of the resamples.`) : '',
      r.cut.length ? t(`${r.cut.join(', ')} ${r.cut.length > 1 ? 'foram divididas' : 'foi dividida'} em três faixas de tamanho parecido, porque há categorias entre as variáveis.`, `${r.cut.join(', ')} ${r.cut.length > 1 ? 'were divided' : 'was divided'} into three ranges of similar size, because there are categories among the variables.`) : '',
      t('O desenho sugere hipóteses, e não prova causas: algo que não está na planilha pode ligar duas variáveis que não têm nada a ver uma com a outra.', 'The drawing suggests hypotheses and does not prove causes: something that is not in the spreadsheet may link two variables that have nothing to do with each other.'),
    ].filter(Boolean),
  }
}
export function arrowsScript(r: Arrows, t: T, all: string): string {
  const q = r.names.map((n) => text2r(n))
  const middle = r.names.filter((n) => !r.first.includes(n) && !r.last.includes(n))
  const tiers = [r.first, middle, r.last].filter((v) => v.length)
  const kind = r.kind === 'numbers'
  return `# ${t('Rede bayesiana; requer', 'Bayesian network; requires')} install.packages("bnlearn")
if (requireNamespace("bnlearn", quietly = TRUE)) local({
d <- as.data.frame(na.omit(${all}[c(${q.join(', ')})]))
${kind ? 'd[] <- lapply(d, as.numeric)' : `${r.cut.length ? `for (v in ${list2r(r.cut)}) { s <- sort(d[[v]]); n <- length(s); d[[v]] <- cut(d[[v]], c(-Inf, s[floor(n / 3) + 1], s[floor(2 * n / 3) + 1], Inf), right = FALSE) }\n` : ''}d[] <- lapply(d, function(v) droplevels(factor(v)))`}
${tiers.length > 1 ? `antes <- bnlearn::tiers2blacklist(list(${tiers.map(list2r).join(', ')}))\n` : ''}m <- bnlearn::hc(d, score = "${kind ? 'bic-g' : 'bic'}"${tiers.length > 1 ? ', blacklist = antes' : ''})
print(m); print(bnlearn::score(m, d, type = "${kind ? 'bic-g' : 'bic'}")) # ${num(r.score, t)}
set.seed(${r.seed})
print(bnlearn::boot.strength(d, R = ${r.samples}, algorithm = "hc"${tiers.length > 1 ? ', algorithm.args = list(blacklist = antes)' : ''}))
print(bnlearn::bn.fit(m, d))
})
`
}
