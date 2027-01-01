import { describe } from '../dialogs/topics.ts'
import { translator, formatNumber, type Lang } from '../i18n.ts'
import { references, screenCite, inSentence, type RefKey } from '../report/references.ts'
import { cards, differenceOf, has, type TopicId } from './cards.ts'
import { frameOf, useLook } from '../ui/look.ts'
import { pathTo, sayPath } from '../ui/menus.ts'
import type { Match, Read } from './match.ts'
import { mine, placesOf, type Facts, type Mine } from './numbers.ts'
import { normalize } from './text.ts'
import type { Term } from './glossary.ts'
import { deep, seeOf } from './deep.ts'
import { guideTo, type Answers } from './guide.ts'
import { steps, type Talk } from './steps.ts'
import type { Card, Go, Intent, P } from './types.ts'
import { verdict } from './verdict.ts'
import { switchWho, versusOf, withThemes, type Versus, type Who } from './who.ts'

/** O que mais se pode pedir de um assunto: outra explicação, a leitura do exemplo, a volta a ele ou uma das suas dúvidas. */
export type Way = Intent | 'plain' | 'look' | 'back' | 'home' | `d${number}`
export interface Ask { topic: string; intent: Intent; way?: Way; /** A pergunta que levou às opções, já lida: o botão responde a ela. */ read?: Read; question?: string }
export interface Button {
  label: string
  go?: Go
  ask?: Ask
  /** Abre o exemplo deste assunto e calcula. */
  see?: string
  /** Volta ao projeto de onde a pessoa saiu. */
  home?: true
  /** Explica um termo da tela. */
  term?: Term
  /** Lista os termos da tela. */
  terms?: true
  /** Abre o mapa de assuntos, inteiro ou em um grupo. */
  map?: string
  /** Conta se a pessoa vem da pesquisa qualitativa. */
  who?: Who
  /** Uma resposta de "Que análise eu faço?". */
  guide?: Answers
}
export interface Reply {
  text: string[]
  /** Números do projeto, copiados do relatório. */
  numbers?: Mine
  /** Duas formas de pesquisar, lado a lado. */
  versus?: Versus
  /** Avisos da própria tela, quando é por eles que a pessoa pergunta. */
  issues?: string[]
  source?: string
  buttons: Button[]
  /** Quando a leitura não é segura: outros assuntos que a pergunta pode ter pedido. */
  doubt?: Button[]
}

/** O que cada botão de continuação pergunta. */
const follow: Record<Intent, P> = {
  oque: ['O que é?', 'What is it?'], corte: ['Qual é o limite?', 'What is the limit?'], ler: ['Como interpreto?', 'How do I read it?'], meu: ['E no meu projeto?', 'And in my project?'],
  melhorar: ['Como melhoro?', 'How do I improve it?'], fazer: ['Como faço aqui?', 'How do I do it here?'], relatar: ['Como escrevo?', 'How do I write it?'], quando: ['Quando uso?', 'When do I use it?'], fonte: ['Qual é a fonte?', 'What is the source?'],
}
/** O que oferecer depois de cada resposta, em ordem. */
const next: Record<Intent, Intent[]> = {
  oque: ['meu', 'corte', 'fazer', 'quando'], corte: ['meu', 'melhorar', 'fonte'], ler: ['corte', 'meu', 'relatar'], meu: ['melhorar', 'ler', 'relatar'],
  melhorar: ['corte', 'meu', 'relatar'], fazer: ['ler', 'quando', 'oque'], relatar: ['meu', 'fonte'], quando: ['fazer', 'oque', 'fonte'], fonte: ['corte', 'relatar'],
}
const clean = (s: string) => s.replace(/_/g, '')

/** Sem conversa anterior: nada foi lido ainda. */
const fresh: Talk = { seen: new Set(), practice: false }

