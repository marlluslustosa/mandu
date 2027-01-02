# Gera tests/golden/_planos.json. Pacotes: survey e jsonlite. Uso: Rscript scripts/conferencia-planos.R
suppressMessages(library(survey)); options(survey.lonely.psu = "adjust")
data(api); data(nhanes); set.seed(1)
nh <- nhanes[sort(sample(nrow(nhanes), 1500)), ]; names(nh) <- c("psu", "str", "w", "chol", "race", "age", "sex"); nh$age <- as.integer(nh$age)
st <- apistrat[, c("stype", "pw", "fpc", "api00", "ell", "meals", "sch.wide")]; st$stype <- as.integer(st$stype); st$wide <- as.integer(st$sch.wide == "Yes"); st$sch.wide <- NULL
m <- function(x, ...) list(b = as.numeric(coef(x)), se = as.numeric(SE(x)), ...)
ds <- svydesign(~1, strata = ~stype, weights = ~pw, fpc = ~fpc, data = st)
dn <- svydesign(~psu, strata = ~str, weights = ~w, nest = TRUE, data = nh)
# Um estrato fica com uma unidade só.
lone <- nh[!(nh$str == 75 & nh$psu == 1) & !is.na(nh$chol), ]; dl <- svydesign(~psu, strata = ~str, weights = ~w, nest = TRUE, data = lone)
lin <- function(f, d, fam = gaussian()) { g <- svyglm(f, d, family = fam); s <- summary(g)$coefficients; w <- regTermTest(g, attr(terms(f), "term.labels"), method = "Wald"); list(b = s[, 1], se = s[, 2], p = s[, 4], F = w$Ftest[1], df = w$ddf) }
dc <- subset(dn, !is.na(chol)); pr <- svyciprop(~chol, dc, method = "logit", df = degf(dc)); by <- svyby(~api00, ~stype, ds, svymean)
q <- svychisq(~race + chol, dn); q2 <- svychisq(~stype + wide, ds)
out <- list(st = st, nh = nh, lone = lone,
  mean = m(svymean(~api00, ds, deff = "replace"), deff = as.numeric(deff(svymean(~api00, ds, deff = "replace"))), total = m(svytotal(~api00, ds)), df = degf(ds)),
  by = list(b = by$api00, se = by$se, F = regTermTest(svyglm(api00 ~ factor(stype), ds), ~factor(stype))$Ftest[1]),
  chol = list(b = as.numeric(pr), se = as.numeric(SE(svymean(~chol, dc))), ci = as.numeric(confint(pr)), df = degf(dn)), lonely = m(svymean(~chol, dl, na.rm = TRUE)),
  race = m(svymean(~factor(race), dn)), chisq = list(F = as.numeric(q$statistic), df = as.numeric(q$parameter), p = as.numeric(q$p.value)), chisq2 = list(F = as.numeric(q2$statistic), df = as.numeric(q2$parameter), p = as.numeric(q2$p.value)),
  lin = lin(api00 ~ ell + meals, ds), logit = lin(chol ~ age + sex, dn, quasibinomial()))
jsonlite::write_json(out, "tests/golden/_planos.json", digits = 12, auto_unbox = TRUE, na = "null")
