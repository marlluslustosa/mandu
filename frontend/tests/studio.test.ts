import { describe, expect, it } from 'vitest'
import { translator } from '../src/i18n.ts'
import { codeOnly, isTable, noteDocx, noteHtml, optionsOf, readNote, type Chunk } from '../src/studio/note.ts'
import { fromGithub, packagesIn, placesIn, plainError, readCommand, readIndex, resolve, upTo, withoutPlaces } from '../src/studio/code.ts'

const bytes = (s: string) => new TextEncoder().encode(s)

describe('o código que a pessoa traz', () => {
  it('acha os pacotes de que precisa, fora de comentários e textos', () => {
    expect(packagesIn(`# library(naoconta)
library(ggplot2); require("dplyr"); suppressMessages(library('tidyr', quietly = TRUE))
print("library(texto)"); x <- 'psych::alpha'
psych::alpha(d); stats::sd(1); lavaan:::interno
if (!requireNamespace("car")) install.packages(c("car", "lme4"), repos = "https://cloud.r-project.org")
pacman::p_load(janitor, "broom")`)).toEqual(['ggplot2', 'dplyr', 'tidyr', 'psych', 'lavaan', 'car', 'lme4', 'pacman', 'janitor', 'broom'])
    expect(packagesIn('library(ggplot2)\nggplot2::ggplot()')).toEqual(['ggplot2'])
    expect(packagesIn('x$library(a)$b; sqrt(2)')).toEqual(['a'])
    expect(fromGithub('devtools::install_github("a/b")')).toBe(true)
    expect(fromGithub('# install_github("a/b")')).toBe(false)
  })
  it('troca os endereços do computador pelo nome do arquivo', () => {
    const code = 'setwd("C:/Users/Ana/Tese")\nd <- read.csv("C:\\\\Users\\\\Ana\\\\dados.csv") # "C:/x"\ne <- read.csv(\'~/a b/e.csv\'); u <- "https://x.org/a.csv"; f <- "dados/f.csv"'
    expect(placesIn(code)).toEqual(['C:/Users/Ana/Tese', 'C:\\\\Users\\\\Ana\\\\dados.csv', '~/a b/e.csv'])
    expect(withoutPlaces(code)).toBe('# setwd("C:/Users/Ana/Tese")\nd <- read.csv("dados.csv") # "C:/x"\ne <- read.csv("e.csv"); u <- "https://x.org/a.csv"; f <- "dados/f.csv"')
    expect(placesIn(withoutPlaces(code))).toEqual([])
  })
  it('lê a tabela com o comando certo', () => {
    expect(readCommand('Minha tabela.csv', bytes('a,b\n1,2'))).toBe('Minha_tabela <- read.csv("Minha tabela.csv", check.names = FALSE)')
    expect(readCommand('x.csv', bytes('a;b\n1,5;2'))).toBe('x <- read.csv2("x.csv", check.names = FALSE)')
    expect(readCommand('x.csv', bytes('a;b\n1.5;2'))).toBe('x <- read.csv("x.csv", sep = ";", check.names = FALSE)')
    expect(readCommand('x.txt', bytes('a\tb\n1\t2'))).toBe('x <- read.delim("x.txt", check.names = FALSE)')
    expect(readCommand('1.csv', new Uint8Array([97, 231, 44, 98, 10]))).toBe('tabela <- read.csv("1.csv", fileEncoding = "latin1", check.names = FALSE)')
    expect(readCommand('x.sav', bytes(''))).toContain('haven::read_sav')
    expect(readCommand('foto.png', bytes(''))).toBeNull()
  })
  it('explica os erros mais comuns', () => {
    const t = translator('pt')
    expect(plainError('could not find function "ggplot"', t)).toContain('ggplot')
    expect(plainError("object 'dadoss' not found", t)).toContain('dadoss')
    expect(plainError('<text>:1:5: unexpected symbol', t)).toContain('vírgula')
    expect(plainError('algo que só o pacote sabe', t)).toBeNull()
  })
})

