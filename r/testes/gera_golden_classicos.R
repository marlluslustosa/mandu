# Referência das análises clássicas: mcnemar.test, binom.test, kmeans, hclust, silhouette (cluster), rpart, loglin e nnet.
# Uso: Rscript r/testes/gera_golden_classicos.R (na raiz do repositório)
suppressPackageStartupMessages({ library(cluster); library(rpart); library(nnet); library(MASS); library(jsonlite) })
# ------------------------------------------------------------ mudança
A <- matrix(c(794, 86, 150, 570), 2)
B <- matrix(c(20, 5, 3, 1, 10, 30, 6, 2, 4, 9, 25, 8, 0, 3, 7, 12), 4)
um <- function(M, ex = nrow(M) == 2) { s <- mcnemar.test(M, correct = FALSE); r <- list(counts = M, stat = unname(s$statistic), df = unname(s$parameter), p = s$p.value)
  if (ex) { b <- binom.test(M[1, 2], M[1, 2] + M[2, 1]); c <- mcnemar.test(M); r <- c(r, list(exact = b$p.value, corrected = c(unname(c$statistic), c$p.value), odds = c(M[1, 2] / M[2, 1], b$conf.int / (1 - b$conf.int)))) }; r }
P <- matrix(c(12, 2, 9, 7), 2)
change <- list(approval = um(A), few = um(P), four = um(B))
# ------------------------------------------------------------ agrupamentos
peng <- na.omit(datasets::penguins[c("bill_len", "bill_dep", "flipper_len", "body_mass")])
grupos <- function(d) {
  X <- scale(d); D <- dist(X)
  km <- lapply(2:6, function(k) { set.seed(1); m <- kmeans(X, k, nstart = 200, iter.max = 100); list(k = k, within = m$tot.withinss, size = sort(m$size, decreasing = TRUE), silhouette = mean(silhouette(m$cluster, D)[, 3])) })
  hc <- lapply(c(ward = "ward.D2", average = "average", complete = "complete"), function(h) { m <- hclust(D, h); list(height = m$height, cuts = lapply(2:6, function(k) { g <- cutree(m, k); list(k = k, size = sort(as.vector(table(g)), decreasing = TRUE), silhouette = mean(silhouette(g, D)[, 3])) })) })
  list(data = unname(as.list(d)), kmeans = km, trees = hc)
}
clusters <- list(crime = grupos(USArrests), penguins = grupos(peng))
# ------------------------------------------------------------ árvore de decisão
arvore <- function(f, d, metodo, least = 7) {
  partes <- rep_len(1:10, nrow(d))
  m <- rpart(f, d, method = metodo, control = rpart.control(minbucket = least, minsplit = 3 * least - 1, cp = 0.01, xval = partes, maxcompete = 0, maxsurrogate = 0, usesurrogate = 0))
  fr <- m$frame
  list(cp = unname(m$cptable), root = fr$dev[1], leaves = sort(fr$n[fr$var == "<leaf>"]), importance = as.list(m$variable.importance / sum(m$variable.importance)))
}
tit <- fromJSON("frontend/public/examples/titanic.json")$columns
tit <- setNames(as.data.frame(tit$values), tit$name); tit <- tit[complete.cases(tit), ]
for (v in c("survived", "sex", "class")) tit[[v]] <- factor(tit[[v]])
pg <- na.omit(datasets::penguins)
bw <- MASS::birthwt; bw$race <- factor(bw$race); bw$smoke <- factor(bw$smoke)
fcol <- function(d) lapply(d, function(v) if (is.factor(v)) as.integer(v) - 1 else v)
caso <- function(y, xs, d, metodo) { f <- reformulate(xs, y); list(outcome = y, predictors = xs, data = fcol(d[c(y, xs)]), levels = lapply(d[c(y, xs)], levels), class = metodo == "class", ref = arvore(f, d, metodo)) }
rules <- list(titanic = caso("survived", c("sex", "age", "class"), tit, "class"), spine = caso("Kyphosis", c("Age", "Number", "Start"), kyphosis, "class"),
  species = caso("species", c("island", "bill_len", "flipper_len", "sex"), pg, "class"), birth = caso("bwt", c("age", "lwt", "race", "smoke", "ptl", "ht", "ui", "ftv"), bw, "anova"))
# ------------------------------------------------------------ log-linear
ajuste <- function(T, margens) { m <- loglin(T, margens, fit = TRUE, print = FALSE, eps = 1e-10, iter = 2000); E <- m$fit; o <- T > 0; e <- E > 0
  # Com uma margem vazia, o loglin devolve NaN: as células sem casos esperados ficam fora das somas.
  list(terms = margens, g2 = 2 * sum(T[o] * log(T[o] / E[o])), x2 = sum((T[e] - E[e])^2 / E[e]), df = m$df, fit = c(aperm(m$fit))) }
S <- array(c(911, 3, 44, 2, 538, 43, 456, 279), c(2, 2, 2))
titT <- aperm(unclass(datasets::Titanic), c(1, 2, 3, 4)); dimnames(titT) <- NULL
loglinear <- list(
  seniors = list(dims = dim(S), counts = c(aperm(S)), fits = list(ajuste(S, list(1, 2, 3)), ajuste(S, list(c(1, 2), c(1, 3), c(2, 3))), ajuste(S, list(c(1, 3), c(2, 3))), ajuste(S, list(c(1, 2), 3)))),
  titanic = list(dims = dim(titT), counts = c(aperm(titT)), fits = list(ajuste(titT, list(1, 2, 3, 4)), ajuste(titT, list(c(1, 2), c(1, 3), c(1, 4), c(2, 3), c(2, 4), c(3, 4))), ajuste(titT, list(c(1, 2, 3), c(1, 2, 4), c(1, 3, 4))))))
# ------------------------------------------------------------ rede neural
rede <- function(X, y, tipo, size, decay) {
  X <- scale(as.matrix(X)); p <- ncol(X); saida <- if (tipo == "many") max(y) + 1 else 1
  nw <- if (size) size * (p + 1) + saida * (size + 1) else saida * (p + 1)
  set.seed(7); w <- round(runif(nw, -0.5, 0.5), 6)
  Y <- if (tipo == "many") class.ind(factor(y)) else matrix(if (tipo == "number") c(scale(y)) else y)
  m <- nnet(X, Y, size = size, skip = size == 0, Wts = w, decay = decay, maxit = 200, linout = tipo == "number", entropy = tipo == "two", softmax = tipo == "many", trace = FALSE, reltol = 1e-8)
  list(X = unname(split(X, row(X))), y = if (tipo == "number") c(scale(y)) else y, kind = tipo, size = size, out = saida, decay = decay, start = w, value = m$value, fitted = unname(split(m$fitted.values, row(m$fitted.values))))
}
pima <- rbind(Pima.tr, Pima.te)
neural <- list(two = rede(pima[1:7], as.integer(pima$type == "Yes"), "two", 5, 0.1), many = rede(pg[c("bill_len", "bill_dep", "flipper_len")], as.integer(pg$species) - 1, "many", 3, 0.1),
  number = rede(bw[c("age", "lwt", "ptl", "ftv")], bw$bwt, "number", 4, 1), plain = rede(pima[1:7], as.integer(pima$type == "Yes"), "two", 0, 1e-4))
writeLines(toJSON(list(change = change, clusters = clusters, rules = rules, loglinear = loglinear, neural = neural), digits = 12, auto_unbox = TRUE, null = "null"), "frontend/tests/golden/_classicos.json")
