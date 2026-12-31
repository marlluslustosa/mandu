import { acceptCompletion, autocompletion, closeBrackets, closeBracketsKeymap, completeAnyWord, type Completion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, HighlightStyle, indentOnInput, StreamLanguage, syntaxHighlighting, type StreamParser } from '@codemirror/language'
import { r as rMode } from '@codemirror/legacy-modes/mode/r'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { EditorState } from '@codemirror/state'
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { useEffect, useRef } from 'react'
import { useT } from '../i18n.ts'
import { upTo } from './code.ts'
import { complete, signature, type Hint } from './engine.ts'
import { codeOnly } from './note.ts'
import { isNote, useStudio } from './store.ts'

/** As cores que quem usa o RStudio reconhece: comentário verde, texto verde-azulado, palavra-chave azul. */
const colors = HighlightStyle.define([
  { tag: tags.comment, color: '#3b6e3b', fontStyle: 'italic' },
  { tag: tags.string, color: '#0b6b57' },
  { tag: tags.number, color: '#1d3fae' },
  { tag: [tags.keyword, tags.atom, tags.bool], color: '#1b3fb5', fontWeight: '600' },
  { tag: [tags.operator, tags.definitionOperator], color: '#55646c' },
  { tag: tags.heading, color: '#1f5c66', fontWeight: '700' },
  { tag: tags.meta, color: '#7a5aa6' },
])
/** Texto com blocos de R: dentro das três crases, as cores são as do R. */
const mixed: StreamParser<{ r: unknown; end: string; head: boolean }> = {
  name: 'rmarkdown',
  startState: () => ({ r: null, end: '', head: false }),
  copyState: (s) => ({ ...s, r: s.r ? structuredClone(s.r) : null }),
  token(stream, s) {
    if (stream.sol()) {
      const l = stream.string.trim()
      if (s.end) { if (l.startsWith(s.end) && !l.replace(/^[`~]+/, '')) { s.end = ''; s.r = null; stream.skipToEnd(); return 'meta' } } else {
        const m = l.match(/^(`{3,}|~{3,})\s*(\{\s*r\b)?/i)
        if (m) { s.end = m[1]; s.r = m[2] ? rMode.startState!(2) : null; stream.skipToEnd(); return 'meta' }
        if (l === '---') { s.head = !s.head; stream.skipToEnd(); return 'meta' }
        if (/^#{1,6}\s/.test(l)) { stream.skipToEnd(); return 'heading' }
      }
    }
    if (s.r) return rMode.token(stream, s.r)
    if (s.end) { stream.skipToEnd(); return null }
    if (stream.match(/^`[^`]+`/)) return 'string'
    stream.next()
    stream.eatWhile(/[^`]/)
    return null
  },
}
const TYPES: Record<Hint['kind'], string> = { arg: 'property', coluna: 'variable', funcao: 'function', tabela: 'class', valor: 'constant', arquivo: 'text' }
/** Completa com o que o próprio R conhece: argumentos, funções, tabelas e colunas. */
const source = (note: boolean) => async (c: CompletionContext): Promise<CompletionResult | null> => {
  const text = c.state.doc.toString()
  const code = note ? codeOnly(text) : text
  if (note && !code.split('\n')[c.state.doc.lineAt(c.pos).number - 1].trim() && text.split('\n')[c.state.doc.lineAt(c.pos).number - 1].trim()) return null
  const typed = c.matchBefore(/[\w.$@:]+$/)?.text ?? ''
  if (!c.explicit && typed.length < 2 && !/[$@]$/.test(typed)) return null
  if (/^[\d.]+$/.test(typed)) return null
  const line = upTo(code, c.pos)
  if (!line.trim()) return null
  const { ready, busy } = useStudio.getState()
  // Com o R ocupado, sobram as palavras do próprio script.
  if (ready !== 'on' || busy) return completeAnyWord(c)
  const { token, hints } = await complete(line).catch(() => ({ token: '', hints: [] as Hint[] }))
  if (c.aborted || !hints.length) return null
  const options = hints.map((h, i): Completion => ({
    label: h.label, type: TYPES[h.kind], detail: h.from, boost: 99 - i,
    ...(/[$@]/.test(h.label) ? { displayLabel: h.label.replace(/^.*[$@]/, '') } : {}),
    ...(h.kind === 'funcao' ? {
      apply: (v: EditorView, _: Completion, from: number, to: number) => {
        const open = v.state.sliceDoc(to, to + 1) === '('
        v.dispatch({ changes: { from, to, insert: h.label + (open ? '' : '()') }, selection: { anchor: from + h.label.length + 1 }, userEvent: 'input.complete' })
      },
      info: async () => { const s = await signature(h.label).catch(() => ''); if (!s) return null; const e = document.createElement('code'); e.textContent = s.length > 400 ? `${s.slice(0, 400)}…` : s; return e },
    } : {}),
    ...(h.kind === 'arg' ? { apply: h.label.replace(/=$/, ' = ') } : {}),
  }))
  return { from: c.pos - token.length, options, ...(hints.length < 70 && !/[$@:]$/.test(token) ? { validFor: /^[\w.$@:]*$/ } : {}) }
}
export interface Hand { focus(): void; /** O trecho marcado ou, sem marca, tudo o que é preciso para achar o comando da linha. */ picked(): { selected: string; code: string; line: number }; goto(line: number): void }

export function Editor({ name, start, onChange, onRun, onRunAll, handRef }: {
  name: string; start: string; onChange(v: string): void; onRun(): void; onRunAll(): void; handRef: { current: Hand | null }
}) {
  const { t } = useT()
  const box = useRef<HTMLDivElement>(null)
  const act = useRef({ onChange, onRun, onRunAll })
  useEffect(() => { act.current = { onChange, onRun, onRunAll } })
  const first = useRef(start)
  const label = t(`Script ${name}`, `Script ${name}`)
  const note = isNote(name)
  useEffect(() => {
    const view = new EditorView({
      parent: box.current!,
      state: EditorState.create({
        doc: first.current,
        extensions: [
          lineNumbers(), highlightActiveLineGutter(), highlightActiveLine(), history(), drawSelection(), indentOnInput(), bracketMatching(), closeBrackets(), highlightSelectionMatches(),
          StreamLanguage.define(note ? mixed : rMode), autocompletion({ override: [source(note)], icons: true }), syntaxHighlighting(colors), EditorState.tabSize.of(2),
          keymap.of([
            { key: 'Mod-Shift-Enter', run: () => { act.current.onRunAll(); return true } },
            { key: 'Mod-Enter', run: () => { act.current.onRun(); return true } },
            { key: 'Alt--', run: (v) => { v.dispatch(v.state.replaceSelection(' <- ')); return true } },
            { key: 'Tab', run: acceptCompletion },
            { key: 'F1', run: (v) => { const w = v.state.wordAt(v.state.selection.main.head); if (w) useStudio.setState({ side: 'help', topic: v.state.sliceDoc(w.from, w.to) }); return true } },
            ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, indentWithTab,
          ]),
          EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false' }),
          EditorView.updateListener.of((u) => { if (u.docChanged) act.current.onChange(u.state.doc.toString()) }),
        ],
      }),
    })
    handRef.current = {
      focus: () => view.focus(),
      picked: () => { const s = view.state; const { from, to, head } = s.selection.main; return { selected: s.sliceDoc(from, to), code: s.doc.toString(), line: s.doc.lineAt(head).number } },
      goto: (n) => { const l = view.state.doc.line(Math.min(Math.max(1, n), view.state.doc.lines)); view.dispatch({ selection: { anchor: l.from }, scrollIntoView: true }) },
    }
    return () => { handRef.current = null; view.destroy() }
  }, [label, handRef, note])
  return <div className="st-editor" ref={box} />
}
