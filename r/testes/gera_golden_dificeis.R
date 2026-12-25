# Dados que uma conta ingênua não resolve: unidades muito diferentes, anos como
# preditor, categorias com uma pessoa só e crescimentos que combinam mal com o modelo.
# Rode na raiz do projeto: Rscript r/testes/gera_golden_dificeis.R
# RREF aponta para a biblioteca com os pacotes usados só na conferência.
.libPaths(c(.libPaths(), Sys.getenv("RREF")))
suppressPackageStartupMessages({library(jsonlite); library(survival); library(lavaan); library(lmerTest)})
out <- list()

# 1. O ano como preditor que varia entre grupos, e um valor em reais.
set.seed(11)
d <- data.frame(g = rep(1:12, each = 10), ano = rep(2015:2024, 12), x = round(rnorm(120, 50000, 8000)))
d$y <- round(20 + rnorm(12, 0, 3)[d$g] + (.8 + rnorm(12, 0, .5)[d$g]) * (d$ano - 2019.5) + .0002 * d$x + rnorm(120, 0, 2), 3)
d$c <- d$ano - mean(d$ano); d$z <- (d$x - mean(d$x)) / 1000
m <- lmer(y ~ c + z + (c | g), d, control = lmerControl(optimizer = "bobyqa", optCtrl = list(rhobeg = 2e-3, rhoend = 1e-10)))
s <- summary(m)$coefficients
L <- c(1, -mean(d$ano), -mean(d$x) / 1000)
zero <- contest1D(m, L)
out$anos <- list(y = d$y, g = d$g, ano = d$ano, x = d$x,
  b = c(zero[1, "Estimate"], unname(s[2:3, 1]) / c(1, 1000)), se = c(zero[1, "Std. Error"], unname(s[2:3, 2]) / c(1, 1000)),
  df = c(zero[1, "df"], unname(s[2:3, 3])), p = c(zero[1, "Pr(>|t|)"], unname(s[2:3, 5])),
  sigma = sigma(m), slope = as.data.frame(VarCorr(m))$sdcor[2], deviance = REMLcrit(m) + 2 * log(1000))

# 2. Regressão de Cox com colunas em bilhões e em bilionésimos.
set.seed(5)
n <- 120
e <- data.frame(a = round(rnorm(n), 4), b = round(rnorm(n), 4))
e$t <- round(rexp(n, exp(.5 * e$a - .4 * e$b)), 3) + .001; e$d <- rbinom(n, 1, .7)
f <- coxph(Surv(t, d) ~ a + b, e, control = coxph.control(eps = 1e-12, toler.chol = 1e-13, iter.max = 50))
out$cox <- c(as.list(e), list(coef = unname(coef(f)), se = unname(sqrt(diag(vcov(f)))), lik = f$loglik))

# 3. Ondas que não formam uma trajetória: o ajuste é ruim, mas existe.
set.seed(8)
out$ruins <- lapply(1:6, function(k) {
  n <- c(60, 76, 100, 60, 90, 150)[k]; ondas <- c(3, 5, 4, 3, 5, 4)[k]
  w <- as.data.frame(replicate(ondas, round(rnorm(n, runif(1, 0, 40), runif(1, .5, 12)), 1)))
  names(w) <- paste0("w", seq_len(ondas))
  x <- growth(paste0("i =~ ", paste0("1*", names(w), collapse = "+"), "\ns =~ ", paste0(seq_len(ondas) - 1, "*", names(w), collapse = "+")), w)
  stopifnot(lavInspect(x, "converged"))
  list(w = as.list(w), chi2 = unname(fitMeasures(x, "chisq")), media = unname(coef(x)[c("i~1", "s~1")]))
})

# 4. Mediação com um controle em que várias categorias têm uma pessoa só.
set.seed(3)
n <- 160
cidade <- c(sample(sprintf("c%02d", 1:12), n - 8, TRUE), sprintf("r%d", 1:8))
x <- round(rnorm(n), 3); med <- round(.6 * x + rnorm(n), 3); y <- round(.5 * med + .1 * x + rnorm(n), 3)
u <- data.frame(x, med, y, cidade)
um <- function(i) { q <- u[i, ]; unname(coef(lm(med ~ x + cidade, q))["x"] * coef(lm(y ~ med + x + cidade, q))["med"]) }
b <- replicate(4000, um(sample(n, n, TRUE)))
out$raras <- c(as.list(u), list(efeito = um(seq_len(n)), faixa = unname(quantile(b, c(.025, .975)))))

write(toJSON(out, digits = NA, auto_unbox = TRUE), "frontend/tests/golden/_dificeis.json")
str(out$anos[5:11]); str(out$cox[5:7]); print(sapply(out$ruins, `[[`, "chi2")); print(out$raras[c("efeito", "faixa")])
