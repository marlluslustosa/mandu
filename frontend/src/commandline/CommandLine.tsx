import { CornerDownLeft } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { create } from 'zustand'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { dataDefinition, runSection } from '../stats/index.ts'
import { useCommands, type Command } from '../ui/commands.ts'
import { Modal } from '../ui/Modal.tsx'
import { commandOf, complete, typed } from './parse.ts'
import { linesOf, runLine, type Said } from './run.ts'
import { findWord, windows, words } from './words.ts'

/** O que está escrito na linha, para o histórico e a lista de variáveis também escreverem nela. */
const useLine = create<{ text: string; /** Digitados nesta visita, do mais antigo ao mais novo. */ past: string[]; write(text: string): void }>((set) => ({ text: '', past: [], write: (text) => { set({ text }); document.getElementById('command')?.focus() } }))
const names = [...words.map((w) => w.name), ...Object.keys(windows)].sort()

/** A linha de comando, embaixo de todas as telas. */
export function CommandLine() {
  const { t, x } = useT()
  const dataset = useProject((s) => s.project?.dataset ?? null)
  const { text, past } = useLine()
  const set = useLine.setState
  const commands: Record<string, Command> = useCommands()
  const [said, setSaid] = useState<(Said & { line: string }) | null>(null)
  const [busy, setBusy] = useState(false)
  const at = useRef<number | null>(null)
  const { from, list } = complete(text, dataset, names)
  const word = findWord(/^\s*(?:(?:bysort|bys|by)\s[^:]*:\s*)?([a-z_]\w*)/i.exec(text)?.[1].toLowerCase() ?? '')
  const take = (v: string) => useLine.getState().write(`${text.slice(0, from)}${v} `)
  const go = async (source: string) => {
    const lines = linesOf(source)
    if (!lines.length || busy) return
    setBusy(true)
    at.current = null
    try {
      for (const line of lines) {
        set((s) => ({ text: '', past: [...s.past.filter((p) => p !== line), line].slice(-100) }))
        const r = await runLine(line, (id) => commands[id].run())
        setSaid({ ...r, line })
        // Como em um do-file, o primeiro erro para tudo; a linha volta, para corrigir.
        if (r.kind === 'error') { set({ text: line }); break }
      }
    } finally {
      setBusy(false)
    }
  }
  const recall = (step: number) => {
    const next = Math.min(past.length, Math.max(0, (at.current ?? past.length) + step))
    at.current = next
    set({ text: past[next] ?? '' })
  }
  return (
    <section className="command" aria-label={t('Linha de comando', 'Command line')}>
      <div className="command-out" aria-live="polite">
        {text.trim() ? list.length ? <span className="command-list">{list.map((v) => <button key={v} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => take(v)}>{v}</button>)}<small>{t('Tab completa', 'Tab completes')}</small></span> : null : null}
        {text.trim() && !said && word && !list.length ? <span className="command-form"><code>{x(word.form)}</code> {x(word.what)}</span> : null}
        {said && !(text.trim() && list.length) ? <span className={`command-said ${said.kind}`}><code>. {said.line}</code>{said.text ? <> {said.text}</> : null}</span> : null}
        {!text.trim() && !said ? <span className="command-form">{t('Escreva um comando, como', 'Type a command, such as')} <code>{x(words[13].form)}</code>. {t('Ou', 'Or')} <button className="link" onClick={() => useUi.getState().set({ dialog: { id: 'stata' } })}>{t('veja todos', 'see them all')}</button>.</span> : null}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void go(text) }}>
        <label htmlFor="command">{t('Comando', 'Command')}</label>
        <input
          id="command" value={text} data-private autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" readOnly={busy}
          onChange={(e) => { set({ text: e.target.value }); if (said) setSaid(null) }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text')
            if (linesOf(pasted).length < 2) return
            e.preventDefault()
            void go(text + pasted)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Tab' && !e.shiftKey && text.trim() && list.length) { e.preventDefault(); take(list[0]) }
            else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); recall(-1) }
            else if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); recall(1) }
            else if (e.key === 'Escape') set({ text: '' })
          }}
        />
        <button className="button small" disabled={busy || !text.trim()} aria-label={t('Executar o comando', 'Run the command')}><CornerDownLeft /><span>{t('Executar', 'Run')}</span></button>
      </form>
    </section>
  )
}

