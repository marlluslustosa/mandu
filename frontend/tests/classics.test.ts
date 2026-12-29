import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { change } from '../src/stats/change.ts'
import { clusters, type ClustersOptions } from '../src/stats/clusters.ts'
import { logFit, loglinear, type Term } from '../src/stats/loglinear.ts'
import { cost, neural, train, weightsOf, type Net } from '../src/stats/neural.ts'
import { growRules, rules } from '../src/stats/rules.ts'
import type { Variable } from '../src/stats/types.ts'

const g = JSON.parse(readFileSync(new URL('./golden/_classicos.json', import.meta.url), 'utf8'))
const near = (a: number, b: number, e = 1e-9, what = '') => expect(Math.abs(a - b), `${what}: ${a} ${b}`).toBeLessThanOrEqual(e * Math.max(1, Math.abs(b)))
const vars = (names: string[], role: string, levels?: (string[] | null)[]): Variable[] => names.map((name, i) => ({ name, role, ...(levels?.[i] ? { levels: levels[i]! } : {}) }))

describe('mudança nas mesmas pessoas (McNemar)', () => {
  const ask = (counts: number[][]) => {
    const [a, b] = [[] as number[], [] as number[]]
    counts.forEach((r, i) => r.forEach((n, j) => { for (let k = 0; k < n; k++) { a.push(i); b.push(j) } }))
    const levels = counts.map((_, i) => String.fromCharCode(65 + i))
    return change.finish(null as never, [a, b], { roles: {}, variables: [{ name: 'a', role: 'before', levels }, { name: 'b', role: 'after', levels }] })
  }
  it.each(['approval', 'few', 'four'])('%s: o mesmo que mcnemar.test e binom.test', (k) => {
    const [w, r] = [g.change[k], ask(g.change[k].counts)]
    expect(r.counts).toEqual(w.counts)
    near(r.stat, w.stat); expect(r.df).toBe(w.df); near(r.p, w.p)
    if (!w.exact) { expect(r.exact).toBeUndefined(); return }
    near(r.exact!, w.exact); near(r.corrected!.stat, w.corrected[0]); near(r.corrected!.p, w.corrected[1])
    near(r.odds!.value, w.odds[0]); near(r.odds!.low, w.odds[1], 1e-7); near(r.odds!.high, w.odds[2], 1e-7)
  })
  it('ninguém mudou: sem estatística inventada', () => { const r = ask([[10, 0], [0, 5]]); expect([r.moved, r.p, r.exact, r.odds]).toEqual([0, 1, 1, undefined]) })
  it('uma resposta que só existe depois também conta', () => {
    const r = change.finish(null as never, [[0, 0, 1, 1], [2, 1, 1, 0]], { roles: {}, variables: [{ name: 'a', role: 'before', levels: ['x', 'y'] }, { name: 'b', role: 'after', levels: ['x', 'y', 'z'] }] })
    expect(r.levels).toEqual(['x', 'y', 'z']); expect(r.moved).toBe(3)
  })
})

describe('agrupamentos', () => {
  const run = (data: number[][], more: Partial<ClustersOptions>) => {
    const o = { roles: {}, method: 'kmeans' as const, groups: 'auto', scale: 'standard' as const, starts: 25, seed: 123, ...more, variables: vars(data.map((_, i) => `v${i}`), 'items') }
    return clusters.finish(null as never, data, o, clusters.chunk(null as never, data, o, 1, clusters.total(o)))
  }
  it.each(['crime', 'penguins'])('%s: k-médias chegam ao mesmo mínimo que o kmeans do R', (k) => {
    for (const w of g.clusters[k].kmeans) {
      const r = run(g.clusters[k].data, { groups: String(w.k) })
      near(r.fits.find((f) => f.k === w.k)!.within, w.within, 1e-9, `k=${w.k}`)
      expect(r.groups.map((x) => x.n)).toEqual(w.size)
      near(r.fits.find((f) => f.k === w.k)!.silhouette, w.silhouette, 1e-9)
    }
  })
  it.each(['crime', 'penguins'].flatMap((k) => (['ward', 'average', 'complete'] as const).map((m) => [k, m] as const)))('%s, %s: alturas, tamanhos e silhueta do hclust', (k, method) => {
    const w = g.clusters[k].trees[method]
    for (const c of w.cuts) {
      const r = run(g.clusters[k].data, { method, groups: String(c.k) })
      expect(r.groups.map((x) => x.n)).toEqual(c.size)
      near(r.fits.find((f) => f.k === c.k)!.silhouette, c.silhouette, 1e-9)
      r.merges!.forEach((m, i) => near(m.height, w.height.at(i - r.merges!.length), 1e-9))
      expect(r.leaves!.reduce((a, b) => a + b, 0)).toBe(r.n)
      expect(r.merges!.filter((m) => m.height > r.cut!).length).toBe(c.k - 1)
    }
  })
  it('a coluna guardada tem uma pessoa por linha, na ordem dos dados', () => {
    const data = g.clusters.crime.data.map((c: number[]) => [null, ...c])
    const r = run(data, { groups: '3' })
    expect(r.excluded).toBe(1); expect(r.runs[0]).toEqual([-1, 1]); expect(r.runs.reduce((a, [, n]) => a + n, 0)).toBe(51)
  })
})

