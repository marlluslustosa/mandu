import { describe, expect, it } from 'vitest'
import { follow } from './recipes.ts'
import { estimate } from '../src/core/estimate.ts'
import { openExample } from '../src/data/examples.ts'
import { exampleOf, prefill } from '../src/data/prefill.ts'
import { recipes, type Key } from '../src/data/recipes.ts'
import { translator } from '../src/i18n.ts'
import { toEngine } from '../src/model/toEngine.ts'
import { replicaSection } from '../src/replica/report.ts'
import { candidates, compare, outcomeOf, pendingFor, replicaProject, verdictOf } from '../src/replica/study.ts'
import { toFile } from '../src/state/fileText.ts'
import type { Project } from '../src/state/project.ts'
import { parseProjectFile } from '../src/state/storage.ts'
import { dataKey } from '../src/stats/columns.ts'
import type { DataOptions } from '../src/stats/types.ts'

const solve = async (i: ReturnType<typeof toEngine>) => estimate(i.spec, i.data)
const about = { author: 'Ana Souza', source: 'Revista X, 2026', message: 'Comece pelo modelo.', tool: 'Mandu' }

/** Projeto com o modelo calculado, uma análise do modelo e duas só com os dados. */
async function study(): Promise<Project> {
  const p = await openExample(exampleOf('democracy')!, 'pt', true)
  const model = p.models.find((m) => m.id === p.activeModel)!
  const { key } = toEngine(model, p.dataset!, p.settings)
  const near = await follow('model:plausibility', recipes['model:plausibility'].find((r) => r.example === 'democracy')!, 'pt')
  const items = p.dataset!.columns.filter((c) => c.kind === 'number').slice(0, 8).map((c) => c.name)
  const run = (uid: string, options: DataOptions, value: unknown, at: number) => ({ uid, id: 'inspect', key: dataKey(p.dataset!, 'inspect', options), options, value, at })
  return {
    ...p, models: [model],
    results: { [model.id]: { analyses: { plausibility: { key, value: near.value, options: { scope: 'model', target: 80 }, at: 20 }, nca: { key, value: {} }, cbsem: { key: 'antigo', value: {}, options: {} } } } },
    dataRuns: [run('d2', { roles: { items: items.slice(0, 4) } }, { a: [1, 2, null] }, 30), run('d1', { roles: { items } }, { a: [1, Infinity, 3.5] }, 10)],
  }
}

describe('arquivo de replicação', () => {
  it('compara número a número e acusa o que falta, sem ligar para textos', () => {
    expect(compare({ a: [1, 2], b: 'x', c: null }, { a: [1, 2 + 1e-9], b: 'y', c: null })).toEqual({ values: 2, max: expect.closeTo(5e-10, 12) })
    expect(compare({ a: 1000 }, { a: 1001 }).max).toBeCloseTo(1 / 1001, 10)
    expect(compare({ a: [1, 2] }, { a: [1] }).max).toBeNull()
    expect(compare({ a: [1] }, { a: [1, 2] }).max).toBeNull()
    expect(compare({ a: null }, { a: 3 }).max).toBeNull()
    expect(compare({ a: 3 }, null).max).toBeNull()
    expect(compare({ a: [NaN, Infinity] }, { a: [NaN, Infinity] })).toEqual({ values: 2, max: 0 })
    expect(compare({ a: Infinity }, { a: 5 }).max).toBeNull()
    expect(verdictOf({ values: 1, max: 2e-6 })).toBe('different')
  })

  it('leva os passos na ordem em que foram feitos, com o modelo antes do que depende dele, e diz o que ficou de fora', async () => {
    const { steps, left } = candidates(await study())
    expect(steps.map((s) => s.key)).toEqual(['data:inspect', 'model:pls', 'model:plausibility', 'data:inspect'])
    // Sem opções guardadas, ou de antes de uma mudança no modelo, não há como refazer.
    expect(left).toBe(2)
  })

  it('vai ao arquivo sem os resultados, volta igual e confere cada passo', async () => {
    const p = await study()
    const file = parseProjectFile(toFile(await replicaProject(p, candidates(p).steps.map((s, i) => (i === 1 ? { ...s, note: 'Olhe o R².' } : s)), about, solve)))
    expect([file.results, file.dataRuns, file.audit.entries, file.example]).toEqual([{}, undefined, [], undefined])
    const { steps } = file.replica!
    expect(steps.every((s) => outcomeOf(s, file) === null)).toBe(true)
    expect(steps[1].note).toBe('Olhe o R².')
    expect(replicaSection(file, translator('pt'), 'pt')).toBeNull()

    // As janelas abrem com as opções do autor, uma análise repetida de cada vez.
    expect(prefill('data:inspect', file)).toEqual(steps[0].options)
    expect(pendingFor('data:inspect', { ...file, dataRuns: [p.dataRuns![1]] })).toBe(steps[3])
    expect(prefill('model:plausibility', file)).toEqual({ scope: 'model', target: 80 })

    const model = file.models.find((m) => m.id === steps[1].model)!
    const again = await solve(toEngine(model, file.dataset!, file.settings))
    const done: Project = { ...file, results: p.results, dataRuns: p.dataRuns, replica: { ...file.replica!, steps: steps.map((s, i) => (i === 1 ? { ...s, got: compare(s.expected, again) } : s)) } }
    const all = done.replica!.steps.map((s) => outcomeOf(s, done)!)
    expect(all.map(verdictOf)).toEqual(['same', 'same', 'same', 'same'])
    expect(all[1].values).toBeGreaterThan(50)
    for (const lang of ['pt', 'en'] as const) {
      const s = replicaSection(done, translator(lang), lang)!
      expect(s.lead).toMatch(/^4 (de|of) 4/)
      expect(JSON.stringify(s)).not.toMatch(/undefined|NaN|\[object/)
    }
  })

  it('percebe números diferentes e opções mudadas', async () => {
    const p = await study()
    const file = await replicaProject(p, candidates(p).steps, about, solve)
    const { steps } = file.replica!
    const [first] = p.dataRuns!
    const other: Project = { ...file, dataRuns: [{ ...p.dataRuns![1], value: { a: [1, Infinity, 3.6] } }, { ...first, options: { roles: { items: ['outra'] } } }], results: { [steps[2].model!]: { analyses: { plausibility: { ...p.results[steps[2].model!].analyses!.plausibility, options: { scope: 'measurement', target: 80 } } } } } }
    expect(steps.map((s) => outcomeOf(s, other)).map((o) => o && verdictOf(o))).toEqual(['different', null, 'changed', 'changed'])
    expect(JSON.stringify(replicaSection(other, translator('pt'), 'pt'))).toContain('por fazer')
  })

  it('dois cálculos com as mesmas opções dão os mesmos números, mesmo depois de passar por um arquivo', async () => {
    for (const key of ['data:careless', 'data:types', 'data:network', 'model:plausibility', 'model:groups', 'model:fimix', 'model:curves'] as Key[]) {
      const [a, b] = [await follow(key, recipes[key][0], 'pt'), await follow(key, recipes[key][0], 'en')]
      const o = compare(JSON.parse(JSON.stringify(a.value)), JSON.parse(JSON.stringify(b.value)))
      expect(o.values, key).toBeGreaterThan(5)
      expect(verdictOf(o), key).toBe('same')
    }
  }, 90_000)
})
