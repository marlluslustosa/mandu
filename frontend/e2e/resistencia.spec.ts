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
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Importar projeto (.mandu)' }).click()])
  await chooser.setFiles(path)
}

base('com os cookies bloqueados, a ferramenta abre, calcula e troca de idioma', async ({ page }) => {
  const errors = await start(page, () => {
    for (const k of ['localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(window, k, { get() { throw new DOMException('negado', 'SecurityError') } })
  })
  await example(page, 'empresas (simples)')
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
  await example(page, 'empresas (simples)')
  await page.waitForTimeout(1200)
  await expect(page.getByText(/não permitiu salvar/)).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.project')).toContainText('Modelo de reputação de empresas')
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
  await example(page, 'empresas (simples)')
  // No mesmo instante do clique: qualquer desenho no meio do caminho já mostraria o erro.
  await page.evaluate(() => { (window as { broken?: boolean }).broken = true; document.querySelector<HTMLButtonElement>('[data-tour="tab-report"]')!.click() })
  await expect(page.getByRole('heading', { name: 'Um erro parou esta tela' })).toBeVisible()
  await expect(page.locator('.crash pre')).toContainText('quebrou de propósito')
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Baixar o projeto' }).click()])
  expect(file.suggestedFilename()).toBe('Modelo de reputação de empresas.mandu')
  await page.getByRole('button', { name: 'Voltar ao Início' }).click()
  // Não reabre sozinho o projeto que falhou, mas ele continua na lista e o arquivo abre.
  await expect(page.getByRole('button', { name: /Ver um exemplo pronto/ })).toBeVisible()
  await expect(page.locator('.project')).toContainText('Modelo de reputação de empresas')
  await openFile(page, await file.path())
  await expect(page.locator('.canvas')).toContainText('R²')
})

base.describe('sem a cópia que o navegador guarda', () => {
  // Com ela, a janela abriria mesmo sem conexão.
  base.use({ serviceWorkers: 'block' })
  base('uma janela que não carrega avisa e deixa a tela como estava', async ({ page }) => {
    await page.route(/\/assets\/(Steps|AnalysisReport|browser|formats)-.*\.js/, (r) => r.abort())
    await page.goto('./')
    await example(page, 'empresas (simples)')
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
})

test('duas abas no mesmo projeto não apagam o trabalho uma da outra', async ({ app, context, baseURL }) => {
  await example(app, 'empresas (simples)')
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
  await example(app, 'empresas (simples)')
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
  await example(app, 'empresas (simples)')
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

base('no celular, a página inicial cabe em uma coluna', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Exemplos com dados públicos' })).toBeAttached()
  const outside = await page.evaluate(() => [...document.querySelectorAll('.start section, .start .cards li, .start button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < 0 || b.right > innerWidth) }).map((e) => e.textContent?.slice(0, 40)))
  expect(outside).toEqual([])
})

test('exportação de sistema: página com tabela e nome .xls abre como planilha', async ({ app }) => {
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  await app.locator('[role=dialog] input[type=file]').setInputFiles({ name: 'notas.xls', mimeType: 'application/vnd.ms-excel', buffer: Buffer.from('<html><head><meta charset="utf-8"></head><body><table><tr><th>aluno</th><th>nota</th></tr><tr><td>João</td><td>7,5</td></tr><tr><td>Zoé</td><td>9</td></tr></table></body></html>') })
  const table = app.getByRole('dialog').getByRole('table').first()
  await expect(table).toContainText('João')
  await expect(table).toContainText('nota')
  await expect(app.getByRole('dialog')).toContainText(/2 casos|2 linhas/)
})

test('perguntas inteiras do Google Forms: os números da tabela continuam à vista', async ({ app }) => {
  const question = 'Indique o seu grau de concordância com as frases a seguir, sendo 1 "discordo totalmente" e 5 "concordo totalmente"'
  const items = ['O aplicativo é fácil de usar no dia a dia', 'Eu recomendaria este serviço para amigos e colegas', 'O atendimento resolveu o meu problema na primeira tentativa']
  const quoted = (s: string) => `"${s.replaceAll('"', '""')}"`
  const rows = Array.from({ length: 30 }, (_, i) => [`2026/12/${String((i % 28) + 1).padStart(2, '0')} 10:0${i % 10}:00 AM GMT-3`, 1 + (i % 5), 1 + ((i * 3) % 5), 1 + ((i * 7) % 4)].join(','))
  const csv = [['Carimbo de data/hora', ...items.map((x) => `${question} [${x}]`)].map(quoted).join(','), ...rows].join('\n')
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  await app.locator('[role=dialog] input[type=file]').setInputFiles({ name: 'Respostas ao formulário 1.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) })
  await app.getByRole('dialog').getByRole('button', { name: 'Importar', exact: true }).click()
  await app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name: 'Dados' }).click()
  await expect(app.getByRole('rowheader', { name: /O aplicativo é fácil de usar/ })).toBeVisible()
  const wide = app.viewportSize()!.width
  for (const name of ['Média', 'Desvio-padrão', 'Assimetria']) {
    const box = (await app.getByRole('columnheader', { name }).boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(wide)
  }
})

test('respostas em palavras entram como números, e uma base sem nenhum número também abre', async ({ app }) => {
  const scale = ['Discordo totalmente', 'Discordo', 'Nem concordo nem discordo', 'Concordo', 'Concordo totalmente']
  const rows = Array.from({ length: 40 }, (_, i) => [`25/12/2026 10:1${i % 10}:11`, scale[i % 5], scale[(i * 3) % 5], i % 9 ? scale[(i * 7) % 4] : 'Não sei', i % 2 ? 'Feminino' : 'Masculino'].join(','))
  const buffer = Buffer.from([['Carimbo de data/hora', 'É fácil', 'É rápido', 'É claro', 'Gênero'].join(','), ...rows].join('\n'))
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  const dialog = app.getByRole('dialog')
  await dialog.locator('input[type=file]').setInputFiles({ name: 'Respostas.csv', mimeType: 'text/csv', buffer })
  await dialog.getByRole('button', { name: /É fácil e mais 2/ }).click()
  await expect(dialog.getByRole('heading', { name: 'Reconheci uma escala de 5 pontos em 3 colunas' })).toBeVisible()
  await expect(dialog.locator('.points > li')).toContainText(['1Discordo totalmente', '2Discordo', '3Nem concordo nem discordo', '4Concordo', '5Concordo totalmente'])
  await expect(dialog.locator('.blank-zone')).toContainText('Não sei')
  // Quem prefere as palavras fica com elas, e a base entra mesmo sem números.
  await dialog.getByLabel('Palavras, como categorias').check()
  await expect(dialog).toContainText('Nenhuma coluna tem números')
  await expect(dialog.getByRole('button', { name: 'Importar', exact: true })).toBeEnabled()
  await dialog.getByLabel('Números em ordem').check()
  await dialog.getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(app.getByRole('row', { name: /É claro/ })).toContainText('Ordinal, 1 a 4')
  await app.getByText('Preparo feito (2)').click()
  await expect(app.getByText(/Respostas em palavras trocadas por números em É fácil, É rápido, É claro/)).toBeVisible()
})

base('navegador antigo ou conexão cortada: a página explica em vez de ficar em branco', async ({ page }) => {
  const main = /\/(src\/main\.tsx|assets\/index-[^/]*\.js)/
  await page.route(main, (r) => r.fulfill({ contentType: 'text/javascript', body: 'let = = 1' }))
  await page.goto('./')
  await expect(page.getByText(/Este navegador não conseguiu abrir a ferramenta/)).toBeVisible()
  await page.unroute(main)
  await page.route(main, (r) => r.abort())
  await page.goto('./')
  await expect(page.getByText(/não terminou de carregar/)).toBeVisible()
})
