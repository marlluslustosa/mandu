import { translator, type Lang } from '../i18n.ts'
import type { Ask, Button, Way } from './answer.ts'
import { cards, has } from './cards.ts'
import { deep, seeOf } from './deep.ts'
import { groupOf } from './map.ts'
import type { Who } from './who.ts'
import { mine, placesOf, type Facts } from './numbers.ts'
import type { Intent, P } from './types.ts'

/** O que já se sabe da conversa ao escolher os botões. */
export interface Talk {
  /** O que a pessoa já leu, como "htmt:oque". */
  seen: ReadonlySet<string>
  /** O que está na tela é o exemplo, e não o projeto dela. */
  practice: boolean
  /** Há um projeto da pessoa esperando. */
  own?: boolean
  /** De onde a pessoa vem; muda os exemplos das explicações. */
  who?: Who | null
}
type Role = Way | 'doubt' | 'base' | 'see' | 'limit'

/** Os papéis que cada resposta pede, em ordem: o que aprofunda, o que mostra e o que ajuda quem não entendeu. */
const after: Record<Exclude<Way, `d${number}`> | 'doubt', Role[]> = {
  oque: ['limit', 'meu', 'see', 'plain', 'doubt'],
  plain: ['base', 'base', 'see', 'limit'],
  corte: ['meu', 'ler', 'see', 'doubt'],
  ler: ['meu', 'doubt', 'see', 'relatar'],
  meu: ['ler', 'doubt', 'melhorar', 'relatar'],
  melhorar: ['doubt', 'relatar', 'meu', 'see'],
  relatar: ['fonte', 'doubt', 'meu', 'see'],
  quando: ['see', 'doubt', 'limit', 'fonte', 'base'],
  fonte: ['relatar', 'limit', 'see', 'doubt'],
  fazer: ['see', 'ler', 'doubt', 'base'],
  look: ['limit', 'ler', 'doubt'],
  back: ['limit', 'meu', 'doubt', 'see'],
  home: ['meu', 'melhorar', 'relatar', 'doubt'],
  doubt: ['doubt', 'meu', 'see', 'quando', 'relatar', 'base'],
}
/** O que ainda vale oferecer quando os papéis da vez já foram lidos. */
const rest: Role[] = ['oque', 'limit', 'ler', 'doubt', 'base', 'doubt', 'doubt', 'melhorar', 'quando', 'relatar', 'see', 'fazer', 'fonte', 'plain', 'base', 'base']

const MOST = 4
export const key = (topic: string, way: Way | 'see') => `${topic}:${way}`

/** O nome do botão que pergunta o que é um assunto. */
export const askName = (topic: string, lang: Lang) => deep[topic]?.ask[lang === 'pt' ? 0 : 1] ?? cards[topic].name[lang === 'pt' ? 0 : 1]
export const askAbout = (topic: string, lang: Lang): Button => ({ label: askName(topic, lang), ask: { topic, intent: 'oque' } })

