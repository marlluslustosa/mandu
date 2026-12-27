# Gera os exemplos de música em public/examples. Uso, na pasta frontend:
#   Rscript scripts/exemplos-musica.R PASTA
# PASTA guarda os arquivos originais, uma subpasta por projeto do OSF, que não vão para o repositório:
#   rvgb2/data.csv (CC0), tyav2/TotalSample_N920.xlsx, tdspw/Data.xlsx,
#   sx4nv/Deidentified_dataset_vocal_music_students.xlsx, tkrf2/data_deidentified.xlsx (CC BY 4.0)
from <- commandArgs(TRUE)[1]
for (e in parse("scripts/exemplos.R")[1:4]) eval(e) # out, num, save e yes
sheet <- function(f, ...) as.data.frame(suppressMessages(readxl::read_excel(file.path(from, f), ...)))

s <- read.csv(file.path(from, "rvgb2/data.csv"), sep = ";", dec = ",", fileEncoding = "latin1")
save("stage", data.frame(private = s$PrSC, public = s$PuSC, social = s$Sanx, observe = s$Obs, describe = s$Des, act = s$Act, nojudge = s$NoJ, noreact = s$NoR,
  depression = s$HelplessDepr, control = s$HelplessUncontr, contexts = s$Contexts, thoughts = s$SpecificCogn, negative = s$NAT))

# As perguntas 2 e 5 já vêm invertidas do arquivo. Todas as somas das facetas publicadas conferem com estes itens.
b <- sheet("tyav2/TotalSample_N920.xlsx")
facets <- list(SR = c(1, 7, 15, 19), MS = c(2, 8, 13, 20), EE = c(3, 9, 14, 21), MR = c(4, 10, 16, 22), SM = c(5, 11, 17, 23), AM = c(6, 12, 18, 24))
q <- b[5:28]; names(q) <- paste0("q", 1:24)
for (f in names(facets)) stopifnot(rowSums(q[facets[[f]]]) == b[[paste0(f, "_sum")]])
save("reward", data.frame(training = yes(b$MusicTraining == "Yes"), age = b$Age, q))

# Só as somas das escalas: diagnósticos, instrumento e estado civil ficam de fora.
m <- sheet("tdspw/Data.xlsx")
save("musicians", data.frame(esteem = m$SumRSES, anxiety = m$SumKMPAI, depress = m$SumBDI, age = m$Age, sex = factor(c("female", "male")[m$Gender]),
  work = factor(c("orchestra", "student", "freelance", "amateur")[m$Profession], c("orchestra", "student", "freelance", "amateur"))))

# O arquivo não diz qual código é cada país nem cada sexo: essas colunas ficam de fora.
v <- sheet("sx4nv/Deidentified_dataset_vocal_music_students.xlsx")
save("singers", v[5:35])

# Notas de 1 a 7 e as escalas já calculadas. Raça e sexo ficam de fora.
k <- sheet("tkrf2/data_deidentified.xlsx", sheet = 1, skip = 2, col_names = FALSE)
genres <- c("alternative", "bluegrass", "blues", "classical", "country", "dance", "folk", "funk", "gospel", "metal", "jazz", "newage", "oldies", "opera", "pop", "punk", "rap", "religious", "reggae", "rock", "soul", "soundtracks")
g <- setNames(k[76:97], genres)
save("taste", data.frame(conservative = k[[145]], benevolent = round(k[[142]], 3), hostile = round(k[[143]], 3), racism = round(k[[144]], 3), g))
