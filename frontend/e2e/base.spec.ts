import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { example, expect, test } from './helpers.ts'

const save = async (page: Page, click: () => Promise<void>) => {
  const [d] = await Promise.all([page.waitForEvent('download'), click()])
  return { name: d.suggestedFilename(), path: (await d.path())! }
}
test('baixa a base pelo menu e pela janela do código R, e ela volta igual', async ({ app }) => {
  await example(app, 'empresas (simples)')
  const menu = async (item: string) => {
    await app.getByRole('menuitem', { name: 'Arquivo', exact: true }).click()
    await app.getByRole('menuitem', { name: 'Baixar a base de dados' }).click()
    await app.getByRole('menuitem', { name: item }).click()
  }
  const csv = await save(app, () => menu('Em CSV'))
  const text = await readFile(csv.path, 'utf8')
  expect(text.trim().split('\r\n')).toHaveLength(345)
  expect(text).toContain('"comp_1";')
  const xlsx = await save(app, () => menu('Em Excel'))
  expect(xlsx.name).toMatch(/base de dados\.xlsx$/)

  await app.getByRole('menuitem', { name: 'R', exact: true }).click()
  await app.getByRole('menuitem', { name: 'Ver código R' }).click()
  const dialog = app.getByRole('dialog')
  const own = await save(app, () => dialog.getByRole('button', { name: /Baixar os dados do modelo/ }).click())
  expect(own.name).toBe('dados.csv')
  const whole = await save(app, () => dialog.getByRole('button', { name: 'Baixar a base inteira em Excel' }).click())
  expect(whole.name).toBe(xlsx.name)
  if (process.env.SHOTS) await app.screenshot({ path: `${process.env.SHOTS}/base.png` })
  await app.keyboard.press('Escape')

  // O Excel baixado entra de novo com os mesmos casos.
  await app.getByRole('menuitem', { name: 'Arquivo', exact: true }).click()
  await app.getByRole('menuitem', { name: 'Substituir dados…' }).click()
  await app.getByTestId('data-file').setInputFiles({ name: 'base.xlsx', mimeType: 'application/octet-stream', buffer: await readFile(xlsx.path) })
  await expect(app.getByRole('dialog')).toContainText('344')
})
