import type { Page } from '@playwright/test'
import { corp, expect, test } from './helpers.ts'

const card = (page: Page) => page.getByRole('complementary', { name: 'Análise guiada' })
const title = (page: Page) => card(page).locator('h2')
/** Abre a análise guiada e escolhe a pergunta e a fonte dos dados. */
async function begin(page: Page, key: string, option: RegExp) {
  await page.getByRole('button', { name: 'Fazer análise guiada' }).click()
  await page.getByRole('searchbox').fill('')
  await page.locator(`[data-card="${key}"]`).evaluate((b: HTMLElement) => b.click())
  await page.locator('.options').getByRole('button', { name: option }).click()
}
const next = (page: Page) => card(page).getByRole('button', { name: 'Continuar' }).click()
/** Clica só no que está em destaque, depois que ele chega ao lugar novo. */
const lit = async (page: Page) => { await page.waitForTimeout(500); await page.locator('[data-guide-on]').click() }
const csv = (columns: string[]) => {
  const chosen = corp.columns.filter((c) => columns.includes(c.name))
  return { name: 'pesquisa.csv', mimeType: 'text/csv', buffer: Buffer.from([chosen.map((c) => c.name).join(';'), ...chosen[0].values.map((_, r) => chosen.map((c) => c.values[r] ?? '').join(';'))].join('\n')) }
}

test('análise guiada só com os dados: o destaque leva do exemplo ao relatório', async ({ app }) => {
  await begin(app, 'data:compare', /mesmo peso/)
  await expect(title(app)).toHaveText('Conheça os dados')
  await next(app)
  await lit(app)
  await expect(title(app)).toHaveText('Escolha “Os grupos são diferentes?”')
  await lit(app)
  await lit(app)
  await expect(title(app)).toHaveText('O que comparar')
  await expect(card(app).getByRole('button', { name: 'Continuar' })).toBeDisabled()
  // Escolha errada não avança; a certa avança sozinha.
  await app.getByRole('checkbox', { name: 'Nadadeira (mm)' }).check()
  await app.waitForTimeout(1200)
  await expect(title(app)).toHaveText('O que comparar')
  await app.getByRole('checkbox', { name: 'Nadadeira (mm)' }).uncheck()
  await app.getByRole('checkbox', { name: 'Peso (g)' }).check()
  await expect(title(app)).toHaveText('Grupos')
  // Fechar a janela volta ao passo de abri-la, sem perder o guia.
  await app.getByRole('button', { name: 'Cancelar' }).click()
  await expect(title(app)).toHaveText('Abra Outras análises')
  await lit(app); await lit(app); await lit(app)
  await expect(title(app)).toHaveText('O que comparar')
  await card(app).getByRole('button', { name: 'Marcar por mim' }).click()
  await expect(title(app)).toHaveText('Grupos')
  await app.getByRole('combobox').first().selectOption({ label: 'Espécie' })
  await expect(title(app)).toHaveText('Aperte Iniciar')
  await lit(app)
  await expect(title(app)).toHaveText('Comece pela conclusão')
  await next(app); await next(app); await next(app)
  await expect(title(app)).toHaveText('Gere o relatório')
  await lit(app)
  await expect(app.locator('[data-guide-on]')).toHaveText(/Relatório de análise/)
  await lit(app)
  await expect(title(app)).toHaveText('Leve para o seu trabalho')
  await next(app)
  await expect(title(app)).toHaveText('Pronto!')
  await card(app).getByRole('button', { name: 'Concluir' }).click()
  await expect(card(app)).toHaveCount(0)
})

test('análise guiada de desenho: acrescentar o moderador e calcular', async ({ app }) => {
  await app.getByRole('button', { name: 'Fazer análise guiada' }).click()
  await app.locator('[data-card="model:moderation"]').evaluate((b: HTMLElement) => b.click())
  await app.locator('.options').first().getByRole('button').first().click()
  await next(app)
  const text = (await title(app).textContent())!
  expect(text).toMatch(/^Clique na seta de \S+ para \S+$/)
  const edge = app.locator('.react-flow__edge[data-guide-on]')
  await expect(edge).toHaveCount(1)
  await edge.locator('text').first().click({ force: true })
  await expect(title(app)).toHaveText(/^Escolha \S+ como moderador$/)
  const moderator = (await title(app).textContent())!.split(' ')[1]
  await app.locator('[data-guide-on] select').selectOption({ label: moderator })
  await expect(title(app)).toHaveText('Calcule')
  await lit(app)
  await expect(title(app)).toHaveText('Abra a parte Moderação')
  await lit(app)
  await expect(title(app)).toHaveText('Comece pela conclusão')
})

test('análise guiada com os meus dados: do arquivo à análise', async ({ app }) => {
  await begin(app, 'data:reliability', /Escolher o arquivo/)
  await expect(title(app)).toHaveText('Traga os seus dados')
  await app.locator('input[type=file]').first().setInputFiles(csv(['comp_1', 'comp_2', 'comp_3', 'cusa']))
  await expect(app.locator('[data-guide-on]')).toHaveText('Importar')
  await lit(app)
  await expect(title(app)).toHaveText('Conheça os dados')
  await next(app)
  await lit(app); await lit(app); await lit(app)
  for (const c of ['comp_1', 'comp_2', 'comp_3']) await app.getByRole('checkbox', { name: c, exact: true }).check()
  await next(app)
  await expect(title(app)).toHaveText('Aperte Iniciar')
  await lit(app)
  await expect(title(app)).toHaveText('Comece pela conclusão')
})

test('análise guiada com o meu modelo: desenhar e saber o que falta', async ({ app }) => {
  await begin(app, 'model:pcm', /Escolher o arquivo/)
  await app.locator('input[type=file]').first().setInputFiles(csv(['comp_1', 'comp_2', 'comp_3', 'like_1', 'like_2', 'like_3', 'cusl_1', 'cusl_2', 'cusl_3']))
  await lit(app)
  await next(app)
  await expect(title(app)).toHaveText('Vá para o modelo')
  await lit(app)
  await expect(title(app)).toHaveText('Crie os conceitos')
  await lit(app)
  await lit(app)
  await expect(title(app)).toHaveText('Ligue com setas')
  await app.getByRole('tab', { name: /Hipóteses/ }).click()
  const link = async (h: string) => { await app.getByLabel('Escreva uma hipótese').fill(h); await app.keyboard.press('Enter') }
  await link('COMP -> CUSL')
  await expect(title(app)).toHaveText('Complete o modelo')
  await link('LIKE -> CUSL')
  // Sem mediador, a análise não aparece no catálogo: o guia explica em vez de apontar para nada.
  await expect(title(app)).toHaveText('Falta algo para esta análise')
  await expect(card(app)).toContainText('mediador')
  await link('COMP -> LIKE')
  await expect(title(app)).toHaveText('Abra Mais análises')
  await lit(app)
  await app.locator('[data-guide-on][role=menuitem]').click()
  await lit(app)
  await expect(title(app)).toHaveText('Aperte Iniciar')
  await card(app).getByRole('button', { name: 'Sair da análise guiada' }).click()
  await expect(card(app)).toHaveCount(0)
  await expect(app.getByRole('dialog')).toBeVisible()
})
