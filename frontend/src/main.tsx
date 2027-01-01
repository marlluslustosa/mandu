import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/600.css'
import './styles.css'
import './looks.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { startRecorder } from './audit/record.ts'
import { labelPage, translator, useLangStore } from './i18n.ts'
import { resumeJob, startAnalysis } from './state/analysis.ts'
import { startPlace } from './state/screen.ts'
import { reopenDialog, startTrail } from './state/trail.ts'
import { startBackup } from './state/backup.ts'
import { exportProject } from './report/export.tsx'
import { restoreLast, startAutosave } from './state/storage.ts'
import { keepOffline } from './ui/install.ts'
import { useUi } from './state/ui.ts'
import { paintLook } from './ui/look.ts'
import { Crashed, Guarded, wentWrong } from './ui/Crash.tsx'

labelPage()
paintLook()
keepOffline()

const words = () => translator(useLangStore.getState().lang)
const root = createRoot(document.getElementById('root')!)
// Uma ação que falha sem ninguém tratar, como exportar sem internet, avisa em vez de não fazer nada.
addEventListener('unhandledrejection', (e) => useUi.getState().toast(wentWrong(e.reason, words()), 'error'))

async function start() {
  // Um navegador sem armazenamento (modo privado) ainda deve abrir a ferramenta.
  await restoreLast().catch(() => {})
  // Só depois de restaurar: a primeira gravação trocaria o lugar guardado pelo padrão.
  reopenDialog()
  startPlace()
  startTrail()
  startRecorder()
  startAnalysis()
  startBackup(exportProject)
  void resumeJob()
  let warned = false
  startAutosave(() => {
    if (warned) return
    warned = true
    const t = words()
    useUi.getState().toast(t('O navegador não permitiu salvar o projeto. Use Exportar, Projeto completo.', 'The browser did not allow saving the project. Use Export, Whole project.'), 'error')
  })
  root.render(<StrictMode><Guarded t={words()}><App /></Guarded></StrictMode>)
}
// Antes da primeira tela também: um projeto que não abre não deixa a página em branco.
start().catch((e: unknown) => root.render(<Crashed error={e} />))
