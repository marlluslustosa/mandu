import { cards, differenceOf, has } from './cards.ts'
import { readIntent } from './intents.ts'
import { score as scoreIntent, words } from './model.ts'
import { distance, normalize, stem, tokens } from './text.ts'
import { guess, situate, vocabulary } from './situate.ts'
import type { Intent } from './types.ts'
import { verdict } from './verdict.ts'

/** O que a conversa já falou e o que existe no projeto aberto. */
export interface Context {
  topic?: string
  intent?: Intent
  /** Nomes de constructos e colunas, para não serem lidos como assunto. */
  names?: string[]
}
/** Uma pergunta lida: o assunto e o que se quer saber dele. */
export type Read = { kind: 'topic'; topic: string; intent: Intent; also?: Intent; verdict?: true; values: number[]; names: string[]; sure: boolean; masked: string; /** De 0 a 1: quanto a tabela de pesos concorda com o assunto, e a folga do pedido sobre o segundo. */ trust?: { topic: number; intent: number }; /** Outros assuntos possíveis, quando a leitura não é segura. */ doubt?: string[] }
export type Match =
  | Read
  | { kind: 'difference'; a: string; b: string; key: string | null }
  /** Sem segurança do assunto; `read` guarda o pedido e os valores, que valem para o assunto que a pessoa escolher. */
  | { kind: 'choices'; topics: string[]; read?: Read }
  | { kind: 'hello' } | { kind: 'thanks' } 
  /** Fora do que o chat sabe; `near` é o assunto mais perto e `term`, a palavra que ele não conhece. */
  | { kind: 'none'; near?: string; term?: string }

type Lang = 'pt' | 'en'
interface Phrase { topic: string; words: string[]; weight: number }
interface Index { byFirst: Map<string, Phrase[]>; vocabulary: Set<string>; bag: Map<string, Map<string, number>>; known: Set<string>; idf: Map<string, number> }

/** Assuntos amplos: perdem para um assunto específico na mesma pergunta. */
const cap: Record<string, number> = { relatorio: 0.5, pls: 0.75, sem: 0.7, constructo: 0.7, indicador: 0.7, caminho: 0.85, hipotese: 1, valorp: 0.95, padronizado: 0.8, efeito: 0.95, normalidade: 1, likert: 0.95, amostra: 0.9, grupos: 1, comparar: 0.9, descritivas: 1, controle: 1, modelos: 1, exame: 0.8, qualteste: 0.6 }
const broad = new Set(['constructo', 'indicador', 'caminho', 'hipotese', 'pls', 'sem', 'relatorio', 'comparar', 'descritivas', 'sinal', 'efeito', 'valorp', 'modelos', 'grupos', 'amostra', 'normalidade', 'likert', 'padronizado', 'qualteste', 'exame', 'controle', 'variavel', 'tiposvariavel', 'causaresultado', 'media', 'dispersao', 'populacao', 'analogias', 'entrevistas', 'codigos', 'parametrico', 'causalidade', 'graus', 'erropadrao', 'estatistica'])
/** Verbos e lugares da ferramenta: só valem quando não há assunto de estatística. */
const tool = new Set(['aparencia', 'refazer', 'importar', 'palavras', 'desenhar', 'conectar', 'apagar', 'desfazer', 'renomear', 'montar', 'organizar', 'figura', 'calcular', 'bloqueado', 'sumiu', 'exportar', 'relatorioanalise', 'passos', 'replicacao', 'salvar', 'privacidade', 'seminternet', 'instalar', 'celular', 'idioma', 'videos', 'guiada', 'exemplos', 'codigor', 'conferir', 'citar', 'sobre', 'oquefaz', 'demora', 'configurar', 'editardado', 'contato', 'versoes', 'substituir', 'escrever', 'revisor', 'naodeu', 'spss', 'smartpls', 'rstudio', 'semente'])

