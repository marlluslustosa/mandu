import { describe, expect, it } from 'vitest'
import { guessMissingCodes, parseCsv } from '../src/data/import.ts'
import { inspectData, prepareData, tidyData, tidyNew } from '../src/data/prepare.ts'
import { carry, repeatSteps, stepsOf } from '../src/data/repeat.ts'
import { asks, inspect, keepAnswer, moveAnswer, removePoint, type Finding } from '../src/data/tidy.ts'
import { translator } from '../src/i18n.ts'
import { datasetSchema, type Dataset } from '../src/model/types.ts'
import { advise } from '../src/stats/advice.ts'
import { dataAnalysisIds } from '../src/stats/compute.ts'
import { diagnose, redundant } from '../src/stats/diagnose.ts'
import { dataDefinition } from '../src/stats/index.ts'
import { sentence } from '../src/stats/sentence.ts'

const t = translator('pt')
const head = 'sexo;idade;curso;q1;q2;q3'
const people = (n: number, more: Record<number, string> = {}) => [head, ...Array.from({ length: n }, (_, i) => more[i] ?? `${1 + (i % 2)};${20 + ((i * 7) % 31)};${i === 9 ? 'Dirieto' : ['Direito', 'Letras', 'Medicina'][i % 3]};${1 + (i % 5)};${1 + ((i * 3) % 5)};${i === 8 ? 55 : 1 + ((i * 7 + 2) % 5)}`)].join('\n')
const read = (text: string, before?: Dataset) => {
  const tb = parseCsv(new TextEncoder().encode(text))
  const codes = guessMissingCodes(tb.columns)
  const found = inspect(tb.columns, codes)
  const [first] = stepsOf(before)
  return { tb, findings: first?.do === 'tidy' ? carry(found, first.findings, tb.columns) : found, fresh: (f: Finding[]) => tidyNew({ revision: 'r', name: 'x', rows: tb.rows, columns: tb.columns, missingCodes: codes }, f) }
}
const decide = (f: Finding): Finding =>
  f.kind === 'codes' ? { ...f, names: { 1: 'Masculino', 2: 'Feminino' } }
  : f.kind === 'odd' ? { ...f, map: { 450: 45 }, open: [] }
  : f.kind === 'category' && f.open.length ? { ...f, map: { ...f.map, Dirieto: 'Direito' }, open: [] }
  : f.kind === 'scale' && f.open.length ? moveAnswer(f, '55', 4) : f

describe('códigos com nome', () => {
  it('sexo em 1 e 2 pede os nomes, e eles vão para a coluna sem mudar os números', () => {
    const { findings, fresh } = read(people(40))
    const codes = findings.find((f) => f.kind === 'codes')!
    expect([codes.columns, asks(codes)]).toEqual([['sexo'], true])
    expect(fresh(findings).columns[0].answers).toBeUndefined()
    const d = fresh(findings.map(decide))
    expect([d.columns[0].answers, d.columns[0].values.slice(0, 2)]).toEqual([{ 1: 'Masculino', 2: 'Feminino' }, [1, 2]])
    expect(d.prepared!.some((p) => p.kind === 'named' && p.how === '1 = Masculino; 2 = Feminino')).toBe(true)
    // Base já aberta com os nomes não pergunta de novo.
    expect(inspectData(d).findings.some((f) => f.kind === 'codes')).toBe(false)
  })
  it('perguntas que só citam curso ou idade não são códigos', () => {
    for (const name of ['Satisfação com o curso', 'idade', 'q1', 'renda', 'Gosto da escola']) expect(read(people(40).replace('sexo', name)).findings.some((f) => f.kind === 'codes'), name).toBe(false)
    for (const name of ['Qual o seu sexo?', 'Gênero', 'Estado civil', 'Curso', 'Turma do aluno']) expect(read(people(40).replace('sexo', name).replace('idade;curso', 'idade;area')).findings.some((f) => f.kind === 'codes'), name).toBe(true)
  })
  it('a média de um código é avisada na janela', () => {
    const d = read(people(40)).fresh([])
    const def = dataDefinition('relate', t)
    expect(advise('relate', def.roles, { ...def.defaults, roles: { ...def.defaults.roles, columns: ['sexo', 'idade'] } }, d, t).map((a) => a.id)).toContain('codes')
  })
})

