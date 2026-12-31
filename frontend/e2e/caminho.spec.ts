import type { Page } from '@playwright/test'
import { brazilianCsv, example, expect, test } from './helpers.ts'

const back = (p: Page) => p.getByRole('button', { name: 'Voltar à tela ou janela anterior' }).last()
const forward = (p: Page) => p.getByRole('button', { name: 'Avançar de novo' }).last()
const dialog = (p: Page) => p.getByRole('dialog')
const bring = async (p: Page, buffer = brazilianCsv()) => {
  await p.getByTestId('data-file').setInputFiles({ name: 'pesquisa.csv', mimeType: 'text/csv', buffer })
  await dialog(p).getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(dialog(p)).toBeHidden()
}
const start = async (p: Page) => {
  await p.getByRole('button', { name: /Usar meus dados/ }).click()
  await bring(p)
}
/** Abre uma análise pela busca, com o nome técnico. */
async function find(p: Page, word: string, question: RegExp) {
  await p.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Dados' }).click()
  await p.getByRole('button', { name: /^Fazer um teste/ }).click()
  await p.getByRole('searchbox', { name: 'Buscar análise' }).fill(word)
  await dialog(p).locator('.cards button').first().click()
  await expect(dialog(p)).toContainText(question)
}

test('voltar e avançar andam por telas e janelas, como o navegador, e valem depois de recarregar', async ({ app }) => {
  await expect(back(app)).toBeDisabled()
  await start(app)
  await find(app, 'kaplan-meier', /Tempo até acontecer/)
  await dialog(app).getByRole('button', { name: 'Fechar' }).click()
  await expect(dialog(app)).toBeHidden()
  // O que se fechou volta com um clique; antes dele, a lista; antes, a tela de dados.
  await back(app).click()
  await expect(dialog(app)).toContainText('Tempo até acontecer')
  await back(app).click()
  await expect(app.getByRole('searchbox', { name: 'Buscar análise' })).toBeVisible()
  await forward(app).click()
  await expect(dialog(app)).toContainText('Tempo até acontecer')
  // O Voltar do navegador faz o mesmo, e não sai do site.
  await app.goBack()
  await expect(app.getByRole('searchbox', { name: 'Buscar análise' })).toBeVisible()
  await app.goBack()
  await expect(dialog(app)).toBeHidden()
  await expect(app.getByRole('heading', { name: 'pesquisa' })).toBeVisible()
  await app.reload()
  await forward(app).click()
  await expect(app.getByRole('searchbox', { name: 'Buscar análise' })).toBeVisible()
  // Um passo novo apaga o que havia adiante.
  await dialog(app).getByRole('button', { name: 'Fechar' }).click()
  await app.getByRole('button', { name: /^Desenhar um modelo/ }).click()
  await expect(forward(app)).toBeDisabled()
})

test('voltar do Início reabre o projeto, e voltar do relatório traz a janela com as escolhas', async ({ app }) => {
  await start(app)
  await find(app, 'logística', /Regressão/)
  await app.getByLabel('Resultado que você quer explicar').selectOption('cusa')
  await app.getByRole('group', { name: /O que pode explicá-lo/ }).getByRole('checkbox', { name: 'comp_1', exact: true }).check()
  await dialog(app).getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.locator('.report h1')).toHaveText('Regressão: cusa')
  // A tela de passagem do cálculo não é parada.
  await back(app).click()
  await expect(app.getByLabel('Resultado que você quer explicar')).toHaveValue('cusa')
  await expect(app.getByRole('checkbox', { name: 'comp_1', exact: true })).toBeChecked()
  await forward(app).click()
  await expect(app.locator('.report h1')).toHaveText('Regressão: cusa')
  await app.getByRole('menuitem', { name: 'Arquivo' }).click()
  await app.getByRole('menuitem', { name: 'Início', exact: true }).click()
  await expect(app.getByRole('button', { name: /Usar meus dados/ })).toBeVisible()
  await app.goBack()
  await expect(app.locator('.report h1')).toHaveText('Regressão: cusa')
})

