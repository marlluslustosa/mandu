# Gera os exemplos de plausibilidade do modelo em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-plausibilidade.R PASTA
# PASTA guarda os arquivos originais, que não vão para o repositório:
#   HS.rda                  dados de Holzinger e Swineford (1939), pacote MBESS (GPL)
#   dat_serial_4_weak.rda   dados do guia do pacote modelbpp (GPL 3)
from <- commandArgs(TRUE)[1]
for (e in parse("scripts/exemplos.R")[1:4]) eval(e) # out, num, save e yes
load(file.path(from, "HS.rda")); load(file.path(from, "dat_serial_4_weak.rda"))
# O artigo de Pesigan et al. (2026) usa só a escola Grant-White e os 13 testes de três habilidades.
g <- HS[HS$school == "Grant-White", grep("^t([1-9]|1[0-3])_", names(HS))]
names(g) <- sub("_.*", "", names(g)); stopifnot(nrow(g) == 145, ncol(g) == 13)
save("intelligence", g)
save("chain", dat_serial_4_weak[c("x", "m1", "m2", "y")])
