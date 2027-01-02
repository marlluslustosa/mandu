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
# Regressão para casos especiais. Trânsito: os 48 estados em 7 anos. Salários: quem não trabalha fica sem salário.
data("Fatalities", package = "AER"); f <- Fatalities; f$y <- as.integer(as.character(f$year))
# Ano em que o estado passou a proibir a bebida antes dos 21 anos; 0 em quem não tinha proibido até 1988.
f$law <- tapply(seq_len(nrow(f)), f$state, function(i) min(f$y[i][f$drinkage[i] >= 21], 9999))[as.character(f$state)]
save("traffic", data.frame(state = as.character(f$state), year = f$y, deaths = round(1e4 * f$fatal / f$pop, 3), beertax = round(f$beertax, 3), unemp = f$unemp, income = round(f$income / 1000, 3), jail = yes(f$jail == "yes"), youth = round(1e4 * f$fatal1820 / f$pop1820, 3), law = ifelse(f$law == 9999, 0, f$law)))
data("PSID1976", package = "AER"); w <- PSID1976
paid <- w$participation == "yes"
save("women", data.frame(works = yes(paid), hours = w$hours, wage = ifelse(paid, round(w$wage, 2), NA), lwage = ifelse(paid, round(log(w$wage), 3), NA), education = w$education, experience = w$experience, age = w$age, youngkids = w$youngkids, oldkids = w$oldkids, other = round((w$fincome - w$hours * w$wage) / 1000, 2), meducation = w$meducation, feducation = w$feducation, city = yes(w$city == "yes")))
# Regressões para dados com forma própria. Artigos: muitos doutores não publicam nenhum. Viagem: cada pessoa escolhe um de quatro meios.
data("bioChemists", package = "pscl"); b <- bioChemists
save("articles", data.frame(art = b$art, sex = factor(ifelse(b$fem == "Women", "female", "male")), married = yes(b$mar == "Married"), kids = b$kid5, prestige = round(b$phd, 2), mentor = b$ment))
data("TravelMode", package = "AER"); v <- TravelMode
save("trips", data.frame(traveler = as.integer(v$individual), mode = factor(v$mode, c("air", "train", "bus", "car")), chosen = yes(v$choice == "yes"), wait = v$wait, cost = v$vcost, travel = v$travel, income = v$income))
data("CASchools", package = "AER"); z <- CASchools
save("districts", data.frame(lunch = round(z$lunch, 2), income = round(z$income, 2), english = round(z$english, 2), students = z$students, ratio = round(z$students / z$teachers, 2), expenditure = round(z$expenditure), read = round(z$read, 1), math = round(z$math, 1)))
p <- carData::Salaries
save("professors", data.frame(salary = p$salary, rank = factor(c(AsstProf = "assistant", AssocProf = "associate", Prof = "full")[as.character(p$rank)], c("assistant", "associate", "full")), field = factor(ifelse(p$discipline == "A", "theory", "applied"), c("theory", "applied")), phd = p$yrs.since.phd, service = p$yrs.service, sex = factor(ifelse(p$sex == "Female", "female", "male"))))
k <- MASS::bacteria
save("otitis", data.frame(child = as.character(k$ID), bacteria = yes(k$y == "y"), week = k$week, drug = yes(k$trt != "placebo"), help = yes(k$trt == "drug+")))
data("EmplUK", package = "plm"); e <- EmplUK
save("firms", data.frame(firm = e$firm, year = e$year, lemp = round(log(e$emp), 4), lwage = round(log(e$wage), 4), lcapital = round(log(e$capital), 4), loutput = round(log(e$output), 4)))
# Eleições para o Senado americano, de 1914 a 2010: o arquivo vem do pacote rdrobust.
s <- if (requireNamespace("rdrobust", quietly = TRUE)) { data("rdrobust_RDsenate", package = "rdrobust"); rdrobust_RDsenate } else read.csv(Sys.getenv("RDSENATE"))
save("senate", data.frame(state = as.character(s$state), year = s$year, margin = round(s$margin, 3), vote = round(s$vote, 3), population = round(s$population / 1e6, 3), before = round(s$demvoteshlag1, 3)))
# Séries: os 900 primeiros dias das bolsas europeias e a economia americana por trimestre.
e <- as.data.frame(EuStockMarkets)[1:900, ]
save("markets", data.frame(day = seq_len(nrow(e)), germany = e$DAX, switzerland = e$SMI, france = e$CAC, uk = e$FTSE))
data("USMacroG", package = "AER"); q <- as.data.frame(USMacroG)
save("economy", data.frame(quarter = sprintf("%d-%d", floor(time(USMacroG)), cycle(USMacroG)), gdp = q$gdp, consumption = q$consumption, invest = q$invest, unemp = q$unemp, inflation = round(q$inflation, 2), tbill = q$tbill))
# Juros dos títulos do governo americano: a média de cada trimestre, do 2º de 1953 ao 3º de 1999.
data(tcm, package = "tseries"); j <- aggregate(tcm, 4, mean)
save("rates", data.frame(quarter = sprintf("%d-%d", floor(time(j) + 1e-6), cycle(j)), y1 = round(j[, "tcm1y"], 3), y3 = round(j[, "tcm3y"], 3), y5 = round(j[, "tcm5y"], 3), y10 = round(j[, "tcm10y"], 3)))
# Pesquisa de saúde com sorteio em etapas: dois ou três conglomerados em cada estrato, com pesos.
data(nhanes, package = "survey"); h <- nhanes
save("health", data.frame(stratum = h$SDMVSTRA, cluster = h$SDMVPSU, weight = round(h$WTMEC2YR), cholesterol = yes(h$HI_CHOL == 1), age = factor(c("upto19", "20to39", "40to59", "over60")[as.integer(h$agecat)], c("upto19", "20to39", "40to59", "over60")), sex = factor(ifelse(h$RIAGENDR == 2, "female", "male")), race = factor(c("hispanic", "white", "black", "other")[h$race], c("black", "white", "hispanic", "other"))))
# Escolas da Califórnia, sorteadas em separado entre as de cada nível. Existiam 4421, 1018 e 755.
data(api, package = "survey"); z <- apistrat
save("schools", data.frame(level = factor(c(E = "elementary", M = "middle", H = "secondary")[as.character(z$stype)], c("elementary", "middle", "secondary")), weight = round(z$pw, 4), existing = z$fpc, score = z$api00, before = z$api99, lunch = z$meals, english = z$ell, mobility = z$mobility, enroll = z$enroll, awards = yes(z$awards == "Yes")))
# Salário mínimo: condados americanos que o aumentaram em 2004, 2006 ou 2007; 0 em quem não aumentou.
data(mpdta, package = "did"); w <- mpdta[order(mpdta$countyreal, mpdta$year), ]
save("minimum", data.frame(county = w$countyreal, year = as.integer(w$year), start = w$first.treat, lemp = round(w$lemp, 4), lpop = round(w$lpop, 4)))
# Mapas: o chá de 300 franceses e a distância por estrada entre 21 cidades da Europa.
data(tea, package = "FactoMineR")
save("tea", data.frame(
  kind = factor(c(black = "blacktea", "Earl Grey" = "earlgrey", green = "greentea")[as.character(tea$Tea)], c("blacktea", "earlgrey", "greentea")),
  added = factor(c(alone = "plain", lemon = "lemon", milk = "milk", other = "otherthing")[as.character(tea$How)], c("lemon", "milk", "otherthing", "plain")),
  sugar = yes(tea$sugar == "sugar"), format = factor(c("tea bag" = "bag", unpackaged = "loose", "tea bag+unpackaged" = "mixed")[as.character(tea$how)], c("bag", "loose", "mixed")),
  place = factor(c("chain store+tea shop" = "bothshops", "chain store" = "chainstore", "tea shop" = "teashop")[as.character(tea$where)], c("bothshops", "chainstore", "teashop")),
  often = factor(c("1 to 2/week" = "weekly1", "3 to 6/week" = "weekly3", "1/day" = "daily", "+2/day" = "twice")[as.character(tea$frequency)], c("weekly1", "weekly3", "daily", "twice")),
  age = factor(c("15-24" = "15to24", "25-34" = "25to34", "35-44" = "35to44", "45-59" = "45to59", "+60" = "over60")[as.character(tea$age_Q)], c("15to24", "25to34", "35to44", "45to59", "over60")),
  sex = factor(ifelse(tea$sex == "F", "female", "male"))))
