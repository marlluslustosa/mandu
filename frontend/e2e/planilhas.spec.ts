import type { Page } from '@playwright/test'
import { expect, test } from './helpers.ts'

const head = ['turma', 'sexo', 'idade', 'nota', 'sat1', 'sat2', 'sat3']
const people = Array.from({ length: 36 }, (_, i) => [i % 12 ? '' : `Turma ${'ABC'[i / 12]}`, i % 2 ? 'Feminino' : 'Masculino', i === 4 ? 450 : 20 + ((i * 7) % 31), i === 6 ? '#DIV/0!' : i === 9 ? 75 : (i * 3) % 11 ? `${(i * 3) % 10},5` : 8, 1 + ((i * 3) % 5), 1 + ((i * 2 + 1) % 5), i === 7 ? 9 : 1 + ((i * 7 + 2) % 5)])
const text = (rows: unknown[][]) => rows.map((r) => r.join(';')).join('\n')
async function bring(app: Page, name: string, body: string | Buffer) {
  await app.locator('.hero').getByRole('button', { name: 'Usar meus dados' }).click()
  const dialog = app.getByRole('dialog')
  await dialog.locator('input[type=file]').setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(body as string) })
  return dialog
}

test('planilha com células mescladas, subtotal, erro de fórmula e valores impossíveis: cada coisa é dita e resolvida', async ({ app }) => {
  const sum = (rows: unknown[][]) => ['Subtotal', '', rows.reduce((s, r) => s + Number(r[2]), 0), '', ...[4, 5, 6].map((j) => rows.reduce((s, r) => s + Number(r[j]), 0))]
  const dialog = await bring(app, 'Notas.csv', text([['Notas do semestre'], head, ...people.slice(0, 12), sum(people.slice(0, 12)), ...people.slice(12), ['Fonte: secretaria']]))
  await expect(dialog).toContainText('36 casos')
  await expect(dialog).toContainText(/ficaram de fora: “Notas do semestre”, “Subtotal .+”, “Fonte: secretaria”/)
  await expect(dialog).toContainText('Uma célula tinha erro de fórmula do Excel (#DIV/0!)')
  await expect(dialog).toContainText('Precisa de você (4)')
  const list = dialog.getByRole('navigation')
  await list.getByRole('button', { name: /^turma/ }).click()
  await dialog.getByLabel('Repetir o nome nas linhas de baixo').check()
  await list.getByRole('button', { name: /^idade/ }).click()
  await expect(dialog).toContainText('Os outros valores vão de 20 a 50')
  await dialog.getByRole('button', { name: 'Era 45' }).click()
  await list.getByRole('button', { name: /^nota/ }).click()
  await dialog.getByRole('button', { name: 'Era 7,5' }).click()
  await list.getByRole('button', { name: /^sat1/ }).click()
  await dialog.locator('.doubt').getByRole('button', { name: 'Deixar em branco' }).click()
  await expect(dialog).not.toContainText('Precisa de você')
  await dialog.getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(app.getByRole('row', { name: /^turma/ })).toBeVisible()
  await app.getByText(/Preparo feito/).click()
  await expect(app.getByText(/receberam o nome do grupo escrito acima, em turma/)).toBeVisible()
  await expect(app.getByText(/450 → 45/)).toBeVisible()
})

test('arquivo que não é planilha, ou que veio vazio: a mensagem diz o que é e como consertar', async ({ app }) => {
  const dialog = await bring(app, 'dados.csv', '%PDF-1.7 \n')
  await expect(dialog.getByRole('alert')).toContainText('Este arquivo é um PDF')
  for (const [name, body, says] of [
    ['vazio.csv', '', 'tem 0 bytes'], ['cab.csv', 'a;b;c\n', 'as respostas começam na segunda'],
    ['virgula.csv', 'sexo,nota,idade\nF,7,5,20\nM,8,5,21\nF,6,5,22\n', 'a vírgula separa as colunas e também as casas decimais'],
  ]) {
    await dialog.locator('input[type=file]').setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(body) })
    await expect(dialog.getByRole('alert')).toContainText(says)
  }
  await expect(dialog.getByRole('button', { name: 'Importar', exact: true })).toBeDisabled()
})

test('tabela deitada é virada, e dá para usar a planilha como veio', async ({ app }) => {
  const full = people.map((r, i) => [i + 1, ...r.slice(1, 3), ...r.slice(4)])
  const rows = [['pessoa', 'sexo', 'idade', 'sat1', 'sat2', 'sat3'], ...full]
  const dialog = await bring(app, 'Deitada.csv', text(rows[0].map((_, j) => rows.map((r) => r[j]))))
  await expect(dialog).toContainText('Ela foi virada: agora cada pessoa é uma linha.')
  await expect(dialog).toContainText('36 casos, 6 colunas')
  await dialog.getByRole('button', { name: 'Usar a planilha como veio' }).click()
  await expect(dialog).toContainText('5 casos, 37 colunas')
})
