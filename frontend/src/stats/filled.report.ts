import type { T } from '../i18n.ts'
import type { Cell, Section, Table } from '../report/types.ts'
import { list2r } from './columns.ts'
import type { DataResultOf } from './compute.ts'
import type { Filled, FilledRow, FillId } from './filled.ts'
import type { Process } from './process.ts'
import { coef, from, num, percent, pvalue, range95 } from './text.ts'
import type { DataOptions } from './types.ts'

/** Textos do preenchimento que a regressão e as outras análises dividem. */
export const blanksRule = (t: T) => from('rubin1987', t('Imputação múltipla: cada resposta em branco é preenchida várias vezes com valores plausíveis, e a dúvida do preenchimento entra nos intervalos. Supõe que o motivo de faltar se explica pelas colunas usadas.', 'Multiple imputation: each blank answer is filled several times with plausible values, and the uncertainty of the filling enters the intervals. It assumes that the reason for the blanks is explained by the columns used.'))
export const helpersText = (names: string[], t: T) => t(` Também ajudaram a preencher, sem entrar na análise: ${names.join(', ')}.`, ` Also helped to fill, without entering the analysis: ${names.join(', ')}.`)
const howFilled = (f: Filled, t: T) =>
  t(`${f.n} casos. Respostas em branco preenchidas: ${f.blanks.map((x) => `${x.variable}, ${x.count} (${percent(x.count / f.n, t)})`).join('; ')}. Foram feitas ${f.copies} cópias dos dados, cada uma com um preenchimento sorteado, e os resultados foram reunidos.${f.failed ? ` Outras ${f.failed} não tiveram solução.` : ''}`, `${f.n} cases. Blank answers filled: ${f.blanks.map((x) => `${x.variable}, ${x.count} (${percent(x.count / f.n, t)})`).join('; ')}. ${f.copies} copies of the data were made, each with a drawn filling, and the results were gathered.${f.failed ? ` Another ${f.failed} had no solution.` : ''}`)
  + (f.helpers.length ? helpersText(f.helpers, t) : '')

/** O valor-p que vale: com vários pares, o ajustado. */
const settled = (x: { p?: number; holm?: number } | undefined) => x?.holm ?? x?.p
/** Passa no teste ou, sem teste, deixa o zero fora da faixa. */
export const passes = (x: { p?: number; holm?: number; low?: number; high?: number } | undefined): boolean | undefined =>
  (!x ? undefined : settled(x) !== undefined ? settled(x)! < 0.05 : x.low !== undefined ? x.low > 0 || x.high! < 0 : undefined)
/** Os números que respondem à pergunta da análise. Dos coeficientes, só o produto de uma moderação. */
export const concluding = (f: Filled): FilledRow[] =>
  f.rows.filter((x) => (x.block === 'coefs' ? x.of.length === 2 : !['groups', 'counts', 'items'].includes(x.block)))
/** Números cuja conclusão muda ao preencher. O alfa não se compara com zero. */
export const turned = (f: Filled): FilledRow[] =>
  concluding(f).filter((x) => x.block !== 'alpha' && passes(x) !== undefined && passes(x.alone) !== undefined && passes(x) !== passes(x.alone))

