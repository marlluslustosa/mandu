import { type Page } from '@playwright/test'
import { expect, test } from './helpers.ts'

/** Clica no exemplo pronto, na página inicial ou em Abrir exemplo, sem abrir o tema antes. */
const pick = async (page: Page, recipe: string) => {
  const button = page.locator(`[data-recipe="${recipe}"]`)
  await expect(button).toHaveCount(1)
  await button.evaluate((b: HTMLElement) => b.click())
  // A lista só some quando o exemplo termina de chegar.
  await expect(page.locator('[data-recipe]')).toHaveCount(0, { timeout: 20_000 })
}
const VIEW = ['pls', 'formative', 'moderation', 'higher']

for (const kind of ['data', 'model']) for (const half of [0, 1]) test(`exemplos prontos: a análise abre preenchida e pode começar (${kind}, parte ${half + 1})`, async ({ app }) => {
  test.setTimeout(400_000)
  // Pela internet, os exemplos chegam um pouco depois da página.
  await app.locator(`[data-recipe^="${kind}:"]`).first().waitFor({ state: 'attached' })
  const all = await app.locator(`[data-recipe^="${kind}:"]`).evaluateAll((list) => list.map((b) => (b as HTMLElement).dataset.recipe!))
  expect(all.length).toBeGreaterThanOrEqual(kind === 'data' ? 60 : 50)
  const wrong: string[] = []
  for (const [i, recipe] of all.entries()) {
    if (i % 2 !== half) continue
    if (!(await app.locator('.start').count())) {
      await app.getByRole('menuitem', { name: 'Arquivo' }).click()
      await app.getByRole('menuitem', { name: 'Abrir exemplo…' }).click()
    }
    await pick(app, recipe)
    const task = recipe.split(/[: ]/)[1]
    if (VIEW.includes(task)) await expect(app.locator('.canvas'), recipe).toContainText('R²')
    else if (task === 'ipma') await expect(app.getByRole('heading', { name: /importância/i }).first(), recipe).toBeVisible()
    else {
      const dialog = app.getByRole('dialog')
      await expect(dialog, recipe).toBeVisible()
      if (task !== 'sample') await dialog.getByRole('button', { name: /^(Iniciar|Pôr no relatório)$/ }).click({ trial: true, timeout: 5000 }).catch(() => wrong.push(recipe))
      await dialog.getByRole('button', { name: 'Fechar' }).first().click()
      await expect(dialog, recipe).toHaveCount(0)
    }
  }
  expect(wrong).toEqual([])
})

test('exemplo pronto só com os dados: busca, abre, inicia e mostra o resultado', async ({ app }) => {
  const gallery = app.locator('.start-gallery')
  await gallery.getByLabel('Buscar exemplo').fill('sintoma depressao')
  await gallery.getByRole('button', { name: /Que sintomas de depressão puxam os outros/ }).click()
  const dialog = app.getByRole('dialog', { name: 'Rede psicológica' })
  await expect(dialog.getByRole('checkbox', { checked: true })).toHaveCount(11)
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.getByText(/A mais forte é Solidão – Tristeza/)).toBeVisible({ timeout: 40_000 })
  // Com os dados abertos, o que já está pronto para eles vem primeiro.
  await app.getByRole('tab', { name: 'Dados' }).or(app.getByRole('button', { name: 'Dados', exact: true })).first().click()
  await app.getByRole('button', { name: /^Fazer um teste/ }).click()
  await expect(app.getByRole('dialog').locator('details[open]')).toContainText('Que sintomas de depressão puxam os outros?')
})

test('exemplo pronto com o modelo: a pergunta escolhe o modelo certo do projeto', async ({ app }) => {
  await app.locator('.start-gallery summary', { hasText: 'Ir mais fundo no modelo' }).click()
  await app.getByRole('button', { name: /Dá para ter lealdade sem competência/ }).click()
  const dialog = app.getByRole('dialog', { name: 'Condições necessárias (NCA)' })
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.getByRole('heading', { name: /Condições necessárias/ }).first()).toBeVisible({ timeout: 40_000 })
  await expect(app.getByText(/Garanta CUSA antes de investir no resto/)).toBeVisible()
})

