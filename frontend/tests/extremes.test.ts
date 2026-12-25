import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { groups } from '../src/analyses/groups.ts'
import { scoredRows } from '../src/analyses/scores.ts'
import type { EngineSpec } from '../src/contract/engine.ts'
import { constructScores, estimate } from '../src/core/estimate.ts'
import { mixed } from '../src/core/mixed.ts'
import { formatNumber, translator } from '../src/i18n.ts'
import { ModelError } from '../src/core/model.ts'
import { toCsvZip, toLatex } from '../src/report/formats.ts'
import type { Section } from '../src/report/types.ts'
import { EngineError } from '../src/engines/types.ts'
import { explain } from '../src/state/analysis.ts'
import { fromFile, toFile } from '../src/state/fileText.ts'
import { bayesT } from '../src/stats/bayes.ts'
import { cox } from '../src/stats/clinic.ts'
import { compare, repeated } from '../src/stats/compare.ts'
import { did } from '../src/stats/causal.ts'
import { leastSquares } from '../src/stats/fit.ts'
import { dataDefinition } from '../src/stats/index.ts'
import { growth } from '../src/stats/longitudinal.ts'
import { dyads } from '../src/stats/pairs.ts'
import { process } from '../src/stats/process.ts'
import { holm, signedRank } from '../src/stats/ranks.ts'
import { regression } from '../src/stats/regression.ts'
import { relate } from '../src/stats/relate.ts'
import type { Column, Dataset } from '../src/model/types.ts'
import { buildAnalysis } from '../src/document/analysis.ts'
import { Dice, drawData, drawOptions, flaws, runData } from './fuzz.ts'

const g = JSON.parse(readFileSync(new URL('./golden/_dificeis.json', import.meta.url), 'utf8'))
const near = (a: number, b: number, e: number, what = '') => expect(Math.abs(a - b) / Math.max(1e-300, Math.abs(b)), `${what} ${a} ${b}`).toBeLessThan(e)
const same = (a: ArrayLike<number>, b: ArrayLike<number>, e: number) => { expect(a.length).toBe(b.length); Array.from(a).forEach((v, i) => near(v, b[i], e, `[${i}]`)) }
const codes = (v: (number | string)[]) => { const u = [...new Set(v)].sort(); return { levels: u.map(String), at: v.map((x) => u.indexOf(x)) } }
interface Asked { name: string; role: string; levels?: string[]; v: number[] }
/** Pede a análise direto ao cálculo, com as colunas já em números. */
function solve<R>(f: { total(o: never): number; chunk(s: never, d: never, o: never, a: number, b: number): Float64Array; finish(s: never, d: never, o: never, r: never): R }, columns: Asked[], more: object = {}): R {
  const roles: Record<string, string[]> = {}
  for (const c of columns) (roles[c.role] ??= []).push(c.name)
  const o = { roles, ...more, variables: columns.map(({ name, role, levels }) => ({ name, role, ...(levels ? { levels } : {}) })) } as never
  const data = columns.map((c) => c.v) as never
  return f.finish(null as never, data, o, f.chunk(null as never, data, o, 1, f.total(o)) as never)
}
const code = (run: () => unknown) => { try { run(); return 'resolveu' } catch (e) { return e instanceof ModelError ? e.code : String(e) } }
const dice = new Dice(77)
const cover = { title: '', author: '', institution: '', program: '', city: '', year: '2026' } as never
const written: Record<string, string> = {}
const normal = (n: number, m = 0, s = 1) => Array.from({ length: n }, () => m + s * dice.z())