/** Dependem do assunto que os acompanha: "alfa em constructo formativo" é sobre o alfa. */
const setting = new Set(['formativo', 'reflexivo', 'ordem', 'rede', 'moderacao', 'regressao', 'fatorial', 'bootstrap'])
/** Pedidos de uso da ferramenta que só se reconhecem pela frase inteira. */
const phrasings: Record<Lang, [RegExp, string][]> = {
  pt: [
    [/\b(nenhuma|minhas?) hipoteses? (falh\w+|(nao )?(foi|foram|se) \w+|deu certo)\b|\b(meu|meus|o|os) resultados? nao (deu|deram) (em )?(nada|certo)\b/, 'naodeu'],
    [/\b(prepar\w+|respond\w+|resposta)\b.*\b(banca|defesa|qualificacao|revisor\w*|parecer\w*)\b/, 'revisor'],
    [/\b(escrev\w+|redig\w+|redacao|faltar|obrigatorio)\b.*\b(parte|secao|capitulo|redacao|n?os?|d?os) (d[eo]s? )?resultados( d[aeo] .*)?$|\bnao pode faltar .*\b(artigo|tese|dissertacao)\b|\bquantas tabelas .*\b(artigo|tese|trabalho)\b/, 'escrever'],
    [/\b(fechei|atualizei|recarreguei|perdi)\b.*\b(perdi|trabalho|projeto|tudo)\b/, 'salvar'],
    [/\b(programo|escrevo|digito|uso) (o |codigo )?(em |no )?r\b.*\b(onde|digito|escrevo)\b/, 'rstudio'],
    [/\bsem (wifi|wi fi|rede|conexao|sinal de internet)\b/, 'seminternet'],
    [/\b(x|xis) vermelho\b|\bsinal (verde|amarelo|vermelho)\b/, 'sinal'],
    [/\bmandu nas? (referencias?|bibliografia)\b/, 'citar'],
    [/\b(nao (acaba|termina|para|sai do lugar)( nunca)?|travou|congel\w+|demora\w*|lent[oa]|muito tempo)\b/, 'demora'],
    [/\b(sumi\w+|desaparec\w+|cade)\b/, 'sumiu'],
    [/\b(calcular|botao|rodar|calculo)\b.*\b(cinza|apagad[oa]|desativad[oa]|desabilitad[oa]|bloquead[oa]|travad[oa]|nao (clica|funciona|responde|libera|vai|abre))\b|\bnao (consigo|deixa|da para|quer) (eu )?(calcular|rodar|executar)( o modelo| nada)?$/, 'bloqueado'],
    [/\b(baguncad[oa]|desorganizad[oa]|embolad[oa]|sobrepost[oa]s?)\b/, 'organizar'],
    [/\b(so|somente|apenas|excluir|tirar|filtrar|selecionar) (com |de |d?os? |d?as? )*(mulheres|homens|parte|quem|casos|respondentes|pessoas|alunos|linhas)\b/, 'filtrar'],
    [/\b(posso|da para|consigo|devo|se posso) (somar|juntar|tirar (a )?media) .*\b(perguntas|itens|questoes)\b/, 'escala'],
    [/\b(tir\w+|remov\w+|exclu\w+|apag\w+|delet\w+|mov\w+) (o |a |um |uma |os |as |este |esse )?(indicador\w*|ite(m|ns)|perguntas?|variave(l|is)) (d[eoa]|para outro|em um|num)\b.*\b(construct?os?|elipse|modelo|desenho|variavel latente)\b|\bcomo (eu )?(tiro|removo|excluo|apago|deleto|tirar|remover|excluir|apagar) (o |a |um |uma )?(indicador|item)$/, 'tirarindicador'],
    [/\b(lig\w+|conect\w+|uni[rn]\w*|relacion\w+) (os |dois |um |o |duas |as )*(construct?os?|variave(l|is) latentes?|elipses?|bolinhas?|nomedoprojeto)\b|\b(faz\w*|faco|cri\w+|desenh\w+|coloc\w+|adicion\w+|puxo|puxar) .*\b(setas?|flechas?)\b/, 'conectar'],
    [/\b(construct?os|modelo|desenho)\b.*\b(automatic\w+|sozinh\w+|de uma vez)\b|\bautomatic\w+ .*construct?os\b/, 'montar'],
    [/\b(cri\w+|adicion\w+|faco|fazer|desenh\w+|coloc\w+|incl\w+|inser\w+) (um |o |outro |mais um |novo |uma |nova )*(construct?os?|variave(l|is) latentes?|elipses?|bolinhas?)( no desenho| novo| aqui| no modelo)?$/, 'desenhar'],
    [/\b(troc\w+|substitu\w+|atualiz\w+|mud\w+) (os |o |meus |a |as )*(dados|arquivo|planilha|base)\b/, 'substituir'],
    [/\b(segur[oa]s?|sigilo\w*|privacidade|vaza\w*|servidor|nuvem|enviad\w+)\b.*\bdados\b|\bdados\b.*\b(segur[oa]s?|sigilo\w*|vaza\w*|servidor|nuvem|enviad\w+|guardad\w+|vao para)\b/, 'privacidade'],
    [/\bo que (e )?(ess[ea]|est[ea]|a|o) (ferramenta|programa|site|sistema|app|aplicativo|software)( faz| e)?\b|\b(ferramenta|programa|site|app|sistema) (faz|serve)\b/, 'oquefaz'],
    [/\b(renome\w+|(mud|troc|alter)\w+ (o )?nome)\b/, 'renomear'],
    [/\bde graca\b/, 'sobre'],
    [/\b(cit\w+|referencia)\b.*\b(mandu|ferramenta|programa|software|site)\b/, 'citar'],
    [/\b(valor|dado|numero|resposta)\w* (digitad[oa] )?(errad[oa]s?|trocad[oa]s?)\b.*\b(dados|planilha|base|caso)\b|\b(corrig\w+|corrij\w+|edit\w+|mud\w+) (um |o |os |uns )*(valor|dado|numero)\w*\b/, 'editardado'],
    [/\b(apaguei|deletei|exclui|errei|fiz errado)\b.*\b(sem querer|voltar?|volto|recuper\w+)\b/, 'desfazer'],
  ],
  en: [
    [/\b(none|no|my) (of my )?hypothes[ie]s (was|were|is|are)? ?(not )?(failed|confirmed|supported|worked)\b/, 'naodeu'],
    [/\b(prepare|answer|reply|respond)\b.*\b(committee|defen[sc]e|reviewers?|referees?)\b/, 'revisor'],
    [/\b(missing|mandatory|required) .*\bresults\b.*\b(paper|thesis|article)\b|\bhow many tables .*\b(paper|thesis|article)\b/, 'escrever'],
    [/\b(closed|reloaded|refreshed)\b.*\b(lose|lost|gone)\b/, 'salvar'],
    [/\b(program|code|write|type) in r\b.*\bwhere\b/, 'rstudio'],
    [/\bwithout (wi ?fi|a connection|signal)\b/, 'seminternet'],
    [/\b(red|green|yellow) (x|cross|check|mark|sign)\b/, 'sinal'],
    [/\bmandu in the (references|bibliography)\b/, 'citar'],
    [/\b(never (finishes|ends)|frozen?|stuck|taking (too long|forever)|so slow|too slow)\b/, 'demora'],
    [/\b(disappear\w*|vanish\w*)\b|\bwhere did .* go\b/, 'sumiu'],
    [/\b(calculate|button|run)\b.*\b(gr[ea]y(ed)?|disabled|blocked|locked|unavailable)\b|\b(cannot|will not let me|unable to|does not) (calculate|run)( the model| anything)?$/, 'bloqueado'],
    [/\b(messy|overlap\w*|cluttered)\b/, 'organizar'],
    [/\b(only|just|exclude|filter|select) (the |some |by )*(women|men|females?|males?|part|those|cases|respondents|people|students|rows)\b/, 'filtrar'],
    [/\b(can|should|may) i (add|sum|average|combine) .*\b(questions|items)\b/, 'escala'],
    [/\b(remove|delete|drop|move|take) (an? |the |one |some )?(indicators?|items?|questions?|variables?) (from|out of|to another)\b|\bhow (do i |to |can i )(remove|delete|drop) (an? |the )?(indicator|item)$/, 'tirarindicador'],
    [/\b(connect|link|join) (the |two |my |my two )*(constructs?|latent variables?|ellipses?|nomedoprojeto)\b|\b(draw|add|create|make) .*\barrows?\b/, 'conectar'],
    [/\b(constructs|model)\b.*\bautomatically\b|\bautomatically .*constructs\b/, 'montar'],
    [/\b(create|add|draw|make|insert) (a |an |another |new |the )*(constructs?|latent variables?|ellipses?)$/, 'desenhar'],
    [/\b(replace|swap|update|change) (the |my )*(data|data ?set|file|spreadsheet)\b/, 'substituir'],
    [/\bdata\b.*\b(safe|secure|private|sent|stored|server|cloud|leave|uploaded to)\b|\b(safe|secure|private)\b.*\bdata\b/, 'privacidade'],
    [/\bwhat (can|does) (this|the) (tool|app|program|site|website|software)\b|\bwhat is (this|the) (tool|app|program|site|website|software)\b/, 'oquefaz'],
    [/\bcit(e|ing|ation)\b.*\b(mandu|tool|program|software|app|this)\b/, 'citar'],
    [/\b(fix|correct|edit|change) (a |the |an? wrong )*(value|number|cell|data point)\b|\bwrong value\b/, 'editardado'],
    [/\brename\b|\bchange the name\b/, 'renomear'],
    [/\b(deleted|removed|erased) .*\b(accident|accidentally|mistake)\b/, 'desfazer'],
  ],
}

