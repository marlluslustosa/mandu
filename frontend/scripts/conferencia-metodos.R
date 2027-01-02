# Gera tests/golden/_metodos.json. Pacotes: epiR, glmnet, did, randomForest, ranger, bnlearn, FactoMineR e jsonlite. Uso: Rscript scripts/conferencia-metodos.R
suppressMessages({ library(epiR); library(glmnet); library(did) }); set.seed(1)
# Risco: sobreviventes do Titanic, por sexo, separados por classe.
tt <- as.data.frame(Titanic); a <- xtabs(Freq ~ Sex + Survived + Class, tt)[c("Male", "Female"), c("No", "Yes"), ]
one <- epi.2by2(a[, , "1st"] + 0, method = "cohort.count")$massoc.detail; all <- epi.2by2(a, method = "cohort.count"); m <- all$massoc.detail
cmh <- mantelhaen.test(a, correct = FALSE)
risk <- list(cells = lapply(1:dim(a)[3], function(i) c(t(a[, , i]))), rr = unlist(one$RR.strata.wald), rd = unlist(one$ARisk.strata.wald) / 100, af = unlist(one$AFRisk.strata.wald), paf = unlist(one$PAFRisk.strata.wald)[1],
  mhor = unlist(m$OR.mh.wald), mhrr = unlist(m$RR.mh.wald), cmh = as.numeric(cmh$statistic), crude = c(m$OR.crude.wald$est, m$RR.crude.wald$est))
bd <- DescToolsBD <- NULL
# Breslow-Day com a correção de Tarone, pela definição.
or <- risk$mhor[[1]]; X <- 0; off <- 0; V <- 0
for (i in 1:dim(a)[3]) { t2 <- a[, , i]; n1 <- sum(t2[1, ]); n0 <- sum(t2[2, ]); m1 <- sum(t2[, 1]); f <- uniroot(function(x) log(x) + log(n0 - m1 + x) - log(n1 - x) - log(m1 - x) - log(or), c(max(0, m1 - n0) + 1e-9, min(n1, m1) - 1e-9), tol = 1e-13)$root
  v <- 1 / (1 / f + 1 / (n1 - f) + 1 / (m1 - f) + 1 / (n0 - m1 + f)); X <- X + (t2[1, 1] - f)^2 / v; off <- off + t2[1, 1] - f; V <- V + v }
