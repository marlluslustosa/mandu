import type { T } from '../i18n.ts'
import type { Cell, Criterion, ScatterPlot, Table } from '../report/types.ts'
import { text2r, tick } from './columns.ts'
import type { Line } from './likelihood.ts'
import type { Jump } from './rare.ts'
import { PAST, type Rare, type RareMethod } from './rare.compute.ts'
import type { Special } from './special.ts'
import { lineName } from './special.report.ts'
import { coef, from, mark, num, percent, pvalue, range95 } from './text.ts'

export const rareNames = (t: T): Record<RareMethod, string> => ({
  dynamic: t('O valor de hoje depende do valor anterior (painel dinâmico)', 'Today’s value depends on the previous one (dynamic panel)'),
  mixed: t('Pessoas em grupos, com sim ou não ou contagem (multinível)', 'People in groups, with yes or no or a count (multilevel)'),
  matched: t('Os casos vêm em pares ou conjuntos (logística condicional)', 'Cases come in pairs or sets (conditional logistic)'),
  share: t('O resultado é uma parte de um todo, como 35% (proporção)', 'The outcome is a share of a whole, such as 35% (proportion)'),
  zeros: t('O resultado é uma contagem com zeros demais (zeros em excesso)', 'The outcome is a count with too many zeros (excess zeros)'),
  positive: t('Valores sempre positivos e muito desiguais, como salário (gama)', 'Always positive and very uneven values, such as salary (gamma)'),
  cutoff: t('Um ponto de corte decide quem recebe (regressão descontínua)', 'A cutoff decides who receives it (regression discontinuity)'),
})
export const rareShorts = (t: T): Record<RareMethod, string> => ({
  dynamic: t('painel dinâmico', 'dynamic panel'), mixed: t('regressão multinível de sim ou não ou contagem', 'multilevel regression for yes or no or counts'), matched: t('logística condicional', 'conditional logistic regression'),
  share: t('regressão para proporção', 'regression for a proportion'), zeros: t('contagem com zeros em excesso', 'count with excess zeros'), positive: t('regressão gama', 'gamma regression'), cutoff: t('regressão descontínua', 'regression discontinuity'),
})
export const modelName = (id: 'poisson' | 'negbin' | 'zip' | 'zinb', t: T) => ({ poisson: 'Poisson', negbin: t('Binomial negativa', 'Negative binomial'), zip: t('Poisson com zeros em excesso', 'Poisson with excess zeros'), zinb: t('Binomial negativa com zeros em excesso', 'Negative binomial with excess zeros') })[id]

interface Parts {
  t: T
  effects(title: string, v: Line[], note?: string, detail?: boolean): Table
  beside(title: string, a: [string, Line[]], b: [string, Line[]], note: string): Table
  checks(title: string, rows: [string, number | null, number | null, Cell['status']?][], note?: string): Table
  sizes(rows: { head: string; cells: Cell[] }[]): Table
  count(head: string, v: number | string, digits?: number): { head: string; cells: Cell[] }
  found(v: Line[]): void
  slopes(v: Line[]): Line[]
  sig(x: Line): boolean
  common: string; bold: string; still: string
}
interface Written { lead: string; criteria: Criterion[]; tables: Table[]; advice: string[]; first: string[]; scatters?: ScatterPlot[] }

