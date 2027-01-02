import { expect, test } from './helpers.ts'

test('dois exemplos da mesma análise com os mesmos dados abrem cada um o seu', async ({ app }) => {
  for (const [id, model] of [['data:series markets 5', /andam juntas/], ['data:series markets', /agitadas/], ['data:series air 1', /ARIMA/], ['data:series air', /Holt-Winters/]] as const) {
    await app.locator(`.start-gallery [data-recipe="${id}"]`).evaluate((e) => (e as HTMLElement).click())
    const dialog = app.getByRole('dialog')
    await expect(dialog.locator('.field').first().locator('option:checked, label:has(input:checked)')).toHaveText(model)
    await dialog.getByRole('button', { name: /Fechar/ }).first().click()
    await app.getByRole('menuitem', { name: 'Arquivo', exact: true }).click()
    await app.getByRole('menuitem', { name: 'Início' }).click()
  }
})
