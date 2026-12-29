import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, HighlightStyle, indentOnInput, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { r as rMode } from '@codemirror/legacy-modes/mode/r'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { EditorState } from '@codemirror/state'
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { useEffect, useRef } from 'react'
import { useT } from '../i18n.ts'

/** As cores que quem usa o RStudio reconhece: comentário verde, texto verde-azulado, palavra-chave azul. */
const colors = HighlightStyle.define([
  { tag: tags.comment, color: '#3b6e3b', fontStyle: 'italic' },
  { tag: tags.string, color: '#0b6b57' },
  { tag: tags.number, color: '#1d3fae' },
  { tag: [tags.keyword, tags.atom, tags.bool], color: '#1b3fb5', fontWeight: '600' },
  { tag: [tags.operator, tags.definitionOperator], color: '#55646c' },
])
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
  useEffect(() => {
    const view = new EditorView({
      parent: box.current!,
      state: EditorState.create({
        doc: first.current,
        extensions: [
          lineNumbers(), highlightActiveLineGutter(), highlightActiveLine(), history(), drawSelection(), indentOnInput(), bracketMatching(), highlightSelectionMatches(),
          StreamLanguage.define(rMode), syntaxHighlighting(colors), EditorState.tabSize.of(2),
          keymap.of([
            { key: 'Mod-Shift-Enter', run: () => { act.current.onRunAll(); return true } },
            { key: 'Mod-Enter', run: () => { act.current.onRun(); return true } },
            { key: 'Alt--', run: (v) => { v.dispatch(v.state.replaceSelection(' <- ')); return true } },
            ...defaultKeymap, ...searchKeymap, ...historyKeymap, indentWithTab,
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
  }, [label, handRef])
  return <div className="st-editor" ref={box} />
}