describe('unidades de medida muito diferentes', () => {
  it('Cox com colunas em bilhões e em bilionésimos dá o mesmo que o coxph', () => {
    const f = cox(g.cox.a.map((a: number, i: number) => [a * 1e9 + 5e9, g.cox.b[i] * 1e-9]), g.cox.t, g.cox.d)!
    same([f.b[0] * 1e9, f.b[1] * 1e-9], g.cox.coef, 1e-6)
    same([Math.sqrt(f.V[0]) * 1e9, Math.sqrt(f.V[3]) * 1e-9], g.cox.se, 1e-6)
    same([f.none, f.logLik], g.cox.lik, 1e-8)
  })
  it('multinível com o ano variando entre grupos e um valor em reais bate com o lme4', () => {
    const { y, g: group, ano, x, ...r } = g.anos
    const at = Int32Array.from(group, (v: number) => v - 1)
    const one = new Array(y.length).fill(1)
    const m = mixed([one, ano, x], y, [one, ano], at, 12)!
    same(m.b, r.b, 1e-5); same(m.se, r.se, 1e-4); same(m.df, r.df, 2e-3); same(m.p, r.p, 2e-2)
    near(m.sigma, r.sigma, 1e-5); near(Math.sqrt(m.G[1][1]), r.slope, 1e-4); near(m.deviance, r.deviance, 1e-8)
    // Uma coluna repetida não tem solução, e a resposta é imediata.
    const t = performance.now()
    expect(mixed([one, ano, ano], y, [one, ano], at, 12)).toBeNull()
    expect(performance.now() - t).toBeLessThan(500)
  })
  it('mínimos quadrados não perdem casas com valores longe do zero', () => {
    const [x, z] = [normal(80), normal(80)]
    const y = x.map((v, i) => 2 + 0.5 * v - 0.3 * z[i] + dice.z())
    const one = new Float64Array(80).fill(1)
    const fit = (a: number, k: number) => leastSquares([one, Float64Array.from(x, (v) => a + v * k), Float64Array.from(z)], Float64Array.from(y))!
    const [base, far] = [fit(0, 1), fit(3e6, 1e-1)]
    near(far.b[1] * 1e-1, base.b[1], 1e-6); near(Math.sqrt(far.V[4]) * 1e-1, Math.sqrt(base.V[4]), 1e-6); near(far.rss, base.rss, 1e-9)
    near(far.b[0] + far.b[1] * 3e6, base.b[0], 1e-6)
  })
  it.each([1e-6, 1e6])('crescimento e díades não sentem a unidade (× %d)', (k) => {
    const start = normal(150, 5)
    const waves = [0, 1, 2, 3].map((t) => ({ name: `w${t}`, role: 'waves', v: start.map((s) => s + 0.4 * t + dice.z()) }))
    const grow = (by: number) => solve(growth, waves.map((w) => ({ ...w, v: w.v.map((x) => x * by) })), { shape: 'line', spacing: 'equal' })
    const [a, b] = [grow(1), grow(k)]
    near(b.fit.chi2, a.fit.chi2, 1e-5); near(b.parts[1].mean.b / k, a.parts[1].mean.b, 1e-6); near(b.parts[1].mean.se / k, a.parts[1].mean.se, 1e-5)
    const [xa, xb] = [normal(120), normal(120)]
    const pair = (by: number) => solve(dyads, [['outcomeA', xa, xb], ['outcomeB', xb, xa]].map(([role, u, v]) => ({ name: role as string, role: role as string, v: (u as number[]).map((x, i) => (0.5 * x + 0.2 * (v as number[])[i]) * by) })).concat([{ name: 'pa', role: 'predictorA', v: xa.map((x, i) => (x + Math.sin(i)) * by) }, { name: 'pb', role: 'predictorB', v: xb.map((x, i) => (x + Math.cos(i)) * by) }]), { roles2: 'different' })
    const [c, d] = [pair(1), pair(k)]
    same(d.effects.map((e) => e.p), c.effects.map((e) => e.p), 1e-3); same(d.effects.map((e) => e.standard), c.effects.map((e) => e.standard), 1e-6)
  })
  it('ondas que combinam mal com a trajetória ainda têm ajuste, igual ao do lavaan', () => {
    for (const r of g.ruins) {
      const f = solve(growth, Object.entries(r.w as Record<string, number[]>).map(([name, v]) => ({ name, role: 'waves', v })), { shape: 'line', spacing: 'equal' })
      near(f.fit.chi2 * f.fit.scaling, r.chi2, 1e-4)
      same(f.parts.map((p) => p.mean.b), r.media, 1e-3)
    }
  })
})

