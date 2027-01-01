import { quote } from '../../audit/phrases.ts'
import type { Dataset, Prepared } from '../../model/types.ts'
import type { Results } from '../../state/analysis.ts'
import type { Project } from '../../state/project.ts'
import type { Kit } from './kit.ts'

/** O preparo que decide quem fica na análise; o outro mexe nas respostas. */
const CASES = new Set(['keep', 'drop', 'restore'])

/** O que refaz a tabela inteira sempre conta. */
const TABLE = new Set(['join', 'append', 'long', 'wide'])

/** Só o preparo que chegou aos resultados: uma coluna criada e nunca usada não entra no relatório. */
export function withUsedPreparation(project: Project, results: Results): Project {
  const { dataset } = project
  if (!dataset?.prepared?.length) return project
  const names = new Set(dataset.columns.map((c) => c.name))
  const used = new Set<string>()
  const collect = (v: unknown): void => {
    if (typeof v === 'string') { if (names.has(v)) used.add(v) }
    else if (v && typeof v === 'object' && !ArrayBuffer.isView(v) && !(v instanceof Map) && !(v instanceof Set)) for (const x of Object.values(v)) collect(x)
  }
  if (results.estimate) collect([project.models.find((m) => m.id === project.activeModel)?.constructs.map((c) => c.items), project.settings.weights])
  collect([project.dataRuns?.map((r) => r.options), results.analyses])
  // De trás para a frente: a média usada na análise pode vir de um item invertido antes.
  const prepared = [...dataset.prepared].reverse().filter((p) => {
    if (CASES.has(p.kind) || TABLE.has(p.kind)) return true
    if (!(p.made.length ? p.made : (p.from ?? [])).some((x) => used.has(x))) return false
    p.from?.forEach((x) => used.add(x))
    return true
  }).reverse()
  return { ...project, dataset: { ...dataset, prepared } }
}

/** Os indicadores do modelo tiveram respostas em branco preenchidas antes do cálculo. */
export const imputed = (dataset: Dataset, items: Set<string>): boolean => !!dataset.prepared?.some((p) => p.kind === 'fill' && p.from?.some((x) => items.has(x)))

