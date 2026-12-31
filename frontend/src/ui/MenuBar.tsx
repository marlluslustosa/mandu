import { ChevronRight, Languages, MessageCircleQuestionMark, Palette, Play } from 'lucide-react'
import { DropdownMenu, Menubar } from 'radix-ui'
import { Fragment, type ReactNode } from 'react'
import type { Key } from '../data/recipes.ts'
import { TOOL } from '../document/tool.ts'
import { openedByR } from '../engines/local.ts'
import type { EngineId } from '../engines/types.ts'
import { useLangStore, useT, type Lang } from '../i18n.ts'
import { engineLabel as engineName } from '../report/names.ts'
import { useAnalysis } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { openAnalysis, useCommands, type Command, type CommandId } from './commands.ts'
import { describeLook, frameOf, lookIds, looksNotice, useLook, type Look } from './look.ts'
import { analysisLabel, menusOf, type Entry } from './menus.ts'
import { TrailButtons } from './TrailButtons.tsx'
import { Transfer } from './Transfer.tsx'
import { ViewTabs } from './ViewTabs.tsx'

function Item({ children, at, keys, onSelect, disabled }: { children: ReactNode; at: string; keys?: string; onSelect: () => void; disabled?: boolean }) {
  return (
    <Menubar.Item data-menu={at} className="menu-item" onSelect={onSelect} disabled={disabled}>
      {children}{keys ? <kbd>{keys}</kbd> : null}
    </Menubar.Item>
  )
}

function Choice({ of }: { of: 'engine' | 'look' | 'language' }) {
  const { t, lang } = useT()
  const setLang = useLangStore((s) => s.setLang)
  const { look, setLook } = useLook()
  const engine = useAnalysis((s) => s.engine)
  const set = useUi((s) => s.set)
  const [label, value, options, pick]: [string, string, [string, string][], (v: string) => void] =
    of === 'look' ? [t('Aparência', 'Appearance'), look, lookIds.map((l) => [l, describeLook(l, t).name]), (v) => setLook(v as Look)]
    : of === 'language' ? [t('Idioma', 'Language'), lang, [['pt', 'Português'], ['en', 'English']], (v) => setLang(v as Lang)]
    : [
        t('Motor de cálculo', 'Calculation engine'), engine,
        (['core', 'webr', 'local'] as const).filter((e) => e !== 'webr' || !openedByR).map((e) => [e, `${engineName(e, t)}${e === 'local' ? '…' : ''}`]),
        (v) => (v === 'local' ? set({ dialog: { id: 'local' } }) : useAnalysis.getState().setEngine(v as EngineId)),
      ]
  return (
    <>
      <Menubar.Label className="menu-label">{label}</Menubar.Label>
      <Menubar.RadioGroup value={value} onValueChange={pick}>
        {options.map(([id, name]) => <Menubar.RadioItem key={id} value={id} className="menu-item radio">{name}</Menubar.RadioItem>)}
      </Menubar.RadioGroup>
    </>
  )
}

function Entries({ of, at: up, commands }: { of: Entry[]; /** Onde este menu fica, para a análise guiada apontar. */ at: string; commands: Record<CommandId, Command> }) {
  const { t } = useT()
  const data = useProject((s) => !!s.project?.dataset)
  return of.map((e, i) => {
    const at = `${up}.${i}`
    if (e === '-') return <Menubar.Separator key={i} className="menu-line" />
    if (typeof e === 'object') {
      if ('choice' in e) return <Choice key={i} of={e.choice} />
      if ('open' in e) return <Item key={i} at={at} onSelect={() => openAnalysis(e.open)} disabled={!data}>{e.label}</Item>
      return (
        <Menubar.Sub key={i}>
          <Menubar.SubTrigger data-menu={at} className="menu-item">{e.label}<ChevronRight className="caret" /></Menubar.SubTrigger>
          <Menubar.Portal><Menubar.SubContent className="menu" sideOffset={2}><Entries of={e.entries} at={at} commands={commands} /></Menubar.SubContent></Menubar.Portal>
        </Menubar.Sub>
      )
    }
    if (e.includes(':')) {
      const key = e as Key
      return <Item key={i} at={at} onSelect={() => openAnalysis(key)} disabled={key.startsWith('data:') ? !data : commands.more.disabled}>{analysisLabel(key, t)}</Item>
    }
    const c = commands[e as CommandId]
    return c.hidden ? <Fragment key={i} /> : <Item key={i} at={at} onSelect={c.run} keys={c.keys} disabled={c.disabled}>{c.label}</Item>
  })
}