e <- as.matrix(eurodist); colnames(e) <- gsub("[^A-Za-z]", "", colnames(e))
save("cities", data.frame(city = factor(colnames(e), colnames(e)), e))
data(marks, package = "bnlearn")
save("exams", data.frame(mechanics = marks$MECH, vectors = marks$VECT, algebra = marks$ALG, analysis = marks$ANL, statistics = marks$STAT))
a <- mtcars
save("cars", data.frame(model = rownames(a), kml = round(a$mpg * 0.425144, 2), cylinders = a$cyl, engine = round(a$disp * 0.0163871, 2), power = a$hp, axle = a$drat, weight = round(a$wt * 0.453592, 3), sprint = a$qsec, manual = yes(a$am == 1), gears = a$gear, carbs = a$carb))
# Controle sintético: cigarros nos Estados Unidos e as regiões da Espanha (sem a linha do país inteiro).
s <- as.data.frame(tidysynth::smoking); s <- s[order(s$state, s$year), ]
save("smoking", data.frame(state = s$state, year = as.integer(s$year), packs = round(s$cigsale, 1), price = round(s$retprice, 1), income = round(s$lnincome, 4), youth = round(100 * s$age15to24, 2), beer = round(s$beer, 1)))
data(basque, package = "Synth"); b <- basque[basque$regionno != 1, ]
nomes <- c("Andalucía", "Aragón", "Asturias", "Baleares", "Canarias", "Cantabria", "Castilla y León", "Castilla-La Mancha", "Cataluña", "Comunidad Valenciana", "Extremadura", "Galicia", "Madrid", "Murcia", "Navarra", "País Vasco", "La Rioja")
save("basque", data.frame(region = nomes[b$regionno - 1], year = as.integer(b$year), gdp = round(b$gdpcap, 4), invest = round(b$invest, 2)))
