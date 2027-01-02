import Dexie, { type EntityTable } from 'dexie'
import { slowIn } from '../report/slow.ts'
import { create } from 'zustand'
import { record } from '../audit/record.ts'
import { translator, useLangStore } from '../i18n.ts'
import { bootOf } from './project.ts'
import { useProject } from '../state/project.ts'
import type { Key } from '../data/recipes.ts'
import { useLook } from '../ui/look.ts'
import { useUi } from '../state/ui.ts'
import { localStore } from '../state/browserStore.ts'
import { fromGithub, packagesIn, placesIn, plainError } from './code.ts'
import * as r from './engine.ts'
import type { Made, Piece } from './note.ts'

export interface File { name: string; bytes: Uint8Array }
export interface Line { id: number; kind: 'code' | 'note' | 'plain' | r.Out['kind']; text: string }
export type Did = 'table' | 'line' | 'all' | 'failed'
export type Side = 'files' | 'plots' | 'packages' | 'help'
interface Kept { id: string; files: File[]; tabs: string[]; active: string | null; packages: string[]; history: string[]; generated: string; /** O que estava no Console; ausente no que foi guardado antes. */ lines?: Line[] }

const db = new Dexie('mandu-r') as Dexie & { places: EntityTable<Kept, 'id'> }
db.version(1).stores({ places: 'id' })

const tr = () => translator(useLangStore.getState().lang)
export const text = (b: Uint8Array) => new TextDecoder().decode(b)
export const bytes = (s: string) => new TextEncoder().encode(s)
/** Documento com texto, código e resultado. */
export const isNote = (name: string) => /\.(rmd|qmd)$/i.test(name)
export const isScript = (name: string) => /\.r$/i.test(name) || isNote(name)
const utf8 = (b: Uint8Array) => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { return new TextDecoder('latin1').decode(b) } }

/** Pergunta antes de baixar pacotes. */
export interface Ask { get: string[]; /** Quantos o código não pediu, mas os outros precisam. */ extra?: number; missing: string[]; github: boolean; failed?: boolean; /** Contas que demoram muito no navegador. */ slow?: string[]; answer(go: boolean): void }
interface Studio {
  place: string
  ready: 'off' | 'opening' | 'on' | 'failed'
  /** Bytes que já chegaram do R, enquanto ele abre pela primeira vez. */
  loaded: { done: number; total: number } | null
  busy: string | null
  files: File[]
  tabs: string[]
  active: string | null
  table: r.Table | null
  lines: Line[]
  history: string[]
  items: r.Item[]
  packages: { name: string; version: string }[]
  wanted: string[]
  plots: string[]
  plot: number
  side: Side
  topic: string
  ask: Ask | null
  generated: string
  /** O que a pessoa já fez nesta visita, para o passo a passo andar sozinho. */
  did: Did[]
  /** O código do exemplo está sendo escrito. */
  writing: boolean
  /** Análise que o script aberto faz. */
  about: Key | null
  /** Documentos já montados, pelo nome do arquivo. */
  made: Record<string, Made>
  /** O que aparece no lugar do texto: o documento montado. */
  reading: boolean
  set(p: Partial<Studio>): void
}
export const useStudio = create<Studio>((set) => ({
  place: '', ready: 'off', loaded: null, busy: null, files: [], tabs: [], active: null, table: null, lines: [], history: [], items: [], packages: [], wanted: [], plots: [], plot: -1, side: 'files', topic: '', ask: null, generated: '', did: [], writing: false, about: null, made: {}, reading: false, set,
}))
const get = useStudio.getState
const set = (p: Partial<Studio>) => useStudio.setState(p)

let next = 0
const say = (kind: Line['kind'], value: string) => useStudio.setState((s) => ({ lines: [...s.lines.slice(-1500), { id: ++next, kind, text: value }] }))
const explained = (message: string) => { say('error', message); const p = plainError(message, tr()); if (p) say('plain', p) }

const mark = (d: Did, drop?: Did) => set({ did: [...new Set([...get().did.filter((x) => x !== drop), d])] })