const common: Record<Lang, string> = {
  pt: 'a o as os um uma uns umas de do da dos das em no na nos nas por para com sem que e ou se eu voce ele ela isso isto esse essa este esta aquele aquela meu minha meus minhas seu sua me te mais menos muito muita muitos muitas pouco bem mal ja nao sim como quando onde qual quais quanto quantos quantas quem ser sou sao era foi foram estar estou estao ter tem tenho temos ha haver fazer faco faz feito usar uso usa preciso precisa devo deve posso pode consigo quero queria gostaria saber sei ver vejo dar da deu dao ficou ficaram mesmo tambem so ate entre sobre aceita aceitam abre abrir funciona ensina ensinando existe esta fazendo vai vou ir desde antes depois agora aqui ali la tudo todo toda todos todas algum alguma alguns algumas nenhum nenhuma outro outra outros outras coisa valor valores resultado resultados dado dados modelo analise teste numero numeros pergunta perguntas grupo grupos variavel variaveis medida medidas metodo minimo maximo bom boa bons boas alto alta baixo baixa grande pequeno forte fraco significa dizer interpretar ler relatar escrever texto artigo tese trabalho aceitavel aceito limite corte referencia quer parte tipo caso casos pessoas ferramenta tela janela botao menu favor obrigado ajuda explicar explica entender diferenca melhor pior aumentar diminuir melhorar corrigir reais usado usada usando certo certa errado possivel necessario se ficar fica ficando passar passa passou abaixo acima dentro fora perto longe primeiro segundo vez vezes ainda sempre nunca alem apenas somente porem mas caso exemplo forma jeito maneira hora parece acho acha olhar comparar achar encontrar mostrar aparece aparecer mudar mudou tirar colocar por menor maior melhores piores usarem fala falar chama chamado nome significado conceito valer vale tenha seja sejam seria sera depende sobre meio lado alguem ninguem tanto quase demais ponto pontos tipos quais acontece acontecer continuar seguir estatistica estatistico pesquisa questionario respostas resposta respondentes amostra populacao calculo calcular rodar programa software',
  en: 'a an the of in on at to for with without and or if i you he she it this that these those my your me we our us more less much many few well not no yes how when where which what who whom why is are was were be been being have has had do does did done make makes can could should would may might must need want like know see get give gave got also only even just until between about before after now here there all any some none other another thing value values result results data model analysis test number numbers question questions group groups variable variables measure measures method minimum maximum good bad high low large small strong weak mean means say interpret read report write text paper thesis acceptable limit threshold reference part type case cases people tool screen window button menu please thanks help explain understand difference better best worse increase decrease improve fix used using use correct wrong possible necessary from by as than so then its their them multiple different same two three one below above under over inside first second time times still always never example way kind find show appear change look feel think seems someone something anything nothing almost really actually too very own per every each both either neither while because though although however whether statistics statistical research survey answers answer respondents sample population calculation calculate run program software interpreting reporting testing comparing choosing determine determining proper correctly correct appropriate purpose',
}
const hello: Record<Lang, RegExp> = {
  pt: /^(oi+|ola+|opa|e ai|eai|bom dia|boa tarde|boa noite|alo|hey|hello|hi|salve|fala)\b( |$)(tudo (bem|bom|certo)|como vai|blz|beleza|mandu|voce|gente|pessoal| )*$/,
  en: /^(hi+|hello+|hey+|good (morning|afternoon|evening)|greetings|yo|ola|oi)\b( |$)(there|mandu|how are you|everyone| )*$/,
}
const thanks: Record<Lang, RegExp> = {
  pt: /\b(obrigad[oa]|brigad[oa]|valeu|vlw|agradeco|agradecid[oa]|thanks)\b|^(perfeito|otimo|show|entendi|legal|beleza|ok|top|massa)( |$)(entendi|obrigad[oa]|valeu| )*$/,
  en: /\b(thanks|thank you|thx|cheers|appreciate it|obrigado)\b|^(perfect|great|got it|ok|okay|awesome|cool|nice)( |$)(thanks|got it| )*$/,
}
const versus: Record<Lang, RegExp> = {
  pt: /\bdiferenca|\bdiferem?\b|\bdiferente de|\bversus\b|\bvs\b| x |^ por que \w+ e nao |\bcompara(do|cao|r) (com|entre)|\bmesma coisa\b|\bna mesma\b|\biguais\b|\bigual (a|ao)\b| ou |\bem vez d|\bno lugar d|\binves d|\bmelhor (que|do que)\b|\bao inves|\bcontra\b|\bmesm[oa] que\b/,
  en: /\bdifferences? (between|from|of)\b|\bdifferent (from|than)\b|\bdifferentiate\b|\brelation(ship)? between\b|\bversus\b|\bvs\b| x |^ why \w+ and not |\bcompared (to|with)\b|\bsame (as|thing)\b| or |\binstead of\b|\brather than\b|\bbetter than\b|\bdistinguish/,
}
const asksDifference: Record<Lang, RegExp> = { pt: /\bdiferencas? (entre|d[eoa]s?)\b|\bdiferem?\b|\bversus\b|\bvs\b| x |\bmesma coisa\b|\bna mesma\b|\biguais\b/, en: /\bdifferences? (between|from)\b|\bversus\b|\bvs\b| x |\bsame thing\b|\bdistinguish/ }

const indexes: Partial<Record<Lang, Index>> = {}
function indexOf(lang: Lang): Index {
  const had = indexes[lang]
  if (had) return had
  const at = lang === 'pt' ? 0 : 1
  const phrases: Phrase[] = []
  const bag = new Map<string, Map<string, number>>()
  const df = new Map<string, number>()
  for (const [topic, card] of Object.entries(cards)) {
    const seen = new Set<string>()
    for (const raw of [...card.words[at], card.name[at]]) {
      const words = tokens(normalize(raw)).map(stem)
      const key = words.join(' ')
      if (!words.length || seen.has(key)) continue
      seen.add(key)
      phrases.push({ topic, words, weight: 0 })
    }
    const counts = new Map<string, number>()
    const add = (text: string | undefined, n: number) => { if (text) for (const w of tokens(normalize(text)).map(stem)) counts.set(w, (counts.get(w) ?? 0) + n) }
    for (const w of card.words[at]) add(w, 3)
    add(card.name[at], 3)
    bag.set(topic, counts)
    for (const w of counts.keys()) df.set(w, (df.get(w) ?? 0) + 1)
  }
  const n = bag.size
  const idf = new Map([...df].map(([w, d]) => [w, Math.log(1 + (n - d + 0.5) / (d + 0.5))]))
  // Palavras das próprias respostas: quem as usa está falando do nosso assunto.
  const known = new Set<string>()
  for (const c of Object.values(cards))
    for (const text of [c.name, c.oque, c.corte, c.ler, c.melhorar, c.fazer, c.relatar, c.quando, c.only]) if (text) for (const w of tokens(normalize(text[at]))) known.add(stem(w))
  const vocabulary = new Set(phrases.flatMap((p) => p.words))
  const byFirst = new Map<string, Phrase[]>()
  for (const p of phrases) {
    // Quanto mais palavras, e mais raras, mais certa a identificação.
    p.weight = p.words.reduce((s, w) => s + 1 + (idf.get(w) ?? 0) / 5, 0) * (broad.has(p.topic) ? 0.62 : tool.has(p.topic) ? 0.55 : setting.has(p.topic) ? 0.85 : 1)
    if (cap[p.topic]) p.weight = Math.min(p.weight, cap[p.topic] + p.words.length / 50)
    const list = byFirst.get(p.words[0])
    if (list) list.push(p)
    else byFirst.set(p.words[0], [p])
  }
  for (const list of byFirst.values()) list.sort((a, b) => b.words.length - a.words.length || b.weight - a.weight)
  return (indexes[lang] = { byFirst, vocabulary, bag, known, idf })
}

const commonSet: Record<Lang, Set<string>> = { pt: new Set(common.pt.split(' ').flatMap((w) => [w, stem(w)])), en: new Set(common.en.split(' ').flatMap((w) => [w, stem(w)])) }

/** Corrige letras trocadas em palavras compridas. Siglas curtas ficam como estão. */
function mend(w: string, lang: Lang, index: Index): string {
  if (w.length < 6 || /\d/.test(w) || index.vocabulary.has(w) || commonSet[lang].has(w)) return w
  const max = w.length >= 9 ? 2 : 1
  let best = w
  let d = max + 1
  for (const v of index.vocabulary) {
    if (v.length < 5 || v[0] !== w[0]) continue
    const now = distance(w, v, max)
    if (now < d) { d = now; best = v }
  }
  return best
}

interface Hit { topic: string; weight: number; from: number; to: number }
function findTopics(words: string[], index: Index): Hit[] {
  const hits: Hit[] = []
  for (let i = 0; i < words.length; i++)
    for (const p of index.byFirst.get(words[i]) ?? [])
      if (p.words.every((w, j) => words[i + j] === w)) hits.push({ topic: p.topic, weight: p.weight, from: i, to: i + p.words.length })
  // Um trecho pertence ao casamento mais longo.
  hits.sort((a, b) => (b.to - b.from) - (a.to - a.from) || b.weight - a.weight)
  const taken = new Array<number>(words.length).fill(-1)
  const kept: Hit[] = []
  hits.forEach((h, k) => {
    const size = h.to - h.from
    for (let i = h.from; i < h.to; i++) if (taken[i] >= 0 && (hits[taken[i]].to - hits[taken[i]].from > size || hits[taken[i]].topic === h.topic)) return
    for (let i = h.from; i < h.to; i++) if (taken[i] < 0) taken[i] = k
    kept.push(h)
  })
  return kept
}

/** Busca de reserva, por palavras soltas (BM25), quando nenhum nome conhecido aparece. */
function search(words: string[], lang: Lang, index: Index): { topic: string; score: number }[] {
  const useful = [...new Set(words)].filter((w) => !commonSet[lang].has(w) && index.idf.has(w))
  if (!useful.length) return []
  const sizes = [...index.bag.values()].map((c) => [...c.values()].reduce((a, b) => a + b, 0))
  const mean = sizes.reduce((a, b) => a + b, 0) / sizes.length
  return [...index.bag].map(([topic, counts], k) => ({
    topic,
    score: useful.reduce((s, w) => {
      const f = counts.get(w) ?? 0
      return s + (index.idf.get(w)! * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * sizes[k]) / mean))
    }, 0),
  })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)
}

