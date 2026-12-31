import type { RObject, Shelter, WebR } from 'webr'
import { readIndex, resolve, type Listed } from './code.ts'
import helper from './helper.R?raw'

/**
 * O R da tela RStudio-like. É outro, separado do R que confere os cálculos: o
 * que a pessoa instala, apaga ou quebra aqui não atinge o resto da ferramenta.
 */
export const HOME = '/home/web_user/projeto'
/** Repositório público de pacotes já compilados para o navegador, mantido pelo projeto webR. */
const REMOTE = 'https://repo.r-wasm.org'
const OWN = ['seminr', 'jsonlite']
const url = (path: string) => new URL(path, document.baseURI).href

export interface Item { name: string; kind: 'tabela' | 'funcao' | 'seminr' | 'valor'; about: string }
export interface Table { title: string; rows: number; columns: number; heads: string[]; names: string[]; cells: string[][] }
export interface Out { kind: 'out' | 'message' | 'warning' | 'error'; text: string }
export interface Remote { name: string; size: number; time: number }
export interface Hooks { image(i: ImageBitmap): void; page(): void }

let current: Promise<WebR> | null = null
let shelter: Shelter | null = null
let hooks: Hooks = { image: () => {}, page: () => {} }
export const setHooks = (h: Hooks) => { hooks = h }
let words = { pronto: '', falta: '', escolha: '' }

/**
 * Baixa antes os arquivos com que o R abre, só para contar os bytes: quem os usa é
 * o próprio R, logo depois, já da cópia que ficou no navegador.
 */
async function fetchAhead(step: (done: number, total: number) => void): Promise<void> {
  const sizes = (await (await fetch(url('webr/tamanhos.json'))).json()) as Record<string, number>
  const total = Object.values(sizes).reduce((a, b) => a + b, 0)
  let done = 0
  step(0, total)
  await Promise.all(Object.keys(sizes).map(async (f) => {
    const reader = (await fetch(url(`webr/${f}`))).body!.getReader()
    for (;;) {
      const { done: end, value } = await reader.read()
      if (end) return
      step(Math.min(total, (done += value.length)), total)
    }
  }))
}
async function boot(step: (done: number, total: number) => void): Promise<WebR> {
  // Sem internet, o R ainda pode abrir do que ficou guardado: a contagem é que se perde.
  await fetchAhead(step).catch(() => {})
  step(1, 1)
  const lib = (await import(/* @vite-ignore */ url('webr/webr.js'))) as typeof import('webr')
  const r = new lib.WebR({ baseUrl: url('webr/'), channelType: lib.ChannelType.PostMessage, interactive: false })
  await r.init()
  shelter = await new r.Shelter()
  await r.FS.mkdir(HOME).catch(() => {})
  await r.evalRVoid(helper)
  await r.evalRVoid(`setwd('${HOME}'); options(device = function(...) webr::canvas(width = 560, height = 420), width = 88); .st$pronto <- pronto; .st$falta <- falta; .st$escolha <- escolha`, { env: { ...words } })
  void listen(r)
  return r
}
/** Os desenhos chegam por fora do resultado: assim um gráfico pode ser completado por vários comandos. */
async function listen(r: WebR) {
  for await (const m of r.stream()) {
    if (m.type === 'closed') return
    if (m.type !== 'canvas') continue
    const d = m.data as { event: string; image?: ImageBitmap }
    if (d.event === 'canvasNewPage') hooks.page()
    else if (d.image) hooks.image(d.image)
  }
}
/** `step` conta os bytes que chegam; igual ao total quando só falta o R iniciar. */
export function start(texts: typeof words, step: (done: number, total: number) => void): Promise<WebR> {
  words = texts
  current ??= boot(step).catch((e) => { current = null; throw e })
  return current
}
const live = async () => { if (!current) throw new Error('R'); return current }
/** Parar é fechar: sem os cabeçalhos especiais do servidor, o R do navegador não aceita ser interrompido. */
export async function stop(): Promise<void> {
  const r = current
  current = shelter = null
  try { (await r)?.close() } catch { /* Não chegou a abrir. */ }
}