risk$bd <- X - off^2 / V
rate <- epi.2by2(matrix(c(41, 28010, 15, 19017), 2, byrow = TRUE), method = "cohort.time")$massoc.detail
risk$irr <- unlist(rate$IRR.strata.wald)
# Entrada em datas diferentes.
data(mpdta); w <- att_gt("lemp", "year", "countyreal", "first.treat", data = mpdta, bstrap = FALSE, cband = FALSE); nt <- att_gt("lemp", "year", "countyreal", "first.treat", data = mpdta, control_group = "notyettreated", bstrap = FALSE, cband = FALSE)
# Na média dos grupos, o did 2.1.2 casa os pesos com a lista errada de grupos; aqui, a mesma conta com a lista certa.
G <- mpdta$first.treat[mpdta$year == 2003]; gl <- sort(unique(G[G > 0]))
fixed <- function(r) { pg <- sapply(gl, function(k) mean(G == k)); f <- did:::get_agg_inf_func(r$att.egt, r$inf.function$selective.inf.func.g, seq_along(gl), pg / sum(pg), did:::wif(seq_along(gl), pg, rep(1, length(G)), G, gl)); sqrt(mean(f^2) / length(f)) }
ag <- function(x, type) { r <- aggte(x, type = type, bstrap = FALSE, cband = FALSE); list(b = r$overall.att, se = if (type == "group") fixed(r) else r$overall.se, e = r$egt, att = r$att.egt, s = r$se.egt) }
mpdta$d <- as.integer(mpdta$first.treat > 0 & mpdta$year >= mpdta$first.treat)
fe <- lm(lemp ~ d + factor(year) + factor(countyreal), mpdta)
did <- list(data = mpdta[c("countyreal", "year", "first.treat", "lemp")], att = w$att, se = w$se, W = w$W, p = w$Wpval, dyn = ag(w, "dynamic"), group = ag(w, "group"), later = list(att = nt$att, se = nt$se, group = ag(nt, "group")), plain = coef(fe)[["d"]])
# Lasso e rede elástica, com as partes da validação fixas.
n <- 120; x <- matrix(round(rnorm(n * 12), 3), n); x[, 2] <- round(x[, 1] + rnorm(n) / 2, 3); y <- round(2 * x[, 1] - x[, 3] + .5 * x[, 5] + rnorm(n), 3); z <- as.integer(x[, 1] - x[, 4] + rlogis(n) > 0); part <- sample(rep(1:10, 12))
glmnet.control(fdev = 0, devmax = 1)
net <- function(y, fam, alpha) { l <- glmnet(x, y, family = fam, alpha = alpha)$lambda; r <- cv.glmnet(x, y, family = fam, alpha = alpha, lambda = l, foldid = part, thresh = 1e-15, maxit = 1e7); k <- c(r$index[1, 1], r$index[2, 1]); list(lambda = r$lambda, cvm = r$cvm, cvsd = r$cvsd, k = k, b = as.matrix(coef(r$glmnet))[, k]) }
lasso <- list(x = x, y = y, z = z, part = part, num = net(y, "gaussian", 1), half = net(y, "gaussian", .5), bin = net(z, "binomial", 1))
# Peso do inverso da chance e duplamente robusto: equações empilhadas, com derivada numérica.
n <- 300; c1 <- round(rnorm(n), 3); c2 <- rbinom(n, 1, .4); d <- rbinom(n, 1, plogis(.6 * c1 - .5 * c2)); yy <- round(1 + .8 * d + c1 + .5 * c2 + .4 * d * c1 + rnorm(n), 3); C <- cbind(1, c1, c2)
stack <- function(psi, th) { A <- sapply(seq_along(th), function(j) { h <- 1e-5; u <- v <- th; u[j] <- u[j] + h; v[j] <- v[j] - h; (colMeans(psi(u)) - colMeans(psi(v))) / (2 * h) }); B <- crossprod(psi(th)) / n; Ai <- solve(A); Ai %*% B %*% t(Ai) / n }
g <- coef(glm(d ~ c1 + c2, family = binomial)); e <- plogis(drop(C %*% g)); w1 <- d / e; w0 <- (1 - d) / (1 - e)
i1 <- sum(w1 * yy) / sum(w1); i0 <- sum(w0 * yy) / sum(w0)
Vi <- stack(function(t) { e <- plogis(drop(C %*% t[1:3])); cbind(C * (d - e), d / e * (yy - t[4]), (1 - d) / (1 - e) * (yy - t[5])) }, c(g, i1, i0))
b1 <- coef(lm(yy ~ c1 + c2, subset = d == 1)); b0 <- coef(lm(yy ~ c1 + c2, subset = d == 0)); m1 <- drop(C %*% b1); m0 <- drop(C %*% b0)
a1 <- mean(m1 + w1 * (yy - m1)); a0 <- mean(m0 + w0 * (yy - m0))
Va <- stack(function(t) { e <- plogis(drop(C %*% t[1:3])); m1 <- drop(C %*% t[4:6]); m0 <- drop(C %*% t[7:9]); cbind(C * (d - e), C * d * (yy - m1), C * (1 - d) * (yy - m0), m1 + d / e * (yy - m1) - t[10], m0 + (1 - d) / (1 - e) * (yy - m0) - t[11]) }, c(g, b1, b0, a1, a0))
L <- function(V, i) sqrt(V[i, i] + V[i + 1, i + 1] - 2 * V[i, i + 1])
ipw <- list(c1 = c1, c2 = c2, d = d, y = yy, ipw = c(i1, i0, L(Vi, 4)), both = c(a1, a0, L(Va, 10)))
# Curva de decisão, pela definição.
f <- glm(am ~ mpg, mtcars, family = binomial); p <- fitted(f); cut <- c(.1, .3, .5, .7)
dca <- list(mpg = mtcars$mpg, hp = mtcars$hp, am = mtcars$am, cut = cut, net = sapply(cut, function(k) mean(p >= k & mtcars$am == 1) - mean(p >= k & mtcars$am == 0) * k / (1 - k)))
# Floresta aleatória (ranger, com a mesma regra de parada, e randomForest): outro sorteio, então só o tamanho dos números é comparável.
suppressMessages(library(randomForest)); set.seed(3)
a <- na.omit(airquality[1:4]); ro <- randomForest(Ozone ~ ., a, ntree = 3000, importance = TRUE, mtry = 1); ri <- randomForest(Species ~ ., iris, ntree = 3000, importance = TRUE)
rr <- ranger::ranger(Ozone ~ ., a, num.trees = 5000, mtry = 1, min.bucket = 5, min.node.size = 10, importance = "permutation", seed = 1)
pd <- partialPlot(ro, a, "Temp", plot = FALSE, n.pt = 51)
forest <- list(air = a, r2 = rr$r.squared, rmse = sqrt(rr$prediction.error), drop = unname(rr$variable.importance) / var(a$Ozone), curve = approx(pd$x, pd$y, c(65, 75, 85, 92))$y,
  iris = cbind(iris[1:4], s = as.integer(iris$Species) - 1), err = tail(ri$err.rate[, 1], 1), idrop = unname(importance(ri, type = 1, scale = FALSE)[, 1]))