/** Resposta aos botões próprios dos assuntos do modelo de caminhos. */
export function tell(topic: string, way: Exclude<Way, Intent>, facts: Facts, lang: Lang, talk: Talk = fresh): Reply {
  const t = translator(lang)
  const at = lang === 'pt' ? 0 : 1
  const name = cards[topic].name[at]
  const buttons = steps(topic, way, facts, lang, talk)
  if (way === 'plain') return { text: [t('Vamos de outro jeito.', 'Let us try another way.'), deep[topic].plain![at]], buttons }
  if (way === 'back') return { text: [t(`Voltamos a ${name}. O que você quer saber agora?`, `Back to ${name}. What would you like to know now?`)], buttons }
  if (way === 'home') return { text: [t('Você voltou ao seu projeto, na mesma tela em que estava.', 'You are back in your project, on the same screen as before.')], buttons }
  if (way === 'look') {
    const see = seeOf(topic)!
    // Nos assuntos de arrumar os dados, a janela da tarefa abre sobre o exemplo, para praticar.
    const { only, go } = cards[topic]
    const hands: Button[] = only && go && 'dialog' in go && go.dialog.id !== 'import' ? [{ label: openLabel(go, lang), go }] : []
    const free = !!see.run?.startsWith('data:')
    const numbers = see.section || free ? mine(facts, placesOf(topic, free ? { run: see.run } : cards[topic], facts).filter((w) => !see.section || w.section === see.section), [], '', lang, see.table, see.look[at]) : null
    return {
      text: [(see.view ? t('Pronto: estes são os dados do exemplo.', 'Done: these are the example data.') : t('Pronto: este é o exemplo, já calculado.', 'Done: this is the example, already calculated.')) + (talk.own ? t(' O seu projeto está guardado, e você pode voltar quando quiser.', ' Your project is safe, and you can go back whenever you want.') : ''), `${t('O que olhar primeiro:', 'What to look at first:')} ${see.look[at]}`],
      ...(numbers ? { numbers } : {}), buttons: [...hands, ...buttons],
    }
  }
  return { text: [deep[topic].doubts[Number(way.slice(1))].a[at]], buttons }
}

