import { describe, expect, it } from 'vitest'
import { follow } from './recipes.ts'
import { openExample } from '../src/data/examples.ts'
import { exampleOf, recipeFor } from '../src/data/prefill.ts'
import { describe as summary } from '../src/data/import.ts'
import { formatNumber } from '../src/i18n.ts'
import { cellText } from '../src/report/render.ts'
import { dataDeep } from '../src/chat/deep-data.ts'
import { moreDeep } from '../src/chat/deep-more.ts'
import type { Key } from '../src/data/recipes.ts'

const places = { pt: /−?\d+(?:\.\d{3})*,\d+|\d{1,3}(?:\.\d{3})+/g, en: /−?\d+(?:,\d{3})*\.\d+|\d{1,3}(?:,\d{3})+/g }
/** Um número da tela, com as casas que o texto usa. */
const near = (said: number, decimals: number, all: number[]) => all.some((v) => [v, v * 100].some((x) => Math.abs(Math.abs(x) - Math.abs(said)) <= 0.5000001 * 10 ** -decimals))
/** Contas feitas no texto a partir da tela, e os limites que ele lembra. */
const derived: Record<string, number[]> = { ancova: [1375, 267], kmo: [0.001, 0.5], mann: [0.001], testet: [0.001], kruskal: [0.001], manova: [0.001], fisher: [0.001], loglinear: [0.001], exame: [], dif_item: [0.035], omega: [0.7, 0.95], ponderar: [1.52, 0.74], nfatores: [], roc: [0.5] }

/** Perguntas do questionário e grupos, que o texto cita entre aspas. */
const spoken: Record<string, string[]> = { inverter: ['sou indiferente aos sentimentos dos outros', 'I am indifferent to the feelings of others'], likert: ['fico com raiva fácil', 'I get angry easily'], descritivas: ['todos', 'all'], quiquadrado: ['sim', 'yes'], normalidade: ['não normal', 'not normal'] }

describe('exemplos dos assuntos de dados e dos avançados', () => {
  it.each(([['dados', dataDeep], ['avançados', moreDeep]] as const).flatMap(([name, list]) => (['pt', 'en'] as const).map((lang) => [name, lang, list] as const)))('%s em %s calculam sem aviso, têm a tabela apontada, e cada número citado está nela', async (_name, lang, list) => {
    for (const [id, { see }] of Object.entries(list)) {
      if (!see) continue
      // O que já vem no relatório do modelo é conferido nos botões da conversa.
      if (!see.run && !see.view) continue
      const e = exampleOf(see.example)!
      const project = await openExample(e, lang, true, see.model ?? 0)
      const d = project.dataset!
      if (see.column) expect(d.columns.map((c) => c.name), id).toContain(see.column)
      const all = [d.rows, d.columns.length]
      /** O que está escrito na tela e nos botões por que o texto passa. */
      const names = new Set([...d.columns.map((c) => c.name), ...(lang === 'pt' ? ['O que fazer', 'Abrir'] : ['What to do', 'Open']), ...(spoken[id] ?? [])])
      if (see.view) all.push(...d.columns.flatMap((c) => { const s = summary(c, d.missingCodes); return [s.mean, s.min, s.max, s.sd, s.missing] }).filter((v): v is number => v !== null))
      else {
        const recipe = see.roles ? { example: see.example, ask: { pt: '', en: '' }, roles: see.roles, options: see.options } : recipeFor(see.run as Key, project)!
        const r = await follow(see.run as Key, recipe, lang)
        expect.soft(r.problems, id).toEqual([])
        expect.soft(r.sections[0].tables[see.table ?? 0], `${id}: tabela`).toBeDefined()
        for (const s of r.sections) {
          for (const x of s.tables) for (const n of [x.title, ...x.columns, ...x.rows.map((row) => row.head)]) names.add(n ?? '')
          const read = (text: string) => (text.match(/−?[\d.,]*\d/g) ?? []).map((n) => Number(lang === 'pt' ? n.replaceAll('.', '').replace(',', '.') : n.replaceAll(',', '')))
          all.push(...s.tables.flatMap((x) => [...read(x.note ?? ''), ...x.rows.flatMap((row) => [...read(row.head ?? ''), ...row.cells.flatMap((c) => (typeof c.v === 'number' ? [c.v] : read(cellText(c, lang))))])]))
        }
      }
      const at = lang === 'pt' ? 0 : 1
      expect.soft([...see.look[at].matchAll(/“([^”]+)”/g)].map((x) => x[1]).filter((x) => ![...names].some((n) => n === x || n.startsWith(`${x}:`) || n.startsWith(x))), id).toEqual([])
      for (const raw of see.look[at].match(places[lang]) ?? []) {
        const plain = (lang === 'pt' ? raw.replaceAll('.', '').replace(',', '.') : raw.replaceAll(',', '')).replace('−', '')
        const decimals = plain.split('.')[1]?.length ?? 0
        expect.soft(near(Number(plain), decimals, [...all, ...(derived[id] ?? [])]), `${id}: ${raw} não está em ${see.example} (${formatNumber(Number(plain), lang, 3)})`).toBe(true)
      }
    }
  }, 90_000)
})