let timer: ReturnType<typeof setTimeout> | undefined
let dirty = false
let changes = 0
const EXIT = 'mandu-r.saida.'
/** Guarda no navegador o que não é do R: arquivos, abas, pacotes escolhidos e comandos digitados. */
function keep() {
  dirty = true
  changes++
  clearTimeout(timer)
  timer = setTimeout(() => void save(), 400)
}
export async function save() {
  clearTimeout(timer)
  const at = changes
  const { place, files, tabs, active, wanted, history, generated, lines } = get()
  if (!place) return
  await db.places.put({ id: place, files, tabs, active, packages: wanted, history, generated, lines: lines.slice(-300) }).then(() => {
    // Só o que chegou ao banco dispensa a cópia de saída.
    if (changes === at) dirty = false
    localStore.drop(EXIT + place)
  }, () => {})
}
/**
 * Quem recarrega ou fecha a página logo depois de digitar não perde as últimas letras: o
 * banco do navegador não termina de gravar na saída, então os scripts vão para um texto,
 * que é gravado na hora e lido na próxima abertura.
 */
addEventListener('pagehide', () => {
  const { place, files, tabs, active, history, lines } = get()
  if (!dirty || !place) return
  localStore.set(EXIT + place, JSON.stringify({ scripts: files.filter((f) => isScript(f.name)).map((f) => [f.name, text(f.bytes)]), tabs, active, history, lines: lines.slice(-300) }))
})
function withExit(place: string, kept: Kept | undefined): Kept | undefined {
  try {
    const x = JSON.parse(localStore.get(EXIT + place) ?? 'null') as (Pick<Kept, 'tabs' | 'active' | 'history' | 'lines'> & { scripts: [string, string][] }) | null
    if (!x) return kept
    const { scripts, ...rest } = x
    const files = [...(kept?.files ?? []).filter((f) => !isScript(f.name)), ...scripts.map(([name, s]) => ({ name, bytes: bytes(s) }))].sort((a, b) => a.name.localeCompare(b.name))
    const has = (n: string | null) => files.some((f) => f.name === n)
    return { id: place, packages: [], generated: '', ...kept, ...rest, files, tabs: rest.tabs.filter(has), active: has(rest.active) ? rest.active : null }
  } catch {
    return kept
  }
}