/** Um efeito existe ou não; um conceito está bem medido ou não. Só uma medida tem "valor bom". */
const effects = new Set(['caminho', 'hipotese', 'valorp', 'valort', 'ic', 'bootstrap', 'indireto', 'total', 'mediacao', 'moderacao', 'controle', 'correlacao'])
const concepts = new Set(['sem', 'constructo', 'indicador', 'reflexivo', 'formativo', 'itemunico', 'ordem', 'pls', 'cbsem', 'plsc', 'convergente', 'discriminante', 'vies', 'relatorio', 'ajusteexato', 'cta'])
const noMinimum = new Set(['caminho', 'total', 'indireto', 'padronizado', 'controle', 'pcm', 'ipma'])
const differs = new Set(['comparar', 'testet', 'anova', 'mann', 'kruskal', 'ancova', 'manova', 'umaamostra', 'bayes', 'grupos', 'redes'])
/** Assuntos em que o limite responde a uma pergunta própria. */
const own: Record<string, P> = {
  quiquadrado: ['Como sei se há relação?', 'How do I know whether there is a relationship?'], fisher: ['Como sei se há relação?', 'How do I know whether there is a relationship?'],
  loglinear: ['Como sei que ligações contam?', 'How do I know which links count?'], levene: ['Como sei se variam igual?', 'How do I know whether they vary equally?'],
  normalidade: ['Como sei se é normal?', 'How do I know whether it is normal?'], likert: ['Quantos pontos uso?', 'How many points do I use?'],
  atipicos: ['Como sei quem é atípico?', 'How do I know who is atypical?'], desatencao: ['O que é um sinal forte?', 'What is a strong sign?'], exame: ['O que pede atenção?', 'What needs attention?'],
  ausentes: ['Qual é o limite?', 'What is the limit?'], nfatores: ['Como decido o número?', 'How do I decide the number?'], dif_item: ['Como sei se a pergunta muda?', 'How do I know whether the question changes?'],
  descritivas: ['Existe um valor mínimo?', 'Is there a minimum value?'],
  antesdepois: ['Como sei se mudou?', 'How do I know whether it changed?'], wilcoxon: ['Como sei se mudou?', 'How do I know whether it changed?'], mcnemar: ['Como sei se mudou?', 'How do I know whether it changed?'],
  pearson: ['Que valor é alto?', 'What is a high value?'], spearman: ['Que valor é alto?', 'What is a high value?'],
  regressao: ['Como sei o que conta?', 'How do I know what counts?'], logistica: ['Como sei o que conta?', 'How do I know what counts?'], contagem: ['Como sei se há efeito?', 'How do I know whether there is an effect?'],
  odds: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], cox: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], superficie: ['Como sei se há efeito?', 'How do I know whether there is an effect?'],
  diades: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], did: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], meta: ['Como sei se há efeito?', 'How do I know whether there is an effect?'],
  planoamostral: ['O plano pesou muito?', 'Did the design weigh much?'], risco: ['Como sei se há diferença?', 'How do I know whether there is a difference?'], valore: ['Que valor é alto?', 'What is a high value?'], lasso: ['Como ele escolhe?', 'How does it choose?'],
  floresta: ['Como sei se acerta?', 'How do I know whether it is accurate?'], shap: ['Que valor é alto?', 'What is a high value?'], correspondencia: ['Em que pontos confiar?', 'Which points to trust?'], escalonamento: ['Como sei se o mapa é bom?', 'How do I know whether the map is good?'],
  redecausas: ['Que ligações são firmes?', 'Which links are firm?'], datasdiferentes: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], controlesintetico: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], vec: ['Como sei se andam juntas?', 'How do I know whether they move together?'], pesospropensao: ['Como sei se os lados ficaram parecidos?', 'How do I know whether the sides became alike?'], curvadecisao: ['Como sei se vale a pena?', 'How do I know whether it is worth it?'],
  curvatempo: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], arima: ['Como sei se a previsão é boa?', 'How do I know whether the forecast is good?'], volatilidade: ['Como sei se há ondas?', 'How do I know whether there are waves?'], granger: ['Como sei se ajuda a prever?', 'How do I know whether it helps predict?'],
  condicional: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], proporcao: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], gama: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], descontinua: ['Como sei se há um salto?', 'How do I know whether there is a jump?'], zeros: ['Como sei se há zeros em excesso?', 'How do I know whether there are excess zeros?'],
  multinivelsimnao: ['Como sei se os grupos pesam?', 'How do I know whether the groups matter?'], dinamico: ['Como sei se dá para confiar?', 'How do I know whether it can be trusted?'],
  probit: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], tobit: ['Como sei se há efeito?', 'How do I know whether there is an effect?'], quantilica: ['Como sei se há efeito?', 'How do I know whether there is an effect?'],
  efeitosfixos: ['Como escolho entre as duas?', 'How do I choose between the two?'], errosgrupo: ['Quantos grupos bastam?', 'How many groups are enough?'], instrumento: ['O instrumento serve?', 'Does the instrument work?'],
  heckman: ['Preciso corrigir?', 'Do I need to correct?'], componentes: ['Como decido o número?', 'How do I decide the number?'],
  processo: ['Como sei se há mediação?', 'How do I know whether there is mediation?'], canonica: ['Que pares eu leio?', 'Which pairs do I read?'], imputacao: ['A partir de quantos brancos?', 'From how many blanks on?'],
  multinivel: ['Quantos grupos bastam?', 'How many groups are enough?'], aninhado: ['Quantos grupos bastam?', 'How many groups are enough?'],
  decisao: ['Como sei se ela acerta?', 'How do I know whether it gets it right?'], neural: ['Como sei se vale a pena?', 'How do I know whether it is worth it?'], discriminanteanalise: ['Como sei se separa bem?', 'How do I know whether it separates well?'],
  agrupamentos: ['Como sei se separa bem?', 'How do I know whether it separates well?'], classes: ['Quantos tipos uso?', 'How many types do I use?'], propensao: ['Que diferença é aceitável?', 'What difference is acceptable?'],
  rede: ['Posso confiar no desenho?', 'Can I trust the drawing?'], centralidade: ['Posso falar da ordem?', 'Can I talk about the order?'], painel: ['Que efeito é grande?', 'What is a large effect?'],
  crescimento: ['Como sei se descreve bem?', 'How do I know whether it describes well?'], estabilidade: ['Como sei se continuou igual?', 'How do I know whether it stayed the same?'], invariancia: ['Como sei se é igual?', 'How do I know whether it is the same?'], micom: ['Como sei se é igual?', 'How do I know whether it is the same?'],
  serie: ['Como sei se há tendência?', 'How do I know whether there is a trend?'], sobrevivencia: ['Como sei se as curvas diferem?', 'How do I know whether the curves differ?'], competitivos: ['Como sei se os grupos diferem?', 'How do I know whether the groups differ?'],
  heterogeneidade: ['Que desacordo é alto?', 'What is a high disagreement?'], funil: ['Como sei se faltam estudos?', 'How do I know whether studies are missing?'],
  amostra: ['Quantas para cada efeito?', 'How many for each effect?'], poder: ['Que poder é bom?', 'What is good power?'], fimix: ['Quantos segmentos uso?', 'How many segments do I use?'], pos: ['Como sei se valeu a pena?', 'How do I know whether it was worth it?'],
  arvore: ['Quando ela divide?', 'When does it split?'], modelos: ['Como sei qual é melhor?', 'How do I know which is better?'], plausibilidade: ['Que diferença importa?', 'What difference matters?'],
  curvas: ['Como sei se há curva?', 'How do I know whether there is a curve?'], copula: ['Como sei se há o problema?', 'How do I know whether the problem is there?'], nca: ['Como sei se é necessária?', 'How do I know whether it is necessary?'],
}
/** O botão do limite, com o nome do que a resposta traz. */
function judge(topic: string): P | undefined {
  if (topic === 'bootstrap') return ['Quantas subamostras uso?', 'How many subsamples do I use?']
  if (topic === 'hipotese') return ['Como sei se ela foi suportada?', 'How do I know whether it was supported?']
  if (topic === 'correlacao') return ['Que valor é alto?', 'What is a high value?']
  if (differs.has(topic)) return ['Como sei se há diferença?', 'How do I know whether there is a difference?']
  if (own[topic]) return own[topic]
  if (noMinimum.has(topic)) return ['Existe um valor mínimo?', 'Is there a minimum value?']
  if (['mediacao', 'moderacao', 'ic'].includes(topic)) return ['Como sei se o efeito existe?', 'How do I know whether the effect exists?']
  return concepts.has(topic) ? ['Como sei se está bom?', 'How do I know whether it is good?'] : undefined
}
export const mineName = (topic: string): P => (effects.has(topic) || !cards[topic].corte ? ['E no meu projeto?', 'And in my project?'] : ['O meu está bom?', 'Is mine good?'])

