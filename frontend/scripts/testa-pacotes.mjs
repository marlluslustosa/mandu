// Instala cada pacote na tela RStudio-like de um servidor aberto e roda um
// comando dele. Serve para refazer a lista de src/studio/tested.ts.
// Uso: node scripts/testa-pacotes.mjs http://127.0.0.1:5199/ [parte/partes]
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const cases = {
  ggplot2: 'library(ggplot2)\nggplot(mtcars, aes(wt, mpg)) + geom_point() + geom_smooth(method = "lm")',
  dplyr: 'library(dplyr)\nmtcars |> group_by(cyl) |> summarise(m = mean(mpg))',
  tidyr: 'library(tidyr)\npivot_longer(head(iris), 1:4)',
  tidyverse: 'library(tidyverse)\ntibble(x = 1:3) |> mutate(y = x^2)',
  readxl: 'library(readxl)\nread_excel(readxl_example("datasets.xlsx"))',
  haven: 'library(haven)\nread_sav(system.file("examples", "iris.sav", package = "haven"))',
  writexl: 'library(writexl)\nwrite_xlsx(iris, "iris.xlsx")\nfile.exists("iris.xlsx")',
  openxlsx: 'library(openxlsx)\nwrite.xlsx(iris, "iris2.xlsx")\nnrow(read.xlsx("iris2.xlsx"))',
  janitor: 'library(janitor)\ntabyl(mtcars, cyl, gear)',
  broom: 'library(broom)\ntidy(lm(mpg ~ wt, mtcars))',
  psych: 'library(psych)\nalpha(attitude)\nfa(attitude, 2)',
  GPArotation: 'library(GPArotation)\noblimin(loadings(factanal(attitude, 2)))',
  lavaan: 'library(lavaan)\nsummary(cfa("v =~ x1 + x2 + x3\nt =~ x4 + x5 + x6", HolzingerSwineford1939), fit.measures = TRUE)',
  semTools: 'library(semTools)\nlibrary(lavaan)\ncompRelSEM(cfa("v =~ x1 + x2 + x3", HolzingerSwineford1939))',
  semPlot: 'library(semPlot)\nlibrary(lavaan)\nsemPaths(cfa("v =~ x1 + x2 + x3", HolzingerSwineford1939), "std")',
  plspm: 'library(plspm)\ndata(satisfaction)\nm <- rbind(IMAG = c(0,0), SAT = c(1,0))\nplspm(satisfaction, m, list(1:5, 20:23), modes = c("A","A"))',
  cSEM: 'library(cSEM)\ncsem(threecommonfactors, "eta2 ~ eta1\neta1 =~ y11 + y12 + y13\neta2 =~ y21 + y22 + y23")',
  NCA: 'library(NCA)\ndata(nca.example)\nnca(nca.example, 1, 3)',
  QCA: 'library(QCA)\ntruthTable(LC, "SURV", incl.cut = 0.8)',
  car: 'library(car)\nvif(lm(mpg ~ wt + hp, mtcars))',
  lme4: 'library(lme4)\nlmer(Reaction ~ Days + (Days | Subject), sleepstudy)',
  lmerTest: 'library(lmerTest)\nsummary(lmer(Reaction ~ Days + (1 | Subject), lme4::sleepstudy))',
  emmeans: 'library(emmeans)\nemmeans(aov(breaks ~ tension, warpbreaks), pairwise ~ tension)',
  effectsize: 'library(effectsize)\ncohens_d(mpg ~ am, data = mtcars)',
  rstatix: 'library(rstatix)\nt_test(ToothGrowth, len ~ supp)',
  ggpubr: 'library(ggpubr)\nggboxplot(ToothGrowth, "dose", "len")',
  corrplot: 'library(corrplot)\ncorrplot(cor(mtcars))',
  mirt: 'library(mirt)\nmirt(expand.table(LSAT7), 1, verbose = FALSE)',
  survival: 'library(survival)\ncoxph(Surv(time, status) ~ age, lung)',
  metafor: 'library(metafor)\nrma(yi, vi, data = escalc("RR", ai = tpos, bi = tneg, ci = cpos, di = cneg, data = dat.bcg))',
  pROC: 'library(pROC)\nauc(roc(aSAH$outcome, aSAH$s100b))',
  MASS: 'library(MASS)\nlda(Species ~ ., iris)',
  nnet: 'library(nnet)\nmultinom(Species ~ Sepal.Length, iris, trace = FALSE)',
  rpart: 'library(rpart)\nrpart(Kyphosis ~ Age + Number, kyphosis)',
  'rpart.plot': 'library(rpart.plot)\nrpart.plot(rpart::rpart(Species ~ ., iris))',
  randomForest: 'library(randomForest)\nrandomForest(Species ~ ., iris, ntree = 50)',
  forecast: 'library(forecast)\nforecast(ets(co2), 3)',
  stargazer: 'library(stargazer)\nstargazer(lm(mpg ~ wt, mtcars), type = "text")',
  gtsummary: 'library(gtsummary)\nas_tibble(tbl_summary(trial, by = trt, include = c(age, grade)))',
  Hmisc: 'library(Hmisc)\nrcorr(as.matrix(mtcars[1:4]))',
  moments: 'library(moments)\nskewness(mtcars$mpg)',
  nortest: 'library(nortest)\nlillie.test(mtcars$mpg)',
  pwr: 'library(pwr)\npwr.t.test(d = 0.5, power = 0.8)',
  'data.table': 'library(data.table)\nas.data.table(mtcars)[, mean(mpg), by = cyl]',
}
const [, , address = 'http://127.0.0.1:5199/', part = '1/1'] = process.argv
const [k, n] = part.split('/').map(Number)
// CHROMIUM aponta outro navegador, quando o do Playwright não está instalado.
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
for (const [name, code] of Object.entries(cases).filter((_, i) => i % n === k - 1)) {
  // Uma visita nova por pacote: nada que outro instalou ajuda.
  const context = await browser.newContext({ locale: 'pt-BR' })
  const page = await context.newPage()
  const t0 = Date.now()
  let [result, count] = ['', 0]
  try {
    await page.goto(address)
    await page.getByRole('button', { name: /RStudio-like/ }).click()
    await page.getByText('R pronto').waitFor({ timeout: 60_000 })
    await page.locator('input[type=file]').last().setInputFiles({ name: 'teste.R', mimeType: 'text/plain', buffer: Buffer.from(code) })
    await page.getByRole('button', { name: 'Executar tudo' }).click()
    const ask = page.getByRole('dialog')
    await ask.waitFor({ timeout: 60_000 })
    const text = await ask.innerText()
    count = text.match(/os (\d+) agora/)?.[1] ?? 1
    if (/Não exist/.test(text)) result = text.replace(/\s+/g, ' ')
    await ask.getByRole('button', { name: /executar/i }).click()
    await page.getByText('R pronto').waitFor({ timeout: 200_000 })
    const wrong = await page.locator('.st-lines .is-error').allInnerTexts()
    result += wrong.length ? wrong.join(' | ').slice(0, 300) : ''
  } catch (e) {
    result = String(e.message).slice(0, 200)
  }
  console.log(`${result ? 'FALHA' : 'ok'}\t${name}\t${count} pacotes\t${((Date.now() - t0) / 1000).toFixed(0)} s\t${result}`)
  await context.close()
}
await browser.close()