// ------------------------------------------------------------------- arquivos
export function putFile(name: string, value: Uint8Array, open = false) {
  const { files, tabs } = get()
  const has = files.some((f) => f.name === name)
  set({
    files: has ? files.map((f) => (f.name === name ? { name, bytes: value } : f)) : [...files, { name, bytes: value }].sort((a, b) => a.name.localeCompare(b.name)),
    ...(open ? { tabs: tabs.includes(name) ? tabs : [...tabs, name], active: name, table: null, reading: false } : {}),
  })
  keep()
  if (get().ready === 'on') void r.write(name, value)
}
export function openTab(name: string) {
  const { tabs } = get()
  set({ tabs: tabs.includes(name) ? tabs : [...tabs, name], active: name, table: null, reading: false })
  keep()
}
export function closeTab(name: string) {
  const tabs = get().tabs.filter((x) => x !== name)
  set({ tabs, active: get().active === name ? tabs.at(-1) ?? null : get().active })
  keep()
}
const free = (name: (i: number) => string) => { for (let i = 1; ; i++) if (!get().files.some((f) => f.name === name(i))) return name(i) }
export const newScript = () => putFile(free((i) => `script${i}.R`), new Uint8Array(), true)
/** Um documento já com um pouco de cada coisa, sobre a tabela da pessoa quando há uma. */
export function newNote() {
  const t = tr()
  const data = get().items.find((i) => i.kind === 'tabela')?.name
  const table = data ?? 'cars'
  const title = useProject.getState().project?.name ?? t('Minha análise', 'My analysis')
  putFile(free((i) => `${t('documento', 'document')}${i}.Rmd`), bytes(`---
title: ${JSON.stringify(title)}
author: ""
---

## ${t('Introdução', 'Introduction')}

${t('Escreva o texto aqui. Use **negrito**, *itálico* e listas:', 'Write the text here. Use **bold**, *italics* and lists:')}

- ${t('o código fica entre as linhas com três crases;', 'the code goes between the lines with three backticks;')}
- ${t('o resultado aparece logo depois, quando você monta o documento.', 'the result appears right after it, when you build the document.')}

## ${t('Dados', 'Data')}

${t('A tabela tem', 'The table has')} \`r nrow(${table})\` ${t('linhas', 'rows')}.

\`\`\`{r}
summary(${table})
\`\`\`

## ${t('Gráfico', 'Plot')}

\`\`\`{r, echo=FALSE, fig.cap="${t('As primeiras colunas da tabela', 'The first columns of the table')}"}
plot(${data ? `${table}[seq_len(min(3, ncol(${table})))]` : table})
\`\`\`
`), true)
}
export function removeFile(name: string) {
  closeTab(name)
  set({ files: get().files.filter((f) => f.name !== name) })
  keep()
  if (get().ready === 'on') void r.erase(name)
}
export function renameFile(from: string, to: string): boolean {
  const { files, tabs, active } = get()
  const file = files.find((f) => f.name === from)
  if (!file || !to || files.some((f) => f.name === to)) return false
  set({ files: files.map((f) => (f === file ? { ...f, name: to } : f)), tabs: tabs.map((x) => (x === from ? to : x)), active: active === from ? to : active })
  keep()
  if (get().ready === 'on') void r.erase(from).then(() => r.write(to, file.bytes))
  return true
}
export async function upload(list: globalThis.File[]) {
  for (const f of list) {
    const b = new Uint8Array(await f.arrayBuffer())
    // Scripts antigos do Windows não vêm em UTF-8.
    if (isScript(f.name)) putFile(f.name, bytes(utf8(b).replace(/^\ufeff/, '').replaceAll('\r\n', '\n')), true)
    else putFile(f.name, b)
  }
  set({ side: 'files' })
}
/** Traz de volta o que o código gravou na pasta. */
async function collect(before: Map<string, string>) {
  for (const f of await r.remotes()) {
    if (before.get(f.name) === `${f.size} ${f.time}`) continue
    const b = await r.read(f.name)
    const { files } = get()
    set({ files: files.some((x) => x.name === f.name) ? files.map((x) => (x.name === f.name ? { ...x, bytes: b } : x)) : [...files, { name: f.name, bytes: b }].sort((x, y) => x.name.localeCompare(y.name)) })
  }
  keep()
}
const marks = async () => new Map((await r.remotes()).map((f) => [f.name, `${f.size} ${f.time}`]))

