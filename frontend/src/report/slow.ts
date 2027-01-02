import type { T } from '../i18n.ts'

/** A partir de quantas repetições a conta pesa no R do navegador, que faz uma por vez. */
const MANY = 200
/** O código sem comentários nem textos, para não achar nomes onde nada roda. */
const bare = (code: string) => code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*/g, (x) => (x[0] === '#' ? '' : '""'))
const biggest = (code: string, pattern: RegExp) => Math.max(0, ...[...code.matchAll(pattern)].map((m) => Number(m[1])).filter(Number.isFinite))

/** O que neste código demora muito no R do navegador. Lista vazia: nada que se reconheça. */
export function slowIn(code: string, t: T): string[] {
  const text = bare(code)
  const times = (n: number) => n.toLocaleString(t('pt-BR', 'en-US'))
  const out: string[] = []
  const boot = biggest(text, /\bbootstrap_model\s*\([^)]*?\bnboot\s*=\s*([\de+]+)L?/g)
  if (boot >= MANY) out.push(t(`bootstrapping do seminr com ${times(boot)} reamostras`, `seminr bootstrapping with ${times(boot)} resamples`))
  const mga = biggest(text, /\bestimate_pls_mga\s*\([^)]*?\bnboot\s*=\s*([\de+]+)L?/g)
  if (mga >= MANY) out.push(t(`comparação de grupos com ${times(mga)} reamostras em cada um`, `group comparison with ${times(mga)} resamples in each one`))
  const draws = biggest(text, /\b[sl]apply\s*\(\s*seq_len\s*\(\s*([\de+]+)\s*\)\s*,\s*function\s*\(\w+\)\s*\{\s*set\.seed/g)
  if (draws >= MANY) out.push(t(`uma conta repetida com ${times(draws)} sorteios`, `a calculation repeated with ${times(draws)} draws`))
  const has = (name: string) => new RegExp(`\\b${name}\\s*\\(`).test(text)
  if (/<-\s*function\(n, \w+, nboot\)/.test(text)) out.push(t('simulação de poder', 'power simulation'))
  if (has('assess_pos') || has('assess_pos_compare')) out.push(t('busca de segmentos (PLS-POS)', 'search for segments (PLS-POS)'))
  if (has('nca_analysis') && /\btest\.rep\s*=\s*[1-9]/.test(text)) out.push(t('teste das condições necessárias', 'test of the necessary conditions'))
  if (has('bootnet')) out.push(t('estabilidade da rede', 'stability of the network'))
  if (has('assess_cvpat_compare')) out.push(t('comparação da predição dos modelos', 'comparison of the prediction of the models'))
  if (has('bsem') || has('semtree') || has('brm') || has('stan')) out.push(t('modelo bayesiano ou árvore de SEM', 'Bayesian model or SEM tree'))
  return out
}
export const listed = (v: string[], t: T) => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} ${t('e', 'and')} ${v.at(-1)}`)

/** Aviso no alto do script, que vai com ele para onde for. */
export function slowNote(code: string, t: T): string {
  const slow = slowIn(code, t)
  return slow.length ? `# ${t('DEMORA', 'SLOW')}: ${listed(slow, t)}.
# ${t('Prefira o R instalado no computador. No navegador, leva muito mais tempo. No Mandu: menu R, Usar o R do meu computador.', 'Prefer the R installed on the computer. In the browser, it takes much longer. In Mandu: R menu, Use the R on my computer.')}
` : ''
}
