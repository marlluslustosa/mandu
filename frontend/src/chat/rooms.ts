import { translator, type Lang } from '../i18n.ts'
import { starters, type Button } from './answer.ts'
import { cards, has } from './cards.ts'
import { deep, seeOf } from './deep.ts'
import type { Facts } from './numbers.ts'
import { mine, placesOf } from './numbers.ts'
import { askWho, openers } from './who.ts'
import { askAbout, key, mineName, type Talk } from './steps.ts'

/** Do que cada tela trata, do assunto principal para os vizinhos. */
const rooms: Record<string, string[]> = {
  'relatorio:summary': ['relatorio', 'pls', 'r2'], 'relatorio:paths': ['caminho', 'padronizado', 'hipotese'], 'relatorio:indirect': ['indireto', 'mediacao'], 'relatorio:totals': ['total', 'indireto'],
  'relatorio:loadings': ['carga', 'indicador', 'ave'], 'relatorio:weights': ['peso', 'formativo', 'carga'], 'relatorio:r2': ['r2', 'r2aj', 'q2'], 'relatorio:f2': ['f2', 'r2'],
  'relatorio:reliability': ['alfa', 'ave', 'rhoc'], 'relatorio:discriminant': ['htmt', 'constructo', 'fornell'], 'relatorio:vif': ['vif', 'correlacao'], 'relatorio:dimensions': ['ordem', 'constructo'],
  'relatorio:fit': ['srmr', 'nfi'], 'relatorio:bias': ['vies', 'vif'], 'relatorio:boot-paths': ['hipotese', 'valorp', 'ic'], 'relatorio:boot-indirect': ['indireto', 'ic', 'mediacao'], 'relatorio:boot-totals': ['total', 'valorp'],
  'relatorio:boot-measurement': ['bootstrap', 'valorp', 'carga'], 'relatorio:boot-htmt': ['htmt', 'ic', 'constructo'], 'relatorio:boot-r2': ['r2', 'ic'], 'relatorio:mediation': ['mediacao', 'indireto', 'ic'], 'relatorio:moderation': ['moderacao', 'caminho'],
  'relatorio:predict-items': ['plspredict', 'q2predict', 'cvpat'], 'relatorio:ipma': ['ipma', 'total'], 'relatorio:cbsem': ['cbsem', 'pls'], 'relatorio:cta': ['cta', 'reflexivo'], 'relatorio:redundancy': ['redundancia', 'formativo'], 'relatorio:pcm': ['pcm', 'mediacao'], 'relatorio:exact-fit': ['ajusteexato', 'srmr'],
  'relatorio:sample': ['amostra', 'hipotese', 'valorp'], 'relatorio:config': ['pls', 'bootstrap', 'plsc'], 'relatorio:writeup': ['escrever', 'revisor', 'citar'], 'relatorio:checklist': ['relatorio', 'revisor', 'sinal'],
  'modelo:calculado': ['caminho', 'r2', 'constructo'], 'modelo:pronto': ['sem', 'constructo', 'hipotese'], 'modelo:solto': ['hipotese', 'constructo', 'sem'], 'modelo:vazio': ['constructo', 'indicador', 'sem'],
  'janela:bootstrap': ['bootstrap', 'valorp', 'ic'], 'janela:predict': ['plspredict', 'r2'], 'janela:settings': ['plsc', 'pls'],
}
export interface Room { /** Assunto principal da tela. */ topic?: string; text: string; buttons: Button[]; /** O que também dá para fazer, sem responder à pergunta do alto. */ also?: Button[] }

/** O assunto de uma tela sem entrada própria: o da análise aberta nela. */
function subjects(place: string | null): string[] {
  if (!place) return []
  if (rooms[place]) return rooms[place]
  const [kind, id, extra] = place.split(':')
  const run = kind === 'janela' ? (id === 'data-analysis' ? `data:${extra}` : id === 'analysis' ? `model:${extra}` : id === 'sample' ? 'model:sample' : '') : kind === 'relatorio' && id === 'data' ? `data:${extra}` : ''
  const topic = run && Object.keys(cards).find((c) => cards[c].run === run)
  return topic ? [topic] : []
}