/** Algum valor do projeto não atende ao critério deste assunto. */
const failing = (topic: string, facts: Facts, lang: Lang) => facts.calculated && !!mine(facts, placesOf(topic, cards[topic], facts), [], '', lang)?.judged?.bad.length

/**
 * Os botões depois de uma resposta. Nada do que já foi lido volta; um valor fora do
 * critério passa à frente; e, quando o assunto se esgota, entram os vizinhos dele.
 */
export function steps(topic: string, way: Way, facts: Facts, lang: Lang, { seen, practice }: Talk): Button[] {
  const t = translator(lang)
  const at = lang === 'pt' ? 0 : 1
  const d = deep[topic]
  const see = seeOf(topic)
  const now = key(topic, way)
  const out: Button[] = []
  const taken = new Set<string>([now, ...(way === 'look' ? [key(topic, 'see')] : [])])
  const bad = !practice && failing(topic, facts, lang)
  // Uma porta de entrada mostra tudo o que abre.
  const most = d?.menu && !/^d\d/.test(way) ? 12 : MOST
  const put = (k: string, b: Button) => {
    if (out.length >= most || taken.has(k) || seen.has(k)) return false
    taken.add(k)
    out.push(b)
    return true
  }
  // Um assunto da ferramenta tem uma resposta só: o que aprofunda são as dúvidas dele.
  const only = !!cards[topic].only
  const ask = (intent: Intent, label: string) => !only && has(topic, intent) && put(key(topic, intent), { label, ask: { topic, intent } })
  const about = (id: string) => put(key(id, 'oque'), askAbout(id, lang))
  const add = (role: Role): unknown => {
    switch (role) {
      case 'limit': return !only && has(topic, 'corte') ? ask('corte', judge(topic)?.[at] ?? (way === 'look' ? t('O que seria um valor ruim?', 'What would a bad value be?') : t('Que valor é bom?', 'What is a good value?'))) : ask('ler', t('Como interpreto?', 'How do I read it?'))
      case 'oque': return about(topic)
      case 'ler': return ask('ler', t('Como interpreto?', 'How do I read it?'))
      case 'meu': return facts.calculated && !practice && ask('meu', mineName(topic)[at])
      case 'melhorar': return ask('melhorar', bad ? t('O que faço com o valor que não atende?', 'What do I do with the value that does not meet it?') : t('O que faço se não atender?', 'What do I do if it does not meet it?'))
      case 'relatar': return ask('relatar', t('Como escrevo isso no trabalho?', 'How do I write this in my paper?'))
      case 'quando': return ask('quando', t('Quando uso?', 'When do I use it?'))
      case 'fazer': return ask('fazer', t('Como faço aqui?', 'How do I do it here?'))
      case 'fonte': return ask('fonte', t('Qual é a fonte?', 'What is the source?'))
      case 'plain': return d?.plain && put(key(topic, 'plain'), { label: t('Ainda não entendi', 'I still do not get it'), ask: { topic, intent: 'oque', way: 'plain' } })
      case 'see': return see && put(key(topic, 'see'), { label: t(`Carregar um exemplo e ${see.does[0]}`, `Load an example and ${see.does[1]}`), see: topic })
      case 'doubt': return d?.doubts.some(({ q }, i) => put(key(topic, `d${i}`), { label: q[at], ask: { topic, intent: 'oque', way: `d${i}` } }))
      case 'base': return d?.base.some(about)
    }
  }
  if (bad && way !== 'plain') add('melhorar')
  if (d?.menu && most > MOST) {
    for (let i = 0; i < 10; i++) add(d.menu === 'base' ? 'base' : 'doubt')
    add('see')
    add('plain')
    add('fonte')
  }
  // A dúvida que fala de outro assunto abre a porta para ele.
  if (/^d\d/.test(way)) { const { to } = d.doubts[Number(way.slice(1))]; if (to) about(to) }
  if (only && way === 'oque') for (const r of ['doubt', 'doubt', 'see', 'plain'] as const) add(r)
  for (const r of after[/^d\d/.test(way) ? 'doubt' : (way as Exclude<Way, `d${number}`>)]) add(r)
  for (const r of rest) if (out.length < 3) add(r)
  const near = cards[topic].near ?? []
  for (const id of [...near, ...groupOf(topic), ...near.flatMap((x) => cards[x].near ?? []), ...Object.keys(deep)]) if (out.length < 3 && cards[id]) about(id)
  return out
}

/** A pergunta que um botão faz, como ela aparece na conversa. */
export function questionOf(b: Button, lang: Lang): string {
  const { topic, intent, way } = b.ask as Ask
  const name = cards[topic].name[lang === 'pt' ? 0 : 1]
  if (b.label === name || way === 'look' || way === 'home' || (deep[topic] && (way === undefined ? intent === 'oque' : /^d\d/.test(way)))) return b.label
  return `${name}: ${b.label}`
}