const triples = <X>(v: string[], f: (a: string, b: string, c: string) => X) => Array.from({ length: Math.floor(v.length / 3) }, (_, i) => f(v[3 * i], v[3 * i + 1], v[3 * i + 2]))
const strings = async (code: string, env?: Record<string, unknown>): Promise<string[]> => {
  const r = await live()
  const v = (await r.evalRRaw(code, 'string[]', env ? { env: env as never } : {})) as (string | null)[]
  return v.map((x) => x ?? '')
}
export interface Part { from: number; to: number; text: string }
/** Separa o código em comandos; se não der para ler, devolve a mensagem do R. */
export async function parts(code: string): Promise<Part[] | string> {
  const v = await strings('.st_partes(codigo)', { codigo: code })
  if (v[0] === 'erro') return v[1]
  return Array.from({ length: (v.length - 1) / 3 }, (_, i) => ({ from: Number(v[1 + 3 * i]), to: Number(v[2 + 3 * i]), text: v[3 + 3 * i] }))
}
/** O comando que começa na linha `line`, e a linha em que termina. */
export async function statement(code: string, line: number): Promise<{ text: string; to: number }> {
  const [text, to] = await strings('.st_comando(strsplit(codigo, "\\n", fixed = TRUE)[[1]], linha)', { codigo: code.replace(/\n*$/, ''), linha: line })
  return { text, to: Number(to) }
}
/** Executa um comando como o console do R faria. Devolve se deu certo. */
export async function run(text: string, say: (o: Out) => void): Promise<boolean> {
  await live()
  const s = shelter!
  const got = await s.captureR(text, { withAutoprint: true, captureGraphics: false, throwJsException: false })
  let fine = true
  let lines: string[] = []
  const flush = () => { if (lines.length) say({ kind: 'out', text: lines.join('\n') }); lines = [] }
  for (const o of got.output as { type: string; data: string | RObject }[]) {
    if (typeof o.data === 'string') { lines.push(o.data); continue }
    flush()
    const message = await (await (o.data as unknown as { get(n: string): Promise<{ toString(): Promise<string> }> }).get('message')).toString()
    if (o.type === 'error') fine = false
    say({ kind: o.type === 'error' ? 'error' : o.type === 'warning' ? 'warning' : 'message', text: message.replace(/\n$/, '') })
  }
  flush()
  await s.purge()
  return fine
}

const tableOf = (title: string, v: string[]): Table => {
  const [rows, columns, shown] = v.slice(0, 3).map(Number)
  const names = v.slice(3, 3 + shown)
  const rest = v.slice(3 + shown)
  const heads: string[] = []
  const cols: string[][] = []
  for (let i = 0; i < rest.length; i += shown + 1) { heads.push(rest[i]); cols.push(rest.slice(i + 1, i + 1 + shown)) }
  return { title, rows, columns, heads, names, cells: names.map((_, r) => cols.map((c) => c[r])) }
}
export interface Hint { label: string; kind: 'arg' | 'coluna' | 'funcao' | 'tabela' | 'valor' | 'arquivo'; from: string }
/** O que cabe no fim deste comando, e o pedaço de palavra já digitado. */
export async function complete(line: string): Promise<{ token: string; hints: Hint[] }> {
  const [token = '', ...v] = await strings('.st_completa(linha)', { linha: line })
  return { token, hints: triples(v, (label, kind, from) => ({ label, kind: kind as Hint['kind'], from })) }
}
export const signature = async (name: string) => (await strings('.st_assinatura(nome)', { nome: name }))[0] ?? ''
/** A página de ajuda de uma função; vazia quando nenhum pacote instalado a tem. */
export async function manual(topic: string): Promise<{ from: string; html: string }> {
  const [from = '', html = ''] = await strings('.st_ajuda(assunto)', { assunto: topic })
  return { from, html }
}
/** O valor de uma conta escrita no meio do texto. */
export const inlineValue = async (code: string) => (await strings('local({ v <- eval(parse(text = codigo), globalenv()); if (is.numeric(v)) format(v, digits = 4, big.mark = "") else as.character(v) })', { codigo: code })).join(', ')

