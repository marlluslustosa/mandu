import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { arima, dickeyFuller, garch, kpss, partial, acfOf, vector, type Order } from '../src/stats/timeline.ts'

const g = JSON.parse(readFileSync('tests/golden/_series.json', 'utf8'))
const order = (p: number, d: number, q: number, P = 0, D = 0, Q = 0): Order => ({ p, d, q, P, D, Q })
const near = (a: number, b: number, tol: number, why: string) => expect(Math.abs(a - b) / Math.max(1e-3, Math.abs(b)), `${why}: ${a} × ${b}`).toBeLessThan(tol)
describe('séries no tempo contra o R', () => {
  const cases: [string, string, Order, number, boolean][] = [['lh', 'lh1', order(1, 0, 1), 1, true], ['lh', 'lh3', order(3, 0, 0), 1, true], ['lake', 'lake1', order(2, 0, 0), 1, true]]
  for (const [data, key, o, s] of cases) it(`ARIMA ${key}`, () => {
    const r = arima('x', g[data], s, 6, { order: o, log: false })
    near(r.ll, g[key].ll, 1e-6, 'log-verossimilhança')
    const [b, se] = [Object.values(g[key].b) as number[], Object.values(g[key].se) as number[]]
    r.terms.forEach((x, i) => { near(x.b, b[i], 5e-3, `b${i}`); near(x.se!, se[i], 3e-2, `ep${i}`) })
    r.forecast.forEach((x, i) => { near(x.value, g[key].f[i], 1e-3, `previsão ${i}`); near((x.high - x.value) / 1.959963984540054, g[key].fse[i], 3e-3, `faixa ${i}`) })
  })
  it('testes de raiz unitária e autocorrelação parcial', () => {
    for (const k of ['air', 'lake', 'nile']) {
      const [a, b, u] = [dickeyFuller(g[k])!, kpss(g[k], Math.trunc(4 * (g[k].length / 100) ** 0.25)), g[`u${k}`]]
      near(a.stat, u.adf, 1e-6, 'ADF'); expect(a.p).toBeCloseTo(u.adfp, 4); expect(a.lags).toBe(u.adfk)
      near(b.stat, u.kpss, 1e-6, 'KPSS'); expect(b.p).toBeCloseTo(u.kpssp, 4)
    }
    partial(acfOf(g.lh, 6)).forEach((v, i) => expect(v).toBeCloseTo(g.pacf[i], 6))
  })
  it('GARCH(1,1)', () => {
    const r = garch('x', g.r, 5, false)
    near(r.ll, g.garch.ll, 1e-6, 'll')
    r.terms.forEach((x, i) => { near(x.b, g.garch.b[i], 1e-2, `b${i}`); near(x.se!, g.garch.se[i], 2e-2, `ep${i}`) })
    near(r.effect.stat, g.arch, 1e-6, 'Engle')
  })
  it('VAR(2) e Granger', () => {
    const r = vector(['a', 'b'], [g.y.map((v: number[]) => v[0]), g.y.map((v: number[]) => v[1])], 4, { change: 'no', lags: 2, seed: 1 })
    r.equations.forEach((e, i) => e.terms.forEach((x, j) => near(x.b, g.var.b[i][j], 1e-6, 'b')))
    near(r.causes[0].F, g.var.F21, 1e-6, 'F21'); near(r.causes[1].F, g.var.F12, 1e-6, 'F12')
  })
})
it('a ordem sai dos dados, como no auto.arima', () => {
  const pick = (x: number[], s: number, log = false) => { const o = arima('x', x, s, 6, { log }).order; return [o.p, o.d, o.q, o.P, o.D, o.Q].join('') }
  expect(pick(g.air.map(Math.exp), 12, true)).toBe('011011')
  expect(pick(g.us, 12)).toBe('011011')
  expect(pick(g.nile, 0)).toBe('111000')
  expect(pick(g.lh, 0)).toBe('002000')
  expect(pick(g.lake, 0)).toBe('211000')
  const own = arima('x', g.air.map(Math.exp), 12, 6, { order: order(0, 1, 1, 0, 1, 1), log: true })
  own.forecast.forEach((x, i) => near(Math.log(x.value), g.air1.f[i], 1e-3, 'previsão'))
})
