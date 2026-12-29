import type { T } from '../i18n.ts'
import type { Section, Table } from '../report/types.ts'
import { list2r } from './columns.ts'
import { LEAST_SCALES, type Careless, type IndexId } from './careless.ts'
import { from, num, percent } from './text.ts'

/** Goldammer et al. (2024), Tabela 7: corte do RPR com 25 divisões que aponta 5% dos atentos por engano. */
export const publishedCuts: [scales: number, low: number, medium: number][] = [[5, -0.14, -0.78], [15, 0.56, -0.09], [30, 0.66, 0.18]]
/** Com menos escalas que isto, a consistência oscila demais para decidir sozinha. */
export const FEW_SCALES = 15

export const indexName = (id: IndexId, t: T): string => ({
  resampled: t('Consistência pessoal reamostrada', 'Resampled personal reliability'), evenOdd: t('Consistência par-ímpar', 'Even-odd consistency'), distance: t('Distância de Mahalanobis', 'Mahalanobis distance'),
  twins: t('Perguntas quase iguais', 'Nearly identical questions'), run: t('Maior sequência igual', 'Longest identical run'), spread: t('Variação das respostas', 'Variability of the answers'),
}[id])

export function carelessSection(r: Careless, t: T): Section {
  const share = (k: number) => percent(k / r.n, t, 1)
  const [incoherent, far, flat] = [r.suspects.filter((s) => s.incoherent), r.suspects.filter((s) => s.far), r.suspects.filter((s) => s.flat)]
  const signs = (s: Careless['suspects'][number]) => Number(s.incoherent) + Number(s.far) + Number(s.flat)
  const strong = r.suspects.filter((s) => signs(s) > 1 || s.flat)
  const lines = (list: { row: number }[]) => `${list.slice(0, 12).map((s) => s.row).join(', ')}${list.length > 12 ? '…' : ''}`
  const enough = r.scales.length >= LEAST_SCALES
  const people = (k: number) => t(`${k} ${k === 1 ? 'pessoa' : 'pessoas'}`, `${k} ${k === 1 ? 'person' : 'people'}`)
  const why = (s: Careless['suspects'][number]) => [s.flat ? t('tudo igual', 'all the same') : '', s.incoherent ? t('incoerente', 'incoherent') : '', s.far ? t('distante', 'distant') : ''].filter(Boolean).join(', ')
  const k = r.known
  const of = (id: IndexId) => k?.accuracy.find((a) => a.id === id)
  const tables: Table[] = [
    {
      title: t('Quantas pessoas têm cada indício', 'How many people show each sign'), corner: t('Indício', 'Sign'), columns: [t('Pessoas', 'People'), t('Parte da amostra', 'Share of the sample')],
      rows: [
        ...(enough ? [{ head: t(`Respostas incoerentes: consistência abaixo de ${num(r.cut, t)}`, `Incoherent answers: consistency below ${num(r.cut, t)}`), cells: [{ v: incoherent.length, digits: 0 }, { v: share(incoherent.length) }] }] : []),
        ...(r.measured.distance ? [{ head: t('Combinação de respostas distante das outras pessoas', 'Combination of answers distant from the other people'), cells: [{ v: far.length, digits: 0 }, { v: share(far.length) }] }] : []),
        { head: t('A mesma resposta em tudo', 'The same answer to everything'), cells: [{ v: flat.length, digits: 0 }, { v: share(flat.length) }] },
        { head: t('Sinal forte: dois indícios, ou tudo igual', 'Strong sign: two signs, or all the same'), cells: [{ v: strong.length, digits: 0, strong: true }, { v: share(strong.length), strong: true }] },
      ],
      note: t(`${r.n} pessoas, ${r.items} perguntas, ${r.scales.length} ${r.scales.length === 1 ? 'escala' : 'escalas'}.`, `${r.n} people, ${r.items} questions, ${r.scales.length} ${r.scales.length === 1 ? 'scale' : 'scales'}.`),
    },
    ...(r.suspects.length ? [{
      title: t('Quem merece um olhar', 'Who deserves a look'), corner: t('Linha dos dados', 'Data row'),
      columns: [t('Indícios', 'Signs'), ...(enough ? [t('Consistência', 'Consistency')] : []), ...(r.measured.distance ? [t('Distância (valor-p)', 'Distance (p-value)')] : []), t('Maior sequência igual', 'Longest identical run'), t('Variação das respostas', 'Variability of the answers')],
      rows: r.suspects.slice(0, 30).map((s) => ({
        head: String(s.row),
        cells: [{ v: why(s), strong: signs(s) > 1 || s.flat }, ...(enough ? [{ v: s.resampled, digits: 2 }] : []), ...(r.measured.distance ? [{ v: s.p, p: true }] : []), { v: s.run, digits: 0 }, { v: s.spread, digits: 2 }],
      })),
      note: [r.suspects.length > 30 ? t(`Mostra as 30 primeiras de ${r.suspects.length}, das mais suspeitas às menos.`, `Shows the first 30 of ${r.suspects.length}, from the most suspicious to the least.`) : t('Das mais suspeitas às menos.', 'From the most suspicious to the least.'), t('A sequência e a variação só ajudam a entender o caso; sozinhas, não decidem.', 'The run and the variability only help to understand the case; on their own, they do not decide.')].join(' '),
    }] : []),
    ...(k ? [{
      title: t('Os índices acertaram?', 'Were the indices right?'), corner: t('Índice', 'Index'),
      columns: [t('Área sob a curva', 'Area under the curve'), t('Desatentos encontrados', 'Careless people found'), t('Corte usado', 'Cutoff used')],
      rows: k.accuracy.map((a) => ({ head: indexName(a.id, t), cells: [{ v: a.area, strong: a.id === 'resampled' }, { v: percent(a.found, t, 1) }, { v: a.cut, digits: 2 }] })),
      note: t(`Compara com a coluna que diz quem respondeu sem atenção (${k.level}): ${k.careless} pessoas, contra ${k.attentive} atentas. Área: 1 separa todos, 0,5 é o acaso; abaixo de 0,5, o índice aponta para o lado errado. Encontrados: com o corte que acusa por engano 5% dos atentos.`, `Compares with the column that says who answered without attention (${k.level}): ${k.careless} people, against ${k.attentive} attentive. Area: 1 separates everyone, 0.5 is chance; below 0.5, the index points to the wrong side. Found: with the cutoff that wrongly accuses 5% of the attentive.`),
    }] : []),
    ...(r.scales.length ? [{
      title: t('As escalas usadas na conta', 'The scales used in the calculation'), corner: t('Escala', 'Scale'), detail: true, columns: [t('Perguntas', 'Questions'), t('Desviradas antes da conta', 'Turned around before the calculation')],
      rows: r.scales.map((s) => ({ head: s.name, cells: [{ v: s.items.join(', ') }, { v: s.items.filter((i) => r.reversed.includes(i)).join(', ') || null }] })),
      note: t('As escalas vêm do modelo aberto ou, sem ele, do começo do nome das colunas. Pergunta que anda ao contrário das outras é desvirada só para esta conta; os seus dados não mudam.', 'The scales come from the open model or, without it, from the beginning of the column names. A question that goes against the others is turned around only for this calculation; your data do not change.'),
    }] : []),
    ...(enough ? [{
      title: t('O corte certo depende do número de escalas', 'The right cutoff depends on the number of scales'), corner: t('Escalas no questionário', 'Scales in the questionnaire'), detail: true,
      columns: [t('Perguntas precisas', 'Precise questions'), t('Perguntas com erro médio', 'Questions with medium error')],
      rows: publishedCuts.map(([s, a, b]) => ({ head: String(s), cells: [{ v: a, digits: 2 }, { v: b, digits: 2 }] })),
      note: t(`Cortes que, na simulação de Goldammer et al. (2024b), acusam por engano só 5% dos atentos. O seu questionário tem ${r.scales.length}. Mude o corte em Mais opções.`, `Cutoffs that, in the simulation by Goldammer et al. (2024b), wrongly accuse only 5% of the attentive. Your questionnaire has ${r.scales.length}. Change the cutoff in More options.`),
    }] : []),
  ]
  const width = 0.1
  const low = Math.min(-0.1, ...r.values)
  const start = Math.floor(low / width + 1e-9) * width
  const counts = Array<number>(Math.max(1, Math.round((1 - start) / width))).fill(0)
  for (const v of r.values) counts[Math.min(counts.length - 1, Math.max(0, Math.floor((v - start) / width + 1e-9)))]++
  return {
    id: 'careless', group: 'data', title: t('Respostas sem atenção', 'Careless responding'), segment: 'careless',
    lead: t('Quem lê as perguntas responde de modo parecido às que falam do mesmo assunto. Esta análise procura quem não fez isso, e quem respondeu de um jeito muito distante de todos.', 'Those who read the questions give similar answers to those on the same subject. This analysis looks for who did not, and for who answered in a way very distant from everyone.'),
    criteria: [
      ...(enough ? [
        from('goldammer2024b', t(`Consistência pessoal: divide cada escala em duas metades, ${r.splits} vezes por sorteio, e vê se as metades combinam na mesma pessoa. Vai de −1 a 1. Com várias divisões, acerta mais que com uma só.`, `Personal reliability: splits each scale into two halves, ${r.splits} times at random, and sees whether the halves match in the same person. It goes from −1 to 1. With several splits, it is right more often than with a single one.`)),
        from('desimone2015', t('Consistência abaixo de 0,30: olhe a pessoa com cuidado. É um ponto de partida, não uma regra fixa.', 'Consistency below 0.30: look at the person carefully. It is a starting point, not a fixed rule.')),
      ] : []),
      from('goldammer2024a', t('Use ao menos um índice de consistência e um de distância. A sequência mais longa e a variação das respostas não bastam sozinhas.', 'Use at least one consistency index and one distance index. The longest run and the variability of the answers are not enough on their own.')),
      ...(r.measured.distance ? [from('leys2018', t('Distância de Mahalanobis: aponta a combinação de respostas com valor-p abaixo de 0,001.', 'Mahalanobis distance: points out the combination of answers with a p-value below 0.001.'))] : []),
    ],
    ...(enough && r.values.length ? { bars: [{ title: t('Consistência das pessoas: quantas em cada faixa', 'Consistency of the people: how many in each range'), digits: 0, rows: counts.map((v, i) => ({ name: t(`${num(start + i * width, t, 1)} a ${num(start + (i + 1) * width, t, 1)}`, `${num(start + i * width, t, 1)} to ${num(start + (i + 1) * width, t, 1)}`), v, ...(start + (i + 1) * width <= r.cut + 1e-9 ? { status: 'warn' as const } : {}) })) }] } : {}),
    tables,
    advice: [
      r.suspects.length
        ? t(`${people(r.suspects.length)} de ${r.n} ${r.suspects.length === 1 ? 'tem' : 'têm'} algum indício${strong.length ? `, e ${strong.length} ${strong.length === 1 ? 'tem' : 'têm'} sinal forte (${strong.length === 1 ? 'linha' : 'linhas'} ${lines(strong)})` : ', e nenhuma tem sinal forte'}.`, `${people(r.suspects.length)} out of ${r.n} ${r.suspects.length === 1 ? 'has' : 'have'} some sign${strong.length ? `, and ${strong.length} ${strong.length === 1 ? 'has' : 'have'} a strong sign (${strong.length === 1 ? 'row' : 'rows'} ${lines(strong)})` : ', and none has a strong sign'}.`)
        : t(`Nenhum indício de resposta sem atenção nas ${r.n} pessoas.`, `No sign of careless responding in the ${r.n} people.`),
      ...(!enough ? [t(`A consistência pessoal precisa de pelo menos ${LEAST_SCALES} escalas com duas perguntas ou mais, e aqui há ${r.scales.length}. Só a distância e o “tudo igual” foram vistos.`, `Personal reliability needs at least ${LEAST_SCALES} scales with two or more questions, and here there are ${r.scales.length}. Only the distance and “all the same” were checked.`)]
        : r.scales.length < FEW_SCALES ? [t(`Com ${r.scales.length} escalas, a consistência oscila muito e acusa também quem leu com atenção. Não tire ninguém só por ela: exija um segundo indício.`, `With ${r.scales.length} scales, consistency varies a lot and also accuses those who read with attention. Do not remove anyone because of it alone: require a second sign.`)] : []),
      ...(r.suspects.length ? [
        t('Indício não é prova, e a ferramenta não apaga ninguém. Guarde a coluna abaixo, calcule o seu modelo com e sem essas pessoas e conte os dois resultados no trabalho.', 'A sign is not proof, and the tool deletes no one. Save the column below, calculate your model with and without these people and report both results in the paper.'),
      ] : []),
      ...(k && of('resampled') ? [t(`Aqui se sabe a resposta certa: os indícios encontraram ${k.hits} de ${k.careless} desatentos e acusaram por engano ${k.alarms} de ${k.attentive} atentos.`, `Here the right answer is known: the signs found ${k.hits} of ${k.careless} careless people and wrongly accused ${k.alarms} of ${k.attentive} attentive ones.`)] : []),
      ...(r.reversed.length ? [t(`${r.reversed.length === 1 ? 'Uma pergunta anda' : `${r.reversed.length} perguntas andam`} ao contrário das outras da escala (${r.reversed.join(', ')}). Aqui isso já foi levado em conta; antes de calcular o modelo, inverta em Preparar os dados.`, `${r.reversed.length === 1 ? 'One question goes' : `${r.reversed.length} questions go`} against the others of the scale (${r.reversed.join(', ')}). It was already taken into account here; before calculating the model, reverse in Prepare the data.`)] : []),
    ],
  }
}