export function rareSection(r: Special, x: Rare, p: Parts): Written {
  const { t, effects, beside, checks, sizes, count, bold } = p
  const w: Written = { lead: '', criteria: [], tables: [], advice: [], first: [] }
  const whole = (v: number) => num(v, t, Number.isInteger(v) ? 0 : 2)
  /** O efeito multiplicado: razões, com o coeficiente ao lado. */
  const ratios = (title: string, name: string, v: Line[], note: string): Table => ({
    title, corner: t('Variável', 'Variable'), columns: [name, ...range95(t), pvalue(t), t('Coeficiente', 'Coefficient'), t('Erro-padrão', 'Standard error')], note: `${note} ${bold}`,
    rows: v.map((l) => ({ head: lineName(l, t), cells: [{ v: Math.exp(l.b), strong: !!l.variable && p.sig(l) }, { v: Math.exp(l.low) }, { v: Math.exp(l.high) }, { v: l.p, p: true }, coef(l.b), coef(l.se)] })),
  })
  const odds = t('Razão de chances', 'Odds ratio')
  const aboveOne = t('Acima de 1, aumenta; abaixo de 1, diminui.', 'Above 1, it increases; below 1, it decreases.')
  const say = (pt: string, en: string) => w.advice.push(t(pt, en))

  if (x.kind === 'mixed') {
    const yes = x.family === 'logit'
    const real = x.test.p < 0.05
    w.lead = yes ? t(`O que muda a chance de ${r.outcome} ser “${r.levels![1]}”, sabendo que cada ${x.group} tem o seu próprio ponto de partida. São ${x.groups} grupos.`, `What changes the odds of ${r.outcome} being “${r.levels![1]}”, knowing that each ${x.group} has its own starting point. There are ${x.groups} groups.`)
      : t(`O que muda a contagem de ${r.outcome}, sabendo que cada ${x.group} tem o seu próprio ponto de partida. São ${x.groups} grupos.`, `What changes the count of ${r.outcome}, knowing that each ${x.group} has its own starting point. There are ${x.groups} groups.`)
    w.criteria.push(from('pinheiro1995', t('Cada grupo ganha um ponto de partida próprio, e o modelo calcula o quanto eles variam. A conta usa quadratura adaptativa, com 15 pontos.', 'Each group gets its own starting point, and the model calculates how much they vary. The calculation uses adaptive quadrature, with 15 points.')))
    w.tables.push(
      ratios(t('Efeito de cada variável', 'Effect of each variable'), yes ? odds : t('Razão entre contagens', 'Rate ratio'), r.terms, `${aboveOne} ${t(`O efeito vale para pessoas do mesmo grupo de ${x.group}.`, `The effect holds for people in the same ${x.group}.`)}`),
      checks(t('O grupo pesa no resultado?', 'Does the group weigh on the outcome?'), [
        [t('Desvio-padrão entre os grupos', 'Standard deviation between the groups'), x.sigma, null],
        ...(x.icc === undefined ? [] : [[t('Parte da variação que vem do grupo (ICC)', 'Share of the variation from the group (ICC)'), x.icc, null] as [string, number, null]]),
        [t('Teste: os grupos são iguais?', 'Test: are the groups equal?'), x.test.stat, x.test.p],
      ]),
      beside(t('Com e sem os grupos', 'With and without the groups'), [t('Com os grupos', 'With the groups'), r.terms], [t('Sem os grupos', 'Without the groups'), x.plain], t('Coeficientes, antes de virar razão. Com os grupos, costumam ficar um pouco maiores: falam de pessoas do mesmo grupo, e não da média de todas.', 'Coefficients, before turning into ratios. With the groups they tend to be a little larger: they speak of people in the same group, not of the average of everyone.')),
      sizes([count(x.group, x.groups)]),
    )
    p.found(r.terms)
    if (real) say(`${x.group} pesa no resultado${x.icc === undefined ? '' : `: ${percent(x.icc, t)} da variação vem dos grupos`}. Não ignore os grupos.`, `${x.group} weighs on the outcome${x.icc === undefined ? '' : `: ${percent(x.icc, t)} of the variation comes from the groups`}. Do not ignore the groups.`)
    else say(`Não há sinal de que ${x.group} pese no resultado. A regressão comum leva à mesma leitura.`, `There is no sign that ${x.group} weighs on the outcome. The ordinary regression leads to the same reading.`)
    if (x.groups < 20) say(`São só ${x.groups} grupos: a diferença entre eles é medida com pouca precisão.`, `There are only ${x.groups} groups: the difference between them is measured with little precision.`)
  } else if (x.kind === 'matched') {
    w.lead = t(`O que muda a chance de ${r.outcome} ser “${r.levels![1]}”, comparando só os casos que têm o mesmo valor em ${x.group}.`, `What changes the odds of ${r.outcome} being “${r.levels![1]}”, comparing only cases with the same ${x.group}.`)
    w.criteria.push(from('mcfadden1974', t('A conta pergunta: dentro deste conjunto, por que foi este, e não outro? O que é igual para todos do conjunto sai da conta, medido ou não.', 'The calculation asks: within this set, why this one and not another? Whatever is the same for everyone in the set leaves the calculation, measured or not.')))
    w.tables.push(
      ratios(t('Efeito de cada variável', 'Effect of each variable'), odds, r.terms, aboveOne),
      checks(t('O modelo explica o resultado?', 'Does the model explain the outcome?'), [[t('Qui-quadrado do modelo', 'Model chi-square'), r.test!.stat, r.test!.p], [t('Pseudo-R² de McFadden', 'McFadden pseudo-R²'), r.r2!, null]]),
      sizes([count(t('Conjuntos usados', 'Sets used'), x.sets), count(t('Casos nesses conjuntos', 'Cases in those sets'), x.rows), ...(x.idle ? [count(t('Conjuntos sem diferença no resultado, fora da conta', 'Sets with no difference in the outcome, left out'), x.idle)] : [])]),
    )
    p.found(r.terms)
    if (x.fixed.length) say(`${x.fixed.join(', ')} não ${x.fixed.length > 1 ? 'mudam' : 'muda'} dentro dos conjuntos: o efeito não pode ser medido aqui.`, `${x.fixed.join(', ')} ${x.fixed.length > 1 ? 'do' : 'does'} not change within the sets: the effect cannot be measured here.`)
    if (x.idle > x.sets) say(`Em ${x.idle} de ${x.idle + x.sets} conjuntos todos deram a mesma resposta, e eles nada informam aqui. Diga isso no trabalho.`, `In ${x.idle} of ${x.idle + x.sets} sets everyone gave the same answer, and they tell nothing here. Say so in the paper.`)
  } else if (x.kind === 'zeros') {
    const own = x.models.find((m) => m.id === (x.family === 'poisson' ? 'zip' : 'zinb'))!
    const plain = x.models.filter((m) => m.id === 'poisson' || m.id === 'negbin').sort((a, b) => a.aic - b.aic)[0]
    const least = Math.min(...x.models.map((m) => m.aic))
    const wins = own.aic < plain.aic - 2
    w.lead = t(`O que explica ${r.outcome}, quando ${x.seen} de ${r.n} casos têm zero. O modelo separa dois tipos de zero: quem nunca teria nenhum e quem só não teve desta vez.`, `What explains ${r.outcome}, when ${x.seen} of ${r.n} cases have zero. The model separates two kinds of zero: those who would never have any and those who just had none this time.`)
    w.criteria.push(
      from('lambert1992', t('Modelo com zeros em excesso: uma parte calcula a chance de ser “sempre zero”; a outra, a contagem de quem não é.', 'Model with excess zeros: one part calculates the chance of being “always zero”; the other, the count of those who are not.')),
      { text: t('AIC: compara os modelos, e o menor é o melhor. Diferença de até 2 é empate; nesse caso, fique com o mais simples.', 'AIC: compares the models, and the lowest is the best. A difference of up to 2 is a tie; in that case, keep the simplest.'), source: '' },
    )
    w.tables.push(
      ratios(t('Quanto: o que muda a contagem', 'How many: what changes the count'), t('Razão entre contagens', 'Rate ratio'), r.terms, t('Entre quem pode ter algum. Razão de 1,20 quer dizer 20% a mais na contagem.', 'Among those who may have some. A ratio of 1.20 means 20% more in the count.')),
      ratios(t('Sempre zero: o que leva a nunca ter', 'Always zero: what leads to never having any'), odds, x.always, t('Acima de 1, aumenta a chance de nunca ter nenhum.', 'Above 1, it raises the odds of never having any.')),
      { title: t('Que modelo explica melhor os zeros?', 'Which model explains the zeros best?'), corner: t('Modelo', 'Model'), columns: ['AIC', t('Zeros esperados', 'Expected zeros')], note: t(`Nos dados, são ${x.seen} zeros.`, `In the data, there are ${x.seen} zeros.`), rows: x.models.map((m) => ({ head: modelName(m.id, t), cells: [{ v: m.aic, digits: 1, strong: m.aic === least }, { v: m.zeros, digits: 0 }] })) },
      sizes([count(t('Casos com zero', 'Cases with zero'), x.seen), ...(x.theta ? [count(t('Dispersão (θ)', 'Dispersion (θ)'), x.theta, 3)] : [])]),
    )
    p.found(r.terms)
    const never = p.slopes(x.always).filter(p.sig)
    if (never.length) say(`Mudam a chance de nunca ter nenhum: ${never.map((l) => `${lineName(l, t)} (${l.b > 0 ? 'aumenta' : 'diminui'})`).join(', ')}.`, `They change the odds of never having any: ${never.map((l) => `${lineName(l, t)} (${l.b > 0 ? 'raises' : 'lowers'})`).join(', ')}.`)
    if (wins) say(`O modelo com zeros em excesso explica melhor do que a contagem comum: AIC de ${num(own.aic, t, 1)} contra ${num(plain.aic, t, 1)}.`, `The model with excess zeros explains better than the ordinary count: AIC of ${num(own.aic, t, 1)} against ${num(plain.aic, t, 1)}.`)
    else say(`A contagem comum (${modelName(plain.id, t)}) explica tão bem quanto esta, e é mais simples. Prefira a regressão de contagem.`, `The ordinary count (${modelName(plain.id, t)}) explains as well as this one, and is simpler. Prefer the count regression.`)
  } else if (x.kind === 'share') {
    const points = (v: number): Cell => { const c = coef(100 * v); return { ...c, digits: c.digits ?? 1 } }
    w.lead = t(`O que muda ${r.outcome}, que é uma parte de um todo e fica sempre entre 0% e 100%.`, `What changes ${r.outcome}, which is a share of a whole and always stays between 0% and 100%.`)
    w.criteria.push(
      from('papke1996', t('Logit para proporções: nunca prevê menos de 0% nem mais de 100%, e aceita casos que estejam bem nos extremos. Os erros-padrão são robustos.', 'Logit for proportions: it never predicts less than 0% or more than 100%, and accepts cases right at the ends. The standard errors are robust.')),
      from('wooldridge2010', t('O efeito médio é a mudança na proporção, calculada para cada caso e depois tirada a média.', 'The average effect is the change in the proportion, calculated for each case and then averaged.')),
    )
    w.tables.push(
      { title: t('Efeito de cada variável, em pontos percentuais', 'Effect of each variable, in percentage points'), corner: t('Variável', 'Variable'), columns: [t('Pontos percentuais', 'Percentage points'), t('Erro-padrão', 'Standard error'), pvalue(t), ...range95(t)], note: `${t('Um valor de 5 quer dizer: uma unidade a mais aumenta a proporção em 5 pontos, como de 40% para 45%.', 'A value of 5 means: one more unit raises the proportion by 5 points, as from 40% to 45%.')} ${bold}`, rows: r.margins!.map((l) => ({ head: lineName(l, t), cells: [{ ...points(l.b), strong: p.sig(l) }, points(l.se), { v: l.p, p: true }, points(l.low), points(l.high)] })) },
      effects(t('Coeficientes do logit', 'Logit coefficients'), r.terms, t('Servem para o sinal e para o teste, e não para o tamanho do efeito.', 'They serve for the sign and the test, not for the size of the effect.'), true),
      sizes([count(t('Casos em 0%', 'Cases at 0%'), x.none), count(t('Casos em 100%', 'Cases at 100%'), x.all)]),
    )
    p.found(r.margins!)
    if (x.percent) say(`${r.outcome} estava de 0 a 100 e foi dividida por 100 para a conta.`, `${r.outcome} was from 0 to 100 and was divided by 100 for the calculation.`)
  } else if (x.kind === 'positive') {
    w.lead = t(`O que aumenta ou diminui ${r.outcome}, com o efeito em porcentagem.`, `What increases or decreases ${r.outcome}, with the effect as a percentage.`)
    w.criteria.push(from('mccullagh1989', t('Regressão gama com ligação logarítmica: para valores sempre positivos, em que os casos altos também variam mais. O efeito multiplica, em vez de somar.', 'Gamma regression with a log link: for always-positive values, in which the high cases also vary more. The effect multiplies instead of adding.')))
    w.tables.push(
      { title: t('Efeito de cada variável, em porcentagem', 'Effect of each variable, as a percentage'), corner: t('Variável', 'Variable'), columns: [t('Mudança (%)', 'Change (%)'), ...range95(t), pvalue(t), t('Coeficiente', 'Coefficient'), t('Erro-padrão', 'Standard error')], note: `${t(`Mudança em ${r.outcome} quando a variável sobe uma unidade, com as outras paradas.`, `Change in ${r.outcome} when the variable goes up one unit, with the others still.`)} ${bold}`, rows: p.slopes(r.terms).map((l) => ({ head: lineName(l, t), cells: [{ v: 100 * Math.expm1(l.b), digits: 1, strong: p.sig(l) }, { v: 100 * Math.expm1(l.low), digits: 1 }, { v: 100 * Math.expm1(l.high), digits: 1 }, { v: l.p, p: true }, coef(l.b), coef(l.se)] })) },
      effects(t('A regressão comum, na unidade dos dados', 'The ordinary regression, in the unit of the data'), x.ols, t('Serve para comparar o sinal. Aqui o efeito soma, e no modelo gama ele multiplica.', 'It serves to compare the sign. Here the effect adds, and in the gamma model it multiplies.'), true),
      sizes([count(t('Parte explicada (desvio)', 'Share explained (deviance)'), percent(r.r2!, t, 1)), count(t('Dispersão', 'Dispersion'), x.dispersion, 3)]),
    )
    p.found(r.terms)
  } else if (x.kind === 'dynamic') {
    const past = r.terms[0]
    const shaky = x.ar2 && x.ar2.p < 0.05
    const wrong = x.hansen && x.hansen.p < 0.05
    w.lead = t(`O que explica ${r.outcome} em ${x.units} unidades de ${x.group}, sabendo que o valor de hoje depende do valor do momento anterior.`, `What explains ${r.outcome} in ${x.units} units of ${x.group}, knowing that today’s value depends on the value of the previous moment.`)
    w.criteria.push(
      from('arellano1991', t('Método de Arellano e Bond: olha a mudança de um momento para o outro e usa os valores mais antigos do resultado como instrumentos. Serve para muitas unidades e poucos momentos.', 'Arellano and Bond method: looks at the change from one moment to the next and uses the older values of the outcome as instruments. It suits many units and few moments.')),
      from('hansen1982', t('Teste de Hansen com valor-p abaixo de 0,05: os instrumentos não servem. Muito perto de 1, desconfie: há instrumentos demais.', 'Hansen test with a p-value below 0.05: the instruments do not serve. Very close to 1, be suspicious: there are too many instruments.')),
      from('windmeijer2005', t('Dois passos, com os erros-padrão corrigidos para amostras pequenas.', 'Two steps, with the standard errors corrected for small samples.')),
    )
    w.tables.push(
      effects(t('Efeito de cada variável', 'Effect of each variable'), r.terms, `${p.still} ${bold}`),
      checks(t('Dá para confiar?', 'Can it be trusted?'), [
        [t('Os instrumentos servem? (Hansen)', 'Do the instruments serve? (Hansen)'), x.hansen?.stat ?? null, x.hansen?.p ?? null, x.hansen ? mark(x.hansen.p >= 0.05) : undefined],
        [t('Sobras ligadas às do momento anterior (AR1)', 'Leftovers linked to those of the previous moment (AR1)'), x.ar1?.stat ?? null, x.ar1?.p ?? null],
        [t('Sobras ligadas às de dois momentos antes (AR2)', 'Leftovers linked to those of two moments before (AR2)'), x.ar2?.stat ?? null, x.ar2?.p ?? null, x.ar2 ? mark(x.ar2.p >= 0.05) : undefined],
      ], t('A ligação com o momento anterior (AR1) é esperada. A de dois momentos antes (AR2) não pode existir: aí os instrumentos deixam de servir.', 'The link with the previous moment (AR1) is expected. That of two moments before (AR2) must not exist: then the instruments stop serving.')),
      ...(x.long.length ? [effects(t('Efeito no longo prazo, depois que tudo se acomoda', 'Long-run effect, after everything settles'), x.long, t('Soma o efeito de agora com o que ele carrega para os momentos seguintes.', 'Adds the effect of now to what it carries into the next moments.'))] : []),
      beside(t('Um passo e dois passos', 'One step and two steps'), [t('Dois passos', 'Two steps'), r.terms], [t('Um passo', 'One step'), x.first], t('Números parecidos dão segurança.', 'Similar numbers give confidence.')),
      sizes([count(x.group, x.units), count(t('Mudanças entre momentos', 'Changes between moments'), x.rows), count(t('Instrumentos', 'Instruments'), x.instruments)]),
    )
    p.found(r.terms)
    w.first.push(past.p < 0.05 ? t(`O passado pesa: cada unidade a mais no momento anterior leva ${num(past.b, t, 2)} para o seguinte.`, `The past weighs: each extra unit at the previous moment carries ${num(past.b, t, 2)} into the next one.`) : t('Não há sinal de que o valor anterior pese no seguinte. O painel comum, com efeitos fixos, basta.', 'There is no sign that the previous value weighs on the next one. The ordinary panel, with fixed effects, is enough.'))
    if (Math.abs(past.b) >= 0.95) say('O passado pesa quase por inteiro: os valores antigos dizem pouco sobre as mudanças, e estes números ficam frágeis.', 'The past weighs almost entirely: the old values tell little about the changes, and these numbers become fragile.')
    if (shaky) say('O teste AR2 deu abaixo de 0,05: os instrumentos não servem. Não use este resultado.', 'The AR2 test was below 0.05: the instruments do not serve. Do not use this result.')
    if (wrong) say('O teste de Hansen deu abaixo de 0,05: algum instrumento não serve. Trate o resultado como duvidoso e diga isso no trabalho.', 'The Hansen test was below 0.05: some instrument does not serve. Treat the result as doubtful and say so in the paper.')
    if (x.lags < 99 && x.instruments > x.units * 0.8) say(`São ${x.instruments} instrumentos para ${x.units} unidades. Com tantos, o teste de Hansen perde força.`, `There are ${x.instruments} instruments for ${x.units} units. With so many, the Hansen test loses strength.`)
  } else {
    const j = x.jump
    const real = j.p < 0.05
    const unit = (v: number) => num(v, t, Math.abs(v) < 0.1 ? 3 : 2)
    const jumps = (title: string, v: { head: string; jump: Jump }[], note?: string): Table => ({ title, corner: t('Comparação', 'Comparison'), columns: [t('Salto no corte', 'Jump at the cutoff'), ...range95(t), pvalue(t)], ...(note ? { note } : {}), rows: v.map(({ head, jump }) => ({ head, cells: [{ ...coef(jump.effect), strong: jump.p < 0.05 }, coef(jump.low), coef(jump.high), { v: jump.p, p: true }] })) })
    const moved = x.steady.filter((s) => s.jump.p < 0.05)
    w.lead = x.treated ? t(`O efeito de ${x.treated} em ${r.outcome}, comparando quem ficou logo abaixo e logo acima de ${whole(x.cut)} em ${x.running}.`, `The effect of ${x.treated} on ${r.outcome}, comparing those just below and just above ${whole(x.cut)} in ${x.running}.`)
      : t(`Quanto ${r.outcome} salta quando ${x.running} passa de ${whole(x.cut)}, comparando quem ficou logo abaixo e logo acima.`, `How much ${r.outcome} jumps when ${x.running} goes past ${whole(x.cut)}, comparing those just below and just above.`)
    w.criteria.push(
      from('thistlethwaite1960', t('Quem ficou um pouco abaixo e um pouco acima do corte é quase igual. Se só um dos lados recebeu algo, a diferença entre eles é efeito disso.', 'Those a little below and a little above the cutoff are almost the same. If only one side received something, the difference between them is its effect.')),
      from('calonico2014', t('A distância do corte é escolhida pelos dados. O intervalo e o valor-p são os corrigidos pelo viés, e por isso o salto pode não ficar no meio da faixa.', 'The distance from the cutoff is chosen by the data. The interval and the p-value are bias-corrected, so the jump may not be in the middle of the range.')),
      from('mccrary2008', t('Teste de McCrary com valor-p abaixo de 0,05: há gente demais de um lado do corte, sinal de que alguns escolheram o lado.', 'McCrary test with a p-value below 0.05: there are too many people on one side of the cutoff, a sign that some chose the side.')),
    )
    w.tables.push(
      jumps(x.treated ? t('Efeito de ter recebido', 'Effect of having received it') : t('Há um salto no corte?', 'Is there a jump at the cutoff?'), [{ head: x.treated ? t(`Efeito de ${x.treated}`, `Effect of ${x.treated}`) : t(`Salto em ${r.outcome}`, `Jump in ${r.outcome}`), jump: j }, ...(x.first ? [{ head: t(`Salto em ${x.treated}`, `Jump in ${x.treated}`), jump: x.first }] : [])], t('Salto: lado de cima menos lado de baixo, bem no corte.', 'Jump: upper side minus lower side, right at the cutoff.')),
      jumps(t('O resultado muda com a distância?', 'Does the result change with the distance?'), [...x.wider.map((v) => ({ times: v.times, jump: v.jump })), { times: 1, jump: j }].sort((a, b) => a.times - b.times).map((v) => ({ head: t(`Até ${unit(x.h * v.times)} do corte${v.times === 1 ? ' (escolhida)' : ''}`, `Up to ${unit(x.h * v.times)} from the cutoff${v.times === 1 ? ' (chosen)' : ''}`), jump: v.jump })), t('Saltos parecidos dão segurança.', 'Similar jumps give confidence.')),
      ...(x.steady.length ? [jumps(t('O que não deveria saltar', 'What should not jump'), x.steady.map((s) => ({ head: s.name, jump: s.jump })), t('São coisas decididas antes da regra. Um salto nelas indica que os dois lados já eram diferentes.', 'These are things decided before the rule. A jump in them shows that the two sides were already different.'))] : []),
      checks(t('Alguém escolheu o lado?', 'Did anyone choose the side?'), [[t('Diferença na quantidade de casos junto ao corte (McCrary)', 'Difference in the number of cases next to the cutoff (McCrary)'), x.crowd?.log ?? null, x.crowd?.p ?? null, x.crowd ? mark(x.crowd.p >= 0.05) : undefined]], x.crowd ? t('Em logaritmo: zero quer dizer a mesma quantidade nos dois lados.', 'In logarithm: zero means the same number on both sides.') : t('Há poucos casos ou poucos valores diferentes perto do corte para este teste.', 'There are too few cases or too few different values near the cutoff for this test.')),
      sizes([count(t('Distância usada do corte', 'Distance used from the cutoff'), x.h, 3), count(t('Casos abaixo do corte, dentro dela', 'Cases below the cutoff, within it'), x.inside[0]), count(t('Casos acima do corte, dentro dela', 'Cases above the cutoff, within it'), x.inside[1])]),
    )
    // Só a vizinhança do corte: no gráfico inteiro, o degrau some.
    const span: [number, number] = [Math.max(x.range[0], x.cut - 2.5 * x.h), Math.min(x.range[1], x.cut + 2.5 * x.h)]
    const near = x.bins.filter((v) => v[0] >= span[0] && v[0] <= span[1])
    const all = [...near.map((v) => v[1]), ...x.lines.flat().map((v) => v[1])]
    const [low, high] = [Math.min(...all), Math.max(...all)]
    const pad = (high - low) * 0.08 || 1
    w.scatters = [{ title: t(`${r.outcome} dos dois lados do corte`, `${r.outcome} on both sides of the cutoff`), x: x.running, y: r.outcome, points: near.map(([a, b]) => ({ x: a, y: b })), lines: [{ name: t('Abaixo do corte', 'Below the cutoff'), points: x.lines[0] }, { name: t('Acima do corte', 'Above the cutoff'), points: x.lines[1] }], distinct: true, cross: { x: x.cut }, xRange: span, yRange: [low - pad, high + pad] }]
    const size = unit(j.effect)
    w.first.push(!real ? t(`O salto de ${size} no corte não se separa do acaso.`, `The jump of ${size} at the cutoff cannot be told apart from chance.`)
      : x.treated ? t(`Receber (${x.treated}) muda ${r.outcome} em ${size}, e isso dificilmente é acaso.`, `Receiving it (${x.treated}) changes ${r.outcome} by ${size}, and this is hardly chance.`)
        : t(`Passar do corte muda ${r.outcome} em ${size}, e isso dificilmente é acaso.`, `Going past the cutoff changes ${r.outcome} by ${size}, and this is hardly chance.`))
    if (x.crowd && x.crowd.p < 0.05) say('Há gente demais de um lado do corte. Se as pessoas puderam escolher o lado, a comparação não vale.', 'There are too many people on one side of the cutoff. If people could choose the side, the comparison does not hold.')
    if (moved.length) say(`${moved.map((s) => s.name).join(', ')} também ${moved.length > 1 ? 'saltam' : 'salta'} no corte, e não ${moved.length > 1 ? 'deveriam' : 'deveria'}: os dois lados já eram diferentes.`, `${moved.map((s) => s.name).join(', ')} also ${moved.length > 1 ? 'jump' : 'jumps'} at the cutoff, and should not: the two sides were already different.`)
    if (Math.min(...x.inside) < 30) say(`Há poucos casos perto do corte (${x.inside[0]} abaixo e ${x.inside[1]} acima): o resultado é pouco preciso.`, `There are few cases near the cutoff (${x.inside[0]} below and ${x.inside[1]} above): the result is not very precise.`)
    if (x.first && Math.abs(x.first.effect / x.first.se) < 3.2) say('O corte muda pouco quem recebe. Com um salto tão fraco, o efeito pode enganar.', 'The cutoff changes little who receives it. With such a weak jump, the effect may mislead.')
    say('O efeito vale para quem está perto do corte, e não para todos.', 'The effect holds for those near the cutoff, not for everyone.')
  }
  return w
}

