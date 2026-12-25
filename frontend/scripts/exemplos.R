# Gera os dados dos exemplos em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos.R
# Os nomes de colunas e de categorias que aparecem na tela, em português e em
# inglês, ficam em src/data/samples.ts. Aqui fica só o identificador de cada um.
# Pacotes: MASS, carData, datasets (R 4.5 ou mais novo), lavaan, lme4, mediation,
# metadat, mgm, mice, mitml, ordinal, psych e survival.
out <- file.path("public", "examples")
num <- function(v) ifelse(is.na(v), "null", formatC(v, digits = 6, format = "g", width = 1, drop0trailing = TRUE))
save <- function(file, d) {
  cols <- vapply(names(d), function(n) {
    v <- d[[n]]
    if (is.character(v)) return(sprintf('{"name":"%s","text":[%s]}', n, paste(ifelse(is.na(v), "null", encodeString(enc2utf8(v), quote = '"')), collapse = ",")))
    if (is.factor(v)) return(sprintf('{"name":"%s","levels":[%s],"values":[%s]}', n, paste0('"', levels(v), '"', collapse = ","), paste(num(as.integer(v) - 1), collapse = ",")))
    sprintf('{"name":"%s","values":[%s]}', n, paste(num(as.numeric(v)), collapse = ","))
  }, "")
  writeLines(paste0('{"columns":[', paste(cols, collapse = ","), "]}"), file.path(out, paste0(file, ".json")), useBytes = TRUE)
  cat(sprintf("%-12s %5d casos, %2d colunas\n", file, nrow(d), ncol(d)))
}
yes <- function(v) factor(ifelse(v, "yes", "no"), c("no", "yes"))

# ------------------------------------------------------------ dados públicos
b <- mice::brandsma
save("school", data.frame(sch = b$sch, iqv = round(b$iqv, 2), iqp = round(b$iqp, 2), ses = round(b$ses, 2), lpr = b$lpr, lpo = b$lpo, apr = b$apr, apo = b$apo))
l <- mitml::leadership
save("teams", data.frame(team = l$GRPID, jobsat = round(l$JOBSAT, 3), cohes = round(l$COHES, 3), neglead = round(l$NEGLEAD, 3), wload = factor(l$WLOAD, c("high", "low"))))
s <- psych::sat.act
save("sat", data.frame(sex = factor(ifelse(s$gender == 1, "male", "female")), educ = s$education, age = s$age, act = s$ACT, verbal = s$SATV, quant = s$SATQ))
h <- lavaan::HolzingerSwineford1939
save("abilities", data.frame(school = factor(h$school), age = h$ageyr, grade = h$grade, h[paste0("x", 1:9)]))
v <- lme4::VerbAgg
v$item <- factor(sub("want", "Want", v$item), unique(sub("want", "Want", v$item)))
w <- reshape(data.frame(id = v$id, sex = v$Gender, anger = v$Anger, item = v$item, r = as.integer(v$r2 == "Y")), idvar = c("id", "sex", "anger"), timevar = "item", direction = "wide")
names(w) <- sub("^r\\.", "", names(w))
save("verbal", data.frame(sex = factor(ifelse(w$sex == "M", "male", "female")), anger = w$anger, w[levels(v$item)]))
save("depression", as.data.frame(mgm::Fried2015$data))
data("jobs", package = "mediation")
save("jobs", data.frame(treat = yes(jobs$treat == 1), comply = yes(jobs$comply == 1), sex = factor(ifelse(jobs$sex == 1, "female", "male")), age = round(jobs$age, 1),
  educ = as.integer(jobs$educ), econ_hard = round(jobs$econ_hard, 2), job_seek = round(jobs$job_seek, 3), depress1 = round(jobs$depress1, 3), depress2 = round(jobs$depress2, 3), work = yes(as.integer(jobs$work1) == 2)))