type Value = DataResultOf<FillId>
/** O nome de cada linha, como o leitor a conhece. */
export function rowName(x: FilledRow, r: Value, t: T): string {
  const p = r as Process
  const level = (i: number) => { const q = p.probes[i]; return q.name ? `${p.moderator}: ${q.name}` : `${p.moderator} ${{ [-1]: t('baixo', 'low'), 0: t('médio', 'medium'), 1: t('alto', 'high') }[q.at!]}` }
  const at = x.probe === undefined ? '' : ` (${level(x.probe)})`
  switch (x.block) {
    case 'pairs': return t(`${x.of[0]} menos ${x.of[1]}`, `${x.of[0]} minus ${x.of[1]}`)
    case 'links': return x.of.join(' – ')
    case 'counts': return x.of.join(' × ')
    case 'terms': return 'tests' in r ? ({ time: t('Mudança ao longo do tempo', 'Change over time'), interaction: t('Um grupo mudou mais que o outro', 'One group changed more than the other'), between: t('Diferença geral entre os grupos', 'Overall difference between the groups') }[x.of[0]] ?? x.of[0]) : x.of.join(' × ')
    case 'table': return x.of.length ? t('V de Cramér', "Cramér's V") : t('Ligação entre as duas colunas', 'Link between the two columns')
    case 'odds': return t('Razão de chances', 'Odds ratio')
    case 'alpha': return t('Alfa de Cronbach', "Cronbach's alpha")
    case 'omega': return t('Ômega de McDonald', "McDonald's omega")
    case 'total': return t('Efeito total', 'Total effect')
    case 'direct': return t('Efeito direto', 'Direct effect') + at
    case 'routes': return x.of.join(' → ') + at
    case 'index': return `${t('Índice da mediação moderada', 'Index of moderated mediation')}: ${x.of.join(' → ')}`
    case 'indirect': return t('Soma dos indiretos', 'Sum of the indirect effects') + at
    case 'coefs': return !x.of.length ? t('(constante)', '(intercept)') : x.level ? `${x.of[0]}: ${x.level}` : x.of.join(' × ')
    default: return x.of.join(' × ')
  }
}
/** Os números reunidos, em tabelas: cada linha com o valor de quem respondeu tudo ao lado. */
export function filledTables(id: FillId, f: Filled, r: Value, t: T): Table[] {
  const of = (...blocks: FilledRow['block'][]) => f.rows.filter((x) => blocks.includes(x.block))
  const [alone, aloneP] = [t('Sem preencher', 'Without filling'), t('Valor-p sem preencher', 'P-value without filling')]
  const adjusted = t('Valor-p ajustado', 'Adjusted p-value')
  const cell = (v: number | undefined, x: FilledRow): Cell => (v === undefined || Number.isNaN(v) ? { v: null } : ['links', 'alpha', 'omega', 'table', 'odds'].includes(x.block) ? { v } : coef(v))
  const estimates = (title: string, corner: string, value: string, rows: FilledRow[], note?: string): Table => {
    const [tested, many, ranged] = [rows.some((x) => x.p !== undefined), rows.some((x) => x.holm !== undefined), rows.some((x) => x.low !== undefined)]
    const lost = rows.some((x) => x.lost !== undefined)
    const p = (v: number | undefined): Cell => ({ v: v ?? null, p: true })
    return {
      title, corner, note,
      columns: [value, ...(ranged ? range95(t) : []), ...(tested ? [pvalue(t)] : []), ...(many ? [adjusted] : []), ...(lost ? [t('Informação perdida', 'Information lost')] : []), alone, ...(tested ? [aloneP] : [])],
      rows: rows.map((x) => ({
        head: rowName(x, r, t),
        cells: [{ ...cell(x.value, x), strong: x.block !== 'groups' && passes(x) === true && !!(x.of.length || x.block !== 'coefs') }, ...(ranged ? [cell(x.low, x), cell(x.high, x)] : []), ...(tested ? [p(x.p)] : []), ...(many ? [p(x.holm)] : []),
          ...(lost ? [{ v: x.lost === undefined ? null : percent(x.lost, t) }] : []), cell(x.alone?.value, x), ...(tested ? [p(settled(x.alone))] : [])],
      })),
    }
  }
  const tests = (title: string, rows: FilledRow[], note?: string): Table => ({
    title, corner: t('O que foi testado', 'What was tested'), columns: ['F', t('Graus de liberdade', 'Degrees of freedom'), pvalue(t), aloneP], note,
    rows: rows.map((x) => ({ head: rowName(x, r, t), cells: [{ v: x.value, digits: 2, strong: passes(x) }, { v: `${x.f![0]}${t(';', ',')} ${num(x.f![1], t, 0)}` }, { v: x.p!, p: true }, { v: x.alone?.p ?? null, p: true }] })),
  })
  const info = t(' Informação perdida: quanto da precisão se foi com as respostas em branco.', ' Information lost: how much of the precision was lost with the blank answers.')
  const out: Table[] = []
  if (id === 'compare' || id === 'repeated') {
    const outcomes = [...new Set(f.rows.map((x) => x.outcome))]
    for (const outcome of outcomes) {
      const own = f.rows.filter((x) => x.outcome === outcome)
      const pick = (b: FilledRow['block']) => own.filter((x) => x.block === b)
      const lead = outcome && outcomes.length > 1 ? `${outcome}: ` : ''
      const controlled = 'outcomes' in r && !!(r.second || r.covariates.length)
      if (pick('terms').length) out.push(tests(lead + t('há diferença?', 'is there a difference?'), pick('terms'), id === 'repeated' ? t('Este teste (multivariado) não supõe a mesma relação entre todos os momentos, e por isso difere um pouco do da outra tabela.', 'This (multivariate) test does not assume the same relationship between all moments, so it differs a little from the one in the other table.') : undefined))
      out.push(estimates(lead + (id === 'compare' ? t('diferença entre os grupos', 'difference between the groups') : t('mudança entre os momentos', 'change between the moments')), t('Comparação', 'Comparison'), t('Diferença', 'Difference'), pick('pairs'), t('Em negrito, valor-p abaixo de 0,05.', 'In bold, p-value below 0.05.') + (pick('pairs').length > 1 ? t(' O ajuste é o de Holm.', ' The adjustment is Holm’s.') : '') + info))
      out.push({ ...estimates(lead + (id === 'repeated' ? t('média de cada momento', 'mean of each moment') : controlled ? t('média ajustada de cada grupo', 'adjusted mean of each group') : t('média de cada grupo', 'mean of each group')), id === 'repeated' ? t('Momento', 'Moment') : t('Grupo', 'Group'), t('Média', 'Mean'), pick('groups')), detail: true })
    }
  } else if (id === 'relate') {
    out.push(estimates(t('cada par', 'each pair'), t('Par', 'Pair'), t('Correlação', 'Correlation'), [...of('links')].sort((a, b) => Math.abs(b.value) - Math.abs(a.value)), t('Em negrito, valor-p abaixo de 0,05.', 'In bold, p-value below 0.05.') + info))
  } else if (id === 'crosstab') {
    out.push(tests(t('as duas colunas estão ligadas?', 'are the two columns linked?'), of('table').filter((x) => x.f), t('O qui-quadrado de cada cópia vira um F ao ser reunido.', 'The chi-square of each copy becomes an F when gathered.')))
    out.push(estimates(t('força da ligação', 'strength of the link'), t('Medida', 'Measure'), t('Valor', 'Value'), [...of('table').filter((x) => !x.f), ...of('odds')]))
    const [rows, columns] = [0, 1].map((i) => [...new Set(of('counts').map((x) => x.of[i]))])
    const at = (a: string, b: string) => of('counts').find((x) => x.of[0] === a && x.of[1] === b)!.value
    const whole = (a: string) => columns.reduce((s, c) => s + at(a, c), 0)
    out.push({ title: t('porcentagem em cada grupo', 'percentage in each group'), corner: '', columns, rows: rows.map((a) => ({ head: a, cells: columns.map((c) => ({ v: percent(at(a, c) / whole(a), t, 1) })) })), detail: true })
  } else if (id === 'reliability') {
    out.push(estimates(t('confiabilidade da escala', 'reliability of the scale'), t('Medida', 'Measure'), t('Valor', 'Value'), of('alpha', 'omega')))
    const names = [...new Set(of('items').map((x) => x.of[0]))]
    const at = (name: string, level: string) => of('items').find((x) => x.of[0] === name && x.level === level)?.value
    const dropped = names.some((n) => at(n, 'dropped') !== undefined)
    out.push({ title: t('cada pergunta', 'each question'), corner: t('Pergunta', 'Question'), columns: [t('Média', 'Mean'), t('Correlação com o resto', 'Correlation with the rest'), ...(dropped ? [t('Alfa sem ela', 'Alpha without it')] : [])], rows: names.map((n) => ({ head: n, cells: [{ v: at(n, 'mean')!, digits: 2 }, { v: at(n, 'rest')! }, ...(dropped ? [{ v: at(n, 'dropped') ?? null }] : [])] })), detail: true })
  } else {
    const p = r as Process
    out.push(estimates(p.mediators.length ? t(`como ${p.predictor} chega a ${p.outcome}`, `how ${p.predictor} reaches ${p.outcome}`) : t(`efeito de ${p.predictor} em ${p.outcome}`, `effect of ${p.predictor} on ${p.outcome}`), t('Caminho', 'Path'), t('Efeito', 'Effect'), [...concluding(f).filter((x) => x.block === 'coefs'), ...of('total', 'direct', 'routes', 'indirect', 'index')],
      t('Em negrito, a faixa de 95% não contém zero.', 'In bold, the 95% range does not contain zero.') + (f.draws ? t(` As faixas dos efeitos indiretos juntam ${num(f.draws, t, 0)} subamostras, divididas entre as cópias.`, ` The ranges of the indirect effects gather ${num(f.draws, t, 0)} subsamples, divided among the copies.`) : '')))
    for (const target of new Set(of('coefs').map((x) => x.outcome!))) out.push({ ...estimates(t(`regressão de ${target}`, `regression of ${target}`), t('Variável', 'Variable'), t('Coeficiente', 'Coefficient'), of('coefs').filter((x) => x.outcome === target), info.trim()), detail: true })
  }
  const lead = t('Com os brancos preenchidos', 'With the blanks filled')
  return out.map((x, i) => ({ ...x, title: `${lead}: ${x.title}`, note: [i ? '' : howFilled(f, t), x.note].filter(Boolean).join(' ') || undefined }))
}