/** Troca a aparência a qualquer momento, inclusive na tela inicial. */
function LookPicker() {
  const { t } = useT()
  const { look, setLook } = useLook()
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="tool looks" aria-label={t('Aparência', 'Appearance')} title={t('Aparência', 'Appearance')}><Palette /></DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="menu" align="end" sideOffset={4}>
          <DropdownMenu.Label className="menu-label">{t('Aparência: muda as cores e o lugar dos menus', 'Appearance: changes the colors and the place of the menus')}</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={look} onValueChange={(v) => setLook(v as Look)}>
            {lookIds.map((l) => {
              const { name, about } = describeLook(l, t)
              return <DropdownMenu.RadioItem key={l} value={l} className="menu-item radio"><span>{name}<br /><small>{about}</small></span></DropdownMenu.RadioItem>
            })}
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Label className="menu-label">{looksNotice(t)}</DropdownMenu.Label>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function MenuBar() {
  const { t, lang } = useT()
  const setLang = useLangStore((s) => s.setLang)
  const chat = useUi((s) => s.chat)
  const set = useUi((s) => s.set)
  const has = useProject((s) => !!s.project)
  const engine = useAnalysis((s) => s.engine)
  const look = useLook((s) => frameOf(s.look))
  const commands = useCommands()
  return (
    <header className={`topbar ${has ? '' : 'is-home'}`}>
      <div className="topbar-start">
        {/* Com o projeto aberto, as abas pedem espaço: fica só o desenho. */}
        <button className="brand" onClick={() => set({ dialog: { id: 'about' } })} title={t('Sobre o Mandu', 'About Mandu')} aria-label={TOOL.name}><img src="icon.svg" alt="" width="28" height="28" />{has && look === 'mandu' ? null : TOOL.name}</button>
        <TrailButtons />
        <Menubar.Root className="menubar" aria-label={t('Menu principal', 'Main menu')}>
          {menusOf(look, t, has).map((m, i) => (
            <Menubar.Menu key={m.label}>
              <Menubar.Trigger data-menu={`${i}`} className="menubar-trigger">{m.label}</Menubar.Trigger>
              <Menubar.Portal><Menubar.Content className="menu" align="start" sideOffset={2}><Entries of={m.entries} at={`${i}`} commands={commands} /></Menubar.Content></Menubar.Portal>
            </Menubar.Menu>
          ))}
        </Menubar.Root>
      </div>

      {has && look === 'mandu' ? <ViewTabs /> : <span />}

      <div className="topbar-end">
        {has && engine !== 'core' ? <button className="engine" onClick={() => useAnalysis.getState().setEngine('core')} title={t('Voltar ao núcleo rápido', 'Back to the fast core')}>{engineName(engine, t)}</button> : null}
        {has && look !== 'mandu' ? null : <Transfer />}
        <button className="tool ask" aria-label={t('Perguntar', 'Ask')} aria-pressed={chat} onClick={() => set({ chat: !chat })}><MessageCircleQuestionMark /><span>{t('Perguntar', 'Ask')}</span></button>
        <button className="tool videos" onClick={() => set({ dialog: { id: 'videos' } })}><Play /><span>{t('Vídeos', 'Videos')}</span></button>
        <LookPicker />
        <button className="tool" onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} aria-label={t('Mudar para inglês', 'Switch to Portuguese')}><Languages /><span>{lang === 'pt' ? 'EN' : 'PT'}</span></button>
      </div>
    </header>
  )
}