test('recarregar mantém a janela e as marcas; marcar todas e com Shift', async ({ app }) => {
  await start(app)
  await find(app, 'cronbach', /Confiabilidade/)
  const box = (n: string) => dialog(app).getByRole('checkbox', { name: n, exact: true })
  await app.getByRole('searchbox', { name: /^Buscar em/ }).fill('comp')
  await dialog(app).getByRole('button', { name: /^Marcar as \d que aparecem/ }).click()
  await expect(box('comp_1')).toBeChecked()
  await expect(box('comp_3')).toBeChecked()
  await dialog(app).getByRole('button', { name: /^Desmarcar as que aparecem/ }).click()
  await app.getByRole('searchbox', { name: /^Buscar em/ }).fill('')
  await box('comp_1').click()
  await box('like_3').click({ modifiers: ['Shift'] })
  const marked = await dialog(app).locator('.checks input:checked').count()
  expect(marked).toBeGreaterThan(4)
  await app.reload()
  await expect(dialog(app)).toContainText('Confiabilidade')
  await expect(dialog(app).locator('.checks input:checked')).toHaveCount(marked)
  await dialog(app).getByRole('button', { name: 'Recomeçar as escolhas' }).click()
  await expect(dialog(app).locator('.checks input:checked')).toHaveCount(0)
})

test('Ctrl+Z traz de volta a análise excluída, e Recalcular tudo refaz as que ficaram para trás', async ({ app }) => {
  test.setTimeout(90_000)
  await start(app)
  for (const [word, question] of [['cronbach', /Confiabilidade/], ['pearson', /Correla/]] as const) {
    await find(app, word, question)
    for (const n of ['comp_1', 'comp_2', 'comp_3']) await dialog(app).getByRole('checkbox', { name: n, exact: true }).check()
    await dialog(app).getByRole('button', { name: 'Iniciar' }).click()
    await expect(dialog(app)).toBeHidden()
    await expect(app.locator('.report h1')).toBeVisible()
  }
  const title = await app.locator('.report h1').innerText()
  const entry = app.locator('nav.sections').getByRole('button', { name: title })
  await app.getByRole('button', { name: 'Excluir', exact: true }).click()
  await expect(entry).toHaveCount(0)
  // Bem depois do aviso, e de outra tela.
  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Dados' }).click()
  await app.locator('.page-head h1').click()
  await app.keyboard.press('Control+z')
  await expect(app.locator('.report h1')).toHaveText(title)
  await app.keyboard.press('Control+y')
  await expect(entry).toHaveCount(0)
  await app.keyboard.press('Control+z')
  await expect(entry).toBeVisible()

  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Dados' }).click()
  await app.getByRole('button', { name: 'Substituir dados' }).click()
  await bring(app)
  await expect(app.locator('.stale')).toContainText('2 análises')
  await app.getByRole('button', { name: 'Recalcular tudo' }).click()
  await expect(app.locator('.toasts')).toContainText('2 análises recalculadas')
  await expect(app.locator('.stale')).toHaveCount(0)
})

test('o que não está na lista é oferecido, e o que não existe leva ao Perguntar', async ({ app }) => {
  await example(app, 'empresas (simples)')
  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Dados' }).click()
  await app.getByRole('button', { name: /^Fazer um teste/ }).click()
  await app.getByRole('searchbox', { name: 'Buscar análise' }).fill('lavaan')
  await expect(dialog(app)).toContainText('Não está nesta lista')
  await dialog(app).locator('.cards button').first().click()
  await expect(dialog(app).getByRole('button', { name: 'Iniciar' })).toBeVisible()
  await back(app).click()
  await app.getByRole('searchbox', { name: 'Buscar análise' }).fill('xyzw')
  await dialog(app).getByRole('button', { name: 'Perguntar ao Mandu' }).click()
  await expect(app.locator('.chat')).toBeVisible()
})
