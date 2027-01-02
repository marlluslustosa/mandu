import type { T } from '../i18n.ts'
import type { Cell, ScatterPlot, Section } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import type { Synthetic, Trait } from './synthetic.ts'
import { coef, from, mark, num, percent, pvalue } from './text.ts'

/** Os que de fato entram na mistura. */
export const mixed = (r: Synthetic) => r.donors.filter((d) => d.weight >= 0.0005)
/** O sintético acompanhou o real antes da mudança? Vale o erro diante do quanto o real variou e do tamanho dele. */
export function follows(r: Synthetic): boolean {
  const y = r.real.slice(0, r.before)
  const level = y.reduce((s, v) => s + Math.abs(v), 0) / y.length
  return r.error.before <= Math.max(0.25 * (Math.max(...y) - Math.min(...y)), 0.02 * level)
}
export const traitName = (x: Trait, r: Synthetic, t: T) => x.name ?? (x.from === x.to ? t(`${r.outcome} em ${x.from}`, `${r.outcome} in ${x.from}`) : t(`${r.outcome}, de ${x.from} a ${x.to}`, `${r.outcome}, from ${x.from} to ${x.to}`))
/** O menor valor-p que este número de lugares permite. */
export const smallest = (r: Synthetic) => 1 / (r.placebos.length + 1)
/** Lugares mal acompanhados antes confundem o gráfico: ficam de fora dele, e não da conta. */
const clear = (r: Synthetic) => r.placebos.filter((x) => x.before <= 4.5 * r.error.before)
/** Maior mudança do efeito ao tirar um dos lugares da mistura. */
export const swing = (r: Synthetic) => (r.without.length ? [Math.min(...r.without.map((x) => x.mean)), Math.max(...r.without.map((x) => x.mean))] as const : null)
/** Com a data adiantada, a distância que já aparecia, em relação ao efeito. */
export const ahead = (r: Synthetic) => (r.early ? Math.abs(r.early.gap) / Math.abs(r.effect.mean) : 0)

const frame = (values: number[]): [number, number] => { const [lo, hi] = [Math.min(...values), Math.max(...values)]; const pad = (hi - lo) * 0.06 || 1; return [lo - pad, hi + pad] }
const line = (xs: number[], ys: number[]) => xs.map((x, i): [number, number] => [x, ys[i]])