// ------------------------------------------------------------------- abrir e fechar
export async function openStudio() {
  const project = useProject.getState().project
  const place = project?.id ?? 'livre'
  if (get().place !== place) {
    if (get().place) await save()
    // Um R que ainda está abrindo não tem nada do projeto anterior: serve para este, sem esperar de novo.
    const opening = get().ready === 'opening'
    if (get().place && !opening) await r.stop()
    const kept = withExit(place, await db.places.get(place).catch(() => undefined))
    clearPlots()
    set({ place, ...(opening ? {} : { ready: 'off' as const }), busy: null, files: kept?.files ?? [], tabs: kept?.tabs ?? [], active: kept?.active ?? null, wanted: kept?.packages ?? [], history: kept?.history ?? [], generated: kept?.generated ?? '', lines: kept?.lines ?? [], items: [], packages: [], table: null, side: 'files', topic: '', did: [], writing: false, about: null, made: {}, reading: false })
    saved = null
    // Outro computador: os scripts vieram dentro do arquivo do projeto.
    if (!kept) for (const s of project?.studio?.scripts ?? []) putFile(s.name, bytes(s.text), true)
    next = Math.max(next, ...get().lines.map((l) => l.id))
    if (get().lines.length) say('note', tr()('Você voltou. O R começou de novo: os arquivos continuam, e as tabelas criadas pelo código voltam quando ele for executado outra vez.', 'You are back. R started again: the files remain, and the tables created by the code come back when it is run again.'))
    if (!kept && project?.studio) set({ wanted: project.studio.packages.map((p) => p.name) })
  }
  const own = bootOf()
  for (const f of own.files) putFile(f.name, bytes(f.text))
  // Na aparência RStudio-like, o desenho sem análises chega por `bringScripts`, comentado e pronto.
  if (own.script && !(own.fresh && useLook.getState().look === 'rstudio')) {
    const now = get().files.find((f) => f.name === own.script!.name)
    // O que a pessoa mudou no script não é trocado pelo da ferramenta.
    if (!now || text(now.bytes) === get().generated) { putFile(own.script.name, bytes(own.script.text), !now); set({ generated: own.script.text }) }
  }
  const opening = get().ready === 'off' || get().ready === 'failed' ? begin() : null
  await bringScripts()
  await opening
}
/** Na aparência RStudio-like, o exemplo e os dados da pessoa já abrem com o código pronto. */
async function bringScripts() {
  const { project } = useProject.getState()
  if (useLook.getState().look !== 'rstudio' || !project?.dataset) return
  const key = useUi.getState().studioKey
  useUi.getState().set({ studioKey: null })
  const { readyKeys, readyScript } = await import('./ready.ts')
  const keys = readyKeys(project, key)
  // Quem volta encontra o que deixou; só uma análise pedida agora traz script novo.
  if (!key && get().tabs.length) { set({ about: keys[0] ?? null }); return }
  set({ writing: true })
  for (const [i, k] of (keys.length ? keys : [null]).entries()) {
    const s = await readyScript(k).catch(() => null)
    // A pessoa pode ter saído ou aberto outro projeto enquanto o código era escrito.
    if (get().place !== project.id) return
    if (!i) set({ writing: false })
    if (!s) continue
    if (!get().files.some((f) => f.name === s.name)) putFile(s.name, bytes(s.text), !i)
    else if (!i) openTab(s.name)
    if (!i) set({ about: k })
  }
}
async function begin() {
  const t = tr()
  set({ ready: 'opening', loaded: null, items: [], packages: [] })
  try {
    await r.start({ pronto: t('já está pronto para usar.', 'is ready to use.'), falta: t('não existe para o R do navegador.', 'does not exist for R in the browser.'), escolha: t('Envie o arquivo em Arquivos e escreva o nome dele no código.', 'Upload the file in Files and write its name in the code.') }, (done, total) => set({ loaded: { done, total } }))
    r.setHooks({ page: () => { fresh = true }, image: draw })
    for (const f of get().files) await r.write(f.name, f.bytes)
    set({ ready: 'on' })
    const own = bootOf()
    if (own.command) await execute(own.command)
    await refresh()
  } catch (e) {
    set({ ready: 'failed' })
    say('error', t('O R não abriu. Verifique a internet e aperte Reiniciar o R.', 'R did not open. Check the internet and press Restart R.') + (e instanceof Error && e.message ? ` (${e.message})` : ''))
  }
}
/** O que o código tinha criado antes do último comando. */
let saved: r.Saved | null = null
let cost = 0
let kept = 0
/** Guarda o que existe, sem pesar: quanto mais a cópia demora, mais rara ela é. */
async function keepObjects() {
  const now = performance.now()
  if (cost > 60 && now - kept < cost * 20) return
  saved = await r.snapshot().catch(() => null)
  kept = performance.now()
  cost = kept - now
}
/** Parar uma conta traz de volta o que já existia; reiniciar com o R parado começa do zero. */
export async function restart() {
  const back = get().busy ? saved : null
  await r.stop()
  set({ busy: null, ready: 'off' })
  say('note', back
    ? tr()('A conta foi parada. O que o código já tinha criado volta em instantes.', 'The calculation was stopped. What the code had already created comes back in a moment.')
    : tr()('O R foi reiniciado. Os arquivos continuam; as tabelas criadas pelo código precisam ser criadas de novo.', 'R was restarted. The files remain; the tables created by the code must be created again.'))
  await begin()
  if (!back || get().ready !== 'on') return
  set({ busy: tr()('Trazendo as tabelas de volta…', 'Bringing the tables back…') })
  await r.restore(back).then(refresh).catch(() => say('error', tr()('Não foi possível trazer as tabelas de volta. Rode de novo o código que as cria.', 'The tables could not be brought back. Run the code that creates them again.')))
  if (get().ready === 'on') set({ busy: null })
}
async function refresh() {
  set({ items: await r.items(), packages: await r.installed() })
}

