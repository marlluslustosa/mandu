import { type Page } from '@playwright/test'
import { expect, test } from './helpers.ts'

/** Clica no exemplo pronto, na página inicial ou em Abrir exemplo, sem abrir o tema antes. */
const pick = async (page: Page, recipe: string) => {
  const button = page.locator(`[data-recipe="${recipe}"]`)
  await expect(button).toHaveCount(1)
  await button.evaluate((b: HTMLElement) => b.click())
  // A lista só some quando o exemplo termina de chegar.
  await expect(page.locator('[data-recipe]')).toHaveCount(0, { timeout: 20_000 })
}
const VIEW = ['pls', 'formative', 'moderation', 'higher']

for (const kind of ['data', 'model']) for (const half of [0, 1]) test(`exemplos prontos: a análise abre preenchida e pode começar (${kind}, parte ${half + 1})`, async ({ app }) => {
  test.setTimeout(400_000)
  // Pela internet, os exemplos chegam um pouco depois da página.
  await app.locator(`[data-recipe^="${kind}:"]`).first().waitFor({ state: 'attached' })
  const all = await app.locator(`[data-recipe^="${kind}:"]`).evaluateAll((list) => list.map((b) => (b as HTMLElement).dataset.recipe!))
  expect(all.length).toBeGreaterThanOrEqual(kind === 'data' ? 60 : 50)
  const wrong: string[] = []
  for (const [i, recipe] of all.entries()) {
    if (i % 2 !== half) continue
    if (!(await app.locator('.start').count())) {
      await app.getByRole('menuitem', { name: 'Arquivo' }).click()
      await app.getByRole('menuitem', { name: 'Abrir exemplo…' }).click()
    }
    await pick(app, recipe)
    const task = recipe.split(/[: ]/)[1]
    if (VIEW.includes(task)) await expect(app.locator('.canvas'), recipe).toContainText('R²')
    else if (task === 'ipma') await expect(app.getByRole('heading', { name: /importância/i }).first(), recipe).toBeVisible()
    else {
      const dialog = app.getByRole('dialog')
      await expect(dialog, recipe).toBeVisible()
      if (task !== 'sample') await dialog.getByRole('button', { name: 'Iniciar' }).click({ trial: true, timeout: 5000 }).catch(() => wrong.push(recipe))
      await dialog.getByRole('button', { name: 'Fechar' }).first().click()
      await expect(dialog, recipe).toHaveCount(0)
    }
  }
  expect(wrong).toEqual([])
})

test('exemplo pronto só com os dados: busca, abre, inicia e mostra o resultado', async ({ app }) => {
  const gallery = app.locator('.start-gallery')
  await gallery.getByLabel('Buscar exemplo').fill('sintoma depressao')
  await gallery.getByRole('button', { name: /Que sintomas de depressão puxam os outros/ }).click()
  const dialog = app.getByRole('dialog', { name: 'Rede psicológica' })
  await expect(dialog.getByRole('checkbox', { checked: true })).toHaveCount(11)
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.getByText(/A mais forte é Solidão – Tristeza/)).toBeVisible({ timeout: 40_000 })
  // Com os dados abertos, o que já está pronto para eles vem primeiro.
  await app.getByRole('tab', { name: 'Dados' }).or(app.getByRole('button', { name: 'Dados', exact: true })).first().click()
  await app.getByRole('button', { name: 'Outras análises' }).click()
  await expect(app.getByRole('dialog').locator('details[open]')).toContainText('Que sintomas de depressão puxam os outros?')
})

test('exemplo pronto com o modelo: a pergunta escolhe o modelo certo do projeto', async ({ app }) => {
  await app.locator('.start-gallery summary', { hasText: 'Ir mais fundo no modelo' }).click()
  await app.getByRole('button', { name: /Dá para ter lealdade sem competência/ }).click()
  const dialog = app.getByRole('dialog', { name: 'Condições necessárias (NCA)' })
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.getByRole('heading', { name: /Condições necessárias/ }).first()).toBeVisible({ timeout: 40_000 })
  await expect(app.getByText(/Garanta CUSA antes de investir no resto/)).toBeVisible()
})

test('tipos de pessoas: respostas 0 e 1 são categorias, e os tipos aparecem', async ({ app }) => {
  await app.locator('[data-recipe="data:types verbal"]').waitFor({ state: 'attached' })
  await pick(app, 'data:types verbal')
  const dialog = app.getByRole('dialog')
  await expect(dialog).toContainText('serão usadas classes latentes, com 316 pessoas')
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.locator('.report-body')).toContainText(/Separa as pessoas em [2-6] tipos/, { timeout: 60_000 })
})
