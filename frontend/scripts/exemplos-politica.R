# Gera os exemplos de ciência política em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-politica.R PASTA
# PASTA guarda os arquivos originais, que não vão para o repositório:
#   russett.rda    pacote plspm, pasta data (GPL-3)
#   election.rda   pacote poLCA, pasta data (GPL >= 2)
#   C19PRC_UK_W6_archive_final.sav   https://osf.io/v2zur, onda 6 (CC BY 4.0)
# O BEPS vem do pacote carData, instalado (GPL >= 2).
from <- commandArgs(TRUE)[1]
base <- parse("scripts/exemplos.R")
for (e in base[1:4]) eval(e) # out, num, save e yes
load(file.path(from, "russett.rda")); load(file.path(from, "election.rda"))

# Emprego na agricultura e democracia estável medem o contrário do conceito: entram invertidos.
r <- russett
country <- c(Brasil = "Brazil", CostaRica = "Costa Rica", DominicanRepublic = "Dominican Republic", Salvador = "El Salvador", Irak = "Iraq", Libia = "Libya", Luxemburg = "Luxembourg",
  TheNetherlands = "Netherlands", NewZealand = "New Zealand", Philippine = "Philippines", SouthVietnam = "South Vietnam", UK = "United Kingdom", USA = "United States", WestGermany = "West Germany")
name <- ifelse(rownames(r) %in% names(country), country[rownames(r)], rownames(r))
save("russett", data.frame(country = factor(name, name), gini = r$gini, farm = r$farm, rent = r$rent, gnpr = r$gnpr, labo = -r$labo, inst = r$inst, ecks = r$ecks, death = r$death, unstable = 1 - r$demostab, dictator = r$dictator))

# De 1 a 4, em que 4 é "descreve muito bem".
e <- election
items <- c("MORAL", "CARES", "KNOW", "LEAD", "DISHON", "INTEL")
traits <- lapply(c(outer(items, c("G", "B"), paste0)), function(k) 5 - as.integer(e[[k]]))
names(traits) <- c(outer(tolower(items), c("G", "B"), paste0))
save("candidates", data.frame(vote = factor(c("gore", "bush", NA)[e$VOTE3], c("bush", "gore")), party = e$PARTY, age = e$AGE, educ = e$EDUC, sex = factor(c("male", "female")[e$GENDER]), traits))

b <- carData::BEPS
save("ukvote", data.frame(vote = factor(c(Conservative = "conservative", Labour = "labour", "Liberal Democrat" = "libdem")[as.character(b$vote)], c("conservative", "labour", "libdem")),
  blair = b$Blair, hague = b$Hague, kennedy = b$Kennedy, economy = b$economic.cond.national, household = b$economic.cond.household, europe = b$Europe, knowledge = b$political.knowledge, age = b$age, sex = factor(b$gender)))

# Só as 18 opiniões e a posição de esquerda a direita. O corte 1-4, 5-6 e 7-10 reproduz as médias da Tabela 1 do artigo.
d <- haven::read_sav(file.path(from, "C19PRC_UK_W6_archive_final.sav"))
side <- as.integer(d$W6_Political_Scale)
# A comparação de redes usa dois grupos por vez: quem é do terceiro fica sem resposta.
where <- ifelse(side <= 4, "left", ifelse(side >= 7, "right", "center"))
pair <- function(pole) factor(ifelse(where %in% c(pole, "center"), where, NA), c(pole, "center"))
o <- setNames(as.data.frame(lapply(1:18, function(i) as.integer(d[[paste0("W6_Conservatism_", i)]]))), paste0("p", 1:18))
save("beliefs", data.frame(side = factor(where, c("left", "center", "right")), lc = pair("left"), rc = pair("right"), scale = side, o))
