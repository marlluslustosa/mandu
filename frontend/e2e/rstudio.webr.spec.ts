import { expect, test } from './helpers.ts'

const steps = 'Passo a passo'

test('aparência RStudio-like: o exemplo abre com o código pronto, a barra anda e os passos seguem', async ({ app }) => {
  await app.getByRole('radio', { name: /^RStudio-like/ }).check()
  // Uma rede mais lenta, para a barra aparecer.
  await app.route('**/webr/R.wasm', async (r) => { await new Promise((f) => setTimeout(f, 1500)); await r.continue() })
  await app.locator('.cards li', { hasText: 'telefonia móvel' }).click()
  const guide = app.getByRole('complementary', { name: steps })
  await expect(guide).toContainText('Espere o R abrir')
  await expect(app.locator('.st-console').getByRole('progressbar')).toBeVisible()
  await expect(app.locator('.st-console').getByRole('status')).toContainText(/Baixando o R: \d+,\d de 21,9 MB/)
  await expect(app.getByRole('button', { name: 'Executar tudo' })).toBeDisabled()
  await expect(app.getByRole('tab', { name: 'modelo.R' })).toBeVisible()
  await expect(app.locator('.st-console').getByRole('status')).toHaveText('R pronto', { timeout: 90_000 })
  await expect(app.locator('.st-console').getByRole('progressbar')).toHaveCount(0)
  await expect(guide).toContainText('Conheça os dados')
  await app.getByRole('button', { name: 'dados', exact: true }).click()
  await expect(guide).toContainText('Rode um comando')
  // Voltar a um passo feito não empurra para a frente.
  await guide.getByRole('button', { name: 'Anterior' }).click()
  await expect(guide).toContainText('Conheça os dados')
  await app.getByRole('tab', { name: 'modelo.R' }).click()
  await app.getByRole('button', { name: 'Executar tudo' }).click()
  await app.getByRole('button', { name: 'Baixar e executar' }).click()
  // O bootstrapping do seminr pede vários núcleos, e o navegador só tem um.
  await expect(guide).toContainText('Leia o resultado', { timeout: 180_000 })
  await expect(guide).toContainText('O que explica o quê?')
  await expect(app.getByRole('log')).toContainText('Results from Bootstrap resamples')
  await expect(app.locator('.st-lines .is-error')).toHaveCount(0)
  await guide.getByRole('button', { name: 'Fechar o passo a passo' }).click()
  await expect(guide).toHaveCount(0)
  // Os exemplos por análise trazem o código dela.
  await app.getByRole('button', { name: 'Início' }).click()
  await app.getByLabel('Buscar exemplo').fill('mcnemar')
  await app.locator('[data-recipe^="data:change"]').first().click()
  await expect(app.locator('.st-source')).toContainText('mcnemar.test', { timeout: 30_000 })
  await app.getByRole('button', { name: steps }).click()
  await expect(guide).toBeVisible()
  // Sair mostra o mesmo projeto na tela do Mandu, sem nada calculado por conta própria.
  await app.getByRole('button', { name: 'Voltar ao Mandu' }).click()
  await expect(app.getByRole('table').first()).toBeVisible()
})

test('RStudio-like: pacotes que usam vários núcleos funcionam com um só', async ({ app }) => {
  await app.getByRole('button', { name: /RStudio-like/ }).click()
  await expect(app.locator('.st-console').getByRole('status')).toHaveText('R pronto', { timeout: 90_000 })
  const box = app.getByLabel('Digite um comando do R')
  await box.fill('library(parallel); k <- 10; cl <- makeCluster(detectCores()); clusterExport(cl, "k"); a <- parSapply(cl, 1:3, function(i) i * k); stopCluster(cl); b <- unlist(mclapply(1:3, function(i) i + 1, mc.cores = 2)); c(a, b)')
  await box.press('Enter')
  await expect(app.getByRole('log')).toContainText('[1] 10 20 30  2  3  4')
})

test('RStudio-like: trocar de exemplo enquanto o R abre mostra logo o código do novo', async ({ app }) => {
  await app.getByRole('radio', { name: /^RStudio-like/ }).check()
  await app.route('**/webr/R.wasm', async (r) => { await new Promise((f) => setTimeout(f, 6000)); await r.continue() })
  await app.locator('.cards li', { hasText: 'telefonia móvel' }).click()
  await expect(app.locator('.st-source')).toContainText('IMAG1')
  await app.getByRole('button', { name: 'Início' }).click()
  await app.locator('.cards li', { hasText: 'influenciadores digitais' }).click()
  await expect(app.locator('.st-source')).toContainText('222 respostas', { timeout: 4000 })
  await expect(app.locator('.st-console').getByRole('status')).toHaveText('R pronto', { timeout: 90_000 })
  const box = app.getByLabel('Digite um comando do R')
  await box.fill('nrow(dados); list.files()')
  await box.press('Enter')
  await expect(app.getByRole('log')).toContainText('[1] 222')
  await expect(app.locator('.st-lines .is-error')).toHaveCount(0)
})

test('RStudio-like: recarregar a página volta ao mesmo script, com o que acabou de ser digitado', async ({ app }) => {
  await app.getByRole('radio', { name: /^RStudio-like/ }).check()
  await app.locator('.cards li', { hasText: 'telefonia móvel' }).click()
  await expect(app.locator('.st-source')).toContainText('IMAG1')
  await app.getByRole('textbox', { name: /Script/ }).click()
  await app.keyboard.press('Control+Home')
  await app.keyboard.type('# meu recado')
  // Sem esperar: a gravação não pode depender de uma pausa.
  await app.reload()
  await expect(app.getByRole('region', { name: 'Tela RStudio-like' })).toBeVisible()
  await expect(app.locator('.st-source')).toContainText('# meu recado')
  // Quem saiu para o Mandu continua no Mandu.
  await app.getByRole('button', { name: 'Voltar ao Mandu' }).click()
  await app.reload()
  await expect(app.locator('.canvas')).toBeVisible()
  await expect(app.locator('.studio')).toHaveCount(0)
})
