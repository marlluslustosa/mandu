import { describe, expect, it } from 'vitest'
import { flat, marked } from '../src/document/blocks.ts'
import { inSentence, parenthesis, references, screenCite, sortRefs, type Reference, type RefKey, withoutLoneLetters } from '../src/report/references.ts'
import { groupBy } from './report.ts'

describe('citações', () => {
  it('tela, parênteses e frase', () => {
    expect(screenCite('hair2021', '77')).toBe('Hair et al. (2021, p.\u00a077)')
    expect(screenCite('fornell1981')).toBe('Fornell & Larcker (1981)')
    expect(parenthesis([['fornell1981'], ['hair2021', '78']])).toBe('(Fornell; Larcker, 1981; Hair _et al._, 2021, p.\u00a078)')
    expect(inSentence('zhao2010', 'pt')).toBe('Zhao, Lynch e Chen (2010)')
    expect(inSentence('zhao2010', 'en')).toBe('Zhao, Lynch and Chen (2010)')
  })
  it('lista em ordem alfabética, sem repetição e com destaque fechado', () => {
    expect(sortRefs(['zhao2010', 'chin1998', 'zhao2010', 'hair2022', 'fornell1981'])).toEqual(['chin1998', 'fornell1981', 'hair2022', 'zhao2010'])
    for (const k of Object.keys(references) as RefKey[]) {
      const { full, names, year } = references[k]
      expect(full.split('**'), k).toHaveLength(3)
      expect(full.toUpperCase().startsWith(names[0].toUpperCase()), k).toBe(true)
      expect(full, k).toContain(String(year))
    }
  })
})

describe('o texto da referência no documento', () => {
  it('sai como foi cadastrado, com o sublinhado do DOI e só o título em destaque', () => {
    for (const k of Object.keys(references) as RefKey[]) {
      const { full, link } = references[k]
      const text = marked(full)
      expect(flat(text), k).toBe(full.replaceAll('**', ''))
      expect(text.filter((x) => x.italic), k).toEqual([])
      expect(text.filter((x) => x.bold), k).toHaveLength(1)
      const doi = full.match(/DOI: (\S+)\.$/)?.[1]
      if (doi) expect(decodeURI(link!), k).toBe(`https://doi.org/${doi}`)
    }
  })
})

describe('duas obras do mesmo autor e ano', () => {
  it('têm letras diferentes, também na referência completa', () => {
    const groups = groupBy(Object.values(references) as Reference[], (r) => `${r.names.length > 3 ? r.names[0] : r.names.join()} ${r.year}`).filter((g) => g.length > 1)
    for (const g of groups) {
      expect(new Set(g.map((r) => r.letter)).size, g[0].full).toBe(g.length)
      for (const r of g) expect(r.full).toContain(`${r.year}${r.letter}.`)
    }
  })
  const body = [{ kind: 'p', text: [{ text: 'Dijkstra e Henseler (2015b, p. 3) e (Dijkstra; Henseler, 2015a)' }] }]
  it('a letra do ano só fica quando as duas são citadas', () => {
    expect(withoutLoneLetters(body, ['dijkstra2015', 'dijkstra2015a'])).toEqual(body)
    expect(withoutLoneLetters([{ text: 'Dijkstra e Henseler (2015b)' }], ['dijkstra2015', 'hair2021'])).toEqual([{ text: 'Dijkstra e Henseler (2015)' }])
  })
})