export function syntheticSection(r: Synthetic, t: T): Section {
  const e = r.effect
  const good = follows(r)
  const rare = r.p < 0.05
  const near = !rare && r.p <= 0.1
  const J = r.donors.length
  const used = mixed(r)
  const cross = (r.moments[r.before - 1] + r.since) / 2
  const whole = r.moments.every(Number.isInteger)
  const xRange: [number, number] = [r.moments[0], r.moments.at(-1)!]
  const gaps = r.real.map((v, i) => v - r.made[i])
  const shown = clear(r)
  const k = swing(r)
  const flips = !!k && (k[0] * e.mean < 0 || k[1] * e.mean < 0)
  const left = [r.left.partial && t(`${r.left.partial} sem todos os momentos`, `${r.left.partial} without all the periods`), r.left.bare && t(`${r.left.bare} sem alguma característica`, `${r.left.bare} without some characteristic`), r.left.apart.length && t(`${r.left.apart.join(', ')}, por escolha sua`, `${r.left.apart.join(', ')}, by your choice`)].filter(Boolean).join('; ')
  const order = [{ name: r.place, before: r.error.before, ratio: r.ratio, own: true }, ...r.placebos.map((x) => ({ ...x, own: false }))].sort((a, b) => b.ratio - a.ratio || Number(b.own) - Number(a.own))
  const plots: ScatterPlot[] = [{
    title: t(`${r.place}: o que aconteceu e o que se esperava`, `${r.place}: what happened and what was expected`), x: r.time, y: r.outcome, points: [], whole, cross: { x: cross },
    lines: [{ name: r.place, points: line(r.moments, r.real) }, { name: t(`${r.place} (sintético)`, `${r.place} (synthetic)`), points: line(r.moments, r.made) }], xRange, yRange: frame([...r.real, ...r.made]),
  }, {
    title: t('A distância entre os dois, e a dos outros lugares', 'The distance between the two, and that of the other places'), x: r.time, y: t('Real menos sintético', 'Real minus synthetic'), points: [], whole, zero: true, cross: { x: cross },
    lines: [{ name: r.place, points: line(r.moments, gaps) }, ...shown.map((x, i) => ({ name: i ? '' : t('Os outros, como se a mudança tivesse sido lá', 'The others, as if the change had been there'), faint: true, points: line(r.moments, x.gaps) }))],
    xRange, yRange: frame([0, ...gaps, ...shown.flatMap((x) => x.gaps)]),
  }]
  return {
    id: 'synthetic', group: 'data', title: t(`Controle sintético: ${r.outcome} em ${r.place}`, `Synthetic control: ${r.outcome} in ${r.place}`),
    lead: t(`Mistura outros lugares até obter um que andava como ${r.place} antes de ${r.since}. Depois compara os dois. ${r.before} momentos antes, ${r.moments.length - r.before} depois e ${J} lugares para comparar${left ? `. Ficaram de fora: ${left}` : ''}.`, `Mixes other places until it gets one that moved like ${r.place} before ${r.since}. Then it compares the two. ${r.before} periods before, ${r.moments.length - r.before} after and ${J} places to compare${left ? `. Left out: ${left}` : ''}.`),
    criteria: [
      from('abadie2010', t('O lugar sintético precisa acompanhar o real antes da mudança. Se não acompanha, a distância de depois não quer dizer nada.', 'The synthetic place must follow the real one before the change. If it does not, the distance afterwards means nothing.')),
      from('abadie2010', t('Como há um lugar só, não há margem de erro comum. Finge-se que a mudança foi em cada um dos outros: o efeito só convence se for maior que quase todos esses.', 'As there is only one place, there is no ordinary margin of error. One pretends the change was in each of the others: the effect only convinces if it is larger than almost all of those.')),
      from('abadie2021', t('Os outros lugares não podem ter passado pela mesma mudança, nem ter sentido o efeito dela.', 'The other places cannot have gone through the same change, nor have felt its effect.')),
    ],
    tables: [
      { title: t('A mudança fez diferença?', 'Did the change make a difference?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value')], rows: [
        { head: t('Diferença média depois da mudança', 'Mean difference after the change'), cells: [{ ...coef(e.mean), strong: rare }] },
        { head: t(`Diferença no último momento (${r.moments.at(-1)})`, `Difference in the last period (${r.moments.at(-1)})`), cells: [coef(e.last)] },
        ...(e.share === null ? [] : [{ head: t('Diferença média em relação ao esperado', 'Mean difference relative to what was expected'), cells: [{ v: percent(e.share, t, 1) }] }]),
        { head: t('Erro típico antes da mudança', 'Typical error before the change'), cells: [{ ...coef(r.error.before), status: mark(good) }] },
        ...(r.placebos.length ? [{ head: t('Posição entre todos os lugares', 'Position among all the places'), cells: [{ v: t(`${r.rank}º de ${r.placebos.length + 1}`, `${r.rank} of ${r.placebos.length + 1}`) }] as Cell[] }, { head: pvalue(t), cells: [{ v: r.p, p: true }] as Cell[] }] : []),
      ], note: t('Diferença: o real menos o sintético. Valor-p: a parte dos lugares com resultado tão fora do comum quanto este.', 'Difference: the real one minus the synthetic one. P-value: the share of places with a result as unusual as this one.') },
      { title: t(`De que lugares é feita a mistura?`, `What places is the mixture made of?`), corner: t('Lugar', 'Place'), columns: [t('Peso', 'Weight')], rows: used.map((d) => ({ head: d.name, cells: [{ v: percent(d.weight, t, 1) }] })), note: J > used.length ? t(`${J - used.length} ${J - used.length === 1 ? 'outro lugar ficou' : 'outros lugares ficaram'} com peso zero.`, `${J - used.length} other ${J - used.length === 1 ? 'place' : 'places'} got zero weight.`) : undefined },
      { title: t('Os dois se parecem antes da mudança?', 'Are the two alike before the change?'), corner: t('Antes da mudança', 'Before the change'), columns: [r.place, t('Sintético', 'Synthetic'), t('Média dos outros', 'Mean of the others'), ...(r.covariates.length ? [t('Importância', 'Importance')] : [])], rows: r.traits.map((x) => ({ head: traitName(x, r, t), cells: [coef(x.real), coef(x.made), coef(x.plain), ...(r.covariates.length ? [{ v: percent(x.weight, t, 1) }] : [])] })), note: r.covariates.length ? t('Importância: o peso de cada linha na escolha da mistura. O Mandu procura a que melhor acompanha o resultado antes da mudança.', 'Importance: the weight of each row in the choice of the mixture. Mandu looks for the one that best follows the outcome before the change.') : t('A mistura foi escolhida para acompanhar o resultado em todos os momentos antes da mudança.', 'The mixture was chosen to follow the outcome in all the periods before the change.') },
      ...(r.placebos.length ? [{ title: t('E se fosse em outro lugar?', 'What if it were somewhere else?'), corner: t('Lugar', 'Place'), columns: [t('Erro antes', 'Error before'), t('Distância depois ÷ erro antes', 'Distance after ÷ error before')], rows: order.slice(0, Math.max(10, r.rank)).map((x) => ({ head: x.name, cells: [coef(x.before), x.ratio > 1e4 ? { v: t('mais de 10 mil', 'over 10,000'), strong: x.own } : { v: x.ratio, digits: 2, strong: x.own }] })), note: t(`Em negrito, ${r.place}. ${order.length > Math.max(10, r.rank) ? `Os ${Math.max(10, r.rank)} primeiros de ${order.length}.` : ''}`, `In bold, ${r.place}. ${order.length > Math.max(10, r.rank) ? `The first ${Math.max(10, r.rank)} of ${order.length}.` : ''}`).trim() + (r.placebos.length > shown.length ? t(` Fora do gráfico, por errarem demais antes: ${r.placebos.length - shown.length}. Na conta, entram todos.`, ` Left out of the chart, for missing too much before: ${r.placebos.length - shown.length}. All of them count in the calculation.`) : '') }] : []),
      ...(r.without.length > 0 ? [{ title: t('E se um deles saísse da mistura?', 'What if one of them left the mixture?'), corner: t('Sem este lugar', 'Without this place'), columns: [t('Diferença média depois da mudança', 'Mean difference after the change')], rows: r.without.map((x) => ({ head: x.name, cells: [coef(x.mean)] })) }] : []),
      ...(r.early ? [{ title: t('E se a mudança tivesse vindo antes?', 'What if the change had come earlier?'), corner: t('Data de mentira', 'Made-up date'), columns: [t('Diferença até a data verdadeira', 'Difference until the true date'), t('Erro antes', 'Error before')], rows: [{ head: String(r.early.since), cells: [coef(r.early.gap), coef(r.early.error)] }], note: t('Nada tinha mudado ainda: a diferença deveria ser pequena diante do efeito.', 'Nothing had changed yet: the difference should be small compared with the effect.') }] : []),
      { title: t('Momento a momento', 'Period by period'), corner: r.time, columns: [r.place, t('Sintético', 'Synthetic'), t('Diferença', 'Difference'), t('Média dos outros', 'Mean of the others')], detail: true, rows: r.moments.map((m, i) => ({ head: String(m), cells: [coef(r.real[i]), coef(r.made[i]), coef(gaps[i]), coef(r.plain[i])] })) },
    ],
    scatters: plots,
    advice: [
      !good ? t(`O lugar sintético não acompanha o real antes da mudança. Não interprete a diferença de depois: inclua lugares mais parecidos ou escolha outro método.`, `The synthetic place does not follow the real one before the change. Do not interpret the difference afterwards: include more similar places or choose another method.`)
        : t(`Depois de ${r.since}, ${r.outcome} em ${r.place} ficou, em média, ${num(Math.abs(e.mean), t, Math.abs(e.mean) < 1 ? 3 : 1)} ${e.mean < 0 ? 'abaixo' : 'acima'} do esperado${e.share === null ? '' : ` (${percent(Math.abs(e.share), t)})`}.`, `After ${r.since}, ${r.outcome} in ${r.place} was, on average, ${num(Math.abs(e.mean), t, Math.abs(e.mean) < 1 ? 3 : 1)} ${e.mean < 0 ? 'below' : 'above'} what was expected${e.share === null ? '' : ` (${percent(Math.abs(e.share), t)})`}.`),
      !r.placebos.length ? t('Há poucos lugares para saber se isso seria acaso.', 'There are too few places to know whether this would be chance.')
        : rare ? t('Quase nenhum dos outros lugares mostra algo tão fora do comum: é difícil que seja acaso.', 'Almost none of the other places shows anything so unusual: it is unlikely to be chance.')
          : near ? t(`É um resultado incomum, mas por pouco: ${r.rank - 1} dos outros ${r.placebos.length} lugares ${r.rank === 2 ? 'mostra' : 'mostram'} algo tão grande sem ter havido mudança. Trate como indício.`, `It is an unusual result, but only just: ${r.rank - 1} of the other ${r.placebos.length} places ${r.rank === 2 ? 'shows' : 'show'} something as large without any change. Treat it as a hint.`)
            : t(`Pode ser acaso: ${r.rank - 1} dos outros ${r.placebos.length} lugares ${r.rank === 2 ? 'mostra' : 'mostram'} algo tão grande sem ter havido mudança.`, `It may be chance: ${r.rank - 1} of the other ${r.placebos.length} places ${r.rank === 2 ? 'shows' : 'show'} something as large without any change.`),
      r.placebos.length && smallest(r) > 0.05 ? t(`Com ${r.placebos.length + 1} lugares, o menor valor-p possível é ${num(smallest(r), t, 3)}: nunca ficaria abaixo de 0,05.`, `With ${r.placebos.length + 1} places, the smallest possible p-value is ${num(smallest(r), t, 3)}: it would never fall below 0.05.`) : '',
      flips ? t('O efeito troca de sinal quando se tira um dos lugares da mistura. O resultado depende demais dele.', 'The effect changes sign when one of the places is taken out of the mixture. The result depends too much on it.') : k && good ? r.without.length < 2 ? t(`Sem ${r.without[0].name}, a diferença média seria de ${num(k[0], t, 2)}.`, `Without ${r.without[0].name}, the mean difference would be ${num(k[0], t, 2)}.`) : t(`Tirando um lugar de cada vez, a diferença média fica entre ${num(k[0], t, 2)} e ${num(k[1], t, 2)}.`, `Taking out one place at a time, the mean difference stays between ${num(k[0], t, 2)} and ${num(k[1], t, 2)}.`) : '',
      r.early && good && ahead(r) > 0.5 ? t('Com a data adiantada, já aparecia mais da metade da diferença. O lugar talvez já estivesse mudando por outro motivo.', 'With the date moved earlier, more than half of the difference already appeared. The place may already have been changing for another reason.') : '',
      r.loose ? t('Há outras misturas que acompanham o real igualmente bem, e elas podem dar outro efeito. Use mais momentos de antes ou menos lugares.', 'There are other mixtures that follow the real one equally well, and they may give another effect. Use more periods before or fewer places.') : '',
      t('Confira se nenhum dos lugares da mistura passou por algo parecido. Se passou, tire-o em Lugares que não servem de comparação.', 'Check that none of the places in the mixture went through something similar. If one did, take it out in Places that do not serve as a comparison.'),
    ].filter(Boolean),
  }
}

