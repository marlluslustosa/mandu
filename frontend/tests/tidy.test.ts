import { describe, expect, it } from 'vitest'
import { parseCsv } from '../src/data/import.ts'
import { inspectData, preparedNote, preparedText, tidyData } from '../src/data/prepare.ts'
import { addPoint, asks, detach, inOrder, inspect, moveAnswer, removePoint, shiftPoint, tidy, toScale, type CategoryFinding, type Finding, type ManyFinding, type NumberFinding, type OutFinding, type RepeatedFinding, type ScaleFinding } from '../src/data/tidy.ts'
import type { Column, Dataset } from '../src/model/types.ts'

const pt = (a: string) => a
const col = (name: string, values: (string | number | null)[]): Column => ({ name, kind: values.some((v) => typeof v === 'string') ? 'text' : 'number', values }) as Column
/** Repete cada resposta o número de vezes pedido. */
const many = (...x: [string | number, number][]) => x.flatMap(([a, n]) => Array<string | number>(n).fill(a))
const of = <F extends Finding>(all: Finding[], kind: F['kind']) => all.filter((f) => f.kind === kind) as F[]
const FOUR: [string, number][] = [['Discordo fortemente', 20], ['Discordo parcialmente', 25], ['Concordo parcialmente', 30], ['Concordo fortemente', 25]]
const FIVE: [string, number][] = [['Discordo totalmente', 20], ['Discordo', 25], ['Nem concordo nem discordo', 18], ['Concordo', 30], ['Concordo totalmente', 25]]
const read = (...x: [string | number, number][]) => inspect([col('p1', many(...x))])
const set = (columns: Column[]): Dataset => ({ revision: 'd1', name: 'x', rows: columns[0].values.length, columns, missingCodes: [] })

describe('escalas com respostas que não combinam', () => {
  it('erro de digitação não muda a escala e vem com sugestão', () => {
    const [s] = of<ScaleFinding>(read(...FOUR, ['Concordo parcialmemte', 2]), 'scale')
    expect(s.slots).toEqual(FOUR.map(([a]) => [a]))
    expect(s.open).toEqual([{ answer: 'Concordo parcialmemte', count: 2, like: 'Concordo parcialmente' }])
    expect(asks(s)).toBe(true)
    const done = moveAnswer(s, 'Concordo parcialmemte', 2)
    expect(asks(done)).toBe(false)
    expect(tidy([col('p1', many(...FOUR, ['Concordo parcialmemte', 2]))], [done]).columns[0].values.slice(-2)).toEqual([3, 3])
  })
  it('grau sem par, dado por quase ninguém, fica para a pessoa decidir', () => {
    const [s] = of<ScaleFinding>(read(...FOUR, ['Concordo', 1]), 'scale')
    expect(s.slots).toHaveLength(4)
    expect(s.open).toEqual([{ answer: 'Concordo', count: 1, near: ['Concordo parcialmente', 'Concordo fortemente'] }])
  })
  it('número solto entre palavras não derruba a escala', () => {
    const [s] = of<ScaleFinding>(read(...FOUR, ['5', 1]), 'scale')
    expect([s.slots.length, s.open.map((d) => d.answer)]).toEqual([4, ['5']])
  })
  it('o contrário de uma resposta não é erro de digitação', () => {
    const [s] = of<ScaleFinding>(read(['Muito insatisfeito', 1], ['Insatisfeito', 1], ['Neutro', 20], ['Satisfeito', 30], ['Muito satisfeito', 30]), 'scale')
    expect([s.slots.length, s.open]).toEqual([5, []])
  })
  it('“não sei” fica em branco sem perguntar', () => {
    const [s] = of<ScaleFinding>(read(...FIVE, ['Não sei', 3]), 'scale')
    expect([s.slots.length, s.blank, s.open]).toEqual([5, ['Não sei'], []])
  })
  it('sem decisão, a resposta fica em branco e isso vai para o registro', () => {
    const c = [col('p1', many(...FOUR, ['Concordo parcialmemte', 2]))]
    const r = tidy(c, inspect(c))
    expect(r.columns[0].values.slice(-2)).toEqual([null, null])
    expect(preparedText(r.prepared[0], pt)).toContain('Concordo parcialmemte → em branco')
  })
})

