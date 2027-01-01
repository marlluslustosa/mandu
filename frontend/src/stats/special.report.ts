import type { T } from '../i18n.ts'
import type { Cell, Criterion, ScatterPlot, Section, Table } from '../report/types.ts'
import { list2r, text2r, tick } from './columns.ts'
import { rareColumns, rareNames, rareScript, rareSection, rareShorts } from './rare.report.ts'
import { isRare, PAST, type RareMethod } from './rare.compute.ts'
import type { Line, Method, Special, SpecialOptions } from './special.ts'
import { cases, coef, from, mark, num, percent, pvalue, range95 } from './text.ts'

/** Como a janela pergunta, sem o nome técnico antes da hora. */
export const methodName = (m: Method, t: T): string => ({
  panel: t('As mesmas pessoas, empresas ou lugares aparecem várias vezes (painel)', 'The same people, companies or places appear several times (panel)'),
  cluster: t('As pessoas vêm em grupos, como turmas ou cidades (erros por grupo)', 'People come in groups, such as classes or cities (errors by group)'),
  binary: t('O resultado é sim ou não, e quero o efeito em pontos percentuais (probit)', 'The outcome is yes or no, and I want the effect in percentage points (probit)'),
  limit: t('Muitas respostas paradas no mínimo ou no máximo, como zero horas (tobit)', 'Many answers stuck at the minimum or maximum, such as zero hours (tobit)'),
  quantile: t('Interessam a mediana ou as pontas, e não a média (quantis)', 'The median or the ends matter, not the mean (quantiles)'),
  selection: t('O resultado só existe para uma parte das pessoas (seleção de Heckman)', 'The outcome only exists for some of the people (Heckman selection)'),
  ...rareNames(t),
  instrument: t('Causa e efeito podem estar misturados, e tenho uma variável que ajuda a separar (variável instrumental)', 'Cause and effect may be mixed, and I have a variable that helps separate them (instrumental variable)'),
})[m]
export const methodShort = (m: Method, t: T): string => ({
  panel: t('regressão para painel', 'panel regression'), cluster: t('regressão com erros por grupo', 'regression with errors by group'), binary: t('efeito em pontos percentuais', 'effect in percentage points'),
  limit: t('regressão tobit', 'tobit regression'), quantile: t('regressão quantílica', 'quantile regression'), selection: t('regressão com seleção', 'regression with selection'), ...rareShorts(t), instrument: t('regressão com variável instrumental', 'instrumental variable regression'),
})[m]
export const lineName = (x: Line, t: T): string => (!x.variable ? t('(constante)', '(intercept)') : x.variable === PAST ? t('O resultado no momento anterior', 'The outcome at the previous moment') : x.level ? t(`${x.variable}: ${x.level} (em relação a ${x.reference})`, `${x.variable}: ${x.level} (compared with ${x.reference})`) : x.variable)
/** "na mediana", "nos 10% mais baixos": o lugar da fila que um quantil aponta. */
export const place = (tau: number, t: T): string => (tau === 0.5 ? t('Mediana', 'Median') : t(`${num(100 * tau, t, 0)}% de baixo`, `Lowest ${num(100 * tau, t, 0)}%`))

