import { EMPTY, parseNumber, type Frame } from './import.ts'

const SUMMARY = /^(?:(?:sub)?totais|(?:sub)?total(?: geral)?|m[ée]dias?(?: geral)?|somas?|desvio[ -]?padr[ãa]o|dp|d\.p\.|erro[ -]?padr[ãa]o|medianas?|m[íi]nimo|m[áa]ximo|vari[âa]ncia|contagem|moda|n|mean|average|sum|(?:grand )?totals?|sub-?totals?|sd|std\.? ?dev\.?|standard deviation|median|min(?:imum)?|max(?:imum)?|count)\s*:?$/i
const PARTIAL = /^(?:(?:sub)?total|m[ée]dia|soma|mean|average|sum)\b/i
const NOTE = /^(?:\*|fontes?\s*:|obs(?:erva[çc][ãa]o|erva[çc][õo]es)?\s*[.:]|notas?\s*:|elaborad[oa]|elabora[çc][ãa]o|legendas?\s*:|dados da pesquisa|source\s*:|notes?\s*:|n\s*=\s*\d)/i
const isNumber = (v: string) => v !== '' && parseNumber(v) !== null
const filled = (r: string[]) => r.reduce((n, v) => n + Number(v !== ''), 0)
const join = (r: string[]) => r.filter(Boolean).join(' ')
const low = (v: string) => v.toLowerCase().replace(/\s+/g, ' ')

/** Anos em ordem, ou 1, 2, 3… em muitas colunas: são nomes, e não respostas. */
export function counting(first: string[], body: string[][]): boolean {
  const n = first.filter(Boolean).map(parseNumber)
  if (n.length < 3 || n.some((v) => v === null || !Number.isInteger(v))) return false
  const steps = new Set(n.slice(1).map((v, i) => v! - n[i]!))
  const [step] = steps
  if (steps.size !== 1 || step < 1) return false
  const years = n.every((v) => v! >= 1900 && v! <= 2100)
  if (!years && (n[0] !== 1 || step !== 1 || n.length < 8)) return false
  return !years || !body.some((r) => first.every((v, j) => { const x = parseNumber(r[j] ?? ''); return v === '' || (x !== null && x >= 1900 && x <= 2100) }))
}
/** A primeira linha já é a resposta de alguém: os valores dela voltam nas linhas de baixo. */
export function headless(first: string[], body: string[][]): boolean {
  const at = first.flatMap((v, j) => (v === '' ? [] : [j]))
  if (at.length < 2 || body.length < 4) return false
  const numeric = at.filter((j) => isNumber(first[j]) && body.filter((r) => isNumber(r[j] ?? '')).length >= body.length * 0.5)
  if (numeric.length && counting(numeric.map((j) => first[j]), [])) return false
  // “Masculino” na primeira linha e outra vez na mesma coluna é resposta, e não nome.
  const again = at.filter((j) => !isNumber(first[j]) && body.some((r) => low(r[j] ?? '') === low(first[j])))
  return again.length + numeric.length >= at.length * 0.8 || (again.length > 0 && numeric.length >= at.length * 0.5)
}
/** Cada pergunta em uma linha e cada pessoa em uma coluna. */
export function lying(rows: string[][], width: number): boolean {
  if (rows.length < 3 || width < 6) return false
  const heads = rows.map((r) => r[0] ?? '')
  if (heads.slice(1).some((v) => v === '' || isNumber(v)) || isNumber(heads[0]) || new Set(heads).size !== heads.length) return false
  const first = rows[0].slice(1).filter(Boolean)
  // Pessoas numeradas, ou anos: só as linhas de tipos diferentes resolvem.
  const numbered = counting(first, [])
  if (!first.length || (!numbered && !(new Set(first).size < first.length * 0.8 || first.filter(isNumber).length >= first.length * 0.6))) return false
  // Cada linha é toda de números ou toda de texto, e há linhas dos dois tipos.
  const share = (numbered ? rows.slice(1) : rows).map((r) => { const v = r.slice(1).filter((x) => x !== '' && !EMPTY.has(x.toLowerCase())); return v.length ? v.filter(isNumber).length / v.length : null }).filter((x) => x !== null)
  if (share.some((x) => x > 0.1 && x < 0.9)) return false
  return (share.some((x) => x <= 0.1) && share.some((x) => x >= 0.9)) || (!numbered && width - 1 > rows.length * 2 && share.every((x) => x >= 0.9))
}