g <- psych::Garcia
save("protest", data.frame(protest = factor(c("none", "individual", "collective")[g$protest + 1], c("none", "individual", "collective")), prot2 = yes(g$prot2 == 1), sexism = g$sexism, respappr = g$respappr, anger = g$anger, liking = g$liking))
r <- carData::Rossi
save("release", data.frame(week = r$week, arrest = yes(r$arrest == 1), fin = yes(r$fin == "yes"), age = r$age, wexp = yes(r$wexp == "yes"), mar = yes(r$mar == "married"), paro = yes(r$paro == "yes"), prio = r$prio, educ = as.integer(as.character(r$educ))))
g <- survival::lung
save("lung", data.frame(time = g$time, status = yes(g$status == 2), sex = factor(ifelse(g$sex == 1, "male", "female")), age = g$age, ecog = g$ph.ecog, karno = g$ph.karno, wtloss = g$wt.loss))
b <- MASS::birthwt
save("birth", data.frame(low = yes(b$low == 1), bwt = b$bwt, smoke = yes(b$smoke == 1), age = b$age, lwt = b$lwt, race = factor(c("white", "black", "other")[b$race]), ptl = b$ptl, ht = yes(b$ht == 1), ui = yes(b$ui == 1), ftv = b$ftv))
p <- datasets::penguins
save("penguins", data.frame(species = p$species, island = p$island, bill_len = p$bill_len, bill_dep = p$bill_dep, flipper = p$flipper_len, mass = p$body_mass, sex = p$sex))
k <- carData::TitanicSurvival
save("titanic", data.frame(survived = yes(k$survived == "yes"), sex = factor(k$sex), age = round(k$age, 1), class = factor(k$passengerClass)))
a <- MASS::anorexia
save("anorexia", data.frame(therapy = factor(c(Cont = "control", CBT = "cbt", FT = "ft")[as.character(a$Treat)], c("control", "cbt", "ft")), before = a$Prewt, after = a$Postwt))
d <- mice::potthoffroy
save("dental", data.frame(sex = factor(ifelse(d$sex == "M", "male", "female")), d[c("d8", "d10", "d12", "d14")]))
save("democracy", lavaan::PoliticalDemocracy)
month <- function(x) sprintf("%d-%02d", as.integer(floor(time(x) + 1e-6)), as.integer(cycle(x)))
save("air", data.frame(month = month(AirPassengers), value = as.numeric(AirPassengers)))
save("co2", data.frame(month = month(co2), value = as.numeric(co2)))
w <- ordinal::wine
j <- reshape(data.frame(bottle = as.integer(w$bottle), temp = w$temp, contact = w$contact, judge = as.integer(w$judge), r = as.integer(as.character(w$rating))), idvar = c("bottle", "temp", "contact"), timevar = "judge", direction = "wide")
names(j) <- sub("^r\\.", "j", names(j))
save("wine", data.frame(bottle = j$bottle, temp = factor(j$temp), contact = yes(j$contact == "yes"), j[paste0("j", 1:9)]))
f <- subset(mice::selfreport, src == "krul")
save("selfreport", data.frame(age = f$age, sex = factor(tolower(f$sex)), hm = f$hm, hr = f$hr, wm = f$wm, wr = f$wr))
m <- metadat::dat.molloy2014
save("adherence", data.frame(study = sprintf("%s (%d)", m$authors, as.integer(m$year)), r = m$ri, n = m$ni))
m <- metadat::dat.raudenbush1985
name <- sprintf("%s (%d)", m$author, as.integer(m$year))
twice <- name %in% name[duplicated(name)]
name[twice] <- paste0(sub(")$", "", name[twice]), letters[ave(seq_along(name), name, FUN = seq_along)[twice]], ")")
save("teachers", data.frame(study = name, d = m$yi, se = round(sqrt(m$vi), 4), weeks = m$weeks))

# ----------------------------------------------------------- dados simulados
# Não há dado público adequado nestes pacotes para duplas nem para a mesma escala
# em vários momentos. A tela diz que são simulados.
set.seed(20261225, kind = "Mersenne-Twister", normal.kind = "Inversion", sample.kind = "Rejection")
scale7 <- function(v) pmin(7, pmax(1, round(v)))
n <- 320
program <- rep(0:1, each = n / 2)
age <- round(runif(n, 21, 62))
start <- rnorm(n, 52, 6); change <- rnorm(n, -0.3 - 1.3 * program, 0.4); rest <- 6.8 - 0.04 * (start - 52) + rnorm(n, 0, 0.6)
# O que foge do costume de cada pessoa: um mês mais tenso tira sono no mês seguinte.
tense <- short <- matrix(0, n, 4)
tense[, 1] <- rnorm(n, 0, 4); short[, 1] <- -0.05 * tense[, 1] + rnorm(n, 0, 0.7)
for (k in 2:4) {
  tense[, k] <- 0.25 * tense[, k - 1] + rnorm(n, 0, 3.8)
  short[, k] <- 0.25 * short[, k - 1] - 0.09 * tense[, k - 1] - 0.05 * (tense[, k] - 0.25 * tense[, k - 1]) + rnorm(n, 0, 0.65)
}
stress <- sapply(1:4, function(k) start + change * (k - 1) + tense[, k])
sleep <- rest + short
drive1 <- rnorm(n); drive2 <- 0.65 * drive1 + 0.35 * program + rnorm(n, 0, 0.7)
load <- c(1.1, 1.0, 0.9, 0.8); base <- c(4.2, 4.0, 4.4, 3.9)
item <- function(f, k) scale7(base[k] + load[k] * f + rnorm(n, 0, 0.85))
save("wellbeing", data.frame(program = yes(program == 1), age = age,
  setNames(as.data.frame(round(stress, 1)), paste0("stress", 1:4)), setNames(as.data.frame(round(sleep, 1)), paste0("sleep", 1:4)),
  setNames(as.data.frame(sapply(1:4, function(k) item(drive1, k))), paste0("m1_", 1:4)), setNames(as.data.frame(sapply(1:4, function(k) item(drive2, k))), paste0("m2_", 1:4))))
n <- 220
boss <- rnorm(n); staff <- 0.35 * boss + rnorm(n, 0, sqrt(1 - 0.35^2)); shared <- rnorm(n, 0, 0.5)
save("bosses", data.frame(stressB = round(50 + 10 * boss, 1), stressE = round(50 + 10 * staff, 1),
  satB = round(70 - 4.5 * boss - 0.5 * staff + 7 * (shared + rnorm(n, 0, 0.85)), 1), satE = round(68 - 4 * staff - 3 * boss + 7 * (shared + rnorm(n, 0, 0.85)), 1)))
n <- 180
both <- rnorm(n, 0, 0.6); one <- both + rnorm(n, 0, 0.8); two <- both + rnorm(n, 0, 0.8); shared <- rnorm(n, 0, 0.5)
save("friends", data.frame(sup1 = round(5 + 1.2 * one, 1), sup2 = round(5 + 1.2 * two, 1),
  well1 = round(60 + 4 * one + 2.5 * two + 7 * (shared + rnorm(n, 0, 0.85)), 1), well2 = round(60 + 4 * two + 2.5 * one + 7 * (shared + rnorm(n, 0, 0.85)), 1)))