describe('categorias raras e grupos minúsculos', () => {
  const city = codes(g.raras.cidade)
  it('mediação: uma categoria que não sai no sorteio não derruba a reamostragem', () => {
    const r = solve(process, [{ name: 'x', role: 'predictor', v: g.raras.x }, { name: 'm', role: 'mediators', v: g.raras.med }, { name: 'y', role: 'outcome', v: g.raras.y }, { name: 'cidade', role: 'controls', levels: city.levels, v: city.at }], { samples: 2000, seed: 1, order: 'parallel', where: 'first' })
    const e = r.routes[0].effects[0]
    near(e.value, g.raras.efeito, 1e-6)
    expect(r.failed ?? 0).toBe(0)
    expect(Math.abs(e.low - g.raras.faixa[0])).toBeLessThan(0.03)
    expect(Math.abs(e.high - g.raras.faixa[1])).toBeLessThan(0.03)
  })
  it('regressão e diferença em diferenças com uma pessoa em uma categoria não geram infinito', () => {
    const r = solve(regression, [{ name: 'y', role: 'outcome', v: g.raras.y }, { name: 'x', role: 'predictors', v: g.raras.x }, { name: 'cidade', role: 'predictors', levels: city.levels, v: city.at }], { type: 'linear', samples: 0, seed: 1 })
    expect(flaws(r)).toEqual([])
    const before = normal(160)
    const e = solve(did, [{ name: 'g', role: 'treatment', levels: ['a', 'b'], v: before.map((_, i) => i % 2) }, { name: 'antes', role: 'before', v: before }, { name: 'depois', role: 'after', v: before.map((v, i) => v + 0.5 * (i % 2) + dice.z() * 0.5) }, { name: 'cidade', role: 'covariates', levels: city.levels, v: city.at }], { target: 'last' })
    expect(flaws(e)).toEqual([])
  })
  it('grupos de dois casos: sem Levene inventado nem MANOVA vazia', () => {
    const v = [1, 3, 5, 8, 2, 9]
    const r = solve(compare, [{ name: 'a', role: 'outcomes', v }, { name: 'b', role: 'outcomes', v: [4, 1, 7, 2, 2, 5] }, { name: 'g', role: 'group', levels: ['x', 'y', 'z'], v: [0, 0, 1, 1, 2, 2] }])
    expect(r.outcomes[0].spread).toBeUndefined()
    expect(flaws(dataDefinition('compare', translator('pt')).sections(r))).toEqual([])
  })
  it('um grupo que respondeu sempre 0,1 não varia, e o par sem teste não conta entre os outros', () => {
    const [a, b] = [normal(12, 1), normal(12, 2)]
    const flat = new Array<number>(12).fill(0.1)
    const r = solve(compare, [{ name: 'y', role: 'outcomes', v: [...flat, ...a, ...b] }, { name: 'g', role: 'group', levels: ['x', 'y', 'z'], v: Array.from({ length: 36 }, (_, i) => Math.floor(i / 12)) }]).outcomes[0]
    expect(r.groups[0].sd).toBe(0)
    expect(r.main!.pooled).toBe(true)
    expect(holm([0.01, NaN, 0.04])).toEqual([0.02, NaN, 0.04])
    const two = solve(compare, [{ name: 'y', role: 'outcomes', v: [...flat, ...flat, ...b] }, { name: 'g', role: 'group', levels: ['x', 'y', 'z'], v: Array.from({ length: 36 }, (_, i) => Math.floor(i / 12)) }])
    expect(two.outcomes[0].pairs.map((p) => Number.isNaN(p.holm))).toEqual([true, false, false])
    expect(flaws(dataDefinition('compare', translator('en')).sections(two))).toEqual([])
  })
})

describe('resposta ao item sem solução', () => {
  it('uma pergunta que sozinha explica tudo não vira “muito alta”', () => {
    const d = new Dice(12_001_035)
    const data = drawData(d, 200)
    const o = drawOptions('items', data, d)!
    const r = runData('items', data, o, d, (e, lang) => explain(e, translator(lang)), (project, results, lang) => { written[lang] = JSON.stringify(buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) })); return buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) }) })
    expect(r.problems).toEqual([])
    const rows = r.sections![0].tables[0].rows
    expect(rows.find((x) => x.head === 'Q_1')!.cells.slice(1, 3).map((c) => c.v)).toEqual([null, 'não se define'])
    expect(r.sections![0].advice.join(' ')).toContain('não se define com estes dados')
    expect(written.pt).toContain('não pôde ser estimada')
    expect(written.en).toContain('could not be estimated')
  })
})

describe('arredondamento da máquina', () => {
  it('a mesma mudança em décimos continua empatada no Wilcoxon', () => {
    const [before, after] = [[1, 1, 2, 3, 1, 4, 2, 6], [3, 4, 5, 2, 3, 7, 1, 9]]
    const exact = signedRank(after.map((v, i) => v - before[i]))
    expect(signedRank(after.map((v, i) => v / 10 - before[i] / 10))).toEqual(exact)
    expect(signedRank([0, 0])).toEqual({ stat: 0, p: 1, effect: 0, used: 0 })
  })
  it('correlação perfeita vale 1, sem fator de Bayes; controle que copia a coluna não tem solução', () => {
    const x = normal(30)
    const r = solve(relate, [{ name: 'a', role: 'columns', v: x }, { name: 'b', role: 'columns', v: x.map((v) => v * 3.3 + 0.1) }], { method: 'pearson' })
    expect(r.links[0]).toMatchObject({ r: 1, p: 0 })
    expect(r.links[0].bayes).toBeUndefined()
    expect(flaws(dataDefinition('relate', translator('pt')).sections(r))).toEqual([])
    expect(code(() => solve(relate, [{ name: 'a', role: 'columns', v: x }, { name: 'b', role: 'columns', v: normal(30) }, { name: 'c', role: 'controls', v: x.map((v) => 2 * v) }], { method: 'pearson' }))).toBe('singular')
  })
  it('evidência esmagadora é um número, não infinito', () => {
    expect(Number.isFinite(bayesT(200, 500, 1000))).toBe(true)
    const v = normal(200)
    const r = solve(repeated, [{ name: 'a', role: 'measures', v }, { name: 'b', role: 'measures', v: v.map((x) => x + 50 + dice.z() * 1e-3) }], { group: [] })
    expect(flaws(dataDefinition('repeated', translator('pt')).sections(r))).toEqual([])
  })
})

