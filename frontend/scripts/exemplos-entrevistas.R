# Gera o exemplo das entrevistas codificadas em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-entrevistas.R
# Os dados são SIMULADOS: nenhuma destas pessoas existe. Servem para ensinar o que se faz depois de codificar.
for (e in parse("scripts/exemplos.R")[1:4]) eval(e) # out, num, save e yes
set.seed(2024)
n <- 60
left <- rep(c(TRUE, FALSE), c(28, 32))
night <- runif(n) < ifelse(left, 0.6, 0.45)
# Chance de cada tema aparecer na fala de quem saiu e de quem ficou.
chance <- list(alone = c(0.75, 0.3), money = c(0.55, 0.45), time = c(0.6, 0.35), course = c(0.45, 0.2), support = c(0.25, 0.6))
# Quantas vezes, em cem, cada codificador lê o tema como ficou no acordo final.
care <- c(alone = 0.96, money = 0.97, time = 0.93, course = 0.89, support = 0.84)
d <- data.frame(status = factor(ifelse(left, "dropped", "stayed"), c("stayed", "dropped")), shift = factor(ifelse(night, "night", "day"), c("day", "night")))
mark <- function(x) factor(ifelse(x, "yes", "no"), c("no", "yes"))
for (k in names(chance)) {
  final <- runif(n) < ifelse(left, chance[[k]][1], chance[[k]][2])
  read <- function() ifelse(runif(n) < care[[k]], final, !final)
  a <- read(); b <- read()
  # Onde os dois leram igual, vale a leitura deles; onde não, a conversa decidiu.
  d[[k]] <- mark(ifelse(a == b, a, final))
  d[[paste0(k, "_a")]] <- mark(a)
  d[[paste0(k, "_b")]] <- mark(b)
}
d <- d[sample(n), ]
d <- cbind(id = sprintf("E%02d", seq_len(n)), d)
d <- d[c("id", "status", "shift", names(chance), paste0(rep(names(chance), each = 2), c("_a", "_b")))]
kappa <- function(a, b) { t <- table(a, b) / n; po <- sum(diag(t)); pe <- sum(rowSums(t) * colSums(t)); (po - pe) / (1 - pe) }
for (k in names(chance)) cat(k, "| kappa", round(kappa(d[[paste0(k, "_a")]], d[[paste0(k, "_b")]]), 3), "| p", signif(chisq.test(d[[k]], d$status, correct = FALSE)$p.value, 3), "\n")
print(table(d$alone, d$status))
save("interviews", d)