/** Tira da pergunta os nomes do projeto, para "COMP" ou "Peso" não virarem assunto. */
function takeNames(question: string, names: string[], index: Index): { rest: string; found: string[] } {
  let rest = question
  const found: string[] = []
  for (const name of [...names].filter((n) => n.trim().length > 1).sort((a, b) => b.length - a.length)) {
    const safe = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const known = tokens(normalize(name)).map(stem).every((w) => index.vocabulary.has(w) || commonSet.pt.has(w) || commonSet.en.has(w))
    const re = new RegExp(`(^|[^\\p{L}\\p{N}_])${safe}(?![\\p{L}\\p{N}_])`, known ? 'gu' : 'giu')
    // Um nome igual a uma palavra comum só conta escrito como no projeto, e não em minúsculas.
    if (known && name === name.toLowerCase()) continue
    if (re.test(rest)) {
      found.push(name)
      rest = rest.replace(re, '$1 nomedoprojeto ')
    }
  }
  return { rest, found }
}

/** Depois destas palavras vem a circunstância, e não o assunto. */
const circumstance: Record<Lang, Set<string>> = {
  pt: new Set('em no na nos nas com para usando quando num numa sem dentro'.split(' ')),
  en: new Set('in for using with when within on under without during'.split(' ')),
}
/** Assuntos com nome de palavra comum. */
const everyday = new Set([...tool, ...broad, 'peso', 'rede', 'escala', 'poder', 'atipicos', 'curvas', 'grupos', 'serie', 'carga', 'ordem', 'concordancia', 'exame', 'classes', 'painel', 'superficie', 'funil', 'total'])
/** Desenhos de pesquisa que se reconhecem pela estrutura da frase, com qualquer tema. */
const designs: Record<Lang, [RegExp, string][]> = {
  pt: [
    [/\b(prever|previsao|explicar|saber|chance|probabilidade)( de| d?o que faz)? (quem|se (a pessoa|o aluno|o cliente|o paciente|alguem|vai))\b|\b(ou nao|sim ou nao|sim e nao|0 ou 1|zero ou um|binari[oa])\b.*\b(dependente|desfecho|resultado|prever)\b|\b(dependente|desfecho|resultado|prever)\b.*\b(ou nao|sim ou nao|sim e nao|0 ou 1|zero ou um|binari[oa])\b/, 'logistica'],
    [/\b(tabela )?(2 ?(x|por) ?2|dois por dois)\b.*\b(pequen[oa]|poucos?)\b|\b(pequen[oa]|poucos?)\b.*\b(2 ?(x|por) ?2|dois por dois)\b/, 'fisher'],
    [/\b(mesm[oa]s|mesma pessoa)\b.*\b(antes|depois|comeco|inicio|fim|final|duas vezes|dois momentos)\b|\b(antes e (o )?depois|comeco e (no )?(fim|final)|inicio e (no )?(fim|final))\b(?!.*\b(controle|tratad[oa]s?|politica|lei)\b)/, 'antesdepois'],
    [/\b([3-9]|tres|quatro|cinco|seis|sete|varios|varias|mais de (2|dois)) (\w+ )?(grupos|turmas|cursos|cidades|escolas|lojas|bairros|regioes|marcas|tratamentos|faixas|niveis|categorias|empresas|paises)\b.*\b(compar\w+|diferen\w+|media\w*|notas?)\b|\bcompar\w+ .*\b([3-9]|tres|quatro|cinco|seis|varios|varias) (grupos|turmas|cursos|cidades|escolas|lojas|bairros|regioes|marcas|tratamentos|faixas|niveis|categorias|empresas|paises)\b/, 'anova'],
    [/\b(numero|quantidade|contagem) de (?!(fator\w*|indicador\w*|pesso\w*|respondent\w*|cas\w*|segment\w*|class\w*|pergunt\w*|ite\w*|subamostr\w*|reamostr\w*))\w+.*\b(dependente|desfecho|qual (modelo|teste|analise)|que (modelo|teste|analise))\b|\b(dependente|desfecho)\b.*\b(numero|quantidade|contagem) de\b/, 'contagem'],
    [/\b(sexo|genero|estado civil|religiao|cor|raca|escolaridade|profissao|curso|bairro|partido|regiao)\b.*\b(tem|existe|ha|esta|influencia|depende|muda)?\b.*\b(relacao|relacionad[oa]|associad[oa]|associacao|depende)\b/, 'quiquadrado'],
    [/\b(alunos|professores|pacientes|funcionarios|clientes|moradores|atletas|medicos|pessoas) (de|em|por|dentro de|agrupad[oa]s em) (varias|varios|diferentes|muitas|muitos)? ?(escolas|turmas|hospitais|empresas|cidades|lojas|bairros|times|equipes|clinicas)\b/, 'multinivel'],
  ],
  en: [
    [/\b(predict|explain|know|chance|probability|likelihood)( of)? (who|whether|if (the |a )?(person|student|customer|patient|someone))\b|\b(yes ?(or|and) ?no|yes no|or not|binary|0 or 1|zero or one)\b.*\b(outcome|dependent|predict|regression)\b|\b(outcome|dependent|predict)\b.*\b(yes ?(or|and) ?no|yes no|or not|binary|0 or 1|zero or one)\b/, 'logistica'],
    [/\b(2 ?(x|by) ?2|two by two)\b.*\b(small|few)\b|\b(small|few)\b.*\b(2 ?(x|by) ?2|two by two)\b/, 'fisher'],
    [/\bsame (people|students|patients|participants|person|group|subjects)\b.*\b(before|after|start|end|beginning|twice|two times|time points)\b|\b(before and after|start and (the )?end|beginning and (the )?end)\b(?!.*\b(control|treated|policy|law)\b)/, 'antesdepois'],
    [/\b([3-9]|three|four|five|six|seven|several|more than (2|two)) (\w+ )?(groups|classes|courses|cities|schools|stores|regions|brands|treatments|levels|categories|companies|countries|neighborhoods)\b.*\b(compar\w+|differ\w*|mean\w*|grades?|scores?)\b|\bcompar\w+ .*\b([3-9]|three|four|five|six|several) (groups|classes|courses|cities|schools|stores|regions|brands|treatments|levels|categories|companies|countries|neighborhoods)\b/, 'anova'],
    [/\b(outcome|dependent)\b.*\b(number|count) of\b|\b(number|count) of (?!(factors?|indicators?|people|respondents|cases|segments|class\w*|questions|items|subsamples|samples))\w+.*\b(outcome|dependent|which (model|test|analysis)|what (model|test|analysis))\b/, 'contagem'],
    [/\b(sex|gender|marital status|religion|race|occupation|party|region|major)\b.*\b(related|relationship|associated|association|depends?|linked)\b/, 'quiquadrado'],
    [/\b(students|teachers|patients|employees|customers|residents|athletes|doctors|people) (from|in|within|nested in|of|across) (several|many|different|various)? ?(schools|classrooms|classes|hospitals|companies|cities|stores|neighborhoods|teams|clinics)\b/, 'multinivel'],
  ],
}
const refers: Record<Lang, RegExp> = {
  pt: /^(e )?(como|onde|quando) (eu )?(faco|rodo|calculo|uso|vejo|acho|testo|leio|interpreto|relato|escrevo|melhoro|resolvo|corrijo) (isso|ele|ela|esse|essa|esse teste|essa analise)?( aqui)?$|^(e )?(quem (disse|falou|definiu)|(de )?que(m| autor)|segundo que autor|de onde (saiu|vem|tiraram)|qual a fonte|segundo quem)( isso)?$|^(e )?(para que serve|quando uso|como escrevo|qual o (minimo|limite|ideal|criterio)|quanto (tem que|deve) (dar|ser))( isso)?$/,
  en: /^(and )?(how|where|when) (do|can|should) i (do|run|calculate|use|see|find|test|read|interpret|report|write|improve|fix) (it|this|that|this test)( here| up)?$|^(and )?(says who|(which|what) (author|reference|source)|according to who|who (says|said)( so| that)?|according to whom|where does (it|that|this) come from|source)$|^(and )?(what is it for|what is the (minimum|limit|cutoff|threshold|criterion)|how high should it be)$/,
}
const add = (m: Map<Intent, number>, k: Intent, n: number) => { m.set(k, (m.get(k) ?? 0) + n) }
const followUp: Record<Lang, RegExp> = {
  pt: /^(e|mas|entao|ai)\b|\b(isso|isto|disso|nisso|ele|ela|eles|elas|dele|dela|desse|dessa|esse|essa|este)\b/,
  en: /^(and|but|so|then)\b|\b(it|this|that|them|they|its|one)\b/,
}