describe('modelo: empates não dependem de arredondamento', () => {
  const [d, n] = [new Dice(77), 90]
  const likert = (v: number[]) => v.map((x) => Math.max(1, Math.min(5, Math.round(3 + x))))
  const [f1, f2] = [0, 0].map(() => Array.from({ length: n }, () => d.z()))
  const item = (f: number[]) => likert(f.map((x) => 0.8 * x + 0.6 * d.z()))
  const data = [item(f1), item(f1), item(f1.map((x, i) => 0.5 * x + f2[i])), item(f1.map((x, i) => 0.5 * x + f2[i])), Array.from({ length: n }, (_, i) => (f2[i] > 0 ? 1 : 0))]
  const spec: EngineSpec = {
    indicators: ['a', 'b', 'c', 'd', 'e'], interactions: [], scheme: 'path', missing: 'casewise', maxIterations: 300, stopCriterion: 7,
    constructs: [{ id: 'c1', mode: 'A', items: ['a', 'b'] }, { id: 'c2', mode: 'A', items: ['c', 'd'] }, { id: 'c3', mode: 'A', items: ['e'] }], paths: [['c1', 'c2'], ['c2', 'c3']],
  }
  const member = Array.from({ length: n }, (_, i) => 1 + (i % 2))
  const compared = (s: EngineSpec, x: number[][]) => { const o = { column: 'g', a: 'x', b: 'y', member, samples: 60, seed: 3 } as never; return groups.finish(s, x, o, groups.chunk(s, x, o, 1, 60)) }
  it('soma simples: os pesos são fixos, e a composição nunca muda entre os grupos', () => {
    expect(compared({ ...spec, method: 'sum' }, data).constructs.map((c) => c.p)).toEqual([1, 1, 1])
    expect(compared({ ...spec, method: 'pca' }, data).constructs.map((c) => c.p)).toEqual([1, 1, 1])
  })
  it('permutação: outra unidade de medida dá o mesmo valor-p', () => {
    const p = (x: number[][]) => { const r = compared(spec, x); return [r.constructs.map((c) => [c.p, c.mean.p, c.variance.p]), r.paths.map((c) => c.permutation)] }
    const own = p(data)
    expect(p(data.map((v) => v.map((x) => x * 1e6)))).toEqual(own)
    expect(p(data.map((v) => v.map((x) => x / 3 + 1e4)))).toEqual(own)
  })
  it('HTMT2 com correlação nula é zero em qualquer unidade', () => {
    // Colunas cruzadas: a correlação entre a e c é exatamente zero.
    const cross = [[1, 1, 2, 2, 1, 1, 2, 2], [1, 1, 2, 2, 1, 2, 2, 2], [1, 2, 1, 2, 1, 2, 1, 2], [1, 2, 1, 2, 1, 2, 2, 2]].map((v) => [...v, ...v, ...v])
    const s: EngineSpec = { ...spec, indicators: ['a', 'b', 'c', 'd'], constructs: spec.constructs.slice(0, 2), paths: [['c1', 'c2']] }
    for (const k of [1, 1e6, 1e-6, 0.1]) expect(estimate(s, cross.map((v) => v.map((x) => x * k))).htmt2![0][1]).toBe(0)
  })
  it('reamostras sem solução são explicadas nas duas línguas', () => {
    expect(explain(new EngineError('resamples', 'x'), translator('en'))).toMatch(/^Almost none of the drawn samples/)
    expect(explain(new EngineError('resamples', 'x'), translator('pt'))).toMatch(/^Quase nenhuma das amostras/)
  })
})

