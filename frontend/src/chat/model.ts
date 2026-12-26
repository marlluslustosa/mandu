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
/** O papel de cada palavra no pedido. Vale para palavras que a tabela nunca viu na mesma combinação. */
const roles: Record<'pt' | 'en', [string, RegExp][]> = {
  pt: [
    ['T', /^assunto$/], ['Y', /^outro$/], ['N', /^[<>=]?-?\d/],
    ['MEU', /^(meus?|minhas?|noss[oa]s?|nomedoprojeto|tenho|tive)$/],
    ['QTO', /^(quant[oa]s?|minim[oa]s?|maxim[oa]s?|limites?|corte|limiar|criterios?|aceitavel|aceitaveis|recomendad[oa]|ideal|adequad[oa]|suficiente|referencia)$/],
    ['ONDE', /^(onde|aonde|cade|menu|botao|aba|tela|janela|clico|aperto|lugar)$/],
    ['COMO', /^como$/], ['QUEM', /^(quem|autor(es)?|fonte|referencias?|livro|artigo original|bibliografia)$/],
    ['ESCREVE', /^(escrev\w*|relat\w*|descrev\w*|apresent\w*|report\w*|redi[gj]\w*|inform[oea]\w*|texto|frase|paragrafo|artigo|tese|tcc|dissertacao|metodologia|trabalho|banca|exemplo|justific\w*|abnt|apa)$/],
    ['LE', /^(signific[ao]|dizer|diz|indica|conclu\w*|interpret\w*|lei[ao]|ler|entend\w*|mostra)$/],
    ['FAZ', /^(faco|faz|fazer|rod[oa]r?|calcul\w*|test[oa]r?|execut\w*|cri[oa]r?|mont[oa]r?|inclu\w*|analis[oa]r?|tir[oa]r?|obtenho|gero|verifico|avalio|cruzo)$/],
    ['AGORA', /^(agora|resolv\w*|melhor[oa]r?|conserto|consertar|corrij\w*|corrig\w*|salv[oa]r?|aument\w*|reduz\w*|diminu\w*|sub[oi]r?|baix[oa]r|remov\w*|exclu\w*|descart\w*|elimin\w*|junt[oa]r?|jeito|socorro|ajuda|arrum\w*)$/],
    ['MAL', /^(baix[oa]s?|alt[oa]s?|ruim|ruins|pessim[oa]|negativ[oa]s?|falh\w*|reprov\w*|problemas?|violad\w*|pequen[oa]s?|zero|pouc[oa]s?|excessiv\w*|fora|estranh[oa])$/],
    ['NAO', /^(nao|nenhum|nenhuma|nada|sem|nem)$/],
    ['BOM', /^(bom|boa|bons|boas|ok|passou|passaram|passa|serve|basta|certo|certos|grande|fraco|forte|razoavel)$/],
    ['PODE', /^(posso|pode|podem|devo|deve|preciso|precisa|obrigad[oa]|obrigatorio|necessari[oa]|permitid[oa]|compensa|vale|sentido|exige|exigem|pressupostos?|suposic\w*|requisitos?|condicoes|valido)$/],
    ['QDO', /^(quando|caso|situacao|antes|depois|vez)$/],
    ['QUE', /^(que|qual|quais)$/], ['SER', /^(e|sao|foi|foram|deu|deram|ficou|ficaram|esta|estao|saiu|veio)$/],
    ['PRAQUE', /^(serve|servem|existe|conceito|definicao|explic\w*|defin\w*|ideia|finalidade|objetivo|mede|verifica|avalia)$/],
    ['USA', /^(us[oa]r?|aplic\w*|escolh\w*)$/], ['SIG', /^signific(ativ[oa]s?|ancia)$/], ['TESTE', /^(testes?|analises?|metodo|tecnica|modelos?)$/],
  ],
  en: [
    ['T', /^assunto$/], ['Y', /^outro$/], ['N', /^[<>=]?-?\d/],
    ['MEU', /^(my|our|mine|nomedoprojeto)$/],
    ['QTO', /^(minimum|maximum|limits?|cutoffs?|cut|thresholds?|criteri(on|a)|acceptable|recommended|ideal|adequate|enough|sufficient|above|below|many|much|high|low|large|size|benchmark)$/],
    ['ONDE', /^(where|menu|button|tab|screen|window|click|find|located)$/],
    ['COMO', /^how$/], ['QUEM', /^(who|whose|authors?|source|references?|citation|cite|book|introduced|proposed)$/],
    ['ESCREVE', /^(writ\w*|report\w*|describ\w*|present|phrase|state|paper|thesis|text|dissertation|methods?|committee|sentence|example|paragraph|apa|justify|word|wording|put)$/],
    ['LE', /^(means?|meaning|say|indicate|conclu\w*|interpret\w*|read|understand\w*|tell)$/],
    ['FAZ', /^(do|run|calculate|test|make|create|add|build|perform|compute|get|check|analyze|see|set)$/],
    ['AGORA', /^(now|fix|improve|rescue|save|solve|raise|increase|reduce|lower|drop|remove|delete|exclude|merge|help|handle|deal|rid|boost|bring)$/],
    ['MAL', /^(bad|poor|negative|fail(ed|s)?|problems?|issues?|trouble|violat\w*|small|zero|few|terrible|wrong|only|weak|too)$/],
    ['NAO', /^(not|no|none|nothing|without|cannot)$/],
    ['BOM', /^(good|ok|okay|fine|pass(ed)?|count|strong|big|supported|held)$/],
    ['PODE', /^(can|may|must|should|need|have|required?|requires?|necessary|allowed|valid|appropriate|assumptions?|requirements?|conditions?|assumes?|suitable|worth)$/],
    ['QDO', /^(when|case|situation|before|after|instead)$/],
    ['QUE', /^(what|which)$/], ['SER', /^(is|are|was|were|came|turned|gave|ended|did|does)$/],
    ['PRAQUE', /^(for|purpose|definition|define|explain|remind|idea|concept|stand|measures?|checks?|shows?)$/],
    ['USA', /^(use|used|apply|choose|pick)$/], ['SIG', /^(non)?significan(t|ce)$/], ['TESTE', /^(tests?|analysis|technique|models?)$/],
  ],
}
const role = (w: string, lang: 'pt' | 'en') => roles[lang].find(([, re]) => re.test(w))?.[0]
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
  // Só os papéis, na ordem em que aparecem.
  const r = text.replace(filler[lang], ' ').split(' ').map((w) => role(w, lang)).filter((x, i, a) => x && x !== a[i - 1]) as string[]
  for (const x of new Set(r)) out.add(`@${x}`)
  const line = ['^', ...r, '$']
  line.forEach((x, i) => { if (i > 0) out.add(`@${line[i - 1]}>${x}`); if (i > 1) out.add(`@${line[i - 2]}>${line[i - 1]}>${x}`); if (i > 2) out.add(`@${line.slice(i - 3, i + 1).join('>')}`) })
  const some = [...new Set(r)].sort()
  some.forEach((x, i) => some.slice(i + 1).forEach((y) => out.add(`@${x}+${y}`)))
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
export const words = (lang: 'pt' | 'en'): string[] => Object.keys(tables[lang]).filter((k) => !/[ *#@^$]/.test(k))