export function carelessScript(r: Careless, items: string[], t: T, all: string): string {
  const consistent = r.scales.length >= LEAST_SCALES
  return `# ${t('Respostas sem atenção', 'Careless responding')}
d <- as.matrix(${all}[${list2r(items)}])
${consistent ? `escalas <- list(${r.scales.map((s) => list2r(s.items)).join(', ')})
invertidas <- ${r.reversed.length ? list2r(r.reversed) : 'character()'}
faixas <- lapply(escalas, function(s) range(d[, s], na.rm = TRUE)); geral <- range(unlist(faixas))
x <- lapply(seq_along(escalas), function(k) { s <- escalas[[k]]; f <- faixas[[k]]; if (diff(f) >= 0.75 * diff(geral)) f <- geral
  y <- (d[, s] - f[1]) / diff(f); y[, s %in% invertidas] <- 1 - y[, s %in% invertidas]; y })
# ${t('Consistência pessoal: metade contra metade de cada escala, com a correção de Spearman-Brown', 'Personal reliability: half against half of each scale, with the Spearman-Brown correction')}
divide <- function() {
  ordem <- lapply(x, function(y) sample.int(ncol(y))); h <- sapply(x, function(y) ceiling(ncol(y) / 2))
  a <- sapply(seq_along(x), function(k) rowMeans(x[[k]][, ordem[[k]][seq_len(h[k])], drop = FALSE], na.rm = TRUE))
  b <- sapply(seq_along(x), function(k) rowMeans(x[[k]][, ordem[[k]][-seq_len(h[k])], drop = FALSE], na.rm = TRUE))
  sapply(seq_len(nrow(d)), function(i) { ok <- !is.na(a[i, ]) & !is.na(b[i, ]); if (sum(ok) < 3 || sd(a[i, ok]) < 1e-6 || sd(b[i, ok]) < 1e-6) return(NA)
    v <- cor(a[i, ok], b[i, ok]); if (v < -1 + 1e-12) -1 else max(-1, 2 * v / (1 + v)) })
}
set.seed(${r.seed})
consistencia <- rowMeans(replicate(${r.splits}, divide()), na.rm = TRUE)
print(summary(consistencia))
print(which(consistencia < ${r.cut}))
` : ''}${r.measured.distance ? `inteiro <- complete.cases(d)
distancia <- mahalanobis(d[inteiro, ], colMeans(d[inteiro, ]), cov(d[inteiro, ]))
print(which(inteiro)[pchisq(distancia, ncol(d), lower.tail = FALSE) < 0.001])
` : ''}print(which(apply(d, 1, function(v) !anyNA(v) && length(unique(v)) == 1)))
`
}