test('tipos de pessoas: respostas 0 e 1 são categorias, e os tipos aparecem', async ({ app }) => {
  await app.locator('[data-recipe="data:types verbal"]').waitFor({ state: 'attached' })
  await pick(app, 'data:types verbal')
  const dialog = app.getByRole('dialog')
  await expect(dialog).toContainText('serão usadas classes latentes, com 316 pessoas')
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.locator('.report-body')).toContainText(/Separa as pessoas em [2-6] tipos/, { timeout: 60_000 })
})

test('roteiro do exemplo: abre com o modelo e leva até o relatório', async ({ app }) => {
  test.setTimeout(120_000)
  await app.locator('.examples li', { hasText: 'Voto no Reino Unido' }).first().click()
  await expect(app.locator('.canvas')).toContainText('R²')
  const plan = app.getByRole('complementary', { name: 'Roteiro do exemplo' })
  const guide = app.getByRole('complementary', { name: 'Análise guiada' })
  await expect(plan.getByRole('listitem')).toHaveCount(3)
  // Lê os passos do guia até ele terminar.
  const read = async () => {
    for (let i = 0; i < 12 && !(await guide.getByRole('heading', { name: 'Pronto!' }).count()); i++) {
      await guide.getByRole('button', { name: /Continuar|Agora não/ }).click()
      await app.waitForTimeout(150)
    }
    await guide.getByRole('button', { name: 'Voltar ao roteiro' }).click()
  }
  await plan.getByRole('button', { name: 'Começar o roteiro' }).click()
  await app.locator('[data-tour="calculate"] > button').first().click()
  await expect(app.getByRole('heading', { name: 'Resumo' })).toBeVisible()
  await read()
  for (const name of ['Bootstrapping', 'Regressão']) {
    await expect(plan.locator('[aria-current]')).toContainText(name)
    await plan.getByRole('button', { name: 'Fazer a próxima' }).click()
    await app.locator('.modal [data-tour="start"]').click()
    await expect(guide.getByRole('heading', { name: 'Comece pela conclusão' })).toBeVisible({ timeout: 60_000 })
    await read()
  }
  await plan.getByRole('button', { name: 'Gerar o relatório' }).click()
  await expect(app.getByRole('dialog')).toContainText('Relatório de análise')
  await app.keyboard.press('Escape')
  // Quem não quer o guia fecha a faixa, e ela volta pelo menu Ajuda.
  await plan.getByRole('button', { name: 'Fechar o roteiro' }).click()
  await expect(plan).toHaveCount(0)
  await app.getByRole('menuitem', { name: 'Ajuda' }).click()
  await app.getByRole('menuitem', { name: 'Roteiro deste exemplo' }).click()
  await expect(plan).toBeVisible()
})

test('avaliação institucional: cada exemplo abre calculado, e os coeficientes batem com o artigo', async ({ app }) => {
  test.setTimeout(180_000)
  const matches: Record<string, number> = { 'Qualidade do ensino e permanência': 6, 'Satisfação e lealdade na universidade': 5, 'Prontidão da universidade para a IA': 13, 'Literacia em IA e aceitação da tecnologia': 9, 'O que mantém os professores na instituição': 7 }
  for (const [i, [title, n]] of Object.entries(matches).entries()) {
    if (i) {
      await app.getByRole('menuitem', { name: 'Arquivo' }).click()
      await app.getByRole('menuitem', { name: 'Abrir exemplo…' }).click()
    }
    const card = app.locator('.examples li', { hasText: title }).first()
    await expect(card.getByRole('link', { name: 'Ver a fonte' }), title).toHaveAttribute('href', /^https:/)
    await card.getByRole('button').click()
    await expect(app.locator('.examples')).toHaveCount(0, { timeout: 20_000 })
    await expect(app.locator('.canvas'), title).toContainText('R²')
    const plan = app.getByRole('complementary', { name: 'Roteiro do exemplo' })
    await expect(plan, title).toContainText('Começar o roteiro')
    await expect(plan.locator('summary'), title).toHaveText(`Comparar com o artigo: ${n} de ${n} coeficientes iguais`)
  }
})
