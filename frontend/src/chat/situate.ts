import { normalize, stem, tokens } from './text.ts'
import { situations } from './situations.ts'
import type { Intent } from './types.ts'
import weights from './topics.json'

/** Palavras que dizem o mesmo passam a ser uma só. */
const same: Record<'pt' | 'en', string[]> = {
  pt: ['constructo construto constructos bolinha bola circulo elipse caixinha oval latente', 'seta flecha ligacao conexao', 'tirar remover excluir apagar deletar retirar eliminar tiro removo excluo apago deleto retiro', 'planilha arquivo base tabela', 'pergunta item indicador questao', 'pessoa respondente participante gente individuo entrevistado caso linha registro', 'desenho diagrama', 'colocar por botar coloco ponho boto inserir insiro', 'fazer faco faz criar crio cria montar monto', 'salvar salvo guardar guardo', 'ferramenta programa site software sistema app aplicativo', 'aluno estudante', 'homem menino masculino', 'mulher menina feminino', 'sumiu desapareceu sumiram desapareceram', 'mandar enviar passar compartilhar', 'aceita aceitam le abre', 'lento devagar demorado', 'computador pc notebook maquina', 'duplicar copiar copia clonar duplico', 'prever previsao estimar', 'faturamento venda receita', 'mostrar exibir aparecer', 'trocar mudar alterar substituir troco mudo altero'],
  en: ['construct circle ellipse bubble latent', 'arrow link', 'remove delete drop exclude erase take', 'spreadsheet file sheet', 'question item indicator', 'people person respondent participant case row', 'drawing diagram picture', 'put place insert', 'make create build', 'save store', 'tool program site software app', 'student pupil', 'men man boy male', 'women woman girl female', 'disappeared vanished gone', 'send share', 'slow long', 'show display', 'change replace switch swap'],
}
const light: Record<'pt' | 'en', Set<string>> = {
  pt: new Set('a o e de do da em no na um uma que para com se por como eu me meu minha isso esse essa este esta ser esta ter tem foi mais ao dos das nos nas os as e ou ja so vou quero queria preciso posso da ele ela aqui voce'.split(' ')),
  en: new Set('a an the of in on to for with and or if i you it this that is are be do does my me have has can how what'.split(' ')),
}
interface Line { phrase: string; topic: string; intent?: Intent; words: Map<string, number>; size: number }
const ready: Partial<Record<'pt' | 'en', { lines: Line[]; idf: Map<string, number>; alias: Map<string, string> }>> = {}

/** Corta a flexão: "excluo", "excluir" e "excluindo" ficam iguais. */
const root = (w: string) => (w.length > 5 ? w.slice(0, 5) : w)
function terms(text: string, lang: 'pt' | 'en', alias: Map<string, string>): string[] {
  const w = tokens(normalize(text)).map((x) => (/^\d/.test(x) ? 'num' : stem(x))).map((x) => alias.get(x) ?? alias.get(root(x)) ?? root(x))
  const main = w.filter((x) => !light[lang].has(x))
  return [...main, ...w.slice(1).map((x, i) => `${w[i]} ${x}`)]
}
/** As pistas da pergunta para a tabela de assuntos. */
export const clues = (text: string, lang: 'pt' | 'en') => [...new Set(terms(text, lang, bank(lang).alias))]

/** A chance de cada assunto, somando as pistas de todas as palavras; `nada` é assunto de fora. */
export function guess(question: string, lang: 'pt' | 'en'): { topic: string; p: number }[] {
  const { topics, table } = (weights as unknown as Record<'pt' | 'en', { topics: string[]; table: Record<string, number[]> }>)[lang]
  const sum = topics.map(() => 0)
  let seen = 0
  for (const f of ['*', ...clues(question, lang)]) {
    const w = table[f]
    if (!w) continue
    if (f !== '*') seen++
    for (let i = 0; i < w.length; i += 2) sum[w[i]] += w[i + 1]
  }
  if (!seen) return []
  const top = Math.max(...sum)
  const e = sum.map((v) => Math.exp((v - top) / 100))
  const z = e.reduce((a, b) => a + b, 0)
  return topics.map((topic, i) => ({ topic, p: e[i] / z })).sort((a, b) => b.p - a.p).slice(0, 4)
}
function bank(lang: 'pt' | 'en') {
  const had = ready[lang]
  if (had) return had
  const alias = new Map<string, string>()
  same[lang].forEach((g) => { const list = g.split(' '); for (const w of list) { alias.set(stem(w), list[0]); if (w.length > 5) alias.set(root(w), list[0]) } })
  const raw = situations[lang].trim().split('\n').flatMap((l) => {
    const [head, ...phrases] = l.split(' | ')
    const [topic, intent] = head.split(':')
    return phrases.map((p) => ({ phrase: p, topic, intent: intent as Intent | undefined, words: terms(p, lang, alias) }))
  })
  const df = new Map<string, number>()
  for (const r of raw) for (const w of new Set(r.words)) df.set(w, (df.get(w) ?? 0) + 1)
  const idf = new Map([...df].map(([w, n]) => [w, Math.log(1 + raw.length / n)]))
  const lines = raw.map(({ phrase, topic, intent, words }) => ({ phrase, topic, intent, ...vector(words, idf) }))
  return (ready[lang] = { lines, idf, alias })
}
/** Pares de palavras valem metade; palavra que o banco não conhece pesa contra. */
function vector(words: string[], idf: Map<string, number>) {
  const m = new Map<string, number>()
  for (const w of words) m.set(w, (idf.get(w) ?? 5.5) * (w.includes(' ') ? 0.45 : 1) * (w.includes(' ') && !idf.has(w) ? 0.35 : 1))
  return { words: m, size: Math.sqrt([...m.values()].reduce((a, b) => a + b * b, 0)) }
}
/** As situações mais parecidas com a pergunta, de 0 a 1. */
export function situate(question: string, lang: 'pt' | 'en'): { phrase: string; topic: string; intent?: Intent; score: number }[] {
  const { lines, idf, alias } = bank(lang)
  const q = vector(terms(question, lang, alias), idf)
  if (!q.size) return []
  const best = new Map<string, { phrase: string; topic: string; intent?: Intent; score: number }>()
  for (const l of lines) {
    let dot = 0
    for (const [w, v] of q.words) dot += v * (l.words.get(w) ?? 0)
    const score = dot / (q.size * l.size || 1)
    if (score > (best.get(l.topic)?.score ?? 0)) best.set(l.topic, { phrase: l.phrase, topic: l.topic, intent: l.intent, score })
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, 5)
}
/** Todas as palavras das situações, sem cortar a flexão. */
export const vocabulary = (lang: 'pt' | 'en'): string[] => [...new Set(bank(lang).lines.flatMap((l) => tokens(normalize(l.phrase)).flatMap((w) => [w, stem(w)])))]
