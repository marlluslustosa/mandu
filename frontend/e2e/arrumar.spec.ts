import { expect, test } from './helpers.ts'

const LIKERT = ['Discordo totalmente', 'Discordo parcialmente', 'Nem concordo nem discordo', 'Concordo parcialmente', 'Concordo totalmente']
/** Uma planilha como as que chegam: título em cima, total embaixo, erros de digitação e unidades. */
const messy = (sep = ';') => [
  ['Pesquisa de satisfação'],
  ['E-mail', 'Idade', 'Curso', 'Gosto', 'Voltaria', 'Indicaria'],
  ...Array.from({ length: 60 }, (_, i) => [`p${i === 59 ? 0 : i}@x.com`, i === 5 ? 'faz tempo' : `${20 + (i % 30)} anos`, i === 9 ? 'Dirieto' : ['Direito', 'Letras', 'Medicina'][i % 3], i === 8 ? 'Concordo parcialmemte' : LIKERT[i % 5], LIKERT[(i * 3) % 5], LIKERT[(i * 7 + 1) % 5]]),
].map((r) => r.join(sep)).join('\n')

test('arrumar na importação: cada dúvida tem um botão, e tirar o ponto do meio mostra a perda antes', async ({ app }) => {
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  const dialog = app.getByRole('dialog')
  await dialog.locator('input[type=file]').setInputFiles({ name: 'Bruta.csv', mimeType: 'text/csv', buffer: Buffer.from(messy()) })
  await expect(dialog).toContainText('Estas linhas não são respostas e ficaram de fora: “Pesquisa de satisfação”')
  await expect(dialog).toContainText('Precisa de você (4)')
  await dialog.getByRole('button', { name: 'É “Concordo parcialmente” (4)' }).click()
  await dialog.getByRole('button', { name: 'Tirar o ponto 3' }).click()
  await expect(dialog.getByRole('alert')).toContainText('36 de 180 respostas ficam em branco (20%)')
  await dialog.getByRole('button', { name: 'Tirar e ficar com 4 pontos' }).click()
  await expect(dialog.locator('.points > li')).toHaveCount(4)
  await dialog.getByRole('button', { name: 'Desfazer a última mudança' }).click()
  await expect(dialog.locator('.points > li')).toHaveCount(5)
  await dialog.getByRole('button', { name: 'Tirar o ponto 3' }).click()
  await dialog.getByRole('button', { name: 'Tirar e ficar com 4 pontos' }).click()

  await dialog.getByRole('button', { name: 'Próxima decisão' }).click()
  await dialog.getByLabel('Outro número para faz tempo').fill('31')
  await dialog.getByRole('button', { name: 'Usar', exact: true }).click()
  await dialog.getByRole('button', { name: 'Próxima decisão' }).click()
  await dialog.getByRole('button', { name: 'É “Direito”' }).click()
  await dialog.getByRole('button', { name: 'Próxima decisão' }).click()
  await dialog.getByLabel('Usar só a primeira de cada').check()
  await expect(dialog).not.toContainText('Precisa de você')
  await dialog.getByRole('button', { name: 'Importar', exact: true }).click()

  await expect(app.getByRole('row', { name: /Gosto/ })).toContainText('Ordinal, 1 a 4')
  await expect(app.getByText('@x.com')).toHaveCount(0)
  await app.getByText(/Preparo feito/).click()
  await expect(app.getByText(/Nem concordo nem discordo → em branco/)).toBeVisible()
})

test('colar do Excel, mover com o teclado e arrumar de novo com a base aberta', async ({ app }) => {
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  const dialog = app.getByRole('dialog')
  await expect(dialog.getByRole('button', { name: 'Colar direto do Excel' })).toBeVisible()
  await app.evaluate((text) => {
    const data = new DataTransfer()
    data.setData('text/plain', text)
    document.querySelector('.modal')!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
  }, messy('\t'))
  await expect(dialog).toContainText('60 casos')
  await dialog.getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(app.getByRole('row', { name: /Gosto/ })).toContainText('Ordinal, 1 a 5')

  await app.getByRole('button', { name: 'Arrumar os dados' }).click()
  await expect(dialog.getByRole('button', { name: 'Usar estes dados' })).toBeDisabled()
  await dialog.getByRole('button', { name: /Gosto e mais 2/ }).click()
  await dialog.locator('.answer', { hasText: '4' }).first().press('Enter')
  await dialog.locator('.moving').getByRole('button', { name: '5', exact: true }).click()
  await dialog.getByRole('button', { name: 'Tirar o ponto 4' }).click()
  await dialog.getByRole('button', { name: 'Usar estes dados' }).click()
  await expect(app.getByRole('row', { name: /Gosto/ })).toContainText('Ordinal, 1 a 4')
  await app.keyboard.press('Control+z')
  await expect(app.getByRole('row', { name: /Gosto/ })).toContainText('Ordinal, 1 a 5')
})

test('a análise explica por que uma coluna não aparece e sugere a conta certa', async ({ app }) => {
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  const dialog = app.getByRole('dialog')
  await dialog.locator('input[type=file]').setInputFiles({ name: 'Bruta.csv', mimeType: 'text/csv', buffer: Buffer.from(messy()) })
  await dialog.getByRole('button', { name: 'Importar', exact: true }).click()
  await app.getByRole('button', { name: /^Fazer um teste/ }).click()
  const card = app.getByRole('button', { name: 'Quais colunas andam juntas?', includeHidden: true })
  await dialog.locator('details.fold', { has: card }).last().evaluate((e) => { (e as HTMLDetailsElement).open = true })
  await card.last().click()
  await expect(dialog).toContainText('Curso está em palavras e não aparece onde a conta precisa de números')
  await dialog.getByRole('checkbox', { name: 'Gosto' }).check()
  await dialog.getByRole('checkbox', { name: 'Voltaria' }).check()
  await dialog.getByRole('button', { name: 'Usar Spearman' }).click()
  await expect(dialog.getByRole('button', { name: 'Usar Spearman' })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Arrumar os dados' }).click()
  await expect(dialog.getByRole('heading', { name: 'Arrumar os dados' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Cancelar' }).click()

  await app.getByRole('button', { name: /^Fazer um teste/ }).click()
  await app.locator('details.fold', { has: card }).last().evaluate((e) => { (e as HTMLDetailsElement).open = true })
  await card.last().click()
  await dialog.getByRole('checkbox', { name: 'Gosto' }).check()
  await dialog.getByRole('checkbox', { name: 'Voltaria' }).check()
  await dialog.getByRole('button', { name: 'Iniciar' }).click()
  await expect(dialog).toHaveCount(0)
  await app.getByRole('button', { name: 'Exportar' }).click()
  await app.getByRole('menuitem', { name: /Código R/ }).click()
  await expect(dialog.locator('pre.code')).toContainText('# Preparo feito no Mandu.')
  await expect(dialog.locator('pre.code')).toContainText('Discordo totalmente → 1')
})
