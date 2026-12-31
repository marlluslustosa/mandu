import { describe, expect, it } from 'vitest'
import { translator } from '../src/i18n.ts'
import type { Dataset } from '../src/model/types.ts'
import { gather } from '../src/stats/columns.ts'
import { anyCompute, type DataAnalysisId } from '../src/stats/compute.ts'
import { runScript, runSections } from '../src/stats/index.ts'
import { groupsOf, guessKind, scoped, splitColumns, weightFor } from '../src/stats/scope.ts'
import type { DataOptions } from '../src/stats/types.ts'

let seed = 7
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const N = 90
const x = Array.from({ length: N }, () => Math.round(random() * 40) / 4)
const z = Array.from({ length: N }, () => Math.round(random() * 12))
const y = x.map((v, i) => (i % 17 === 3 ? null : Math.round((v * 0.5 + z[i] * 0.2 + random() * 6) * 4) / 4))
const three = x.map((_, i) => ['a', 'b', 'c'][i % 3])
const two = x.map((v) => (v + random() * 8 > 9 ? 'sim' : 'não'))
const count = x.map((_, i) => Math.floor(random() * 5) + (i % 9 === 0 ? 0 : 1))
const some = x.map((v) => Math.round(Math.exp(v / 8 + random())))
const five = x.map((v) => Math.min(5, 1 + Math.floor((v + random() * 6) / 3.3)))
const number = (name: string, values: (number | null)[]) => ({ name, kind: 'number' as const, values })
const d: Dataset = {
  revision: 'r', name: 'd', rows: N, missingCodes: [],
  columns: [number('x', x), number('y', y), number('z', z), number('n', some), number('five', five), { name: 'g', kind: 'text', values: three }, { name: 'h', kind: 'text', values: two }, number('w', count), number('p', count.map((v) => v * 0.37 + 0.1))],
}
/** A mesma base com cada linha escrita o tanto do peso. */
const at = count.flatMap((w, r) => Array<number>(w).fill(r))
const long: Dataset = { ...d, rows: at.length, columns: d.columns.map((c) => ({ ...c, values: at.map((r) => c.values[r]) }) as typeof c) }
const solve = (data: Dataset, id: DataAnalysisId, o: DataOptions) => {
  const { variables, data: columns, more } = gather(data, o)
  const full = { ...o, ...more, variables } as never
  return anyCompute(id).finish(null as never, columns, full, new Float64Array(0)) as Record<string, unknown>
}
const cases: [string, DataAnalysisId, DataOptions, string[]?][] = [
  ['descrição', 'describe', { roles: { columns: ['x', 'y', 'five', 'g'], group: [] } }],
  ['descrição por grupo', 'describe', { roles: { columns: ['x', 'y', 'five'], group: ['g'] } }],
  ['média contra um valor', 'reference', { roles: { columns: ['x', 'y'] }, measure: 'mean', value: 5 }],
  ['proporção', 'reference', { roles: { columns: ['h'] }, measure: 'share', target: 'last', value: 40 }],
  ['duas médias', 'compare', { roles: { outcomes: ['y'], group: ['h'], second: [], covariates: [] } }],
  ['três médias', 'compare', { roles: { outcomes: ['y'], group: ['g'], second: [], covariates: [] }, post: 'games' }],
  ['dois fatores e covariável', 'compare', { roles: { outcomes: ['y'], group: ['g'], second: ['h'], covariates: ['z'] }, post: 'tukey' }],
  ['tabela cruzada', 'crosstab', { roles: { row: ['g'], column: ['h'] }, seed: 1 }],
  ['Pearson', 'relate', { roles: { columns: ['x', 'y', 'z'], controls: [] }, method: 'pearson' }],
  ['Spearman com controle', 'relate', { roles: { columns: ['x', 'y'], controls: ['z'] }, method: 'spearman' }],
  ['Kendall', 'relate', { roles: { columns: ['x', 'y'], controls: [] }, method: 'kendall' }],
  ['regressão linear', 'regression', { roles: { outcome: ['y'], predictors: ['x', 'g'], controls: ['z'] }, type: 'auto', samples: 0, seed: 1 }, ['checks', 'importance', 'robust']],
  ['logística', 'regression', { roles: { outcome: ['h'], predictors: ['x', 'g'], controls: [] }, type: 'auto', samples: 0, seed: 1 }],
  ['multinomial', 'regression', { roles: { outcome: ['g'], predictors: ['x', 'z'], controls: [] }, type: 'auto', samples: 0, seed: 1 }],
  ['ordinal', 'regression', { roles: { outcome: ['five'], predictors: ['x', 'z'], controls: [] }, type: 'ordinal', samples: 0, seed: 1 }],
  ['contagem', 'regression', { roles: { outcome: ['n'], predictors: ['x', 'z'], controls: ['h'] }, type: 'count', samples: 0, seed: 1 }],
]
/** Só o que a conta com pesos promete; `dots` é uma amostra para o desenho. */
const same = (a: unknown, b: unknown, skip: string[], path = ''): void => {
  if (typeof b === 'number') { if (Number.isNaN(b)) expect(a, path).toBeNaN(); else expect(Math.abs((a as number) - b), `${path}: ${String(a)} e ${b}`).toBeLessThanOrEqual(1e-6 * Math.max(1, Math.abs(b))); return }
  if (!b || typeof b !== 'object') { expect(a, path).toEqual(b); return }
  for (const [k, v] of Object.entries(b)) if (!['excluded', 'missing', 'dots', 'simulated', ...skip].includes(k)) same((a as Record<string, unknown> | undefined)?.[k], v, skip, `${path}.${k}`)
}