/** Põe o resultado com os brancos preenchidos na frente do de quem respondeu tudo. */
export function withFilled(id: FillId, r: Value & { filled?: Filled }, sections: Section[], t: T): Section[] {
  const f = r.filled
  if (!f) return sections
  const moved = turned(f)
  const named = [...new Set(moved.map((x) => `${x.outcome && new Set(f.rows.map((y) => y.outcome)).size > 1 && id === 'compare' ? `${x.outcome}, ` : ''}${rowName(x, r, t)}`))]
  const alpha = f.rows.find((x) => x.block === 'alpha')
  const worst = f.blanks.reduce((a, b) => (b.count > a.count ? b : a))
  const own = id === 'relate' ? t('Sem preencher', 'Without filling') : t('Só com quem respondeu tudo', 'Only those who answered everything')
  const verdict = alpha
    ? t(`Com os brancos preenchidos, o alfa fica em ${num(alpha.value, t)}${alpha.alone ? `; sem preencher, era ${num(alpha.alone.value, t)}` : ''}.`, `With the blanks filled, alpha is ${num(alpha.value, t)}${alpha.alone ? `; without filling, it was ${num(alpha.alone.value, t)}` : ''}.`)
    : named.length
      ? t(`Preencher as respostas em branco muda a conclusão em: ${named.join('; ')}. Conte isso no trabalho: o resultado depende de quem não respondeu.`, `Filling the blank answers changes the conclusion in: ${named.join('; ')}. Say so in your work: the result depends on those who did not answer.`)
      : t('Preencher as respostas em branco não muda nenhuma conclusão.', 'Filling the blank answers does not change any conclusion.')
  return sections.map((s, i) => (i ? s : {
    ...s,
    lead: `${s.lead} ${t('As primeiras tabelas usam todos os casos, com as respostas em branco preenchidas. As demais mostram os dados como vieram.', 'The first tables use all the cases, with the blank answers filled. The others show the data as they came.')}`,
    criteria: [...s.criteria, blanksRule(t)],
    tables: [...filledTables(id, f, r, t), ...s.tables.map((x) => (x.title ? { ...x, title: `${own}: ${x.title}` } : x))],
    advice: [
      verdict,
      ...(worst.count / f.n > 0.4 ? [t(`${worst.variable} está em branco em ${percent(worst.count / f.n, t)} dos casos. Com tanta falta, o resultado depende muito do preenchimento: trate-o com cautela.`, `${worst.variable} is blank in ${percent(worst.count / f.n, t)} of the cases. With so many blanks, the result depends heavily on the filling: treat it with caution.`)] : []),
      ...(!alpha ? [t('As frases a seguir falam do resultado sem preencher.', 'The next sentences are about the result without filling.')] : []),
      ...s.advice,
    ],
  }))
}