export function reply(m: Match, question: string, facts: Facts, lang: Lang, talk: Talk = fresh): Reply {
  if (m.kind === 'topic' && m.topic === 'qualteste') return guideTo([], facts.dataset ?? null, lang)
  const r = compose(m, question, facts, lang)
  if (m.kind === 'topic' && m.intent === 'oque') {
    const quali = deep[m.topic]?.quali
    if (quali && withThemes(talk.who)) r.text.push(`${translator(lang)('Com entrevistas:', 'With interviews:')} ${quali[lang === 'pt' ? 0 : 1]}`)
    if (m.topic === 'qualitativo') r.versus = versusOf(lang)
  }
  if (m.kind === 'topic' && !deep[m.topic] && !cards[m.topic].only && !talk.practice && !talk.seen.has(`${m.topic}:see`)) {
    const see = seeOf(m.topic)
    if (see) r.buttons = [...r.buttons.slice(0, 4), { label: translator(lang)(`Carregar um exemplo e ${see.does[0]}`, `Load an example and ${see.does[1]}`), see: m.topic }]
  }
  if (m.kind === 'topic' && deep[m.topic]) {
    // Primeiro o que leva a algum lugar, depois os passos da conversa.
    const go = r.buttons.filter((b) => b.go)
    r.buttons = [...go, ...steps(m.topic, m.intent, facts, lang, talk)].slice(0, deep[m.topic].menu ? 12 : 5)
    if (m.topic === 'qualitativo') r.buttons.push(switchWho(talk.who, lang))
  }
  if (m.kind !== 'topic' || !m.doubt?.length) return r
  const at = lang === 'pt' ? 0 : 1
  return {
    ...r, text: [translator(lang)(`Entendi que a pergunta é sobre ${cards[m.topic].name[0]}.`, `I understood the question is about ${cards[m.topic].name[1]}.`), ...r.text],
    doubt: m.doubt.map((id) => ({ label: cards[id].name[at], ask: { topic: id, intent: !cards[id].only && has(id, m.intent) ? m.intent : 'oque' } })),
  }
}
function compose(m: Match, question: string, facts: Facts, lang: Lang): Reply {
  const t = translator(lang)
  const pick = (p: P) => p[lang === 'pt' ? 0 : 1]
  const nameOf = (id: string) => pick(cards[id].name)
  const about = (id: string): Button => ({ label: nameOf(id), ask: { topic: id, intent: 'oque' } })
  if (m.kind === 'hello') return { text: [t('Olá! Pergunte sobre estatística, sobre os seus resultados ou sobre onde fica algo na ferramenta.', 'Hello! Ask about statistics, about your results or about where something is in the tool.')], buttons: starters(facts, lang) }
  if (m.kind === 'thanks') return { text: [t('De nada! Se surgir outra dúvida, é só perguntar.', 'You are welcome! If another question comes up, just ask.')], buttons: [] }
  if (m.kind === 'none' && m.near)
    return {
      text: [t(`Não tenho resposta escrita sobre isso (“${m.term}”) e prefiro não adivinhar. O assunto mais perto que conheço é ${cards[m.near].name[0]}.`, `I have no written answer about that (“${m.term}”) and I would rather not guess. The closest subject I know is ${cards[m.near].name[1]}.`)],
      buttons: [about(m.near)],
    }
  if (m.kind === 'none') return { text: [t('Não sei responder a isso. Conheço as análises do Mandu, os critérios do relatório e onde fica cada coisa na tela. Tente com o nome da medida ou do teste.', 'I do not know how to answer that. I know the analyses in Mandu, the report criteria and where each thing is on the screen. Try the name of the measure or test.')], buttons: starters(facts, lang) }
  if (m.kind === 'choices') {
    const { read } = m
    const option = (id: string): Button => {
      const intent: Intent = read && !cards[id].only && has(id, read.intent) ? read.intent : 'oque'
      return { label: nameOf(id), ask: { topic: id, intent, ...(read ? { read: { ...read, topic: id, intent }, question } : {}) } }
    }
    return { text: [t('Não tenho certeza do assunto. É sobre um destes? Se não for, escreva de novo com o nome da medida ou do teste.', 'I am not sure about the subject. Is it about one of these? If not, write it again with the name of the measure or test.')], buttons: m.topics.map(option) }
  }
  if (m.kind === 'difference') {
    const d = m.key ? differenceOf(m.a, m.b) : null
    const text = d ? [pick(d.text)] : [m.a, m.b].flatMap((id) => (cards[id].oque ? [`${nameOf(id)}: ${pick(cards[id].oque)}`] : []))
    return { text, buttons: [about(m.a), about(m.b)] }
  }

  const { topic, intent } = m
  const c: Card = cards[topic]
  const buttons: Button[] = []
  const text: string[] = []
  if (c.only) {
    const issues = topic === 'bloqueado' && facts.open ? facts.issues : []
    if (topic === 'bloqueado' && facts.open && !issues.length) text.push(t('Neste momento não há nada impedindo o cálculo.', 'Right now nothing prevents the calculation.'))
    if (issues.length) text.push(t('Falta resolver isto antes de calcular:', 'Fix this before calculating:'))
    const lead = deep[topic]?.lead
    if (lead) text.push(pick(lead))
    text.push(...(issues.length ? [] : [pick(c.only)]))
    if (c.go) buttons.push({ label: openLabel(c.go, lang), go: c.go })
    return { text, ...(issues.length ? { issues } : {}), buttons: [...buttons, ...(c.near ?? []).filter((id) => cards[id]).slice(0, 3).map(about)] }
  }

  let numbers: Mine | undefined
  let source: string | undefined
  let shown: Intent[] = [intent]
  // Um valor citado: primeiro o que se diz dele.
  const cited = m.verdict ? m.values.map((v) => verdict(topic, v)).find((v) => v !== null) : null
  if (cited) text.push(`${nameOf(topic)} ${t('de', 'of')} ${value(cited.value, lang)} ${pick(cited.says)}.`)

  const say = (k: Intent) => {
    if (k === 'meu') {
      const got = own(topic, c, m, question, facts, lang)
      text.push(...got.text)
      numbers = got.numbers
      buttons.push(...got.buttons)
    } else if (k === 'fonte') {
      const got = sources(c, lang)
      text.push(...got)
    } else if (k === 'fazer') {
      text.push(c.fazer ? pick(c.fazer) : path(c, facts, lang))
      const go: Go | undefined = c.go ?? (c.run ? { run: c.run } : c.section ? { section: c.section } : undefined)
      if (go) buttons.push({ label: openLabel(go, lang), go })
    } else if (k === 'oque' && !c.oque && c.run) text.push(describe(c.run, t).lead)
    else if (c[k]) text.push(pick(c[k]))
    if (k === 'corte' && c.limit?.length) source = c.limit.map((l) => screenCite(...l)).join('; ')
  }
  if (!has(topic, intent)) {
    // Sem texto próprio para o que foi pedido, a resposta diz isso, em vez de fingir que respondeu.
    text.push(t(`Ainda não tenho uma resposta escrita para isso sobre ${nameOf(topic)}. O que sei:`, `I do not have a written answer for that about ${nameOf(topic)} yet. What I know:`))
    shown = ['oque']
    say('oque')
  } else {
    say(intent)
    if (m.also && has(topic, m.also)) { shown.push(m.also); say(m.also) }
  }
  for (const k of next[intent]) if (!shown.includes(k) && has(topic, k) && (k !== 'meu' || facts.open)) buttons.push({ label: pick(follow[k]), ask: { topic, intent: k } })
  if (!shown.includes('fazer') && !next[intent].includes('fazer') && buttons.length < 3 && has(topic, 'fazer')) buttons.push({ label: pick(follow.fazer), ask: { topic, intent: 'fazer' } })
  return { text, ...(numbers ? { numbers } : {}), ...(source ? { source } : {}), buttons: buttons.filter((b, i, a) => a.findIndex((x) => x.label === b.label) === i).slice(0, 4) }
}

