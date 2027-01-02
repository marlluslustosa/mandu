import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { RRandom } from '../src/core/rng.ts'
import { forest, growTree, treeShap, type ForestOptions, type Tree } from '../src/stats/forest.ts'
import type { Asked } from '../src/stats/types.ts'

const g = JSON.parse(readFileSync(new URL('./golden/_metodos.json', import.meta.url), 'utf8')).forest
const run = (rows: Record<string, number>[], y: string, levels?: string[], trees = 500) => {
  const names = Object.keys(rows[0])
  const data = names.map((k) => rows.map((r) => r[k]))
  const o: Asked<ForestOptions> = { roles: { outcome: [y], predictors: names.filter((k) => k !== y) }, trees, least: levels ? 1 : 5, seed: 7, variables: names.map((name) => ({ name, role: name === y ? 'outcome' : 'predictors', ...(name === y && levels ? { levels } : {}) })) }
  const n = forest.total(o)
  return forest.finish(null as never, data, o, forest.chunk(null as never, data, o, 1, n))
}
/** Previsão quando só as variáveis de `known` são conhecidas: nas outras, segue os dois lados, pela parte dos casos. */
const expected = (t: Tree, x: number[], known: Set<number>, c: number, i = 0): number =>
  t.left[i] < 0 ? t.value[i * t.width + c]
    : known.has(t.x[i]) ? expected(t, x, known, c, x[t.x[i]] <= t.cut[i] ? t.left[i] : t.right[i])
      : (t.cover[t.left[i]] * expected(t, x, known, c, t.left[i]) + t.cover[t.right[i]] * expected(t, x, known, c, t.right[i])) / t.cover[i]

describe('floresta aleatória', () => {
  it('a explicação é o valor de Shapley pela definição, e soma a previsão', () => {
    const random = new RRandom(5)
    const X = Array.from({ length: 4 }, () => Float64Array.from({ length: 80 }, () => Math.round(10 * random.uniform())))
    const y = Array.from(X[0], (v, r) => v + X[1][r] * X[2][r] + random.uniform())
    const t = growTree(X, y, 0, Int32Array.from({ length: 80 }, (_, i) => i), 4, 2, random)
    const fact = [1, 1, 2, 6, 24]
    for (const r of [0, 17, 51]) {
      const x = X.map((v) => v[r])
      const phi = new Float64Array(4)
      treeShap(t, (j) => x[j], 0, phi)
      for (let j = 0; j < 4; j++) {
        let own = 0
        for (let m = 0; m < 16; m++) {
          if (m & (1 << j)) continue
          const set = [0, 1, 2, 3].filter((k) => m & (1 << k))
          own += ((fact[set.length] * fact[3 - set.length]) / 24) * (expected(t, x, new Set([...set, j]), 0) - expected(t, x, new Set(set), 0))
        }
        expect(phi[j]).toBeCloseTo(own, 9)
      }
      expect(phi.reduce((a, b) => a + b, 0)).toBeCloseTo(expected(t, x, new Set([0, 1, 2, 3]), 0) - expected(t, x, new Set(), 0), 9)
    }
  })
  it('números: perto do ranger, com a mesma regra de parada', () => {
    const f = run(g.air, 'Ozone')
    expect(Math.abs(f.r2! - g.r2)).toBeLessThan(0.03)
    expect(Math.abs(f.rmse! - g.rmse)).toBeLessThan(1)
    f.importance.forEach((v, j) => expect(Math.abs(v.drop - g.drop[j])).toBeLessThan(0.05))
    const temp = f.curves[f.names.indexOf('Temp')]
    const at = (x: number) => { const k = temp.x.findIndex((v) => v >= x); const [a, b] = [temp.x[k - 1], temp.x[k]]; return temp.y[k - 1] + ((x - a) / (b - a)) * (temp.y[k] - temp.y[k - 1]) }
    ;[65, 75, 85, 92].forEach((x, i) => expect(Math.abs(at(x) - g.curve[i])).toBeLessThan(6))
    for (const c of f.shap.cases) expect(c.phi.reduce((a, b) => a + b, f.shap.base)).toBeCloseTo(c.value, 6)
    expect(f.rival).toBeGreaterThan(0.4)
  })
  it('categorias: perto do randomForest', () => {
    const f = run(g.iris, 's', ['setosa', 'versicolor', 'virginica'])
    expect(Math.abs(1 - f.correct! - g.err)).toBeLessThan(0.02)
    f.importance.forEach((v, j) => expect(Math.abs(v.drop - g.idrop[j])).toBeLessThan(0.05))
  })
  it('planilha grande em tempo de gente', () => {
    const random = new RRandom(2)
    const rows = Array.from({ length: 4000 }, () => { const v = Array.from({ length: 10 }, () => random.uniform()); return { ...Object.fromEntries(v.map((x, i) => [`x${i}`, x])), y: v[0] * 5 + v[1] * v[2] + random.uniform() } })
    const t = performance.now()
    run(rows, 'y', undefined, 20)
    console.log('20 árvores, 4000 casos', Math.round(performance.now() - t), 'ms')
  })
})