describe('tirar, juntar e mover pontos', () => {
  const c = [col('p1', many(...FIVE)), col('p2', many(...FIVE))]
  const [s] = of<ScaleFinding>(inspect(c), 'scale')
  it('sem o meio, os outros se numeram de novo e o meio fica em branco', () => {
    const four = removePoint(s, 2)
    expect(four.slots.map((x) => x[0])).toEqual(['Discordo totalmente', 'Discordo', 'Concordo', 'Concordo totalmente'])
    const r = tidy(c, [four])
    expect([...new Set<unknown>(r.columns[0].values)]).toEqual([1, 2, null, 3, 4])
    expect(r.columns[0].values.filter((v) => v === null)).toHaveLength(18)
    expect(preparedText(r.prepared[0], pt)).toContain('Nem concordo nem discordo → em branco')
  })
  it('vale também para quem já veio em números', () => {
    const n = [1, 2, 3].map((i) => col(`q${i}`, many([1, 5], [2, 8], [3, 6], [4, 9], [5, 7])))
    const [f] = of<ScaleFinding>(inspect(n), 'scale')
    expect([f.numeric, f.columns.length, asks(f)]).toEqual([true, 3, false])
    expect(tidy(n, [f]).prepared).toEqual([])
    const r = tidy(n, [removePoint(f, 2)])
    expect([...new Set<unknown>(r.columns[0].values)]).toEqual([1, 2, null, 3, 4])
    expect(r.prepared[0]).toMatchObject({ kind: 'rescale', how: expect.stringContaining('5 → 4') })
  })
  it('junta dois pontos, abre um vazio e troca a ordem', () => {
    const joined = removePoint(moveAnswer(s, 'Concordo', 4), 3)
    expect(tidy(c, [joined]).columns[0].values.at(-1)).toBe(4)
    expect(tidy(c, [joined]).columns[0].values.filter((v) => v === 4)).toHaveLength(55)
    expect(tidy(c, [addPoint(s, 2)]).columns[0].values.at(-1)).toBe(6)
    expect(shiftPoint(s, 0, 1).slots[0]).toEqual(['Discordo'])
  })
  it('uma coluna pode ser tratada à parte', () => {
    const all = detach([s], s, 'p2', c) as ScaleFinding[]
    expect(all.map((f) => f.columns)).toEqual([['p1'], ['p2']])
    expect(all[1].counts.Discordo).toBe(25)
  })
  it('sem a coluna do meio, ninguém é inventado: 4 respostas simétricas viram 4 pontos', () => {
    const [f] = of<ScaleFinding>(read(...FIVE.filter(([a]) => !a.startsWith('Nem'))), 'scale')
    expect(f.slots.filter((x) => x.length)).toHaveLength(4)
  })
})

