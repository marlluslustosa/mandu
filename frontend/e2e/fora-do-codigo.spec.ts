import { example, expect, test } from './helpers.ts'

test('o código R diz qual análise ficou de fora depois de uma mudança, e recalcular a inclui', async ({ app }) => {
  await example(app, 'empresas (simples)')
  const openCode = async () => { await app.getByRole('menuitem', { name: 'R', exact: true }).click(); await app.getByRole('menuitem', { name: 'Ver código R' }).click() }
  const dialog = app.getByRole('dialog')
  await app.getByRole('menuitem', { name: 'Calcular', exact: true }).click()
  await app.getByRole('menuitem', { name: /Mais análises/ }).click()
  await dialog.getByRole('button', { name: /grupos escondidos/ }).first().click()
  await dialog.getByRole('button', { name: 'Iniciar', exact: true }).click()
  await expect(app.locator('.report-body h1')).toBeVisible({ timeout: 60_000 })
  await openCode()
  await expect(dialog.locator('.stale')).toHaveCount(0)
  const before = await dialog.locator('pre.code').innerText()
  await app.keyboard.press('Escape')

  // Tirar um indicador muda o modelo.
  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Modelo' }).click()
  await app.locator('.react-flow__node', { hasText: 'comp_3' }).last().click()
  await app.keyboard.press('Delete')
  await openCode()
  await expect(dialog.locator('.stale')).toContainText('Ficou de fora do código: ')
  const during = await dialog.locator('pre.code').innerText()
  expect(during.length).toBeLessThan(before.length * 0.9)
  if (process.env.SHOTS) await app.screenshot({ path: `${process.env.SHOTS}/fora.png` })
  await dialog.getByRole('button', { name: 'Recalcular e incluir' }).click()
  await expect(dialog.locator('.stale')).toHaveCount(0, { timeout: 60_000 })
  expect((await dialog.locator('pre.code').innerText()).length).toBeGreaterThan(during.length)
})
