import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, CircleStop, Download, Eraser, FilePlus2, FileText, NotebookText, Footprints, Home, PackagePlus, Play, RotateCcw, Trash2, Upload, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { bringModel } from '../model/bring.ts'
import { rModelSchema } from '../model/fromR.ts'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { TrailButtons } from '../ui/TrailButtons.tsx'
import { download } from '../ui/files.ts'
import { Editor, type Hand } from './Editor.tsx'
import { placesIn, readCommand, withoutPlaces } from './code.ts'
import { drawing, manual, statement } from './engine.ts'
import { codeOnly, noteDocx, noteHtml } from './note.ts'
import { lessons, openLesson } from './examples.ts'
import { Progress } from './Progress.tsx'
import { keepSteps, Steps, stepsWanted } from './Steps.tsx'
import type { Made } from './note.ts'
import { bytes, clearConsole, clearPlots, closeTab, ensure, isNote, isScript, newNote, newScript, openStudio, openTab, putFile, remember, removeFile, render, renameFile, restart, run, save, show, text, upload, useStudio, type Side } from './store.ts'
import { listed } from '../report/slow.ts'
import { broken, tested } from './tested.ts'
import './studio.css'

const Icon = ({ label, children, ...o }: { label: string; children: ReactNode; onClick(): void; disabled?: boolean }) => <button className="tool icon small" aria-label={label} title={label} {...o}>{children}</button>
const size = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`)

function Pane({ area, title, children, actions }: { area: string; title: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return <section className={`st-pane st-${area}`} aria-label={typeof title === 'string' ? title : undefined}><header>{typeof title === 'string' ? <h2>{title}</h2> : title}<span className="grow" />{actions}</header>{children}</section>
}

function Source({ handRef }: { handRef: { current: Hand | null } }) {
  const { t } = useT()
  const { tabs, active, files, table, busy, ready, writing, made, reading } = useStudio()
  const file = files.find((f) => f.name === active)
  const [clean, setClean] = useState(0)
  const code = file ? text(file.bytes) : ''
  const note = !!file && isNote(file.name)
  const only = note ? codeOnly(code) : code
  const places = placesIn(only)
  const done = note ? made[file.name] : undefined
  const page = reading && done && !table ? done : null
  const idle = ready === 'on' && !busy
  const one = async () => {
    const h = handRef.current?.picked()
    if (!h || !idle) return
    if (h.selected.trim()) { await run(h.selected); return }
    const plain = note ? codeOnly(h.code) : h.code
    const s = await statement(plain, h.line)
    const lines = plain.split('\n')
    let next = s.to
    while (next < lines.length && /^\s*(#.*)?$/.test(lines[next])) next++
    handRef.current?.goto(next + 1)
    if (s.text.trim() && !/^\s*#/.test(s.text)) await run(s.text)
  }
  const all = () => {
    if (!idle) return
    if (!note) return void run(code, true)
    void render(file.name).then((line) => { if (line) handRef.current?.goto(line) })
  }
  const rename = () => { const to = prompt(t('Nome do script:', 'Script name:'), active!)?.trim(); if (to && to !== active && !renameFile(active!, isScript(to) ? to : `${to}${active!.match(/\.[^.]+$/)![0]}`)) useUi.getState().toast(t('Já existe um arquivo com esse nome.', 'A file with that name already exists.'), 'error') }
  return (
    <Pane area="source" title={
      <div className="st-tabs" role="tablist" aria-label={t('Scripts abertos', 'Open scripts')}>
        {tabs.map((n) => <span key={n} className={!table && n === active ? 'is-on' : ''}><button role="tab" aria-selected={!table && n === active} onClick={() => openTab(n)} onDoubleClick={rename}><FileText />{n}</button><Icon label={t(`Fechar ${n}`, `Close ${n}`)} onClick={() => closeTab(n)}><X /></Icon></span>)}
        {table ? <span className="is-on"><button role="tab" aria-selected>{table.title}</button><Icon label={t('Fechar a tabela', 'Close the table')} onClick={() => useStudio.setState({ table: null })}><X /></Icon></span> : null}
        <Icon label={t('Novo script', 'New script')} onClick={newScript}><FilePlus2 /></Icon>
        <Icon label={t('Novo documento, com texto e código', 'New document, with text and code')} onClick={newNote}><NotebookText /></Icon>
      </div>
    } actions={file && !table ? (
      <>
        {ready === 'opening' ? <Progress short /> : null}
        {done ? <button className="button small" aria-pressed={!!page} onClick={() => useStudio.setState({ reading: !page })}>{page ? t('Ver o texto', 'See the text') : t('Ver o documento', 'See the document')}</button> : null}
        <Icon label={t('Baixar este script', 'Download this script')} onClick={() => download(file.name, code)}><Download /></Icon>
        {page ? null : <button className="button small" onClick={() => void one()} disabled={!idle} title="Ctrl+Enter"><Play />{t('Executar', 'Run')}</button>}
        <button className="button small primary" onClick={all} disabled={!idle || !code.trim()} title="Ctrl+Shift+Enter">{note ? t('Montar documento', 'Build document') : t('Executar tudo', 'Run all')}</button>
      </>
    ) : null}>
      {table ? (
        <div className="st-scroll">
          <p className="hint">{t(`${table.rows} linhas e ${table.columns} colunas.`, `${table.rows} rows and ${table.columns} columns.`)}{table.names.length < table.rows ? ` ${t(`Aparecem as ${table.names.length} primeiras linhas.`, `The first ${table.names.length} rows are shown.`)}` : ''}</p>
          <table className="data compact"><thead><tr><th />{table.heads.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{table.cells.map((row, i) => <tr key={i}><th scope="row">{table.names[i]}</th>{row.map((c, j) => <td key={j} className={c === 'NA' ? 'is-na' : ''}>{c}</td>)}</tr>)}</tbody></table>
        </div>
      ) : page ? <Page made={page} stale={page.source !== code} name={file!.name} /> : file ? (
        <>
          {places.length ? <p className="notice st-strip">{t('Este código procura arquivos em pastas do seu computador, que o navegador não enxerga.', 'This code looks for files in folders on your computer, which the browser cannot see.')} <button className="button small" onClick={() => { putFile(file.name, bytes(withoutPlaces(code, only))); setClean(clean + 1) }}>{t('Usar só o nome dos arquivos', 'Use only the file names')}</button></p> : null}
          <Editor key={`${file.name}${clean}`} name={file.name} start={code} handRef={handRef} onRun={() => void one()} onRunAll={all} onChange={(v) => putFile(file.name, bytes(v))} />
        </>
      ) : writing ? (
        <div className="st-empty"><p>{t('Escrevendo o código em R deste exemplo…', 'Writing the R code of this example…')}</p><progress className="st-writing" aria-label={t('Escrevendo o código', 'Writing the code')} /></div>
      ) : (
        <div className="st-empty">
          <p>{t('Envie um script .R e a sua tabela, ou comece um script novo.', 'Upload an .R script and your table, or start a new script.')}</p>
          <button className="button" onClick={newScript}><FilePlus2 />{t('Novo script', 'New script')}</button>{' '}
          <button className="button" onClick={newNote}><NotebookText />{t('Novo documento, com texto e código', 'New document, with text and code')}</button>
          <h3>{t('Exemplos prontos', 'Ready examples')}</h3>
          <Lessons />
        </div>
      )}
    </Pane>
  )
}
/** Um pedaço de HTML que não roda nada: o quadro é fechado, e só os cliques em ligações saem dele. */
function Frame({ html, title, go }: { html: string; title: string; go(href: string): void }) {
  const act = useRef(go)
  useEffect(() => { act.current = go })
  return (
    <iframe className="st-frame" title={title} sandbox="allow-same-origin" srcDoc={html} onLoad={(e) => {
      const d = e.currentTarget.contentDocument!
      d.addEventListener('click', (c) => {
        const href = (c.target as Element).closest('a')?.getAttribute('href')
        if (!href) return
        c.preventDefault()
        if (href.startsWith('#')) d.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView()
        else act.current(href)
      })
    }} />
  )
}
const outside = (href: string) => { if (/^https?:/.test(href)) open(href, '_blank', 'noopener') }
/** O documento montado: texto, código e resultado, pronto para levar. */
function Page({ made, stale, name }: { made: Made; stale: boolean; name: string }) {
  const { t, lang } = useT()
  const html = useMemo(() => noteHtml(made, lang), [made, lang])
  const file = name.replace(/\.[^.]+$/, '')
  return (
    <>
      <p className="st-strip">
        <button className="button small" onClick={() => void noteDocx(made, lang, t).then((b) => download(`${file}.docx`, new Blob([b as BlobPart])))}><Download />{t('Baixar em Word', 'Download as Word')}</button>
        <button className="button small" onClick={() => download(`${file}.html`, html, 'text/html;charset=utf-8')}><Download />{t('Baixar como página', 'Download as a page')}</button>
        {stale ? <span className="notice">{t('O texto mudou depois desta versão. Monte de novo.', 'The text changed after this version. Build it again.')}</span> : null}
      </p>
      <Frame html={html} title={t('Documento montado', 'Built document')} go={outside} />
    </>
  )
}
function Lessons() {
  const { t, lang } = useT()
  return <ul className="st-lessons">{lessons(t).map((l) => <li key={l.id}><button onClick={() => void openLesson(l.id, lang, t)}><b>{l.name}</b><small>{l.about}</small></button></li>)}</ul>
}

function Console() {
  const { t } = useT()
  const { lines, busy, ready, history } = useStudio()
  const [value, setValue] = useState('')
  const [at, setAt] = useState(-1)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [lines, busy])
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const box = e.currentTarget
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!value.trim() || busy || ready !== 'on') return
      remember(value)
      setAt(-1)
      setValue('')
      void run(value).then(() => box.focus())
    } else if (e.key === 'ArrowUp' && !value.slice(0, box.selectionStart).includes('\n') && history.length) {
      e.preventDefault()
      const i = at < 0 ? history.length - 1 : Math.max(0, at - 1)
      setAt(i); setValue(history[i])
    } else if (e.key === 'ArrowDown' && at >= 0 && !value.slice(box.selectionStart).includes('\n')) {
      e.preventDefault()
      const i = at + 1 < history.length ? at + 1 : -1
      setAt(i); setValue(i < 0 ? '' : history[i])
    }
  }
  return (
    <Pane area="console" title="Console" actions={<><Progress /><Icon label={t('Limpar o console', 'Clear the console')} onClick={clearConsole}><Eraser /></Icon></>}>
      <div className="st-scroll st-lines" role="log" aria-label={t('Resposta do R', 'R output')}>
        {!lines.length ? <p className="hint">{t('Na primeira vez, o R baixa cerca de 22 MB. Depois, abre em segundos, mesmo sem internet.', 'The first time, R downloads about 22 MB. After that, it opens in seconds, even without internet.')}</p> : null}
        {lines.map((l) => <pre key={l.id} className={`is-${l.kind}`}>{l.kind === 'code' ? l.text.split('\n').map((x, i) => `${i ? '+' : '>'} ${x}`).join('\n') : l.text}</pre>)}
        <div ref={end} />
      </div>
      <div className="st-prompt"><span aria-hidden>&gt;</span><textarea rows={Math.min(6, value.split('\n').length)} value={value} spellCheck={false} aria-label={t('Digite um comando do R', 'Type an R command')} placeholder={t('Digite um comando e tecle Enter', 'Type a command and press Enter')} onChange={(e) => setValue(e.target.value)} onKeyDown={key} /></div>
    </Pane>
  )
}

function Environment() {
  const { t, lang } = useT()
  const { items, busy } = useStudio()
  const take = async (name: string) => {
    const found = rModelSchema.safeParse(await drawing(name, lang === 'en').catch(() => null))
    if (!found.success) return useUi.getState().toast(t('Não foi possível desenhar este modelo.', 'This model could not be drawn.'), 'error')
    useUi.getState().set({ studio: false })
    bringModel(found.data, t)
  }
  const kinds = { tabela: t('Tabelas', 'Tables'), seminr: t('Modelos', 'Models'), valor: t('Valores', 'Values'), funcao: t('Funções', 'Functions') }
  return (
    <Pane area="environment" title={t('Ambiente', 'Environment')}>
      <div className="st-scroll">
        {!items.length ? <p className="hint">{t('As tabelas e os resultados que o código criar aparecem aqui.', 'The tables and results the code creates appear here.')}</p> : null}
        {(Object.keys(kinds) as (keyof typeof kinds)[]).map((k) => { const of = items.filter((i) => i.kind === k); return of.length ? (
          <table key={k} className="st-list"><caption>{kinds[k]}</caption><tbody>{of.map((i) => (
            <tr key={i.name}><th scope="row"><button className="link" disabled={!!busy} onClick={() => void show(i.name)} title={k === 'tabela' ? t('Ver a tabela', 'View the table') : t('Ver no console', 'View in the console')}>{i.name}</button></th><td>{i.about}{k === 'seminr' ? <> <button className="button small" disabled={!!busy} onClick={() => void take(i.name)}>{t('Levar para o desenho', 'Take to the drawing')}</button></> : null}</td></tr>
          ))}</tbody></table>
        ) : null })}
      </div>
    </Pane>
  )
}

function Files({ pick }: { pick(): void }) {
  const { t } = useT()
  const { files, busy, ready } = useStudio()
  return (
    <div className="st-scroll">
      <p><button className="button small" onClick={pick}><Upload />{t('Enviar arquivos', 'Upload files')}</button> <span className="hint">{t('Ficam só neste navegador.', 'They stay only in this browser.')}</span></p>
      {!files.length ? <p className="hint">{t('Envie a tabela (.csv, .xlsx, .sav, .rds) e o script (.R). Também dá para arrastar para cá.', 'Upload the table (.csv, .xlsx, .sav, .rds) and the script (.R). You can also drag them here.')}</p> : null}
      <table className="st-list"><tbody>{files.map((f) => {
        const read = isScript(f.name) ? null : readCommand(f.name, f.bytes)
        return (
          <tr key={f.name}>
            <th scope="row">{isScript(f.name) ? <button className="link" onClick={() => openTab(f.name)}>{f.name}</button> : f.name}</th>
            <td className="num">{size(f.bytes.length)}</td>
            <td>{read ? <button className="button small" disabled={!!busy || ready !== 'on'} title={read} onClick={() => void run(read)}>{t('Ler no R', 'Read in R')}</button> : null}</td>
            <td className="st-acts"><Icon label={t(`Baixar ${f.name}`, `Download ${f.name}`)} onClick={() => download(f.name, new Blob([f.bytes as BlobPart]))}><Download /></Icon><Icon label={t(`Excluir ${f.name}`, `Delete ${f.name}`)} onClick={() => { if (confirm(t(`Excluir ${f.name}?`, `Delete ${f.name}?`))) removeFile(f.name) }}><Trash2 /></Icon></td>
          </tr>
        )
      })}</tbody></table>
    </div>
  )
}
function Plots() {
  const { t } = useT()
  const { plots, plot, set } = useStudio()
  if (!plots.length) return <div className="st-scroll"><p className="hint">{t('Os gráficos do código aparecem aqui.', 'The plots from the code appear here.')}</p></div>
  return (
    <div className="st-plots">
      <p>
        <Icon label={t('Gráfico anterior', 'Previous plot')} disabled={plot <= 0} onClick={() => set({ plot: plot - 1 })}><ChevronLeft /></Icon>
        <span>{t(`${plot + 1} de ${plots.length}`, `${plot + 1} of ${plots.length}`)}</span>
        <Icon label={t('Próximo gráfico', 'Next plot')} disabled={plot >= plots.length - 1} onClick={() => set({ plot: plot + 1 })}><ChevronRight /></Icon>
        <a className="button small" href={plots[plot]} download={t(`grafico${plot + 1}.png`, `plot${plot + 1}.png`)}><Download />{t('Salvar imagem', 'Save image')}</a>
        <button className="button small" onClick={clearPlots}><Trash2 />{t('Limpar', 'Clear')}</button>
      </p>
      <div><img src={plots[plot]} alt={t(`Gráfico ${plot + 1}`, `Plot ${plot + 1}`)} /></div>
    </div>
  )
}
function Packages() {
  const { t } = useT()
  const { packages, busy, ready } = useStudio()
  const [name, setName] = useState('')
  const idle = ready === 'on' && !busy
  const have = new Set(packages.map((p) => p.name))
  return (
    <div className="st-scroll">
      <form onSubmit={(e) => { e.preventDefault(); const names = name.split(/[\s,;"']+/).filter(Boolean); if (names.length && idle) void ensure(names).then(() => setName('')) }}>
        <label>{t('Nome do pacote', 'Package name')} <input value={name} spellCheck={false} onChange={(e) => setName(e.target.value)} placeholder="ggplot2" /></label>
        <button className="button small" disabled={!idle || !name.trim()}><PackagePlus />{t('Instalar', 'Install')}</button>
      </form>
      <table className="st-list"><caption>{t('Instalados', 'Installed')}</caption><tbody>{packages.map((p) => <tr key={p.name}><th scope="row">{p.name}</th><td>{p.version}</td></tr>)}</tbody></table>
      {!packages.length ? <p className="hint">{t('Só os que já vêm com o R. Ao rodar um código, os que faltam são oferecidos.', 'Only those that come with R. When you run a code, the missing ones are offered.')}</p> : null}
      {ready !== 'failed' ? <><h3>{t('Testados nesta tela', 'Tested on this screen')}</h3><p className="st-chips">{tested.map((n) => <button key={n} className="button small" disabled={!idle || have.has(n)} onClick={() => void ensure([n])}>{n}</button>)}</p><p className="hint">{t(`Ainda não funcionam no navegador: ${broken.join(', ')}. O Mandu tem essas análises prontas em Dados (teoria de resposta ao item e floresta aleatória) e em Calcular (condições necessárias).`, `Not working in the browser yet: ${broken.join(', ')}. Mandu has these analyses ready in Data (item response theory and random forest) and in Calculate (necessary conditions).`)}</p></> : null}
      <p className="hint">{t('Os pacotes vêm do repositório público do projeto webR (repo.r-wasm.org). Só o nome do pacote sai do seu computador; os dados, não.', 'The packages come from the public repository of the webR project (repo.r-wasm.org). Only the package name leaves your computer; the data do not.')}</p>
    </div>
  )
}
const HELP = '<style>body{font:14px/1.5 "IBM Plex Sans",system-ui,sans-serif;color:#1c2b33;margin:0 2px}h3{font-size:14px;margin:14px 0 4px}pre{background:#eef3f4;padding:8px 10px;border-radius:5px;overflow-x:auto}code,pre{font:12.5px/1.45 ui-monospace,Menlo,Consolas,monospace}td{vertical-align:top;padding:2px 10px 2px 0}p{margin:4px 0}</style>'
/** Sem os programas e as imagens que a página do R traz: aqui eles não são servidos. */
const still = (html: string) => { const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('script, link, img').forEach((e) => e.remove()); return d.body.innerHTML }
/** A ajuda do R, lida dos pacotes instalados. */
function Manual({ topic }: { topic: string }) {
  const { t } = useT()
  const { ready, busy, packages } = useStudio()
  const idle = ready === 'on' && !busy
  const [page, setPage] = useState<{ topic: string; from: string; html: string } | null>(null)
  const shown = page?.topic === topic ? page : null
  useEffect(() => {
    if (!idle || shown?.from) return
    let off = false
    void manual(topic).catch(() => ({ from: '', html: '' })).then((x) => { if (!off) setPage({ topic, from: x.from, html: still(x.html) }) })
    return () => { off = true }
    // Um pacote novo pode trazer a ajuda que faltava.
  }, [topic, idle, packages.length, shown?.from])
  const link = <a href={`https://rdrr.io/search?q=${encodeURIComponent(topic)}`} target="_blank" rel="noreferrer">{t(`Procurar ${topic} em outro site`, `Look for ${topic} on another site`)}</a>
  if (!shown) return <p className="hint" role="status">{ready === 'on' ? t(`Abrindo a ajuda de ${topic}…`, `Opening the help for ${topic}…`) : t('A ajuda aparece quando o R terminar de abrir.', 'The help appears when R finishes opening.')}</p>
  if (!shown.from) return <p>{t(`Nenhum pacote instalado tem ajuda sobre ${topic}.`, `No installed package has help about ${topic}.`)} {link}</p>
  return (
    <>
      <h3>{topic} <small>({shown.from})</small></h3>
      <Frame html={HELP + shown.html} title={t(`Ajuda de ${topic}`, `Help for ${topic}`)} go={(href) => { const m = href.match(/([^/]+?)(?:\.html)?(?:#.*)?$/); if (/^https?:/.test(href)) outside(href); else if (m) useStudio.setState({ topic: decodeURIComponent(m[1]) }) }} />
      <p className="hint">{t('Os textos de ajuda do R são escritos em inglês pelos autores de cada pacote.', 'The help texts are written by the authors of each package.')}</p>
    </>
  )
}
function Help() {
  const { t } = useT()
  const { topic, set } = useStudio()
  const [q, setQ] = useState('')
  const ask = (
    <form onSubmit={(e) => { e.preventDefault(); const w = q.trim().replace(/^\?+|\(\)$/g, ''); if (w) set({ topic: w }); setQ('') }}>
      <label>{t('Função', 'Function')} <input value={q} placeholder="lm" spellCheck={false} onChange={(e) => setQ(e.target.value)} /></label>
      <button className="button small" disabled={!q.trim()}>{t('Abrir a ajuda', 'Open the help')}</button>
      {topic ? <button type="button" className="button small" onClick={() => set({ topic: '' })}>{t('Fechar', 'Close')}</button> : null}
    </form>
  )
  if (topic) return <div className="st-manual">{ask}<Manual key={topic} topic={topic} /></div>
  return (
    <div className="st-scroll st-help">
      {ask}
      <h3>{t('Como usar', 'How to use')}</h3>
      <ol className="howto">
        <li>{t('Envie a sua tabela e o seu script em Arquivos.', 'Upload your table and your script in Files.')}</li>
        <li>{t('Clique no script para abri-lo e aperte Executar tudo. Com Ctrl+Enter, roda só a linha ou o trecho marcado.', 'Click the script to open it and press Run all. Ctrl+Enter runs only the line or the selected piece.')}</li>
        <li>{t('Enquanto você digita, a tela sugere funções, argumentos e colunas: setas para escolher, Tab ou Enter para aceitar. Com o cursor em uma função, F1 abre a ajuda dela aqui.', 'As you type, the screen suggests functions, arguments and columns: arrows to choose, Tab or Enter to accept. With the cursor on a function, F1 opens its help here.')}</li>
        <li>{t('Para juntar texto, código e resultado em um só arquivo, crie um documento no botão ao lado de Novo script e aperte Montar documento. Ele sai em Word ou como página. Também abre arquivos .Rmd e .qmd.', 'To bring text, code and results together in a single file, create a document with the button next to New script and press Build document. It comes out in Word or as a page. It also opens .Rmd and .qmd files.')}</li>
        <li>{t('Se o código usar pacotes, a tela pergunta antes de baixá-los.', 'If the code uses packages, the screen asks before downloading them.')}</li>
        <li>{t('Clique em uma tabela do Ambiente para vê-la. Os arquivos que o código gravar aparecem em Arquivos, prontos para baixar.', 'Click a table in Environment to view it. The files the code saves appear in Files, ready to download.')}</li>
      </ol>
      <h3>{t('Exemplos prontos', 'Ready examples')}</h3>
      <Lessons />
      <h3>{t('O que é diferente do R instalado', 'What is different from the installed R')}</h3>
      <ul className="howto">
        <li>{t('Nem todo pacote existe para o navegador, e os do GitHub não instalam. Nesses casos, use o R do seu computador.', 'Not every package exists for the browser, and those on GitHub do not install. In these cases, use the R on your computer.')}</li>
        <li>{t('Contas pesadas demoram mais do que no R instalado.', 'Heavy calculations take longer than in the installed R.')}</li>
        <li>{t('Parar uma conta reinicia o R. As tabelas criadas antes dela voltam, menos as muito grandes.', 'Stopping a calculation restarts R. The tables created before it come back, except very large ones.')}</li>
      </ul>
      <p className="hint">{t('Esta tela só lembra a disposição do RStudio. RStudio é marca da Posit Software, PBC, que não participa do Mandu.', 'This screen only recalls the layout of RStudio. RStudio is a trademark of Posit Software, PBC, which has no part in Mandu.')}</p>
    </div>
  )
}

function AskPackages() {
  const { t } = useT()
  const ask = useStudio((s) => s.ask)
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (ask) box.current?.showModal() }, [ask])
  if (!ask) return null
  const n = ask.get.length
  return (
    <dialog ref={box} className="st-ask" onCancel={(e) => { e.preventDefault(); ask.answer(false) }} aria-label={t('Antes de rodar', 'Before running')}>
      <h2>{ask.failed ? t('Não foi possível procurar os pacotes', 'The packages could not be looked up') : n ? t(`Este código usa pacotes. Baixar ${n === 1 ? 'agora' : `os ${n} agora`}?`, `This code uses packages. Download ${n === 1 ? 'it' : `all ${n}`} now?`) : ask.missing.length || ask.github ? t('Este código usa algo que não funciona no navegador', 'This code uses something that does not work in the browser') : t('Este código demora no navegador', 'This code is slow in the browser')}</h2>
      {ask.slow?.length ? <div className="notice warning"><p>{t(`Demora muito no navegador: ${listed(ask.slow, t)}.`, `Very slow in the browser: ${listed(ask.slow, t)}.`)}</p><p>{t('O R instalado no seu computador termina bem antes. Baixe o script e rode nele, ou abra o Mandu ligado ao seu R.', 'The R installed on your computer finishes much sooner. Download the script and run it there, or open Mandu connected to your R.')}</p><p><button className="button small" onClick={() => { ask.answer(false); useUi.getState().set({ dialog: { id: 'local' } }) }}>{t('Usar o R do meu computador', 'Use the R on my computer')}</button></p></div> : null}
      {ask.failed ? <p>{t(`A lista de pacotes não respondeu. Verifique a internet e tente de novo. O código precisa de: ${ask.missing.join(', ')}.`, `The package list did not answer. Check the internet and try again. The code needs: ${ask.missing.join(', ')}.`)}</p> : null}
      {n ? <><p>{ask.get.join(', ')}</p><p className="hint">{ask.extra ? `${t('A lista inclui os pacotes de que eles dependem.', 'The list includes the packages they depend on.')} ` : ''}{t('Fica tudo guardado neste navegador.', 'Everything is kept in this browser.')}</p></> : null}
      {!ask.failed && ask.missing.length ? <p className="notice">{t(`Não ${ask.missing.length === 1 ? 'existe' : 'existem'} para o navegador: ${ask.missing.join(', ')}. O que depender ${ask.missing.length === 1 ? 'dele' : 'deles'} vai dar erro.`, `Not available for the browser: ${ask.missing.join(', ')}. Whatever depends on ${ask.missing.length === 1 ? 'it' : 'them'} will give an error.`)} <button className="link" onClick={() => { ask.answer(false); useUi.getState().set({ dialog: { id: 'local' } }) }}>{t('Usar o R do meu computador', 'Use the R on my computer')}</button></p> : null}
      {ask.github ? <p className="notice">{t('O código instala pacotes direto do GitHub ou de outro lugar. O navegador não consegue: procure o pacote em Pacotes ou use o R do seu computador.', 'The code installs packages straight from GitHub or elsewhere. The browser cannot do it: look for the package in Packages or use the R on your computer.')}</p> : null}
      <footer><button className="button" onClick={() => ask.answer(false)}>{t('Cancelar', 'Cancel')}</button><button className="button primary" autoFocus onClick={() => ask.answer(true)}>{n ? t('Baixar e executar', 'Download and run') : t('Executar assim mesmo', 'Run anyway')}</button></footer>
    </dialog>
  )
}

export function Studio() {
  const { t } = useT()
  const { place, side, busy, ready, set } = useStudio()
  const handRef = useRef<Hand | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [split, setSplit] = useState({ x: 56, y: 52 })
  const [over, setOver] = useState(false)
  const [steps, setSteps] = useState(stepsWanted)
  const [area, setArea] = useState<string | null>(null)
  const showSteps = (on: boolean) => { setSteps(on); keepSteps(on) }
  const open = useProject((s) => !!s.project)
  // O Voltar também sai daqui: os scripts são gravados do mesmo jeito.
  useEffect(() => { void openStudio(); return () => void save() }, [])
  const leave = () => { void save(); useUi.getState().set({ studio: false }) }
  const home = () => { leave(); useProject.getState().close(); useUi.getState().set({ dialog: null, selection: [], tutorial: null, guide: null }) }
  const drag = (axis: 'x' | 'y') => (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const area = el.parentElement!.getBoundingClientRect()
    el.onpointermove = (m) => setSplit((s) => ({ ...s, [axis]: Math.min(80, Math.max(20, axis === 'x' ? (100 * (m.clientX - area.left)) / area.width : (100 * (m.clientY - area.top)) / area.height)) }))
    el.onpointerup = () => { el.onpointermove = null }
  }
  const sides: [Side, string][] = [['files', t('Arquivos', 'Files')], ['plots', t('Gráficos', 'Plots')], ['packages', t('Pacotes', 'Packages')], ['help', t('Ajuda', 'Help')]]
  const pick = () => input.current?.click()
  return (
    <div ref={root} className={`studio ${over ? 'is-over' : ''}`} role="region" aria-label={t('Tela RStudio-like', 'RStudio-like screen')}
      onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); void save().then(() => useUi.getState().toast(t('Scripts e arquivos guardados neste navegador.', 'Scripts and files kept in this browser.'), 'ok')) } }}
      onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true) } }} onDragLeave={(e) => { if (e.target === root.current) setOver(false) }}
      onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); void upload([...e.dataTransfer.files]) } setOver(false) }}>
      <header className="st-top">
        <TrailButtons />
        <button className="button small" onClick={leave}><ArrowLeft />{t('Voltar ao Mandu', 'Back to Mandu')}</button>
        {open ? <button className="button small" onClick={home}><Home />{t('Início', 'Home')}</button> : null}
        <h1>RStudio-like</h1>
        <span className="grow" />
        <button className="button small" onClick={pick}><Upload />{t('Enviar arquivos', 'Upload files')}</button>
        <button className="button small" aria-pressed={steps} onClick={() => showSteps(!steps)}><Footprints />{t('Passo a passo', 'Step by step')}</button>
        <button className="button small" onClick={() => set({ side: 'help' })}><BookOpen />{t('Exemplos e ajuda', 'Examples and help')}</button>
        <button className="button small" onClick={() => void restart()} disabled={ready === 'opening'}>{busy ? <CircleStop /> : <RotateCcw />}{busy ? t('Parar', 'Stop') : t('Reiniciar o R', 'Restart R')}</button>
        <input ref={input} type="file" multiple hidden aria-label={t('Arquivos para enviar', 'Files to upload')} onChange={(e) => { void upload([...e.target.files!]); e.target.value = '' }} />
      </header>
      {steps ? <Steps key={place} close={() => showSteps(false)} point={setArea} /> : null}
      <div className="st-grid" data-area={area ?? undefined} style={{ '--x': `${split.x}%`, '--y': `${split.y}%` } as React.CSSProperties}>
        <Source handRef={handRef} />
        <Console />
        <Environment />
        <Pane area="side" title={<div className="st-tabs" role="tablist" aria-label={t('Arquivos, gráficos, pacotes e ajuda', 'Files, plots, packages and help')}>{sides.map(([id, name]) => <span key={id} className={side === id ? 'is-on' : ''}><button role="tab" aria-selected={side === id} onClick={() => set({ side: id })}>{name}</button></span>)}</div>}>
          {side === 'files' ? <Files pick={pick} /> : side === 'plots' ? <Plots /> : side === 'packages' ? <Packages /> : <Help />}
        </Pane>
        <div className="st-bar is-x" onPointerDown={drag('x')} aria-hidden /><div className="st-bar is-y" onPointerDown={drag('y')} aria-hidden />
      </div>
      <AskPackages />
    </div>
  )
}