describe('o que se guarda e o que se exporta', () => {
  it('cada escore sabe de que linha dos dados veio, com ausentes e com pesos', () => {
    const data = [1, 2, 3, 4].map((k) => normal(40).map((v, i) => v + Math.sin(i) * k as number | null))
    data[0][3] = null
    data[2][7] = null
    const spec: EngineSpec = { indicators: ['a1', 'a2', 'b1', 'b2'], constructs: [{ id: 'A', mode: 'A', items: ['a1', 'a2'] }, { id: 'B', mode: 'A', items: ['b1', 'b2'] }], paths: [['A', 'B']], interactions: [], scheme: 'path', missing: 'casewise', maxIterations: 300, stopCriterion: 7 }
    const rows = (s: EngineSpec, d: typeof data) => { const r = scoredRows(s, d); expect(constructScores(s, d).scores[0]).toHaveLength(r.length); return r }
    expect(rows(spec, data)).toEqual(Array.from({ length: 40 }, (_, r) => r).filter((r) => r !== 3 && r !== 7))
    expect(rows({ ...spec, missing: 'mean' }, data)).toHaveLength(40)
    const weight = Array.from({ length: 40 }, (_, r) => (r < 5 ? 0 : 1 + (r % 3)))
    expect(rows({ ...spec, weighted: true }, [...data, weight])[0]).toBe(5)
  })
  it('o arquivo do projeto devolve o infinito e o que não se pôde calcular', () => {
    const v = { a: NaN, b: [Infinity, -Infinity, 1.5, null], c: 'NaN', d: { e: 'Infinity' } }
    expect(fromFile(toFile(v))).toEqual(v)
    expect(fromFile(JSON.stringify({ a: 1, b: null }))).toEqual({ a: 1, b: null })
  })
  const table = (cells: Section['tables'][0]['rows'][0]['cells']): Section[] => [{ id: 's', title: 'T', lead: 'χ² = 3, η², BF₁₀ > 3, 4 ≤ ω ≤ ∞ ● α', tables: [{ title: 'T', corner: 'c', columns: cells.map((_, i) => `k${i}`), rows: [{ head: 'l', cells }] }] }] as unknown as Section[]
  it('na tela, no CSV e no LaTeX', () => {
    expect(formatNumber(Infinity, 'pt', 3)).toBe('∞')
    expect(formatNumber(-Infinity, 'en', 3)).toBe('−∞')
    expect(formatNumber(NaN, 'en', 3)).toBe('–')
    const csv = strFromU8(Object.values(unzipSync(toCsvZip(table([{ v: NaN }, { v: Infinity }, { v: 0.00001234 }]), 'pt')))[0])
    expect(csv).toContain('"l";;"∞";0,00001234')
    const tex = toLatex(table([{ v: Infinity }]), 'χ', 'pt')
    expect([...new Set(tex.replace(/[\u0000-\u00ff“”‘’…]/g, ''))]).toEqual([]) // eslint-disable-line no-control-regex
    expect(tex).toContain('BF\\textsubscript{1}\\textsubscript{0} $>$ 3')
  })
  it.each(['crosstab', 'compare', 'describe', 'regression', 'network'] as const)('%s: colunas e respostas com nomes que o JavaScript já usa', (id) => {
    const words = ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf']
    const n = 90
    const text = (k: number) => Array.from({ length: n }, (_, i) => words[(i * k + (i >> 2)) % words.length])
    const columns = [
      { name: 'constructor', kind: 'text', values: text(1) }, { name: '__proto__', kind: 'text', values: text(3) },
      ...['toString', 'valueOf', 'hasOwnProperty', 'length'].map((name) => ({ name, kind: 'number', values: normal(n) })),
    ] as Column[]
    const data = { name: 'd', rows: n, columns, missingCodes: [] } as unknown as Dataset
    const numbers = ['toString', 'valueOf', 'hasOwnProperty', 'length']
    const o = {
      crosstab: { roles: { row: ['constructor'], column: ['__proto__'] }, seed: 1 },
      compare: { roles: { outcomes: ['toString', 'valueOf'], group: ['constructor'], second: [], covariates: [] } },
      describe: { roles: { columns: ['toString', '__proto__', 'constructor'], group: ['constructor'] } },
      regression: { roles: { outcome: ['toString'], predictors: ['constructor', 'valueOf'] }, type: 'linear', samples: 0, seed: 1 },
      network: { roles: { columns: numbers, group: [] }, method: 'pearson', search: 'usual', samples: 60, seed: 1 },
    }[id]
    const r = runData(id, data, o as never, new Dice(1), (e, lang) => explain(e, translator(lang)), (project, results, lang) => buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) }))
    expect(r.problems).toEqual([])
    expect(r.reason).toBeUndefined()
    expect(r.state).toBe('feito')
  })
})