export interface Saved { bytes: Uint8Array; packages: string[] }
const KEPT = '/tmp/mandu-ambiente.rda'
/** Cópia do que o código criou; nula quando é grande demais. */
export async function snapshot(): Promise<Saved | null> {
  const [ok, ...packages] = await strings('.st_guarda(arquivo)', { arquivo: KEPT })
  return ok ? { bytes: await (await live()).FS.readFile(KEPT), packages } : null
}
export async function restore(s: Saved): Promise<void> {
  const r = await live()
  if (s.packages.length) {
    const { get } = await plan(s.packages)
    if (get.length) await install(get)
    for (const p of s.packages) await r.evalRVoid('suppressMessages(suppressWarnings(require(nome, character.only = TRUE)))', { env: { nome: p } }).catch(() => {})
  }
  await r.FS.writeFile(KEPT, s.bytes)
  await r.evalRVoid(`load('${KEPT}', globalenv())`)
}
/** O que o código pediu para mostrar: uma tabela, por View(), ou a ajuda de uma função. */
export async function asked(): Promise<{ table: Table | null; topic: string }> {
  const [view, topic] = await strings('.st_pedidos()')
  const [title, ...v] = view.split('\r')
  return { table: view ? tableOf(title, v) : null, topic }
}
export async function look(name: string): Promise<Table | string> {
  const v = await strings('.st_ver(nome)', { nome: name })
  return v[0] === 'texto' ? v.slice(1).join('\n') : tableOf(name, v)
}
export const items = async (): Promise<Item[]> => triples(await strings('.st_ambiente()'), (name, kind, about) => ({ name, kind: kind as Item['kind'], about }))
export const remotes = async (): Promise<Remote[]> => triples(await strings('.st_arquivos()'), (name, size, time) => ({ name, size: Number(size), time: Number(time) }))
export async function installed(): Promise<{ name: string; version: string }[]> {
  const v = await strings('.st_pacotes()')
  return Array.from({ length: v.length / 2 }, (_, i) => ({ name: v[2 * i], version: v[2 * i + 1] }))
}
export const write = async (name: string, bytes: Uint8Array) => {
  const r = await live()
  let dir = HOME
  for (const d of name.split('/').slice(0, -1)) await r.FS.mkdir((dir += `/${d}`)).catch(() => {})
  await r.FS.writeFile(`${HOME}/${name}`, bytes)
}
export const read = async (name: string) => (await live()).FS.readFile(`${HOME}/${name}`)
export const erase = async (name: string) => { await (await live()).FS.unlink(`${HOME}/${name}`).catch(() => {}) }

let index: Promise<Map<string, Listed>> | null = null
/** Lista do que existe para o navegador, lida uma vez por visita. */
const listed = () => (index ??= (async () => {
  const version = (await (await live()).evalRString('paste(R.version$major, sub("[.].*", "", R.version$minor), sep = ".")'))
  // Comprimido, o índice cai de 8 MB para 2 MB; navegador antigo não sabe abrir.
  const small = typeof DecompressionStream === 'function'
  const reply = await fetch(`${REMOTE}/bin/emscripten/contrib/${version}/PACKAGES${small ? '.gz' : ''}`)
  if (!reply.ok) throw new Error(String(reply.status))
  const bytes = await reply.arrayBuffer()
  // Alguns servidores já entregam aberto.
  const packed = new Uint8Array(bytes, 0, 2)[0] === 0x1f
  return readIndex(packed ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes))
})().catch((e) => { index = null; throw e }))
/** O que falta baixar para estes pacotes. Os da própria ferramenta não dependem de outro site. */
export async function plan(names: string[]): Promise<{ get: string[]; missing: string[] }> {
  const have = new Set((await installed()).map((p) => p.name))
  const wanted = names.filter((n) => !have.has(n))
  const own = wanted.filter((n) => OWN.includes(n))
  const others = wanted.filter((n) => !OWN.includes(n))
  if (!others.length) return { get: own, missing: [] }
  const r = resolve(others, await listed(), new Set([...have, ...own]))
  return { get: [...own, ...r.get], missing: r.missing }
}
/** Instala tudo em um pedido, porque o R relê a lista a cada um; se falhar, tenta um a um. Devolve os que não entraram. */
export async function install(names: string[]): Promise<string[]> {
  const r = await live()
  if (names.some((n) => OWN.includes(n))) await r.installPackages(OWN, { repos: url('webr-repo/'), quiet: true })
  const others = names.filter((n) => !OWN.includes(n))
  const left = async () => { const have = new Set((await installed()).map((p) => p.name)); return names.filter((n) => !have.has(n)) }
  if (others.length) await r.installPackages(others, { repos: REMOTE, quiet: true }).catch(() => {})
  for (const name of others.length > 1 ? await left() : []) await r.installPackages([name], { repos: REMOTE, quiet: true }).catch(() => {})
  return left()
}
/** Um modelo do seminr, na forma que o desenho entende. */
export async function drawing(name: string, english: boolean): Promise<unknown> {
  const r = await live()
  const motor = await fetch(url('r/motor.R'))
  await r.FS.writeFile('/tmp/motor.R', new Uint8Array(await motor.arrayBuffer()))
  const text = await r.evalRString(`local({ e <- new.env(parent = globalenv()); sys.source('/tmp/motor.R', e); e$.pw_json(e$mandu_descrever(get(nome, globalenv()), ingles)) })`, { env: { nome: name, ingles: english } as never })
  return JSON.parse(text)
}