/** Duas linhas de nomes: “Satisfação” em cima e “antes”, “depois” embaixo. Dá a linha de cima e os nomes já juntos. */
function double(rows: string[][], width: number): { at: number; names: string[] } | null {
  const columns = Array.from({ length: width }, (_, j) => j)
  for (let i = 0; i < Math.min(15, rows.length - 4); i++) {
    const [a, b] = [rows[i], rows[i + 1]]
    const body = rows.slice(i + 2)
    if (filled(a) < 2 || filled(b) < 2 || [...a, ...b].some(isNumber)) continue
    const has = (r: string[], j: number) => (r[j] ?? '') !== ''
    if (!columns.some((j) => has(b, j) && !has(a, j))) continue
    const full = columns.filter((j) => body.some((r) => has(r, j)))
    const under = full.filter((j) => has(b, j))
    const numeric = under.filter((j) => { const v = body.filter((r) => has(r, j)); return v.length > 2 && v.filter((r) => isNumber(r[j])).length >= v.length * 0.6 })
    if (!numeric.length || numeric.length < under.length / 2) continue
    const again = new Set(under.map((j) => low(b[j]))).size < under.length
    const split = full.some((j) => !has(b, j) && has(a, j))
    if ((!again && !split) || full.some((j) => !has(a, j) && !has(b, j))) continue
    let over = ''
    const names = columns.map((j) => {
      if (has(a, j)) over = a[j]
      if (!has(b, j)) { const own = a[j] ?? ''; over = ''; return own }
      return again && over && under.filter((k) => low(b[k]) === low(b[j])).length > 1 ? `${over} ${b[j]}` : b[j]
    })
    const own = full.map((j) => low(names[j]))
    if (new Set(own).size === own.length) return { at: i, names }
  }
  return null
}

/** Linhas de total e de média, mesmo sem nome: a conta bate com as linhas de cima. */
function summaries(body: string[][], width: number): Set<number> {
  const out = new Set<number>()
  const columns = Array.from({ length: width }, (_, j) => j)
  const numeric = columns.map((j) => { const v = body.filter((r) => (r[j] ?? '') !== ''); return v.length > 2 && v.filter((r) => isNumber(r[j])).length >= v.length * 0.6 })
  const words = columns.filter((j) => !numeric[j] && body.some((r) => (r[j] ?? '') !== ''))
  const blank = () => columns.map(() => ({ sum: 0, n: 0, low: Infinity, high: -Infinity }))
  const all = blank()
  let part = blank()
  const fits = (r: string[], of: typeof all, named: boolean): boolean => {
    for (const mean of [false, true]) {
      let [seen, good, varied] = [0, 0, 0]
      for (const j of columns) {
        if (!numeric[j] || of[j].n < 2) continue
        const x = parseNumber(r[j] ?? '')
        if (x === null) continue
        seen++
        const places = /[.,](\d+)$/.exec(r[j])?.[1].length ?? 0
        const y = mean ? of[j].sum / of[j].n : of[j].sum
        if (Math.abs(x - y) <= (mean && places ? 0.51 * 10 ** -places : 1e-9) + Math.abs(y) * 1e-9) { good++; if (of[j].low < of[j].high) varied++ }
      }
      // Sem nome, só vale a linha quase cheia: poucas respostas podem bater por acaso.
      if (varied > 1 && good >= seen * 0.8 && (named || seen >= numeric.filter(Boolean).length * 0.7)) return true
    }
    return false
  }
  body.forEach((r, i) => {
    const told = words.filter((j) => (r[j] ?? '') !== '')
    const label = told.length === 1 ? r[told[0]] : ''
    const possible = told.length <= 1 && (words.length ? told.length < words.length || SUMMARY.test(label) || PARTIAL.test(label) : i >= body.length - 4)
    const named = SUMMARY.test(label) || PARTIAL.test(label)
    if (possible && i > 1 && (fits(r, part, named) || fits(r, all, named))) { out.add(i); part = blank(); return }
    // O desvio-padrão ao lado da média que já se reconheceu.
    if (possible && out.has(i - 1) && SUMMARY.test(label)) { out.add(i); return }
    for (const j of columns) {
      const x = numeric[j] ? parseNumber(r[j] ?? '') : null
      if (x !== null) for (const s of [all[j], part[j]]) { s.sum += x; s.n++; s.low = Math.min(s.low, x); s.high = Math.max(s.high, x) }
    }
  })
  return out.size > body.length / 2 ? new Set() : out
}

