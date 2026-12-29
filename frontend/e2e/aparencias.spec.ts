import type { Page } from '@playwright/test'
import { example, expect, test } from './helpers.ts'

const wear = async (app: Page, name: string) => {
  await app.getByRole('button', { name: 'Aparência', exact: true }).click()
  await app.getByRole('menuitemradio', { name: new RegExp(`^${name}`) }).click()
}
const path = (app: Page) => app.locator('.report-body').getByRole('row', { name: /^COMP 0,162 0,009/ }).first().innerText()

test('SPSS-like: menus Dados, Transformar e Analisar, abas embaixo e os mesmos números', async ({ app }) => {
  await example(app, 'empresas (simples)')
  await app.locator('.calculate').getByRole('button', { name: 'Calcular' }).click()
  await app.getByRole('button', { name: 'Coeficientes de caminho' }).click()
  const before = await path(app)
  await wear(app, 'SPSS-like')
  await expect(app.locator('.menubar-trigger')).toHaveText(['Arquivo', 'Editar', 'Exibir', 'Dados', 'Transformar', 'Analisar', 'Gráficos', 'Utilitários', 'Ajuda'])
  expect(await path(app)).toBe(before)
  // As abas ficam abaixo da tela, e a lista de variáveis é uma delas.
  const tabs = app.getByRole('navigation', { name: 'Telas do projeto' })
  await tabs.getByRole('button', { name: 'Exibição de variáveis' }).click()
  await expect(app.getByRole('columnheader', { name: 'Escala' })).toBeVisible()
  await tabs.getByRole('button', { name: 'Exibição de dados' }).click()
  await expect(app.getByRole('button', { name: /^comp_1, caso 1:/ })).toBeVisible()
  expect((await tabs.boundingBox())!.y).toBeGreaterThan((await app.locator('.table-scroll').boundingBox())!.y)
  // Um caminho conhecido de cor, até o resultado.
  await app.getByRole('menuitem', { name: 'Analisar' }).click()
  await app.getByRole('menuitem', { name: 'Comparar médias' }).click()
  await app.getByRole('menuitem', { name: 'Teste t e ANOVA…' }).click()
  await expect(app.getByRole('dialog', { name: 'Comparar médias' })).toBeVisible()
  await app.keyboard.press('Escape')
  // A escolha vale depois de recarregar.
  await app.reload()
  await expect(app.getByRole('menuitem', { name: 'Transformar' })).toBeVisible()
})

test('SmartPLS-like: botões com nome embaixo, cálculo no mesmo lugar e volta à original', async ({ app }) => {
  await app.getByRole('radio', { name: /^SmartPLS-like/ }).check()
  await example(app, 'empresas (simples)')
  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Modelo' }).click()
  await expect(app.locator('.menubar-trigger')).toHaveText(['Arquivo', 'Editar', 'Exibir', 'Aparência', 'Calcular', 'R', 'Idioma', 'Ajuda'])
  await expect(app.locator('.canvas .shape-reflective').first()).toHaveCSS('fill', 'rgb(169, 216, 245)')
  await app.getByRole('menuitem', { name: 'Calcular' }).click()
  await app.getByRole('menuitem', { name: 'Algoritmo PLS-SEM' }).click()
  await app.getByRole('button', { name: 'Coeficientes de caminho' }).click()
  await expect(app.locator('.report-body').getByRole('row', { name: /^COMP 0,162 0,009/ }).first()).toBeVisible()
  await wear(app, 'Mandu')
  await expect(app.locator('.menubar-trigger')).toHaveText(['Arquivo', 'Editar', 'Calcular', 'R', 'Ajuda'])
})
