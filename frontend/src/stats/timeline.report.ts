import type { T } from '../i18n.ts'
import type { BarPlot, ScatterPlot, Section, Table } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import { span } from './compare.report.ts'
import { coef, from, mark, num, percent, pvalue, range95 } from './text.ts'
import type { Arima, Coef, Garch, Order, Rooted, Var } from './timeline.ts'

export type Timeline = Arima | Garch | Var
export const orderName = (o: Order, s: number) => `ARIMA(${o.p},${o.d},${o.q})${s > 1 ? `(${o.P},${o.D},${o.Q})[${s}]` : ''}`
export const pText = (x: Rooted, t: T) => (x.edge === 'low' ? t('< 0,01', '< 0.01') : x.edge === 'high' ? (x.p > 0.5 ? t('> 0,99', '> 0.99') : t('> 0,10', '> 0.10')) : num(x.p, t, 3))
export const termOf = (x: Coef, t: T) => ({ ar: t(`Valor de ${x.lag} antes (AR ${x.lag})`, `Value ${x.lag} before (AR ${x.lag})`), ma: t(`Erro de ${x.lag} antes (MA ${x.lag})`, `Error ${x.lag} before (MA ${x.lag})`), sar: t(`Valor de ${x.lag} ${x.lag > 1 ? 'ciclos' : 'ciclo'} antes (SAR ${x.lag})`, `Value ${x.lag} ${x.lag > 1 ? 'cycles' : 'cycle'} before (SAR ${x.lag})`), sma: t(`Erro de ${x.lag} ${x.lag > 1 ? 'ciclos' : 'ciclo'} antes (SMA ${x.lag})`, `Error ${x.lag} ${x.lag > 1 ? 'cycles' : 'cycle'} before (SMA ${x.lag})`), mean: t('Média', 'Mean'), drift: t('Mudança por passo', 'Change per step') })[x.id]
type Ahead = { value: number; low: number; high: number }[]
const aheadTable = (v: Ahead, n: number, t: T, title = t('O que esperar adiante?', 'What to expect ahead?')): Table => ({ title, corner: t('Momento', 'Moment'), columns: [t('Previsão', 'Forecast'), ...range95(t)], rows: v.map((x, i) => ({ head: String(n + i + 1), cells: [{ v: x.value, digits: 2, strong: true }, { v: x.low, digits: 2 }, { v: x.high, digits: 2 }] })), note: t('A faixa cresce com a distância: quanto mais longe, menos certeza.', 'The range grows with distance: the farther, the less certainty.') })
const aheadPlot = (name: string, values: number[], v: Ahead, t: T, title = t('Os dados e a previsão', 'The data and the forecast')): ScatterPlot => {
  const n = values.length
  const limit = Math.max(...values.map(Math.abs)) * 10
  const shown = v.map((x, i) => ({ ...x, at: n + i + 1 })).filter((x) => Math.abs(x.low) < limit && Math.abs(x.high) < limit)
  return {
    title, x: t('Momento', 'Moment'), y: name, points: [], distinct: true,
    lines: [{ name: t('Dados', 'Data'), points: values.map((x, i): [number, number] => [i + 1, x]) }, { name: t('Previsão', 'Forecast'), points: [[n, values[n - 1]] as [number, number], ...v.map((x, i): [number, number] => [n + i + 1, x.value])] }, { name: t('Faixa de 95%', '95% range'), points: shown.map((x): [number, number] => [x.at, x.low]) }, { name: '', points: shown.map((x): [number, number] => [x.at, x.high]) }].filter((l) => l.points.length),
    xRange: [1, n + v.length], yRange: span([...values, ...v.map((x) => x.value), ...shown.flatMap((x) => [x.low, x.high])]),
  }
}
const bars = (title: string, v: number[], limit: number): BarPlot => ({ title, digits: 2, rows: v.map((x, i) => ({ name: String(i + 1), v: x, status: Math.abs(x) > limit ? 'warn' : undefined })) })

