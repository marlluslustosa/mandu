# Referência das descritivas, com o R base. Rodar na raiz do projeto.
library(jsonlite); set.seed(11)
d <- list(torta = round(rexp(300, 1 / 20), 2), escala = sample(1:7, 300, TRUE, c(1, 1, 2, 4, 6, 5, 2)), grupo = sample(0:2, 300, TRUE)); d$torta[c(5, 40)] <- NA
medidas <- function(v) {
  v <- v[!is.na(v)]; m <- mean(v); s2 <- mean((v - m)^2); q <- unname(quantile(v)); f <- diff(q[c(2, 4)])
  r <- density(v, bw = "nrd0", from = min(v), to = max(v), n = 101)
  # Soma direta das curvas: `density()` aproxima por transformada de Fourier.
  y <- sapply(r$x, function(x) mean(dnorm(x, v, bw.nrd0(v)))); stopifnot(max(abs(y - r$y)) < 0.002 * max(y))
  perto <- v[v >= q[2] - 1.5 * f & v <= q[4] + 1.5 * f]
  list(n = length(v), media = m, dp = sd(v), ic = t.test(v)$conf.int[1:2], quartis = q, assimetria = mean((v - m)^3) / s2^1.5, curtose = mean((v - m)^4) / s2^2 - 3, densidade = y, traco = range(perto), alem = length(v) - length(perto))
}
s <- list(dados = d, torta = medidas(d$torta), escala = medidas(d$escala), por_grupo = lapply(split(d$torta, d$grupo), medidas), respostas = as.vector(table(d$escala)))
h <- hist(d$torta, breaks = seq(0, ceiling(max(d$torta, na.rm = TRUE) / 5) * 5, 5), right = FALSE, plot = FALSE); s$faixas_5 <- h$counts
write_json(s, "frontend/tests/golden/_descritivas.json", digits = 10, auto_unbox = TRUE, na = "null")
