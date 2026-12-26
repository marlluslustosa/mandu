import { readIntent } from './intents.ts'
import { stem } from './text.ts'
import { intents, type Intent } from './types.ts'
import weights from './weights.json'

/**
 * Descobre a intenção por uma tabela de pesos fixa, calculada uma vez a partir
 * do banco de frases (`scripts/chat`). A mesma pergunta dá sempre a mesma
 * resposta; nada é aprendido nem enviado durante o uso.
 */
type Table = Record<string, number[]>
const tables = weights as unknown as Record<'pt' | 'en', Table>

const filler: Record<'pt' | 'en', RegExp> = {
  pt: /\b(oi|ola|bom dia|boa (tarde|noite)|gente|pessoal|por favor|pfv|pf|alguem (sabe|pode)( me)?( dizer| ajudar)?|(eu )?(queria|gostaria de|quero|preciso) saber|me (diz|diga|fala|fale) (uma coisa|ai)?|uma duvida|duvida|tipo|entao|ai|ne|ta|assim|mesmo|por acaso|sera que)\b/g,
  en: /\b(hi|hello|hey|please|could you|can you tell me|i (would like|want) to know|i was wondering( if)?|does anyone know|quick question|actually|just|so)\b/g,
}
/** `assunto` e `outro` já estão no lugar dos nomes; números viram `num`. */
export function features(text: string, lang: 'pt' | 'en'): string[] {
  const words = text.replace(filler[lang], ' ').split(' ').filter(Boolean).map((w) => (/^[<>=]?\d/.test(w) ? 'num' : stem(w))).filter((w, i, a) => w !== a[i - 1])
  const all = ['^', ...words, '$']
  const out = new Set<string>()
  all.forEach((w, i) => {
    if (w !== '^' && w !== '$') out.add(w)
    if (i > 0) out.add(`${all[i - 1]} ${w}`)
    if (i > 1) { out.add(`${all[i - 2]} ${all[i - 1]} ${w}`); out.add(`${all[i - 2]} _ ${w}`) }
  })
  for (const [k, v] of readIntent(text, lang)) for (let n = 1; n <= Math.min(6, v); n += 1.5) out.add(`#${k}${n}`)
  return [...out]
}
export function score(text: string, lang: 'pt' | 'en'): Map<Intent, number> {
  const table = tables[lang]
  const sum = [...(table['*'] ?? intents.map(() => 0))]
  for (const f of features(text, lang)) table[f]?.forEach((w, k) => { sum[k] += w })
  const top = Math.max(...sum)
  const e = sum.map((s) => Math.exp((s - top) / 100))
  const z = e.reduce((a, b) => a + b, 0)
  return new Map(intents.map((k, i) => [k, e[i] / z]))
}
/** As palavras que a tabela conhece. */
export const words = (lang: 'pt' | 'en'): string[] => Object.keys(tables[lang]).filter((k) => !/[ *#^$]/.test(k))
