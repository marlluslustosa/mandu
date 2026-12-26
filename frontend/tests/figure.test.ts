import { describe, expect, it } from 'vitest'
import { along, bounds, insideEllipse, labelStops, nameLines, pathSegment } from '../src/model/geometry.ts'
import { autoLayout } from '../src/model/layout.ts'
import type { Construct, Model } from '../src/model/types.ts'
import { brief } from '../src/report/brief.ts'
import { scatterSvg } from '../src/report/ScatterChart.tsx'

const build = (names: string[], links: [number, number][]): Model => ({
  id: 'm', name: 'Modelo', notes: [], moderations: [],
  constructs: names.map((name, i): Construct => ({ id: `c${i}`, name, mode: 'A', items: [`a${i}`, `b${i}`, `c${i}`], x: 0, y: 0, side: 'left' }) as Construct),
  paths: links.map(([a, b]) => ({ id: `${a}>${b}`, source: `c${a}`, target: `c${b}` })),
}) as unknown as Model

const names = ['Autonomia no teletrabalho', 'Apoio da liderança', 'Equilíbrio entre trabalho e vida pessoal', 'Satisfação no trabalho', 'Intenção de rotatividade']
const cases: [string, Model][] = [
  ['cadeia com atalhos', build(names, [[0, 2], [1, 2], [0, 3], [1, 3], [2, 3], [0, 4], [2, 4], [3, 4]])],
  ['três em linha', build(names.slice(0, 3), [[0, 1], [1, 2], [0, 2]])],
  ['quatro em linha', build(names.slice(0, 4), [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2]])],
]
it.each(cases)('organizar: nenhuma seta passa por trás de um constructo (%s)', async (_, m) => {
  const placed = await autoLayout(m)
  const at = new Map(placed.map((c) => [c.id, c]))
  for (const p of m.paths) {
    const s = pathSegment(at.get(p.source)!, at.get(p.target)!)
    for (const c of placed) if (c.id !== p.source && c.id !== p.target) for (let k = 0; k <= 1; k += 0.01) expect(insideEllipse(c, along(s, k)), `${p.id} × ${c.name}`).toBe(false)
  }
  for (const [i, a] of placed.entries()) for (const b of placed.slice(0, i)) {
    const [p, q] = [bounds(a), bounds(b)]
    expect(p.x >= q.x + q.w || q.x >= p.x + p.w || p.y >= q.y + q.h || q.y >= p.y + p.h, `${a.name} × ${b.name}`).toBe(true)
  }
  // Todo caminho tem lugar para o número, e a largura pedida muda a escolha sem sair da seta.
  for (const w of [52, 116]) for (const k of labelStops({ ...m, constructs: placed }, () => w).values()) expect(k).toBeGreaterThan(0.1)
})
it('nome longo do constructo em duas linhas, sem perder palavras', () => {
  expect(nameLines('Satisfação no trabalho')).toEqual(['Satisfação no trabalho'])
  expect(nameLines('Equilíbrio entre trabalho e vida pessoal').join(' ')).toBe('Equilíbrio entre trabalho e vida pessoal')
  for (const n of ['x'.repeat(60), 'Equilíbrio entre trabalho e vida pessoal na percepção de quem respondeu', 'umapalavramuitocompridamesmo e outra']) {
    expect(nameLines(n).length).toBeLessThan(3)
    for (const l of nameLines(n)) expect(l.length).toBeLessThan(26)
  }
})

it('mapa de importância: cada nome fica junto do seu ponto, e não do vizinho', () => {
  const points = [{ name: 'Autonomia no teletrabalho', x: -0.201, y: 62.2 }, { name: 'Apoio da liderança', x: -0.267, y: 58.1 }, { name: 'Equilíbrio entre trabalho e vida pessoal', x: -0.385, y: 54.8 }, { name: 'Satisfação no trabalho', x: -0.436, y: 62 }]
  const { svg } = scatterSvg({ title: '', x: 'Importância', y: 'Desempenho', points, xRange: [-0.48, 0.026], yRange: [0, 100] }, 'pt')
  const dots = [...svg.matchAll(/<circle[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])])
  points.forEach((q, i) => {
    const m = svg.match(new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)" text-anchor="(\\w+)"[^>]*>${q.name}<`))!
    const w = q.name.length * 6.1, left = Number(m[1]) - { start: 0, middle: w / 2, end: w }[m[3] as 'start']
    const gap = ([x, y]: number[]) => Math.hypot(Math.max(left - x, 0, x - left - w), y - Number(m[2]) + 4)
    const mine = gap(dots[i])
    // Longe do ponto, só com o traço que liga os dois; e nunca encostado em ponto alheio.
    if (mine > 18) expect(svg).toContain(`x1="${dots[i][0]}"`)
    for (const [k, d] of dots.entries()) if (k !== i) expect(gap(d), `${q.name} × ${points[k].name}`).toBeGreaterThan(12)
  })
})

describe('nomes compridos nos desenhos', () => {
  it('cabem no lugar que têm', () => {
    expect(brief('Confiança', 18)).toBe('Confiança')
    expect(brief('Confiança na empresa e nos produtos', 18)).toBe('Confiança na empr…')
    expect(brief('Confiança na empresa e nos produtos → Intenção de continuar usando', 40)).toBe('Confiança na empr… → Intenção de conti…')
  })
  it('no Google Forms, fica o item entre colchetes, que é o que distingue', () => {
    const question = 'Indique o quanto concorda com as frases a seguir'
    expect(brief(`${question} [O preço é justo]`, 19)).toBe('O preço é justo')
    expect(brief(`${question} [O preço é justo para mim e para todos]`, 19)).toBe('O preço é justo pa…')
    expect(brief(`1. ${question} [Preço] → 2. ${question} [Prazo]`, 60)).toBe('Preço → Prazo')
  })
  it('nenhum texto de um gráfico sai do desenho', () => {
    const long = 'Indique o seu grau de concordância com as frases a seguir, de 1 a 5 [O atendimento resolveu o meu problema na primeira tentativa]'
    const { svg, width } = scatterSvg({ title: '', x: long, y: long, points: [{ x: 1, y: 2, name: long }, { x: 3, y: 4, name: `2${long}` }], lines: [{ name: long, points: [[1, 2], [3, 4]] }], xRange: [0, 4], yRange: [0, 5] }, 'pt')
    const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1])
    expect(texts.filter((x) => x.length * 6.4 > width)).toEqual([])
  })
})