describe('planilha corrigida', () => {
  const first = () => {
    const a = read(people(40, { 4: '1;450;Letras;5;3;5' }))
    let d = a.fresh(a.findings.map(decide))
    for (const r of [{ kind: 'reverse', columns: ['q2'], min: 1, max: 5 }, { kind: 'combine', columns: ['q1', 'q2_inv', 'q3'], how: 'mean', name: 'satisfacao' }, { kind: 'keep', column: 'idade', range: [21, null] }] as const) {
      const out = prepareData(d, r as never)
      if (typeof out === 'string') throw new Error(out)
      d = out.dataset
    }
    return d
  }
  it('as decisões e as colunas criadas se refazem, com os valores novos', () => {
    const d = first()
    // O projeto guarda os passos e abre de novo com eles.
    const saved = datasetSchema.parse(JSON.parse(JSON.stringify(d)))
    const b = read(people(43, { 4: '1;450;Letras;5;3;5', 11: '2;30;Direito;5;1;5' }), saved)
    expect(b.findings.filter(asks)).toEqual([])
    const r = repeatSteps(b.fresh(b.findings), stepsOf(saved).slice(1), t)
    expect([r.done, r.lost]).toEqual([3, []])
    expect(r.dataset.columns.map((c) => c.name)).toEqual(d.columns.map((c) => c.name))
    const of = (x: Dataset, n: string) => x.columns.find((c) => c.name === n)!
    expect(of(r.dataset, 'satisfacao').values).toContain(5)
    expect(of(r.dataset, 'sexo').answers).toEqual({ 1: 'Masculino', 2: 'Feminino' })
    expect(r.dataset.columns.flatMap((c) => c.values as unknown[])).not.toContain(450)
    expect(r.dataset.prepared!.map((p) => p.kind)).toEqual(d.prepared!.map((p) => p.kind))
    // A mesma planilha dá a mesma base.
    const same = read(people(40, { 4: '1;450;Letras;5;3;5' }), saved)
    expect(repeatSteps(same.fresh(same.findings), stepsOf(saved).slice(1), t).dataset.columns).toEqual(d.columns)
  })
  it('o erro novo continua como pergunta, e a coluna que sumiu é dita', () => {
    const d = first()
    const b = read(people(40, { 4: '1;450;Letras;5;3;5', 6: '1;980;Letras;5;3;66' }).split('\n').map((l) => l.split(';').filter((_, i) => i !== 4).join(';')).join('\n'), d)
    expect(b.findings.filter(asks).map((f) => f.kind).sort()).toEqual(['odd', 'scale'])
    const r = repeatSteps(b.fresh(b.findings), stepsOf(d).slice(1), t)
    expect(r.lost.length).toBe(2)
    expect(r.done).toBe(1)
  })
  it('escala que a pessoa encurtou, manteve ou deixou à parte volta igual', () => {
    const a = read(people(40))
    const short = a.findings.map((f) => (f.kind === 'scale' ? removePoint(keepAnswer(f, '55'), 2) : f))
    const d = a.fresh(short)
    const b = read(people(40), d)
    expect(b.findings.filter((f) => f.kind === 'scale' && asks(f))).toEqual([])
    expect(b.fresh(b.findings).columns).toEqual(d.columns)
  })
  it('arrumar de novo depois de aberta também se repete', () => {
    const a = read(people(40))
    const d = a.fresh(a.findings)
    const later = tidyData(d, inspectData(d).findings.map(decide))
    const b = read(people(40), later)
    expect(repeatSteps(b.fresh(b.findings), stepsOf(later).slice(1), t).dataset.columns).toEqual(later.columns)
  })
})

describe('por que a conta parou', () => {
  const col = (name: string, values: (number | null)[], levels?: string[]) => ({ name, values, ...(levels ? { levels } : {}) })
  const x = Array.from({ length: 30 }, (_, i) => (i * 7) % 11), y = x.map((_, i) => (i * 5) % 13)
  it.each([
    ['constante', 'zeroVariance', [col('a', x), col('b', x.map(() => 3))], 'Em b, todos deram a mesma resposta'],
    ['vazia', 'tooFewRows', [col('a', x), col('b', x.map(() => null))], 'b não tem nenhuma resposta'],
    ['muitos vazios', 'tooFewRows', [col('a', x), col('b', y.map((v, i) => (i < 26 ? null : v)))], 'Só 4 de 30 pessoas responderam'],
    ['repetida', 'singular', [col('a', x), col('c', y), col('b', x.map((v) => v * 2 + 1))], 'b e a dizem a mesma coisa'],
    ['total', 'singular', [col('a', x), col('b', y), col('total', x.map((v, i) => v + y[i]))], 'total já está contida em a e b'],
    ['grupo pequeno', 'smallGroup', [col('a', x), col('g', x.map((_, i) => (i ? i % 2 : 2)), ['F', 'M', 'Outro'])], 'Outro (1)'],
  ] as const)('%s', (_n, code, used, says) => expect(diagnose(code, used as never, t)).toContain(says))
  it('sem causa nos dados, fica a explicação geral', () => {
    expect(diagnose('singular', [col('a', x), col('b', y)], t)).toBe('')
    expect(diagnose('offline', [col('b', x.map(() => 3))], t)).toBe('')
    expect(redundant([{ name: 'a', values: x }, { name: 'b', values: y }])).toBeNull()
  })
})

describe('o pedido em uma frase', () => {
  it.each(dataAnalysisIds.filter((id) => id !== 'chart'))('%s', (id) => {
    for (const lang of ['pt', 'en'] as const) {
      const d = dataDefinition(id, translator(lang))
      const methods = id === 'special' ? d.choices!.find((c) => c.key === 'method')!.options.map((x) => ({ method: x.value })) : id === 'survey' ? [{ ask: 'mean' }, { ask: 'model' }] : id === 'mapping' ? [{ map: 'many' }, { map: 'pair' }, { map: 'cases' }] : [{}]
      for (const all of [false, true]) for (const more of methods) {
        const shown = d.roles.filter((r) => !r.when || r.when({ ...d.defaults, ...more, roles: {} }))
        const roles = Object.fromEntries(shown.map((r) => [r.key, Array.from({ length: all ? Math.min(r.max, 5) : id === 'process' && r.key === 'mediators' ? 1 : r.min }, (_, i) => `${r.key}${i + 1}`)]))
        const s = sentence(id, { ...d.defaults, ...more, roles }, translator(lang))
        expect(s).toMatch(/^\p{Ll}.+\.$/u)
        expect(s).not.toMatch(/undefined| {2}|\(\)| ,|\s\.$/)
        // Toda coluna obrigatória aparece, ou pelo menos quantas são.
        for (const r of shown) if (roles[r.key].length && !r.more) expect(s.includes(`${r.key}1`) || /\d+ (?:perguntas|questions)/.test(s), `${s} sem ${r.key}`).toBe(true)
      }
    }
  })
})
