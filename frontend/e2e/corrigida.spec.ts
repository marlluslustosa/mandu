import type { Page } from '@playwright/test'
import { expect, test } from './helpers.ts'

const rows = (n: number, fixed = false) => ['sexo;idade;nota;q1;q2;q3;total', ...Array.from({ length: n }, (_, i) => {
  const q = [1 + (i % 5), 1 + ((i * i) % 7 % 5), 1 + ((i * i * 3 + i) % 11 % 5)]
  return [1 + (i % 2), i === 4 ? 450 : 20 + ((i * 7) % 31), fixed && i === 7 ? 10 : (i * 13) % 11, ...q, q[0] + q[1] + q[2]].join(';')
})].join('\n')
const dialog = (app: Page) => app.getByRole('dialog')
const file = (app: Page, name: string, text: string) => dialog(app).locator('input[type=file]').setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(text) })
const tab = (app: Page, name: string) => app.getByRole('navigation', { name: 'Telas do projeto' }).getByRole('button', { name }).click()
async function open(app: Page, word: string, question: RegExp) {
  await tab(app, 'Dados')
  await app.getByRole('button', { name: /^Fazer um teste/ }).click()
  await app.getByRole('searchbox', { name: 'Buscar análise' }).fill(word)
  await dialog(app).locator('.cards button', { hasText: question }).first().click()
}
const shot = async (app: Page, name: string) => { if (process.env.SHOTS) await app.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) }

async function start(app: Page) {
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  await file(app, 'pesquisa.csv', rows(40))
  const list = dialog(app).getByRole('navigation')
  await list.getByRole('button', { name: /^sexo/ }).click()
  await expect(dialog(app)).toContainText('O que quer dizer cada número em sexo?')
  await dialog(app).getByLabel('Nome da resposta 1').fill('Masculino')
  await dialog(app).getByLabel('Nome da resposta 2').fill('Feminino')
  await dialog(app).getByLabel('Nome da resposta 2').press('Enter')
  await expect(list.getByRole('button', { name: /^sexo/ })).toContainText('1 = Masculino')
  await shot(app, 'codigos')
  await list.getByRole('button', { name: /^idade/ }).click()
  await dialog(app).getByRole('button', { name: 'Era 45' }).click()
  await dialog(app).getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(app.getByRole('row', { name: /^sexo/ })).toBeVisible()
}

test('códigos ganham nome, o pedido aparece em uma frase, e a planilha corrigida repete tudo', async ({ app }) => {
  test.setTimeout(90_000)
  await start(app)
  // Sexo não tem média.
  await expect(app.getByRole('row', { name: /^sexo/ })).toContainText('Categoria')
  await expect(app.getByRole('row', { name: /^sexo/ })).not.toContainText('1,5')

  await open(app, 'comparar médias', /Comparar médias/)
  await dialog(app).getByRole('checkbox', { name: 'nota', exact: true }).check()
  await expect(dialog(app).locator('.in-words')).toHaveCount(0)
  await dialog(app).getByLabel(/^Grupos/).selectOption('sexo')
  await expect(dialog(app).locator('.in-words')).toHaveText('Você quer saber se nota muda de um grupo de sexo para outro.')
  await shot(app, 'frase')
  await dialog(app).getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.locator('.report h1')).toBeVisible()
  await expect(app.locator('.report')).toContainText('Feminino')

  await tab(app, 'Dados')
  await app.getByRole('button', { name: 'Substituir dados' }).click()
  await file(app, 'pesquisa_corrigida.csv', rows(44, true))
  await expect(dialog(app).getByLabel('Repetir o que foi feito na planilha anterior')).toBeChecked()
  await expect(dialog(app)).not.toContainText('Precisa de você')
  await shot(app, 'repetir')
  // Sem repetir, as perguntas voltam.
  await dialog(app).getByLabel('Repetir o que foi feito na planilha anterior').uncheck()
  await expect(dialog(app)).toContainText('Precisa de você (2)')
  await dialog(app).getByLabel('Repetir o que foi feito na planilha anterior').check()
  await dialog(app).getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(app.locator('.stale')).toContainText('não vale mais')
  await app.getByRole('button', { name: 'Recalcular tudo' }).click()
  await expect(app.locator('.stale')).toHaveCount(0)
  await app.getByText(/Preparo feito/).click()
  await expect(app.getByText(/1 = Masculino/).first()).toBeVisible()
  await expect(app.getByText(/450 → 45/)).toBeVisible()
})

test('a conta que não sai diz qual coluna atrapalha e o que fazer', async ({ app }) => {
  await start(app)
  await open(app, 'regressão', /^Regressão|O que explica/)
  await dialog(app).getByLabel(/^Resultado/).selectOption('nota')
  for (const n of ['q1', 'q2', 'q3', 'total']) await dialog(app).getByRole('group', { name: /^O que pode/ }).getByRole('checkbox', { name: n, exact: true }).check()
  await dialog(app).getByRole('button', { name: 'Iniciar' }).click()
  await expect(app.locator('.toasts')).toContainText('total já está contida em q1, q2 e q3')
  await shot(app, 'erro')
})
