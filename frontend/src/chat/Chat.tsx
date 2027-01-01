import { BookA, Eraser, LayoutGrid, LoaderCircle, SendHorizontal, Undo2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useT } from '../i18n.ts'
import { useModel, useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { placeOf } from '../hint/place.ts'
import { useResults } from '../state/analysis.ts'
import { useIssues } from '../ui/CalculateButton.tsx'
import { reply, tell, type Button, type Reply, type Way } from './answer.ts'
import { goHome, useAway, useInExample } from './away.ts'
import { cards } from './cards.ts'
import { deep } from './deep.ts'
import { useFacts } from './facts.ts'
import { canGo, goTo } from './go.ts'
import { match, type Match } from './match.ts'
import { mapOf } from './map.ts'
import type { Mine } from './numbers.ts'
import { listTerms, tellTerm, termAsked, termsAt, type Term } from './glossary.ts'
import { guideTo } from './guide.ts'
import { practice } from './practice.ts'
import { roomOf } from './rooms.ts'
import { askAbout, key, questionOf, type Talk } from './steps.ts'
import { useChat } from './store.ts'
import { intents, type Intent } from './types.ts'
import { switchWho, useWho, welcome, type Versus } from './who.ts'

const icon = { ok: '✓', warn: '!', bad: '✕' }
function Numbers({ of, t }: { of: Mine; t: (pt: string, en: string) => string }) {
  const says = { ok: t('atende', 'met'), warn: t('atenção', 'attention'), bad: t('não atende', 'not met') }
  return (
    <div className="chat-table" tabIndex={0} role="region" aria-label={of.title}>
      <table>
        <thead><tr><th scope="col"><span className="sr-only">{t('Item', 'Item')}</span></th>{of.columns.map((c, k) => <th key={k} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {of.lines.map((l) => (
            <tr key={l.head}>
              <th scope="row">{l.head}</th>
              {l.values.map((v, k) => <td key={k}>{v}{k === (l.at ?? 0) && l.status ? <span className={`mark ${l.status}`} title={says[l.status]}><i aria-hidden="true">{icon[l.status]}</i><span className="sr-only">{says[l.status]}</span></span> : null}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {of.more ? <p className="hint">{t(`E mais ${of.more} no relatório.`, `And ${of.more} more in the report.`)}</p> : null}
    </div>
  )
}

function Sides({ of }: { of: Versus }) {
  return (
    <div className="chat-table chat-versus">
      <table>
        <thead><tr>{of.heads.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        {of.rows.map(([aspect, a, b]) => <tbody key={aspect}><tr><th colSpan={2} scope="rowgroup">{aspect}</th></tr><tr><td>{a}</td><td>{b}</td></tr></tbody>)}
      </table>
    </div>
  )
}

export function Chat() {
  const { t, lang } = useT()
  const set = useUi((s) => s.set)
  const { turns, topic, intent, seen, trail, add, clear } = useChat()
  const practicing = useInExample()
  const { away, busy } = useAway()
  const facts = useFacts()
  const { who, choose } = useWho()
  const model = useModel()
  const project = useProject((s) => s.project)
  const dataset = project?.dataset
  const { studio, dialog, view, dataTab, section } = useUi()
  const calculated = !!useResults().estimate
  const blocked = useIssues().some((i) => i.level === 'error')
  const place = placeOf({ project, studio, dialog, view, dataTab, section, blocked, calculated })
  const talk: Talk = { seen, practice: practicing, own: !!away?.from.project, who }
  const names = useMemo(() => [...new Set([...(model?.constructs.map((c) => c.name) ?? []), ...(dataset?.columns.map((c) => c.name) ?? [])])], [model, dataset])
  const terms = useMemo(() => termsAt(place, facts.sections.find((s) => s.id === section), lang), [place, facts, section, lang])
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => { input.current?.focus() }, [])
  // A resposta começa à vista, mesmo quando é maior que o painel.
  useEffect(() => { list.current?.querySelector('.chat-turn:last-of-type')?.scrollIntoView({ block: 'start' }) }, [turns.length])

  const say = (question: string, r: Reply, about: { topic?: string; intent?: Intent; way?: Way; follows?: boolean } = {}) => add(question, r, { ...about, place })
  const answer = (question: string, m: Match, asked = question, follows = false) => say(question, reply(m, asked, facts, lang, talk), m.kind === 'topic' ? { topic: m.topic, intent: m.intent, follows } : {})
  const explain = (question: string, term: Term) => {
    say(question, tellTerm(term, terms, seen, lang))
    useChat.getState().saw(term.says)
  }
  const send = () => {
    const question = text.trim()
    if (!question) return
    setText('')
    const term = termAsked(question, place, lang)
    if (term) return explain(question, term)
    answer(question, match(question, { topic, intent, names }, lang))
  }
  const open = async (b: Button) => {
    const of = b.see!
    if (await practice(of)) {
      useChat.getState().saw(key(of, 'see'))
      // A resposta é escrita com os números do exemplo já na tela.
      useChat.setState({ pending: { label: b.label, ask: { topic: of, intent: 'oque', way: 'look' } } })
    } else say(b.label, { text: [t('O exemplo não chegou a ser calculado. Você pode tentar de novo ou seguir por aqui.', 'The example was not calculated. You can try again or go on from here.')], buttons: [b] })
  }
  const press = (b: Button) => {
    if (b.home) return void goHome()
    if (b.term) return explain(t(`O que é “${b.label}”?`, `What is “${b.label}”?`), b.term)
    if (b.terms) return say(b.label, listTerms(terms, lang))
    if (b.see) return void open(b)
    if (b.who) {
      const from = who
      choose(b.who)
      return say(from === null ? { quali: t('Sim, faço pesquisa qualitativa', 'Yes, I do qualitative research'), both: t('Uso os dois métodos', 'I use both methods'), quant: t('Não faço pesquisa qualitativa', 'I do not do qualitative research') }[b.who] : b.label, welcome(b.who, from, lang, seen), b.who === 'quali' ? { topic: 'qualitativo', intent: 'oque' } : {})
    }
    if (b.guide) return say(b.label, guideTo(b.guide, dataset ?? null, lang), { topic: 'qualteste', intent: 'oque', follows: true })
    if (b.map !== undefined) {
      const group = mapOf(lang).find((g) => g.id === b.map)
      return say(b.label, group
        ? { text: [t(`Estes são os assuntos de “${group.title}”. Escolha um.`, `These are the subjects in “${group.title}”. Choose one.`)], buttons: group.topics.map((id) => ({ ...askAbout(id, lang), label: cards[id].name[lang === 'pt' ? 0 : 1] })) }
        : { text: [t('Escolha um tema para ver os assuntos dele.', 'Choose a theme to see its subjects.')], buttons: [...mapOf(lang).map((g) => ({ label: g.title, map: g.id })), switchWho(who, lang)] })
    }
    if (b.ask) {
      const { topic: of, intent: what, way, read, question } = b.ask
      if (way && !intents.includes(way as Intent)) say(questionOf(b, lang), tell(of, way as Exclude<Way, Intent>, facts, lang, talk), { topic: of, intent: what, way, follows: true })
      else answer(questionOf(b, lang), read ?? { kind: 'topic', topic: of, intent: what, values: [], names: [], sure: true, masked: '' }, question, true)
      return
    }
    // No celular o painel cobre a tela: ele sai para mostrar o que foi aberto.
    if (matchMedia('(max-width: 760px)').matches) set({ chat: false })
    void goTo(b.go!)
  }
  // Pergunta feita por um botão de fora do painel, como os do balão.
  const pending = useChat((s) => s.pending)
  useEffect(() => {
    if (!pending || !useChat.getState().pending) return
    useChat.setState({ pending: null })
    press(pending)
  })
  const room = useMemo(() => roomOf(place, facts, lang, { seen, practice: practicing, who }), [place, facts, lang, seen, practicing, who])
  // Mudou de tela, e ela trata de outro assunto: os botões acompanham, e a conversa fica onde está.
  const before = turns.at(-1)?.place
  const moved = !busy && before !== undefined && before !== place && !!room.topic && room.topic !== topic && room.buttons.length > 0
  const shown = (r: Reply) => r.buttons.filter((b) => !b.go || canGo(b.go, facts.open, facts.data))
  const row = (buttons: Button[]) => (buttons.length ? <div className="chat-buttons">{buttons.map((b) => <button key={b.label} disabled={busy} className={`button small ${b.go || b.see || b.home ? 'primary' : ''}`} onClick={() => press(b)}>{b.label}</button>)}</div> : null)

  return (
    <aside className="chat" aria-label={t('Perguntas e respostas', 'Questions and answers')} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); set({ chat: false }) } }}>
      <header>
        <h2>{t('Pergunte ao Mandu', 'Ask Mandu')}</h2>
        {turns.length ? <button className="tool icon" onClick={() => { clear(); input.current?.focus() }} aria-label={t('Limpar a conversa', 'Clear the conversation')} title={t('Limpar a conversa', 'Clear the conversation')}><Eraser /></button> : null}
        <button className="tool icon" onClick={() => set({ chat: false })} aria-label={t('Fechar perguntas', 'Close questions')}><X /></button>
      </header>
      {trail.length > 1 ? (
        <nav className="chat-trail" aria-label={t('Caminho da conversa', 'Conversation path')}>
          {trail.map((id, k) => {
            const name = cards[id].name[lang === 'pt' ? 0 : 1]
            return <span key={id}>{k ? <i aria-hidden="true">›</i> : null}{id === topic ? <b aria-current="true">{name}</b> : <button disabled={busy} onClick={() => press(deep[id] ? { label: t('Voltar a este assunto', 'Back to this subject'), ask: { topic: id, intent: 'oque', way: 'back' } } : askAbout(id, lang))}>{name}</button>}</span>
          })}
        </nav>
      ) : null}
      <div className="chat-list" ref={list} role="log" aria-live="polite">
        <p className="chat-hello">{t('Pergunte do seu jeito: o que é uma medida, qual o limite, como ficou no seu projeto ou onde fica algo na tela. As respostas foram escritas antes, com fonte, e nada do que você digita sai deste aparelho.', 'Ask in your own words: what a measure is, what the limit is, how it turned out in your project or where something is on the screen. The answers were written beforehand, with sources, and nothing you type leaves this device.')}</p>
        {turns.length ? null : <>{room.text ? <p>{room.text}</p> : null}{row(room.buttons)}{room.also ? <><p>{t('Ou comece por aqui:', 'Or start here:')}</p>{row(room.also)}</> : null}</>}
        {turns.map(({ id, question, reply: r }) => (
          <div className="chat-turn" key={id}>
            <p className="chat-question"><span className="sr-only">{t('Você:', 'You:')} </span>{question}</p>
            <div className="chat-answer">
              {r.text.map((p, k) => <p key={k}>{p}</p>)}
              {r.issues ? <ul>{r.issues.map((i) => <li key={i}>{i}</li>)}</ul> : null}
              {r.versus ? <Sides of={r.versus} /> : null}
              {r.numbers ? <Numbers of={r.numbers} t={t} /> : null}
              {r.source ? <p className="hint">{t('Fonte do limite:', 'Source of the limit:')} {r.source}</p> : null}
              {row(shown(r))}
              {r.doubt ? <><p className="hint">{t('Se não era isso, talvez seja:', 'If that is not it, maybe:')}</p>{row(r.doubt)}</> : null}
            </div>
          </div>
        ))}
        {busy ? <p className="chat-wait" role="status"><LoaderCircle className="spin" />{t('Abrindo o exemplo e calculando…', 'Opening the example and calculating…')}</p> : null}
      </div>
      <div className="chat-foot">
        {moved ? <div className="chat-here"><p className="hint">{t(`Nesta tela: ${cards[room.topic!].name[0]}`, `On this screen: ${cards[room.topic!].name[1]}`)}</p>{row(room.buttons.slice(0, 2))}</div> : null}
        {practicing ? <button className="button small primary" disabled={busy} onClick={() => press({ label: '', home: true })}><Undo2 />{away!.from.project ? t('Voltar ao meu projeto', 'Back to my project') : t('Voltar ao início', 'Back to the start')}</button> : null}
        {terms.length ? <button className="button small" disabled={busy} onClick={() => press({ label: t('Termos desta tela', 'Terms on this screen'), terms: true })}><BookA />{t('Termos desta tela', 'Terms on this screen')}</button> : null}
        <button className="button small" disabled={busy} onClick={() => press({ label: t('Outros assuntos', 'Other subjects'), map: '' })}><LayoutGrid />{t('Outros assuntos', 'Other subjects')}</button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send() }}>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} aria-label={t('Sua pergunta', 'Your question')} placeholder={t('Ex.: minha AVE está boa?', 'E.g.: is my AVE good?')} autoComplete="off" enterKeyHint="send" />
        <button className="button primary" disabled={!text.trim()} aria-label={t('Enviar', 'Send')}><SendHorizontal /></button>
      </form>
    </aside>
  )
}
