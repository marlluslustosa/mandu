import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { together, traceP } from '../src/stats/together.ts'

interface Gold { y: number[][]; K: number; ec: string; r: number; trace: number[]; crit: number[]; eig: number[]; beta: number[][] | number[]; sb: number[][] | number[]; alpha: number[][] | number[]; sigma: number[][]; f: number[][]; se: number[][] }
const gold = JSON.parse(readFileSync('tests/golden/_vec.json', 'utf8')) as Record<string, Gold>
const near = (a: number, b: number, tol: number, why: string) => expect(Math.abs(a - b) / Math.max(1e-6, Math.abs(b)), `${why}: ${a} × ${b}`).toBeLessThan(tol)
const at = (M: number[][] | number[], i: number, j: number) => { const r = M[i]; return Array.isArray(r) ? r[j] : r }
const run = (g: Gold, rank = g.r) => together(g.y[0].map((_, i) => `s${i}`), g.y[0].map((_, i) => g.y.map((r) => r[i])), 6, { lags: g.K, drift: g.ec === 'none', log: false, rank })
it('valor-p do traço nos limites de 5% de Osterwald-Lenum (1992), os mesmos do Stata', () => {
  // O urca traz, sem constante na ligação, a tabela de dados que não crescem (8,18; 17,95). Aqui, a de dados que crescem.
  ;[3.76, 15.41, 29.68, 47.21].forEach((v, i) => expect(Math.abs(traceP(v, i + 1, true) - 0.05)).toBeLessThan(0.007))
  ;[9.24, 19.96, 34.91, 53.12].forEach((v, i) => expect(Math.abs(traceP(v, i + 1, false) - 0.05)).toBeLessThan(0.008))
})
describe('séries que dividem um caminho, contra o pacote urca', () => {
  for (const [name, g] of Object.entries(gold)) it(`caso ${name}: ${g.y[0].length} séries, ${g.r} ligação(ões), constante ${g.ec}`, () => {
    const r = run(g)
    const k = g.y[0].length
    r.trace.forEach((x, i) => { near(x.stat, g.trace[i], 1e-6, 'traço'); near(x.eigen, g.eig[i], 1e-6, 'autovalor') })
    const m = r.model!
    m.links.forEach((l, j) => {
      l.terms.forEach((x, i) => { expect(x.b).toBeCloseTo(at(g.beta, i, j), 5); if (x.se !== null) near(x.se, at(g.sb, i - g.r, j), 1e-5, 'EP do peso') })
      if (!r.drift) { near(l.constant, at(g.beta, k, j), 1e-5, 'constante'); near(l.constantSe!, at(g.sb, k - g.r, j), 1e-5, 'EP da constante') }
    })
    m.pulls.forEach((x) => { const i = Number(x.name.slice(1)); near(x.b, at(g.alpha, i, x.link), 1e-5, 'volta'); near(x.se, at(g.alpha, i, g.r + x.link), 1e-5, 'EP da volta') })
    m.forecast.forEach((x, i) => x.values.forEach((v, h) => { near(v.value, g.f[h][i], 1e-6, 'previsão'); near((v.high - v.value) / 1.959963984540054, g.se[h][i], 1e-6, 'faixa') }))
  })
})