describe('limpeza', () => {
  it('unidades, moeda e número por extenso', () => {
    const c = [
      col('Idade', many(['25 anos', 6], ['31', 6], ['42 anos', 6], ['cinco', 1])), col('Renda', many(['R$ 1.200,50', 6], ['R$ 3.000', 6], ['R$ 950,00', 7])), col('Desconto', many(['10%', 9], ['12,5%', 10])),
    ]
    const f = inspect(c)
    const age = of<NumberFinding>(f, 'number').find((x) => x.columns[0] === 'Idade')!
    expect(age.open).toEqual([{ answer: 'cinco', count: 1, like: '5' }])
    const r = tidy(c, f)
    expect(r.columns.map((x) => x.values[0])).toEqual([25, 1200.5, 10])
    expect(r.columns[1].values[7]).toBe(3000)
  })
  it('dezenas por extenso', () => {
    const [f] = of<NumberFinding>(read(['25', 10], ['30', 10], ['41', 9], ['trinta e um', 1], ['quarenta anos', 1]), 'number')
    expect(f.open.map((d) => d.like)).toEqual(['31', '40'])
  })
  it('meses entre anos não vira número sozinho', () => {
    const [f] = of<NumberFinding>(read(['25 anos', 10], ['30 anos', 10], ['41 anos', 9], ['6 meses', 1]), 'number')
    expect(f.open.map((d) => d.answer)).toEqual(['6 meses'])
  })
  it('“1.200” é pergunta, e só vira mil se a pessoa disser', () => {
    const t = parseCsv(new TextEncoder().encode('id;renda\n1;1.200\n2;3.500\n3;800\n'))
    expect(t.thousands).toEqual(['renda'])
    const f = inspect(t.columns, [], t.thousands)
    const [x] = f.filter((y) => y.kind === 'thousand')
    expect(asks(x)).toBe(true)
    expect(tidy(t.columns, f).columns[1].values).toEqual([1.2, 3.5, 800])
    expect(tidy(t.columns, [{ ...x, on: true } as Finding]).columns[1].values).toEqual([1200, 3500, 800])
  })
  it('número com ponto fixo de três casas não é tomado por milhar quando há zero à esquerda', () => {
    expect(parseCsv(new TextEncoder().encode('id;carga\n1;0.812\n2;1.200\n')).thousands).toBeUndefined()
  })
  it('junta grafias da mesma categoria e pergunta sobre as parecidas', () => {
    const c = [col('Curso', many(['Administração', 12], ['administracao', 3], ['Direito', 14], ['Dirieto', 1], ['Medicina', 9]))]
    const [f] = of<CategoryFinding>(inspect(c), 'category')
    expect(f.map).toEqual({ administracao: 'Administração' })
    expect(f.open).toEqual([{ answer: 'Dirieto', count: 1, like: 'Direito' }])
    expect(new Set<unknown>(tidy(c, [f]).columns[0].values).size).toBe(4)
    expect(toScale(f).slots).toHaveLength(4)
  })
  it('turmas numeradas não são erro de digitação', () => {
    expect(of<CategoryFinding>(read(['Turma 1', 30], ['Turma 2', 1], ['Turma 3', 20]), 'category')[0].open).toEqual([])
  })
  it('faixas de idade e escolaridade saem em ordem, e continuam categorias até a pessoa pedir', () => {
    expect(inOrder(['26 a 35 anos', 'Acima de 50 anos', 'Até 25 anos', '36 a 50 anos'])).toEqual(['Até 25 anos', '26 a 35 anos', '36 a 50 anos', 'Acima de 50 anos'])
    expect(inOrder(['De R$ 1.000 a R$ 3.000', 'Até R$ 1.000', 'Mais de R$ 3.000'])).toEqual(['Até R$ 1.000', 'De R$ 1.000 a R$ 3.000', 'Mais de R$ 3.000'])
    expect(inOrder(['Superior completo', 'Ensino médio', 'Mestrado', 'Fundamental'])).toEqual(['Fundamental', 'Ensino médio', 'Superior completo', 'Mestrado'])
    expect(inOrder(['São Paulo', 'Ceará', 'Bahia'])).toBeNull()
    const c = [col('faixa', many(['18-25', 10], ['26-35', 10], ['36+', 10]))]
    const [f] = of<ScaleFinding>(inspect(c), 'scale')
    expect([f.as, tidy(c, [f]).columns[0].values[0], tidy(c, [{ ...f, as: 'numbers' }]).columns[0].values.at(-1)]).toEqual(['words', '18-25', 3])
  })
  it('separa várias respostas na mesma célula em colunas de 0 e 1', () => {
    const c = [col('Redes', many(['Instagram, Facebook', 5], ['Instagram', 6], ['TikTok, Instagram', 4], ['Facebook', 3], ['TikTok', 2]))]
    const f = inspect(c)
    expect(of<ManyFinding>(f, 'many')[0].options).toEqual([['Instagram', 15], ['Facebook', 8], ['TikTok', 6]])
    const r = tidy(c, f)
    expect(r.columns.map((x) => x.name)).toEqual(['Redes', 'Redes: Instagram', 'Redes: Facebook', 'Redes: TikTok'])
    expect(r.columns[1].values.reduce<number>((a, b) => a + Number(b), 0)).toBe(15)
  })
  it('texto livre com vírgulas continua texto', () => {
    const c = [col('Opinião', Array.from({ length: 30 }, (_, i) => `Gostei do item ${i}, mas o preço ${i * 3} é alto, e demora`))]
    expect(inspect(c).map((f) => f.kind)).toEqual(['text'])
  })
  it('e-mail e data de envio ficam fora, e e-mail repetido é pergunta', () => {
    const c = [col('Carimbo de data/hora', Array.from({ length: 12 }, (_, i) => `2026-05-0${1 + (i % 9)} 10:0${i % 10}`)), col('E-mail', Array.from({ length: 12 }, (_, i) => `p${i === 11 ? 0 : i}@x.com`)), col('nota', Array.from({ length: 12 }, (_, i) => i * 7))]
    const f = inspect(c)
    expect(of<OutFinding>(f, 'out')[0].columns).toEqual(['Carimbo de data/hora', 'E-mail'])
    const [again] = of<RepeatedFinding>(f, 'repeated')
    expect([again.rows, asks(again)]).toEqual([[11], true])
    expect(tidy(c, f).columns.map((x) => x.name)).toEqual(['nota'])
    expect(tidy(c, f).away).toEqual([])
    expect(tidy(c, [{ ...again, on: true }]).away).toEqual([11])
  })
  it('linhas iguais em pesquisa comprida são só aviso; quem marca tudo igual não conta', () => {
    const c = Array.from({ length: 10 }, (_, j) => col(`q${j}`, [...Array.from({ length: 18 }, (_, i) => 1 + ((i * i * (j + 3) + i * j * j + j) % 11)), 3, 3]))
    c.forEach((x) => { (x.values as number[])[1] = x.values[0] as number })
    const found = of<RepeatedFinding>(inspect(c), 'repeated')
    expect(found.map((f) => [f.rows.includes(1), f.rows.includes(19), asks(f)])).toEqual([[true, false, false]])
  })
  it('valor estranho entre números é pergunta e fica como está até a pessoa decidir', () => {
    const c = [1, 2, 3].map((i) => col(`q${i}`, many([1, 10], [2, 12], [3, 9], [4, 10], [5, 9], ...(i === 1 ? [[77, 1] as [number, number]] : []))))
    const f = inspect(c)
    expect(of<ScaleFinding>(f, 'scale')[0].open).toEqual([{ answer: '77', count: 1 }])
    expect(tidy(c, f).columns[0].values.at(-1)).toBe(77)
    expect(of<ScaleFinding>(inspect(c, [77]), 'scale')[0].open).toEqual([])
  })
})