/** Métodos e programas que o Mandu não tem: responder com o assunto vizinho enganaria. */
const elsewhere: Record<Lang, RegExp> = {
  pt: /\b(glmm|gee|gamlss|tobit|probit|garch|arch|copulas? vine|stan|jags|winbugs|openmx|mplus|lifelines|lightgbm|scikit\w*|pandas|matlab|sas|minitab|jamovi|gaussian[ao] inversa|risco relativo|razao de prevalencia|eventos? recorrentes?|diferencas? triplas?|diferencas? em diferencas? tripla|com reposicao|cochran|friedman|w de kendall|metanalise em rede|escalonamento multidimensional|wlsmv|lme4|imputacao multipla em r|validacao cruzada condicional|demonstr\w+ (matematica|do teorema)|teorema|probabilidade condicional|distribuicao (gama|beta|weibull|binomial negativa|exponencial)|cadeias? de markov|series? de fourier|metodos? generativos?|aprendizado de maquina|expli\w+ (o|este|esse) codigo|o codigo a seguir|distancia logit|calibr\w+ do escore)\b/,
  en: /\b(glmms?|gee|gamlss|tobit|probit|garch|stan|jags|winbugs|openmx|mplus|lifelines|lightgbm|scikit\w*|pandas|matlab|sas|minitab|jamovi|inverse gaussian|risk ratios?|relative risks?|prevalence ratios?|recurrent events?|triple differences?|time varying|with replacement|caliper|friedman|kendall s w|network meta analys[ie]s|multidimensional scaling|wlsmv|lme4|theorem|proof|conditional probability|(gamma|beta|weibull|negative binomial|exponential) distribution|markov chains?|fourier|the following code|explain (this|the) code|fraternal twins?|life table|generalized linear models?|biomarkers?)\b/,
}
export function match(question: string, context: Context, lang: Lang): Match {
  const m = checked(question, context, lang)
  if (m.kind !== 'topic') return m
  const likely = guess(question, lang)
  const p = likely.find((x) => x.topic === m.topic)?.p ?? 0
  const read: Read = { ...m, trust: { topic: p, intent: m.trust?.intent ?? 1 } }
  if (p >= 0.6 || m.topic === context.topic) return read
  // A pergunta é, palavra por palavra, uma das que o banco já responde.
  const [same] = situate(question, lang)
  if (same?.topic === m.topic && same.score > 0.97) return read
  // Abaixo disso o assunto sai errado uma vez em cada três. Pergunta curta que cita o nome da ficha acerta mais: responde e diz como entendeu.
  const others = likely.filter((x) => x.topic !== m.topic && x.topic !== 'nada')
  const asked = ` ${normalize(question)} `
  const named = cards[m.topic].words[lang === 'pt' ? 0 : 1].some((w) => asked.includes(` ${normalize(w)} `))
  if (others.length && (!named || question.trim().split(/\s+/).length > 6)) return { kind: 'choices', topics: [m.topic, ...others.slice(0, 2).map((x) => x.topic)], read }
  const doubt = others.filter((x) => x.p >= 0.08).slice(0, 2).map((x) => x.topic)
  return { ...read, ...(doubt.length ? { doubt } : {}) }
}
function checked(question: string, context: Context, lang: Lang): Match {
  const m = settle(question, context, lang)
  if (m.kind !== 'topic' && m.kind !== 'difference' && m.kind !== 'choices') return m
  const { rest } = takeNames(question.slice(0, 400), context.names ?? [], indexOf(lang))
  const strange = elsewhere[lang].exec(normalize(rest))?.[0]
  const topic = m.kind === 'topic' ? m.topic : m.kind === 'difference' ? m.a : m.topics[0]
  if (strange && !(m.kind === 'topic' && (cards[topic].only || cards[topic].words.some((l) => l.some((w) => normalize(w).includes(strange)))))) return { kind: 'none', near: topic, term: strange }
  // O tema da pesquisa pode ter qualquer palavra; o desenho dela é que foi reconhecido.
  if (m.kind === 'topic' && designs[lang].some(([re, id]) => id === topic && re.test(normalize(rest)))) return m
  const [likely] = guess(question, lang)
  const lost = likely?.topic === topic && likely.p >= (cards[topic].only ? 0.9 : 0.97) && unfamiliar(rest, lang).length < 3 ? [] : unfamiliar(rest, lang)
  // Pedido de uso da ferramenta com uma palavra estranha costuma ser de outro mundo: "escolher um presente".
  return lost.length >= (m.kind === 'choices' || cards[topic].only ? 1 : 2) ? { kind: 'none', ...(cards[topic].only ? {} : { near: topic, term: lost.join(', ') }) } : m
}
const familiar: Partial<Record<Lang, Set<string>>> = {}
/** Palavras longas que não aparecem em nenhuma ficha, frase ou situação, nem com uma letra trocada. */
function unfamiliar(text: string, lang: Lang): string[] {
  const known = (familiar[lang] ??= new Set([...indexOf(lang).vocabulary, ...indexOf(lang).known, ...commonSet[lang], ...vocabulary(lang), ...words(lang), 'nomedoprojeto']))
  return [...new Set(tokens(normalize(text)))].filter((w) => {
    const s = stem(w)
    if (w.length < 5 || /[\d=<>]/.test(w) || known.has(w) || known.has(s)) return false
    for (const k of known) if (k[0] === s[0] && (k.length > 5 && s.startsWith(k.slice(0, -2)) || distance(s, k, 1) <= 1)) return false
    return true
  })
}
function settle(question: string, context: Context, lang: Lang): Match {
  const own = byWords(question, context, lang)
  if (own.kind !== 'none' && own.kind !== 'choices') return own
  // Quem escreve no outro idioma também é entendido.
  const other = attempt(question, { names: context.names }, lang === 'pt' ? 'en' : 'pt')
  return other.kind === 'topic' || other.kind === 'difference' || other.kind === 'hello' || other.kind === 'thanks' ? other : own
}

/** Limites que as pessoas citam pelo número: "0,708 é o corte de quê?". */
const famous: Record<number, string> = { 0.708: 'carga', 0.08: 'srmr', 1.96: 'valort', 0.05: 'valorp', 3.3: 'vies', 0.85: 'htmt' }

/** O nome do assunto não pode servir de pista da intenção: "condição necessária", "teste de ajuste". */
function clean(normal: string, hits: Hit[], plain: string[]): string {
  if (plain.length !== normal.split(' ').length) return normal
  const out = [...plain]
  for (const h of hits.filter((x) => !broad.has(x.topic) || cards[x.topic].bands)) {
    const span = plain.slice(h.from, h.to)
    if (span.some((w) => /^(necess|minim|condic|valor|test|gui|ler|medi|explic|corte|limite|escrev|text|referenc)/.test(w)) && !/\b(meu|minha|nao|ruim|quanto|my|not|como|how|valor (minim|de ref))/.test(span.join(' '))) for (let i = h.from; i < h.to; i++) out[i] = i === h.from ? 'assunto' : ''
  }
  return out.filter(Boolean).join(' ')
}

