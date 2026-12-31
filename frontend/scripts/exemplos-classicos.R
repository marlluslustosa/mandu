# Gera os exemplos dos testes clássicos em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-classicos.R
# Pacotes: datasets, MASS e rpart. As duas tabelas de Agresti estão no próprio script:
# a de aprovação é a da ajuda de mcnemar.test; a dos estudantes é a de uso de álcool, cigarro e maconha.
for (e in parse("scripts/exemplos.R")[1:4]) eval(e) # out, num, save e yes
abre <- function(tab) { g <- expand.grid(dimnames(tab), stringsAsFactors = FALSE); g[rep(seq_len(nrow(g)), c(tab)), , drop = FALSE] }
sn <- c("yes", "no")
a <- abre(array(c(794, 86, 150, 570), c(2, 2), list(first = sn, second = sn)))
save("approval", data.frame(first = yes(a$first == "yes"), second = yes(a$second == "yes")))
u <- datasets::USArrests
save("crime", data.frame(state = rownames(u), murder = u$Murder, assault = u$Assault, urban = u$UrbanPop, rape = u$Rape))
k <- rpart::kyphosis
save("spine", data.frame(kyphosis = yes(k$Kyphosis == "present"), age = k$Age, number = k$Number, start = k$Start))
d <- abre(array(c(911, 3, 44, 2, 538, 43, 456, 279), c(2, 2, 2), list(alcohol = sn, cigarette = sn, marijuana = sn)))
save("seniors", data.frame(alcohol = yes(d$alcohol == "yes"), cigarette = yes(d$cigarette == "yes"), marijuana = yes(d$marijuana == "yes")))
p <- rbind(MASS::Pima.tr, MASS::Pima.te)
save("diabetes", data.frame(diabetes = yes(p$type == "Yes"), npreg = p$npreg, glu = p$glu, bp = p$bp, skin = p$skin, bmi = p$bmi, ped = p$ped, age = p$age))
# Gamopatia: quem morre antes não pode mais ter o câncer. Tempo em meses até o que veio primeiro.
m <- survival::mgus2
save("plasma", data.frame(months = pmin(m$ptime, m$futime), outcome = factor(ifelse(m$pstat == 1, "cancer", ifelse(m$death == 1, "died", "alive"))), sex = factor(ifelse(m$sex == "F", "female", "male")), age = m$age, hgb = m$hgb, creat = m$creat, mspike = m$mspike))
