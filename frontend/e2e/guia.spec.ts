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
  await expect(title(app)).toHaveText('Clique em Fazer um teste')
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

/** Da conclusão ao fim, lendo cada parte. */
async function finish(page: Page) {
  await expect(title(page)).toHaveText('Comece pela conclusão')
  while (await title(page).textContent() !== 'Gere o relatório') await next(page)
  await lit(page); await lit(page)
  await expect(title(page)).toHaveText('Leve para o seu trabalho')
  await next(page)
  await expect(title(page)).toHaveText('Pronto!')
}
/** Abre a análise com o primeiro exemplo e passa da apresentação do modelo. */
async function draw(page: Page, key: string) {
  await page.getByRole('button', { name: 'Fazer análise guiada' }).click()
  await page.locator(`[data-card="${key}"]`).evaluate((b: HTMLElement) => b.click())
  await page.locator('.options').first().getByRole('button').nth(key === 'model:pls' ? 1 : 0).click()
  await expect(title(page)).toHaveText('Conheça o modelo')
  await next(page)
}

test('análise guiada do PLS-SEM: calcular e conferir a qualidade', async ({ app }) => {
  await draw(app, 'model:pls')
  await expect(title(app)).toHaveText('Calcule')
  await lit(app)
  await finish(app)
})
test('análise guiada de desenho: marcar o constructo formativo', async ({ app }) => {
  await draw(app, 'model:formative')
  await lit(app)
  await expect(title(app)).toHaveText('Marque Formativo')
  await app.locator('[data-guide-on]').getByRole('radio', { name: 'Formativo' }).click()
  await lit(app); await lit(app)
  await finish(app)
})
test('análise guiada de desenho: juntar as partes em ordem superior', async ({ app }) => {
  await draw(app, 'model:higher')
  await lit(app)
  await expect(title(app)).toHaveText('Diga de que partes REPU é feito')
  await lit(app)
  await app.locator('[data-guide-on]').getByRole('radio', { name: 'Outros constructos' }).click()
  await app.locator('[data-guide-on] select').selectOption({ label: 'COMP' })
  await app.locator('[data-guide-on] select').selectOption({ label: 'LIKE' })
  await expect(title(app)).toHaveText('Calcule')
  await lit(app); await lit(app)
  await finish(app)
})
test('análise guiada: as variáveis de controle do exemplo ficam em Mais opções', async ({ app }) => {
  await app.getByRole('button', { name: 'Fazer análise guiada' }).click()
  await app.locator('[data-card="data:regression"]').evaluate((b: HTMLElement) => b.click())
  await app.locator('.options').first().getByRole('button', { name: /ACT|SAT|nota/i }).first().click()
  await next(app)
  await lit(app); await lit(app); await lit(app)
  for (let i = 0; i < 2; i++) {
    const before = (await title(app).textContent())!
    await card(app).getByRole('button', { name: 'Marcar por mim' }).click()
    await expect(title(app)).not.toHaveText(before)
  }
  await expect(card(app)).toContainText('Fica em Mais opções.')
  await lit(app)
  await app.locator('[data-guide-on]').getByRole('checkbox', { name: 'Idade', exact: true }).check()
  await app.locator('[data-guide-on]').getByRole('checkbox', { name: 'Escolaridade (0 a 5)' }).check()
  await expect(title(app)).toHaveText('Aperte Iniciar')
})
test('trazer outro arquivo não perde o que acabou de mudar no projeto aberto', async ({ app }) => {
  await draw(app, 'model:pls')
  const menu = async (item: string) => { await app.getByRole('menuitem', { name: 'Ajuda' }).click(); await app.getByRole('menuitem', { name: item }).click() }
  await app.getByRole('tab', { name: /Hipóteses/ }).click()
  const count = await app.locator('.hypotheses li').count()
  await app.locator('.react-flow__edge').first().locator('text').first().click({ force: true })
  await app.getByRole('tab', { name: 'Propriedades' }).click()
  await app.getByRole('button', { name: 'Excluir', exact: true }).click()
  await menu('Fazer análise guiada…')
  await app.locator('[data-card="data:compare"]').evaluate((b: HTMLElement) => b.click())
  await app.getByRole('button', { name: /Trazer outro arquivo/ }).click()
  await app.getByRole('button', { name: 'Cancelar' }).click()
  await expect(title(app)).toHaveText('Traga os seus dados')
  await app.locator('.start').getByRole('button', { name: /Modelo de reputação de empresas/ }).first().click()
  await app.getByRole('tab', { name: /Hipóteses/ }).click()
  await expect(app.locator('.hypotheses li')).toHaveCount(count - 1)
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
  await finish(app)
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
  await expect(title(app)).toHaveText('Clique em Desenhar um modelo')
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

test('recarregar a página no meio da análise guiada continua de onde parou', async ({ app }) => {
  await begin(app, 'data:compare', /mesmo peso/)
  await next(app); await lit(app)
  await expect(title(app)).toHaveText('Escolha “Os grupos são diferentes?”')
  await app.waitForTimeout(700)
  await app.reload()
  // A janela continua aberta depois de recarregar, e o guia, no mesmo passo.
  await expect(title(app)).toHaveText('Escolha “Os grupos são diferentes?”')
  await lit(app); await lit(app)
  await expect(title(app)).toHaveText('O que comparar')
  await card(app).getByRole('button', { name: 'Marcar por mim' }).click()
  await expect(title(app)).toHaveText('Grupos')
  await app.getByRole('combobox').first().selectOption({ label: 'Espécie' })
  await expect(title(app)).toHaveText('Aperte Iniciar')
  await lit(app)
  await expect(title(app)).toHaveText('Comece pela conclusão')
  await app.waitForTimeout(700)
  await app.reload()
  await expect(title(app)).toHaveText('Comece pela conclusão')
  // Sair do guia também vale depois de recarregar.
  await card(app).getByRole('button', { name: 'Sair da análise guiada' }).click()
  await app.reload()
  await expect(app.getByRole('navigation', { name: 'Telas do projeto' })).toBeVisible()
  await expect(card(app)).toHaveCount(0)
})
test('quem recarrega antes de escolher o arquivo continua no guia, na página inicial', async ({ app }) => {
  await begin(app, 'data:compare', /Escolher o arquivo/)
  await app.getByRole('button', { name: 'Cancelar' }).click()
  await expect(title(app)).toHaveText('Traga os seus dados')
  await app.reload()
  await expect(title(app)).toHaveText('Traga os seus dados')
})