/** O que foi feito com os dados antes da análise, uma frase por procedimento. */
export function preparation(k: Kit, dataset: Dataset): string[] {
  const { t, n, s, list, count, ref } = k
  /** “1 → Masculino; 9 → ” vira “1 = Masculino”, e o 9 fica entre os tratados como ausentes. */
  const equal = (how: string): string => {
    const pairs = how.split('; ').map((x) => x.split(' → '))
    const blank = pairs.filter(([, to]) => !to).map(([from]) => quote(from))
    return [pairs.filter(([, to]) => to).map((x) => x.join(' = ')).join('; '), blank.length ? t(`${list(blank)} como ${s(blank.length, 'valor ausente', 'valores ausentes')}`, `${list(blank)} as ${s(blank.length, 'a missing value', 'missing values')}`) : ''].filter(Boolean).join('; ')
  }
  const some = (v: string[]) => (v.length > 8 ? count(v.length, t('variável', 'variable'), t('variáveis', 'variables')) : list(v))
  const cases = dataset.prepared?.filter((p) => CASES.has(p.kind)) ?? []
  const out = dataset.excluded?.cases.length ?? 0
  /** O critério de exclusão, se os casos não voltaram depois. */
  const criteria = cases.slice(cases.map((p) => p.kind).lastIndexOf('restore') + 1).map(({ kind, from = [], how = '' }) => {
    const rows = how.split(', ')
    if (kind === 'drop') return t(`${s(rows.length, 'linha', 'linhas')} ${list(rows)} da base`, `${s(rows.length, 'row', 'rows')} ${list(rows)} of the data set`)
    const range = /^(\S*) ?… ?(\S*)$/.exec(how)
    const kept = !range ? t(`com ${from[0]} igual a ${list(how.split('; '))}`, `with ${from[0]} equal to ${list(how.split('; '))}`)
      : range[1] && range[2] ? t(`com ${from[0]} de ${range[1]} a ${range[2]}`, `with ${from[0]} from ${range[1]} to ${range[2]}`)
      : range[1] ? t(`com ${from[0]} a partir de ${range[1]}`, `with ${from[0]} of at least ${range[1]}`) : t(`com ${from[0]} até ${range[2]}`, `with ${from[0]} up to ${range[2]}`)
    return t(`permanência dos casos ${kept}`, `retention of the cases ${kept}`)
  })
  const told = (p: Prepared): string => {
    const { from = [], how = '', made, kind } = p
    switch (kind) {
      case 'numbers': return t(`As respostas de ${some(from)}, registradas em palavras, foram convertidas em números (${equal(how)}).`, `The answers to ${some(from)}, recorded in words, were converted into numbers (${equal(how)}).`)
      case 'reverse': {
        const [low, high] = how.split(';')
        return t(`A escala de ${some(from)}, de ${low} a ${high}, foi invertida e originou ${some(made)}.`, `The scale of ${some(from)}, from ${low} to ${high}, was reversed and gave rise to ${some(made)}.`)
      }
      case 'combine': return how === 'sum'
        ? t(`A variável ${made[0]} corresponde à soma de ${list(from)}, calculada para os casos com todas as respostas.`, `The variable ${made[0]} is the sum of ${list(from)}, computed for the cases with all the answers.`)
        : t(`A variável ${made[0]} corresponde à média de ${list(from)}, calculada para os casos com ao menos metade das respostas.`, `The variable ${made[0]} is the mean of ${list(from)}, computed for the cases with at least half of the answers.`)
      case 'formula': return t(`A variável ${made[0]} foi calculada pela fórmula ${how}.`, `The variable ${made[0]} was computed with the formula ${how}.`)
      case 'recode': return t(`A variável ${made[0]} resulta da recodificação de ${from[0]} (${equal(how)}).`, `The variable ${made[0]} results from recoding ${from[0]} (${equal(how)}).`)
      case 'cut': return t(`A variável ${made[0]} resulta da divisão de ${from[0]} em faixas, com limites em ${list(how.split('; '))}.`, `The variable ${made[0]} results from splitting ${from[0]} into ranges, with limits at ${list(how.split('; '))}.`)
      case 'fill': return `${s(p.count, t('Um valor ausente', 'One missing value'), t(`${n(p.count)} valores ausentes`, `${n(p.count)} missing values`))} ${t(`em ${some(from)} ${s(p.count, 'foi substituído', 'foram substituídos')}`, `in ${some(from)} ${s(p.count, 'was', 'were')} replaced`)} ${how === 'mean' ? t('pela média da variável', 'with the mean of the variable') : t('pelo valor esperado segundo as demais respostas do mesmo caso (algoritmo EM)', 'with the value expected from the other answers of the same case (EM algorithm)')}. ${t(`Esse procedimento trata os valores imputados como se tivessem sido observados, o que tende a subestimar a incerteza das estimativas ${ref('schafer2002')}.`, `This procedure treats the imputed values as if they had been observed, which tends to understate the uncertainty of the estimates ${ref('schafer2002')}.`)}`
      case 'scores': return t(`${s(made.length, 'A variável', 'As variáveis')} ${some(made)} ${s(made.length, 'contém', 'contêm')} os escores dos constructos estimados pelo modelo.`, `The ${s(made.length, 'variable', 'variables')} ${some(made)} ${s(made.length, 'contains', 'contain')} the construct scores estimated by the model.`)
      case 'rescale': return t(`A escala de ${some(from)} foi refeita (${equal(how)}).`, `The scale of ${some(from)} was redone (${equal(how)}).`)
      case 'units': return t(`Em ${some(from)}, foram mantidos só os números das respostas${how ? ` (${equal(how)})` : ''}.`, `In ${some(from)}, only the numbers of the answers were kept${how ? ` (${equal(how)})` : ''}.`)
      case 'named': return t(`Em ${some(from)}, cada código recebeu o nome da resposta (${how.replaceAll(' = ', ': ')}).`, `In ${some(from)}, each code received the name of the answer (${how.replaceAll(' = ', ': ')}).`)
      case 'merged': return t(`Em ${some(from)}, o nome do grupo, escrito só na primeira linha, foi repetido nas linhas seguintes.`, `In ${some(from)}, the group name, written only in the first row, was repeated in the following rows.`)
      case 'thousands': return t(`Em ${some(from)}, o ponto foi lido como separador de milhar.`, `In ${some(from)}, the dot was read as the thousands separator.`)
      case 'fix': return t(`Em ${some(from)}, foram reunidas as grafias diferentes da mesma resposta (${equal(how)}).`, `In ${some(from)}, different spellings of the same answer were merged (${equal(how)}).`)
      case 'split': return t(`As respostas de ${some(from)}, que admitia mais de uma opção, deram origem a ${count(made.length, 'variável', 'variáveis')} com 1 para a opção marcada e 0 para a não marcada.`, `The answers to ${some(from)}, which allowed more than one option, gave rise to ${count(made.length, 'variable', 'variables')} with 1 for a checked option and 0 for an unchecked one.`)
      case 'join': return t(`As variáveis ${some(made)}, provenientes de um segundo arquivo (${how}), foram associadas aos casos pela variável ${from[0]}.`, `The variables ${some(made)}, from a second file (${how}), were matched to the cases by the variable ${from[0]}.`)
      case 'append': return t(`A base reúne também ${s(p.count, 'um caso', `${n(p.count)} casos`)} de um segundo arquivo (${how}).`, `The data set also includes ${s(p.count, 'one case', `${n(p.count)} cases`)} from a second file (${how}).`)
      case 'long': return t(`A base foi reorganizada em formato longo, com uma linha por momento de medida: ${some(from)} deram origem a ${some(made)}.`, `The data set was reorganized into long format, with one row per measurement occasion: ${some(from)} gave rise to ${some(made)}.`)
      case 'wide': return t(`A base foi reorganizada em formato amplo, com uma linha por unidade identificada por ${from[0]} e uma coluna por momento de medida.`, `The data set was reorganized into wide format, with one row per unit identified by ${from[0]} and one column per measurement occasion.`)
      default: return ''
    }
  }
  return [
    out ? t(`Antes da análise, ${s(out, 'um caso foi excluído', `${n(out)} casos foram excluídos`)}${criteria.length ? ` (${criteria.join('; ')})` : ''}.`, `Before the analysis, ${s(out, 'one case was excluded', `${n(out)} cases were excluded`)}${criteria.length ? ` (${criteria.join('; ')})` : ''}.`) : '',
    ...(dataset.prepared ?? []).filter((p) => !CASES.has(p.kind)).map(told),
  ]
}
