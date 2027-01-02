import type { T } from '../i18n.ts'
import type { Decision } from './decision.ts'
import { ticks } from '../report/scale.ts'
import type { ScatterPlot, Section } from '../report/types.ts'
import type { Roc, Survival } from './clinic.ts'
import { durationAdvice, durationCriteria, durationPlot, durationScript, durationTables, factorsOf } from './duration.report.ts'
import { list2r, text2r, tick } from './columns.ts'
import { cases, from, mark, named, num, percent, perUnits, pvalue, range95, share } from './text.ts'

/** Onde vale a pena decidir pela medida: benefício acima de agir com todos e de não agir com ninguém. */
export function worth(d: Decision, k: number): [number, number] | null {
  const good = d.cuts.filter((_, i) => d.curves[k].net[i] > Math.max(0, d.all[i]) + 1e-9)
  return good.length ? [good[0], good.at(-1)!] : null
}
const CUTS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]
export function rocSection(of: Roc, t: T): Section {
  const d = of.decision
  const top = d ? Math.max(...d.cuts.flatMap((c, i) => (c <= 0.9 ? d.curves.map((v) => v.net[i]) : [])), d.prevalence) : 0
  const curveName = (c: Decision['curves'][number]) => (c.joint ? t('Todos juntos', 'All together') : c.name)
  const where = d ? worth(d, d.curves.length - 1) : null
  const r = { ...of, positive: named(of.outcome, of.positive), negative: named(of.outcome, of.negative) }
  const best = [...r.curves].sort((a, b) => b.auc - a.auc)[0]
  const one = r.curves.length === 1
  return {
    id: 'roc', group: 'data', title: t(`Curva ROC: ${r.outcome}`, `ROC curve: ${r.outcome}`),
    lead: `${t(`Vê se ${r.curves.map((c) => c.name).join(', ')} ${one ? 'separa' : 'separam'} quem é “${r.positive}” de quem é “${r.negative}”, e em que valor cortar.`, `Sees whether ${r.curves.map((c) => c.name).join(', ')} ${one ? 'separates' : 'separate'} “${r.positive}” from “${r.negative}”, and at which value to cut.`)} ${cases(r.sizes[0] + r.sizes[1], r.excluded, t)}`,
    criteria: [
      from('hosmer2013', t('Área sob a curva: 0,50 é o mesmo que sortear; a partir de 0,70 é aceitável; a partir de 0,80 é excelente.', 'Area under the curve: 0.50 is the same as drawing lots; from 0.70 it is acceptable; from 0.80 it is excellent.')),
      from('youden1950', t('Corte sugerido: o que soma mais acertos nos dois grupos (índice de Youden).', "Suggested cut-off: the one that adds up more hits in both groups (Youden's index).")),
      from('delong1988', t(!r.difference ? 'A faixa de 95% da área segue o método de DeLong.' : 'As faixas de 95% e a comparação entre as áreas seguem o método de DeLong.', !r.difference ? "The 95% range of the area follows DeLong's method." : "The 95% ranges and the comparison between the areas follow DeLong's method.")),
      ...(d ? [from('vickers2006', t('Curva de decisão: o que se ganha agindo conforme a medida, contando o custo dos alarmes falsos. Só vale a pena acima das linhas de agir com todos e de não agir com ninguém.', 'Decision curve: what is gained by acting on the measure, counting the cost of false alarms. It is only worth it above the lines of acting on everyone and acting on no one.'))] : []),
    ],
    tables: [
      { title: t('Separa bem os grupos?', 'Does it separate the groups well?'), corner: t('Medida', 'Measure'), columns: [t('Área', 'Area'), ...range95(t), pvalue(t)], rows: r.curves.map((c) => ({ head: c.name, cells: [{ v: c.auc, strong: true, status: mark(c.auc >= 0.7) }, { v: c.low }, { v: c.high }, { v: c.p, p: true }] })), note: r.difference ? t(`Diferença entre as duas áreas: ${num(r.difference.value, t, 3)}, valor-p ${r.difference.p < 0.001 ? 'abaixo de 0,001' : num(r.difference.p, t, 3)}.`, `Difference between the two areas: ${num(r.difference.value, t, 3)}, p-value ${r.difference.p < 0.001 ? 'below 0.001' : num(r.difference.p, t, 3)}.`) : undefined },
      { title: t('Onde cortar?', 'Where to cut?'), corner: t('Medida', 'Measure'), columns: [t('Corte', 'Cut-off'), t('Sensibilidade', 'Sensitivity'), t('Especificidade', 'Specificity'), t('Acerto se passar', 'Right if it passes'), t('Acerto se não passar', 'Right if it does not')], rows: r.curves.map((c) => ({ head: c.name, cells: [{ v: `${c.inverted ? '≤' : '≥'} ${num(c.cut.value, t, 2)}`, strong: true }, { v: percent(c.cut.sensitivity, t, 1) }, { v: percent(c.cut.specificity, t, 1) }, { v: percent(c.cut.ppv, t, 1) }, { v: percent(c.cut.npv, t, 1) }] })), note: t(`Sensibilidade: dos que são “${r.positive}”, quantos o corte acha. Especificidade: dos que são “${r.negative}”, quantos o corte deixa de fora. As duas últimas colunas dependem de quantos casos de cada tipo há na amostra.`, `Sensitivity: of those who are “${r.positive}”, how many the cut-off finds. Specificity: of those who are “${r.negative}”, how many the cut-off leaves out. The last two columns depend on how many cases of each type are in the sample.`) },
      ...(d ? [{
        title: t('Vale a pena decidir por ela?', 'Is it worth deciding by it?'), corner: t('Agir a partir de que chance', 'Act from what chance'), columns: [...d.curves.map(curveName), t('Agir com todos', 'Act on everyone')],
        rows: CUTS.map((c) => { const i = d.cuts.findIndex((v) => Math.abs(v - c) < 1e-9); const best = Math.max(0, d.all[i]); return { head: percent(c, t), cells: [...d.curves.map((v) => ({ v: 100 * v.net[i], digits: 1, strong: v.net[i] > best + 1e-9 })), { v: 100 * d.all[i], digits: 1 }] } }),
        note: t(`Benefício líquido: acertos a cada 100 pessoas, já descontados os alarmes falsos. Agir com 10% quer dizer aceitar 9 alarmes falsos por acerto; com 50%, um. Não agir com ninguém vale zero. Em negrito, onde a medida ganha das duas saídas fáceis.`, `Net benefit: hits per 100 people, with false alarms already discounted. Acting at 10% means accepting 9 false alarms per hit; at 50%, one. Acting on no one is worth zero. In bold, where the measure beats the two easy ways out.`),
      }] : []),
    ],
    scatters: [{ title: t('Curva ROC: quanto mais perto do canto de cima, à esquerda, melhor', 'ROC curve: the closer to the top left corner, the better'), x: t('1 − especificidade', '1 − specificity'), y: t('Sensibilidade', 'Sensitivity'), points: [], distinct: true, lines: [...r.curves.map((c) => ({ name: c.name, points: c.points })), { name: t('Sorteio', 'Drawing lots'), points: [[0, 0], [1, 1]] }], xRange: [0, 1], yRange: [0, 1] },
      ...(d ? [{ title: t('Curva de decisão: vale a pena onde a linha fica por cima', 'Decision curve: it is worth it where the line is on top'), x: t('Agir a partir de que chance', 'Act from what chance'), y: t('Benefício líquido', 'Net benefit'), points: [], distinct: true, zero: true, lines: [...d.curves.slice(-5).map((c) => ({ name: curveName(c), points: d.cuts.map((v, i): [number, number] => [v, Math.max(-0.05, c.net[i])]) })), { name: t('Agir com todos', 'Act on everyone'), points: d.cuts.flatMap((v, i): [number, number][] => (d.all[i] >= -0.05 ? [[v, d.all[i]]] : [])) }], xRange: [0, 1] as [number, number], yRange: [-0.05, top * 1.05] as [number, number] }] : [])],
    advice: [
      best.auc >= 0.7 ? t(`${best.name} separa os grupos com área de ${num(best.auc, t)}. Corte sugerido: ${best.inverted ? 'até' : 'a partir de'} ${num(best.cut.value, t)}.`, `${best.name} separates the groups with an area of ${num(best.auc, t)}. Suggested cut-off: ${best.inverted ? 'up to' : 'from'} ${num(best.cut.value, t)}.`) : t(`${best.name} separa pouco os grupos: área de ${num(best.auc, t)}. Não use um corte para decidir.`, `${best.name} barely separates the groups: area of ${num(best.auc, t)}. Do not use a cut-off to decide.`),
      ...(r.curves.some((c) => c.inverted) ? [t(`Em ${r.curves.filter((c) => c.inverted).map((c) => c.name).join(', ')}, são os valores baixos que apontam “${r.positive}”.`, `In ${r.curves.filter((c) => c.inverted).map((c) => c.name).join(', ')}, the low values point to “${r.positive}”.`)] : []),
      ...(d ? [where ? t(`Decidir por ${d.curves.length > 1 ? 'todas as medidas juntas' : d.curves[0].name} compensa quando se aceita agir a partir de uma chance entre ${percent(where[0], t)} e ${percent(where[1], t)}. Escolha essa chance pelo custo de cada erro, e não pelos dados.`, `Deciding by ${d.curves.length > 1 ? 'all the measures together' : d.curves[0].name} pays off when one accepts acting from a chance between ${percent(where[0], t)} and ${percent(where[1], t)}. Choose that chance by the cost of each error, not by the data.`) : t('Em nenhuma situação decidir por esta medida ganha de tratar todos do mesmo jeito.', 'In no situation does deciding by this measure beat treating everyone the same way.')] : []),
      t('O corte foi escolhido nestes mesmos dados e parece melhor do que é. Confira-o em outra amostra. Se um tipo de erro custa mais caro, mude o corte.', 'The cut-off was chosen on these same data and looks better than it is. Check it in another sample. If one type of error costs more, change the cut-off.'),
    ],
  }
}
export function rocScript(r: Roc, t: T, all: string): string {
  return `# ${t('Curva ROC; requer', 'ROC curve; requires')} install.packages("pROC")
d <- na.omit(${all}[${list2r([r.outcome, ...r.curves.map((c) => c.name)])}])
if (requireNamespace("pROC", quietly = TRUE)) {
${r.curves.map((c, i) => `  r${i + 1} <- pROC::roc(d[[1]], d[[${text2r(c.name)}]], levels = ${list2r([r.negative, r.positive])}, direction = "${c.inverted ? '>' : '<'}", quiet = TRUE)
  print(pROC::ci.auc(r${i + 1})); print(pROC::coords(r${i + 1}, "best", ret = c("threshold", "sensitivity", "specificity", "ppv", "npv")))`).join('\n')}
${r.difference ? '  print(pROC::roc.test(r1, r2, method = "delong"))\n' : ''}}
${r.decision ? `# ${t('Curva de decisão: benefício líquido em cada chance', 'Decision curve: net benefit at each chance')}
y <- as.integer(d[[1]] == ${/^-?[\d.]+$/.test(r.positive) ? r.positive : text2r(r.positive)}); corte <- c(${CUTS.join(', ')})
ganho <- function(p) sapply(corte, function(k) mean(p >= k & y == 1) - mean(p >= k & y == 0) * k / (1 - k))
print(round(100 * cbind(corte = corte, ${r.decision.curves.map((c, i) => `m${i + 1} = ganho(fitted(glm(y ~ ., data = d[${list2r(c.joint ? r.curves.map((v) => v.name) : [c.name])}], family = binomial)))`).join(', ')}, todos = ganho(rep(1, length(y)))), 2))
` : ''}`
}

