import { plain } from '../data/scales.ts'
import type { T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { levelsOf } from './columns.ts'
import type { DataAnalysisId } from './compute.ts'
import type { Role } from './index.ts'
import type { DataOptions } from './types.ts'

export interface Advice { id: 'words' | 'codes' | 'order'; text: string; /** O que o botão ao lado faz. */ act?: 'tidy' | 'spearman' }

const CODE = /^(?:sexo|genero|raca|cor|etnia|estado civil|regiao|estado|uf|cidade|curso|profissao|ocupacao|setor|religiao|turma|escola|grupo|tipo|categoria|id|codigo|sex|gender|race|ethnicity|marital status|region|state|city|course|major|occupation|industry|sector|religion|class|school|group|type|category|code)(?: \d+)?$/
const some = (names: string[], t: T) => (names.length > 4 ? `${names.slice(0, 3).join(', ')} ${t(`e mais ${names.length - 3}`, `and ${names.length - 3} more`)}` : names.length > 1 ? `${names.slice(0, -1).join(', ')} ${t('e', 'and')} ${names.at(-1)}` : names[0])

/** O que a pessoa precisa saber sobre o tipo das colunas nesta análise. */
export function advise(id: DataAnalysisId, roles: Role[], o: DataOptions, d: Dataset, t: T): Advice[] {
  const out: Advice[] = []
  const numbers = roles.filter((r) => r.kind === 'number')
  if (!numbers.length) return out
  const levels = new Map(d.columns.map((c) => [c.name, levelsOf(d, c)]))
  // Colunas em palavras com poucas respostas diferentes: são as que alguém procura e não acha.
  // A que já foi separada em 0 e 1 também não precisa de aviso.
  const used = new Set([...Object.values(o.roles).flat(), ...(d.prepared ?? []).flatMap((p) => (p.kind === 'split' ? (p.from ?? []) : []))])
  const words = d.columns.filter((c) => c.kind === 'text' && !used.has(c.name) && levels.get(c.name)!.length > 1 && levels.get(c.name)!.length <= 12).map((c) => c.name)
  if (words.length) out.push({ id: 'words', act: 'tidy', text: t(
    `${some(words, t)} ${words.length > 1 ? 'estão' : 'está'} em palavras e não ${words.length > 1 ? 'aparecem' : 'aparece'} onde a conta precisa de números. Respostas com ordem, como “pouco” e “muito”, podem virar números. Categorias sem ordem, como curso, servem para comparar grupos.`,
    `${some(words, t)} ${words.length > 1 ? 'are' : 'is'} in words and ${words.length > 1 ? 'do' : 'does'} not appear where the calculation needs numbers. Answers with an order, such as “little” and “a lot”, can become numbers. Categories without an order, such as course, are for comparing groups.`) })
  const chosen = numbers.flatMap((r) => o.roles[r.key] ?? []).filter((n) => !o.categorical?.includes(n))
  const codes = chosen.filter((n) => { const l = levels.get(n) ?? []; return l.length > 2 && l.length <= 30 && l.every((v) => Number.isInteger(Number(v))) && CODE.test(plain(n)) })
  if (codes.length) out.push({ id: 'codes', text: t(
    `${some(codes, t)} ${codes.length > 1 ? 'parecem códigos' : 'parece código'} de categoria. A média de códigos não quer dizer nada: 1 e 2 são só nomes. Use para comparar grupos.`,
    `${some(codes, t)} ${codes.length > 1 ? 'look like category codes' : 'looks like a category code'}. The mean of codes means nothing: 1 and 2 are only names. Use it to compare groups.`) })
  // Poucos pontos inteiros: é ordinal, e a distância entre eles não é certa.
  const short = chosen.filter((n) => { const l = (levels.get(n) ?? []).map(Number); return !codes.includes(n) && l.length > 2 && l.length <= 7 && l.every(Number.isInteger) && l.at(-1)! - l[0] <= 6 })
  if (short.length) {
    const are = t(short.length > 1 ? 'são ordinais' : 'é ordinal', short.length > 1 ? 'are ordinal' : 'is ordinal')
    const why = t('a ordem é certa, mas a distância entre os pontos, não', 'the order is certain, but the distance between the points is not')
    if (id === 'relate' && o.method === 'pearson') out.push({ id: 'order', act: 'spearman', text: t(`${some(short, t)} ${are}: ${why}. Para respostas assim, a correlação de Spearman é a mais indicada.`, `${some(short, t)} ${are}: ${why}. For answers like these, the Spearman correlation is the best suited.`) })
    if (id === 'compare') out.push({ id: 'order', text: t(`${some(short, t)} ${are}: ${why}. Leia também o teste que usa só a ordem (Mann-Whitney ou Kruskal-Wallis), que sai junto.`, `${some(short, t)} ${are}: ${why}. Also read the test that uses only the order (Mann-Whitney or Kruskal-Wallis), which comes along.`) })
    if (id === 'repeated') out.push({ id: 'order', text: t(`${some(short, t)} ${are}: ${why}. Leia também o teste que usa só a ordem (Wilcoxon ou Friedman), que sai junto.`, `${some(short, t)} ${are}: ${why}. Also read the test that uses only the order (Wilcoxon or Friedman), which comes along.`) })
  }
  return out
}
