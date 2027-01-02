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
// 1 e 2: quem vem da qualitativa e o básico; 3 a 6: o modelo; 7: as análises além dele; 8 a 13: os temas de análise só com os dados; 14: arrumar os dados; 15 a 18: o desenho, os resultados, a escrita e a ferramenta.
for (const [group, least] of [[0, 3], [1, 6], [2, 11], [3, 11], [4, 14], [5, 13], [6, 11], [7, 15], [8, 14], [9, 22], [10, 36], [11, 5], [12, 15], [13, 10], [14, 9], [15, 1], [16, 6], [17, 3], [18, 3]] as const) for (const lang of ['pt', 'en'] as const)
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
      if (/^(Escrever os resultados|Writing up the results)$/.test(name)) {
        // Esta parte é só texto: o rascunho, com os números do exemplo.
        await expect(page.locator('[data-section=writeup]'), name).toHaveAttribute('aria-current', /.+/)
        await expect(page.locator('.report-body'), name).toContainText(/β\s*=/)
        await photo(page, `escrever-${lang}`)
      } else await expect(page.locator('.report-table.is-pointed, table.data.is-pointed, table.data .is-pointed, .canvas').first(), name).toBeVisible()
      await expect(page.locator('.missing'), name).toHaveCount(0)
    }
    expect(seen).toBe(least)
  })

test('Os termos da tela: a lista, a explicação, o próximo e a pergunta escrita', async ({ app: page }) => {
  await example(page, 'influenciadores digitais')
  await page.getByRole('button', { name: 'Relatório', exact: true }).first().click()
  await page.locator('[data-section=reliability]').click()
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await page.locator('.chat-foot').getByRole('button', { name: 'Termos desta tela' }).click()
  await expect(last(page)).toContainText('Estes são os termos das tabelas desta tela')
  await photo(page, 't1-lista')
  await press(page, 'Alfa de Cronbach')
  await expect(last(page)).toContainText('O quanto as perguntas de uma escala andam juntas')
  await expect(last(page).getByRole('button', { name: 'Ver todos os termos' })).toBeVisible()
  await photo(page, 't2-termo')
  await panel(page).getByRole('textbox').fill('o que é cobertura única?')
  await panel(page).getByRole('textbox').press('Enter')
  await expect(last(page)).toContainText('só esta receita explica')
})

test('Os campos de uma janela têm explicação ali mesmo', async ({ app: page }) => {
  await example(page, 'influenciadores digitais')
  await page.getByRole('button', { name: 'Escolher cálculo' }).click()
  await page.getByRole('menuitem', { name: /Bootstrapping/ }).click()
  await page.getByRole('button', { name: 'O que é cada campo' }).click()
  const help = page.locator('.field-help')
  await help.getByText('Semente aleatória').click()
  await expect(help).toContainText('faz o sorteio sair sempre igual')
  await photo(page, 't3-janela')
  await page.setViewportSize({ width: 390, height: 780 })
  expect(await page.locator('.modal').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0)
  await photo(page, 't5-janela-celular')
})

test('No celular, os termos da tela cabem na largura', async ({ app: page }) => {
  await example(page, 'influenciadores digitais')
  await page.getByRole('button', { name: 'Relatório', exact: true }).first().click()
  await page.locator('[data-section=paths]').click()
  await page.setViewportSize({ width: 390, height: 780 })
  await page.getByRole('button', { name: 'Perguntar' }).click()
  await page.locator('.chat-foot').getByRole('button', { name: 'Termos desta tela' }).click()
  expect(await panel(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0)
  await photo(page, 't4-celular')
})
