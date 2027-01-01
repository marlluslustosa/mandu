import { CommandLine, HistoryPane, VariablesPane } from './commandline/CommandLine.tsx'
import { ReactFlowProvider } from '@xyflow/react'
import { Tooltip } from 'radix-ui'
import { lazy, Suspense, useEffect } from 'react'
import { record } from './audit/record.ts'
import { Dialogs } from './dialogs/Dialogs.tsx'
import { copySelection, pasteSelection, removeSelection } from './editor/actions.ts'
import { Canvas } from './editor/Canvas.tsx'
import { LeftPanel } from './editor/LeftPanel.tsx'
import { RightPanel } from './editor/RightPanel.tsx'
import { Toolbar } from './editor/Toolbar.tsx'
import { GuideCard } from './guide/Guide.tsx'
import { PlanCard } from './guide/Plan.tsx'
import { ReplicaCard } from './replica/Replica.tsx'
import { Tutorial } from './help/Tutorial.tsx'
import { translator, useLangStore, useT } from './i18n.ts'
import { runEstimate } from './state/analysis.ts'
import { currentModel, redo, undo, useProject } from './state/project.ts'
import { useUi, type Tool } from './state/ui.ts'
import { exportProject } from './report/export.tsx'
import { Guarded } from './ui/Crash.tsx'
import { AwayCard } from './chat/AwayCard.tsx'
import { Footer, JobBar, Toasts } from './ui/Footer.tsx'
import { HintPlace, HintWatch } from './hint/Balloon.tsx'
import { useLook } from './ui/look.ts'
import { MenuBar } from './ui/MenuBar.tsx'
import { QuickBar } from './ui/QuickBar.tsx'
import { ViewTabs } from './ui/ViewTabs.tsx'
import { DataView } from './views/DataView.tsx'
import { ReportView } from './views/ReportView.tsx'
import { Start } from './views/Start.tsx'

// As respostas só são carregadas por quem abre o painel.
const Chat = lazy(() => import('./chat/Chat.tsx').then((m) => ({ default: m.Chat })))

const Studio = lazy(() => import('./studio/Studio.tsx').then((m) => ({ default: m.Studio })))

const TOOL_KEYS: Record<string, Tool> = { v: 'select', n: 'construct', c: 'connect', t: 'note' }

function onKey(e: KeyboardEvent) {
  // O preenchimento automático do navegador dispara este evento sem tecla.
  if (!e.key) return
  const t = translator(useLangStore.getState().lang)
  const ui = useUi.getState()
  if (ui.studio) return
  const { project } = useProject.getState()
  const key = e.key.toLowerCase()
  const mod = e.ctrlKey || e.metaKey
  const pressed = (label: string) => record({ kind: 'key', label, place: t('Teclado', 'Keyboard') })
  if (e.key === 'F1') {
    e.preventDefault()
    pressed('F1')
    ui.set({ dialog: { id: 'help', screen: project ? ui.view : 'start' } })
    return
  }
  if (!project) return
  if (mod && key === 's') {
    e.preventDefault()
    pressed('Ctrl+S')
    exportProject()
    return
  }
  const el = e.target as HTMLElement
  if (ui.dialog || el.closest('input, textarea, select, [contenteditable], [role="menu"], [role="dialog"]')) return
  if (mod && key === 'enter') {
    e.preventDefault()
    pressed('Ctrl+Enter')
    void runEstimate().then((ok) => ok && ui.set({ view: 'report', section: 'summary' }))
    return
  }
  if (mod && (key === 'z' || key === 'y')) {
    e.preventDefault()
    pressed(key === 'y' ? 'Ctrl+Y' : e.shiftKey ? 'Ctrl+Shift+Z' : 'Ctrl+Z')
    if (key === 'y' || e.shiftKey) redo()
    else undo()
    return
  }
  if (ui.view !== 'model') return
  if (mod) {
    // Texto selecionado na página continua indo para a área de transferência.
    if (key === 'c' && ui.selection.length && !getSelection()?.toString()) {
      pressed('Ctrl+C')
      copySelection(t)
    } else if (key === 'v' && ui.clipboard) {
      pressed('Ctrl+V')
      pasteSelection(t)
    } else if (key === 'a') {
      e.preventDefault()
      pressed('Ctrl+A')
      ui.set({ selection: currentModel()?.constructs.map((c) => c.id) ?? [] })
    }
    return
  }
  if (e.altKey) return
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (!ui.selection.length) return
    pressed('Delete')
    removeSelection()
  } else if (e.key === 'Escape') ui.set({ tool: 'select', connectFrom: null, selection: [] })
  else if (e.key === 'F2' && ui.selection.length === 1) {
    e.preventDefault()
    pressed('F2')
    ui.set({ side: 'properties', focusName: Date.now() })
  } else if (TOOL_KEYS[key] && !e.shiftKey) {
    pressed(key.toUpperCase())
    ui.set({ tool: TOOL_KEYS[key], connectFrom: null })
  }
}

export function App() {
  const open = useProject((s) => !!s.project)
  const view = useUi((s) => s.view)
  const chat = useUi((s) => s.chat)
  const studio = useUi((s) => s.studio)
  const look = useLook((s) => s.look)
  const { t } = useT()
  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <Tooltip.Provider delayDuration={400}>
      <div className={`app ${chat ? 'has-chat' : ''}`}>
        <MenuBar />
        {!open ? <><Start /><HintPlace /></> : (
          <>
            {look === 'sheet' || look === 'command' || (look === 'diagram' && view !== 'model') ? <QuickBar /> : null}
            {look === 'diagram' && view !== 'model' ? <ViewTabs /> : null}
            {view !== 'model' ? (look === 'command'
              ? <div className="desk"><HistoryPane />{view === 'data' ? <DataView /> : <ReportView />}<VariablesPane /></div>
              : view === 'data' ? <DataView /> : <ReportView />) : (
              <ReactFlowProvider>
                <Toolbar />
                {look === 'diagram' ? <ViewTabs /> : null}
                <div className="workspace"><LeftPanel /><Canvas /><RightPanel /></div>
              </ReactFlowProvider>
            )}
            {look === 'sheet' ? <ViewTabs /> : null}
            {look === 'command' ? <CommandLine /> : null}
            <HintPlace />
            <PlanCard />
            <ReplicaCard />
            <AwayCard />
            <JobBar />
            <Footer />
          </>
        )}
        <Guarded dialog t={t}><Dialogs /></Guarded>
        {studio ? <Guarded dialog t={t}><Suspense><Studio /></Suspense></Guarded> : null}
        {chat ? <Guarded dialog t={t}><Suspense><Chat /></Suspense></Guarded> : null}
        <HintWatch />
        <Tutorial />
        <GuideCard />
        <Toasts />
      </div>
    </Tooltip.Provider>
  )
}
