import type { Page } from '@playwright/test'
import { example, expect, test } from './helpers.ts'

const panel = (page: Page) => page.locator('.chat')
const last = (page: Page) => page.locator('.chat-turn').last()
async function ask(page: Page, question: string) {
  const before = await page.locator('.chat-turn').count()
  await panel(page).getByRole('textbox').fill(question)
  await page.keyboard.press('Enter')
  await expect(page.locator('.chat-turn')).toHaveCount(before + 1)
}
const photo = async (page: Page, name: string) => { if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/${name}.png` }) }

test('Pergunta sem projeto: explica, dá a fonte e segue a conversa', async ({ app: page }) => {
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await expect(panel(page).getByRole('textbox')).toBeFocused()
  await photo(page, 'inicio')
  await ask(page, 'o que é AVE?')
  await expect(last(page)).toContainText('variância')
  await ask(page, 'qual o mínimo?')
  await expect(last(page)).toContainText('0,50')
  await expect(last(page)).toContainText('Hair')
  await ask(page, 'minha AVE está boa?')
  await expect(last(page)).toContainText('Ainda não há dados abertos')
  await ask(page, 'qual a previsão do tempo amanhã?')
  await expect(last(page)).toContainText('Não sei responder')
  // Fora de um projeto, nenhum botão leva a uma janela que precisa dele.
  await ask(page, 'como inverto uma pergunta')
  await expect(last(page).getByRole('button', { name: 'Abrir', exact: true })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(panel(page)).toHaveCount(0)
})

test('Números do projeto: os mesmos do relatório, antes e depois do bootstrapping', async ({ app: page }) => {
  test.setTimeout(120_000)
  await example(page, 'Reputação corporativa: modelo simples')
  await page.getByRole('menuitem', { name: 'Ajuda' }).click()
  await page.getByRole('menuitem', { name: 'Pergunte ao Mandu' }).click()
  await ask(page, 'minhas AVEs estão boas?')
  await expect(last(page)).toContainText('atendem ao critério')
  const shown = await last(page).locator('tbody tr').evaluateAll((rows) => rows.map((r) => [r.querySelector('th')!.textContent, r.querySelector('td')!.firstChild!.textContent]))
  await last(page).getByRole('button', { name: 'Ver no relatório' }).click()
  await expect(page.locator('.report-body h1, .report-body h2').first()).toContainText('Confiabilidade')
  for (const [head, v] of shown) await expect(page.locator('.report-body tbody tr', { has: page.locator('th', { hasText: head! }) }).first()).toContainText(v!)
  // A conversa continua aberta ao lado do relatório.
  await photo(page, 'relatorio')
  await ask(page, 'minhas hipóteses foram confirmadas?')
  await expect(last(page)).toContainText('falta rodar: Bootstrapping')
  await last(page).getByRole('button', { name: 'Abrir Bootstrapping' }).click()
  const modal = page.locator('.modal')
  await modal.locator('select, input[type=number], input[inputmode]').first().waitFor()
  await modal.locator('footer .primary').click()
  await expect(page.locator('.job')).toHaveCount(0, { timeout: 60_000 })
  await ask(page, 'minhas hipóteses foram confirmadas?')
  await expect(last(page)).toContainText('Hipóteses com efeito significativo')
  await photo(page, 'hipoteses')
  await ask(page, 'alfa de 0,65 serve?')
  await expect(last(page)).toContainText('só é aceito em pesquisa exploratória')
  await photo(page, 'valor')
})

test('Em inglês e no celular: painel inteiro, que sai ao abrir uma janela', async ({ app: page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await page.getByRole('button', { name: 'Mudar para inglês' }).click()
  await page.getByRole('button', { name: 'Ask' }).click()
  await ask(page, 'how do I import a csv')
  expect((await panel(page).boundingBox())!.width).toBe(390)
  expect(await panel(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0)
  await photo(page, 'celular-en')
  await last(page).getByRole('button', { name: 'Open', exact: true }).click()
  await expect(page.locator('.modal')).toBeVisible()
  await expect(panel(page)).toHaveCount(0)
})
