# Gera os exemplos de avaliação institucional em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-institucional.R PASTA
# PASTA guarda os arquivos originais, que não vão para o repositório:
#   campus.csv        S2 de https://doi.org/10.1371/journal.pone.0233546 (CC BY 4.0)
#   retention.xlsx    S1 de https://doi.org/10.1371/journal.pone.0361914 (CC BY 4.0)
#   staff.xlsx        S2 de https://doi.org/10.1371/journal.pone.0349605 (CC BY 4.0)
#   aiready.xlsx      https://doi.org/10.5281/zenodo.18950733 (CC BY 4.0)
#   ailiteracy.csv    02_Analytical_Data_528.csv de https://doi.org/10.5281/zenodo.22725691 (CC BY 4.0)
from <- commandArgs(TRUE)[1]
for (e in parse("scripts/exemplos.R")[1:4]) eval(e) # out, num, save e yes
sheet <- function(f, ...) as.data.frame(suppressWarnings(suppressMessages(readxl::read_excel(file.path(from, f), ...))))
code <- function(v, levels) factor(levels[as.integer(v)], levels)
n <- function(p, i) paste0(p, i)

c1 <- read.csv(file.path(from, "campus.csv"))
save("campus", c1[c(n("PV", 1:4), n("PQ", 1:5), n("CC", 1:3), n("SA", 1:2), n("LO", 1:3), n("CO", 1:2))])

# O artigo dá os totais: 212 em públicas e 183 em privadas; 183, 168 e 44 em cada nível.
r <- sheet("retention.xlsx")
sector <- code(r[["University Sector"]], c("public", "private"))
program <- code(r$Program, c("bachelor", "master", "doctor"))
stopifnot(table(sector) == c(212, 183), table(program) == c(183, 168, 44))
save("retention", data.frame(sector, program, r[c(n("PQT", 1:5), n("KSC", 1:11), n("SL", 1:3), n("SRI", 1:5))]))

s <- sheet("staff.xlsx")
save("staff", s[c(n("TD", 1:4), n("CO", 1:4), n("EM", 1:5), n("EN", 1:4), n("JD", 1:4), n("JB", 1:4), n("PI", 1:3), n("ER", 1:4))])

a <- sheet("aiready.xlsx")
area <- c("Academic and Student Affairs" = "students", "Finance, Accounting and Human Resources" = "finance", "Institutional Governance and Compliance" = "governance",
  "IT Infrastructure and Development" = "it", "Marketing, Communication and Community Engagement" = "marketing", "Research, Innovation and External Partnerships" = "research")
stopifnot(a[["Function areas"]] %in% names(area))
save("aiready", data.frame(sex = factor(tolower(a$Gender)), area = factor(area[a[["Function areas"]]], area), a[6:28]))

l <- read.csv(file.path(from, "ailiteracy.csv"))
save("ailiteracy", data.frame(sex = factor(tolower(l$Gender)), l[10:41]))
