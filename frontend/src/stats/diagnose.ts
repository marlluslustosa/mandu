import type { T } from '../i18n.ts'

/** Uma coluna usada no cálculo. Com `levels`, os valores são a posição da categoria. */
export interface Used { name: string; role?: string; levels?: string[]; values: (number | null)[] }

const list = (v: string[], t: T) => { const s = v.slice(0, 5); return v.length > 5 ? `${s.join(', ')}${t(` e mais ${v.length - 5}`, ` and ${v.length - 5} more`)}` : s.length > 1 ? `${s.slice(0, -1).join(', ')} ${t('e', 'and')} ${s.at(-1)}` : s[0] }

/** A coluna que as outras já dizem, e quais: uma repetição, uma soma. Cada coluna é comparada com as anteriores. */
export function redundant(columns: { name: string; values: number[] }[]): { name: string; by: string[] } | null {
  const basis: { q: Float64Array; names: Map<number, number> }[] = []
  const own = columns.map((c) => {
    const n = c.values.length
    const mean = c.values.reduce((a, b) => a + b, 0) / n
    const x = Float64Array.from(c.values, (v) => v - mean)
    const size = Math.sqrt(x.reduce((a, b) => a + b * b, 0))
    return { x: size ? x.map((v) => v / size) : x, size }
  })
  for (let j = 0; j < own.length; j++) {
    if (!own[j].size) continue
    const r = Float64Array.from(own[j].x)
    // Quanto de cada coluna original entra no que foi retirado.
    const names = new Map<number, number>([[j, 1]])
    for (let pass = 0; pass < 2; pass++) for (const b of basis) {
      let s = 0
      for (let i = 0; i < r.length; i++) s += r[i] * b.q[i]
      for (let i = 0; i < r.length; i++) r[i] -= s * b.q[i]
      for (const [k, w] of b.names) names.set(k, (names.get(k) ?? 0) - s * w)
    }
    const left = Math.sqrt(r.reduce((a, b) => a + b * b, 0))
    if (left < 1e-7) return { name: columns[j].name, by: [...names].filter(([k, w]) => k !== j && Math.abs(w) > 1e-6).map(([k]) => columns[k].name) }
    basis.push({ q: r.map((v) => v / left), names: new Map([...names].map(([k, w]) => [k, w / left])) })
  }
  return null
}

/** Por que a conta parou, com o nome das colunas e o que fazer. Vazio quando os dados não explicam. */
export function diagnose(code: string, used: Used[], t: T): string {
  if (!['singular', 'zeroVariance', 'tooFewRows', 'smallGroup', 'separation', 'group', 'resamples', 'inadmissible', 'unexpected'].includes(code) || !used.length) return ''
  const rows = used[0].values.length
  const full = Array.from({ length: rows }, (_, i) => i).filter((i) => used.every((c) => c.values[i] !== null && c.values[i] !== undefined))
  const same = (c: Used, at?: number[]) => { const v = at ? at.map((i) => c.values[i]) : c.values.filter((x) => x !== null); return v.length > 0 && v.every((x) => x === v[0]) }

  const empty = used.filter((c) => c.values.every((v) => v === null))
  if (empty.length) return t(`${list(empty.map((c) => c.name), t)} não ${empty.length > 1 ? 'têm' : 'tem'} nenhuma resposta. Tire da análise, ou confira a planilha.`, `${list(empty.map((c) => c.name), t)} ${empty.length > 1 ? 'have' : 'has'} no answers. Remove from the analysis, or check the spreadsheet.`)
  const still = used.filter((c) => same(c))
  if (still.length) return t(`Em ${list(still.map((c) => c.name), t)}, todos deram a mesma resposta. Sem diferença entre as pessoas, não há o que calcular. Tire ${still.length > 1 ? 'essas colunas' : 'essa coluna'} da análise.`, `In ${list(still.map((c) => c.name), t)}, everyone gave the same answer. With no difference between people, there is nothing to calculate. Remove ${still.length > 1 ? 'these columns' : 'this column'} from the analysis.`)

  // Uma coluna quase vazia derruba os casos de todas.
  const gaps = used.map((c) => ({ name: c.name, n: c.values.filter((v) => v === null).length })).sort((a, b) => b.n - a.n)
  if (full.length < Math.max(10, used.length + 2)) {
    const few = t(`Só ${full.length} de ${rows} pessoas responderam a todas as colunas escolhidas`, `Only ${full.length} of ${rows} people answered all the chosen columns`)
    return gaps[0].n > rows * 0.2
      ? t(`${few}. ${gaps[0].name} é a que tem mais respostas em branco (${gaps[0].n}). Tire essa coluna ou preencha os vazios em Preparar os dados.`, `${few}. ${gaps[0].name} has the most blank answers (${gaps[0].n}). Remove that column or fill the blanks in Prepare the data.`)
      : full.length < rows ? t(`${few}, e é pouco para esta conta. Escolha menos colunas.`, `${few}, which is too few for this calculation. Choose fewer columns.`)
        : t(`Há ${rows} pessoas, pouco para ${used.length} ${used.length === 1 ? 'coluna' : 'colunas'}. Escolha menos colunas ou colete mais respostas.`, `There are ${rows} people, too few for ${used.length} ${used.length === 1 ? 'column' : 'columns'}. Choose fewer columns or collect more answers.`)
  }
  const flat = used.filter((c) => same(c, full))
  if (flat.length) return t(`Entre as ${full.length} pessoas que responderam a tudo, ${list(flat.map((c) => c.name), t)} só ${flat.length > 1 ? 'têm' : 'tem'} uma resposta. Tire da análise, ou tire a coluna com mais respostas em branco (${gaps[0].name}).`, `Among the ${full.length} people who answered everything, ${list(flat.map((c) => c.name), t)} ${flat.length > 1 ? 'have' : 'has'} only one answer. Remove from the analysis, or remove the column with the most blank answers (${gaps[0].name}).`)

  for (const c of used) if (c.levels && c.role !== 'columns') {
    const size = c.levels.map((_, i) => full.filter((r) => c.values[r] === i).length)
    const small = c.levels.flatMap((l, i) => (size[i] < (code === 'group' ? 10 : 2) ? [`${l} (${size[i]})`] : []))
    if (small.length) return t(`Em ${c.name}, há grupos pequenos demais: ${list(small, t)}. Entre parênteses está o número de pessoas com todas as respostas. Junte grupos em Preparar os dados, ou deixe esses casos de fora.`, `In ${c.name}, some groups are too small: ${list(small, t)}. The number of people with all answers is in parentheses. Merge groups in Prepare the data, or leave these cases out.`)
  }
  if (code === 'smallGroup' || code === 'group' || code === 'zeroVariance') return ''
  const numbers = used.filter((c) => !c.levels)
  const twin = redundant(numbers.map((c) => ({ name: c.name, values: full.map((i) => c.values[i]!) })))
  if (twin) return twin.by.length < 2
    ? t(`${twin.name} e ${twin.by[0]} dizem a mesma coisa: sabendo uma, a outra fica certa. Deixe só uma delas.`, `${twin.name} and ${twin.by[0]} say the same thing: knowing one, the other is certain. Keep only one of them.`)
    : t(`${twin.name} já está contida em ${list(twin.by, t)}, como um total e as suas partes. Tire ${twin.name} ou uma das outras.`, `${twin.name} is already contained in ${list(twin.by, t)}, like a total and its parts. Remove ${twin.name} or one of the others.`)
  return ''
}