/** Pedidos de outro mundo que usam palavras daqui: tempo, peso, equação, celular. */
const outside: Record<Lang, RegExp> = {
  pt: /\b(previsao do tempo|vai chover|clima (de|em|para)|perder peso|emagrec\w+|senha d[oa]|resolv\w+ (essa |esta |a |uma )?(equacao|conta)|quanto e [\d.]+ (x|vezes|mais|menos|dividido)|(melhor|comprar|qual) (um )?(celular|carro|notebook|time)|receita de|piada|poema|horoscopo|futebol|presidente|capital d[aeo]|sentido da vida|prova de (historia|matematica|portugues|geografia|quimica|fisica|biologia)|cotacao|dolar|traduz\w*|wordpress|(minha|a) tese (para|pra) mim|instal\w+ o (windows|office|linux)|convolucional|convolucionais|machine learning|deep learning|aprendizado de maquina|lasso|ridge|naive bayes|random forest|florestas? aleatorias?|svm|xgboost|python|cadeias? de markov)\b/,
  en: /\b(weather|lose weight|password|solve [\dxy]|solve (this |the |an )?equation|what is \d+ (plus|times|minus|divided)|(best|buy) (a |an )?(phone|car|laptop|team)|recipe|joke|poem|horoscope|football|soccer|president|capital of|meaning of life|exchange rate|stock price|translate|convolutional|machine learning|deep learning|lasso|ridge|naive bayes|random forests?|svm|svd|xgboost|keras|python|markov chain|gaussian process|multi class|classifiers?|recommender)\b/,
}
/**
 * Três leituras, da mais segura para a mais aberta: o nome do assunto, uma
 * situação quase igual a uma do banco e a tabela de pesos por assunto.
 */