/** Cada análise do projeto, escrita como comando, venha ela da linha ou dos menus. */
export function HistoryPane() {
  const { t } = useT()
  const runs = useProject((s) => s.project?.dataRuns)
  const dataset = useProject((s) => s.project?.dataset ?? null)
  const section = useUi((s) => s.section)
  const set = useUi((s) => s.set)
  return (
    <aside className="desk-pane history" aria-label={t('Histórico', 'History')}>
      <h2>{t('Histórico', 'History')}</h2>
      {runs?.length ? (
        <ol>{runs.map((r) => {
          const id = r.id as DataAnalysisId
          const command = commandOf(id, r.options, dataset)
          return (
            <li key={r.uid} className={section === runSection(r.uid) ? 'is-active' : ''}>
              <button title={t('Abre o resultado e põe o comando na linha, para mudar e rodar de novo', 'Opens the result and puts the command on the line, to change and run again')} onClick={() => { set({ view: 'report', section: runSection(r.uid) }); if (command) useLine.getState().write(command) }}>
                {command ? <code>{command}</code> : dataDefinition(id, t).title(r.options)}
              </button>
            </li>
          )
        })}</ol>
      ) : <p>{t('Cada análise que você fizer, pela linha ou pelos menus, aparece aqui como comando.', 'Each analysis you run, from the line or from the menus, appears here as a command.')}</p>}
    </aside>
  )
}

/** Um clique escreve o nome na linha de comando. */
export function VariablesPane() {
  const { t } = useT()
  const dataset = useProject((s) => s.project?.dataset ?? null)
  const [find, setFind] = useState('')
  const shown = useMemo(() => dataset?.columns.filter((c) => `${c.name} ${c.label ?? ''}`.toLowerCase().includes(find.trim().toLowerCase())) ?? [], [dataset, find])
  if (!dataset) return null
  const add = (name: string) => { const { text, write } = useLine.getState(); write(`${text}${!text || /[\s(]$/.test(text) ? '' : ' '}${typed(name)} `) }
  return (
    <aside className="desk-pane variables" aria-label={t('Variáveis', 'Variables')}>
      <h2>{t('Variáveis', 'Variables')}</h2>
      <input type="search" value={find} placeholder={t('Filtrar', 'Filter')} aria-label={t('Filtrar variáveis', 'Filter variables')} onChange={(e) => setFind(e.target.value)} />
      <ul>{shown.map((c) => <li key={c.name}><button title={t(`Escrever ${c.name} no comando`, `Write ${c.name} in the command`)} onClick={() => add(c.name)}><b>{c.name}</b>{c.label && c.label !== c.name ? <small>{c.label}</small> : null}</button></li>)}</ul>
      <p>{t(`${dataset.columns.length} variáveis, ${dataset.rows} casos`, `${dataset.columns.length} variables, ${dataset.rows} cases`)}</p>
    </aside>
  )
}

/** Os comandos que funcionam, e em que o cálculo difere. */
export function FromStata() {
  const { t, x } = useT()
  return (
    <Modal wide title={t('Vindo do Stata?', 'Coming from Stata?')} lead={t('Na aparência Stata-like, estes comandos funcionam na linha embaixo da tela. As abreviações também, como reg, sum e tab.', 'In the Stata-like appearance, these commands work on the line at the bottom of the screen. So do the abbreviations, such as reg, sum and tab.')}>
      <div className="table-scroll"><table className="data">
        <thead><tr><th>{t('Comando', 'Command')}</th><th>{t('O que faz', 'What it does')}</th></tr></thead>
        <tbody>{words.map((w) => <tr key={w.name}><td><code>{x(w.form)}</code></td><td>{x(w.what)}</td></tr>)}</tbody>
      </table></div>
      <h3>{t('Também funcionam', 'These also work')}</h3>
      <ul className="tips">
        <li>{t('if com uma igualdade (if grupo == 1) e bysort grupo: antes do comando.', 'if with one equality (if group == 1) and bysort group: before the command.')}</li>
        <li>{t('q1-q5, q* e _all para várias colunas. Nomes com espaço vão entre aspas.', 'q1-q5, q* and _all for several columns. Names with spaces go between quotes.')}</li>
        <li>{t('generate, recode, keep, merge, reshape, browse e describe abrem a tela que faz isso aqui.', 'generate, recode, keep, merge, reshape, browse and describe open the screen that does it here.')}</li>
        <li>{t('Cole várias linhas de um do-file: elas rodam em ordem, e param no primeiro erro.', 'Paste several lines of a do-file: they run in order, and stop at the first error.')}</li>
      </ul>
      <h3>{t('Onde os números podem ser diferentes', 'Where the numbers may differ')}</h3>
      <ul className="tips">
        <li>{t('mixed: o Mandu usa REML. No Stata, peça a opção reml para comparar.', 'mixed: Mandu uses REML. In Stata, ask for the reml option to compare.')}</li>
        <li>{t('factor: o Mandu usa resíduos mínimos e já gira os fatores.', 'factor: Mandu uses minimum residuals and already rotates the factors.')}</li>
        <li>{t('regress: pela linha, vale o que você pede, como no Stata. Pelos menus, o Mandu confere a variação e usa os erros-padrão robustos HC3 quando ela é desigual.', 'regress: from the line, what you ask for applies, as in Stata. From the menus, Mandu checks the variation and uses the HC3 robust standard errors when it is uneven.')}</li>
      </ul>
      <p className="hint">{t('Stata é marca da StataCorp LLC; esta ferramenta não tem vínculo com ela.', 'Stata is a trademark of StataCorp LLC; this tool is not affiliated with it.')}</p>
    </Modal>
  )
}