/** Mostra o valor como a pessoa o entende, sem zeros à toa. */
const value = (v: number, lang: Lang) => formatNumber(v, lang, Math.min(3, Math.max(2, (String(Math.round(v * 1000) / 1000).split('.')[1] ?? '').length)))

export function starters(facts: Facts, lang: Lang): Button[] {
  const t = translator(lang)
  const b = (topic: TopicId, intent: Intent, pt: string, en: string): Button => ({ label: t(pt, en), ask: { topic, intent } })
  if (facts.calculated) return [b('relatorio', 'meu', 'Meu modelo está bom?', 'Is my model good?'), b('hipotese', 'meu', 'Minhas hipóteses foram aceitas?', 'Were my hypotheses supported?'), b('relatorioanalise', 'oque', 'Como escrevo os resultados?', 'How do I write the results?')]
  if (facts.data) return [b('qualteste', 'oque', 'Que análise eu faço?', 'Which analysis should I do?'), b('desenhar', 'oque', 'Como desenho o modelo?', 'How do I draw the model?'), b('bloqueado', 'oque', 'Por que não calcula?', 'Why does it not calculate?')]
  return [b('guiada', 'oque', 'Por onde começo?', 'Where do I start?'), b('importar', 'oque', 'Como trago meus dados?', 'How do I bring my data?'), b('qualteste', 'oque', 'Que análise eu faço?', 'Which analysis should I do?')]
}

/** O caminho dos menus, com os mesmos nomes da tela. */
function path(c: Card, facts: Facts, lang: Lang): string {
  const t = translator(lang)
  if (c.run) {
    const { question } = describe(c.run, t)
    const look = frameOf(useLook.getState().look)
    const menu = look === 'mandu' ? null : pathTo(look, t, c.run)
    if (menu) return `${c.run.startsWith('data:') ? '' : t('Com o modelo desenhado: ', 'With the model drawn: ')}${sayPath(menu, t)}.`
    return c.run.startsWith('data:')
      ? t(`Abra Calcular, depois “Outras análises, só com os dados…” e escolha “${question}”.`, `Open Calculate, then “Other analyses, data only…” and choose “${question}”.`)
      : t(`Com o modelo desenhado, abra Calcular, depois “Mais análises…” e escolha “${question}”.`, `With the model drawn, open Calculate, then “More analyses…” and choose “${question}”.`)
  }
  const s = facts.sections.find((x) => x.id === c.section) ?? facts.missing.find((x) => x.id === c.section)
  return s ? t(`Está no Relatório, na parte “${s.title}”.`, `It is in the Report, in the part “${s.title}”.`) : t('Clique em Calcular: o resultado aparece no Relatório.', 'Click Calculate: the result appears in the Report.')
}
function sources(c: Card, lang: Lang): string[] {
  const t = translator(lang)
  const by = c.by ?? []
  const limits = c.limit ?? []
  const names = (list: RefKey[]) => list.map((k) => clean(inSentence(k, lang))).join('; ')
  const full = [...new Set([...by, ...limits.map(([k]) => k)])].map((k) => references[k].full.replaceAll('**', ''))
  return [
    ...(by.length ? [t(`Quem propôs: ${names(by)}.`, `Proposed by: ${names(by)}.`)] : []),
    ...(limits.length ? [t(`De onde vem o limite: ${limits.map((l) => screenCite(...l)).join('; ')}.`, `Where the limit comes from: ${limits.map((l) => screenCite(...l)).join('; ')}.`)] : []),
    ...full,
  ]
}
export function openLabel(go: Go, lang: Lang): string {
  const t = translator(lang)
  if ('run' in go) return t('Abrir esta análise', 'Open this analysis')
  if ('section' in go) return t('Ver no relatório', 'See in the report')
  if ('view' in go) return { data: t('Ir para Dados', 'Go to Data'), model: t('Ir para Modelo', 'Go to Model'), report: t('Ir para Relatório', 'Go to Report') }[go.view]
  if ('act' in go) return { calculate: t('Calcular', 'Calculate'), home: t('Ir para o início', 'Go to the start'), tutorial: t('Abrir o tutorial', 'Open the tutorial'), language: t('Mudar para inglês', 'Switch to Portuguese'), undo: t('Desfazer', 'Undo'), arrange: t('Organizar', 'Arrange'), save: t('Salvar arquivo .mandu', 'Save .mandu file'), studio: t('Abrir a tela RStudio-like', 'Open the RStudio-like screen') }[go.act]
  return t('Abrir', 'Open')
}