function byWords(question: string, context: Context, lang: Lang): Match {
  const own = attempt(question, context, lang)
  if (outside[lang].test(normalize(question))) return { kind: 'none' }
  if (own.kind === 'hello' || own.kind === 'thanks' || own.kind === 'difference' || question.length > 400) return own
  const named = own.kind === 'topic' ? own.topic : ''
  const follows = !!named && named === context.topic
  // "Sem wifi" traz a palavra "sem", que também é a sigla de um método.
  if (named === 'seminternet') return own
  // "O que é valor-p": a pergunta inteira é o pedido e o nome do assunto.
  if (own.kind === 'topic' && !tool.has(named) && strong[lang].some(([k, re]) => k === 'oque' && re.test(own.masked))) return own
  // "Como rodo isso", depois de falar do teste t, ainda é sobre o teste t.
  if (context.topic && !tool.has(context.topic) && refers[lang].test(normalize(question))) return to(context.topic)
  const clear = !!named && !broad.has(named) && !tool.has(named)
  const [near] = situate(question, lang)
  if (near && near.score >= (clear || follows ? 0.85 : named ? 0.7 : 0.6) && near.topic !== named) {
    const index = indexOf(lang)
    // A frase do banco precisa falar do mesmo assunto que a regra achou.
    if (!named || near.score > 0.97 || findTopics(tokens(normalize(near.phrase)).map(stem).map((w) => mend(w, lang, index)), index).some((h) => h.topic === named)) return to(near.topic, near.intent)
  }
  if (near && near.topic === named && near.intent && near.score >= 0.8) return to(near.topic, near.intent)
  const [first, ...others] = guess(question, lang)
  // "Perder peso" e "cozinhar" citam palavras daqui, mas a frase inteira é de outro mundo.
  if (named && everyday.has(named) && first?.topic === 'nada' && first.p >= 0.8) return { kind: 'none' }
  // Dois assuntos citados na mesma frase: a tabela, quando tem certeza, diz qual é o principal.
  if (clear && !follows && first && first.topic !== named && first.p >= 0.95 && cards[first.topic] && findTopics(tokens(normalize(question)).map(stem).map((w) => mend(w, lang, indexOf(lang))), indexOf(lang)).some((h) => h.topic === first.topic)) return to(first.topic)
  if (clear || follows) return own
  if (!first) return own
  // "Como escrevo o resultado das hipóteses" é sobre as hipóteses, e não sobre o relatório pronto.
  if (own.kind === 'topic' && !tool.has(named) && tool.has(first.topic) && strong[lang].some(([k, re]) => (k === 'relatar' || k === 'fonte') && re.test(own.masked))) return own
  const ruled = named ? ([first, ...others].find((x) => x.topic === named)?.p ?? 0) : 0
  if (first.topic === 'nada') return first.p >= (named ? 0.8 : 0.35) ? { kind: 'none' } : own
  if (first.topic === named) return own
  if (first.p >= (named ? 0.6 : 0.33) && first.p > 3 * ruled) return to(first.topic, near?.topic === first.topic && near.score > 0.5 ? near.intent : undefined)
  if (!named && first.p >= 0.12) return { kind: 'choices', topics: [first, ...others].filter((x) => x.topic !== 'nada' && x.p > 0.05).slice(0, 3).map((x) => x.topic) }
  return own

  function to(topic: string, intent?: Intent): Match {
    const m = attempt(question, context, lang, topic)
    return m.kind === 'topic' ? { ...m, ...(intent && has(topic, intent) ? { intent, also: m.intent === intent ? m.also : m.intent } : {}) } : { kind: 'topic', topic, intent: intent ?? 'oque', values: [], names: [], sure: false, masked: '' }
  }
}
function attempt(question: string, context: Context, lang: Lang, forced?: string): Match {
  const index = indexOf(lang)
  const { rest, found } = takeNames(question.slice(0, 400), context.names ?? [], index)
  const normal = normalize(rest)
  if (!normal) return { kind: 'none' }
  if (hello[lang].test(normal)) return { kind: 'hello' }
  const plain = tokens(normal)
  const words = plain.map(stem).map((w) => mend(w, lang, index))
  const hits = findTopics(words, index)
  if (!hits.length && thanks[lang].test(normal) && plain.length <= 6) return { kind: 'thanks' }

  const score = new Map<string, number>()
  const values = [...normal.matchAll(/(?:^|[ <>=])(\d*\.?\d+)(?= |%|$)/g)].map((m) => {
    // "Passou de 0,95" e "não chegou a 0,5" ficam do lado certo do limite.
    const before = normal.slice(Math.max(0, m.index - 30), m.index + 1)
    if (/\b(nao (bateu|atingiu|chegou|passou)( a| de| em)?|abaixo( de)?|menor(es)?( que| do que)?|below|under|less than|lower than|did not reach|<)( =)? ?$/.test(before)) return Number(m[1]) - 1e-6
    if (/\b(passou de|passa de|acima( de)?|maior(es)?( que| do que)?|above|over|more than|higher than|exceeds?)( =)? ?$/.test(before)) return Number(m[1]) + 1e-4
    return Number(m[1])
  }).filter((v) => Number.isFinite(v))
  const read = readIntent(clean(normal, hits, plain), lang)
  // O assunto costuma vir antes da circunstância.
  const phrase = phrasings[lang].find(([re]) => re.test(normal))
  const main = hits.some((h) => !tool.has(h.topic))
  const first = Math.min(...hits.filter((h) => !main || !tool.has(h.topic)).map((h) => h.from))
  for (const h of hits) {
    // "Calcular a amostra" é sobre a amostra, não sobre o botão Calcular.
    if (main && tool.has(h.topic) && h.to - h.from < 2) continue
    const aside = h.from > first && plain.slice(first, h.from).some((w, i) => circumstance[lang].has(w) && hits.some((x) => x.to <= first + i && !tool.has(x.topic)))
    score.set(h.topic, Math.max(score.get(h.topic) ?? 0, h.weight * (h.from === first ? 1.2 : aside ? 0.6 : 1)))
  }
  if (phrase) score.set(phrase[1], 9)
  // "Sem wifi" não é a sigla SEM, e "what does the red x mean" não é sobre a média.
  if (phrase?.[1] === 'seminternet') score.delete('sem')
  if (phrase?.[1] === 'sinal') score.delete('media')
  // "A idade media ou modera?": aqui "media" é do verbo mediar.
  if (score.has('media') && /\bmedia\b.*\bmoder\w+|\bmoder\w+ .*\bmedia\b/.test(normal)) { score.delete('media'); score.set('mediacao', Math.max(3, score.get('mediacao') ?? 0)) }
  const solid = [...score.keys()].filter((k) => !broad.has(k) && !tool.has(k))
  if (!phrase && !solid.length) {
    if (/\b(homens|mulheres|genero|sexo|grupos|men|women|gender|groups)\b.*\b(modelo|model|caminhos?|paths?)\b/.test(normal)) score.set('grupos', 5)
    // "O que está errado no meu modelo": o resumo dos sinais.
    if (/\b(corrigir|errad[oa]|falta\w*|problemas?|arrumar|ajustar|melhorar|wrong|fix|problems?|missing|improve)\b.*\b(modelo|model|resultados?|results?)\b/.test(normal)) { score.set('relatorio', 5); add(read, 'meu', 6) }
    if (values.length > 1 && values.every((v) => v >= 500)) { score.set('bootstrap', 5); add(read, 'corte', 3) }
  }
  if (/\b(qua(l|is)|which|what) (\w+ )?(indicador\w*|item|itens|perguntas?|items?|indicators?|questions?) .*\b(tir\w+|remov\w+|exclu\w+|drop|delete|baix\w+|low|frac\w+|weak)\b/.test(normal)) { score.set('carga', 9.5); add(read, 'meu', 5) }
  if (!solid.length && /\b(nenhum\w*|nada|nao|not|no|none|nothing) (\w+ )*(signific\w+)\b/.test(normal)) { score.set('valorp', 5); add(read, 'melhorar', 3) }
  if (/\bh ?\d{1,2}[a-z]?\b/.test(normal) && !score.has('kruskal')) score.set('hipotese', 3)
  if (!score.size && /\b(recomend\w+|suger\w+|indi(ca|que)|suggest|recommend)\b.*\b(teste|analise|estatistica|metodo|test|analysis|statistics?|method)\b/.test(normal)) score.set('qualteste', 6)
  // Pessoas dentro de turmas, mas com o modelo desenhado.
  if (score.has('multinivel') && score.has('pls')) score.set('aninhado', 9)
  // "O efeito de COMP em CUSL": dois constructos do projeto pedem o caminho entre eles.
  if (found.length > 1 && [...score.keys()].every((k) => broad.has(k) || tool.has(k)) && !score.has('valorp') && !score.has('grupos')) { score.set('caminho', 5); add(read, 'meu', 3) }

  // Dados tortos: dois grupos pedem um teste, três ou mais pedem outro.
  if (/\b(nao (sao |e )?(normais|normal)|sem (distribuicao )?normal(idade)?|tortos?|non ?normal|not normal(ly distributed)?|without normality|skewed)\b/.test(normal)) {
    if (/\b([3-9]|tres|quatro|cinco|seis|varios|varias|three|four|five|six|several|more than two|mais de (dois|2)) \w+/.test(normal)) score.set('kruskal', 9)
    else if (/\b(2|dois|duas|two) (grupos|turmas|groups|classes)\b/.test(normal)) score.set('mann', 9)
  }
  // Só quando a frase não diz o nome de nenhuma análise.
  const design = designs[lang].find(([re]) => re.test(normal))
  if (design && ![...score.keys()].some((k) => !broad.has(k) && !tool.has(k) && k !== design[1] && !['grupos', 'comparar', 'constructo', 'testet'].includes(k)) && !/\b(modelo|model|constructos?|constructs?|caminhos?|paths?|pls)\b/.test(normal)) score.set(design[1], 8)
  // "r = 0,4 é forte?"
  if (!score.size && /\br (= ?|de |of |deu )?0?\.\d/.test(normal)) score.set('correlacao', 5)

  if (!score.size && values.length === 1 && famous[values[0]]) score.set(famous[values[0]], 2)
  if (forced) { score.clear(); score.set(forced, 99) }
  const ranked = [...score].sort((a, b) => b[1] - a[1])

  // Dois assuntos e uma palavra de comparação: é a diferença entre eles.
  const bare = ` ${plain.map((w, i) => (hits.some((h) => i >= h.from && i < h.to) ? 'assunto' : w)).join(' ')} `
  if (versus[lang].test(bare) && ranked.length > 1) {
    for (let i = 0; i < Math.min(4, ranked.length); i++)
      for (let j = i + 1; j < Math.min(5, ranked.length); j++) {
        const d = differenceOf(ranked[i][0], ranked[j][0])
        if (d) return { kind: 'difference', a: ranked[i][0], b: ranked[j][0], key: d.key }
      }
    const solid = ranked.filter(([k]) => !tool.has(k) && cards[k].oque)
    if (asksDifference[lang].test(bare) && solid.length > 1) return { kind: 'difference', a: solid[0][0], b: solid[1][0], key: null }
  }

  // "Pearson e Spearman", "valor-p e intervalo": irmãos citados juntos, sem outro pedido.
  if (!forced && / assunto (assunto )*(e|and|v|with|com) ((o|a|os|as|de|do|da|the) )*assunto /.test(bare) && !strong[lang].some(([, re]) => re.test(normal)) && !/\b(como (faco|fazer|calcul\w+|rod\w+)|how (do|to|can)|onde|where)\b/.test(normal)) {
    const pair = ranked.slice(0, 3).filter(([k]) => !tool.has(k)).map(([k]) => k)
    if (pair.length > 1 && siblings.has([pair[0], pair[1]].sort().join('+'))) return { kind: 'difference', a: pair[0], b: pair[1], key: differenceOf(pair[0], pair[1])?.key ?? null }
  }
  if (!forced && score.has('indireto') && /\b(direto|direct)\b/.test(normal.replace(/\b(in(direct|direto))\b/g, '')) && /\b(signific\w+|parcial|total|partial|full)\b/.test(normal)) { score.set('mediacao', 99); ranked.unshift(['mediacao', 99]) }

  let topic = ranked[0]?.[0]
  let sure = true
  const unknown = plain.filter((w, i) => w !== 'nomedoprojeto' && !commonSet[lang].has(w) && !commonSet[lang].has(words[i]) && !index.vocabulary.has(words[i]) && !index.known.has(words[i]) && !/^[\d.<>=%+]+$/.test(w))
  // Continuação da conversa: sem assunto novo, vale o anterior.
  if (!forced && context.topic && (!topic || (tool.has(topic) && !tool.has(context.topic) && ranked[0][1] < 1.1)) && (read.size || found.length || followUp[lang].test(normal)) && unknown.length <= 1 && plain.length <= 12) {
    topic = context.topic
  } else if (!topic && found.length && read.size) {
    // "Quanto deu o CUSL": um nome do projeto, sem assunto, pede os números dele.
    topic = 'constructo'
    read.set('meu', 9)
  } else if (!topic) {
    const near = search(words, lang, index)
    if (!near.length || (unknown.length && near[0].score < 6) || unknown.length > 2 * words.filter((w) => index.idf.has(w) && !commonSet[lang].has(w)).length) return { kind: 'none' }
    if (tool.has(near[0].topic) && !phrase && near[0].score < 9) return near[0].score > 5 ? { kind: 'choices', topics: near.slice(0, 3).map((x) => x.topic) } : { kind: 'none' }
    if (near[0].score > 7 && near[0].score > 1.5 * (near[1]?.score ?? 0) && !unknown.length) { topic = near[0].topic; sure = false }
    else if (near[0].score > 3.2 && !unknown.length) return { kind: 'choices', topics: near.slice(0, 3).map((x) => x.topic) }
    else return { kind: 'none' }
  } else if (!forced && tool.has(topic) && !phrase && unknown.length >= Math.max(...hits.filter((h) => h.topic === topic).map((h) => h.to - h.from))) return { kind: 'none' }

  // Muita coisa desconhecida em volta de uma palavra só: melhor perguntar que adivinhar.
  if (!forced && topic !== context.topic && !phrase && unknown.length >= 4 && Math.max(0, ...hits.filter((h) => h.topic === topic).map((h) => h.to - h.from)) < 2) return { kind: 'choices', topics: ranked.slice(0, 3).map(([k]) => k) }
  const masked = mask(plain, hits, topic)
  const { intent, also, verdict: judged, margin } = pickIntent(topic, masked, read, context, found.length > 0, values, lang)
  return { kind: 'topic', topic, intent, ...(also ? { also } : {}), ...(judged ? { verdict: judged } : {}), values, names: found, sure, masked, trust: { topic: 0, intent: margin ?? 1 } }
}

