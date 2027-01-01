import type { Page } from '@playwright/test'
import { recipes, type Key } from '../src/data/recipes.ts'
import { expect, test } from './helpers.ts'

const card = (page: Page) => page.getByRole('complementary', { name: 'Análise guiada' })
const title = (page: Page) => card(page).locator('h2')
const lit = (page: Page) => page.locator('[data-guide-on]')
/** Uma de cada tipo de caminho. Todas, em uns 18 minutos: `GUIA=todas npx playwright test guia-aparencias`. */
const some = ['data:compare', 'data:regression', 'data:loglinear', 'model:pls', 'model:bootstrap', 'model:sample', 'model:ipma', 'model:groups', 'model:formative', 'model:moderation', 'model:higher'] satisfies Key[]
const keys = process.env.GUIA === 'todas' ? (Object.keys(recipes) as Key[]) : some
const looks = ['SPSS-like', 'SmartPLS-like', 'Stata-like'] as const

/** Segue o guia como quem só clica no destaque, até o fim, e devolve os títulos dos passos. */
async function walk(page: Page): Promise<string[]> {
  const seen: string[] = []
  const deadline = Date.now() + 100_000
  while (Date.now() < deadline) {
    // Entre um passo e outro, o cartão pode sair por um instante.
    const now = await title(page).textContent({ timeout: 5000 })
    if (now === 'Pronto!') return seen
    if (now !== seen.at(-1)) seen.push(now!)
    if (now === 'Calculando…') { await page.waitForTimeout(150); continue }
    await expect(lit(page), `destaque em “${now}”`).toHaveCount(1)
    const [fill, go] = ['Marcar por mim', 'Continuar'].map((name) => card(page).getByRole('button', { name, exact: true }))
    if (await fill.isVisible()) await fill.click()
    else if (await go.isVisible() && await go.isEnabled()) await go.click()
    else if (now === 'Marque Formativo') await lit(page).getByRole('radio', { name: 'Formativo' }).click()
    else if (/como moderador$/.test(now!)) await lit(page).locator('select').selectOption({ label: now!.split(' ')[1] })
    else if (/^Diga de que partes/.test(now!) && await lit(page).locator('select').count()) {
      const parts = (await card(page).locator('p').textContent())!.split('escolha ')[1].replace('.', '').split(' e ')
      for (const p of parts) await lit(page).locator('select').selectOption({ label: p })
    } else if (/^Diga de que partes/.test(now!) && await lit(page).getByRole('radio').count()) await lit(page).getByRole('radio', { name: 'Outros constructos' }).click()
    else if (/^Clique na seta/.test(now!)) await lit(page).locator('text').first().click({ force: true })
    // O destaque pode mudar de lugar no meio do clique: a volta seguinte tenta de novo.
    else await lit(page).click({ timeout: 2000 }).catch(() => {})
    await page.waitForTimeout(260)
  }
  throw new Error(`parou em: ${seen.join(' → ')}`)
}

for (const look of looks) test.describe(`análise guiada na aparência ${look}`, () => {
  for (const key of keys) test(key, async ({ app }) => {
    test.setTimeout(120_000)
    await app.getByRole('radio', { name: new RegExp(`^${look}`) }).check()
    await app.getByRole('button', { name: 'Fazer análise guiada' }).click()
    await app.locator(`[data-card="${key}"]`).evaluate((b: HTMLElement) => b.click())
    await app.locator('.options').first().getByRole('button').nth(key === 'model:pls' ? 1 : 0).click()
    // No PLS-SEM, o primeiro botão é o tutorial de desenhar o modelo.
    const steps = await walk(app)
    // Quem chega pelo menu não passa pela lista de perguntas, salvo onde o menu leva a ela.
    if (look === 'SPSS-like') expect(steps.join()).not.toMatch(/Abra (Outras|Mais) análises/)
    expect(await app.locator('html').getAttribute('data-look')).toBe({ 'SPSS-like': 'sheet', 'SmartPLS-like': 'diagram', 'Stata-like': 'command' }[look])
  })
})

test('trocar de aparência no meio da análise guiada muda o destaque e o texto, sem perder o passo', async ({ app }) => {
  const wear = async (name: string) => {
    await app.getByRole('button', { name: 'Aparência', exact: true }).click()
    await app.getByRole('menuitemradio', { name: new RegExp(`^${name}`) }).click()
  }
  await app.getByRole('button', { name: 'Fazer análise guiada' }).click()
  await app.locator('[data-card="data:compare"]').evaluate((b: HTMLElement) => b.click())
  await app.locator('.options').first().getByRole('button').first().click()
  await expect(card(app)).toContainText('Cada linha desta tabela é uma coluna dos dados.')
  await wear('SPSS-like')
  await expect(card(app)).toContainText('Cada coluna desta tabela é uma pergunta ou medida')
  await card(app).getByRole('button', { name: 'Continuar' }).click()
  await expect(card(app)).toContainText('No alto, clique em Analisar, depois em Comparar médias e escolha Teste t e ANOVA.')
  await expect(lit(app)).toHaveText('Analisar')
  await lit(app).click()
  await expect(lit(app)).toHaveText('Comparar médias')
  await lit(app).click()
  await expect(lit(app)).toHaveText('Teste t e ANOVA…')
  await app.keyboard.press('Escape')
  await wear('SmartPLS-like')
  await expect(card(app)).toContainText('No alto, clique em Calcular e escolha Outras análises, só com os dados.')
  await expect(lit(app)).toHaveText('Calcular')
  await wear('Mandu')
  await expect(title(app)).toHaveText('Clique em Fazer um teste')
  await expect(lit(app)).toContainText('Fazer um teste')
  // O exemplo seguinte abre na aparência em uso, e na planilha já pelos valores.
  await wear('SPSS-like')
  await app.reload()
  await expect(lit(app)).toHaveText('Analisar')
})
