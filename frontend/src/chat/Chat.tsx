import { Eraser, SendHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useT, translator } from '../i18n.ts'
import { buildReport } from '../report/build.ts'
import { reportFacts } from '../report/facts.ts'
import { useResults } from '../state/analysis.ts'
import { useModel, useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { dataReport, runSection } from '../stats/index.ts'
import { useIssues } from '../ui/CalculateButton.tsx'
import { reply, starters, type Button, type Reply } from './answer.ts'
import { cards } from './cards.ts'
import { canGo, goTo } from './go.ts'
import { match, type Match } from './match.ts'
import type { Facts, Mine } from './numbers.ts'
import { useChat } from './store.ts'

/** O que está aberto agora, lido do mesmo lugar que o Relatório. */
function useFacts(): Facts {
  const { lang } = useT()
  const model = useModel()
  const project = useProject((s) => s.project)
  const results = useResults()
  const issues = useIssues()
  return useMemo(() => {
    const dataset = project?.dataset ?? null
    const ready = !!(model && dataset && results.input && results.estimate)
    const own = ready ? buildReport({ model, facts: reportFacts(model, dataset, results.input!), settings: project!.settings, results, lang }) : { sections: [], missing: [] }
    const runs = project?.dataRuns ?? []
    const free = dataReport(runs, dataset, translator(lang))
    return {
      open: !!project, data: !!dataset, constructs: model?.constructs.length ?? 0, calculated: ready,
      issues: issues.filter((i) => i.level === 'error').map((i) => i.message),
      sections: [...own.sections, ...free.sections], missing: [...own.missing, ...free.missing],
      runs: runs.map((r) => ({ analysis: r.id, section: runSection(r.uid) })),
    }
  }, [model, project, results, issues, lang])
}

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
              {l.values.map((v, k) => <td key={k}>{v}{k === 0 && l.status ? <span className={`mark ${l.status}`} title={says[l.status]}><i aria-hidden="true">{icon[l.status]}</i><span className="sr-only">{says[l.status]}</span></span> : null}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {of.more ? <p className="hint">{t(`E mais ${of.more} no relatório.`, `And ${of.more} more in the report.`)}</p> : null}
    </div>
  )
}

export function Chat() {
  const { t, lang } = useT()
  const set = useUi((s) => s.set)
  const { turns, topic, intent, add, clear } = useChat()
  const facts = useFacts()
  const model = useModel()
  const dataset = useProject((s) => s.project?.dataset)
  const names = useMemo(() => [...new Set([...(model?.constructs.map((c) => c.name) ?? []), ...(dataset?.columns.map((c) => c.name) ?? [])])], [model, dataset])
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => { input.current?.focus() }, [])
  // A resposta começa à vista, mesmo quando é maior que o painel.
  useEffect(() => { list.current?.querySelector('.chat-turn:last-of-type')?.scrollIntoView({ block: 'start' }) }, [turns.length])

  const answer = (question: string, m: Match, asked = question) => add(question, reply(m, asked, facts, lang), ...(m.kind === 'topic' ? [m.topic, m.intent] as const : []))
  const send = () => {
    const question = text.trim()
    if (!question) return
    setText('')
    answer(question, match(question, { topic, intent, names }, lang))
  }
  const press = (b: Button) => {
    if (b.ask) {
      const name = cards[b.ask.topic].name[lang === 'pt' ? 0 : 1]
      answer(b.label === name ? name : `${name}: ${b.label}`, b.ask.read ?? { kind: 'topic', topic: b.ask.topic, intent: b.ask.intent, values: [], names: [], sure: true, masked: '' }, b.ask.question)
      return
    }
    // No celular o painel cobre a tela: ele sai para mostrar o que foi aberto.
    if (matchMedia('(max-width: 760px)').matches) set({ chat: false })
    void goTo(b.go!)
  }
  const shown = (r: Reply) => r.buttons.filter((b) => !b.go || canGo(b.go, facts.open, facts.data))
  const row = (buttons: Button[]) => (buttons.length ? <div className="chat-buttons">{buttons.map((b) => <button key={b.label} className={`button small ${b.go ? 'primary' : ''}`} onClick={() => press(b)}>{b.label}</button>)}</div> : null)

  return (
    <aside className="chat" aria-label={t('Perguntas e respostas', 'Questions and answers')} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); set({ chat: false }) } }}>
      <header>
        <h2>{t('Pergunte ao Mandu', 'Ask Mandu')}</h2>
        {turns.length ? <button className="tool icon" onClick={() => { clear(); input.current?.focus() }} aria-label={t('Limpar a conversa', 'Clear the conversation')} title={t('Limpar a conversa', 'Clear the conversation')}><Eraser /></button> : null}
        <button className="tool icon" onClick={() => set({ chat: false })} aria-label={t('Fechar perguntas', 'Close questions')}><X /></button>
      </header>
      <div className="chat-list" ref={list} role="log" aria-live="polite">
        <p className="chat-hello">{t('Pergunte do seu jeito: o que é uma medida, qual o limite, como ficou no seu projeto ou onde fica algo na tela. As respostas foram escritas antes, com fonte, e nada do que você digita sai deste aparelho.', 'Ask in your own words: what a measure is, what the limit is, how it turned out in your project or where something is on the screen. The answers were written beforehand, with sources, and nothing you type leaves this device.')}</p>
        {turns.length ? null : row(starters(facts, lang))}
        {turns.map(({ id, question, reply: r }) => (
          <div className="chat-turn" key={id}>
            <p className="chat-question"><span className="sr-only">{t('Você:', 'You:')} </span>{question}</p>
            <div className="chat-answer">
              {r.text.map((p, k) => <p key={k}>{p}</p>)}
              {r.issues ? <ul>{r.issues.map((i) => <li key={i}>{i}</li>)}</ul> : null}
              {r.numbers ? <Numbers of={r.numbers} t={t} /> : null}
              {r.source ? <p className="hint">{t('Fonte do limite:', 'Source of the limit:')} {r.source}</p> : null}
              {row(shown(r))}
              {r.doubt ? <><p className="hint">{t('Se não era isso, talvez seja:', 'If that is not it, maybe:')}</p>{row(r.doubt)}</> : null}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send() }}>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} aria-label={t('Sua pergunta', 'Your question')} placeholder={t('Ex.: minha AVE está boa?', 'E.g.: is my AVE good?')} autoComplete="off" enterKeyHint="send" />
        <button className="button primary" disabled={!text.trim()} aria-label={t('Enviar', 'Send')}><SendHorizontal /></button>
      </form>
    </aside>
  )
}