function arimaSection(r: Arima, t: T): Section {
  const name = orderName(r.order, r.period)
  const good = r.error.mae < r.error.naive
  const pattern = r.left.p < 0.05
  const { d, D } = r.order
  const limit = 1.96 / Math.sqrt(r.n - d - D * r.period)
  const changes = d + D ? t(`trocar os valores pela mudança ${D ? `em relação ao mesmo ponto do ciclo anterior${d ? ' e, depois, de um momento ao outro' : ''}` : `de um momento ao outro${d > 1 ? ', duas vezes' : ''}`}`, `replacing the values with the change ${D ? `from the same point of the previous cycle${d ? ' and, then, from one moment to the next' : ''}` : `from one moment to the next${d > 1 ? ', twice' : ''}`}`) : ''
  const root = (head: string, x: { df: Rooted | null; kpss: Rooted }) => ({ head, cells: [{ v: x.df ? pText(x.df, t) : null }, { v: pText(x.kpss, t) }, { v: x.kpss.p < 0.05 ? t('muda de nível', 'changes level') : t('nível estável', 'stable level'), strong: true }] })
  return {
    id: 'series', group: 'data', title: t(`ARIMA: ${r.name}`, `ARIMA: ${r.name}`),
    lead: t(`Prevê ${r.name} a partir dos próprios valores anteriores e dos erros anteriores, em ${r.n} momentos, na ordem das linhas.`, `Forecasts ${r.name} from its own previous values and previous errors, over ${r.n} moments, in the order of the rows.`),
    criteria: [
      from('hyndman2008', t('A ordem do modelo é a de menor AICc: o que prevê bem com poucas peças.', 'The order of the model is the one with the lowest AICc: the one that forecasts well with few pieces.')),
      from('kwiatkowski1992', t('KPSS: valor-p abaixo de 0,05 indica que a série muda de nível e que é preciso usar as mudanças.', 'KPSS: a p-value below 0.05 indicates that the series changes level and that the changes must be used.')),
      from('dickey1979', t('Dickey-Fuller: valor-p abaixo de 0,05 indica que a série volta sempre ao seu caminho.', 'Dickey-Fuller: a p-value below 0.05 indicates that the series always returns to its path.')),
      from('ljung1978', t('Teste de Ljung-Box: valor-p abaixo de 0,05 indica que sobrou algum padrão que o modelo não pegou.', 'Ljung-Box test: a p-value below 0.05 indicates that some pattern was left that the model did not catch.')),
    ],
    tables: [
      aheadTable(r.forecast, r.n, t),
      { title: t('A previsão é boa?', 'Is the forecast good?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value')], rows: [{ head: t('Erro médio', 'Mean error'), cells: [{ v: r.error.mae, digits: 2, status: mark(good) }] }, { head: r.period ? t('Erro de repetir o valor da estação anterior', 'Error of repeating the value of the previous season') : t('Erro de repetir o último valor', 'Error of repeating the last value'), cells: [{ v: r.error.naive, digits: 2 }] }, ...(r.error.mape === undefined ? [] : [{ head: t('Erro médio em porcentagem', 'Mean error as a percentage'), cells: [{ v: percent(r.error.mape, t, 1) }] }]), { head: t('Ljung-Box (valor-p)', 'Ljung-Box (p-value)'), cells: [{ v: r.left.p, p: true, status: mark(!pattern) }] }], note: t('Erros da previsão de um passo adiante, nos próprios dados.', 'Errors of the one-step-ahead forecast, on the data themselves.') },
      { title: t('A série tem um nível estável?', 'Does the series have a stable level?'), corner: t('Série', 'Series'), columns: [t('Dickey-Fuller (valor-p)', 'Dickey-Fuller (p-value)'), t('KPSS (valor-p)', 'KPSS (p-value)'), t('Leitura', 'Reading')], rows: [root(r.log ? t('Como entrou, em logaritmo', 'As entered, in logarithms') : t('Como está nos dados', 'As it is in the data'), r.before), ...(d + D ? [root(t('Depois das mudanças', 'After the changes'), r.after)] : [])], note: changes ? t(`O modelo precisou ${changes}.`, `The model needed ${changes}.`) : t('O modelo usa os valores como estão, sem trocá-los por mudanças.', 'The model uses the values as they are, without replacing them with changes.') },
      { title: t(`As peças do modelo ${name}`, `The pieces of the ${name} model`), corner: t('Peça', 'Piece'), columns: [t('Peso', 'Weight'), t('Erro-padrão', 'Standard error'), pvalue(t)], rows: r.terms.map((x) => ({ head: termOf(x, t), cells: [{ ...coef(x.b), strong: x.p !== null && x.p < 0.05 }, x.se === null ? { v: null } : coef(x.se), { v: x.p, p: true }] })), note: `AIC: ${num(r.aic, t, 1)}. AICc: ${num(r.aicc, t, 1)}.${r.others.length ? ` ${t('Os seguintes na fila', 'Next in line')}: ${r.others.map((x) => `${orderName(x.order, r.period)} (${num(x.aicc, t, 1)})`).join('; ')}.` : ''}` },
    ],
    scatters: [aheadPlot(r.name, r.values, r.forecast, t)],
    bars: [bars(t('Quanto cada valor lembra os anteriores (autocorrelação)', 'How much each value recalls the previous ones (autocorrelation)'), r.acf, limit), bars(t('O mesmo, descontando os momentos do meio (parcial)', 'The same, discounting the moments in between (partial)'), r.pacf, limit)],
    advice: [
      t(`${r.auto ? 'O modelo escolhido pelos dados foi' : 'O modelo usado foi'} o ${name}${r.terms.some((x) => x.id === 'drift') ? ', com mudança constante' : ''}${r.log ? ', no logaritmo dos valores' : ''}.`, `The model ${r.auto ? 'chosen from the data' : 'used'} was ${name}${r.terms.some((x) => x.id === 'drift') ? ', with constant change' : ''}${r.log ? ', on the logarithm of the values' : ''}.`),
      good ? t('A previsão erra menos do que repetir o valor anterior.', 'The forecast errs less than repeating the previous value.') : t('A previsão não erra menos do que repetir o valor anterior: prefira o caminho simples.', 'The forecast does not err less than repeating the previous value: prefer the simple way.'),
      ...(pattern ? [r.period ? t('Sobrou um padrão que o modelo não pegou. Trate a faixa de 95% como estreita demais.', 'A pattern was left that the model did not catch. Treat the 95% range as too narrow.') : t('Sobrou um padrão que o modelo não pegou. Se os dados têm estações, como meses, informe o ciclo.', 'A pattern was left that the model did not catch. If the data have seasons, such as months, give the cycle.')] : [t('Não sobrou padrão nos erros: o modelo aproveitou o que os dados tinham a dizer.', 'No pattern was left in the errors: the model used what the data had to say.')]),
      t('A previsão supõe que o futuro repete o passado. Mudanças novas não estão nela.', 'The forecast assumes that the future repeats the past. New changes are not in it.'),
    ],
  }
}
export const garchName = (id: Garch['terms'][number]['id'], t: T) => ({ mean: t('Média da variação', 'Mean of the variation'), omega: t('Base (ω)', 'Base (ω)'), alpha: t('Reação ao susto de ontem (α)', 'Reaction to yesterday’s shock (α)'), beta: t('Memória da oscilação (β)', 'Memory of the fluctuation (β)') })[id]
function garchSection(r: Garch, t: T): Section {
  const unit = r.change ? t('%', '%') : ''
  const now = r.sigma.at(-1)!
  const needed = r.effect.p < 0.05
  const clean = r.left.p >= 0.05
  return {
    id: 'series', group: 'data', title: t(`Volatilidade: ${r.name}`, `Volatility: ${r.name}`),
    lead: t(`Mede se ${r.name} tem épocas calmas e épocas agitadas, e quanto a agitação dura. ${r.change ? 'Entrou a variação de um momento ao outro, em porcentagem. ' : ''}${r.n} momentos.`, `Measures whether ${r.name} has calm and turbulent periods, and how long the turbulence lasts. ${r.change ? 'The change from one moment to the next, as a percentage, was used. ' : ''}${r.n} moments.`),
    criteria: [
      from('engle1982', t('Teste de Engle: valor-p abaixo de 0,05 indica que a agitação de um momento lembra a dos anteriores. Sem isso, este modelo não é necessário.', 'Engle test: a p-value below 0.05 indicates that the turbulence of a moment recalls that of the previous ones. Without it, this model is not needed.')),
      from('bollerslev1986', t('GARCH(1,1): α é a reação ao susto mais recente; β, a memória. A soma perto de 1 indica que a agitação demora a passar.', 'GARCH(1,1): α is the reaction to the most recent shock; β, the memory. A sum close to 1 indicates that the turbulence takes long to fade.')),
    ],
    tables: [
      { title: t('A agitação vem em ondas?', 'Does the turbulence come in waves?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value'), pvalue(t)], rows: [
        { head: t('Teste de Engle, antes do modelo', 'Engle test, before the model'), cells: [{ v: r.effect.stat, digits: 2 }, { v: r.effect.p, p: true, strong: needed }] },
        { head: t('Teste de Engle, depois do modelo', 'Engle test, after the model'), cells: [{ v: r.left.stat, digits: 2, status: mark(clean) }, { v: r.left.p, p: true }] },
        { head: t('Persistência (α + β)', 'Persistence (α + β)'), cells: [{ v: r.memory, strong: true }, { v: null }] },
        ...(r.half === null ? [] : [{ head: t('Momentos até a agitação cair pela metade', 'Moments until the turbulence halves'), cells: [{ v: r.half, digits: 1 }, { v: null }] }]),
        { head: t('Oscilação típica hoje (desvio-padrão)', 'Typical fluctuation now (standard deviation)'), cells: [{ v: now }, { v: null }] },
        ...(r.calm === null ? [] : [{ head: t('Oscilação típica a longo prazo', 'Typical long-run fluctuation'), cells: [{ v: r.calm }, { v: null }] }]),
      ] },
      { title: t('Oscilação esperada adiante', 'Expected fluctuation ahead'), corner: t('Momento', 'Moment'), columns: [t('Desvio-padrão', 'Standard deviation'), t('Faixa usual (95%)', 'Usual range (95%)')], rows: r.ahead.map((v, i) => ({ head: String(r.n + i + 1), cells: [{ v, strong: true }, { v: `± ${num(1.96 * v, t, 2)}${unit}` }] })) },
      { title: t('Coeficientes do modelo', 'Model coefficients'), corner: t('Peça', 'Piece'), columns: [t('Peso', 'Weight'), t('Erro-padrão', 'Standard error'), pvalue(t)], detail: true, rows: r.terms.map((x) => ({ head: garchName(x.id, t), cells: [coef(x.b), x.se === null ? { v: null } : coef(x.se), { v: x.p, p: true }] })) },
    ],
    scatters: [{ title: t('A variação e a oscilação típica de cada momento', 'The variation and the typical fluctuation at each moment'), x: t('Momento', 'Moment'), y: r.change ? t(`Variação de ${r.name} (%)`, `Change in ${r.name} (%)`) : r.name, points: [], distinct: true, lines: [{ name: r.change ? t('Variação', 'Change') : t('Dados', 'Data'), points: r.values.map((v, i): [number, number] => [i + 1, v]) }, { name: t('Oscilação típica', 'Typical fluctuation'), points: [...r.sigma, ...r.ahead].map((v, i): [number, number] => [i + 1, r.terms[0].b + 1.96 * v]) }, { name: '', points: [...r.sigma, ...r.ahead].map((v, i): [number, number] => [i + 1, r.terms[0].b - 1.96 * v]) }], xRange: [1, r.n + r.ahead.length], yRange: span([...r.values, ...r.sigma.map((v) => 2 * v), ...r.sigma.map((v) => -2 * v)]) }],
    advice: [
      needed ? t('A agitação vem em ondas: a um momento agitado costuma seguir-se outro.', 'The turbulence comes in waves: a turbulent moment is usually followed by another.') : t('Não há sinal de que a agitação venha em ondas: um desvio-padrão só já descreve a série, e este modelo não é necessário.', 'There is no sign that the turbulence comes in waves: a single standard deviation already describes the series, and this model is not needed.'),
      ...(needed ? [r.half === null ? t('A agitação praticamente não passa: a soma de α e β está em 1.', 'The turbulence practically does not fade: the sum of α and β is at 1.') : t(`Depois de um susto, a agitação leva cerca de ${num(r.half, t, r.half < 10 ? 1 : 0)} momentos para cair pela metade.`, `After a shock, the turbulence takes about ${num(r.half, t, r.half < 10 ? 1 : 0)} moments to halve.`)] : []),
      ...(r.calm === null ? [] : [now > 1.1 * r.calm ? t('Hoje a série está mais agitada que o normal dela.', 'The series is now more turbulent than its usual.') : now < 0.9 * r.calm ? t('Hoje a série está mais calma que o normal dela.', 'The series is now calmer than its usual.') : t('Hoje a série está perto da agitação normal dela.', 'The series is now close to its usual turbulence.')]),
      ...(clean ? [] : [t('Mesmo depois do modelo, sobrou agitação sem explicação. Leia as faixas com cautela.', 'Even after the model, some turbulence was left unexplained. Read the ranges with caution.')]),
      t('O modelo prevê o tamanho da oscilação, e não se o valor vai subir ou descer.', 'The model forecasts the size of the fluctuation, not whether the value will go up or down.'),
    ],
  }
}
function varSection(r: Var, t: T): Section {
  const real = r.causes.filter((x) => x.p < 0.05)
  const dirty = r.left.filter((x) => x.p < 0.05)
  const wave = (from: string, to: string) => r.waves.find((x) => x.from === from && x.to === to)!
  const top = (real.length ? [...real] : [...r.causes]).sort((a, b) => a.p - b.p).slice(0, 4)
  const back = t(`${r.lags} ${r.lags > 1 ? 'momentos' : 'momento'}`, `${r.lags} ${r.lags > 1 ? 'moments' : 'moment'}`)
  return {
    id: 'series', group: 'data', title: t(`Séries que se influenciam: ${r.names.join(', ')}`, `Series that influence each other: ${r.names.join(', ')}`),
    lead: t(`Vê se o passado de uma série ajuda a prever as outras, olhando até ${back} para trás. ${r.change ? (r.levels.some((x) => x.kpss.p < 0.05) ? 'Como ao menos uma série muda de nível, entraram as mudanças de um momento ao outro. ' : 'Entraram as mudanças de um momento ao outro. ') : ''}${r.n} momentos.`, `Sees whether the past of one series helps predict the others, looking up to ${back} back. ${r.change ? 'The changes from one moment to the next were used. ' : ''}${r.n} moments.`),
    criteria: [
      from('granger1969', t('Causalidade de Granger: valor-p abaixo de 0,05 indica que o passado de uma série ajuda a prever a outra. Quer dizer “vem antes”, e não que seja a causa.', 'Granger causality: a p-value below 0.05 indicates that the past of one series helps predict the other. It means “comes before”, not that it is the cause.')),
      from('sims1980', t('Resposta a um choque: o que acontece com cada série, momento a momento, depois de um salto em outra.', 'Response to a shock: what happens to each series, moment by moment, after a jump in another one.')),
    ],
    tables: [
      { title: t('Quem ajuda a prever quem?', 'Who helps predict whom?'), corner: t('Do passado de → para', 'From the past of → to'), columns: ['F', pvalue(t)], rows: r.causes.map((x) => ({ head: `${x.from} → ${x.to}`, cells: [{ v: x.F, digits: 2 }, { v: x.p, p: true, strong: x.p < 0.05 }] })), note: t('Cada linha desconta o passado da própria série e das outras.', 'Each row discounts the past of the series itself and of the others.') },
      { title: t('O que esperar adiante?', 'What to expect ahead?'), corner: t('Momento', 'Moment'), columns: r.names, rows: r.forecast[0].values.map((_, h) => ({ head: `+${h + 1}`, cells: r.forecast.map((x) => ({ v: `${num(x.values[h].value, t, 2)} (${num(x.values[h].low, t, 2)} ${t('a', 'to')} ${num(x.values[h].high, t, 2)})` })) })), note: t('Entre parênteses, a faixa de 95%.', 'In parentheses, the 95% range.') },
      { title: t('As séries têm um nível estável?', 'Do the series have a stable level?'), corner: t('Série', 'Series'), columns: [t('KPSS (valor-p)', 'KPSS (p-value)'), t('Leitura', 'Reading'), t('Sobrou padrão? (Ljung-Box, valor-p)', 'Was a pattern left? (Ljung-Box, p-value)')], rows: r.levels.map((x, i) => ({ head: x.name, cells: [{ v: pText(x.kpss, t) }, { v: x.kpss.p < 0.05 ? t('muda de nível', 'changes level') : t('nível estável', 'stable level') }, { v: r.left[i].p, p: true, status: mark(r.left[i].p >= 0.05) }] })) },
      { title: t('Quantos momentos olhar para trás?', 'How many moments to look back?'), corner: t('Momentos', 'Moments'), columns: ['AIC'], detail: true, rows: r.choice.map((x) => ({ head: String(x.lags), cells: [{ v: x.aic, digits: 3, strong: x.lags === r.lags }] })) },
      { title: t('Coeficientes do modelo', 'Model coefficients'), corner: t('Equação e termo', 'Equation and term'), columns: [t('Peso', 'Weight'), t('Erro-padrão', 'Standard error'), pvalue(t)], detail: true, rows: r.equations.flatMap((e) => e.terms.map((x) => ({ head: `${e.name} ← ${x.name ? t(`${x.name}, ${x.lag} antes`, `${x.name}, ${x.lag} before`) : t('constante', 'constant')}`, cells: [coef(x.b), coef(x.se), { v: x.p, p: true }] }))), note: r.equations.map((e) => `${e.name}: R² = ${num(e.r2, t, 3)}`).join('; ') + '.' },
    ],
    scatters: top.map((x) => { const w = wave(x.from, x.to).values; return { title: t(`Depois de um salto em ${x.from}, o que acontece com ${x.to}`, `After a jump in ${x.from}, what happens to ${x.to}`), x: t('Momentos depois', 'Moments later'), y: x.to, points: [], distinct: true, zero: true, whole: true, lines: [{ name: t('Resposta', 'Response'), points: w.map((v, i): [number, number] => [i, v.v]) }, { name: t('Faixa de 95%', '95% range'), points: w.map((v, i): [number, number] => [i, v.low]) }, { name: '', points: w.map((v, i): [number, number] => [i, v.high]) }], xRange: [0, w.length - 1] as [number, number], yRange: span([0, ...w.flatMap((v) => [v.low, v.high])]) } }),
    advice: [
      ...(real.length ? real.slice(0, 4).map((x) => t(`O passado de ${x.from} ajuda a prever ${x.to}.`, `The past of ${x.from} helps predict ${x.to}.`)) : [t('Nenhuma série ajuda a prever outra: cada uma segue o próprio passado.', 'No series helps predict another: each one follows its own past.')]),
      ...(real.length ? [t('Vir antes não é ser a causa: um terceiro fato pode mover as duas, uma depois da outra.', 'Coming before is not being the cause: a third fact may move both, one after the other.')] : []),
      ...(dirty.length ? [t(`Sobrou padrão em ${dirty.map((x) => x.name).join(', ')}. Experimente olhar mais momentos para trás${r.n > 60 ? '' : ' ou use mais dados'}.`, `A pattern was left in ${dirty.map((x) => x.name).join(', ')}. Try looking more moments back${r.n > 60 ? '' : ' or use more data'}.`)] : []),
      ...(r.stable ? [] : [t('O modelo não se acomoda: os efeitos crescem sem parar. Use as mudanças de um momento ao outro.', 'The model does not settle: the effects keep growing. Use the changes from one moment to the next.')]),
      t('Nas respostas a um choque, a ordem das colunas conta: a primeira pode mexer nas outras no mesmo momento, e não o contrário.', 'In the responses to a shock, the order of the columns matters: the first can move the others at the same moment, and not the other way around.'),
    ],
  }
}
export const timelineSection = (r: Timeline, t: T): Section => (r.kind === 'arima' ? arimaSection(r, t) : r.kind === 'garch' ? garchSection(r, t) : varSection(r, t))
export function timelineScript(r: Timeline, t: T, all: string): string {
  if (r.kind === 'arima') {
    const { p, d, q, P, D, Q } = r.order
    const s = r.period > 1
    const drift = r.terms.some((x) => x.id === 'drift')
    return `# ARIMA
x <- ts(na.omit(${all}[[${text2r(r.name)}]]), frequency = ${r.period || 1})
y <- ${r.log ? 'log(x)' : 'x'}
m <- arima(y, order = c(${p}, ${d}, ${q})${s ? `, seasonal = c(${P}, ${D}, ${Q})` : ''}, method = "ML"${drift ? ', xreg = seq_along(y)' : d + D ? '' : r.terms.some((x) => x.id === 'mean') ? '' : ', include.mean = FALSE'})
print(m)
f <- predict(m, n.ahead = ${r.forecast.length}${drift ? `, newxreg = length(y) + 1:${r.forecast.length}` : ''})
print(${r.log ? 'exp(' : ''}cbind(${t('previsao', 'forecast')} = f$pred, ${t('de', 'from')} = f$pred - 1.96 * f$se, ${t('ate', 'to')} = f$pred + 1.96 * f$se)${r.log ? ')' : ''})
print(Box.test(residuals(m), lag = ${r.left.df + r.terms.filter((x) => x.id !== 'mean' && x.id !== 'drift').length}, type = "Ljung-Box", fitdf = ${p + q + P + Q}))
# ${t('Para a escolha automática da ordem e os testes', 'For the automatic choice of the order and the tests')}: install.packages(c("forecast", "tseries", "urca"))
if (requireNamespace("forecast", quietly = TRUE)) print(forecast::auto.arima(y))
if (requireNamespace("tseries", quietly = TRUE)) print(tseries::adf.test(as.numeric(y)))
if (requireNamespace("urca", quietly = TRUE)) print(urca::summary(urca::ur.kpss(as.numeric(y), type = "mu", use.lag = ${r.before.kpss.lags})))
`
  }
  if (r.kind === 'garch') return `# GARCH(1,1) ${t('requer', 'requires')} install.packages("fGarch")
x <- na.omit(${all}[[${text2r(r.name)}]])
y <- ${r.change ? '100 * diff(log(x))' : 'x'}
# ${t('Teste de Engle', 'Engle test')}
e <- (y - mean(y))^2; k <- embed(e, 6); s <- nrow(k) * summary(lm(k[, 1] ~ k[, -1]))$r.squared
cat("LM =", s, " p =", pchisq(s, 5, lower.tail = FALSE), "\\n")
if (requireNamespace("fGarch", quietly = TRUE)) {
  m <- fGarch::garchFit(~ garch(1, 1), data = y, trace = FALSE)
  print(m@fit$matcoef); print(fGarch::predict(m, n.ahead = ${r.ahead.length}))
}
`
  return `# ${t('Modelo vetorial autorregressivo (VAR)', 'Vector autoregression (VAR)')}. ${t('Para as respostas a choques', 'For the responses to shocks')}: install.packages("vars")
d <- na.omit(${all}[${list2r(r.names)}])
y <- ${r.change ? 'apply(as.matrix(d), 2, diff)' : 'as.matrix(d)'}
k <- ncol(y); p <- ${r.lags}; e <- embed(y, p + 1)
for (i in seq_len(k)) { # ${t('uma equação por série', 'one equation per series')}
  full <- lm(e[, i] ~ e[, -(1:k)]); cat("\\n", colnames(y)[i], "\\n"); print(summary(full))
  for (j in setdiff(seq_len(k), i)) { # ${t('Granger: tirar o passado de uma e comparar', 'Granger: drop the past of one and compare')}
    rest <- lm(e[, i] ~ e[, setdiff((k + 1):ncol(e), k * (1:p) + j)])
    cat(colnames(y)[j], "->", colnames(y)[i], "\\n"); print(anova(rest, full))
  }
}
if (requireNamespace("vars", quietly = TRUE)) { m <- vars::VAR(y, p = p); print(vars::irf(m)); print(predict(m, n.ahead = ${r.forecast[0].values.length})) }
`
}
