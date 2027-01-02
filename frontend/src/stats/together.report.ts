import type { T } from '../i18n.ts'
import type { ScatterPlot, Section, Table } from '../report/types.ts'
import { list2r } from './columns.ts'
import { span } from './compare.report.ts'
import { coef, from, mark, num, percent, pvalue } from './text.ts'
import { pText } from './timeline.report.ts'
import type { Vec } from './together.ts'

type Model = NonNullable<Vec['model']>
/** Aproxima-se do caminho, afasta-se dele ou não reage. */
export const turns = (x: Model['pulls'][number]): 'back' | 'away' | 'still' => (x.p >= 0.05 ? 'still' : x.share > 0 ? 'back' : 'away')
/** A equação da ligação, com a série de mesma posição de um lado. */
export function pathText(r: Vec, j: number, t: T): string {
  const l = r.model!.links[j]
  const put = (name: string) => (r.log ? `log(${name})` : name)
  const free = l.terms.filter((x, i) => i !== j && x.p !== null)
  return `${put(l.terms[j].name)} = ${num(-l.constant, t, 3)}${free.map((x) => ` ${x.b > 0 ? '−' : '+'} ${num(Math.abs(x.b), t, 3)} × ${put(x.name)}`).join('')}`
}
const line = (v: number[]): [number, number][] => v.map((x, i) => [i + 1, x])