/** Como a conversa começa nesta tela: do que ela trata, como estão os números e o que dá para perguntar. */
export function roomOf(place: string | null, facts: Facts, lang: Lang, { seen, practice, who }: Talk): Room {
  const t = translator(lang)
  const at = lang === 'pt' ? 0 : 1
  const list = subjects(place)
  const [topic] = list
  if (!topic) {
    // Quem já calculou quer falar do resultado; antes disso, a primeira dúvida é por onde entrar.
    if (facts.calculated) return { text: '', buttons: starters(facts, lang) }
    const own = starters(facts, lang)
    if (!who) return { text: t('Você é um pesquisador qualitativo? Com isso eu escolho os exemplos das explicações.', 'Are you a qualitative researcher? That lets me choose the examples in the explanations.'), buttons: askWho(lang), also: [...own, ...openers('quant', lang, seen).filter((b) => b.ask?.topic === 'estatistica')] }
    return { text: t('Por onde quer começar?', 'Where would you like to start?'), buttons: facts.data ? [...own, ...openers(who, lang, seen).filter((b) => !own.some((o) => o.ask?.topic === b.ask?.topic))].slice(0, 6) : openers(who, lang, seen, 6) }
  }
  const name = cards[topic].name[at]
  const section = place!.startsWith('relatorio:') ? facts.sections.find((s) => s.id === place!.slice(10)) : undefined
  // Na tela da confiabilidade, a AVE e as três medidas de coerência dividem a mesma tabela.
  const judged = section ? mine(facts, placesOf(topic, cards[topic], facts).filter((w) => w.section === section.id), [], '', lang)?.judged : null
  const bad = judged?.bad.length ?? 0
  const state = !judged ? '' : bad ? ` ${t(bad === 1 ? 'Um valor não atende ao critério.' : `${bad} valores não atendem ao critério.`, bad === 1 ? 'One value does not meet the criterion.' : `${bad} values do not meet the criterion.`)}` : ''
  const text = section
    ? t(`Você está na parte “${section.title}” do relatório. O assunto principal aqui é ${name}.${state}`, `You are in the part “${section.title}” of the report. The main subject here is ${name}.${state}`)
    : t(`O assunto principal desta tela é ${name}. Por onde quer começar?`, `The main subject of this screen is ${name}. Where would you like to start?`)
  const buttons: Button[] = []
  const put = (k: string, b: Button) => { if (!seen.has(k) && buttons.length < 5) buttons.push(b) }
  const ask = (intent: 'melhorar' | 'meu' | 'ler' | 'quando', label: string) => { if (has(topic, intent)) put(key(topic, intent), { label, ask: { topic, intent } }) }
  if (bad && !practice) ask('melhorar', t('O que faço com o valor que não atende?', 'What do I do with the value that does not meet it?'))
  if (deep[topic]) put(key(topic, 'oque'), askAbout(topic, lang))
  else put(key(topic, 'oque'), { label: t(`${name}: o que é?`, `${name}: what is it?`), ask: { topic, intent: 'oque' } })
  if (section && facts.calculated && !practice) ask('meu', mineName(topic)[at])
  for (const id of list.slice(1)) put(key(id, 'oque'), askAbout(id, lang))
  const see = seeOf(topic)
  if (see && !practice) put(key(topic, 'see'), { label: t(`Carregar um exemplo e ${see.does[0]}`, `Load an example and ${see.does[1]}`), see: topic })
  ask('ler', t('Como interpreto?', 'How do I read it?'))
  if (!section) ask('quando', t('Quando uso?', 'When do I use it?'))
  return { topic, text, buttons }
}
