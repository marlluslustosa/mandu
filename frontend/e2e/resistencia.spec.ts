import { test as base, type Page } from '@playwright/test'
import { example, expect, test } from './helpers.ts'

/** Abre a página depois de mexer no navegador; aqui o que se testa é justamente o que dá errado. */
const start = async (page: Page, init: () => void) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(init)
  await page.goto('./')
  return errors
}
const saveProject = async (page: Page) => {
  const [file] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')])
  return file.path()
}
const openFile = async (page: Page, path: string) => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Importar projeto (.plsweb)' }).click()])
  await chooser.setFiles(path)
}

base('com os cookies bloqueados, a ferramenta abre, calcula e troca de idioma', async ({ page }) => {
  const errors = await start(page, () => {
    for (const k of ['localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(window, k, { get() { throw new DOMException('negado', 'SecurityError') } })
  })
  await example(page, 'modelo simples')
  await expect(page.getByText(/não permitiu salvar o projeto/)).toBeVisible()
  await page.locator('.calculate .button').first().click()
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible()
  await page.getByRole('button', { name: 'Mudar para inglês' }).click()
  await expect(page.getByRole('heading', { name: 'Summary' })).toBeVisible()
  // O aviso manda exportar: o arquivo tem de abrir de volta, mesmo sem o banco.
  const path = await saveProject(page)
  // Sem onde guardar, a página recarregada volta ao idioma do navegador.
  await page.goto('./')
  await openFile(page, path)
  await expect(page.getByText(/Projeto importado/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible()
  expect(errors).toEqual([])
})

base('com o espaço dos textos cheio, o projeto continua sendo salvo', async ({ page }) => {
  const errors = await start(page, () => {
    Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError') }
  })
  await example(page, 'modelo simples')
  await page.waitForTimeout(1200)
  await expect(page.getByText(/não permitiu salvar/)).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.project')).toContainText('Reputação corporativa')
  expect(errors).toEqual([])
})

base('um erro ao desenhar mostra a saída, e não uma página em branco', async ({ page }) => {
  await start(page, () => {
    const real = Number.prototype.toFixed
    Number.prototype.toFixed = function (d) {
      if ((window as { broken?: boolean }).broken) throw new Error('quebrou de propósito')
      return real.call(this, d)
    }
  })
  await example(page, 'modelo simples')
  await page.evaluate(() => { (window as { broken?: boolean }).broken = true })
  await page.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Relatório' }).click()
  await expect(page.getByRole('heading', { name: 'Um erro parou esta tela' })).toBeVisible()
  await expect(page.locator('.crash pre')).toContainText('quebrou de propósito')
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Baixar o projeto' }).click()])
  expect(file.suggestedFilename()).toBe('Reputação corporativa.plsweb')
  await page.getByRole('button', { name: 'Voltar ao Início' }).click()
  // Não reabre sozinho o projeto que falhou, mas ele continua na lista e o arquivo abre.
  await expect(page.getByRole('button', { name: /Abrir o exemplo do livro/ })).toBeVisible()
  await expect(page.locator('.project')).toContainText('Reputação corporativa')
  await openFile(page, await file.path())
  await expect(page.locator('.canvas')).toContainText('R²')
})

base('uma janela que não carrega avisa e deixa a tela como estava', async ({ page }) => {
  await page.route(/\/assets\/(Steps|AnalysisReport|browser|formats)-.*\.js/, (r) => r.abort())
  await page.goto('./')
  await example(page, 'modelo simples')
  const menu = () => page.getByRole('button', { name: 'Exportar' }).click()
  await menu()
  await page.getByRole('menuitem', { name: /Passos da execução/ }).click()
  await expect(page.getByText(/Não foi possível carregar uma parte da ferramenta/)).toBeVisible()
  await expect(page.locator('.canvas')).toContainText('R²')
  await page.getByRole('button', { name: 'Fechar aviso' }).first().click()
  await menu()
  await page.getByRole('menuitem', { name: 'Relatório em Excel' }).click()
  await expect(page.getByText(/Não foi possível carregar uma parte da ferramenta/)).toBeVisible()
})

test('duas abas no mesmo projeto não apagam o trabalho uma da outra', async ({ app, context, baseURL }) => {
  await example(app, 'modelo simples')
  await app.waitForTimeout(900)
  const other = await context.newPage()
  await other.goto(baseURL!)
  await expect(other.locator('.canvas')).toContainText('R²')
  const name = (page: Page) => page.locator('.tree')
  await other.locator('.tree .tree-item').first().dblclick()
  await other.locator('.tree input').fill('Mudado na outra aba')
  await other.keyboard.press('Enter')
  await expect(name(app)).toContainText('Mudado na outra aba')
  // Um clique na aba antiga gravava a versão antiga por cima.
  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Dados' }).click()
  await app.waitForTimeout(900)
  await other.reload()
  await expect(name(other)).toContainText('Mudado na outra aba')
})

test('os campos de número deixam apagar para digitar outro', async ({ app }) => {
  await example(app, 'modelo simples')
  await app.getByRole('button', { name: 'Escolher cálculo' }).click()
  await app.getByRole('menuitem', { name: /Opções do algoritmo/ }).click()
  const field = app.getByLabel('Máximo de iterações')
  await field.click()
  for (let i = 0; i < 3; i++) await app.keyboard.press('Backspace')
  await expect(field).toHaveValue('')
  await app.keyboard.type('500')
  await expect(field).toHaveValue('500')
  await field.fill('90000')
  await field.blur()
  await expect(field).toHaveValue('5000')
  await field.fill('')
  await field.blur()
  await expect(field).toHaveValue('5000')
})

test('pedir outra análise durante um cálculo explica por que não começou', async ({ app }) => {
  await example(app, 'modelo simples')
  await app.getByRole('button', { name: 'Escolher cálculo' }).click()
  await app.getByRole('menuitem', { name: /Bootstrapping/ }).click()
  await app.getByLabel(/Subamostras/).fill('50000')
  await app.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.locator('.job')).toBeVisible()
  await app.getByRole('menuitem', { name: 'Calcular' }).click()
  await app.getByRole('menuitem', { name: /PLSpredict/ }).click()
  await app.getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.getByText(/Já há um cálculo em andamento/)).toBeVisible()
  await app.locator('.job').getByRole('button', { name: 'Cancelar' }).click()
  await expect(app.getByText('Cálculo cancelado.')).toBeVisible()
})
