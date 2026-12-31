import type { T } from '../i18n.ts'

/** O código sem comentários e, se pedido, sem o que está entre aspas. As posições não mudam. */
export function bare(code: string, quotes = true): string {
  let out = ''
  for (let i = 0; i < code.length;) {
    const c = code[i]
    if (c === '#') { while (i < code.length && code[i] !== '\n') { out += ' '; i++ } continue }
    if (c === '"' || c === "'" || c === '`') {
      const from = i++
      while (i < code.length && code[i] !== c) i += code[i] === '\\' ? 2 : 1
      i = Math.min(i + 1, code.length)
      const piece = code.slice(from, i)
      out += quotes && c !== '`' ? piece.replace(/[^\n]/g, ' ') : piece
      continue
    }
    out += c
    i++
  }
  return out
}

/** O comando que está sendo digitado, em uma linha só: é dele que o R tira os argumentos possíveis. */
export function upTo(code: string, at: number): string {
  const lines = code.slice(0, at).split('\n').slice(-40)
  const kept = bare(lines.join('\n'), false).split('\n')
  const blank = bare(lines.join('\n')).split('\n')
  let [deep, from] = [0, 0]
  blank.forEach((l, i) => {
    if (deep <= 0) { deep = 0; from = i }
    for (const c of l) deep += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0
  })
  // Dentro de um comentário não há o que completar.
  if (/#/.test(lines.at(-1)!) && !kept.at(-1)!.trimEnd().endsWith(lines.at(-1)!.trimEnd().slice(-1))) return ''
  return kept.slice(from).join(' ')
}

const NAME = '[A-Za-z][A-Za-z0-9.]*'
/** Já vêm com o R. */
export const BASE = new Set('base compiler datasets grDevices graphics grid methods parallel splines stats stats4 tcltk tools utils webr'.split(' '))
/** Pacotes de que o código precisa, na ordem em que aparecem. */
export function packagesIn(code: string): string[] {
  const [kept, blank] = [bare(code, false), bare(code)]
  const found = new Map<string, number>()
  const add = (name: string, at: number) => { if (!BASE.has(name) && !(found.get(name)! <= at)) found.set(name, at) }
  for (const m of kept.matchAll(new RegExp(`\\b(?:library|require|requireNamespace|loadNamespace)\\s*\\(\\s*(?:package\\s*=\\s*)?["']?(${NAME})["']?\\s*[,)]`, 'g'))) if (blank[m.index] !== ' ') add(m[1], m.index)
  for (const m of blank.matchAll(new RegExp(`(^|[^\\w.])(${NAME}):::?(?=[A-Za-z.\`])`, 'g'))) add(m[2], m.index + m[1].length)
  for (const m of kept.matchAll(/\b(?:install\.packages|p_load)\s*\(([^()]*(?:\([^()]*\))?[^()]*)\)/g)) {
    if (blank[m.index] === ' ') continue
    const inside = m[1].replace(/\b(repos|lib|type|dependencies|quiet|Ncpus)\s*=.*$/s, '')
    for (const q of inside.matchAll(new RegExp(`["'](${NAME})["']`, 'g'))) add(q[1], m.index + q.index)
    if (/p_load/.test(m[0])) for (const q of bare(inside).matchAll(new RegExp(`(^|[^\\w.])(${NAME})(?=\\s*(?:,|$))`, 'g'))) add(q[2], m.index + q.index)
  }
  return [...found].sort((a, b) => a[1] - b[1]).map(([n]) => n)
}
/** Instalação direto do GitHub ou de outro repositório: precisa compilar, e o navegador não compila. */
export const fromGithub = (code: string) => /\binstall_(github|gitlab|bitbucket|git|url|local|version)\s*\(|\bBiocManager::install\s*\(|\bpak::pkg_install\s*\(/.test(bare(code))

/** Um endereço de pasta do computador: C:/Users/…, ~/…, /home/…, /Users/… */
const PLACE = /^(?:[A-Za-z]:[\\/]|~[\\/]|\\\\|\/(?:home|Users|Volumes|media|mnt)\/)/
const leaf = (path: string) => path.split(/[\\/]+/).at(-1)!
const strings = (code: string) => {
  const kept = bare(code, false), blank = bare(code)
  const out: { from: number; to: number; value: string }[] = []
  for (const m of kept.matchAll(/"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'/g)) if (blank[m.index] === ' ') out.push({ from: m.index, to: m.index + m[0].length, value: m[1] ?? m[2] ?? '' })
  return out
}
/** Arquivos que o código busca em pastas do computador. */
export const placesIn = (code: string) => [...new Set(strings(code).map((s) => s.value).filter((v) => PLACE.test(v)))]
/** Troca cada endereço pelo nome do arquivo e desliga setwd(). */
export function withoutPlaces(code: string, seen = code): string {
  let out = code
  for (const s of strings(seen).filter((x) => PLACE.test(x.value)).reverse()) {
    const line = code.lastIndexOf('\n', s.from - 1) + 1
    const before = code.slice(line, s.from)
    out = /\bsetwd\s*\(\s*$/.test(before) ? `${out.slice(0, line)}# ${out.slice(line)}` : `${out.slice(0, s.from)}"${leaf(s.value)}"${out.slice(s.to)}`
  }
  return out
}

/** O que o erro do R quer dizer, em palavras simples; `null` quando não há o que acrescentar. */
export function plainError(message: string, t: T): string | null {
  const m = (r: RegExp) => message.match(r)
  let x: RegExpMatchArray | null
  if ((x = m(/could not find function "(.+?)"/))) return t(`O R não conhece a função ${x[1]}. Veja se o nome está certo e se falta library() do pacote dela no começo do código.`, `R does not know the function ${x[1]}. Check the spelling and whether library() for its package is missing at the top of the code.`)
  if ((x = m(/there is no package called [‘'"](.+?)[’'"]/))) return t(`O pacote ${x[1]} não está instalado. Instale em Pacotes.`, `The package ${x[1]} is not installed. Install it in Packages.`)
  if ((x = m(/object '(.+?)' not found/))) return t(`Não existe nada com o nome ${x[1]}. Rode antes a linha que o cria e confira maiúsculas e minúsculas.`, `Nothing is named ${x[1]}. First run the line that creates it, and check upper and lower case.`)
  if (m(/cannot open (the connection|file)|No such file|does not exist/)) return t('O arquivo não foi achado. Envie-o em Arquivos e use só o nome dele, sem a pasta.', 'The file was not found. Upload it in Files and use only its name, without the folder.')
  if (m(/undefined columns selected|Can't (subset|select) columns|Column .* doesn't exist/)) return t('A tabela não tem uma coluna com esse nome. Veja os nomes com names().', 'The table has no column with that name. See the names with names().')
  if (m(/unexpected end of input/)) return t('O comando está incompleto: falta fechar um parêntese, uma chave ou aspas.', 'The command is incomplete: a parenthesis, brace or quote is not closed.')
  if (m(/INCOMPLETE_STRING/)) return t('Falta fechar aspas em algum lugar.', 'A quote is not closed somewhere.')
  if (m(/unexpected (symbol|numeric constant|string constant)/)) return t('O R encontrou algo onde não esperava. Quase sempre falta uma vírgula ou um operador antes desse ponto.', 'R found something where it did not expect it. Almost always, a comma or an operator is missing before this point.')
  if (m(/unexpected|syntax error/)) return t('Há um sinal fora do lugar. Confira parênteses, vírgulas e aspas nessa linha.', 'A sign is out of place. Check the parentheses, commas and quotes on that line.')
  if (m(/non-numeric argument/)) return t('Uma conta recebeu texto no lugar de número. Veja o tipo de cada coluna com str().', 'A calculation received text instead of a number. See the type of each column with str().')
  if (m(/cannot allocate|memory/i)) return t('Faltou memória no navegador. Use menos linhas ou o R do seu computador.', 'The browser ran out of memory. Use fewer rows or the R on your computer.')
  if (m(/plot\.new has not been called/)) return t('Faz falta um gráfico aberto. Rode antes a linha do plot().', 'An open plot is missing. First run the line with plot().')
  return null
}

const safe = (file: string) => { const v = leaf(file).replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_.]+/g, '_').replace(/^[^A-Za-z]+|_+$/g, ''); return v || 'tabela' }
/** O comando que lê uma tabela enviada, conforme a extensão e o começo do arquivo. */
export function readCommand(file: string, bytes: Uint8Array): string | null {
  const kind = file.split('.').at(-1)!.toLowerCase()
  const q = JSON.stringify(file)
  if (kind === 'rds') return `${safe(file)} <- readRDS(${q})`
  if (kind === 'rda' || kind === 'rdata') return `load(${q})`
  if (kind === 'xlsx' || kind === 'xls') return `${safe(file)} <- as.data.frame(readxl::read_excel(${q}))`
  if (kind === 'sav') return `${safe(file)} <- as.data.frame(haven::read_sav(${q}))`
  if (kind === 'dta') return `${safe(file)} <- as.data.frame(haven::read_dta(${q}))`
  if (!['csv', 'txt', 'tsv', 'tab', 'dat'].includes(kind)) return null
  const head = bytes.slice(0, 65536)
  let old = false
  // Um corte no meio de uma letra acentuada não é sinal de codificação antiga.
  try { new TextDecoder('utf-8', { fatal: true }).decode(head, { stream: true }) } catch { old = true }
  const text = new TextDecoder(old ? 'latin1' : 'utf-8').decode(head)
  const lines = text.split(/\r?\n/).filter(Boolean).slice(0, 20)
  const count = (c: string) => (lines[0] ?? '').split(c).length - 1
  const extra = `${old ? ', fileEncoding = "latin1"' : text.startsWith('\ufeff') ? ', fileEncoding = "UTF-8-BOM"' : ''}, check.names = FALSE)`
  if (count(';') > count(',') && count(';') >= count('\t')) return `${safe(file)} <- ${lines.slice(1).some((l) => /\d,\d/.test(l)) ? 'read.csv2' : 'read.csv'}(${q}${lines.slice(1).some((l) => /\d,\d/.test(l)) ? '' : ', sep = ";"'}${extra}`
  if (count('\t') > count(',')) return `${safe(file)} <- read.delim(${q}${extra}`
  return kind === 'csv' || count(',') ? `${safe(file)} <- read.csv(${q}${extra}` : `${safe(file)} <- read.table(${q}, header = TRUE${extra}`
}

export interface Listed { version: string; needs: string[] }
/** O índice PACKAGES de um repositório: a versão e as dependências de cada pacote. */
export function readIndex(text: string): Map<string, Listed> {
  const out = new Map<string, Listed>()
  for (const block of text.split(/\n\s*\n/)) {
    const field = (k: string) => block.match(new RegExp(`^${k}:[ \\t]*((?:.*)(?:\\n[ \\t].*)*)`, 'm'))?.[1] ?? ''
    const name = field('Package').trim()
    if (name) out.set(name, { version: field('Version').trim(), needs: ['Depends', 'Imports', 'LinkingTo'].flatMap((k) => field(k).split(',')).map((v) => v.replace(/\(.*?\)/s, '').trim()).filter((v) => v && v !== 'R' && !BASE.has(v)) })
  }
  return out
}
/** O que baixar para estes pacotes, com as dependências, e o que não existe para o navegador. */
export function resolve(names: string[], index: Map<string, Listed>, have: Set<string>): { get: string[]; missing: string[] } {
  const [get, missing] = [new Set<string>(), new Set<string>()]
  const walk = (n: string) => {
    if (have.has(n) || get.has(n) || missing.has(n)) return
    const p = index.get(n)
    if (!p) { missing.add(n); return }
    get.add(n)
    p.needs.forEach(walk)
  }
  names.forEach(walk)
  return { get: [...get], missing: [...missing] }
}
