import { openExample } from '../data/examples.ts'
import { exampleOf } from '../data/prefill.ts'
import type { Lang, T } from '../i18n.ts'
import { allData } from '../stats/columns.ts'
import { bytes, putFile, useStudio } from './store.ts'

export interface Lesson { id: string; name: string; about: string }
export const lessons = (t: T): Lesson[] => [
  { id: 'penguins', name: t('Tabela, gráfico e regressão', 'Table, plot and regression'), about: t('Lê um arquivo CSV de pinguins, desenha e calcula. Não baixa nada.', 'Reads a CSV file about penguins, draws and calculates. Downloads nothing.') },
  { id: 'corp', name: t('Modelo PLS-SEM com o pacote seminr', 'PLS-SEM model with the seminr package'), about: t('Instala o pacote, calcula o modelo e o leva para o desenho do Mandu.', 'Installs the package, calculates the model and takes it to Mandu’s drawing.') },
]
const penguins = (t: T, file: string) => `# ${t('Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.', 'Run line by line with Ctrl+Enter, or everything with Run all.')}
# ${t('Dados: Gorman, Williams e Fraser (2014), pacote datasets.', 'Data: Gorman, Williams and Fraser (2014), datasets package.')}

# 1. ${t('Ler a tabela que está em Arquivos', 'Read the table in Files')}
pinguins <- read.csv("${file}", na.strings = "")
str(pinguins)

# 2. ${t('Resumir', 'Summarize')}
aggregate(mass ~ species, data = pinguins, FUN = mean)

# 3. ${t('Desenhar', 'Draw')}
cores <- c("#1f5c66", "#d98a1f", "#7a5aa6")
especie <- factor(pinguins$species)
plot(mass ~ flipper, data = pinguins, col = cores[especie], pch = 19,
     xlab = "${t('Nadadeira (mm)', 'Flipper (mm)')}", ylab = "${t('Peso (g)', 'Body mass (g)')}")
legend("topleft", levels(especie), col = cores, pch = 19, bty = "n")

# 4. ${t('Regressão: a nadadeira explica o peso?', 'Regression: does the flipper explain the body mass?')}
reta <- lm(mass ~ flipper, data = pinguins)
summary(reta)
abline(reta, lwd = 2)

# 5. ${t('Ver a tabela e guardar um resultado', 'View the table and save a result')}
View(pinguins)
write.csv(coef(summary(reta)), "${t('regressao.csv', 'regression.csv')}")
`
const corp = (t: T) => `# ${t('Modelo do livro aberto de Hair et al. (2021), com os dados do pacote seminr.', 'Model from the open access book by Hair et al. (2021), with the data of the seminr package.')}
library(seminr)

dados <- corp_rep_data
dados[dados == -99] <- NA   # ${t('-99 marca resposta em branco', '-99 marks a blank answer')}

mensuracao <- constructs(
  composite("COMP", multi_items("comp_", 1:3)),
  composite("LIKE", multi_items("like_", 1:3)),
  composite("CUSA", single_item("cusa")),
  composite("CUSL", multi_items("cusl_", 1:3))
)
estrutura <- relationships(
  paths(from = c("COMP", "LIKE"), to = c("CUSA", "CUSL")),
  paths(from = "CUSA", to = "CUSL")
)
modelo <- estimate_pls(data = dados, measurement_model = mensuracao, structural_model = estrutura)
summary(modelo)

# ${t('Em Ambiente, clique em “Levar para o desenho” na linha modelo.', 'In Environment, click “Take to the drawing” on the modelo row.')}
`
/** Os nomes das tabelas também mudam com o idioma. */
const english: [RegExp, string][] = [[/\bpinguins\b/g, 'penguins'], [/\bcores\b/g, 'colors'], [/\bespecie\b/g, 'kind'], [/\breta\b/g, 'line'], [/\bdados\b/g, 'answers'], [/\bmensuracao\b/g, 'measurement'], [/\bestrutura\b/g, 'structure'], [/\bmodelo\b/g, 'model']]
const named = (code: string, lang: Lang) => (lang === 'en' ? english.reduce((c, [from, to]) => c.replace(from, to), code) : code)
export async function openLesson(id: string, lang: Lang, t: T): Promise<void> {
  if (id === 'penguins') {
    const file = t('pinguins.csv', 'penguins.csv')
    const project = await openExample(exampleOf('penguins')!, lang, true)
    // Sem os rótulos: no R, o nome curto da coluna é mais fácil de digitar.
    const short = ['species', 'island', 'bill_len', 'bill_dep', 'flipper', 'mass', 'sex']
    putFile(file, bytes(allData({ ...project.dataset!, columns: project.dataset!.columns.map((c, i) => ({ ...c, name: short[i] ?? c.name })) })))
    putFile(t('exemplo_pinguins.R', 'example_penguins.R'), bytes(named(penguins(t, file), lang)), true)
  } else putFile(t('exemplo_seminr.R', 'example_seminr.R'), bytes(named(corp(t), lang)), true)
  useStudio.setState({ side: 'files' })
}
