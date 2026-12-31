import type { T } from '../i18n.ts'
import { list2r, text2r, tick } from './columns.ts'
import type { Compare } from './compare.ts'
import type { DataAnalysisId } from './compute.ts'
import type { Describe } from './describe.ts'
import type { Reference } from './reference.ts'
import type { Regression } from './regression.ts'
import type { Crosstab, Relate } from './relate.ts'
import type { DataOptions } from './types.ts'

/**
 * Script das análises com peso. As funções prontas do R usam o número de linhas
 * nos graus de liberdade; aqui vale o total dos pesos, e as contas são escritas.
 */
export function weightedScript(id: DataAnalysisId, value: unknown, o: DataOptions, all: string, weight: string, t: T): string {
  const sample = o.weight?.kind === 'sample'
  /** Só os casos completos nestas colunas, com o peso ao lado. */
  const data = (names: string[]) => `d <- cbind(${all}[${list2r(names)}], peso_ = ${weight})
d <- d[complete.cases(d), ]; w <- peso(d$peso_)
`
  const head = `# ${t('Peso', 'Weight')}: ${sample ? t('o total vira o tamanho efetivo da amostra, (soma w)^2 / soma w^2', 'the total becomes the effective sample size, (sum w)^2 / sum w^2') : t('cada linha conta como o número de pessoas do peso', 'each row counts as the number of people in the weight')}
peso <- function(w) ${sample ? 'w * sum(w) / sum(w^2)' : 'w'}
resumo <- function(x, w) { n <- sum(w); m <- sum(w * x) / n; s <- sqrt(sum(w * (x - m)^2) / (n - 1)); e <- qt(0.975, n - 1) * s / sqrt(n); c(n = n, ${t('media', 'mean')} = m, ${t('dp', 'sd')} = s, ${t('de', 'from')} = m - e, ${t('ate', 'to')} = m + e) }
`
  const body = {
    describe: () => {
      const r = value as Describe
      const [numbers, categories] = [r.columns.filter((c) => c.whole.summary), r.columns.filter((c) => c.levels)]
      return `${numbers.length ? `for (v in ${list2r(numbers.map((c) => c.name))}) {
  ${data(['@']).replace('c("@")', r.group ? `unique(c(v, ${text2r(r.group.name)}))` : 'v').trim().replace(/\n/g, '\n  ')}
  print(v); print(resumo(d[[v]], w))
${r.group ? `  for (g in unique(d[[${text2r(r.group.name)}]])) { own <- d[[${text2r(r.group.name)}]] == g; print(g); print(resumo(d[[v]][own], w[own])) }\n` : ''}}
` : ''}${categories.length ? `for (v in ${list2r(categories.map((c) => c.name))}) { ok <- !is.na(${all}[[v]]); print(prop.table(tapply(peso(${weight}[ok]), ${all}[[v]][ok], sum))) }\n` : ''}`
    },
    reference: () => {
      const r = value as Reference
      return r.means ? `for (v in ${list2r(r.means.map((x) => x.name))}) {
  ok <- !is.na(${all}[[v]]); r <- resumo(${all}[[v]][ok], peso(${weight}[ok]))
  estat <- (r[[2]] - ${r.value}) / (r[[3]] / sqrt(r[[1]]))
  print(v); print(r); print(c(t = estat, ${t('gl', 'df')} = r[[1]] - 1, p = 2 * pt(-abs(estat), r[[1]] - 1)))
}
` : (r.shares ?? []).map((x) => `ok <- !is.na(${all}[[${text2r(x.name)}]]); w <- peso(${weight}[ok])
print(binom.test(round(sum(w[${all}[[${text2r(x.name)}]][ok] == ${Number.isFinite(Number(x.level)) ? x.level : text2r(x.level)}])), round(sum(w)), p = ${r.value / 100}))
`).join('')
    },
    crosstab: () => {
      const r = value as Crosstab
      return `${data([r.row, r.column])}print(tab <- xtabs(w ~ d[[1]] + d[[2]]))
print(chisq.test(tab, correct = FALSE))
`
    },
    relate: () => {
      const r = value as Relate
      if (r.method === 'kendall') return `# ${t('O R não traz o tau de Kendall com peso; ele foi calculado aqui pelos pares de casos.', 'R has no weighted Kendall tau; it was computed here from the pairs of cases.')}\n`
      return `${r.method === 'spearman' ? `# ${t('Postos médios, contando cada linha o tanto do peso', 'Mean ranks, counting each row as many times as its weight')}
posto <- function(x, w) { s <- tapply(w, x, sum); r <- cumsum(s) - s + (s + 1) / 2; as.numeric(r[as.character(x)]) }
` : ''}${r.links.map((l) => `${data([l.a, l.b, ...r.controls])}${r.method === 'spearman' ? 'for (v in setdiff(names(d), "peso_")) d[[v]] <- posto(d[[v]], w)\n' : ''}${r.controls.length ? `z <- d[${list2r(r.controls)}]
xy <- cbind(resid(lm(d[[1]] ~ ., data = z, weights = w)), resid(lm(d[[2]] ~ ., data = z, weights = w)))
` : 'xy <- as.matrix(d[1:2])\n'}r <- cov.wt(xy, wt = w / sum(w), cor = TRUE)$cor[1, 2]; gl <- sum(w) - ${2 + r.controls.length}
print(c(r = r, ${t('gl', 'df')} = gl, p = 2 * pt(-abs(r * sqrt(gl / (1 - r^2))), gl)))
`).join('')}`
    },
    compare: () => {
      const r = value as Compare
      const right = [r.second ? `${tick(r.group)} * ${tick(r.second)}` : tick(r.group), ...r.covariates.map(tick)].join(' + ')
      const factors = [r.group, ...(r.second ? [r.second] : [])]
      return `${data([...r.outcomes.map((x) => x.outcome), ...factors, ...r.covariates])}for (v in ${list2r(factors)}) d[[v]] <- factor(d[[v]])
${r.outcomes.map(({ outcome }) => `y <- d[[${text2r(outcome)}]]; g <- d[[${text2r(r.group)}]]
print(q <- sapply(split(seq_along(y), g), function(i) resumo(y[i], w[i])))
${factors.length + r.covariates.length === 1 ? `# ${t('ANOVA de Welch; com dois grupos, F é o quadrado do t', 'Welch ANOVA; with two groups, F is the square of t')}
n <- q[1, ]; m <- q[2, ]; k <- length(n); u <- n / q[3, ]^2; a <- sum((1 - u / sum(u))^2 / (n - 1)) / (k^2 - 1)
f <- sum(u * (m - sum(u * m) / sum(u))^2) / ((k - 1) * (1 + 2 * (k - 2) * a)); gl <- 1 / (3 * a)
print(c(F = f, gl1 = k - 1, gl2 = gl, p = pf(f, k - 1, gl, lower.tail = FALSE)))
` : ''}# ${t('Os graus de liberdade seguem o total dos pesos, e não o número de linhas', 'The degrees of freedom follow the total of the weights, not the number of rows')}
antes <- options(contrasts = c("contr.sum", "contr.poly")); m <- lm(${tick(outcome)} ~ ${right}, data = d, weights = w)
a <- drop1(m, . ~ ., test = "F"); gl <- sum(w) - length(coef(m)); f <- a[["F value"]] * gl / df.residual(m)
print(data.frame(${t('termo', 'term')} = rownames(a), gl1 = a$Df, gl2 = gl, F = f, p = pf(f, a$Df, gl, lower.tail = FALSE)))
options(antes)
`).join('')}`
    },
    regression: () => {
      const r = value as Regression
      const names = [...r.controls, ...r.predictors]
      const categories = [...new Map(r.equations[0].terms.filter((x) => x.level).map((x) => [x.variable!, x.reference!]))]
      const f = `${tick(r.outcome)} ~ ${names.map(tick).join(' + ')}, data = d, weights = w`
      const call = {
        linear: `lm(${f})`, logistic: `glm(${f}, family = quasibinomial)`, poisson: `glm(${f}, family = poisson)`,
        negbin: `MASS::glm.nb(${f})`, ordinal: `MASS::polr(${f}, Hess = TRUE)`, multinomial: `nnet::multinom(${f}, trace = FALSE)`,
      }[r.family]
      return `${data([r.outcome, ...names])}${r.levels ? `d[[${text2r(r.outcome)}]] <- factor(d[[${text2r(r.outcome)}]], levels = ${list2r(r.levels)}${r.family === 'ordinal' ? ', ordered = TRUE' : ''})\n` : ''}${categories.map(([v, ref]) => `d[[${text2r(v)}]] <- relevel(factor(d[[${text2r(v)}]]), ref = ${text2r(ref)})\n`).join('')}m <- ${call}
${r.family === 'linear' ? `gl <- sum(w) - length(coef(m)); b <- coef(m); ep <- sqrt(diag(vcov(m)) * df.residual(m) / gl)
print(cbind(B = b, ${t('EP', 'SE')} = ep, t = b / ep, p = 2 * pt(-abs(b / ep), gl)))
print(c(R2 = summary(m)$r.squared, ${t('gl', 'df')} = gl))
` : r.family === 'logistic' ? `b <- coef(m); ep <- sqrt(diag(summary(m)$cov.unscaled))
print(cbind(B = b, ${t('EP', 'SE')} = ep, ${t('RC', 'OR')} = exp(b), p = 2 * pnorm(-abs(b / ep))))
` : 'print(summary(m))\n'}`
    },
  }[id as 'describe']
  return head + body()
}
