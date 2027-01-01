import { describe, expect, it } from 'vitest'
import { fit } from '../src/stats/fit.ts'
import { line, ones } from '../src/stats/likelihood.ts'
import { conditional, crowding, cutoff, dynamic, expectedZeros, mixed, positive, share, zeros } from '../src/stats/rare.ts'
import golden from './golden/_raras.json'
import rd from './golden/_descontinua.json'

type Row = Record<string, number | string>
type Ref = Record<string, { b: number[]; se: number[]; v: number; theta: number; z: number; s: number; d: number; r: number; j: number; df: number; a1: number[]; a2: number[] }>
const g = golden as unknown as Record<string, Row[]> & { ref: Ref }
const R = g.ref
const num = (d: Row[], k: string) => Float64Array.from(d, (r) => Number(r[k]))
const is = (d: Row[], k: string, v: string) => Float64Array.from(d, (r) => +(r[k] === v))
const near = (a: ArrayLike<number>, b: ArrayLike<number>, tol = 1e-5) => { expect(a.length).toBe(b.length); for (let i = 0; i < a.length; i++) expect(Math.abs(a[i] - b[i]) / Math.max(1e-6, Math.abs(b[i])), `${i}: ${a[i]} × ${b[i]}`).toBeLessThan(tol) }
const se = (V: Float64Array, q = Math.sqrt(V.length)) => Array.from({ length: q }, (_, i) => Math.sqrt(V[i * (q + 1)]))
const sets = (v: ArrayLike<number | string>) => { const m = new Map<number | string, number[]>(); Array.from(v).forEach((x, i) => { if (!m.has(x)) m.set(x, []); m.get(x)!.push(i) }); return [...m.values()] }

describe('regressões raras, iguais às do R', () => {
  it('contagem com zeros em excesso: Poisson e binomial negativa (pscl)', () => {
    const d = g.pub
    const y = num(d, 'art')
    const X = [ones(y.length), is(d, 'fem', 'Women'), is(d, 'mar', 'Single'), num(d, 'kid5'), num(d, 'phd'), num(d, 'ment')]
    if (R.poisson.b.length !== 12) throw new Error('formato')
    for (const k of ['poisson', 'negbin'] as const) {
      const r = zeros(X, X, y, k, fit(k, X, y)!.b)
      // No R, “Married” é a primeira letra a menos que “Single”, e por isso a referência.
      near([r.value], [R[k].v], 1e-8)
      near(r.b.slice(0, 12), R[k].b, 2e-3)
      near(se(r.V).slice(0, 12), R[k].se, 5e-3)
      if (k === 'negbin') near([Math.exp(r.b[12])], [R[k].theta], 1e-3)
      near([expectedZeros(line(X, r.b.slice(0, 6)), k === 'negbin' ? Math.exp(r.b[12]) : undefined, line(X, r.b.slice(6, 12)))], [R[k].z], 1e-4)
    }
    const Z = [X[0], X[5]]
    const r = zeros([X[0], X[1], X[5]], Z, y, 'poisson', fit('poisson', [X[0], X[1], X[5]], y)!.b)
    near(r.b, R.other.b, 1e-3); near(se(r.V), R.other.se, 1e-3)
  })
  it('logística condicional exata (survival)', () => {
    const r = conditional([num(g.infert, 'spontaneous'), num(g.infert, 'induced')], num(g.infert, 'case'), sets(num(g.infert, 'stratum')))
    near(r.b, R.cl.b); near(se(r.V), R.cl.se); near([r.value], [(R.cl.v as unknown as number[])[1]])
  })
  it('proporção com erros robustos e gama com logaritmo', () => {
    const c = g.ca
    const a = share([ones(c.length), num(c, 'income'), num(c, 'english'), is(c, 'grades', 'KK-08')], num(c, 'lunch'))
    near(a.b, R.share.b); near(se(a.V), R.share.se)
    const s = g.sal
    const p = positive([ones(s.length), is(s, 'rank', 'AsstProf'), is(s, 'rank', 'Prof'), num(s, 'yrs'), is(s, 'sex', 'Male')], num(s, 'salary'))
    near(p.b, [R.gamma.b[0], R.gamma.b[1], R.gamma.b[2], R.gamma.b[3], R.gamma.b[4]]); near(se(p.V), R.gamma.se); near([p.dispersion, p.explained], [R.gamma.d, R.gamma.r])
  })
  it('multinível com sim ou não e com contagem (lme4, 15 pontos)', () => {
    const d = g.bac
    const X = [ones(d.length), is(d, 'ap', 'p'), num(d, 'week')]
    const y = is(d, 'y', 'y')
    const r = mixed(X, y, sets(d.map((x) => x.ID)), 'logit', fit('logistic', X, y, 2)!.b)
    near(r.b.slice(0, 3), R.glmm.b, 2e-3); near([Math.exp(r.b[3])], [R.glmm.s], 2e-3); near(se(r.V).slice(0, 3), R.glmm.se, 1e-2)
    const e = g.ep
    const P = [ones(e.length), is(e, 'trt', 'progabide'), num(e, 'age'), num(e, 'V4')]
    const q = mixed(P, num(e, 'y'), sets(num(e, 'id')), 'poisson', fit('poisson', P, num(e, 'y'))!.b)
    near(q.b.slice(0, 4), R.pois.b, 5e-3); near([Math.exp(q.b[4])], [R.pois.s], 2e-3); near(se(q.V).slice(0, 4), R.pois.se, 1e-2)
  })
  it('painel dinâmico de Arellano-Bond (plm)', () => {
    const d = g.emp
    const r = dynamic(num(d, 'n'), [num(d, 'w'), num(d, 'k')], Int32Array.from(num(d, 'firm')), Array.from(num(d, 'year')))
    near(r.first.b, R.onestep.b, 1e-4); near(se(r.first.V), R.onestep.se, 1e-4); near(r.b, R.twosteps.b, 1e-4); near(se(r.V), R.twosteps.se, 1e-3)
    near([r.hansen, r.extra, r.ar1!, r.ar2!], [R.gmm.j, R.gmm.df, R.gmm.a1[0], R.gmm.a2[0]], 1e-3)
  })
  it('regressão descontínua, igual à do rdrobust', () => {
    const [x, y, t] = [rd.x, rd.y, rd.t].map((v) => Float64Array.from(v))
    const same = (r: ReturnType<typeof cutoff>, o: typeof rd.ref.sharp) => { near([r.h, r.bias], [o.h, o.b], 1e-6); near([r.jump.effect, r.jump.b, r.jump.se], [o.coef[0], o.coef[1], o.se[2]], 1e-6); expect(r.inside).toEqual(o.n) }
    same(cutoff(x, y, 0), rd.ref.sharp)
    same(cutoff(x, y, 5), rd.ref.cut)
    same(cutoff(x.map((v) => Math.sign(v) * Math.round(Math.abs(v))), y, 0), rd.ref.ties)
    same(cutoff(x, y, 0, t), rd.ref.fuzzy)
    const d = crowding(x, 0)!
    expect(d.p).toBeGreaterThan(0.05)
  })
})