export function specialSection(r: Special, t: T): Section {
  const sig = (x: Line) => x.p < 0.05
  const slopes = (v: Line[]) => v.filter((x) => x.variable)
  const names = (v: Line[]) => v.map((x) => lineName(x, t)).join(', ')
  const base = [t('Coeficiente', 'Coefficient'), t('Erro-padrão', 'Standard error'), pvalue(t), ...range95(t)]
  const row = (x: Line) => ({ head: lineName(x, t), cells: [{ ...coef(x.b), strong: !!x.variable && sig(x) }, coef(x.se), { v: x.p, p: true }, coef(x.low), coef(x.high)] as Cell[] })
  const effects = (title: string, v: Line[], note?: string, detail = false): Table => ({ title, corner: t('Variável', 'Variable'), columns: base, rows: v.map(row), ...(note ? { note } : {}), ...(detail ? { detail } : {}) })
  const bold = t('Em negrito, valor-p abaixo de 0,05.', 'In bold, p-value below 0.05.')
  const still = t(`Coeficiente: quanto ${r.outcome} muda quando a variável sobe uma unidade, com as outras paradas.`, `Coefficient: how much ${r.outcome} changes when the variable goes up one unit, with the others still.`)
  const checks = (title: string, rows: [string, number | null, number | null, Cell['status']?][], note?: string): Table => ({
    title, corner: t('O que se confere', 'What is checked'), columns: [t('Valor', 'Value'), pvalue(t)], ...(note ? { note } : {}),
    rows: rows.map(([head, v, p, status]) => ({ head, cells: [{ v, digits: 2, ...(status ? { status } : {}) }, { v: p, p: true }] })),
  })
  /** As mesmas variáveis em duas contas, lado a lado. */
  const beside = (title: string, a: [string, Line[]], b: [string, Line[]], note: string): Table => ({
    title, corner: t('Variável', 'Variable'), columns: [a[0], pvalue(t), b[0], pvalue(t)], note,
    rows: slopes(a[1]).map((x) => { const y = b[1].find((z) => z.variable === x.variable && z.level === x.level); return { head: lineName(x, t), cells: [{ ...coef(x.b), strong: sig(x) }, { v: x.p, p: true }, y ? { ...coef(y.b), strong: sig(y) } : { v: null }, { v: y?.p ?? null, p: true }] } }),
  })
  const count = (head: string, v: number | string, digits = 0) => ({ head, cells: [typeof v === 'number' ? { v, digits } : { v }] as Cell[] })
  const sizes = (rows: { head: string; cells: Cell[] }[]): Table => ({ title: t('O que entrou na conta', 'What entered the calculation'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value')], detail: true, rows: [count(t('Casos', 'Cases'), r.n), ...rows] })
  const change = (b: Line[], usual: Line[]) => slopes(b).filter((x) => { const y = usual.find((z) => z.variable === x.variable && z.level === x.level); return y && (sig(x) !== sig(y) || (sig(x) && sig(y) && x.b * y.b < 0)) })
  const common = t('Regressão comum', 'Ordinary regression')
  const criteria: Criterion[] = [{ text: t('Valor-p abaixo de 0,05: dificilmente o efeito é só acaso.', 'P-value below 0.05: the effect is hardly just chance.'), source: '' }]
  const tables: Table[] = []
  const advice: string[] = []
  let lead = ''
  let scatters: ScatterPlot[] | undefined
  const found = (v: Line[]) => {
    const [yes, no] = [slopes(v).filter(sig), slopes(v).filter((x) => !sig(x))]
    advice.push(yes.length ? t(`Com efeito que dificilmente é acaso: ${names(yes)}.`, `With an effect that is hardly chance: ${names(yes)}.`) + (no.length ? t(` Sem evidência de efeito: ${names(no)}.`, ` No evidence of an effect: ${names(no)}.`) : '') : t('Nenhuma variável mostrou efeito que se separe do acaso.', 'No variable showed an effect that stands apart from chance.'))
  }

  if (r.rare) {
    const x = rareSection(r, r.rare, { t, effects, beside, checks, sizes, count, found, slopes, sig, common, bold, still })
    lead = x.lead; criteria.push(...x.criteria); tables.push(...x.tables); advice.unshift(...x.first); advice.push(...x.advice); scatters = x.scatters
  } else if (r.panel) {
    const p = r.panel
    const fixed = p.chosen === 'fixed'
    const own = t(`cada ${p.group}`, `each ${p.group}`)
    lead = t(`O que explica ${r.outcome}, acompanhando ${p.groups} unidades de ${p.group}, ${p.least === p.most ? `${p.least} vezes cada uma` : `de ${p.least} a ${p.most} vezes`}.`, `What explains ${r.outcome}, following ${p.groups} units of ${p.group}, ${p.least === p.most ? `${p.least} times each` : `${p.least} to ${p.most} times`}.`)
    criteria.push(
      from('wooldridge2010', t(`Efeitos fixos: compara ${own} só com o próprio passado. O que não muda no tempo, medido ou não, sai da conta. Efeitos aleatórios: compara também as unidades entre si, e só vale se essas diferenças fixas não tiverem relação com as variáveis.`, `Fixed effects: compares ${own} only with its own past. What does not change in it, measured or not, leaves the calculation. Random effects: also compares them with each other, and only holds if these fixed differences are unrelated to the variables.`)),
      from('hausman1978', t('Teste de Hausman com valor-p abaixo de 0,05: as duas contas discordam; fique com os efeitos fixos.', 'Hausman test with a p-value below 0.05: the two calculations disagree; stay with the fixed effects.')),
      ...(p.errors === 'cluster' ? [from('cameron2015', t('Erros-padrão por grupo: aceitam que as medidas da mesma unidade se pareçam.', 'Standard errors by group: they accept that measures of the same unit are alike.'))] : []),
    )
    tables.push(
      effects(fixed ? t('Efeito de cada variável (efeitos fixos)', 'Effect of each variable (fixed effects)') : t('Efeito de cada variável (efeitos aleatórios)', 'Effect of each variable (random effects)'), r.terms, [still, p.time ? t(`O que mudou para todos em cada ${p.time} já foi descontado.`, `What changed for everyone in each ${p.time} is already discounted.`) : '', bold].filter(Boolean).join(' ')),
      beside(t('Efeitos fixos e aleatórios, lado a lado', 'Fixed and random effects, side by side'), [t('Fixos', 'Fixed'), p.fixed], [t('Aleatórios', 'Random'), p.random.filter((x) => !p.dropped.includes(x.variable ?? ''))], t('Números parecidos nas duas colunas dão segurança. Números distantes pedem os efeitos fixos.', 'Similar numbers in both columns give confidence. Distant numbers call for the fixed effects.')),
      ...(p.dropped.length ? [effects(t('O que não muda no tempo (só os efeitos aleatórios medem)', 'What does not change over time (only the random effects measure it)'), p.random.filter((x) => p.dropped.includes(x.variable ?? '')), bold)] : []),
      checks(t('Qual das duas usar?', 'Which one to use?'), [
        [t('Hausman: as duas contas discordam?', 'Hausman: do the two disagree?'), p.hausman?.stat ?? null, p.hausman?.p ?? null],
        [t(`F: as unidades de ${p.group} são diferentes entre si?`, `F: do the units of ${p.group} differ from each other?`), p.same.stat, p.same.p],
        ...(p.years ? [[t(`F: ${p.time} faz diferença?`, `F: does ${p.time} make a difference?`), p.years.stat, p.years.p] as [string, number, number]] : []),
      ], p.hausman ? undefined : t('O teste de Hausman não teve solução com estes dados.', 'The Hausman test had no solution with these data.') + (p.asked ? '' : t(' Por segurança, ficaram os efeitos fixos.', ' To be safe, the fixed effects were kept.'))),
      sizes([count(p.group, p.groups), count(t('Variação explicada dentro de cada unidade (R²)', 'Variation explained within each unit (R²)'), percent(p.within, t, 1)), count(t('Parte da variação que vem das diferenças fixas entre as unidades (ρ)', 'Share of the variation from fixed differences between units (ρ)'), percent(p.rho, t, 1))]),
    )
    found(r.terms)
    const apart = !!p.hausman && p.hausman.p < 0.05
    if (p.asked) advice.push(fixed
      ? t('Você pediu os efeitos fixos: eles comparam cada unidade só com ela mesma.', 'You asked for the fixed effects: they compare each unit only with itself.') + (p.hausman && !apart ? t(' O teste de Hausman não viu diferença entre as duas contas; os aleatórios também serviriam.', ' The Hausman test saw no difference between the two; the random ones would also do.') : '')
      : t('Você pediu os efeitos aleatórios.', 'You asked for the random effects.') + (apart ? t(' Cuidado: o teste de Hausman indica os fixos, porque as diferenças entre as unidades se misturam com as variáveis.', ' Careful: the Hausman test points to the fixed ones, because the differences between units mix with the variables.') : ''))
    else advice.push(fixed
      ? p.hausman ? t('O teste de Hausman indica os efeitos fixos: as diferenças entre as unidades se misturam com as variáveis, e compará-las entre si enganaria.', 'The Hausman test points to the fixed effects: the differences between units mix with the variables, and comparing them with each other would mislead.') : t('Use os efeitos fixos, a escolha mais segura quando o teste de Hausman não tem solução.', 'Use the fixed effects, the safest choice when the Hausman test has no solution.')
      : t('O teste de Hausman não viu diferença entre as duas contas. Por isso, ficaram os efeitos aleatórios, mais precisos.', 'The Hausman test saw no difference between the two. So the random effects, more precise, were kept.'))
    if (p.dropped.length && fixed) advice.push(t(`${p.dropped.join(', ')} não ${p.dropped.length > 1 ? 'mudam' : 'muda'} no tempo; os efeitos fixos já ${p.dropped.length > 1 ? 'as descontam, e não as medem' : 'a descontam, e não a medem'}.`, `${p.dropped.join(', ')} ${p.dropped.length > 1 ? 'do' : 'does'} not change over time; the fixed effects already discount ${p.dropped.length > 1 ? 'them and do not measure them' : 'it and do not measure it'}.`))
    if (!p.time) advice.push(t('Se algo mudou para todos ao mesmo tempo, como uma crise, diga também qual é a coluna do momento.', 'If something changed for everyone at the same time, such as a crisis, also say which column holds the moment.'))
  } else if (r.instrument) {
    const i = r.instrument
    const weak = i.first.filter((x) => x.stat < 10)
    lead = t(`O efeito de ${i.endogenous.join(', ')} em ${r.outcome}, usando só a parte que vem de ${i.instruments.join(', ')}.`, `The effect of ${i.endogenous.join(', ')} on ${r.outcome}, using only the part that comes from ${i.instruments.join(', ')}.`)
    criteria.push(
      from('wooldridge2010', t('Um bom instrumento muda a causa estudada e só chega ao resultado por meio dela. A primeira parte se testa; a segunda, não: é preciso defendê-la com argumentos.', 'A good instrument changes the studied cause and only reaches the outcome through it. The first part can be tested; the second cannot: it must be defended with arguments.')),
      from('staiger1997', t('F do primeiro passo a partir de 10: o instrumento é forte. Abaixo disso, o resultado pode enganar.', 'F of the first step from 10: the instrument is strong. Below that, the result may mislead.')),
      ...(i.sargan ? [from('sargan1958', t('Teste de Sargan com valor-p abaixo de 0,05: algum instrumento parece chegar ao resultado por outro caminho.', 'Sargan test with a p-value below 0.05: some instrument seems to reach the outcome by another path.'))] : []),
    )
    tables.push(
      effects(t('Efeito de cada variável', 'Effect of each variable'), r.terms, `${still} ${bold}`),
      checks(t('O instrumento serve?', 'Does the instrument work?'), [
        ...i.first.map((x): [string, number, number, Cell['status']] => [t(`Força do instrumento para ${x.variable} (F)`, `Strength of the instrument for ${x.variable} (F)`), x.stat, x.p, mark(x.stat >= 10)]),
        [t('Causa e efeito estavam misturados? (Wu-Hausman)', 'Were cause and effect mixed? (Wu-Hausman)'), i.wu.stat, i.wu.p],
        ...(i.sargan ? [[t('Os instrumentos concordam entre si? (Sargan)', 'Do the instruments agree with each other? (Sargan)'), i.sargan.stat, i.sargan.p, mark(i.sargan.p >= 0.05)] as [string, number, number, Cell['status']]] : []),
      ]),
      beside(t('Comparação com a regressão comum', 'Comparison with the ordinary regression'), [t('Com o instrumento', 'With the instrument'), r.terms], [common, i.ols], t('Se os números mudam muito, a regressão comum misturava causa e efeito, ou o instrumento tem problema.', 'If the numbers change a lot, the ordinary regression mixed cause and effect, or the instrument has a problem.')),
      sizes([]),
    )
    found(r.terms)
    if (weak.length) advice.push(t(`O instrumento é fraco para ${weak.map((x) => x.variable).join(', ')} (F = ${num(weak[0].stat, t)}). Não confie neste efeito; procure outro instrumento.`, `The instrument is weak for ${weak.map((x) => x.variable).join(', ')} (F = ${num(weak[0].stat, t)}). Do not trust this effect; look for another instrument.`))
    advice.push(i.wu.p < 0.05 ? t('O teste de Wu-Hausman indica que a regressão comum estava errada; fique com esta.', 'The Wu-Hausman test indicates that the ordinary regression was wrong; stay with this one.') : t('O teste de Wu-Hausman não viu mistura entre causa e efeito. A regressão comum também serve, e é mais precisa.', 'The Wu-Hausman test saw no mixing of cause and effect. The ordinary regression also works, and is more precise.'))
    if (i.sargan && i.sargan.p < 0.05) advice.push(t('Os instrumentos discordam entre si. Reveja se cada um só chega ao resultado pela causa estudada.', 'The instruments disagree. Review whether each one only reaches the outcome through the studied cause.'))
  } else if (r.margins) {
    const points = (v: number): Cell => { const c = coef(100 * v); return { ...c, digits: c.digits ?? 1 } }
    lead = t(`O que muda a probabilidade de ${r.outcome} ser “${r.levels![1]}”, e não “${r.levels![0]}”.`, `What changes the probability of ${r.outcome} being “${r.levels![1]}” rather than “${r.levels![0]}”.`)
    criteria.push(
      from('bliss1934', t('O probit liga as variáveis à probabilidade por meio da curva normal. Costuma dar a mesma leitura da regressão logística.', 'The probit links the variables to the probability through the normal curve. It usually gives the same reading as logistic regression.')),
      from('wooldridge2010', t('O efeito médio é a mudança na probabilidade, calculada para cada pessoa e depois tirada a média.', 'The average effect is the change in probability, calculated for each person and then averaged.')),
    )
    tables.push(
      { title: t('Efeito de cada variável, em pontos percentuais', 'Effect of each variable, in percentage points'), corner: t('Variável', 'Variable'), columns: [t('Pontos percentuais', 'Percentage points'), t('Erro-padrão', 'Standard error'), pvalue(t), ...range95(t)], rows: r.margins.map((x) => ({ head: lineName(x, t), cells: [{ ...points(x.b), strong: sig(x) }, points(x.se), { v: x.p, p: true }, points(x.low), points(x.high)] })), note: t(`Um valor de 5,0 quer dizer: uma unidade a mais aumenta em 5 pontos a probabilidade de “${r.levels![1]}”, como de 40% para 45%. ${bold}`, `A value of 5.0 means: one more unit raises the probability of “${r.levels![1]}” by 5 points, as from 40% to 45%. ${bold}`) },
      effects(t('Coeficientes do probit', 'Probit coefficients'), r.terms, t('Estão na escala da curva normal: servem para o sinal e para o teste, e não para o tamanho do efeito.', 'They are on the scale of the normal curve: they serve for the sign and the test, not for the size of the effect.'), true),
      checks(t('O modelo explica o resultado?', 'Does the model explain the outcome?'), [[t('Qui-quadrado do modelo', 'Model chi-square'), r.test!.stat, r.test!.p], [t('Pseudo-R² de McFadden', 'McFadden pseudo-R²'), r.r2!, null]]),
      sizes([]),
    )
    found(r.margins)
  } else if (r.limit) {
    const l = r.limit
    const at = [l.low === undefined ? '' : t(`${l.below} no mínimo (${num(l.low, t, Number.isInteger(l.low) ? 0 : 2)})`, `${l.below} at the minimum (${num(l.low, t, Number.isInteger(l.low) ? 0 : 2)})`), l.high === undefined ? '' : t(`${l.above} no máximo (${num(l.high, t, Number.isInteger(l.high) ? 0 : 2)})`, `${l.above} at the maximum (${num(l.high, t, Number.isInteger(l.high) ? 0 : 2)})`)].filter(Boolean)
    lead = t(`O que explica ${r.outcome}, levando em conta quem parou no limite: ${at.join('; ')}.`, `What explains ${r.outcome}, taking into account those stuck at the limit: ${at.join('; ')}.`)
    criteria.push(from('tobin1958', t('O tobit supõe uma vontade ou medida por trás da resposta, que pode passar do limite, mas só aparece até ele. Supõe também que ela siga a curva normal.', 'The tobit assumes a will or measure behind the answer, which may go beyond the limit but only shows up to it. It also assumes that it follows the normal curve.')))
    tables.push(
      effects(t('Efeito de cada variável', 'Effect of each variable'), r.terms, t(`Coeficiente: quanto muda a medida por trás de ${r.outcome}, sem o limite. ${bold}`, `Coefficient: how much the measure behind ${r.outcome} changes, without the limit. ${bold}`)),
      beside(t('Comparação com a regressão comum', 'Comparison with the ordinary regression'), ['Tobit', r.terms], [common, l.ols], t('A regressão comum trata o limite como se fosse um valor qualquer e costuma encolher os efeitos.', 'The ordinary regression treats the limit as any other value and tends to shrink the effects.')),
      sizes([...(l.low === undefined ? [] : [count(t('Parados no mínimo', 'Stuck at the minimum'), l.below)]), ...(l.high === undefined ? [] : [count(t('Parados no máximo', 'Stuck at the maximum'), l.above)]), count(t('Desvio-padrão do que não foi explicado', 'Standard deviation of what was not explained'), l.sigma, 3)]),
    )
    found(r.terms)
    const stuck = (l.below + l.above) / r.n
    if (l.below + l.above < Math.max(3, 0.05 * r.n)) advice.push(t('Quase ninguém está parado no limite. A regressão comum basta.', 'Almost nobody is stuck at the limit. The ordinary regression is enough.'))
    else if (stuck > 0.7) advice.push(t(`${percent(stuck, t)} dos casos estão parados no limite. É muita gente: compare com o sim ou não, isto é, passar do limite ou não.`, `${percent(stuck, t)} of the cases are stuck at the limit. That is a lot: compare with the yes or no, that is, going past the limit or not.`))
  } else if (r.quantile) {
    const q = r.quantile
    lead = q.tau === 0.5 ? t(`O que muda a mediana de ${r.outcome}, isto é, o valor do meio da fila.`, `What changes the median of ${r.outcome}, that is, the value in the middle of the line.`) : t(`O que muda o ponto de ${r.outcome} que separa os ${num(100 * q.tau, t, 0)}% de baixo do resto.`, `What changes the point of ${r.outcome} that separates the lowest ${num(100 * q.tau, t, 0)}% from the rest.`)
    criteria.push(
      from('koenker1978', t('A regressão quantílica explica um ponto da fila, e não a média. Uns poucos valores extremos quase não a mudam.', 'Quantile regression explains a point in the line, not the mean. A few extreme values barely change it.')),
      q.kernel ? { text: t('Erros-padrão por núcleo, que aceitam variação desigual e muitas respostas repetidas.', 'Kernel standard errors, which accept unequal spread and many repeated answers.'), source: '' } : from('hendricks1992', t('Os erros-padrão aceitam variação desigual ao longo dos dados.', 'The standard errors accept unequal spread along the data.')),
    )
    tables.push(
      effects(t(`Efeito de cada variável: ${place(q.tau, t).toLowerCase()}`, `Effect of each variable: ${place(q.tau, t).toLowerCase()}`), r.terms, t(`Coeficiente: quanto esse ponto de ${r.outcome} muda quando a variável sobe uma unidade. ${bold}`, `Coefficient: how much that point of ${r.outcome} changes when the variable goes up one unit. ${bold}`)),
      { title: t('O efeito é igual para todos?', 'Is the effect the same for everyone?'), corner: t('Variável', 'Variable'), columns: q.all.map((x) => place(x.tau, t)), rows: r.terms.flatMap((x, i) => (x.variable ? [{ head: lineName(x, t), cells: q.all.map((y) => coef(y.b[i])) }] : [])), note: t('Cada coluna é um ponto da fila, dos valores mais baixos aos mais altos do resultado. Números que crescem para a direita: a variável pesa mais em quem já tem valores altos.', 'Each column is a point in the line, from the lowest to the highest values of the outcome. Numbers that grow to the right: the variable weighs more for those who already have high values.') },
      sizes([count(t('Pseudo-R²', 'Pseudo-R²'), r.r2!, 3)]),
    )
    found(r.terms)
  } else if (r.selection) {
    const s = r.selection
    const real = s.test.p < 0.05
    lead = t(`O que explica ${r.outcome}, que só existe para ${s.seen} de ${r.n} casos, corrigindo por quem entra nesse grupo.`, `What explains ${r.outcome}, which only exists for ${s.seen} of ${r.n} cases, correcting for who enters that group.`)
    criteria.push(from('heckman1979', t('Quem tem resultado pode ser diferente de quem não tem, também em coisas que não foram medidas. O modelo de Heckman calcula junto quem entra e o resultado.', 'Those who have an outcome may differ from those who do not, also in things that were not measured. The Heckman model calculates together who enters and the outcome.')))
    tables.push(
      effects(t('Efeito de cada variável no resultado', 'Effect of each variable on the outcome'), r.terms, `${still} ${bold}`),
      effects(t('O que leva a ter resultado', 'What leads to having an outcome'), s.equation, t('Coeficiente positivo: a variável aumenta a probabilidade de o resultado existir.', 'Positive coefficient: the variable raises the probability that the outcome exists.')),
      checks(t('A correção era necessária?', 'Was the correction needed?'), [[t('Ligação entre entrar no grupo e o resultado (ρ)', 'Link between entering the group and the outcome (ρ)'), s.rho.b, null], [t('Teste: essa ligação é zero?', 'Test: is that link zero?'), s.test.stat, s.test.p]], t(`Faixa de 95% de ρ: de ${num(s.rho.low, t)} a ${num(s.rho.high, t)}.`, `95% range of ρ: from ${num(s.rho.low, t)} to ${num(s.rho.high, t)}.`)),
      beside(t('Comparação com a regressão comum', 'Comparison with the ordinary regression'), [t('Com a correção', 'With the correction'), r.terms], [common, s.ols], t('A regressão comum usa só quem tem resultado, como se os outros não existissem.', 'The ordinary regression uses only those with an outcome, as if the others did not exist.')),
      sizes([count(t('Com resultado', 'With an outcome'), s.seen), count(t('Sem resultado', 'Without an outcome'), r.n - s.seen)]),
    )
    found(r.terms)
    advice.push(real ? t('Entrar no grupo e o resultado estão ligados: a correção fazia falta.', 'Entering the group and the outcome are linked: the correction was needed.') : t('Não há sinal de que entrar no grupo e o resultado estejam ligados. A regressão comum leva à mesma leitura, e é mais simples de contar.', 'There is no sign that entering the group and the outcome are linked. The ordinary regression leads to the same reading, and is simpler to tell.'))
    if (Math.abs(s.rho.b) > 0.98) advice.push(t('A ligação ρ encostou no limite: o modelo mal se sustenta com estes dados. Não use estes números.', 'The link ρ reached its limit: the model barely holds with these data. Do not use these numbers.'))
    advice.push(t(`A correção se apoia em ${s.extra.join(', ')}: ${s.extra.length > 1 ? 'elas precisam' : 'ela precisa'} influenciar quem entra no grupo, mas não o resultado. Explique no trabalho por que isso faz sentido.`, `The correction rests on ${s.extra.join(', ')}: ${s.extra.length > 1 ? 'they need' : 'it needs'} to influence who enters the group, but not the outcome. Explain in the paper why this makes sense.`))
  } else {
    const c = r.cluster!
    const odds = !!r.levels
    lead = odds ? t(`O que muda a chance de ${r.outcome} ser “${r.levels![1]}”, aceitando que os casos com a mesma resposta em ${c.group} se pareçam.`, `What changes the odds of ${r.outcome} being “${r.levels![1]}”, accepting that cases in the same ${c.group} are alike.`)
      : t(`O que explica ${r.outcome}, aceitando que os casos com a mesma resposta em ${c.group} se pareçam.`, `What explains ${r.outcome}, accepting that cases in the same ${c.group} are alike.`)
    criteria.push(from('cameron2015', t('Casos do mesmo grupo não valem como casos separados. Os erros-padrão por grupo corrigem isso e pedem um bom número de grupos: a partir de 20 a 50, conforme os dados.', 'Cases in the same group do not count as separate cases. Standard errors by group correct this and need a good number of groups: from 20 to 50, depending on the data.')))
    const turned = change(r.terms, c.usual)
    tables.push(
      odds ? { title: t('Efeito de cada variável', 'Effect of each variable'), corner: t('Variável', 'Variable'), columns: [t('Razão de chances', 'Odds ratio'), ...range95(t), pvalue(t), t('Coeficiente', 'Coefficient'), t('Erro-padrão', 'Standard error')], rows: r.terms.map((x) => ({ head: lineName(x, t), cells: [{ v: Math.exp(x.b), strong: !!x.variable && sig(x) }, { v: Math.exp(x.low) }, { v: Math.exp(x.high) }, { v: x.p, p: true }, coef(x.b), coef(x.se)] })), note: t(`Acima de 1, a variável aumenta a chance; abaixo de 1, diminui. ${bold}`, `Above 1, the variable increases the odds; below 1, it decreases. ${bold}`) }
        : effects(t('Efeito de cada variável', 'Effect of each variable'), r.terms, `${still} ${bold}`),
      { title: t('O que o grupo mudou?', 'What did the group change?'), corner: t('Variável', 'Variable'), columns: [t('Erro-padrão por grupo', 'Standard error by group'), pvalue(t), t('Erro-padrão comum', 'Usual standard error'), pvalue(t)], rows: slopes(r.terms).map((x) => { const y = c.usual.find((z) => z.variable === x.variable && z.level === x.level)!; return { head: lineName(x, t), cells: [coef(x.se), { v: x.p, p: true }, coef(y.se), { v: y.p, p: true }] } }), note: t('O coeficiente é o mesmo nas duas contas; só muda a certeza sobre ele.', 'The coefficient is the same in both; only the certainty about it changes.') },
      sizes([count(c.group, c.groups), count(odds ? t('Pseudo-R² de McFadden', 'McFadden pseudo-R²') : t('Variação explicada (R²)', 'Variation explained (R²)'), odds ? r.r2! : percent(r.r2!, t, 1), 3)]),
    )
    found(r.terms)
    if (turned.length) advice.push(t(`Levar os grupos em conta mudou a conclusão sobre ${names(turned)}.`, `Taking the groups into account changed the conclusion about ${names(turned)}.`))
    if (c.groups < 20) advice.push(t(`São só ${c.groups} grupos. Com tão poucos, estes erros-padrão ainda saem pequenos demais; leia com cautela.`, `There are only ${c.groups} groups. With so few, these standard errors still come out too small; read with caution.`))
    advice.push(t(`Para saber quanto ${c.group} pesa no resultado, use “O grupo pesa no resultado?” (regressão multinível).`, `To find out how much ${c.group} weighs on the outcome, use “Does the group weigh on the outcome?” (multilevel regression).`))
  }
  if (!['instrument', 'panel', 'cutoff', 'dynamic'].includes(r.method)) advice.push(t('A regressão mostra associação. Para falar em causa, é preciso apoio da teoria e do desenho da pesquisa.', 'Regression shows association. To speak of cause, you need support from theory and research design.'))
  return { id: 'special', group: 'data', title: t(`${methodShort(r.method, t).replace(/^./, (x) => x.toUpperCase())}: ${r.outcome}`, `${methodShort(r.method, t).replace(/^./, (x) => x.toUpperCase())}: ${r.outcome}`), lead: `${lead} ${cases(r.n, r.excluded, t)}`, criteria, tables, advice, ...(scatters ? { scatters } : {}) }
}

/** O mesmo cálculo em R. */
export function specialScript(r: Special, o: Partial<SpecialOptions>, t: T, all: string): string {
  const own = (k: string) => o.roles?.[k] ?? []
  const x = [...own('predictors'), ...own('controls')]
  const sum = (v: string[]) => v.map(tick).join(' + ') || '1'
  const y = tick(r.outcome)
  const group = own('group')[0]
  const time = own('time')[0]
  const refs = new Map([...r.terms, ...(r.rare?.kind === 'zeros' ? r.rare.always : []), ...(r.panel?.random ?? []), ...(r.selection?.equation ?? [])].flatMap((l) => (l.level ? [[l.variable!, l.reference!]] : [])) as [string, string][])
  const need: Record<Exclude<Method, RareMethod>, string[]> = { panel: [group, time], cluster: [group], binary: [], limit: [], quantile: [], selection: own('select'), instrument: [...own('endogenous'), ...own('instruments')] }
  const columns = [r.outcome, ...x, ...(isRare(r.method) ? rareColumns(own) : need[r.method].filter(Boolean))]
  const start = `# ${methodShort(r.method, t)}: ${r.outcome.replace(/\s+/g, ' ')}
d <- ${all}[${list2r(columns)}]
d <- d[complete.cases(d${r.selection ? '[-1]' : ''}), ]
${r.levels ? `d[[1]] <- factor(d[[1]], levels = ${list2r(r.levels)})\n` : ''}${[...refs].map(([v, ref]) => `d[[${text2r(v)}]] <- relevel(factor(d[[${text2r(v)}]]), ref = ${text2r(ref)})\n`).join('')}`
  const needs = (p: string[], body: string) => `# ${t('Requer', 'Requires')} install.packages(${p.length > 1 ? `c(${p.map((v) => `"${v}"`).join(', ')})` : `"${p[0]}"`})
if (${p.map((v) => `requireNamespace("${v}", quietly = TRUE)`).join(' && ')}) {
${body.trim().split('\n').map((l) => `  ${l}`).join('\n')}
}
`
  const right = sum(x)
  if (r.rare) return rareScript(r, r.rare, { start, needs, right, y, own, sum, columns, t })
  switch (r.method as Exclude<Method, RareMethod>) {
    case 'panel': {
      // O plm não lê nomes com espaço ou sinais: nesse caso, entram nomes curtos.
      const plain = columns.every((v) => /^\p{L}[\p{L}\p{N}._]*$/u.test(v))
      const short = (v: string) => (v === r.outcome ? 'y' : v === group ? 'g' : v === time ? 'm' : `x${x.indexOf(v) + 1}`)
      const say = (v: string) => (plain ? tick(v) : short(v))
      const even = r.panel!.least === r.panel!.most
      const call = (model: string) => `plm::plm(${say(r.outcome)} ~ ${x.map(say).join(' + ')}${time ? ` + factor(${say(time)})` : ''}, data = d, index = ${list2r([group, ...(time ? [time] : [])].map((v) => (plain ? v : short(v))))}, model = "${model}"${model === 'random' && time ? (even ? ', random.models = c("within", "between"), random.dfcor = c(2, 2)' : ', random.method = "walhus"') : ''})`
      const show = (m: string) => (r.panel!.errors === 'cluster' ? `print(lmtest::coeftest(${m}, vcov. = plm::vcovHC(${m}, method = "arellano", type = "sss")))` : `print(summary(${m}))`)
      return start + (plain ? '' : `names(d) <- ${list2r(columns.map(short))} # ${t('nomes curtos, na mesma ordem', 'short names, in the same order')}\n`) + needs(r.panel!.errors === 'cluster' ? ['plm', 'lmtest'] : ['plm'], `${time && !even ? `# ${t('Com momentos faltando, o plm não aceita a conta de Swamy e Arora com o momento no modelo; nos efeitos aleatórios entra a de Wallace e Hussain, e eles mudam um pouco.', 'With missing moments, plm does not accept the Swamy and Arora calculation with the moment in the model; the random effects use that of Wallace and Hussain, and change a little.')}\n` : ''}fixos <- ${call('within')}\naleatorios <- ${call('random')}\n${show('fixos')}\n${show('aleatorios')}\nprint(plm::phtest(fixos, aleatorios))`)
    }
    case 'instrument': { const more = x.length ? ` + ${right}` : ''; return start + needs(['AER'], `m <- AER::ivreg(${y} ~ ${sum(own('endogenous'))}${more} | ${sum(own('instruments'))}${more}, data = d)\nprint(summary(m, diagnostics = TRUE))`) }
    case 'binary': return `${start}m <- glm(${y} ~ ${right}, family = binomial("probit"), data = d)\nprint(summary(m))\n${needs(['marginaleffects'], 'print(marginaleffects::avg_slopes(m))')}`
    case 'limit': return start + needs(['AER'], `m <- AER::tobit(${y} ~ ${right}, left = ${r.limit!.low ?? '-Inf'}, right = ${r.limit!.high ?? 'Inf'}, data = d)\nprint(summary(m))`)
    case 'quantile': return start + needs(['quantreg'], `m <- quantreg::rq(${y} ~ ${right}, tau = ${r.quantile!.tau}, data = d)\nprint(summary(m, se = "${r.quantile!.kernel ? 'ker' : 'nid'}"))\nprint(coef(quantreg::rq(${y} ~ ${right}, tau = c(0.1, 0.25, 0.5, 0.75, 0.9), data = d)))`)
    case 'selection': return start + needs(['sampleSelection'], `m <- sampleSelection::selection(!is.na(${y}) ~ ${sum([...x, ...own('select')])}, ${y} ~ ${right}, data = d)\nprint(summary(m))`)
    case 'cluster': return `${start}m <- ${r.levels ? `glm(${y} ~ ${right}, family = binomial, data = d)` : `lm(${y} ~ ${right}, data = d)`}\n${needs(['sandwich', 'lmtest'], `print(lmtest::coeftest(m, vcov. = sandwich::vcovCL(m, cluster = d[[${text2r(group)}]])${r.levels ? '' : `, df = ${r.cluster!.groups - 1}`}))`)}`
  }
}