describe('pacotes', () => {
  const index = readIndex('Package: a\nVersion: 1.0\nDepends: R (>= 4.0), methods\nImports: b (>= 2), c,\n        d\n\nPackage: b\nVersion: 2.1\nLinkingTo: c\n\nPackage: c\nVersion: 3\nImports: a\n\nPackage: d\nVersion: 1\nImports: fora\n')
  it('lê o índice e reúne as dependências, mesmo em círculo', () => {
    expect(index.get('a')).toEqual({ version: '1.0', needs: ['b', 'c', 'd'] })
    expect(resolve(['a'], index, new Set(['b']))).toEqual({ get: ['a', 'c', 'd'], missing: ['fora'] })
    expect(resolve(['nada'], index, new Set())).toEqual({ get: [], missing: ['nada'] })
  })
})

describe('documento com texto, código e resultado', () => {
  const source = `---
title: "Notas: turma A"
author: Ana
execute:
  warning: false
---

# Começo

São \`r nrow(d)\` casos.

\`\`\`{r setup, include=FALSE}
knitr::opts_chunk$set(echo = FALSE, fig.cap = "a, b")
d <- cars
\`\`\`
\`\`\`
{r} isto é só texto
\`\`\`
\`\`\`{r}
#| label: fig-um
#| echo: true
plot(d)
\`\`\`
\`\`\`{python}
print(1)
\`\`\`
`
  const note = readNote(source)
  const chunks = note.blocks.filter((b): b is Chunk => b.kind === 'chunk')
  it('lê o cabeçalho, os blocos e as escolhas de cada um', () => {
    expect(note).toMatchObject({ title: 'Notas: turma A', author: 'Ana' })
    expect(chunks.map((c) => [c.name, c.r, c.line])).toEqual([['setup', true, 13], ['fig-um', true, 22], ['', false, 25]])
    expect(chunks[0].code.trim()).toBe('d <- cars')
    const o = optionsOf(note)
    expect(o.get(chunks[0])).toMatchObject({ include: false, echo: false, warning: false, cap: 'a, b' })
    expect(o.get(chunks[1])).toMatchObject({ include: true, echo: true, eval: true, warning: false })
    expect(source.split('\n')[chunks[1].line - 1]).toBe('plot(d)')
  })
  it('separa o código sem mudar nada de lugar', () => {
    const only = codeOnly(source)
    expect(only.length).toBe(source.length)
    expect(only.indexOf('plot(d)')).toBe(source.indexOf('plot(d)'))
    expect(only).not.toMatch(/Começo|print|isto/)
  })
  it('sai como página e como Word', async () => {
    const table = '|a | b|\n|:--|--:|\n|x & y | 1|'
    expect(isTable(table)).toBe(true)
    const made = { source, title: 'A <b>', author: 'Ana', date: '', subtitle: '', pieces: [{ kind: 'text' as const, text: `## Um\n\nTexto **forte** e *leve*.\n\n1. um\n2. dois\n\n${table}` }, { kind: 'out' as const, text: '[1] <NA>' }] }
    const html = noteHtml(made, 'pt')
    expect(html).toContain('<strong>forte</strong>')
    expect(html).toContain('[1] &#60;NA&#62;')
    expect(html).toContain('A &#60;b&#62;</h1>')
    const { unzipSync, strFromU8 } = await import('fflate')
    const xml = strFromU8(unzipSync(await noteDocx(made, 'pt', translator('pt')))['word/document.xml'])
    for (const x of ['Heading2', '<w:b/></w:rPr><w:t xml:space="preserve">forte', '2. ', '<w:tbl>', 'x &#38; y', '[1] &#60;NA&#62;']) expect(xml).toContain(x)
  })
  it('manda ao R o comando que está sendo digitado, em uma linha só', () => {
    const code = 'x <- 1\nlm(y ~ z, # nota\n   dat'
    expect(upTo(code, code.length).replace(/ +/g, ' ')).toBe('lm(y ~ z, dat')
    expect(upTo('f(1)\nmea', 8)).toBe('mea')
    expect(upTo('x # comen', 9)).toBe('')
  })
})
