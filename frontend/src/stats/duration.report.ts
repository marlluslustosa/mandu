import type { T } from '../i18n.ts'
import type { Criterion, ScatterPlot, Table } from '../report/types.ts'
import type { Survival } from './clinic.ts'
import { list2r, tick } from './columns.ts'
import type { Duration, Shape } from './duration.ts'
import type { Line } from './likelihood.ts'
import { from, num, percent, pvalue, range95 } from './text.ts'

export const shapeName = (s: Shape, t: T) => ({ exponential: t('Exponencial', 'Exponential'), weibull: 'Weibull', lognormal: t('Lognormal', 'Lognormal'), loglogistic: t('Log-logística', 'Log-logistic'), gompertz: 'Gompertz' })[s]
/** A de Gompertz mexe no risco; as outras esticam ou encolhem o tempo. */
export const risky = (r: Duration) => r.shape === 'gompertz'
export const termName = (x: Line, t: T) => (x.level ? t(`${x.variable}: ${x.level} (em relação a ${x.reference})`, `${x.variable}: ${x.level} (compared with ${x.reference})`) : x.variable!)
/** O que a curva diz sobre o risco ao longo do tempo. */
export function pace(r: Duration, t: T): string {
  const k = r.extra
  if (r.shape === 'exponential') return t('O risco é o mesmo do começo ao fim.', 'The risk is the same from beginning to end.')
  if (r.shape === 'weibull') return Math.abs(1 / k! - 1) < 0.05 ? t('O risco quase não muda com o tempo.', 'The risk hardly changes over time.') : k! < 1 ? t('O risco cresce com o tempo.', 'The risk grows over time.') : t('O risco diminui com o tempo.', 'The risk decreases over time.')
  if (r.shape === 'gompertz') return k! > 0 ? t('O risco cresce cada vez mais depressa com o tempo.', 'The risk grows faster and faster over time.') : t('O risco diminui com o tempo.', 'The risk decreases over time.')
  return r.shape === 'loglogistic' && k! >= 1 ? t('O risco diminui com o tempo.', 'The risk decreases over time.') : t('O risco sobe no começo, chega a um pico e depois cai.', 'The risk rises at the beginning, reaches a peak and then falls.')
}
export const durationCriteria = (r: Duration, t: T): Criterion[] => [
  risky(r) ? from('cox1972', t('Razão de risco: acima de 1, o acontecimento vem mais cedo; abaixo de 1, demora mais.', 'Hazard ratio: above 1, the event comes sooner; below 1, it takes longer.'))
    : from('wei1992', t('Razão de tempo: 1,50 quer dizer que o tempo até acontecer é 50% maior; 0,80, que é 20% menor.', 'Time ratio: 1.50 means the time until it happens is 50% longer; 0.80, that it is 20% shorter.')),
  from('akaike1974', t('AIC: entre as formas de curva, a melhor é a de menor valor. Diferenças menores que 2 são quase empate.', 'AIC: among the curve shapes, the best is the one with the lowest value. Differences below 2 are almost a tie.')),
]
export function durationTables(r: Duration, t: T): Table[] {
  const sorted = [...r.models].sort((a, b) => a.aic - b.aic)
  return [
    ...(r.terms.length ? [{
      title: t('O que apressa ou atrasa?', 'What speeds it up or delays it?'), corner: t('Variável', 'Variable'), columns: [risky(r) ? t('Razão de risco', 'Hazard ratio') : t('Razão de tempo', 'Time ratio'), ...range95(t), pvalue(t)],
      rows: r.terms.map((x) => ({ head: termName(x, t), cells: [{ v: Math.exp(x.b), strong: x.p < 0.05 }, { v: Math.exp(x.low) }, { v: Math.exp(x.high) }, { v: x.p, p: true }] })),
      note: `${t('Cada linha desconta o efeito das outras.', 'Each row discounts the effect of the others.')} ${risky(r) ? t('Acima de 1, acontece mais cedo.', 'Above 1, it happens sooner.') : t('Acima de 1, demora mais.', 'Above 1, it takes longer.')}`,
    }] : []),
    { title: t('E nos próximos tempos?', 'And in the times to come?'), corner: r.ahead.length ? t('Tempo', 'Time') : '', columns: [t('Ainda sem o acontecimento', 'Still without the event')], rows: r.ahead.map((x) => ({ head: `${num(x.time, t, x.time % 1 ? 1 : 0)}${x.beyond ? t(' (depois do que foi observado)', ' (beyond what was observed)') : ''}`, cells: [{ v: percent(x.s, t, 1), strong: x.beyond }] })), note: t('Depois do último tempo observado, o número vale só se a curva continuar com a mesma forma.', 'After the last observed time, the number only holds if the curve keeps the same shape.') },
    { title: t('Que forma de curva combina melhor?', 'Which curve shape fits best?'), corner: t('Forma', 'Shape'), columns: ['AIC', t('Diferença para a melhor', 'Difference from the best')], rows: sorted.map((x) => ({ head: `${shapeName(x.shape, t)}${x.shape === r.shape ? t(' (usada)', ' (used)') : ''}`, cells: [{ v: x.aic, digits: 1, strong: x.shape === r.shape }, { v: x.aic - sorted[0].aic, digits: 1 }] })), note: pace(r, t) },
    { title: t('Coeficientes do modelo', 'Model coefficients'), corner: t('Variável', 'Variable'), detail: true, columns: ['B', t('Erro-padrão', 'Standard error'), pvalue(t)], rows: [...[r.constant, ...r.terms].map((x, i) => ({ head: i ? termName(x, t) : t('Constante', 'Constant'), cells: [{ v: x.b }, { v: x.se }, { v: x.p, p: true }] })), ...(r.extra === null ? [] : [{ head: risky(r) ? t('Ritmo (γ)', 'Pace (γ)') : t('Escala (σ)', 'Scale (σ)'), cells: [{ v: r.extra, digits: risky(r) ? 5 : 3 }, { v: null }, { v: null }] }])], note: risky(r) ? t('Na escala do logaritmo do risco.', 'On the scale of the logarithm of the risk.') : t('Na escala do logaritmo do tempo.', 'On the scale of the logarithm of time.') },
  ]
}
export function durationPlot(r: Duration, of: Survival, t: T): ScatterPlot {
  return { title: t('A curva do modelo e a observada', 'The model curve and the observed one'), x: of.time, y: t('Sem o acontecimento', 'Without the event'), points: [], distinct: true, lines: [{ name: t('Observada', 'Observed'), points: r.seen }, { name: shapeName(r.shape, t), points: r.curve }], xRange: [0, r.last], yRange: [0, 1] }
}
export function durationAdvice(r: Duration, t: T): string[] {
  const real = r.terms.filter((x) => x.p < 0.05)
  const how = (x: Line) => {
    const v = Math.exp(x.b) - 1
    const each = x.level ? '' : t(' a cada unidade', ' per unit')
    const size = Math.abs(v) < 0.01 ? percent(Math.abs(v), t, 1) : percent(Math.abs(v), t)
    return risky(r) ? (v > 0 ? t(`aumenta o risco em ${size}${each}`, `raises the risk by ${size}${each}`) : t(`reduz o risco em ${size}${each}`, `lowers the risk by ${size}${each}`)) : v > 0 ? t(`o tempo fica ${size} maior${each}`, `the time gets ${size} longer${each}`) : t(`o tempo fica ${size} menor${each}`, `the time gets ${size} shorter${each}`)
  }
  return [
    ...real.slice(0, 3).map((x) => `${termName(x, t)}: ${how(x)}.`),
    ...(r.terms.length && !real.length ? [t('Nenhuma das variáveis mostra efeito claro no tempo.', 'None of the variables shows a clear effect on time.')] : []),
    `${r.auto ? t(`A curva que melhor combina é a ${shapeName(r.shape, t)}.`, `The curve that fits best is the ${shapeName(r.shape, t)}.`) : t(`Curva usada: ${shapeName(r.shape, t)}.`, `Curve used: ${shapeName(r.shape, t)}.`)} ${pace(r, t)}`,
  ]
}
export function durationScript(r: Duration, t: T, right: string[]): string {
  const model = `y ~ ${right.join(' + ') || '1'}`
  return risky(r) ? `# ${t('Curva de Gompertz; requer', 'Gompertz curve; requires')} install.packages("flexsurv")
if (requireNamespace("flexsurv", quietly = TRUE)) print(flexsurv::flexsurvreg(${model}, data = d, dist = "gompertz"))
` : `m <- survreg(${model}, d, dist = "${r.shape}"); print(summary(m))
print(exp(cbind(${t('razao_de_tempo', 'time_ratio')} = coef(m), confint(m))))
for (k in ${list2r(['exponential', 'weibull', 'lognormal', 'loglogistic'])}) cat(k, "AIC:", AIC(survreg(${model}, d, dist = k)), "\\n")
`
}
export const factorsOf = (terms: Line[]) => [...new Map(terms.map((x) => [x.variable!, !!x.level]))]
export const rightOf = (terms: Line[]) => factorsOf(terms).map(([n, f]) => (f ? `factor(${tick(n)})` : tick(n)))
