import type { Page } from '@playwright/test'
import { example, expect, test } from './helpers.ts'

const balloon = (page: Page) => page.locator('.hint-card')
/** Liga o balão, com o relógio nas mãos do teste. */
async function begin(page: Page) {
  await page.clock.install()
  await page.evaluate(() => { localStorage.setItem('mandu.balao', 'sim') })
  await page.reload()
}
/** A pessoa para por alguns segundos. */
const wait = async (page: Page, seconds: number) => { await page.clock.runFor(seconds * 1000) }
const photo = async (page: Page, name: string) => { if (process.env.FOTOS) { await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))); await page.screenshot({ path: `${process.env.FOTOS}/${name}.png` }) } }

test('No desenho: aparece depois de parar, explica o modelo e abre a janela certa', async ({ app: page }) => {
  await begin(page)
  await example(page, 'empresas (simples)')
  // O cálculo corre fora do relógio do teste: espera os números chegarem ao desenho.
  await expect(page.locator('.canvas')).toContainText('0,56')
  await wait(page, 10)
  await page.mouse.move(700, 300)
  await wait(page, 12)
  // Mexer recomeça a contagem.
  await expect(balloon(page)).toHaveCount(0)
  await wait(page, 8)
  await expect(balloon(page)).toContainText('Quer uma ajuda nesta tela?')
  await expect(balloon(page)).toContainText('o que explica o quê')
  await expect(page.locator('.chat')).toHaveCount(0)
  await photo(page, 'modelo')
  await balloon(page).getByRole('button', { name: 'Explicar este modelo' }).click()
  await expect(balloon(page)).toHaveCount(0)
  await expect(page.locator('.chat-turn')).toContainText('do que varia em CUSL')
  await photo(page, 'modelo-conversa')
  await page.locator('.chat-turn').getByRole('button', { name: 'Testar as hipóteses' }).click()
  await expect(page.getByRole('dialog')).toContainText('Bootstrapping')
  // Já usado nesta tela: não volta.
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Fechar perguntas' }).click()
  await wait(page, 400)
  await expect(balloon(page)).toHaveCount(0)
})

test('Nos dados: o palpite abre a análise com a coluna escolhida, e a pergunta vai para a conversa', async ({ app: page }) => {
  await begin(page)
  await example(page, 'empresas (simples)')
  await page.getByRole('button', { name: 'Dados', exact: true }).first().click()
  await wait(page, 20)
  await expect(balloon(page)).toContainText('Aqui cada linha resume uma coluna')
  await photo(page, 'dados')
  await balloon(page).getByRole('button', { name: /andam juntas|Comparar os grupos/ }).click()
  await expect(page.locator('.modal [data-field] :checked').first()).toBeVisible()
  await wait(page, 85)
  await expect(balloon(page)).toContainText('Esta análise responde')
  await photo(page, 'janela')
  await balloon(page).getByRole('button', { name: 'Ver o passo a passo' }).click()
  await expect(balloon(page).locator('li').first()).toBeVisible()
  await photo(page, 'janela-passos')
  // Usar o balão não fecha a janela nem perde as escolhas.
  await expect(page.locator('.modal [data-field] :checked').first()).toBeVisible()
})

test('Quem abre e fecha janelas recebe ajuda antes, e quem não quer desliga e religa', async ({ app: page }) => {
  await begin(page)
  await example(page, 'empresas (simples)')
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('F1')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await wait(page, 2)
  await expect(balloon(page)).toContainText('Procurando alguma coisa?')
  // Um clique em outro lugar manda o balão embora.
  await page.locator('.topbar').click({ position: { x: 700, y: 10 } })
  await expect(balloon(page)).toHaveCount(0)
  await wait(page, 90)
  await expect(balloon(page)).toContainText('Quer uma ajuda')
  await balloon(page).getByRole('button', { name: 'Não mostrar mais' }).click()
  await page.reload()
  await wait(page, 60)
  await expect(balloon(page)).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Ajuda' }).click()
  await page.getByRole('menuitem', { name: 'Mostrar o balão de ajuda' }).click()
  await wait(page, 25)
  await expect(balloon(page)).toContainText('Quer uma ajuda')
})

test('No celular e em inglês: cabe na tela e responde pela conversa', async ({ app: page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await begin(page)
  await page.getByRole('button', { name: 'Mudar para inglês' }).click()
  await wait(page, 20)
  await expect(balloon(page)).toContainText('Would you like some help')
  const box = (await balloon(page).boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(390)
  expect(box.y + box.height).toBeLessThanOrEqual(780)
  await photo(page, 'celular')
  await balloon(page).getByRole('button', { name: 'What can I do here?' }).click()
  await expect(page.locator('.chat-turn')).toContainText('spreadsheet')
})
