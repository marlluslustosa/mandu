# Confere ARIMA, raiz unitária, GARCH e VAR com o R (stats, tseries, fGarch) e com a conta refeita por lm.
suppressMessages({library(jsonlite); library(tseries)})
ar <- function(x, o, s = c(0,0,0), per = 1, h = 6, ...) { m <- arima(x, o, seasonal = list(order = s, period = per), method = "ML", optim.control = list(reltol = 1e-14, maxit = 1000), ...); p <- predict(m, h); list(b = as.list(coef(m)), se = as.list(sqrt(diag(vcov(m)))), ll = m$loglik, s2 = m$sigma2, f = as.numeric(p$pred), fse = as.numeric(p$se)) }
out <- list(
 lh = as.numeric(lh), lh1 = ar(lh, c(1,0,1)), lh3 = ar(lh, c(3,0,0)),
 air = log(as.numeric(AirPassengers)), air1 = ar(log(AirPassengers), c(0,1,1), c(0,1,1), 12),
 us = as.numeric(USAccDeaths), us1 = ar(USAccDeaths, c(0,1,1), c(0,1,1), 12),
 lake = as.numeric(LakeHuron), lake1 = ar(LakeHuron, c(2,0,0)), nile = as.numeric(Nile), nile1 = ar(Nile, c(1,1,1)))
u <- function(x) { a <- suppressWarnings(adf.test(x)); k <- suppressWarnings(kpss.test(x)); list(adf = unname(a$statistic), adfp = a$p.value, adfk = unname(a$parameter), kpss = unname(k$statistic), kpssp = k$p.value) }
out$uair <- u(out$air); out$ulake <- u(out$lake); out$unile <- u(out$nile); out$pacf <- as.numeric(pacf(lh, 6, plot = FALSE)$acf)
r <- as.numeric(100 * diff(log(EuStockMarkets[1:900, "DAX"]))); out$r <- r
g <- function(p) { e <- r - p[1]; h <- numeric(length(r)); h[1] <- mean(e^2); for (t in 2:length(r)) h[t] <- p[2] + p[3]*e[t-1]^2 + p[4]*h[t-1]; if (any(h <= 0)) return(1e10); sum(log(2*pi*h) + e^2/h)/2 }
o <- optim(c(mean(r), .05, .1, .8), g, control = list(reltol = 1e-15, maxit = 20000)); o <- optim(o$par, g, control = list(reltol = 1e-16, maxit = 20000), hessian = TRUE)
out$garch <- list(b = o$par, se = sqrt(diag(solve(o$hessian))), ll = -o$value)
e <- r - mean(r); s <- embed(e^2, 6); out$arch <- nrow(s) * summary(lm(s[,1] ~ s[,-1]))$r.squared
y <- as.matrix(MASS::Boston[1:120, c("rm","lstat")]); y <- cbind(a = as.numeric(mdeaths), b = as.numeric(fdeaths)); out$y <- y
n <- nrow(y); E <- embed(y, 3); X <- E[,3:6]; m1 <- lm(E[,1] ~ X); m2 <- lm(E[,2] ~ X)
out$var <- list(b = unname(rbind(coef(m1), coef(m2))), F21 = anova(lm(E[,1] ~ X[,c(1,3)]), m1)$F[2], F12 = anova(lm(E[,2] ~ X[,c(2,4)]), m2)$F[2])
write(toJSON(out, digits = 12, auto_unbox = TRUE), "tests/golden/_series.json")
