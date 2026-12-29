# Referência da plausibilidade do modelo: probabilidade posterior pelo BIC, com os pacotes modelbpp e lavaan.
# O primeiro caso repete o artigo de Pesigan, Cheung, Wu, Chang e Leung (2026), com os dados de Holzinger e Swineford do pacote MBESS;
# o segundo, o guia do pacote modelbpp.
# Uso: RREF=<biblioteca com modelbpp> Rscript r/testes/gera_golden_plausibilidade.R (na raiz do repositório)
if (nzchar(Sys.getenv("RREF"))) .libPaths(c(Sys.getenv("RREF"), .libPaths()))
suppressPackageStartupMessages({ library(lavaan); library(modelbpp); library(jsonlite) })
exemplo <- function(arquivo) { a <- fromJSON(paste0("frontend/public/examples/", arquivo, ".json"))$columns; d <- as.data.frame(setNames(a$values, a$name)); names(d) <- a$name; d }
um <- function(m, d, f = sem, alvo = 0.8, ...) {
  # O modelbpp repete a chamada do lavaan: ela precisa trazer os dados, e não só o nome deles.
  a <- do.call(f, list(model = m, data = d)); o <- model_set(a, progress = FALSE, ...); print(o, bpp_target = alvo, max_models = 8)
  medidas <- sapply(o$fit, function(x) fitMeasures(x, c("df", "bic", "cfi", "rmsea", "srmr")))
  vies <- exp(-(o$bic - o$bic["original"]) / 2) * ifelse(names(o$bic) == "original", 1, 0.8)
  stopifnot(all(o$converged))
  list(items = lavNames(a, "ov"), data = unname(lapply(d[lavNames(a, "ov")], function(v) v)), n = nobs(a), target = alvo,
    models = data.frame(name = names(o$bic), df = medidas["df", ], gap = unname(o$bic - o$bic["original"]), p = unname(o$bpp), led = unname(vies / sum(vies)), cfi = medidas["cfi", ], rmsea = medidas["rmsea", ], srmr = medidas["srmr", ]),
    needed = { e <- exp(-(o$bic - o$bic["original"]) / 2); i <- names(o$bic) == "original"; s <- sum(e[!i]) / (length(e) - 1); alvo * s / (e[i][[1]] * (1 - alvo) + alvo * s) })
}
corp <- fromJSON("frontend/tests/golden/_cbsem.json", simplifyVector = FALSE)$data; corp <- as.data.frame(lapply(corp, unlist)); names(corp) <- paste0("x", 1:13)
data(dat_serial_4_weak, package = "modelbpp"); data(dat_sem, package = "modelbpp")
load(file.path(Sys.getenv("MBESS"), "data", "HS.rda")); hs <- HS[HS$school == "Grant-White", ]; names(hs) <- sub("^(t[0-9]+)_.*", "\\1", names(hs))
out <- list(
  article = um("SPATIAL =~ t1+t2+t3+t4\nVERBAL =~ t5+t6+t7+t8+t9\nSPEED =~ t10+t11+t12+t13", hs, cfa, 0.6),
  guide = um("m1 ~ x\nm2 ~ m1\ny ~ m2 + x", dat_serial_4_weak),
  sem = um("f1 =~ x1+x2+x3+x4\nf2 =~ x5+x6+x7+x8\nf3 =~ x9+x10+x11+x12\nf4 =~ x13+x14+x15+x16\nf3 ~ f1+f2\nf4 ~ f3", dat_sem),
  corp = um("c1 =~ x1+x2+x3\nc2 =~ x4+x5+x6\nc3 =~ x7\nc4 =~ x8+x9+x10\nc3 ~ c1+c2\nc4 ~ c3", corp),
  # Dois destinos finais: caminhos e resíduos equivalentes contam uma vez só.
  ends = um("f1 =~ x1+x2+x3+x4\nf2 =~ x5+x6+x7+x8\nf3 =~ x9+x10+x11+x12\nf4 =~ x13+x14+x15+x16\nf2 ~ f1\nf3 ~ f1\nf4 ~ f2", dat_sem))
writeLines(toJSON(out, digits = 12, auto_unbox = TRUE), "frontend/tests/golden/_plausibilidade.json")
