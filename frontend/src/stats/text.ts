import { formatNumber, type Lang, type T } from '../i18n.ts'
import { screenCite, type RefKey } from '../report/references.ts'
import type { Cell, Criterion, Status } from '../report/types.ts'

/** Peças comuns aos textos das análises feitas só com os dados. */
export const from = (ref: RefKey, text: string): Criterion => ({ text, source: screenCite(ref), ref })
export const mark = (ok: boolean): Status => (ok ? 'ok' : 'warn')
export const langOf = (t: T) => t('pt', 'en') as Lang
export const num = (v: number, t: T, digits = 2) => formatNumber(v, langOf(t), digits)
/** O que não se pode calcular fica vazio na tabela. */
export const known = (v: number) => (Number.isNaN(v) ? null : v)
export const percent = (v: number, t: T, digits = 0) => `${num(100 * v, t, digits)}%`
export const range95 = (t: T) => [t('2,5%', '2.5%'), t('97,5%', '97.5%')]
/** Graus de liberdade por extenso. */
export const freedom = (n: number, t: T) => t(`${n} ${n === 1 ? 'grau' : 'graus'} de liberdade`, `${n} ${n === 1 ? 'degree' : 'degrees'} of freedom`)
export const cases = (n: number, excluded: number, t: T) =>
  t(`${n} casos${excluded ? `; ${excluded} com resposta em branco ${excluded === 1 ? 'ficou' : 'ficaram'} de fora` : ''}.`, `${n} cases${excluded ? `; ${excluded} with blank answers ${excluded === 1 ? 'was' : 'were'} left out` : ''}.`)
/** O grupo pelo nome. Uma resposta como “sim” não diz nada sozinha, e leva junto o nome da coluna. */
export const named = (column: string, level: string) => (/^(sim|não|yes|no|true|false|\d+)$/i.test(level) ? `${column}: ${level}` : level)
/** Coeficiente na escala dos dados: um valor pequeno mostra os algarismos que tem. “0,000” com p < 0,001 não informa nada. */
export const coef = (v: number): Cell => { const a = Math.abs(v); return a >= 1e-6 && a < 5e-4 ? { v, digits: 1 - Math.floor(Math.log10(a)) } : { v } }
export const pvalue = (t: T) => t('Valor-p', 'P-value')
/** Fator de Bayes, sem números enormes. */
export const bayesCell = (v: number | null | undefined, t: T): Cell => (typeof v !== 'number' || Number.isNaN(v) ? { v: null } : { v: v > 1000 ? t('> 1.000', '> 1,000') : v < 0.001 ? t('< 0,001', '< 0.001') : v, digits: 2 })
export const bayesRule = (t: T): Criterion => from('kass1995', t('Fator de Bayes: quantas vezes os dados são mais prováveis se o efeito existe. Acima de 3, há evidência a favor do efeito; abaixo de 0,33, a favor de não haver; no meio, os dados não decidem.', 'Bayes factor: how many times more likely the data are if the effect exists. Above 3, there is evidence for the effect; below 0.33, for its absence; in between, the data do not decide.'))
/** O fator de Bayes em palavras; só fala quando acrescenta algo ao valor-p. */
export const bayesSays = (v: number, p: number, t: T): string[] =>
  p >= 0.05 && v < 1 / 3 ? [t('O fator de Bayes apoia a ausência de diferença: não é só falta de amostra.', 'The Bayes factor supports the absence of a difference: it is not just a lack of sample.')]
    : p >= 0.05 ? [t('Não achar efeito não prova que ele não existe: o fator de Bayes mostra que estes dados não decidem.', 'Not finding an effect does not prove it does not exist: the Bayes factor shows that these data do not decide.')]
      : v < 3 ? [t('O valor-p passa, mas o fator de Bayes mostra evidência fraca. Trate o resultado com cautela.', 'The p-value passes, but the Bayes factor shows weak evidence. Treat the result with caution.')] : []
/** Pequeno, médio ou grande, pelos três cortes. */
export const sizeOf = (v: number, [a, b, c]: [number, number, number], t: T): string => {
  const x = Math.abs(v)
  return x < a ? t('muito pequeno', 'very small') : x < b ? t('pequeno', 'small') : x < c ? t('médio', 'medium') : t('grande', 'large')
}

/**
 * Efeito em porcentagem de uma variável medida em número. Quando uma unidade é
 * pouco demais para aparecer (um ponto em 1.000), conta por 10, 100 ou mais,
 * sem passar da distância entre o menor e o maior valor dos dados.
 */
export function perUnits(b: number, span?: number): { k: number; change: number } {
  const change = (k: number) => Math.expm1(b * k)
  if (Math.abs(change(1)) >= 0.01) return { k: 1, change: change(1) }
  const steps = [10, 100, 1000, 10000, 100000].filter((k) => k <= (span ?? 100))
  const k = steps.find((x) => Math.abs(change(x)) >= 0.05) ?? steps.at(-1) ?? 1
  return { k, change: change(k) }
}
/** “35% a cada 100 unidades”; `k` é 1 quando uma unidade já basta. */
export function share({ k, change }: { k: number; change: number }, t: T): string {
  const size = Math.abs(change)
  const much = size < 0.005 ? t('menos de 1%', 'less than 1%') : `${k > 1 ? t('cerca de ', 'about ') : ''}${percent(size, t)}`
  return `${much} ${k > 1 ? t(`a cada ${num(k, t, 0)} unidades`, `per ${num(k, t, 0)} units`) : t('a cada unidade', 'per unit')}`
}
