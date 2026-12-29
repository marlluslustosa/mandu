# Gera o exemplo de respostas sem atenção em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-atencao.R
# Repete um cenário da simulação de Goldammer, Stöckli, Annen e Schmitz-Wilhelmy (2024),
# https://doi.org/10.3758/s13428-024-02506-0: 300 pessoas, 15 temas com 4 perguntas de 6 pontos, erro baixo,
# e 30% das pessoas marcando qualquer resposta. A tela diz que são dados simulados.
for (e in parse("scripts/exemplos.R")[1:4]) eval(e) # out, num, save e yes
set.seed(20261229, kind = "Mersenne-Twister", normal.kind = "Inversion", sample.kind = "Rejection")
n <- 300; temas <- 15; itens <- 4
S <- matrix(0.3 * 0.7, temas, temas); diag(S) <- 0.7
f <- 3.5 + matrix(rnorm(n * temas), n) %*% chol(S)
x <- f[, rep(seq_len(temas), each = itens)] + rnorm(n * temas * itens, 0, sqrt(0.5))
x[] <- pmin(6, pmax(1, round(x)))
quem <- sample(n, 0.3 * n)
x[quem, ] <- sample(6, length(quem) * temas * itens, replace = TRUE)
colnames(x) <- sprintf("T%02d_%d", rep(seq_len(temas), each = itens), rep(seq_len(itens), temas))
save("attention", data.frame(x, careless = yes(seq_len(n) %in% quem)))