export function togetherSection(r: Vec, t: T): Section {
  const m = r.model
  const k = r.names.length
  const all = r.names.join(', ')
  const many = r.rank > 1
  const base = { id: 'series', group: 'data', title: t(`Séries que andam juntas: ${all}`, `Series that move together: ${all}`) } as const
  const back = t(`${r.lags} ${r.lags > 1 ? 'momentos' : 'momento'}`, `${r.lags} ${r.lags > 1 ? 'moments' : 'moment'}`)
  const calm = r.levels.filter((x) => x.kpss.p >= 0.05).map((x) => x.name)
  const dirty = m?.left.filter((x) => x.p < 0.05) ?? []
  const label = (i: number) => (i ? t(`No máximo ${i}`, `At most ${i}`) : t('Nenhuma', 'None'))
  const trace: Table = {
    title: t('Elas dividem um caminho?', 'Do they share a path?'), corner: t('Ligações supostas', 'Supposed links'), columns: [t('Traço', 'Trace'), pvalue(t), t('Leitura', 'Reading')],
    rows: r.trace.map((x, i) => ({ head: label(i), cells: [{ v: x.stat, digits: 2 }, { v: x.p, p: true, strong: x.p < 0.05 }, { v: i < r.found ? t('há mais que isso', 'there are more') : i === r.found ? t('basta', 'enough') : '–' }] })),
    note: t(`Lê-se de cima para baixo e para no primeiro valor-p de 0,05 ou mais. Aqui: ${r.found === k ? `${k}, o mesmo que o número de séries` : r.found ? `${r.found} ${r.found === 1 ? 'ligação' : 'ligações'}` : 'nenhuma ligação'}.`, `Read from top to bottom and stop at the first p-value of 0.05 or more. Here: ${r.found === k ? `${k}, the same as the number of series` : r.found ? `${r.found} ${r.found === 1 ? 'link' : 'links'}` : 'no link'}.`),
  }
  const levels: Table = {
    title: t('As séries têm um nível estável?', 'Do the series have a stable level?'), corner: t('Série', 'Series'), columns: [t('KPSS (valor-p)', 'KPSS (p-value)'), t('Leitura', 'Reading'), ...(m ? [t('Sobrou padrão? (Ljung-Box, valor-p)', 'Was a pattern left? (Ljung-Box, p-value)')] : [])],
    rows: r.levels.map((x, i) => ({ head: x.name, cells: [{ v: pText(x.kpss, t) }, { v: x.kpss.p < 0.05 ? t('muda de nível', 'changes level') : t('nível estável', 'stable level') }, ...(m ? [{ v: m.left[i].p, p: true, status: mark(m.left[i].p >= 0.05) }] : [])] })),
  }
  const lags: Table = { title: t('Quantos momentos olhar para trás?', 'How many moments to look back?'), corner: t('Momentos', 'Moments'), columns: ['AIC'], detail: true, rows: r.choice.map((x) => ({ head: String(x.lags), cells: [{ v: x.aic, digits: 3, strong: x.lags === r.lags }] })) }
  const criteria = [
    from('johansen1991', t('Duas séries dividem um caminho quando podem se afastar por um tempo, mas a distância entre elas não cresce para sempre. No teste do traço, valor-p abaixo de 0,05 na primeira linha indica que há ao menos uma ligação.', 'Two series share a path when they may part for a while, but the distance between them does not grow forever. In the trace test, a p-value below 0.05 in the first row indicates at least one link.')),
    from('engle1987', t('Se há um caminho comum, alguma série precisa voltar a ele. A velocidade da volta mostra qual delas se ajusta à outra.', 'If there is a common path, some series must return to it. The speed of the return shows which one adjusts to the other.')),
  ]
  const lead = t(`Vê se as séries podem se afastar por um tempo e voltar a andar juntas, olhando até ${back} para trás. ${r.log ? 'A conta usou o logaritmo dos valores. ' : ''}${r.n} momentos.`, `Sees whether the series can part for a while and then move together again, looking up to ${back} back. ${r.log ? 'The calculation used the logarithm of the values. ' : ''}${r.n} moments.`)
  const steady = calm.length && r.found < k ? [t(`${calm.join(', ')} já ${calm.length > 1 ? 'têm' : 'tem'} nível estável. Esta análise é para séries que mudam de nível.`, `${calm.join(', ')} already ${calm.length > 1 ? 'have' : 'has'} a stable level. This analysis is for series that change level.`)] : []
  const few = r.n < 50 ? [t(`São só ${r.n} momentos. O teste fica confiante demais em séries curtas: trate a ligação como indício.`, `There are only ${r.n} moments. The test becomes overconfident in short series: treat the link as a hint.`)] : []
  if (!m) {
    const from100 = r.values.every((y) => y.every((v) => v > 0)) ? r.values.map((y) => y.map((v) => (100 * v) / y[0])) : null
    return {
      ...base, lead, criteria, tables: [trace, levels, lags],
      scatters: from100 ? [{ title: t('As séries, começando todas em 100', 'The series, all starting at 100'), x: t('Momento', 'Moment'), y: t('Primeiro momento = 100', 'First moment = 100'), points: [], distinct: true, lines: r.names.map((name, i) => ({ name, points: line(from100[i]) })), xRange: [1, r.n], yRange: span(from100.flat()) }] : [],
      advice: r.found === k
        ? [t('As séries já têm, cada uma, um nível estável: não há um caminho comum a procurar. Use “Se uma série ajuda a prever outra (VAR)”, com os valores como estão.', 'Each series already has a stable level: there is no common path to look for. Use “Whether one series helps predict another (VAR)”, with the values as they are.'), ...few]
        : [t('Não há sinal de um caminho comum. Mesmo que subam juntas nos gráficos, o teste não viu nada que as traga de volta quando se afastam.', 'There is no sign of a common path. Even if they rise together in the charts, the test saw nothing that brings them back when they part.'), t('Use “Se uma série ajuda a prever outra (VAR)”, que olha as mudanças de um momento ao outro.', 'Use “Whether one series helps predict another (VAR)”, which looks at the changes from one moment to the next.'), ...steady, ...few],
    }
  }
  const which = (j: number) => (many ? t(`Ligação ${j + 1}: `, `Link ${j + 1}: `) : '')
  const one = r.log ? '1%' : '1'
  const links: Table = {
    title: t('Como elas se acompanham?', 'How do they follow each other?'), corner: t('No caminho comum', 'On the common path'), columns: [many ? t('Muda junto', 'Moves along') : t(`${r.names[0]} muda`, `${r.names[0]} moves`), t('Erro-padrão', 'Standard error'), pvalue(t)],
    rows: m.links.flatMap((l, j) => l.terms.flatMap((x) => (x.p === null ? [] : [{ head: `${which(j)}${t(`quando ${x.name} sobe ${one}`, `when ${x.name} rises ${one}`)}${many ? `, ${r.names[j]}` : ''}`, cells: [{ ...coef(-x.b), strong: x.p < 0.05 }, coef(x.se!), { v: x.p, p: true }] }]))),
    note: `${many ? t('Caminhos', 'Paths') : t('Caminho', 'Path')}: ${m.links.map((_, j) => pathText(r, j, t)).join('; ')}.${r.log ? ` ${t('Os pesos são em porcentagem.', 'The weights are percentages.')}` : ''}`,
  }
  const reads = { back: t('volta ao caminho', 'returns to the path'), away: t('se afasta mais', 'moves further away'), still: t('sem sinal de volta', 'no sign of return') }
  const pulls: Table = {
    title: t('Quem volta quando elas se afastam?', 'Who returns when they part?'), corner: t('Série', 'Series'), columns: [t('Velocidade', 'Speed'), t('Erro-padrão', 'Standard error'), pvalue(t), ...(many ? [] : [t('Fecha por momento', 'Closes per moment')]), t('Leitura', 'Reading')],
    rows: m.pulls.map((x) => ({ head: `${which(x.link)}${x.name}`, cells: [{ ...coef(x.b), strong: x.p < 0.05 }, coef(x.se), { v: x.p, p: true }, ...(many ? [] : [{ v: percent(x.share, t, 1) }]), { v: reads[turns(x)] }] })),
    note: many ? t('Com mais de uma ligação, as voltas se somam. Leia o sentido de cada uma, e não o tamanho.', 'With more than one link, the returns add up. Read the direction of each one, not the size.') : t('Fecha por momento: a parte da distância que a série desfaz de um momento para o outro. Negativo: ela aumenta a distância.', 'Closes per moment: the share of the distance that the series undoes from one moment to the next. Negative: it increases the distance.'),
  }
  const ahead: Table = { title: t('O que esperar adiante?', 'What to expect ahead?'), corner: t('Momento', 'Moment'), columns: r.names, rows: m.forecast[0].values.map((_, h) => ({ head: `+${h + 1}`, cells: m.forecast.map((x) => ({ v: `${num(x.values[h].value, t, 2)} (${num(x.values[h].low, t, 2)} ${t('a', 'to')} ${num(x.values[h].high, t, 2)})` })) })), note: t('Entre parênteses, a faixa de 95%.', 'In parentheses, the 95% range.') }
  const short: Table = { title: t('Coeficientes de curto prazo', 'Short-run coefficients'), corner: t('Equação e termo', 'Equation and term'), columns: [t('Peso', 'Weight'), t('Erro-padrão', 'Standard error'), pvalue(t)], detail: true, rows: m.short.flatMap((e) => e.terms.map((x) => ({ head: `${e.name} ← ${x.name ? t(`mudança de ${x.name}, ${x.lag} antes`, `change in ${x.name}, ${x.lag} before`) : t('constante', 'constant')}`, cells: [coef(x.b), coef(x.se), { v: x.p, p: true }] }))), note: m.short.map((e) => `${e.name}: R² = ${num(e.r2, t, 3)}`).join('; ') + '.' }
  const plots: ScatterPlot[] = [
    ...(many ? [] : [{ title: t(`${r.names[0]} e o caminho comum`, `${r.names[0]} and the common path`), x: t('Momento', 'Moment'), y: r.names[0], points: [], distinct: true, lines: [{ name: r.names[0], points: line(r.values[0]) }, { name: k > 2 ? t('Onde as outras indicam que estaria', 'Where the others indicate it would be') : t(`Onde ${r.names[1]} indica que estaria`, `Where ${r.names[1]} indicates it would be`), points: line(m.path) }], xRange: [1, r.n] as [number, number], yRange: span([...r.values[0], ...m.path]) }]),
    ...m.gap.map((g, j) => ({ title: `${which(j)}${t('distância até o caminho comum', 'distance to the common path')}`.replace(/^./, (c) => c.toUpperCase()), x: t('Momento', 'Moment'), y: r.log ? t('Distância (logaritmo)', 'Distance (logarithm)') : t('Distância', 'Distance'), points: [], distinct: true, zero: true, lines: [{ name: t('Distância', 'Distance'), points: line(g) }], xRange: [1, r.n] as [number, number], yRange: span([0, ...g]) })),
  ]
  const last = m.gap[0].at(-1)!
  const far = r.log ? percent(Math.abs(Math.exp(last) - 1), t, 1) : num(Math.abs(last), t, 2)
  const kinds = (w: 'back' | 'away') => [...new Set(m.pulls.filter((x) => turns(x) === w).map((x) => x.name))]
  const [home, away] = [kinds('back'), kinds('away').filter((n) => !kinds('back').includes(n))]
  const main = m.links[0].terms.find((x) => x.p !== null)!
  return {
    ...base, lead, criteria, tables: [trace, links, pulls, ahead, levels, lags, short], scatters: plots,
    advice: [
      r.found === r.rank ? t(`As séries dividem ${many ? `${r.rank} caminhos` : 'um caminho'}: podem se afastar por um tempo, mas voltam a andar juntas.`, `The series share ${many ? `${r.rank} paths` : 'a path'}: they may part for a while, but they move together again.`) : t(`Você pediu ${r.rank} ${many ? 'ligações' : 'ligação'}, e o teste aponta ${r.found === k ? 'séries já estáveis' : r.found || 'nenhuma'}. Leia o resto com cuidado.`, `You asked for ${r.rank} ${many ? 'links' : 'link'}, and the test points to ${r.found === k ? 'series that are already stable' : r.found || 'none'}. Read the rest with care.`),
      ...(k === 2 && main.p! < 0.05 ? [t(`Quando ${main.name} sobe ${one}, ${r.names[0]} ${main.b < 0 ? 'sobe' : 'desce'} ${num(Math.abs(main.b), t, 2)}${r.log ? '%' : ''} no caminho comum.`, `When ${main.name} rises ${one}, ${r.names[0]} ${main.b < 0 ? 'rises' : 'falls'} ${num(Math.abs(main.b), t, 2)}${r.log ? '%' : ''} on the common path.`)] : []),
      home.length ? t(`Quando elas se afastam, quem volta é ${home.join(t(' e ', ' and '))}.`, `When they part, the one that returns is ${home.join(t(' e ', ' and '))}.`) : t('O teste acha a ligação, mas não fica claro qual série volta. Mais momentos ajudam a separar.', 'The test finds the link, but it is not clear which series returns. More moments help to tell.'),
      ...(away.length ? [t(`${away.join(', ')} ${away.length > 1 ? 'se movem' : 'se move'} para longe do caminho. Confira se ${away.length > 1 ? 'essas séries combinam' : 'essa série combina'} com as outras.`, `${away.join(', ')} ${away.length > 1 ? 'move' : 'moves'} away from the path. Check whether ${away.length > 1 ? 'these series fit' : 'this series fits'} with the others.`)] : []),
      ...(many ? [] : [t(`No último momento, ${r.names[0]} está ${far} ${last < 0 ? 'abaixo' : 'acima'} do caminho.`, `At the last moment, ${r.names[0]} is ${far} ${last < 0 ? 'below' : 'above'} the path.`)]),
      ...steady,
      ...(dirty.length ? [t(`Sobrou padrão em ${dirty.map((x) => x.name).join(', ')}. Experimente olhar mais momentos para trás.`, `A pattern was left in ${dirty.map((x) => x.name).join(', ')}. Try looking more moments back.`)] : []),
      ...few,
      t('Andar junto não é ser a causa: outra coisa pode mover todas.', 'Moving together is not being the cause: something else may move them all.'),
    ],
  }
}
export function togetherScript(r: Vec, t: T, all: string): string {
  const rank = r.model ? r.rank : 0
  return `# ${t('Modelo de correção de erros (VEC), pelo método de Johansen; requer', 'Vector error correction model (VEC), by the method of Johansen; requires')} install.packages("urca")
d <- na.omit(${all}[${list2r(r.names)}])
y <- ${r.log ? 'log(as.matrix(d))' : 'as.matrix(d)'}
if (requireNamespace("urca", quietly = TRUE)) {
  m <- urca::ca.jo(y, type = "trace", ecdet = "${r.drift ? 'none' : 'const'}", K = ${Math.max(2, r.lags)}, spec = "transitory")${r.lags < 2 ? ` # ${t('o urca olha ao menos 2 momentos para trás; no Mandu foi 1', 'urca looks at least 2 moments back; in Mandu it was 1')}` : ''}
  print(urca::summary(m))
${r.drift ? `  # ${t('Limites de 5% para séries que crescem ou caem (Osterwald-Lenum, 1992). Os que o urca mostra são para séries sem crescimento.', '5% limits for series that grow or fall (Osterwald-Lenum, 1992). The ones urca shows are for series without growth.')}
  print(data.frame(${t('traco', 'trace')} = m@teststat, ${t('limite', 'limit')} = c(3.76, 15.41, 29.68, 47.21, 68.52)[1:ncol(y)]))
` : ''}${rank ? `  v <- urca::cajorls(m, r = ${rank})
  print(v$beta); print(summary(v$rlm)) # ${t('ect: a velocidade da volta', 'ect: the speed of the return')}
` : ''}}
`
}
