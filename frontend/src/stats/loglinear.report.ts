import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { list2r } from './columns.ts'
import type { Loglinear, Term } from './loglinear.ts'
import { cases, freedom, from, mark, num, percent, pvalue } from './text.ts'

export const termName = (r: Loglinear, term: Term) => term.map((i) => r.names[i]).join(' × ')
/** Resíduo a partir do qual a combinação foge do modelo. */
export const ODD_CELL = 2

export function loglinearSection(r: Loglinear, t: T): Section {
  const f = r.final
  const full = f.df === 0
  const fine = f.p >= 0.05
  const alone = r.names.filter((_, i) => !r.links.some((l) => l.term.includes(i)))
  const top = Math.max(1, ...r.links.map((l) => l.term.length))
  const odd = r.cells.filter((c) => Math.abs(c.residual) >= ODD_CELL).sort((a, b) => Math.abs(b.residual) - Math.abs(a.residual))
  const cell = (c: Loglinear['cells'][number]) => c.at.map((v, i) => `${r.names[i]}: ${r.levels[i][v]}`).join('; ')
  const shown = r.cells.length <= 64 ? r.cells : [...r.cells].sort((a, b) => Math.abs(b.residual) - Math.abs(a.residual)).slice(0, 64)
  return {
    id: 'loglinear', group: 'data', title: t(`Ligações entre categorias: ${r.names.join(', ')}`, `Links between categories: ${r.names.join(', ')}`),
    lead: `${t(`Olha ${r.names.length} colunas de categorias de uma vez e diz quais estão ligadas, já descontando as outras.`, `Looks at ${r.names.length} columns of categories at once and tells which are linked, already discounting the others.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      from('agresti2013', t('Modelo log-linear hierárquico: explica quantos casos há em cada combinação pelas ligações entre as colunas.', 'Hierarchical log-linear model: explains how many cases there are in each combination by the links between the columns.')),
      ...(r.search ? [{ text: t('Começa com todas as ligações e tira, uma por vez, a que menos falta faz (valor-p acima de 0,05), das maiores para as menores.', 'Starts with all the links and removes, one at a time, the least needed one (p-value above 0.05), from the largest to the smallest.'), source: '' }] : []),
      { text: t('Ajuste: aqui, valor-p alto é bom. Quer dizer que o modelo reproduz bem as contagens.', 'Fit: here, a high p-value is good. It means that the model reproduces the counts well.'), source: '' },
    ],
    tables: [
      ...(r.links.length ? [{
        title: t('Que ligações fazem falta?', 'Which links are needed?'), corner: t('Ligação', 'Link'), columns: [t('Perda sem ela (G²)', 'Loss without it (G²)'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)],
        rows: r.links.map((l) => ({ head: termName(r, l.term), cells: l.p === undefined ? [{ v: t('parte de uma maior', 'part of a larger one') }, { v: null }, { v: null }] : [{ v: l.g2!, digits: 2 }, { v: l.df!, digits: 0 }, { v: l.p, p: true, strong: l.p < 0.05 }] })),
        note: t('Uma ligação de três colunas quer dizer que a relação entre duas delas muda conforme a terceira.', 'A link of three columns means that the relationship between two of them changes with the third.'),
      }] : []),
      ...(r.odds.length ? [{ title: t('De que tamanho é cada ligação?', 'How large is each link?'), corner: t('Par', 'Pair'), columns: [t('Razão de chances', 'Odds ratio')], rows: r.odds.map((o) => ({ head: t(`${r.names[o.a]}: ${r.levels[o.a][1]} e ${r.names[o.b]}: ${r.levels[o.b][1]}`, `${r.names[o.a]}: ${r.levels[o.a][1]} and ${r.names[o.b]}: ${r.levels[o.b][1]}`), cells: [{ v: o.value, digits: 2 }] })), note: t('Quantas vezes aumenta a chance de uma resposta quando a outra está presente, com as demais colunas iguais. 1 é nenhuma ligação.', 'How many times the odds of one answer rise when the other is present, with the other columns equal. 1 is no link.') }] : []),
      { title: t('O modelo reproduz as contagens?', 'Does the model reproduce the counts?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)], rows: [{ head: t('Razão de verossimilhança (G²)', 'Likelihood ratio (G²)'), cells: [{ v: f.g2, digits: 2 }, { v: f.df, digits: 0 }, { v: full ? null : f.p, p: true, ...(full ? {} : { status: mark(fine) }) }] }, { head: t('Qui-quadrado de Pearson', "Pearson's chi-square"), cells: [{ v: f.x2, digits: 2 }, { v: f.df, digits: 0 }, { v: null }] }], ...(full ? { note: t('O modelo tem todas as ligações possíveis: ele repete a tabela, e não há ajuste a testar.', 'The model has every possible link: it repeats the table, and there is no fit to test.') } : {}) },
      { title: t('Até quantas colunas se combinam?', 'How many columns combine?'), corner: t('Ligações de', 'Links of'), detail: true, columns: [t('Perda sem elas (G²)', 'Loss without them (G²)'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)], rows: r.orders.map((o) => ({ head: o.order === 1 ? t('1 coluna', '1 column') : t(`${o.order} colunas`, `${o.order} columns`), cells: [{ v: o.lost, digits: 2 }, { v: o.lostDf, digits: 0 }, { v: o.lostP, p: true, strong: o.lostP < 0.05 }] })) },
      ...(r.removed.length ? [{ title: t('O que saiu, na ordem', 'What was removed, in order'), corner: t('Ligação', 'Link'), detail: true, columns: ['G²', t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)], rows: r.removed.map((x) => ({ head: termName(r, x.term), cells: [{ v: x.g2, digits: 2 }, { v: x.df, digits: 0 }, { v: x.p, p: true }] })) }] : []),
      { title: t(shown.length < r.cells.length ? 'As 64 combinações que mais fogem do modelo' : 'Cada combinação: o que há e o que o modelo espera', shown.length < r.cells.length ? 'The 64 combinations that stray most from the model' : 'Each combination: what there is and what the model expects'), corner: t('Combinação', 'Combination'), detail: true, columns: [t('Casos', 'Cases'), t('Esperados', 'Expected'), t('Resíduo', 'Residual')], rows: shown.map((c) => ({ head: cell(c), cells: [{ v: c.observed, digits: 0 }, { v: c.expected, digits: 1 }, { v: c.residual, digits: 2, strong: Math.abs(c.residual) >= ODD_CELL }] })), note: t('Em negrito, resíduo de 2 ou mais: o modelo erra nesta combinação.', 'In bold, a residual of 2 or more: the model misses in this combination.') },
    ],
    advice: [
      !r.links.length ? t('Nenhuma ligação faz falta: as colunas são independentes.', 'No link is needed: the columns are independent.')
        : top > 2 ? t(`Há ligação de ${top} colunas: ${r.links.filter((l) => l.term.length === top).map((l) => termName(r, l.term)).join('; ')}. Não leia os pares sozinhos: a relação de um par muda conforme a outra coluna.`, `There is a link of ${top} columns: ${r.links.filter((l) => l.term.length === top).map((l) => termName(r, l.term)).join('; ')}. Do not read the pairs alone: the relationship of a pair changes with the other column.`)
          : t(`Ficaram só ligações em pares: ${r.links.map((l) => termName(r, l.term)).join('; ')}. Cada uma vale do mesmo jeito, quaisquer que sejam as outras respostas.`, `Only links in pairs remained: ${r.links.map((l) => termName(r, l.term)).join('; ')}. Each one holds in the same way, whatever the other answers.`),
      ...(alone.length && r.links.length ? [t(`${alone.join(', ')} não se ${alone.length === 1 ? 'liga' : 'ligam'} a nenhuma outra.`, `${alone.join(', ')} ${alone.length === 1 ? 'is' : 'are'} not linked to any other.`)] : []),
      ...(full ? [] : [fine ? t(`O modelo reproduz bem as contagens (G² de ${num(f.g2, t)}, ${freedom(f.df, t)}).`, `The model reproduces the counts well (G² of ${num(f.g2, t)}, ${freedom(f.df, t)}).`) : t(`O modelo não reproduz bem as contagens${odd.length ? `; a pior combinação é ${cell(odd[0])}` : ''}. Falta alguma ligação.`, `The model does not reproduce the counts well${odd.length ? `; the worst combination is ${cell(odd[0])}` : ''}. Some link is missing.`)]),
      ...(r.small > 0.2 ? [t(`${percent(r.small, t)} das combinações esperam menos de 5 casos. Os valores-p ficam imprecisos: junte respostas ou use menos colunas.`, `${percent(r.small, t)} of the combinations expect fewer than 5 cases. The p-values become imprecise: merge answers or use fewer columns.`)] : []),
    ],
  }
}
export function loglinearScript(r: Loglinear, t: T, all: string): string {
  const margins = `list(${r.final.terms.map((m) => `c(${m.map((i) => i + 1).join(', ')})`).join(', ')})`
  return `# ${t('Modelo log-linear', 'Log-linear model')}
d <- na.omit(${all}[${list2r(r.names)}])
d[] <- lapply(d, factor)
tabela <- table(d)
m <- loglin(tabela, ${margins}, fit = TRUE, print = FALSE, eps = 1e-8, iter = 1000)
print(c(G2 = m$lrt, X2 = m$pearson, gl = m$df, p = pchisq(m$lrt, m$df, lower.tail = FALSE)))
print(ftable(round(m$fit, 1)))
`
}