interface Code { start: string; needs(p: string[], body: string): string; right: string; y: string; own(k: string): string[]; sum(v: string[]): string; columns: string[]; t: T }
export const rareColumns = (own: (k: string) => string[]): string[] => ['group', 'moment', 'always', 'running', 'treated'].flatMap(own)
export function rareScript(r: Special, x: Rare, c: Code): string {
  const { start, needs, right, y, own, t } = c
  const at = (v: string) => `d[[${text2r(v)}]]`
  switch (x.kind) {
    case 'mixed': return start + needs(['lme4'], `m <- lme4::glmer(${y} ~ ${right} + (1 | ${tick(x.group)}), data = d, family = ${x.family === 'logit' ? 'binomial' : 'poisson'}, nAGQ = 15)\nprint(summary(m))`)
    case 'matched': return start + needs(['survival'], `library(survival)\nm <- clogit(${r.levels ? `as.integer(${y}) - 1` : y} ~ ${[...new Set(r.terms.map((l) => l.variable!))].map(tick).join(' + ')} + strata(${tick(x.group)}), data = d, method = "exact")\nprint(summary(m))`)
    case 'zeros': return start + needs(['pscl'], `m <- pscl::zeroinfl(${y} ~ ${right}${own('always').length ? ` | ${c.sum(own('always'))}` : ''}, data = d, dist = "${x.family}")\nprint(summary(m))\nprint(AIC(m, ${x.family === 'poisson' ? 'glm' : 'MASS::glm.nb'}(${y} ~ ${right}, data = d${x.family === 'poisson' ? ', family = poisson' : ''})))`)
    case 'share': return `${start}${x.percent ? 'd[[1]] <- d[[1]] / 100\n' : ''}m <- glm(${y} ~ ${right}, data = d, family = quasibinomial)\n${needs(['sandwich', 'lmtest', 'marginaleffects'], 'V <- sandwich::vcovHC(m, type = "HC0") * nrow(d) / (nrow(d) - 1)\nprint(lmtest::coeftest(m, vcov. = V))\nprint(marginaleffects::avg_slopes(m, vcov = unname(V)))')}`
    case 'positive': return `${start}m <- glm(${y} ~ ${right}, data = d, family = Gamma("log"))\nprint(summary(m))\nprint(100 * (exp(coef(m)) - 1))\n`
    case 'dynamic': {
      const moving = [...new Set(r.terms.filter((l) => l.variable !== PAST).map((l) => l.variable!))]
      const short = (v: string) => (v === r.outcome ? 'y' : v === x.group ? 'g' : v === x.time ? 'm' : `x${own('predictors').indexOf(v) + 1}`)
      return `${start}names(d) <- c(${c.columns.map((v) => `"${short(v)}"`).join(', ')}) # ${t('nomes curtos, na mesma ordem', 'short names, in the same order')}\n${needs(['plm'], `library(plm)\nm <- pgmm(y ~ lag(y, 1)${moving.map((v) => ` + ${short(v)}`).join('')} | lag(y, 2:${x.lags}), data = pdata.frame(d, index = c("g", "m")), effect = "individual", model = "twosteps", transformation = "d")\nprint(summary(m, robust = TRUE))`)}`
    }
    default: return `${start}${needs(['rdrobust'], `m <- rdrobust::rdrobust(${at(r.outcome)}, ${at(x.running)}, c = ${x.cut}${x.treated ? `, fuzzy = as.integer(factor(${at(x.treated)})) - 1` : ''})\nsummary(m)\nrdrobust::rdplot(${at(r.outcome)}, ${at(x.running)}, c = ${x.cut})`)}`
  }
}
