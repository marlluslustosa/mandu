import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import type { Change } from './change.ts'
import { list2r, text2r } from './columns.ts'
import { cases, freedom, from, known, num, percent, pvalue } from './text.ts'

/** Com poucos casos trocando de resposta, vale o teste exato. */
export const FEW_MOVES = 25
export const changeP = (r: Change) => (r.exact !== undefined && r.moved < FEW_MOVES ? r.exact : r.p)

export function changeSection(r: Change, t: T): Section {
  const two = r.levels.length === 2
  const p = changeP(r)
  const real = p < 0.05
  const [no, yes] = r.levels
  const s = r.shift
  const [gain, loss] = [r.counts[0][1], r.counts[1][0]]
  const swaps = r.levels.flatMap((a, i) => r.levels.map((b, j) => ({ a, b, i, j, n: r.counts[i][j] }))).filter((x) => x.i !== x.j && x.n).sort((a, b) => b.n - a.n)
  return {
    id: 'change', group: 'data', title: t(`Mudança de resposta: ${r.before} → ${r.after}`, `Change of answer: ${r.before} → ${r.after}`),
    lead: `${t(`Compara a resposta de cada pessoa em ${r.before} com a dela mesma em ${r.after}.`, `Compares each person’s answer in ${r.before} with their own answer in ${r.after}.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      two ? from('mcnemar1947', t('Teste de McNemar: só quem trocou de resposta conta. Sem mudança real, as trocas nos dois sentidos seriam parecidas.', 'McNemar test: only those who changed their answer count. With no real change, the switches in both directions would be similar.'))
        : from('bowker1948', t('Teste de simetria de Bowker: o McNemar para três ou mais respostas. Compara as trocas de ida e de volta entre cada par de respostas.', 'Bowker symmetry test: McNemar for three or more answers. It compares the switches back and forth between each pair of answers.')),
      ...(two ? [{ text: t(`Com menos de ${FEW_MOVES} trocas, vale o valor-p exato, que não depende de amostra grande.`, `With fewer than ${FEW_MOVES} switches, the exact p-value holds, as it does not depend on a large sample.`), source: '' }] : []),
    ],
    tables: [
      { title: t('Quem mudou e quem ficou igual?', 'Who changed and who stayed the same?'), corner: `${r.before} ↓  ${r.after} →`, columns: [...r.levels, t('Total', 'Total')], rows: r.levels.map((l, i) => ({ head: l, cells: [...r.counts[i].map((v, j) => ({ v, digits: 0, strong: i !== j && v > 0 })), { v: r.counts[i].reduce((a, b) => a + b, 0), digits: 0 }] })), note: t('Em negrito, quem trocou de resposta.', 'In bold, those who changed their answer.') },
      {
        title: t('A mudança é maior que o acaso?', 'Is the change larger than chance?'), corner: t('Teste', 'Test'), columns: [t('Qui-quadrado', 'Chi-square'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)],
        rows: [
          { head: two ? 'McNemar' : 'Bowker', cells: [{ v: r.stat, digits: 2 }, { v: r.df, digits: 0 }, { v: r.p, p: true, strong: p === r.p && real }] },
          ...(r.corrected ? [{ head: t('McNemar com correção de continuidade', 'McNemar with continuity correction'), cells: [{ v: r.corrected.stat, digits: 2 }, { v: 1, digits: 0 }, { v: r.corrected.p, p: true }] }] : []),
          ...(r.exact === undefined ? [] : [{ head: t('McNemar exato', 'Exact McNemar'), cells: [{ v: null }, { v: null }, { v: r.exact, p: true, strong: p === r.exact && real }] }]),
        ],
      },
      ...(s ? [{
        title: t('De que tamanho foi a mudança?', 'How large was the change?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value'), t('IC 95%, de', '95% CI, from'), t('IC 95%, a', '95% CI, to')],
        rows: [
          { head: t(`“${yes}” em ${r.before}`, `“${yes}” in ${r.before}`), cells: [{ v: percent(s.before, t, 1) }, { v: null }, { v: null }] },
          { head: t(`“${yes}” em ${r.after}`, `“${yes}” in ${r.after}`), cells: [{ v: percent(s.after, t, 1) }, { v: null }, { v: null }] },
          { head: t('Diferença, em pontos percentuais', 'Difference, in percentage points'), cells: [{ v: 100 * s.difference, digits: 1, strong: real }, { v: 100 * s.low, digits: 1 }, { v: 100 * s.high, digits: 1 }] },
          ...(r.odds ? [{ head: t('Razão entre as trocas (razão de chances)', 'Ratio between the switches (odds ratio)'), cells: [{ v: r.odds.value, digits: 2 }, { v: known(r.odds.low), digits: 2 }, { v: Number.isFinite(r.odds.high) ? r.odds.high : null, digits: 2 }] }] : []),
        ],
      }] : []),
    ],
    bars: [{ title: t('Quantas pessoas trocaram em cada sentido', 'How many people switched in each direction'), digits: 0, rows: swaps.slice(0, 12).map((x) => ({ name: `${x.a} → ${x.b}`, v: x.n })) }].filter((b) => b.rows.length),
    advice: [
      !r.moved ? t('Ninguém trocou de resposta. Não há mudança para testar.', 'No one changed their answer. There is no change to test.')
        : !two ? real ? t(`As trocas não se compensam (${freedom(r.df, t)}): as respostas mudaram de um momento para o outro. Veja no gráfico os caminhos mais comuns.`, `The switches do not cancel out (${freedom(r.df, t)}): the answers changed from one moment to the other. See the most common paths in the chart.`) : t('As trocas de ida e de volta se compensam. Não há sinal de mudança no conjunto.', 'The switches back and forth cancel out. There is no sign of an overall change.')
          : real ? t(`“${yes}” passou de ${percent(s!.before, t, 1)} para ${percent(s!.after, t, 1)}: ${gain} foram de “${no}” para “${yes}” e ${loss} fizeram o contrário.`, `“${yes}” went from ${percent(s!.before, t, 1)} to ${percent(s!.after, t, 1)}: ${gain} went from “${no}” to “${yes}” and ${loss} did the opposite.`)
            : t(`As trocas quase se compensam: ${gain} em um sentido e ${loss} no outro. Não há sinal de mudança.`, `The switches almost cancel out: ${gain} in one direction and ${loss} in the other. There is no sign of change.`),
      ...(two && r.moved > 0 && r.moved < FEW_MOVES ? [t(`Só ${r.moved} ${r.moved === 1 ? 'pessoa trocou' : 'pessoas trocaram'} de resposta. Use o valor-p exato (${num(r.exact!, t, 3)}).`, `Only ${r.moved} ${r.moved === 1 ? 'person' : 'people'} changed their answer. Use the exact p-value (${num(r.exact!, t, 3)}).`)] : []),
      ...(real ? [t('Sem um grupo de comparação, não dá para saber o que causou a mudança.', 'Without a comparison group, there is no way to know what caused the change.')] : []),
    ],
  }
}
export function changeScript(r: Change, t: T, all: string): string {
  return `# ${t('Mudança nas mesmas pessoas (McNemar)', 'Change in the same people (McNemar)')}
d <- na.omit(${all}[${list2r([r.before, r.after])}])
respostas <- c(${r.levels.map(text2r).join(', ')})
tabela <- table(factor(d[[1]], respostas), factor(d[[2]], respostas)); print(tabela)
print(mcnemar.test(tabela, correct = FALSE))
${r.levels.length === 2 && r.moved ? 'print(mcnemar.test(tabela))\nprint(binom.test(tabela[1, 2], tabela[1, 2] + tabela[2, 1]))\n' : ''}`
}