/** Os números do projeto, ou o motivo de eles não existirem ainda. */
function own(topic: string, c: Card, m: Extract<Match, { kind: 'topic' }>, question: string, facts: Facts, lang: Lang): { text: string[]; numbers?: Mine; buttons: Button[] } {
  const t = translator(lang)
  const name = c.name[lang === 'pt' ? 0 : 1]
  const calculate: Button = { label: t('Calcular', 'Calculate'), go: { act: 'calculate' } }
  if (!facts.open || !facts.data) return { text: [t('Ainda não há dados abertos, então não tenho números seus para mostrar. Importe a planilha ou abra um exemplo.', 'There is no data open yet, so I have no numbers of yours to show. Import the spreadsheet or open an example.')], buttons: [{ label: t('Importar dados', 'Import data'), go: { dialog: { id: 'import' } } }, { label: t('Abrir exemplo', 'Open example'), go: { dialog: { id: 'examples' } } }] }
  const q = normalize(question)
  const at = topic === 'constructo' ? constructPlaces : placesOf(topic, c, facts)
  const free = !!c.run?.startsWith('data:') && !c.section
  if (!facts.calculated && !free) {
    if (!facts.constructs) return { text: [t('Ainda não há modelo desenhado, então não há este número. Desenhe os constructos e calcule.', 'There is no model drawn yet, so this number does not exist. Draw the constructs and calculate.')], buttons: [{ label: t('Ir para Modelo', 'Go to Model'), go: { view: 'model' } }] }
    if (facts.issues.length) return { text: [t(`O modelo ainda não pode ser calculado: ${facts.issues[0]}`, `The model cannot be calculated yet: ${facts.issues[0]}`)], buttons: [{ label: t('Ir para Modelo', 'Go to Model'), go: { view: 'model' } }] }
    return { text: [t('O modelo ainda não foi calculado, ou mudou depois do último cálculo. Clique em Calcular e pergunte de novo.', 'The model has not been calculated yet, or changed after the last calculation. Click Calculate and ask again.')], buttons: [calculate] }
  }
  const got = mine(facts, at, m.names, q, lang)
  if (!got && free) return { text: [t('Esta análise ainda não foi feita neste projeto, ou os dados mudaram depois dela. Os números aparecem aqui quando ela for calculada.', 'This analysis has not been done in this project yet, or the data changed after it. The numbers appear here once it is calculated.')], buttons: [{ label: openLabel({ run: c.run! }, lang), go: { run: c.run! } }] }
  if (!got) {
    const gone = facts.missing.find((x) => at.some((w) => w.section === x.id)) ?? (/^boot|mediation/.test(at[0]?.section ?? '') ? facts.missing.find((x) => x.group === 'boot') : undefined)
    if (gone) {
      const go: Go = gone.needs === 'bootstrap' ? { dialog: { id: 'bootstrap' } } : gone.needs === 'predict' ? { dialog: { id: 'predict' } } : { section: gone.id }
      const what = gone.needs === 'bootstrap' ? 'Bootstrapping' : gone.needs === 'predict' ? 'PLSpredict' : `“${gone.title}”`
      return {
        text: [gone.stale ? t(`Algo mudou depois do último cálculo, e este resultado foi descartado. Rode de novo: ${what}.`, `Something changed after the last calculation, and this result was discarded. Run again: ${what}.`) : t(`Para ter este resultado, falta rodar: ${what}.`, `To get this result, you still need to run: ${what}.`)],
        buttons: [{ label: openLabel(go, lang) === t('Abrir', 'Open') ? t(`Abrir ${what}`, `Open ${what}`) : openLabel(go, lang), go }],
      }
    }
    return { text: [absent[topic]?.[lang === 'pt' ? 0 : 1] ?? t(`O seu relatório não tem “${name}”: não se aplica a este modelo ou a análise ainda não foi feita.`, `Your report does not have “${name}”: it does not apply to this model or the analysis has not been done yet.`)], buttons: c.run ? [{ label: openLabel({ run: c.run }, lang), go: { run: c.run } }] : [] }
  }
  const text: string[] = []
  const show = (l: Mine['lines'][number]) => `${l.head} (${l.values[0]})`
  if (m.names.length && !got.named) text.push(t(`Não encontrei ${m.names.join(', ')} nesta parte do relatório. Veja os valores que existem:`, `I did not find ${m.names.join(', ')} in this part of the report. These are the values available:`))
  if (got.top) text.push(/\b(menor|frac|baix|pior|low|small|weak|worst)/.test(q) ? t(`O menor é ${show(got.top)}.`, `The lowest is ${show(got.top)}.`) : t(`O maior é ${show(got.top)}.`, `The highest is ${show(got.top)}.`))
  if (/\bh ?\d+\b/.test(q)) text.push(t('O número da hipótese é o da aba Hipóteses, ao lado do desenho, e segue a ordem em que as setas foram criadas. Confira se é a mesma ordem do seu trabalho.', 'The number of the hypothesis is the one in the Hypotheses tab, beside the drawing, and follows the order in which the arrows were created. Check whether it is the same order as in your paper.'))
  if (got.weak) {
    const { total, lines } = got.weak
    const kind = topic === 'hipotese' ? t('Hipóteses com efeito significativo', 'Hypotheses with a significant effect') : t('Efeitos significativos', 'Significant effects')
    text.push(`${kind}: ${total - lines.length} ${t('de', 'of')} ${total}.${lines.length ? ` ${t('Sem significância', 'Not significant')}: ${lines.slice(0, 6).map((l) => l.head).join('; ')}${lines.length > 6 ? t(` e mais ${lines.length - 6}`, ` and ${lines.length - 6} more`) : ''}.` : ''}`)
    if (topic === 'hipotese') text.push(t('Confira também se o sinal é o que você previu: um efeito significativo com o sinal contrário não apoia a hipótese.', 'Also check whether the sign is the one you expected: a significant effect with the opposite sign does not support the hypothesis.'))
  } else if (got.judged) {
    const { ok, warn, bad } = got.judged
    const total = ok + warn.length + bad.length
    const list = (x: Mine['lines']) => x.slice(0, 5).map(show).join(', ') + (x.length > 5 ? t(` e mais ${x.length - 5}`, ` and ${x.length - 5} more`) : '')
    if (!warn.length && !bad.length) text.push(total === 1 ? t('Atende ao critério.', 'It meets the criterion.') : t(`Os ${total} valores atendem ao critério.`, `All ${total} values meet the criterion.`))
    else text.push([bad.length ? t(`Não atendem: ${list(bad)}.`, `Not met: ${list(bad)}.`) : '', warn.length ? t(`Pedem atenção: ${list(warn)}.`, `Need attention: ${list(warn)}.`) : '', ok ? t(`Atendem: ${ok} de ${total}.`, `Met: ${ok} of ${total}.`) : ''].filter(Boolean).join(' '))
  } else if (!got.top) text.push(t(`${name}, no seu projeto:`, `${name}, in your project:`))
  return { text, numbers: got, buttons: [{ label: t('Ver no relatório', 'See in the report'), go: { section: got.section } }] }
}
/** "Quanto deu o CUSL", sem dizer a medida: o R² dele ou, se nada o explica, a qualidade da medida. */
const constructPlaces = [{ section: 'r2', cols: [0, 2] }, { section: 'reliability', cols: [0, 2, 3] }]
const absent: Record<string, P> = {
  mediacao: ['Seu modelo não tem mediação: nenhum constructo fica no meio do caminho entre outros dois.', 'Your model has no mediation: no construct lies on the way between two others.'],
  indireto: ['Seu modelo não tem efeito indireto: nenhum constructo fica no meio do caminho entre outros dois.', 'Your model has no indirect effect: no construct lies on the way between two others.'],
  moderacao: ['Seu modelo não tem moderação. Para criar uma, selecione uma seta e escolha o moderador no painel à direita.', 'Your model has no moderation. To create one, select an arrow and choose the moderator in the panel on the right.'],
  formativo: ['Seu modelo não tem constructo formativo.', 'Your model has no formative construct.'],
  ordem: ['Seu modelo não tem constructo de ordem superior.', 'Your model has no higher-order construct.'],
  htmt: ['O HTMT compara pares de constructos reflexivos com mais de uma pergunta, e seu modelo não tem um par assim.', 'HTMT compares pairs of reflective constructs with more than one question, and your model has no such pair.'],
}
