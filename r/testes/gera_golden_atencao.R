# Referência das respostas sem atenção: par-ímpar, sinônimos, sequência, IRV e Mahalanobis pelo pacote careless;
# a consistência pessoal reamostrada, que nenhum pacote do CRAN tem, é escrita aqui a partir de Goldammer et al. (2024), e conferida com o par-ímpar do careless.
# Uso: RREF=<biblioteca com careless> Rscript r/testes/gera_golden_atencao.R (na raiz do repositório)
if (nzchar(Sys.getenv("RREF"))) .libPaths(c(Sys.getenv("RREF"), .libPaths()))
suppressPackageStartupMessages({ library(careless); library(jsonlite) })
exemplo <- function(arquivo) { a <- fromJSON(paste0("frontend/public/examples/", arquivo, ".json"))$columns; d <- as.data.frame(a$values); if (is.list(a$values)) d <- as.data.frame(setNames(a$values, a$name)) ; names(d) <- a$name; d }
sb <- function(r) if (is.na(r)) NA else if (r <= -1 + 1e-12) -1 else max(-1, 2 * r / (1 + r))
quieto <- function(v) { v <- v[!is.na(v)]; length(v) < 3 || sum((v - mean(v))^2) < 1e-10 }
divide <- function(x, tam, ordem) {
  fim <- cumsum(tam); ini <- fim - tam + 1
  lado <- function(qual) sapply(seq_along(tam), function(k) { h <- ceiling(tam[k] / 2); i <- ordem[[k]]; i <- if (qual == 1) i[seq_len(h)] else i[-seq_len(h)]; rowMeans(x[, ini[k] - 1 + i, drop = FALSE], na.rm = TRUE) })
  a <- lado(1); b <- lado(2); a[is.nan(a)] <- NA; b[is.nan(b)] <- NA
  sapply(seq_len(nrow(x)), function(p) { ok <- !is.na(a[p, ]) & !is.na(b[p, ]); if (quieto(a[p, ok]) || quieto(b[p, ok])) NA else sb(cor(a[p, ok], b[p, ok])) })
}
rpr <- function(x, tam, vezes, semente) { set.seed(semente); rowMeans(sapply(seq_len(vezes), function(i) divide(x, tam, lapply(tam, sample.int))), na.rm = TRUE) }
parimpar <- function(x, tam) divide(x, tam, lapply(tam, function(k) c(seq(1, k, 2), seq(2, k, 2))))
um <- function(d, tam, inverter = character(), vezes = 25, semente = 123) {
  x <- as.matrix(d); y <- x; m <- range(x, na.rm = TRUE); y[, inverter] <- sum(m) - y[, inverter]
  eo <- parimpar(y, tam); ref <- -suppressWarnings(evenodd(as.data.frame(y), tam))
  comum <- !is.na(eo) & !is.na(ref); stopifnot(all.equal(eo[comum], ref[comum], tolerance = 1e-10))
  inteiro <- complete.cases(x); dist <- rep(NA, nrow(x)); dist[inteiro] <- mahalanobis(x[inteiro, ], colMeans(x[inteiro, ]), cov(x[inteiro, ]))
  if (all(inteiro)) stopifnot(all.equal(dist, mahad(x, plot = FALSE), tolerance = 1e-8))
  r <- cor(x, use = "pairwise"); pares <- sum(r[lower.tri(r)] > 0.6)
  list(items = colnames(x), data = unname(as.list(as.data.frame(x))), reversed = inverter, rpr = rpr(y, tam, vezes, semente), eo = eo, distance = dist,
    pairs = pares, twins = if (pares > 2) psychsyn(x, resample_na = FALSE) else NULL, run = if (all(inteiro)) longstring(x) else NULL, irv = irv(x))
}
at <- exemplo("attention"); itens <- grep("^T", names(at), value = TRUE)
bfi <- exemplo("bfi")[1:25][1:500, ]
corp <- exemplo("corp_rep_data"); corp <- corp[c("comp_1", "comp_2", "comp_3", "like_1", "like_2", "like_3", "cusl_1", "cusl_2", "cusl_3", "csor_1", "csor_2", "csor_3", "csor_4", "csor_5", "attr_1", "attr_2", "attr_3", "cusa")]; corp[corp == -99] <- NA
auc <- function(v, ruim, sinal) { v <- sinal * v; ok <- !is.na(v); mean(outer(v[ok & ruim], v[ok & !ruim], ">") + 0.5 * outer(v[ok & ruim], v[ok & !ruim], "==")) }
a <- um(at[itens], rep(4, 15)); ruim <- at$careless == 1
a$truth <- as.integer(ruim); a$area <- list(resampled = auc(a$rpr, ruim, -1), evenOdd = auc(a$eo, ruim, -1), distance = auc(a$distance, ruim, 1), run = auc(a$run, ruim, 1), spread = auc(a$irv, ruim, -1))
b <- um(bfi, rep(5, 5), c("A1", "C4", "C5", "E1", "E2", "O2", "O5"))
k <- c(3, 3, 3, 5, 3); cc <- corp[1:17]; ck <- um(cc, k)
writeLines(toJSON(list(attention = a, bfi = b, corp = ck), digits = 12, auto_unbox = TRUE, na = "null", null = "null"), "frontend/tests/golden/_atencao.json")
str(a$area); cat("sensibilidade a 5%:", mean(a$rpr[ruim] < sort(a$rpr[!ruim])[floor(0.05 * sum(!ruim)) + 1]), "\n"); cat("RPR < 0,30:", mean(a$rpr[!ruim] < 0.3), mean(a$rpr[ruim] < 0.3), mean(b$rpr < 0.3, na.rm = TRUE), mean(ck$rpr < 0.3, na.rm = TRUE), "\n")