// ------------------------------------------------------------------- gráficos
let fresh = true
/** Gráficos do bloco que está sendo montado em um documento. */
let sink: string[] | null = null
const MAX_PLOTS = 40
let page: HTMLCanvasElement | null = null
/** Cada imagem traz só o que foi acrescentado: soma-se à página, que só começa de novo com outro gráfico. */
function draw(image: ImageBitmap) {
  const { plots } = get()
  const add = !fresh && page && plots.length
  if (!add) {
    page = document.createElement('canvas')
    page.width = image.width
    page.height = image.height
    const c = page.getContext('2d')!
    c.fillStyle = '#fff'
    c.fillRect(0, 0, page.width, page.height)
  }
  page!.getContext('2d')!.drawImage(image, 0, 0)
  image.close()
  fresh = false
  const url = page!.toDataURL('image/png')
  if (sink) { if (add && sink.length) sink[sink.length - 1] = url; else sink.push(url) }
  const list = add ? [...plots.slice(0, -1), url] : [...plots, url].slice(-MAX_PLOTS)
  set({ plots: list, plot: list.length - 1, side: 'plots' })
}
export const clearPlots = () => { fresh = true; set({ plots: [], plot: -1 }) }

// ------------------------------------------------------------------- pacotes
/** Garante os pacotes de que o código precisa. Devolve falso se a pessoa desistiu. */
export async function ensure(names: string[], github = false, slow: string[] = []): Promise<boolean> {
  const t = tr()
  const have = new Set(get().packages.map((p) => p.name))
  const wanted = names.filter((n) => !have.has(n))
  if (!wanted.length && !github && !slow.length) return true
  let todo: { get: string[]; missing: string[] }
  try {
    set({ busy: t('Procurando os pacotes…', 'Looking for the packages…') })
    todo = wanted.length ? await r.plan(wanted) : { get: [], missing: [] }
  } catch {
    set({ busy: null })
    const go = await new Promise<boolean>((answer) => set({ ask: { get: [], missing: wanted, github, slow, failed: true, answer } }))
    set({ ask: null })
    return go
  }
  set({ busy: null })
  // O que a pessoa já aceitou antes volta sem perguntar.
  const known = !github && !slow.length && !todo.missing.length && wanted.every((n) => get().wanted.includes(n))
  if (!known) {
    const go = await new Promise<boolean>((answer) => set({ ask: { ...todo, extra: todo.get.filter((n) => !wanted.includes(n)).length, github, slow, answer } }))
    set({ ask: null })
    if (!go) return false
  }
  if (todo.get.length) {
    try {
      const n = todo.get.length
      set({ busy: n === 1 ? t(`Instalando ${todo.get[0]}…`, `Installing ${todo.get[0]}…`) : t(`Instalando ${n} pacotes…`, `Installing ${n} packages…`) })
      const failed = await r.install(todo.get)
      const packages = await r.installed()
      const done = packages.filter((p) => wanted.includes(p.name))
      set({ packages, wanted: [...new Set([...get().wanted, ...done.map((p) => p.name)])] })
      if (done.length) say('note', t(`Pronto para usar: ${done.map((p) => `${p.name} ${p.version}`).join(', ')}.`, `Ready to use: ${done.map((p) => `${p.name} ${p.version}`).join(', ')}.`))
      if (failed.length) say('error', t(`Não foi possível instalar: ${failed.join(', ')}.`, `Could not install: ${failed.join(', ')}.`))
      keep()
    } catch (e) {
      say('error', e instanceof Error ? e.message : String(e))
    }
  }
  set({ busy: null })
  return true
}

