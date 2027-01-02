import { expect, test } from './helpers.ts'

test('código demorado: a tela avisa antes de rodar e leva ao R do computador', async ({ app }) => {
  await app.getByRole('button', { name: /RStudio-like/ }).click()
  await expect(app.getByText('R pronto')).toBeVisible({ timeout: 90_000 })
  const box = app.getByLabel('Digite um comando do R')
  const code = 'f <- function(bootstrap_model) bootstrap_model(nboot = 5000)'
  await box.fill(code)
  await box.press('Enter')
  const ask = app.getByRole('dialog', { name: 'Antes de rodar' })
  await expect(ask).toContainText('bootstrapping do seminr com 5.000 reamostras')
  await expect(ask).toContainText('Este código demora no navegador')
  await ask.getByRole('button', { name: 'Executar assim mesmo' }).click()
  await expect(app.getByText('R pronto')).toBeVisible()
  // Quem já aceitou não responde de novo ao mesmo código.
  await box.fill(code)
  await box.press('Enter')
  await expect(ask).toBeHidden()
  await box.fill('g <- function(bootstrap_model) bootstrap_model(nboot = 900)')
  await box.press('Enter')
  await ask.getByRole('button', { name: 'Usar o R do meu computador' }).click()
  await expect(app.getByRole('dialog', { name: 'Usar o R do meu computador' })).toBeVisible()
})