describe('árvore de decisão', () => {
  it.each(Object.keys(g.rules))('%s: a mesma sequência de árvores e o mesmo erro cruzado do rpart', (k) => {
    const w = g.rules[k]
    const s = { x: w.predictors.map((p: string) => w.data[p]), levels: w.predictors.map((p: string) => (Array.isArray(w.levels[p]) ? w.levels[p] : null)), y: w.data[w.outcome], k: w.class ? w.levels[w.outcome].length : 0 }
    const n = s.y.length
    const { path, tested, root } = growRules(s, 7, Array.from({ length: n }, (_, i) => i % 10), 10)
    near(root, w.ref.root)
    expect(path.length).toBe(w.ref.cp.length)
    type N = (typeof path)[number]['tree']
    const leaves = (t: N): number[] => (t.kids ? t.kids.flatMap(leaves) : [t.rows.length])
    path.forEach(({ cp, tree }, i) => {
      const [wcp, splits, , xerror, xstd] = w.ref.cp[i]
      near(cp, wcp, 1e-9, `cp ${i}`); expect(leaves(tree).length - 1).toBe(splits)
      const sum = tested[i].reduce((a, b) => a + b, 0)
      near(sum / root, xerror, 1e-9, `erro cruzado ${i}`)
      near(Math.sqrt(tested[i].reduce((a, b) => a + b * b, 0) - sum ** 2 / n) / root, xstd, 1e-9)
    })
    expect(leaves(path.at(-1)!.tree).sort((a, b) => a - b)).toEqual(w.ref.leaves)
  })
  it('importância e acerto saem da árvore escolhida', () => {
    const w = g.rules.titanic
    const r = rules.finish(null as never, [w.data.survived, w.data.sex, w.data.age, w.data.class], { roles: {}, least: 7, folds: 10, size: 'best', seed: 1, variables: [...vars(['survived'], 'outcome', [['no', 'yes']]), ...vars(['sex', 'age', 'class'], 'predictors', [['f', 'm'], null, ['1', '2', '3']])] })
    near(r.importance.reduce((a, b) => a + b, 0), 1); expect(r.hits!.flat().reduce((a, b) => a + b, 0)).toBe(r.n); expect(r.correct!).toBeGreaterThan(r.chance! + 0.1)
    near(r.correct!, r.hits!.reduce((a, h, i) => a + h[i], 0) / r.n)
  })
})

describe('modelos log-lineares', () => {
  it.each(Object.keys(g.loglinear))('%s: os mesmos ajustes do loglin', (k) => {
    const w = g.loglinear[k]
    for (const f of w.fits) {
      const terms: Term[] = f.terms.map((x: number | number[]) => [x].flat().map((v) => v - 1))
      const r = logFit(Float64Array.from(w.counts), w.dims, terms)
      near(r.g2, f.g2, 1e-7); near(r.x2, f.x2, 1e-7); expect(r.df).toBe(f.df)
      r.E.forEach((v, i) => near(v, f.fit[i], 1e-7))
    }
  })
  it('estudantes de Agresti: ficam as três ligações em pares, com as razões de chances do livro', () => {
    const data = [0, 1, 2].map((v) => g.loglinear.seniors.counts.flatMap((n: number, c: number) => Array<number>(n).fill((c >> (2 - v)) & 1)))
    const r = loglinear.finish(null as never, data, { roles: {}, model: 'search', variables: vars(['A', 'C', 'M'], 'items', [['s', 'n'], ['s', 'n'], ['s', 'n']]) })
    expect(r.final.terms).toHaveLength(3); expect(r.final.g2.toFixed(2)).toBe('0.37'); expect(r.final.df).toBe(1)
    expect(r.odds.map((o) => o.value.toFixed(1))).toEqual(['7.8', '19.8', '17.3'])
  })
})

describe('rede neural', () => {
  it.each(Object.keys(g.neural))('%s: da mesma partida, o mesmo mínimo do nnet', (k) => {
    const w = g.neural[k]
    const net: Net = { p: w.X[0].length, size: w.size, out: w.out, kind: w.kind }
    expect(weightsOf(net)).toBe(w.start.length)
    const X = Float64Array.from(w.X.flat())
    const rows = w.y.map((_: number, i: number) => i)
    // A inclinação confere com a diferença numérica.
    const [at, G] = [Float64Array.from(w.start), new Float64Array(w.start.length)]
    cost(net, at, X, w.y, rows, w.decay, G)
    for (let i = 0; i < at.length; i += 3) { const [a, b] = [Float64Array.from(at), Float64Array.from(at)]; a[i] += 1e-5; b[i] -= 1e-5; near(G[i], (cost(net, a, X, w.y, rows, w.decay) - cost(net, b, X, w.y, rows, w.decay)) / 2e-5, 1e-5) }
    near(train(net, at, X, w.y, rows, w.decay).value, w.value, 1e-4, 'custo')
  })
  it('acerta uma relação que a regressão não vê, e a mesma semente repete tudo', () => {
    const n = 200
    const a = Array.from({ length: n }, (_, i) => ((i * 37) % n) / n - 0.5)
    const b = Array.from({ length: n }, (_, i) => ((i * 71) % n) / n - 0.5)
    const y = a.map((v, i) => (v * b[i] > 0 ? 1 : 0))
    const o = { roles: {}, hidden: 6, decay: '0.01', starts: 3, folds: 5, seed: 9, variables: [...vars(['y'], 'outcome'), ...vars(['a', 'b'], 'predictors')] }
    const once = () => neural.finish(null as never, [y, a, b], o, neural.chunk(null as never, [y, a, b], o, 1, neural.total(o)))
    const r = once()
    expect(r.network.correct!).toBeGreaterThan(0.85); expect(r.regression.correct!).toBeLessThan(0.65); expect(Math.min(...r.importance)).toBeGreaterThan(0.2)
    expect(once()).toEqual(r)
  })
})
