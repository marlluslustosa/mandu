import { describe, expect, it } from 'vitest'
import type { Dataset } from '../src/model/types.ts'
import { endings, survival, type SurvivalOptions } from '../src/stats/clinic.ts'
import { gather } from '../src/stats/columns.ts'

/** 300 alunos fictícios, com muitos empates: evadem, formam-se ou continuam cursando. */
let seed = 7
const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const people = Array.from({ length: 300 }, () => {
  const [curso, idade] = [['a', 'b', 'c'][Math.floor(next() * 3)], 17 + Math.floor(next() * 20)]
  const leave = -Math.log(next()) * (curso === 'c' ? 8 : 14) * Math.exp(-0.03 * (idade - 25))
  const grad = 7 + Math.floor(next() * 5)
  const seen = 1 + Math.floor(next() * 14)
  const t = Math.min(leave, grad, seen)
  return { tempo: Math.max(1, Math.ceil(t)), fim: t === leave ? 'evadiu' : t === grad ? 'formou' : 'cursando', curso, idade }
})
const d: Dataset = {
  revision: 'r', name: 'd', rows: 300, missingCodes: [],
  columns: [
    { name: 'tempo', kind: 'number', values: people.map((p) => p.tempo) }, { name: 'fim', kind: 'text', values: people.map((p) => p.fim) },
    { name: 'curso', kind: 'text', values: people.map((p) => p.curso) }, { name: 'idade', kind: 'number', values: people.map((p) => p.idade) },
  ],
}
const run = (o: Partial<SurvivalOptions>, base = d) => {
  const full = { target: 'last', ties: 'efron', ...o, roles: { time: ['tempo'], event: ['fim'], group: ['curso'], covariates: ['idade'], ...o.roles } } as SurvivalOptions
  const { variables, data } = gather(base, full)
  return survival.finish(null as never, data, { ...full, variables })
}

describe('riscos competitivos', () => {
  // Referência: survival::survfit, coxph e cox.zph, cmprsk::cuminc e crr, com os mesmos dados.
  const r = run({ level: 'evadiu', none: 'cursando' })
  const c = r.competing!
  const near = (a: number[], b: number[], digits = 6) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], digits))
  it('reconhece quem ainda está em observação', () => {
    expect(endings(['cursando', 'evadiu', 'formou'], {})).toEqual({ event: 'evadiu', none: 'cursando', others: ['formou'] })
    expect(endings(['a', 'b', 'c'], { level: 'a', none: 'a' })).toEqual({ event: 'a', none: 'b', others: ['c'] })
    expect(endings(['a', 'b', 'c'], { level: 'c', none: '-' })).toEqual({ event: 'c', none: null, others: ['a', 'b'] })
    expect(c.others).toEqual([{ name: 'formou', n: 57 }])
  })
  it('dá a incidência, o teste de Gray e a regressão de Fine e Gray do R', () => {
    near(c.curves.map((x) => x.steps.filter((s) => s.time <= 5).at(-1)!.f), [0.1969200233, 0.3503148763, 0.5495868459])
    near(c.curves.map((x) => x.steps.at(-1)!.f), [0.4229072718, 0.5413051316, 0.7185527112])
    near([c.gray!.stat, c.gray!.p], [23.374920293, 8.398477264e-6])
    near(c.model!.terms.map((x) => x.b), [0.38181797718, 0.93643670463, 0.02850974624], 5)
    near(c.model!.terms.map((x) => x.se), [0.23942889642, 0.22381512592, 0.01472395206], 5)
  })
  it('testa se a razão de risco muda com o tempo', () => {
    const s = r.cox!.steady!
    near([...s.each.map((x) => x.stat), s.all.stat], [2.938003922, 8.849356078, 10.577070345])
    const b = run({ level: 'evadiu', none: 'cursando', ties: 'breslow' }).cox!.steady!
    near([...b.each.map((x) => x.stat), b.all.stat], [2.713141640, 7.877826756, 9.523950559])
  })
  it('dá o tempo médio e os testes de Breslow e de Tarone-Ware', () => {
    near(r.curves.map((x) => x.mean!.value), [8.513420262, 7.519637625, 5.761843173])
    near(r.curves.map((x) => (x.mean!.high - x.mean!.value) / 1.959963985), [0.3892680975, 0.4136568277, 0.3977473414])
    near(r.early!.map((x) => x.stat), [25.54054446, 25.49482503])
  })
})