export interface Cut { head: number; /** Nomes montados com duas linhas. */ names?: string[]; frame: Frame; labels?: string[]; body: string[][]; /** Colunas que não são da tabela. */ skip: Set<number> }
/** Acha o que não é resposta: título, explicações, totais, notas e tabelas soltas. `gaps` são as linhas que vinham depois de uma em branco. */
export function frameOf(rows: string[][], width: number, gaps: Set<string[]>): Cut {
  const frame: Frame = {}
  let head = 0
  const two = width > 2 ? double(rows, width) : null
  if (two) {
    head = two.at + 1
    frame.joined = true
    if (two.at) frame.above = rows.slice(0, two.at).map(join)
  } else if (width > 2) {
    const sparse = (r: string[]) => filled(r) <= Math.max(1, width * 0.4)
    const at = rows.findIndex((r) => !sparse(r))
    // Só há título se, depois dele, vier uma linha inteira de nomes diferentes.
    if (at > 0 && at <= 15 && at < rows.length - 1 && filled(rows[at]) >= width * 0.8 && new Set(rows[at].filter(Boolean)).size === filled(rows[at]) && (rows[at].every((v) => !isNumber(v)) || counting(rows[at].filter(isNumber), []))) {
      frame.above = [...new Set(rows.slice(0, at).map(join))]
      head = at
    }
  }
  let body = rows.slice(head + 1)
  let between: string[] = []
  // Arquivos colados um embaixo do outro repetem os nomes das colunas.
  const names = two?.names ?? rows[head]
  const again = body.filter((r) => filled(r) > 1 && r.filter((v, j) => v !== '' && v === names[j]).length >= filled(names) * 0.8)
  if (again.length && filled(names) > 1 && names.filter((v) => v !== '' && !isNumber(v)).length > filled(names) / 2) { between = again.map(join); body = (() => { const out = new Set(again); return body.filter((r) => !out.has(r)) })() }

  let labels: string[] | undefined
  const imports = body.findIndex((r) => r.some((v) => /^\{"ImportId"/.test(v)))
  if (imports >= 0 && imports <= 1) {
    if (imports) labels = body[0]
    body = body.slice(imports + 1)
  } else if (body.length > 3 && width > 2) {
    // Tudo é número, menos a primeira linha: ela explica as colunas.
    const columns = Array.from({ length: width }, (_, j) => j).filter((j) => body.some((r) => (r[j] ?? '') !== ''))
    const told = columns.filter((j) => body[0][j] && !EMPTY.has(body[0][j].toLowerCase()) && !isNumber(body[0][j]) && body.slice(1).every((r) => EMPTY.has((r[j] ?? '').toLowerCase()) || isNumber(r[j])) && body.slice(1).some((r) => isNumber(r[j] ?? '')))
    if (body[0].filter((v) => /^(?:ex(?:emplo)?|e\.g|example)\s*[.:]/i.test(v)).length > 1) { between.push(join(body[0])); body = body.slice(1) }
    else if (told.length > 2 && told.length >= columns.length * 0.8 && told.some((j) => body[0][j].length > 12)) { labels = body[0]; body = body.slice(1) }
  }
  if (labels || imports === 0) frame.labels = true

  let below: string[] = []
  const end = (n: number) => { below = body.slice(n).map(join).concat(below); body = body.slice(0, n) }
  // Em uma matriz de correlações, as linhas de média e desvio-padrão fazem parte dela.
  const matrix = body.filter((r) => r[0] && names.includes(r[0])).length > 1
  if (!matrix && body.length > 3) {
    if (width > 2) {
      // Fonte, observação e outro texto solto no fim.
      const loose = (r: string[]) => { const v = r.filter(Boolean); return v.length === 1 && !isNumber(v[0]) && (NOTE.test(v[0]) || gaps.has(r) || v[0].length > 60) }
      let n = body.length
      while (n > 2 && loose(body[n - 1])) n--
      if (n < body.length) end(n)
      // Depois de uma linha em branco, um bloco bem mais estreito é outra tabela.
      const usual = body.map(filled).sort((a, b) => a - b)[Math.floor(body.length / 2)]
      for (let i = body.length - 1; i > body.length / 2 && filled(body[i]) <= usual * 0.5; i--) if (gaps.has(body[i])) { end(i); break }
    }
    const sums = width > 2 ? summaries(body, width) : new Set<number>()
    const last = body.length - 1
    // O que está no fim fica embaixo; o resto estava entre as respostas.
    let tail = last
    const lead = (r: string[]) => r.find((v) => v !== '') ?? ''
    const named = (r: string[]) => SUMMARY.test(lead(r)) && r.filter(Boolean).slice(1).every(isNumber) && body.filter((x) => lead(x) === lead(r)).length === 1
    while (tail > 2 && (sums.has(tail) || named(body[tail]))) tail--
    if (tail < last) end(tail + 1)
    if (sums.size) { between = between.concat(body.filter((_, i) => sums.has(i)).map(join)); body = body.filter((_, i) => !sums.has(i)) }
  }
  if (below.length) frame.below = below
  if (between.length) frame.between = between

  // Comentários e quadros ao lado da tabela.
  const skip = new Set<number>()
  if (!matrix && body.length > 9) {
    const count = Array.from({ length: width }, (_, j) => body.reduce((n, r) => n + Number((r[j] ?? '') !== ''), 0))
    const usual = [...count].sort((a, b) => b - a)[Math.floor(width / 3)]
    for (let j = 1; j < width; j++) if ((names[j] ?? '') === '' && count[j] && count[j] <= Math.max(1, body.length * 0.03)) skip.add(j)
    const gap = Array.from({ length: width }, (_, j) => j).findIndex((j) => j > 1 && j < width - 1 && !count[j] && (names[j] ?? '') === '')
    const right = Array.from({ length: Math.max(0, width - gap - 1) }, (_, k) => gap + 1 + k)
    if (gap > 0 && right.length < gap && right.every((j) => count[j] <= usual * 0.35)) right.forEach((j) => skip.add(j))
    const beside = [...skip].sort((a, b) => a - b).flatMap((j) => (count[j] || names[j] ? [[names[j] ?? '', body.find((r) => (r[j] ?? '') !== '')?.[j] ?? ''].filter(Boolean).join(': ')] : []))
    if (beside.length) frame.beside = beside
  }
  return { head, frame, ...(two ? { names } : {}), ...(labels ? { labels } : {}), body, skip }
}
