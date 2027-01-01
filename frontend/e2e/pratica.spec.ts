import type { Page } from '@playwright/test'
import { example, expect, test } from './helpers.ts'

const panel = (page: Page) => page.locator('.chat')
const last = (page: Page) => page.locator('.chat-turn').last()
const press = (page: Page, name: string | RegExp) => last(page).getByRole('button', { name }).click()
const photo = async (page: Page, name: string) => { if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/pratica-${name}.png` }) }
const title = (page: Page) => page.locator('.report-body h1').first()

test('HTMT, do começo ao fim: explica, mostra um exemplo calculado e volta à mesma tabela', async ({ app: page }) => {
  test.setTimeout(60_000)
  await example(page, 'influenciadores digitais')
  await page.getByRole('button', { name: 'Relatório', exact: true }).first().click()
  await page.locator('[data-section=discriminant]').click()
  const own = await page.locator('.report-body tbody').first().innerText()
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await expect(panel(page)).toContainText('O assunto principal aqui é HTMT')
  await photo(page, '1-abre')
  await panel(page).getByRole('button', { name: 'O que é HTMT?' }).click()
  await photo(page, '2-oque')
  await press(page, 'Ainda não entendi')
  await expect(last(page)).toContainText('Vamos de outro jeito')
  await photo(page, '3-simples')
  await press(page, 'O que é um constructo?')
  await expect(page.locator('.chat-trail')).toContainText('HTMT')
  await expect(page.locator('.chat-trail')).toContainText('Constructo')
  await photo(page, '4-base')
  await page.locator('.chat-trail').getByRole('button', { name: 'HTMT' }).click()
  await expect(last(page)).toContainText('Voltamos a HTMT')
  await press(page, 'Carregar um exemplo e calcular o HTMT')
  await expect(last(page)).toContainText('O que olhar primeiro', { timeout: 30_000 })
  await expect(title(page)).toContainText('Validade discriminante')
  await expect(page.locator('.report-table.is-pointed')).toHaveCount(1)
  expect(await page.locator('.report-body tbody').first().innerText()).not.toBe(own)
  // Cada número da conversa está na tabela ao lado.
  const shown = await last(page).locator('.chat-table td').allInnerTexts()
  expect(shown.length).toBeGreaterThan(0)
  const table = await page.locator('.report-body table').first().innerText()
  for (const v of shown) expect(table).toContain(v.match(/[\d,]+/)![0])
  await photo(page, '5-exemplo')
  // A saída fica à vista com a conversa fechada, e recarregar não a perde.
  await page.getByRole('button', { name: 'Fechar perguntas' }).click()
  await page.waitForTimeout(700)
  await page.reload()
  await expect(page.locator('.away')).toContainText('O seu projeto está guardado')
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await panel(page).getByRole('button', { name: 'Voltar ao meu projeto' }).click()
  await expect(last(page)).toContainText('Você voltou ao seu projeto')
  await expect(title(page)).toContainText('Validade discriminante')
  expect(await page.locator('.report-body tbody').first().innerText()).toBe(own)
  await expect(page.locator('.away')).toHaveCount(0)
  await photo(page, '6-volta')
  await press(page, 'O meu está bom?')
  await expect(last(page)).toContainText('critério')
})

test('O exemplo sem mudanças não fica em Meus projetos, e os resultados do projeto continuam', async ({ app: page }) => {
  test.setTimeout(60_000)
  await example(page, 'influenciadores digitais')
  await page.getByRole('button', { name: 'Relatório', exact: true }).first().click()
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await panel(page).getByRole('button', { name: 'Outros assuntos' }).click()
  await press(page, 'Ler as setas e testar hipóteses')
  await photo(page, '7-mapa')
  await press(page, 'Mediação')
  await press(page, /Carregar um exemplo/)
  await expect(last(page)).toContainText('O que olhar primeiro', { timeout: 40_000 })
  await expect(title(page)).toContainText('Mediação')
  await page.locator('.chat-foot').getByRole('button', { name: 'Voltar ao meu projeto' }).click()
  await expect(last(page)).toContainText('Você voltou')
  await expect(page.locator('.canvas, .report-body').first()).toBeVisible()
  await page.waitForTimeout(900)
  const names = await page.evaluate(() => new Promise<string[]>((ok) => {
    void indexedDB.databases().then(async (list) => {
      const out: string[] = []
      for (const { name } of list) await new Promise<void>((next) => {
        const open = indexedDB.open(name!)
        open.onsuccess = () => {
          if (!open.result.objectStoreNames.contains('projects')) { open.result.close(); next(); return }
          const all = open.result.transaction('projects').objectStore('projects').getAll()
          all.onsuccess = () => { out.push(...(all.result as { name: string }[]).map((p) => p.name)); open.result.close(); next() }
        }
      })
      ok(out)
    })
  }))
  expect(names).toHaveLength(1)
})

test('No celular, em inglês e sem projeto: exemplo, números na conversa e volta ao início', async ({ app: page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 390, height: 780 })
  await page.getByRole('button', { name: 'Mudar para inglês' }).click()
  await page.getByRole('button', { name: 'Ask' }).click()
  await panel(page).getByRole('textbox').fill('what is HTMT?')
  await page.keyboard.press('Enter')
  await press(page, 'Load an example and calculate HTMT')
  await expect(last(page)).toContainText('What to look at first', { timeout: 30_000 })
  await expect(last(page).locator('.chat-table')).toBeVisible()
  expect(await panel(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0)
  await photo(page, '8-celular')
  await page.getByRole('button', { name: 'Close questions' }).click()
  await expect(title(page)).toContainText('iscriminant')
  await photo(page, '9-celular-tabela')
  await page.locator('.away').getByRole('button', { name: 'Back to the start' }).click()
  await expect(page.locator('.cards').first()).toBeVisible()
  await expect(page.locator('.away')).toHaveCount(0)
})

test('Mudar de tela muda os botões e mantém a conversa', async ({ app: page }) => {
  await example(page, 'empresas (simples)')
  await page.getByRole('button', { name: 'Relatório', exact: true }).first().click()
  await page.locator('[data-section=discriminant]').click()
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await panel(page).getByRole('button', { name: 'O que é HTMT?' }).click()
  await page.locator('[data-section=vif]').click()
  await expect(page.locator('.chat-here')).toContainText('VIF')
  await expect(page.locator('.chat-turn')).toHaveCount(1)
  await photo(page, '10-mudou')
  await page.locator('.chat-here').getByRole('button', { name: 'O que é VIF?' }).click()
  await expect(page.locator('.chat-here')).toHaveCount(0)
})

test('Arrumar os dados: as dúvidas viram botões, e a janela abre sobre o exemplo', async ({ app: page }) => {
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await panel(page).getByRole('textbox').fill('esqueci de inverter uma pergunta')
  await page.keyboard.press('Enter')
  await expect(last(page).getByRole('button', { name: 'Como sei quais são?' })).toBeVisible()
  await photo(page, '11-inverter')
  await press(page, 'O que acontece se eu esquecer?')
  await expect(last(page)).toContainText('As perguntas brigam entre si')
  await press(page, 'Carregar um exemplo e ver uma pergunta ao contrário')
  await expect(last(page)).toContainText('a linha A1', { timeout: 30_000 })
  await expect(title(page)).toContainText('Confiabilidade')
  await photo(page, '12-inverter-exemplo')
  await press(page, 'Abrir')
  await expect(page.getByRole('dialog')).toContainText('Inverter a escala')
  await photo(page, '13-inverter-janela')
})

// Cada exemplo prometido abre, calcula e chega ao resultado.
// 1 e 2: quem vem da qualitativa e o básico; 3 a 6: o modelo; 8 a 13: os temas de análise só com os dados; 14: arrumar os dados.
for (const [lang, group, least] of [['pt', 1, 6], ['pt', 2, 11], ['pt', 3, 10], ['pt', 4, 10], ['pt', 5, 10], ['pt', 6, 10], ['pt', 0, 1], ['pt', 8, 13], ['pt', 9, 14], ['pt', 10, 1], ['pt', 11, 1], ['pt', 12, 1], ['pt', 13, 4], ['pt', 14, 9], ['en', 1, 6], ['en', 2, 11], ['en', 3, 10], ['en', 5, 10], ['en', 8, 13], ['en', 9, 14], ['en', 13, 4], ['en', 14, 9]] as const)
  test(`Todo “Ver na prática” do grupo ${group} em ${lang} chega ao resultado`, async ({ app: page }) => {
    test.setTimeout(240_000)
    if (lang === 'en') await page.getByRole('button', { name: 'Mudar para inglês' }).click()
    await page.getByRole('button', { name: lang === 'pt' ? 'Perguntar' : 'Ask' }).click()
    const foot = page.locator('.chat-foot').getByRole('button', { name: lang === 'pt' ? 'Outros assuntos' : 'Other subjects' })
    const open = async () => {
      await foot.click()
      await last(page).locator('.chat-buttons button').nth(group).click()
      return last(page).locator('.chat-buttons button')
    }
    const total = await (await open()).count()
    let seen = 0
    for (let i = 0; i < total; i++) {
      const list = i ? await open() : last(page).locator('.chat-buttons button')
      const name = await list.nth(i).innerText()
      await list.nth(i).click()
      const see = last(page).getByRole('button', { name: lang === 'pt' ? /^Carregar um exemplo/ : /^Load an example/ })
      if (!(await see.count())) continue
      seen++
      await see.click()
      await expect(last(page), name).toContainText(lang === 'pt' ? 'O que olhar primeiro' : 'What to look at first', { timeout: 60_000 })
      // No relatório, a tabela apontada; no desenho, o modelo calculado.
      await expect(page.locator('.report-table.is-pointed, table.data.is-pointed, table.data .is-pointed, .canvas').first(), name).toBeVisible()
      await expect(page.locator('.missing'), name).toHaveCount(0)
    }
    expect(seen).toBeGreaterThanOrEqual(least)
  })
