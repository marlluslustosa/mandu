import type { T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { answersOf, levelsOf, shownLevels, valuesOf } from './columns.ts'
import type { RareMethod } from './rare.compute.ts'
import type { DataOptions } from './types.ts'

/** O que a janela diz antes de calcular: o que vai ser feito, ou por que não dá. */
export function rarePlan(o: DataOptions, d: Dataset, t: T): { text: string; blocked?: boolean } | null {
  const method = o.method as RareMethod
  const column = (name?: string) => d.columns.find((c) => c.name === name)
  const values = (name?: string) => { const c = column(name); return c ? valuesOf(d, c) : [] }
  const many = (name?: string) => { const c = column(name); return c ? levelsOf(d, c) : [] }
  const no = (pt: string, en: string) => ({ text: t(pt, en), blocked: true })
  const name = o.roles.outcome?.[0]
  const c = column(name)
  if (!name || !c) return null
  const text = c.kind === 'text'
  const y = values(name)
  const numbers = y.filter((v): v is number => typeof v === 'number')
  const two = many(name).length === 2
  const [low, high] = [numbers.reduce((a, v) => Math.min(a, v), Infinity), numbers.reduce((a, v) => Math.max(a, v), -Infinity)]
  const notNumber = () => no(`${name} está em palavras, e aqui o resultado precisa ser um número.`, `${name} is in words, and here the outcome must be a number.`)
  const group = o.roles.group?.[0]
  const sets = () => { const m = new Map<string, (number | string)[]>(); values(group).forEach((g, r) => { const v = y[r]; if (g === null || v === null) return; const k = String(g); m.set(k, [...(m.get(k) ?? []), v]) }); return m }

  if (method === 'mixed') {
    if (!two && (text || numbers.some((v) => v < 0 || !Number.isInteger(v)))) return no(`${name} precisa ter duas respostas, como sim e não, ou ser uma contagem. Para uma nota ou medida, use “O grupo pesa no resultado?”.`, `${name} must have two answers, such as yes and no, or be a count. For a score or measure, use “Does the group weigh on the outcome?”.`)
    if (!group) return null
    const k = many(group).length
    return { text: (two ? t(`${k} grupos de ${group}. O resultado tem duas respostas: será usada a regressão logística.`, `${k} groups of ${group}. The outcome has two answers: logistic regression will be used.`) : t(`${k} grupos de ${group}. O resultado é uma contagem: será usado o modelo de Poisson.`, `${k} groups of ${group}. The outcome is a count: the Poisson model will be used.`)) + (k < 20 ? t(' São poucos grupos: leia o resultado com cautela.', ' These are few groups: read the result with caution.') : '') }
  }
  if (method === 'matched') {
    if (!two) return no(`${name} tem ${many(name).length} respostas diferentes, e aqui são precisas duas, como sim e não.`, `${name} has ${many(name).length} different answers, and two are needed here, such as yes and no.`)
    if (!group) return null
    const all = [...sets().values()]
    const useful = all.filter((v) => new Set(v).size > 1).length
    return useful < 3 ? no(`Em quase todos os conjuntos de ${group}, ${name} é igual para todos: não há o que comparar.`, `In almost all sets of ${group}, ${name} is the same for everyone: there is nothing to compare.`)
      : { text: t(`${useful} de ${all.length} conjuntos de ${group} têm as duas respostas e entram na conta. Será explicado “${answersOf(c)?.[many(name)[1]] ?? shownLevels(d, c)[1]}”.`, `${useful} of ${all.length} sets of ${group} have both answers and enter the calculation. “${answersOf(c)?.[many(name)[1]] ?? shownLevels(d, c)[1]}” will be explained.`) }
  }
  if (text) return notNumber()
  if (method === 'zeros') {
    if (numbers.some((v) => v < 0 || !Number.isInteger(v))) return no(`${name} não é uma contagem: há números negativos ou com vírgula.`, `${name} is not a count: there are negative or decimal numbers.`)
    const none = numbers.filter((v) => !v).length
    if (!none) return no(`${name} não tem nenhum zero. Use a regressão comum, que já sabe contar.`, `${name} has no zeros. Use the ordinary regression, which already knows how to count.`)
    return { text: t(`${none} de ${numbers.length} casos têm zero (${Math.round((100 * none) / numbers.length)}%). O relatório compara com a contagem comum.`, `${none} of ${numbers.length} cases have zero (${Math.round((100 * none) / numbers.length)}%). The report compares with the ordinary count.`) }
  }
  if (method === 'share') {
    if (low < 0 || high > 100) return no(`${name} vai de ${low} a ${high}. Uma proporção vai de 0 a 1, ou de 0 a 100.`, `${name} goes from ${low} to ${high}. A proportion goes from 0 to 1, or from 0 to 100.`)
    return high > 1 ? { text: t(`${name} vai até ${high}: será lida como porcentagem, de 0 a 100.`, `${name} goes up to ${high}: it will be read as a percentage, from 0 to 100.`) } : { text: t(`${name} será lida como proporção, de 0 a 1.`, `${name} will be read as a proportion, from 0 to 1.`) }
  }
  if (method === 'positive') return low <= 0 ? no(`${name} tem valores iguais a zero ou negativos, e aqui todos precisam ser maiores que zero.`, `${name} has values equal to zero or negative, and here all must be above zero.`) : null
  if (method === 'dynamic') {
    const when = o.roles.moment?.[0]
    if (!group || !when) return null
    const moments = many(when).length
    if (moments < 3) return no(`${when} tem ${moments} momentos. São precisos 3 ou mais.`, `${when} has ${moments} moments. 3 or more are needed.`)
    if (moments > 40) return no(`${when} tem ${moments} momentos, e aqui cabem 40. Este método é para poucos momentos e muitas unidades.`, `${when} has ${moments} moments, and 40 fit here. This method is for few moments and many units.`)
    const [a, b] = [values(group), values(when)]
    const seen = new Set<string>()
    const twice = a.findIndex((v, r) => { if (v === null || b[r] === null) return false; const key = `${v}|${b[r]}`; if (seen.has(key)) return true; seen.add(key); return false })
    if (twice >= 0) return no(`Em ${group}, “${a[twice]}” aparece mais de uma vez em ${when} ${b[twice]}. Aqui cada um tem uma linha por momento.`, `In ${group}, “${a[twice]}” appears more than once in ${when} ${b[twice]}. Here each one has one row per moment.`)
    return { text: t(`${many(group).length} unidades de ${group}, em ${moments} momentos. O valor anterior de ${name} entra sozinho na conta.`, `${many(group).length} units of ${group}, in ${moments} moments. The previous value of ${name} enters the calculation by itself.`) }
  }
  const running = o.roles.running?.[0]
  if (!running) return null
  const cut = Number(o.cut ?? 0)
  const x = values(running).filter((v): v is number => typeof v === 'number')
  const [below, above] = [x.filter((v) => v < cut).length, x.filter((v) => v >= cut).length]
  const got = o.roles.treated?.[0]
  if (got && many(got).length !== 2) return no(`${got} precisa ter duas respostas: recebeu ou não.`, `${got} must have two answers: received or not.`)
  if (below < 10 || above < 10) return no(`Com o corte em ${cut}, ficam ${below} casos abaixo e ${above} acima. ${running} vai de ${x.reduce((a, v) => Math.min(a, v), Infinity)} a ${x.reduce((a, v) => Math.max(a, v), -Infinity)}: confira o corte.`, `With the cutoff at ${cut}, there are ${below} cases below and ${above} above. ${running} goes from ${x.reduce((a, v) => Math.min(a, v), Infinity)} to ${x.reduce((a, v) => Math.max(a, v), -Infinity)}: check the cutoff.`)
  return { text: t(`${below} casos abaixo de ${cut} e ${above} acima ou em cima dele.`, `${below} cases below ${cut} and ${above} at or above it.`) }
}
