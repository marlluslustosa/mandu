import { expect, test } from './helpers.ts'

test('baixa uma vez e funciona sem internet: telas, R e o vídeo escolhido', async ({ app }) => {
  test.setTimeout(150_000)
  let asked = 0
  await app.route('https://videos-mandu.marllus.com/**', (r) => { asked++; return r.fulfill({ status: 200, contentType: 'video/mp4', headers: { 'access-control-allow-origin': '*' }, body: 'x'.repeat(5000) }) })
  const dialog = app.getByRole('dialog')
  await app.getByRole('button', { name: 'Baixe tudo antes' }).click()
  await expect(dialog).toContainText('71 em português, 1,3 GB')
  await dialog.getByLabel('Escolher', { exact: true }).check()
  await dialog.getByRole('group', { name: 'Vídeos a baixar' }).getByRole('checkbox').nth(1).check()
  if (process.env.SHOTS) await app.screenshot({ path: `${process.env.SHOTS}/off1.png` })
  await dialog.getByRole('button', { name: /^Baixar/ }).click()
  await expect(dialog).toContainText('Pronto. Pode desligar a internet.', { timeout: 60_000 })
  await expect(dialog).toContainText('1 de 71 guardados')
  if (process.env.SHOTS) await app.screenshot({ path: `${process.env.SHOTS}/off2.png` })
  expect(asked).toBe(1)
  const count = () => app.evaluate(async () => (await (await caches.open('plsweb-r')).keys()).length)
  const parts = await app.evaluate(async () => (await (await fetch('offline.json')).json()) as { r: { files: unknown[] } })
  expect(await count()).toBe(parts.r.files.length)

  // Sem internet, e sem recarregar: a parte da tela que ainda não tinha vindo também abre.
  await app.context().setOffline(true)
  await app.keyboard.press('Escape')
  await app.getByRole('button', { name: 'Perguntar' }).click()
  await expect(app.locator('.chat-foot')).toBeVisible()
  await app.reload()
  await app.getByRole('menuitem', { name: 'Ajuda' }).click().catch(() => app.getByRole('button', { name: 'Ajuda' }).click())
  await app.getByRole('menuitem', { name: 'Usar sem internet…' }).click()
  await expect(dialog).toContainText('Pronto. Pode desligar a internet.')
  // O vídeo sai deste aparelho.
  const blob = await app.evaluate(async () => { const c = await caches.open('mandu-videos'); return (await (await c.match((await c.keys())[0]))!.blob()).size })
  expect(blob).toBe(5000)
  await dialog.getByRole('button', { name: 'Apagar os vídeos' }).click()
  await expect(dialog).not.toContainText('de 71 guardados')
  await app.context().setOffline(false)
})

test('a conexão que cai é dita, e o download continua de onde parou', async ({ page: app }) => {
  test.setTimeout(90_000)
  await app.goto('./')
  await app.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  const dialog = app.getByRole('dialog')
  let broken = true
  await app.context().route('**/webr/libRlapack.so', (r) => (broken ? r.abort() : r.continue()))
  await app.getByRole('button', { name: 'Baixe tudo antes' }).click()
  await dialog.getByRole('button', { name: /^Baixar/ }).click()
  await expect(dialog.getByRole('alert')).toContainText('A conexão falhou', { timeout: 30_000 })
  broken = false
  await dialog.getByRole('button', { name: /^Baixar/ }).click()
  await expect(dialog).toContainText('Pronto. Pode desligar a internet.', { timeout: 60_000 })
  await dialog.getByRole('button', { name: 'Apagar o R' }).click()
  await expect(dialog.getByRole('button', { name: 'Apagar o R' })).toHaveCount(0)
})