describe('peso dos casos', () => {
  it.each(cases)('%s: peso inteiro é o mesmo que repetir as linhas', (_name, id, o, skip = []) => {
    same(solve(d, id, { ...o, weight: { column: 'w', kind: 'count' } }), solve(long, id, o), skip)
  })
  it.each(cases)('%s: o peso amostral não depende da escala do peso', (_name, id, o) => {
    const [a, b] = [1, 1000].map((k) => solve({ ...d, columns: [...d.columns.slice(0, -1), number('p', count.map((v) => (v + 0.3) * k))] }, id, { ...o, weight: { column: 'p', kind: 'sample' } }))
    same(a, b, [])
  })
  it('pesos iguais no lugar da amostra não mudam nada', () => {
    const even = { ...d, columns: [...d.columns.slice(0, -1), number('p', x.map(() => 3.7))] }
    for (const [, id, o, skip = []] of cases) same(solve(even, id, { ...o, weight: { column: 'p', kind: 'sample' } }), solve(d, id, o), [...skip, 'exact'])
  })
  it('as outras análises repetem as linhas, ou dizem que não usam o peso', () => {
    const base: Dataset = { ...d, weight: { column: 'w', kind: 'count' } }
    expect(weightFor(base, 'compare')).toEqual({ column: 'w', kind: 'count' })
    expect(weightFor(base, 'reliability')).toEqual({ column: 'w', kind: 'repeat' })
    expect(weightFor(base, 'careless')).toEqual({ column: 'w', kind: 'none' })
    expect(weightFor({ ...d, weight: { column: 'p', kind: 'sample' } }, 'reliability')).toEqual({ column: 'p', kind: 'none' })
    expect([guessKind(d, 'w'), guessKind(d, 'p')]).toEqual(['count', 'sample'])
    expect(scoped(d, { roles: {}, weight: { column: 'w', kind: 'repeat' } }).d.rows).toBe(at.length)
    expect(scoped(d, { roles: {}, weight: { column: 'w', kind: 'none' } }).d).toBe(d)
  })
})
describe('dividir por grupo', () => {
  it('cada parte é a análise feita só com aquele grupo', () => {
    expect(splitColumns(d)).toEqual(expect.arrayContaining(['g', 'h', 'five']))
    expect(splitColumns(d, 'careless')).toEqual([])
    for (const only of groupsOf(d, 'g')) {
      const rows = three.flatMap((v, r) => (v === only.value ? [r] : []))
      const part: Dataset = { ...d, rows: rows.length, columns: d.columns.map((c) => ({ ...c, values: rows.map((r) => c.values[r]) }) as typeof c) }
      const o: DataOptions = { roles: { outcomes: ['y'], group: ['h'], second: [], covariates: [] } }
      expect(solve(d, 'compare', { ...o, only })).toEqual(solve(part, 'compare', o))
    }
  })
  it('o caso influente aponta para a linha da base inteira', () => {
    const only = groupsOf(d, 'g')[1]
    const r = solve(d, 'regression', { roles: { outcome: ['y'], predictors: ['x'], controls: [] }, type: 'auto', samples: 0, seed: 1, only }) as { checks: { cook: { row: number } } }
    expect(three[r.checks.cook.row - 1]).toBe('b')
  })
  it('o relatório e o script dizem o grupo e o peso', () => {
    const t = translator('pt')
    const o: DataOptions = { roles: { outcomes: ['y'], group: ['h'], second: [], covariates: [] }, only: groupsOf(d, 'g')[0], weight: { column: 'p', kind: 'sample' } }
    const [s] = runSections('compare', o, solve(d, 'compare', o), t)
    expect(s.title).toContain('g = a')
    expect(s.lead).toMatch(/Só com os casos em que g é a\. Casos ponderados por p\./)
    const code = runScript('compare', solve(d, 'compare', o), o, d, t)
    expect(code).toContain('usados <- todos[which(todos[["g"]] == "a"), ]')
    expect(code).toContain('w * sum(w) / sum(w^2)')
  })
})