// ------------------------------------------------------------------- executar
async function execute(code: string): Promise<boolean> {
  const list = await r.parts(code)
  if (typeof list === 'string') { say('code', code); explained(list); return false }
  for (const p of list) {
    await keepObjects()
    say('code', p.text)
    if (!(await r.run(p.text, (o) => (o.kind === 'error' ? explained(o.text) : say(o.kind, o.text))))) return false
  }
  return true
}
/** Monta o documento: roda os blocos em ordem e junta texto, código e resultado. */
async function build(name: string, source: string): Promise<{ made: Made } | { line: number }> {
  const t = tr()
  const { INLINE, isTable, optionsOf, readNote } = await import('./note.ts')
  const note = readNote(source)
  const options = optionsOf(note)
  const pieces: Piece[] = []
  const stop = (line: number, message: string) => { explained(message); say('plain', t(`O documento parou na linha ${line}. Corrija e monte de novo.`, `The document stopped at line ${line}. Fix it and build it again.`)); return { line } }
  const filled = async (text: string) => {
    let out = text
    for (const m of text.matchAll(INLINE)) out = out.replace(m[0], () => values.get(m[1])!)
    return out
  }
  const values = new Map<string, string>()
  const learn = async (text: string) => { for (const m of text.matchAll(INLINE)) if (!values.has(m[1])) values.set(m[1], await r.inlineValue(m[1])) }
  say('note', t(`Montando ${name}.`, `Building ${name}.`))
  let at = 1
  try {
    for (const b of note.blocks) {
      if (b.kind === 'text') {
        // O valor é o deste ponto do documento, e não o de antes.
        values.clear()
        at = source.slice(0, source.indexOf(b.text)).split('\n').length
        try { await learn(b.text) } catch (e) { return stop(at, e instanceof Error ? e.message : String(e)) }
        pieces.push({ kind: 'text', text: await filled(b.text) })
        continue
      }
      const o = options.get(b)!
      if (!b.r) { pieces.push({ kind: 'code', text: b.code.trim() }); say('plain', t('O navegador só roda R: um bloco em outra linguagem aparece no documento sem o resultado.', 'The browser runs only R: a block in another language appears in the document without its result.')); continue }
      if (!o.eval) { if (o.echo && o.include) pieces.push({ kind: 'code', text: b.code.trim() }); continue }
      const list = await r.parts(b.code)
      if (typeof list === 'string') return stop(b.line, list)
      const own: Piece[] = []
      const images: string[] = (sink = [])
      const shown: { kind: 'image'; url: string; cap: string }[] = []
      fresh = true
      let last = 0
      const lines = b.code.split('\n')
      for (const x of list) {
        await keepObjects()
        const code = lines.slice(last, x.to).join('\n').replace(/^\s*\n/, '').trimEnd()
        last = x.to
        const before = own.at(-1)
        if (o.echo) { if (before?.kind === 'code') before.text += `\n${code}`; else own.push({ kind: 'code', text: code }) }
        let failed = ''
        await r.run(x.text, (y) => {
          if (y.kind === 'error') failed = y.text
          else if (y.kind === 'message' ? o.message : y.kind === 'warning' ? o.warning : o.results !== 'hide') own.push(y.kind === 'out' && (o.results === 'asis' || isTable(y.text)) ? { kind: 'text', text: y.text } : { kind: y.kind, text: y.text })
        })
        if (failed) { if (!o.error) return stop(b.line + x.from - 1, failed); own.push({ kind: 'error', text: failed }) }
        // Os desenhos chegam por outro caminho, logo depois da resposta.
        await new Promise((f) => setTimeout(f, 15))
        while (shown.length < images.length) { const im = { kind: 'image' as const, url: '', cap: o.cap }; shown.push(im); own.push(im) }
      }
      shown.forEach((im, i) => { im.url = images[i] })
      if (o.include) pieces.push(...own)
    }
    const { title, author, date, subtitle } = note
    values.clear()
    await learn(date).catch(() => {})
    return { made: { source, title, author, date: values.size ? await filled(date) : date, subtitle, pieces } }
  } finally { sink = null }
}
/** Roda um documento inteiro. Devolve a linha em que parou, ou zero. */
export async function render(name: string): Promise<number> {
  const file = get().files.find((f) => f.name === name)
  if (!file) return 0
  const source = text(file.bytes)
  const { codeOnly, optionsOf, readNote } = await import('./note.ts')
  const note = readNote(source)
  const options = optionsOf(note)
  let line = 0
  // Só os pacotes dos blocos que vão rodar.
  await run(note.blocks.map((b) => (b.kind === 'chunk' && b.r && options.get(b)!.eval ? b.code : '')).join('\n') || ' ', true, async () => {
    const v = await build(name, source)
    if ('line' in v) { line = v.line; return false }
    set({ made: { ...get().made, [name]: v.made }, reading: get().active === name, table: null })
    return true
  }, codeOnly(source).replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim())
  return line
}
/** Códigos demorados que a pessoa já aceitou rodar. */
const accepted = new Set<string>()
/** Roda o código: confere os pacotes, mostra cada comando com a resposta e atualiza as outras áreas. */
export async function run(code: string, whole = false, how = () => execute(code), full = code): Promise<boolean> {
  const t = tr()
  if (get().busy || get().ready !== 'on' || (!code.trim() && !whole)) return false
  const before = get().lines.at(-1)?.id ?? 0
  let fine = false
  try {
    // Uma vez por código: quem já decidiu rodar não precisa responder de novo.
    const slow = accepted.has(code) ? [] : slowIn(code, t)
    if (!(await ensure(packagesIn(code), fromGithub(code), slow))) return false
    accepted.add(code)
    const places = placesIn(full)
    if (places.length) say('plain', t(`O código procura ${places.length === 1 ? 'um arquivo em uma pasta' : 'arquivos em pastas'} do seu computador (${places[0]}), e o navegador não a enxerga. Envie o arquivo em Arquivos e use só o nome dele.`, `The code looks for ${places.length === 1 ? 'a file in a folder' : 'files in folders'} on your computer (${places[0]}), which the browser cannot see. Upload the file in Files and use only its name.`))
    set({ busy: t('Executando…', 'Running…') })
    const old = await marks()
    fine = await how()
    const { table, topic } = await r.asked()
    if (table) { set({ table }); mark('table') }
    if (topic) set({ topic, side: 'help' })
    await refresh()
    await collect(old)
  } catch (e) {
    // Reiniciar o R no meio encerra a conta: o aviso já foi dado.
    if (get().ready === 'on') say('error', e instanceof Error ? e.message : String(e))
  }
  if (get().ready === 'on') set({ busy: null })
  mark(fine ? (whole ? 'all' : 'line') : 'failed', fine ? 'failed' : undefined)
  if (useProject.getState().project) {
    const output = get().lines.filter((l) => l.id > before && l.kind !== 'code').map((l) => l.text).join('\n').slice(0, 6000)
    const used = packagesIn(code)
    const packages = get().packages.filter((p) => used.includes(p.name))
    record({ kind: 'console', code: full, output, error: !fine, engine: 'webr', packages })
    if (whole) useProject.getState().setStudio({ scripts: get().files.filter((f) => isScript(f.name)).map((f) => ({ name: f.name, text: text(f.bytes) })), packages: get().packages.filter((p) => get().wanted.includes(p.name)) })
  }
  return fine
}
export function remember(code: string) {
  set({ history: [...get().history.filter((h) => h !== code), code].slice(-200) })
  keep()
}
export async function show(name: string) {
  const v = await r.look(name)
  if (typeof v === 'string') { say('code', name); say('out', v) } else { set({ table: v }); mark('table') }
}
export const clearConsole = () => set({ lines: [] })