/** Quantas pessoas ainda são acompanhadas em cada marca do eixo. */
const atRisk = (curves: { name: string; n: number; steps: { time: number; risk: number }[] }[], last: number, t: T): ScatterPlot['under'] => ({
  title: t('Casos ainda em observação em cada tempo', 'Cases still under observation at each time'),
  rows: curves.slice(0, 6).map((c) => ({ name: c.name, values: ticks([0, last]).map((x) => c.steps.find((s) => s.time >= x)?.risk ?? 0) })),
})
const stairs = <S extends { time: number }>(steps: S[], start: number, y: (s: S) => number): [number, number][] => [[0, start], ...steps.flatMap((s, i): [number, number][] => [[s.time, i ? y(steps[i - 1]) : start], [s.time, y(s)]])]
export function survivalSection(r: Survival, t: T): Section {
  const hazard = r.cox
  const real = hazard?.terms.filter((x) => x.p < 0.05) ?? []
  const label = (x: NonNullable<Survival['cox']>['terms'][number]) => (x.level ? t(`${x.name}: ${x.level} (em relação a ${x.reference})`, `${x.name}: ${x.level} (compared with ${x.reference})`) : x.name)
  const last = Math.max(...r.curves.flatMap((c) => c.steps.map((s) => s.time)))
  const rival = r.competing
  const others = rival?.others.map((x) => `“${x.name}”`).join(t(' ou ', ' or ')) ?? ''
  const row = (head: string, x: { stat: number; df: number; p: number }) => ({ head, cells: [{ v: x.stat, digits: 2 }, { v: x.df, digits: 0 }, { v: x.p, p: true, strong: x.p < 0.05 }] })
  const chi = [t('Qui-quadrado', 'Chi-square'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)]
  const moves = hazard?.steady?.each.filter((x) => x.p < 0.05) ?? []
  const model = rival?.model
  const never = r.curves.filter((c) => c.median === null)
  return {
    id: 'survival', group: 'data', title: t(`Tempo até acontecer: ${r.event}`, `Time until it happens: ${r.event}`),
    lead: `${t(`Vê quanto tempo passa até ${r.event} ser “${r.eventLevel}”. Quem ainda não chegou lá também conta, até onde foi observado.`, `Sees how long it takes until ${r.event} is “${r.eventLevel}”. Those who have not got there yet also count, for as long as they were observed.`)}${rival ? t(` Quem chega a ${others} sai da disputa: não pode mais chegar a “${r.eventLevel}”. São os riscos competitivos.`, ` Those who reach ${others} leave the contest: they can no longer reach “${r.eventLevel}”. These are competing risks.`) : ''} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      rival ? from('gray1988', t('Incidência acumulada: a parte das pessoas que já passou pelo acontecimento em cada tempo, descontando quem foi impedido por outro. O teste de Gray compara os grupos.', 'Cumulative incidence: the share of people who have already gone through the event at each time, discounting those prevented by another one. Gray’s test compares the groups.'))
        : from('kaplan1958', t('Curva de Kaplan-Meier: a parte das pessoas que ainda não passou pelo acontecimento em cada tempo.', 'Kaplan-Meier curve: the share of people who have not yet gone through the event at each time.')),
      ...(r.logrank && !rival ? [{ text: t('Teste log-rank: valor-p abaixo de 0,05 indica que as curvas dos grupos são diferentes. Os testes de Breslow e de Tarone-Ware dão mais peso ao começo do acompanhamento.', 'Log-rank test: a p-value below 0.05 indicates that the curves of the groups are different. The Breslow and Tarone-Ware tests give more weight to the beginning of the follow-up.'), source: '' }] : []),
      ...(model ? [from('fine1999', t('Regressão de Fine e Gray: acima de 1, mais pessoas chegam ao acontecimento; abaixo de 1, menos. Já desconta quem foi impedido por outro.', 'Fine and Gray regression: above 1, more people reach the event; below 1, fewer. It already discounts those prevented by another one.'))] : []),
      ...(hazard ? [from('cox1972', t('Razão de risco da regressão de Cox: acima de 1, o acontecimento vem mais cedo; abaixo de 1, demora mais. Supõe que essa razão não muda com o tempo.', 'Hazard ratio of the Cox regression: above 1, the event comes sooner; below 1, it takes longer. It assumes that this ratio does not change over time.'))] : []),
      ...(r.duration ? durationCriteria(r.duration, t) : []),
      ...(hazard?.steady ? [from('grambsch1994', t('Teste da razão no tempo: valor-p abaixo de 0,05 indica que a razão de risco muda com o tempo.', 'Test of the ratio over time: a p-value below 0.05 indicates that the hazard ratio changes over time.'))] : []),
    ],
    tables: [
      rival ? {
        title: t('Quantos chegam lá?', 'How many get there?'), corner: r.group ?? t('Casos', 'Cases'),
        columns: [t('Casos', 'Cases'), t('Aconteceu', 'Happened'), t(`Até o tempo ${num(last, t, last % 1 ? 1 : 0)}`, `Up to time ${num(last, t, last % 1 ? 1 : 0)}`), ...range95(t)],
        rows: rival.curves.map((c) => ({ head: c.name || t('Todos', 'All'), cells: [{ v: c.n, digits: 0 }, { v: `${c.events} (${percent(c.events / c.n, t)})` }, { v: percent(c.steps.at(-1)!.f, t, 1), strong: true }, { v: percent(c.steps.at(-1)!.low, t, 1) }, { v: percent(c.steps.at(-1)!.high, t, 1) }] })),
        note: `${t(`A terceira coluna é a parte que chega a “${r.eventLevel}”, contando também quem ainda está em observação.`, `The third column is the share that reaches “${r.eventLevel}”, also counting those still under observation.`)} ${rival.others.map((x) => t(`“${x.name}”: ${x.n}.`, `“${x.name}”: ${x.n}.`)).join(' ')}${rival.none ? t(` Ainda em “${rival.none}”: ${r.n - r.events - rival.others.reduce((z, x) => z + x.n, 0)}.`, ` Still in “${rival.none}”: ${r.n - r.events - rival.others.reduce((z, x) => z + x.n, 0)}.`) : ''}`,
      } : { title: t('Quanto tempo leva?', 'How long does it take?'), corner: r.group ?? t('Casos', 'Cases'), columns: [t('Casos', 'Cases'), t('Aconteceu', 'Happened'), t('Tempo mediano', 'Median time'), ...range95(t)], rows: r.curves.map((c) => ({ head: c.name || t('Todos', 'All'), cells: [{ v: c.n, digits: 0 }, { v: `${c.events} (${percent(c.events / c.n, t)})` }, { v: c.median, digits: 1, strong: true }, { v: c.low, digits: 1 }, { v: c.high, digits: 1 }] })), note: t('Tempo mediano: quando metade das pessoas já passou pelo acontecimento. Um travessão indica que isso não chegou a ocorrer durante a observação. No gráfico, cada traço curto sobre a linha marca quem deixou de ser acompanhado sem passar pelo acontecimento.', 'Median time: when half of the people have gone through the event. A dash indicates that this did not occur during the observation. In the chart, each short tick on the line marks someone who stopped being followed without going through the event.') },
      ...(rival?.gray ? [{ title: t('Os grupos são diferentes?', 'Are the groups different?'), corner: t('Teste', 'Test'), columns: chi, rows: [row('Gray', rival.gray)] }] : []),
      ...(r.logrank ? [{ title: rival ? t('O ritmo do acontecimento, sem olhar os outros', 'The pace of the event, without looking at the others') : t('As curvas são diferentes?', 'Are the curves different?'), corner: t('Teste', 'Test'), columns: chi, detail: !!rival, rows: [row('Log-rank', r.logrank), ...(r.early ?? []).map((x) => row(x.name === 'breslow' ? 'Breslow (Wilcoxon)' : 'Tarone-Ware', x))] }] : []),
      ...(r.curves.some((c) => c.mean) && !rival ? [{ title: t('Tempo médio', 'Mean time'), corner: r.group ?? t('Casos', 'Cases'), columns: [t('Tempo médio', 'Mean time'), ...range95(t)], detail: true, rows: r.curves.flatMap((c) => (c.mean ? [{ head: c.name || t('Todos', 'All'), cells: [{ v: c.mean.value, digits: 1 }, { v: c.mean.low, digits: 1 }, { v: c.mean.high, digits: 1 }] }] : [])), note: r.curves.some((c) => c.mean?.until) ? t('Onde a curva não chega a zero, a média vai só até o último tempo observado, e o tempo verdadeiro é maior. Prefira o mediano.', 'Where the curve does not reach zero, the mean only goes up to the last observed time, and the true time is longer. Prefer the median.') : undefined }] : []),
      ...(model ? [{ title: t('O que faz mais gente chegar lá?', 'What makes more people get there?'), corner: t('Variável', 'Variable'), columns: [t('Razão de risco (Fine-Gray)', 'Hazard ratio (Fine-Gray)'), ...range95(t), pvalue(t)], rows: model.terms.map((x) => ({ head: label(x), cells: [{ v: x.ratio, strong: x.p < 0.05 }, { v: x.low }, { v: x.high }, { v: x.p, p: true }] })), note: t('Cada linha desconta o efeito das outras.', 'Each row discounts the effect of the others.') }] : []),
      ...(hazard ? [{ title: t('O que apressa ou atrasa?', 'What speeds it up or delays it?'), corner: t('Variável', 'Variable'), columns: [t('Razão de risco', 'Hazard ratio'), ...range95(t), pvalue(t)], rows: hazard.terms.map((x) => ({ head: label(x), cells: [{ v: x.ratio, strong: x.p < 0.05 }, { v: x.low }, { v: x.high }, { v: x.p, p: true }] })), note: t(`Cada linha desconta o efeito das outras. Concordância: ${num(hazard.concordance, t, 3)} (0,50 é sorte; 1 é ordem perfeita).`, `Each row discounts the effect of the others. Concordance: ${num(hazard.concordance, t, 3)} (0.50 is luck; 1 is perfect order).`) }] : []),
      ...(hazard ? [{
        title: t('Coeficientes da regressão de Cox', 'Cox regression coefficients'), corner: t('Variável', 'Variable'), detail: true,
        columns: ['B', t('Erro-padrão', 'Standard error'), 'Wald', t('Graus de liberdade', 'Degrees of freedom'), pvalue(t), 'Exp(B)'],
        rows: hazard.terms.map((x) => ({ head: label(x), cells: [{ v: x.b }, { v: x.se }, { v: (x.b / x.se) ** 2 }, { v: 1, digits: 0 }, { v: x.p, p: true }, { v: x.ratio }] })),
        note: [
          hazard.deviance === undefined ? '' : t(`−2 log da verossimilhança: ${num(hazard.deviance, t, 3)}.`, `−2 log likelihood: ${num(hazard.deviance, t, 3)}.`),
          t(`Modelo inteiro contra nenhum efeito: qui-quadrado ${num(hazard.stat, t)}, ${hazard.df} ${hazard.df === 1 ? 'grau' : 'graus'} de liberdade, valor-p ${hazard.p < 0.001 ? '< 0,001' : num(hazard.p, t, 3)}.`, `Whole model against no effect: chi-square ${num(hazard.stat, t)}, ${hazard.df} ${hazard.df === 1 ? 'degree' : 'degrees'} of freedom, p-value ${hazard.p < 0.001 ? '< 0.001' : num(hazard.p, t, 3)}.`),
          t(`Empates no tempo: ${hazard.ties === 'breslow' ? 'Breslow' : 'Efron'}.`, `Ties in time: ${hazard.ties === 'breslow' ? 'Breslow' : 'Efron'}.`),
        ].filter(Boolean).join(' '),
      }] : []),
      ...(r.duration ? durationTables(r.duration, t) : []),
      ...(hazard?.steady ? [{ title: t('A razão de risco muda com o tempo?', 'Does the hazard ratio change over time?'), corner: t('Variável', 'Variable'), columns: chi, rows: [...hazard.steady.each.map((x) => row(x.name, x)), ...(hazard.steady.each.length > 1 ? [row(t('Todas juntas', 'All together'), hazard.steady.all)] : [])] }] : []),
      ...(rival ? [{ title: t('A curva em números', 'The curve in numbers'), corner: t('Grupo e tempo', 'Group and time'), columns: [t('Ainda em observação', 'Still under observation'), t('Já aconteceu', 'Already happened'), ...range95(t)], detail: true, rows: rival.curves.flatMap((c) => { const steps = c.steps.filter((s) => s.events); const jump = Math.max(1, Math.ceil(steps.length / 15)); return steps.filter((_, i) => i % jump === 0).map((s) => ({ head: `${c.name ? `${c.name}: ` : ''}${t('tempo', 'time')} ${num(s.time, t, s.time % 1 ? 1 : 0)}`, cells: [{ v: s.risk, digits: 0 }, { v: percent(s.f, t, 1) }, { v: percent(s.low, t, 1) }, { v: percent(s.high, t, 1) }] })) }) }] : [
      { title: t('A curva em números', 'The curve in numbers'), corner: t('Grupo e tempo', 'Group and time'), columns: [t('Ainda em observação', 'Still under observation'), t('Sem o acontecimento', 'Without the event'), ...range95(t)], detail: true, rows: r.curves.flatMap((c) => { const steps = c.steps.filter((s) => s.events); const jump = Math.max(1, Math.ceil(steps.length / 15)); return steps.filter((_, i) => i % jump === 0).map((s) => ({ head: `${c.name ? `${c.name}: ` : ''}${t('tempo', 'time')} ${num(s.time, t, s.time % 1 ? 1 : 0)}`, cells: [{ v: s.risk, digits: 0 }, { v: percent(s.s, t, 1) }, { v: percent(s.low, t, 1) }, { v: percent(s.high, t, 1) }] })) }) }]),
    ],
    scatters: [rival ? {
      title: t(`Parte das pessoas que já chegou a “${r.eventLevel}”, ao longo do tempo`, `Share of people who have already reached “${r.eventLevel}”, over time`), x: r.time, y: t('Já aconteceu', 'Already happened'), points: [], distinct: true,
      lines: rival.curves.slice(0, 6).map((c) => ({ name: c.name, points: stairs(c.steps, 0, (x) => x.f) })), under: atRisk(rival.curves, last, t), xRange: [0, last], yRange: [0, 1],
    } : {
      title: t('Parte das pessoas sem o acontecimento, ao longo do tempo', 'Share of people without the event, over time'), x: r.time, y: t('Sem o acontecimento', 'Without the event'), points: [], distinct: true,
      lines: r.curves.slice(0, 6).map((c) => ({ name: c.name, points: stairs(c.steps, 1, (x) => x.s), marks: c.steps.flatMap((x, i): [number, number][] => (x.risk - x.events > (c.steps[i + 1]?.risk ?? 0) ? [[x.time, x.s]] : [])) })),
      under: atRisk(r.curves, last, t), xRange: [0, last], yRange: [0, 1],
    }, ...(r.duration ? [durationPlot(r.duration, r, t)] : [])],
    advice: [
      ...(rival?.gray ? [rival.gray.p < 0.05 ? t(`A parte que chega a “${r.eventLevel}” é diferente entre os grupos de ${r.group}.`, `The share that reaches “${r.eventLevel}” is different between the groups of ${r.group}.`) : t(`Não há evidência de que a parte que chega a “${r.eventLevel}” mude entre os grupos de ${r.group}.`, `There is no evidence that the share that reaches “${r.eventLevel}” changes between the groups of ${r.group}.`)] : []),
      ...(r.logrank && !rival ? [r.logrank.p < 0.05 ? t(`O tempo é diferente entre os grupos de ${r.group}.`, `The time is different between the groups of ${r.group}.`) : t(`Não há evidência de que o tempo mude entre os grupos de ${r.group}.`, `There is no evidence that the time changes between the groups of ${r.group}.`)] : []),
      ...real.slice(0, 3).map((x) => {
        const how = x.level ? percent(Math.abs(x.ratio - 1), t) : share(perUnits(x.b, x.span), t)
        return `${label(x)}: ${x.ratio > 1 ? t(`aumenta o risco em ${how}`, `raises the risk by ${how}`) : t(`reduz o risco em ${how}`, `lowers the risk by ${how}`)}.`
      }),
      ...(r.duration ? durationAdvice(r.duration, t) : []),
      ...(never.length && !rival ? [t('Em parte dos casos, menos da metade chegou ao acontecimento: compare a curva, e não o tempo mediano.', 'In some cases, fewer than half reached the event: compare the curve, not the median time.')] : []),
      ...(hazard && r.events < 10 * hazard.terms.length ? [t(`Só ${r.events} acontecimentos para ${hazard.terms.length} variáveis. Use menos variáveis: o usual é ter ao menos dez para cada uma.`, `Only ${r.events} events for ${hazard.terms.length} variables. Use fewer variables: at least ten for each is usual.`)] : []),
      ...(moves.length ? [t(`A razão de risco de ${moves.map((x) => x.name).join(', ')} muda com o tempo: um número só não a resume. Veja no gráfico em que momento a diferença aparece, ou analise separado o começo e o fim do acompanhamento.`, `The hazard ratio of ${moves.map((x) => x.name).join(', ')} changes over time: a single number does not sum it up. See in the chart when the difference appears, or analyze the beginning and the end of the follow-up separately.`)] : []),
      ...(model ? [t('Para dizer quantos chegarão ao acontecimento, use a razão de Fine-Gray. Para explicar o que o apressa em quem ainda pode passar por ele, use a de Cox.', 'To say how many will reach the event, use the Fine-Gray ratio. To explain what speeds it up in those who can still go through it, use the Cox one.')] : []),
    ],
  }
}
const rivalScript = (r: Survival, t: T, right: string[]) => `# ${t('Riscos competitivos', 'Competing risks')} (cmprsk). ${t('Se faltar o pacote', 'If the package is missing')}: install.packages("cmprsk")
if (requireNamespace("cmprsk", quietly = TRUE)) {
  s <- ifelse(d[[${text2r(r.event)}]] == ${text2r(r.eventLevel)}, 1, ${r.competing!.none ? `ifelse(d[[${text2r(r.event)}]] == ${text2r(r.competing!.none)}, 0, 2)` : '2'})
  print(cmprsk::cuminc(d[[${text2r(r.time)}]], s${r.group ? ', g' : ''}))${right.length ? `
  x <- model.matrix(~ ${right.join(' + ')}, d)[, -1, drop = FALSE]
  print(summary(cmprsk::crr(d[[${text2r(r.time)}]], s, x)))` : ''}
}
`
export function survivalScript(r: Survival, t: T, all: string): string {
  const terms = r.duration ? factorsOf(r.duration.terms) : [...new Map((r.cox?.terms ?? []).map((x) => [x.name, !!x.level]))]
  const right = terms.map(([n, f]) => (f ? `factor(${tick(n)})` : tick(n)))
  return `# ${t('Tempo até acontecer', 'Time until it happens')} (survival)
library(survival)
d <- na.omit(${all}[${list2r([...new Set([r.time, r.event, ...(r.group ? [r.group] : []), ...terms.map(([n]) => n)])])}])
y <- Surv(d[[${text2r(r.time)}]], d[[${text2r(r.event)}]] == ${text2r(r.eventLevel)})
${r.group ? `g <- factor(d[[${text2r(r.group)}]])\nprint(survfit(y ~ g)); print(survdiff(y ~ g))` : 'print(survfit(y ~ 1))'}
${r.duration ? durationScript(r.duration, t, right) : right.length ? `m <- coxph(y ~ ${right.join(' + ')}, d${r.cox?.ties === 'breslow' ? ', ties = "breslow"' : ''}); print(summary(m))\nprint(cox.zph(m)) # ${t('a razão de risco muda com o tempo?', 'does the hazard ratio change over time?')}\n` : ''}${r.competing ? rivalScript(r, t, right) : ''}`
}