export function syntheticScript(r: Synthetic, t: T, all: string): string {
  const own = r.covariates.length > 0
  const away = r.left.apart
  const spans = r.traits.filter((x) => !x.name)
  return `# ${t('Controle sintético; requer', 'Synthetic control; requires')} install.packages("Synth")
if (requireNamespace("Synth", quietly = TRUE)) local({
d <- ${all}[${list2r([r.unit, r.time, r.outcome, ...r.covariates])}]
names(d)[1:3] <- c("lugar", "momento", "y"); d <- d[!is.na(d$lugar) & !is.na(d$momento), ]; d$lugar <- as.character(d$lugar)
alvo <- ${text2r(r.place)}; inicio <- ${r.since}
momentos <- sort(d$momento[d$lugar == alvo & !is.na(d$y)]); antes <- momentos < inicio
${away.length ? `d <- d[!d$lugar %in% ${list2r(away)}, ]\n` : ''}larga <- function(v) sapply(split(d, d$lugar), function(x) x[[v]][match(momentos, x$momento)])
Y <- larga("y"); Y <- Y[, colSums(is.na(Y)) == 0]
${own ? `X <- rbind(${r.covariates.map((c) => `${text2r(c)} = colMeans(larga(${text2r(c)})[antes, colnames(Y)], na.rm = TRUE)`).join(',\n  ')},
  ${spans.map((x) => `colMeans(Y[momentos >= ${x.from} & momentos <= ${x.to}, , drop = FALSE])`).join(',\n  ')})
X <- X[, colSums(is.na(X)) == 0]; Y <- Y[, colnames(X)]
# ${t('Importância encontrada pelo Mandu; com custom.v = NULL, o pacote procura a sua', 'Importance found by Mandu; with custom.v = NULL, the package looks for its own')}
v <- c(${r.traits.map((x) => Number(x.weight.toPrecision(6))).join(', ')})` : `X <- Y[antes, ]; v <- apply(X, 1, var) # ${t('compara o resultado em todos os momentos de antes, na própria escala', 'compares the outcome in all the periods before, on its own scale')}`}
mistura <- function(lugar, outros, v) { sink(tempfile()); on.exit(sink())
  conta <- function(margem, casas) Synth::synth(X1 = X[, lugar, drop = FALSE], X0 = X[, outros], Z1 = Y[antes, lugar, drop = FALSE], Z0 = Y[antes, outros], custom.v = v, Margin.ipop = margem, Sigf.ipop = casas)
  # ${t('Com muita precisão, a conta do pacote às vezes não fecha; aí vale a precisão padrão dele', 'With too much precision, the calculation of the package sometimes fails; then its default precision is used')}
  s <- tryCatch(conta(1e-6, 7), error = function(e) conta(0.0005, 5))
  w <- as.numeric(s$solution.w); names(w) <- outros; w }
outros <- setdiff(colnames(Y), alvo); w <- mistura(alvo, outros, v)
dif <- Y[, alvo] - Y[, outros] %*% w
print(round(sort(w[w > 0.0005], decreasing = TRUE), 4))
print(c(${t('diferenca_media', 'mean_difference')} = mean(dif[!antes]), ${t('erro_antes', 'error_before')} = sqrt(mean(dif[antes]^2))))
matplot(momentos, cbind(Y[, alvo], Y[, outros] %*% w), type = "l", lty = 1:2, col = 1:2, xlab = ${text2r(r.time)}, ylab = ${text2r(r.outcome)}); abline(v = inicio, lty = 3)
${r.placebos.length ? `# ${t('A mesma conta em cada um dos outros lugares', 'The same calculation in each of the other places')}${own ? `. ${t('Aqui, com a importância achada acima; com NULL no lugar de v, o pacote procura uma para cada lugar, como o Mandu faz, e demora vários minutos', 'Here, with the importance found above; with NULL instead of v, the package looks for one for each place, as Mandu does, and takes several minutes')}` : ''}
razao <- function(g) sqrt(mean(g[!antes]^2) / mean(g[antes]^2))
r <- sapply(outros, function(k) { o <- setdiff(outros, k); razao(Y[, k] - Y[, o] %*% mistura(k, o, ${own ? 'v' : 'apply(X[, c(k, o)], 1, var)'})) })
print(c(${t('posicao', 'position')} = 1 + sum(r >= razao(dif)), p = (1 + sum(r >= razao(dif))) / (1 + length(r))))
` : ''}})
`
}