describe('em volta da tabela', () => {
  const csv = (s: string) => parseCsv(new TextEncoder().encode(s))
  it('título em cima e total embaixo ficam de fora', () => {
    const t = csv('Pesquisa de satisfação 2026;;\n;;\nid;nota;idade\n1;5;20\n2;4;30\n3;3;41\n4;4;22\nTotal;16;113\n')
    expect([t.columns.map((c) => c.name), t.rows, t.frame]).toEqual([['id', 'nota', 'idade'], 4, { above: ['Pesquisa de satisfação 2026'], below: ['Total 16 113'] }])
  })
  it('o texto das perguntas do Qualtrics vira rótulo', () => {
    const t = csv('Q1,Q2,Q3\nGosto do serviço,Voltaria,Indicaria\n"{""ImportId"":""QID1""}","{""ImportId"":""QID2""}","{""ImportId"":""QID3""}"\n1,2,3\n4,5,1\n')
    expect([t.rows, t.columns[0]]).toEqual([2, { name: 'Q1', kind: 'number', values: [1, 4], label: 'Gosto do serviço' }])
  })
  it('tabela limpa não muda', () => {
    expect(csv('a;b;c\n1;x;2\n3;y;4\n5;z;6\n').frame).toBeUndefined()
    expect(csv('curso;nota;idade\nTotal;1;20\nDireito;2;30\nLetras;3;40\nLetras;3;41\n').rows).toBe(4)
  })
})

describe('base já aberta', () => {
  it('arruma também quem está fora do cálculo, sem tocar no original', () => {
    const d = set([col('p1', many(...FIVE))])
    const out = { ...d, rows: d.rows - 1, columns: [{ ...d.columns[0], values: d.columns[0].values.slice(1) } as Column], excluded: undefined }
    const { findings } = inspectData(out)
    const next = tidyData(out, findings)
    expect([next.columns[0].kind, next.columns[0].values[0], out.columns[0].kind]).toEqual(['number', 1, 'text'])
    expect(next.revision.startsWith('d1~')).toBe(true)
    expect(tidyData(next, inspectData(next).findings)).toBe(next)
    expect(preparedNote(next, pt)).toMatch(/^# Preparo feito no Mandu.*\n# - .+\n/)
  })
})
