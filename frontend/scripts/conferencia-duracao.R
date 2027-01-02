# Confere as curvas com forma conhecida: survreg (survival) e, na de Gompertz, a conta escrita aqui.
library(survival); library(jsonlite)
d <- na.omit(lung[c("time","status","age","sex","ph.ecog")]); e <- d$status == 2
out <- list(data = d)
for (k in c("exponential","weibull","lognormal","loglogistic")) { m <- survreg(Surv(time, e) ~ age + factor(sex) + ph.ecog, d, dist = k, control = survreg.control(rel.tolerance = 1e-12)); out[[k]] <- list(b = unname(coef(m)), se = unname(sqrt(diag(vcov(m)))[1:4]), ll = m$loglik[2], s = m$scale) }
X <- model.matrix(~ age + factor(sex) + ph.ecog, d); t <- d$time
f <- function(p) { g <- p[5]/100; n <- drop(X %*% p[1:4]); -sum(e*(n + g*t) - exp(n)*(exp(g*t)-1)/g) }
o <- optim(c(-6,0,0,0,.1), f, method="BFGS", hessian=TRUE, control=list(reltol=1e-15, maxit=5000, parscale=c(1,.01,1,1,.1)))
out$gompertz <- list(b = o$par[1:4], se = sqrt(diag(solve(o$hessian)))[1:4], ll = -o$value, s = o$par[5]/100)
write(toJSON(out, digits = 12, auto_unbox = TRUE), "tests/golden/_duracao.json")