/** Imputação múltipla no R, com o mice. As colunas viram nomes curtos, porque ele não aceita espaços. */
export function filledScript(id: FillId, r: Value & { filled?: Filled }, o: DataOptions, t: T, all: string): string {
  const f = r.filled
  if (!f) return ''
  const prefix: Record<string, string> = { outcomes: 'y', outcome: 'y', group: 'g', second: 'h', covariates: 'c', controls: 'c', measures: 'm', columns: 'v', row: 'a', column: 'b', items: 'p', predictor: 'x', mediators: 'm', moderator: 'w', helpers: 'z' }
  const many = ['outcomes', 'covariates', 'controls', 'measures', 'columns', 'items', 'mediators', 'helpers']
  const list = Object.entries(o.roles).flatMap(([role, names]) => names.map((name, i) => ({ role, name, nick: `${prefix[role]}${many.includes(role) ? i + 1 : ''}` })))
  const nick = (role: string) => list.filter((x) => x.role === role).map((x) => x.nick)
  const named = new Map(list.map((x) => [x.name, x.nick]))
  const factors = list.filter((x) => ['group', 'second', 'row', 'column'].includes(x.role) || o.categorical?.includes(x.name)).map((x) => x.nick)
  const c = (v: string[]) => `c(${v.map((x) => `"${x}"`).join(', ')})`
  const plus = (v: string[]) => v.join(' + ')
  const join = `  reune <- function(b, v, gl = Inf, volta = identity) {
    p <- mice::pool.scalar(b, v, n = gl + 1, k = 1); e <- sqrt(p$t)
    faixa <- sort(unname(volta(p$qbar + c(-1, 1) * qt(0.975, p$df) * e)))
    print(round(c(b = volta(p$qbar), "2.5 %" = faixa[1], "97.5 %" = faixa[2], p = 2 * pt(-abs(p$qbar / e), p$df)), 4))
  }
`
  const model = (formula: string) => `  print(summary(mice::pool(with(z, lm(${formula}))), conf.int = TRUE))\n`
  const copies = '  copias <- mice::complete(z, "all")\n'
  const more = [...nick('covariates'), ...nick('controls')]
  const code = (): string => {
    switch (id) {
      case 'compare': {
        if (nick('second').length || more.length) return nick('outcomes').map((y) => model(`${y} ~ ${plus(['g', ...nick('second'), ...more])}`)).join('')
        return `${copies}${join}  for (y in ${c(nick('outcomes'))}) for (par in combn(levels(copias[[1]]$g), 2, simplify = FALSE)) {
    print(c(y, rev(par)))
    m <- lapply(copias, function(d) { d <- droplevels(d[d$g %in% par, ]); t.test(d[[y]] ~ d$g${o.test === 'classic' ? ', var.equal = TRUE' : ''}) })
    reune(sapply(m, function(k) k$estimate[2] - k$estimate[1]), sapply(m, function(k) k$stderr^2), mean(sapply(m, function(k) k$parameter)))
  }
`
      }
      case 'repeated': { const m = nick('measures'); return m.flatMap((b, j) => m.slice(0, j).map((a) => model(`I(${b} - ${a}) ~ 1`))).join('') }
      case 'relate': return `${copies}${join}  for (par in combn(${c(nick('columns'))}, 2, simplify = FALSE)) {
    r <- sapply(copias, function(d) { ${o.method === 'spearman' ? 'd <- as.data.frame(lapply(d, rank)); ' : ''}cor(${more.length ? `resid(lm(reformulate(${c(more)}, par[1]), d)), resid(lm(reformulate(${c(more)}, par[2]), d))` : 'd[[par[1]]], d[[par[2]]]'}) })
    print(par); reune(atanh(r), ${o.method === 'spearman' ? '(1 + r^2 / 2)' : 'rep(1, length(r))'} / (nrow(copias[[1]]) - ${3 + more.length}), volta = tanh)
  }
`
      case 'crosstab': return `${copies}  q <- sapply(copias, function(d) suppressWarnings(chisq.test(table(d$a, d$b), correct = FALSE)$statistic))
  k <- (nlevels(copias[[1]]$a) - 1) * (nlevels(copias[[1]]$b) - 1); m <- length(q); e <- (1 + 1 / m) * var(sqrt(q))
  F <- (mean(q) / k - (m + 1) / (m - 1) * e) / (1 + e)
  print(c(F = F, p = pf(F, k, k^(-3 / m) * (m - 1) * (1 + 1 / e)^2, lower.tail = FALSE)))
${f.rows.some((x) => x.block === 'odds') ? '  print(summary(mice::pool(with(z, glm(b ~ a, family = binomial))), conf.int = TRUE, exponentiate = TRUE))\n' : ''}`
      case 'reliability': return `${copies}${join}  alfa <- sapply(copias, function(d) { V <- cov(d[${c(nick('items'))}]); k <- ncol(V); k / (k - 1) * (1 - sum(diag(V)) / sum(V)) })
  k <- ${nick('items').length}; reune(log(1 - alfa), rep(2 * k / ((k - 1) * (nrow(copias[[1]]) - 2)), length(alfa)), volta = function(x) 1 - exp(x))
`
      default: return (r as Process).equations.map((e) => model(`${named.get(e.target)} ~ ${plus([...new Set(e.terms.filter((k) => k.of.length).map((k) => k.of.map((v) => named.get(v)).join(':')))])}`)).join('')
    }
  }
  return `${f.compatible ? `# ${t('Para não enfraquecer a moderação, o Mandu sorteia os valores de acordo com o modelo da análise. O mice, como abaixo, não faz isso; o pacote smcfcs faz.', 'So as not to weaken the moderation, Mandu draws the values according to the model of the analysis. mice, as below, does not do this; the smcfcs package does.')}\n` : ''}# ${t('Com as respostas em branco preenchidas (imputação múltipla); requer', 'With the blank answers filled (multiple imputation); requires')} install.packages(c("mice", "broom")). ${t('O sorteio é outro; os números mudam pouco.', 'The draw is different; the numbers change little.')}
if (requireNamespace("mice", quietly = TRUE)) {
  z <- setNames(${all}[${list2r(list.map((x) => x.name))}], ${c(list.map((x) => x.nick))})
  z[] <- lapply(z, function(x) if (is.character(x)) factor(x) else x)
${factors.length ? `  z[${c(factors)}] <- lapply(z[${c(factors)}], factor)\n` : ''}  z <- mice::mice(z, m = ${f.copies + f.failed}, maxit = ${f.turns}, seed = ${f.seed}, printFlag = FALSE)
${code()}}
`
}