const siblings = new Set(['pearson+spearman', 'ic+valorp', 'alfa+ave', 'alfa+rhoc', 'rhoa+rhoc', 'odds+cox', 'cox+odds', 'efeito+valorp', 'micom+grupos', 'grupos+micom', 'mediacao+moderacao', 'kappa+icc', 'icc+kappa', 'did+propensao', 'fatorial+tri', 'poder+amostra', 'amostra+poder'])
/** "É aceitável?", "posso manter?": pede um julgamento, e não um conserto. */
const judging: Record<Lang, RegExp> = {
  pt: /\b(e|esta|ta|to|posso|pode|serve|passa|conta|considera\w*|preocupa|da para|bom|boa|ruim|alt[oa]|baix[oa]|aceit\w+|suficiente|ok|razoavel)\b(?!.*\b(o que|como|tir\w+|fac?o|fazer|socorro|sugere|agora|resolv\w+)\b)/,
  en: /\b(is|are|would|does|do|can|good|bad|ok|okay|acceptable|high|low|enough|pass|fine)\b(?!.*\b(what|how|remove|fix|now|help|suggest\w*|should)\b)/,
}
/** Palavras que quase sempre decidem a intenção. */
const strong: Record<Lang, [Intent, RegExp][]> = {
  pt: [
    ['oque', /^(e )?que (teste|analise|indice|medida|negocio|coisa) (e|sao) (o |a |esse |essa |isso )*assunto$/],
    ['oque', /^(e |mas )?(o que (e|sao|significa|quer dizer)|me explica( o que e)?|explique|defina|conceito de|definicao de) (o |a |os |as |um |uma |esse |essa )*(teste |metodo |analise |indice |coeficiente |tal )*(de |do |da )?assunto( (e|ou) (o |a )?(assunto|outro))?$|^(o |a )?assunto (e|significa|quer dizer) o que$/],
    ['ler', /\b(contem|inclui|passa pelo|cruza|tem) (o |um )?zero\b/],
    ['relatar', /\b(relat(o|ar|amos|ei|a)|report(o|ar)|redi[jg]\w+|escrev\w+|descrev\w+|(no|na|para o|para a) (texto|artigo|tese|dissertacao|metodo|metodologia))\b/],
    ['quando', /\b(que|qual) (o )?(teste|analise|tecnica|metodo|modelo|estatistica) (eu |que )*(uso|usar|devo|faco|fazer|serve|escolho|aplico|certo)\b|, (que|qual) (teste|analise|modelo)$/],
    ['melhorar', /\b(como|da para|posso|quero|preciso) (eu |que eu |faco para |fazer para )*(subir|subo|aumentar|aumento|elevar|melhorar|melhoro|baixar|baixo|reduzir|reduzo|diminuir|diminuo|consertar|conserto|corrigir|corrijo|resolver|resolvo)\b/],
    ['fonte', /\b(autor(es)?|referencias?|quem (disse|diz|propos|criou|fala|falou|inventou|recomenda|definiu)|de onde (vem|saiu|tiraram)|cito|citar|fonte)\b/],
    ['meu', /\b(errad[oa]|problema|falta|bom|boa|ruim)\b.*\b(no|do) meu modelo\b/],
    ['meu', /\b(algum\w*|quais|qual|houve|teve|tem) .*(no|do) meu modelo\b|\balgu(m|ma) (par|assunto|item|constructo|indicador)\b/],
  ],
  en: [
    ['oque', /^(and |so |but )?(what (is|are|does)|explain|define|meaning of|definition of) (an? |the )*(test of |analysis of )?assunto( mean| stand for| measure)?$|^assunto (meaning|definition)$/],
    ['ler', /\b(includes?|contains?|cross(es)?) zero\b/],
    ['relatar', /\b(report(ing|ed)?|write( up)?|wording|describe|in (my|the) (paper|thesis|text|methods?))\b/],
    ['quando', /\b(which|what) (is the right )?(test|analysis|technique|method|model|statistic|regression)\b(?! (is|was|did)\b)/],
    ['melhorar', /\bhow (do|can|could|should) i (bring|get|raise|increase|improve|lower|reduce|fix|solve|boost|cut)\b|\bhow to (raise|increase|improve|lower|reduce|fix|solve|boost)\b/],
    ['fonte', /\b(authors?|references?|citation|cite|who (said|says|proposed|recommends|came|invented)|come from|came from|source)\b/],
    ['meu', /\b(is|are|was|were|do|does|did) (there |any |i have )*.*\b(in|of) my (model|data)\b|\bis any (pair|item|construct)\b/],
  ],
}
/** Troca o nome do assunto por `assunto` e os demais por `outro`, para a intenção não depender deles. */
export function mask(plain: string[], hits: { topic: string; from: number; to: number }[], topic: string): string {
  const out = [...plain]
  // O casamento mais fraco não apaga palavras que dizem o que a pessoa quer.
  // "How do I report" é o pedido de como escrever, e não a página Relatório.
  for (const h of hits.filter((x) => !tool.has(x.topic) && !(x.topic === 'relatorio' && topic !== 'relatorio')).sort((a, b) => Number(a.topic === topic) - Number(b.topic === topic)))
    for (let i = h.from; i < h.to; i++) out[i] = i === h.from ? (h.topic === topic ? 'assunto' : 'outro') : ''
  return out.filter(Boolean).join(' ')
}

/** A intenção pedida e, quando a segunda também é provável, o complemento da resposta. */
function pickIntent(topic: string, masked: string, read: Map<Intent, number>, context: Context, named: boolean, values: number[], lang: Lang): { intent: Intent; also?: Intent; verdict?: true; margin?: number } {
  if (cards[topic].only) return { intent: 'oque' }
  const bare = masked.split(' ').filter((w) => !/^(assunto|e|o|a|os|as|do|da|dos|das|de|no|na|para|and|the|of|for|in|what|about|how|mas|sobre)$/.test(w))
  if (!bare.length && context.intent && context.topic) return { intent: context.intent }
  const p = scoreIntent(masked, lang)
  if (named || (read.get('meu') ?? 0) >= 8) p.set('meu', (p.get('meu') ?? 0) * 2.5)
  for (const [k, n] of p) if (!has(topic, k)) p.set(k, k === 'meu' ? 0 : n * 0.3)
  for (const [k, re] of strong[lang]) if (re.test(masked)) for (const [j, v] of p) p.set(j, j === k ? v * 6 + 0.6 : v * 0.5)
  const cited = values.map((v) => verdict(topic, v)).find((v) => v !== null)
  const asked = [...p].sort((a, b) => b[1] - a[1])[0][0]
  if (cited && ['corte', 'ler', 'melhorar', 'meu', 'oque', 'quando'].includes(asked)) {
    // Valor fora da faixa: a resposta é o que fazer. Dentro: o que ele quer dizer.
    if (!cited.good && has(topic, 'melhorar')) return judging[lang].test(masked) ? { intent: 'corte', also: 'melhorar', verdict: true } : { intent: 'melhorar', also: 'corte', verdict: true }
    return { intent: asked === 'ler' && has(topic, 'ler') ? 'ler' : 'corte', also: 'ler', verdict: true }
  }
  // Quem cita um valor quer saber se ele passa e o que ele diz: vão os dois.
  const [first, second] = [...p].sort((a, b) => b[1] - a[1])
  if (values.length && (first[0] === 'corte' || first[0] === 'ler') && has(topic, 'corte') && has(topic, 'ler')) return { intent: first[0], also: first[0] === 'corte' ? 'ler' : 'corte' }
  return { intent: first[0], ...(second[1] > 0.12 * first[1] ? { also: second[0] } : {}), margin: 1 - second[1] / (first[1] || 1) }
}