# Rede de setas (bnlearn) e mapas (FactoMineR, cmdscale).
suppressMessages({ library(bnlearn); library(FactoMineR) }); set.seed(4)
ar <- function(x) unname(as.matrix(arcs(x))); lt <- learning.test[1:2000, ]; gt <- gaussian.test[1:1000, ]
h1 <- hc(lt); h2 <- hc(gt); b1 <- boot.strength(lt, R = 200, algorithm = "hc"); b2 <- boot.strength(gt, R = 200, algorithm = "hc")
code <- function(d) as.data.frame(lapply(d, function(v) as.integer(v) - 1)); cp <- function(h) unname(as.matrix(directed.arcs(cpdag(h))))
bl <- tiers2blacklist(list("E", c("A", "B", "C", "D", "F"))); h3 <- hc(lt, blacklist = bl)
bayes <- list(lt = code(lt), gt = gt, score1 = score(h1, lt, type = "bic"), score2 = score(h2, gt, type = "bic-g"), score3 = score(h3, lt, type = "bic"), arcs1 = ar(h1), arcs2 = ar(h2), arcs3 = ar(h3), sure1 = cp(h1), sure2 = cp(h2), boot1 = b1, boot2 = b2)
data(tea); q <- tea[c("How", "how", "where", "price", "SPC")]; ca <- CA(table(tea$SPC, tea$price), graph = FALSE); mca <- MCA(q, graph = FALSE); v <- mca$eig[, 1]; Q <- 5; J <- sum(sapply(q, nlevels))
adj <- ifelse(v > 1 / Q, (Q / (Q - 1) * (v - 1 / Q))^2, 0); tot <- Q / (Q - 1) * (sum(v^2) - (J - Q) / Q^2)
z <- scale(mtcars[1:7]); cm <- cmdscale(dist(z), k = 2, eig = TRUE); ct <- cmdscale(dist(z, "manhattan"), k = 2, eig = TRUE); eu <- as.matrix(eurodist)
maps <- list(tea = code(q), levels = lapply(q, levels), ca = list(eig = ca$eig[, 1], rows = ca$row$coord[, 1:2], cols = ca$col$coord[, 1:2], contrib = ca$row$contrib[, 1:2] / 100, cos2 = rowSums(ca$row$cos2[, 1:2]), chi = sum(ca$eig[, 1]) * nrow(tea)),
  mca = list(eig = v, share = adj / tot, xy = mca$var$coord[, 1:2], contrib = mca$var$contrib[, 1:2] / 100, cos2 = rowSums(mca$var$cos2[, 1:2])), cars = mtcars[1:7], mds = cm$points, eig = cm$eig[1:5], city = ct$points, euro = eu, europe = cmdscale(eurodist))
jsonlite::write_json(list(risk = risk, did = did, lasso = lasso, ipw = ipw, dca = dca, forest = forest, bayes = bayes, maps = maps), "tests/golden/_metodos.json", digits = 12, auto_unbox = TRUE, na = "null")
