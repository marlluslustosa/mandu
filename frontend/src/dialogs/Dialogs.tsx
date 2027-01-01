import { FromStata } from '../commandline/CommandLine.tsx'
import { lazy, Suspense } from 'react'
import { useUi } from '../state/ui.ts'
import { AnalysisDialog, MoreAnalyses } from './Analysis.tsx'
import { DataAnalysisDialog, OtherAnalyses } from './DataAnalysis.tsx'
import { FromData } from './FromData.tsx'
import { Import } from './Import.tsx'
import { About, Examples, Help, Projects, Shortcuts, SmartPls, Videos } from './InfoDialogs.tsx'
import { Mandu } from '../help/Mandu.tsx'
import { GuideStart } from '../guide/GuideStart.tsx'
import { NewConstruct } from './NewConstruct.tsx'
import { ModelText } from './ModelText.tsx'
import { PublishFigure } from './PublishFigure.tsx'
import { Versions } from './Versions.tsx'
import { ReplicaDialog, ReplicaFile } from '../replica/Replica.tsx'
import { Prepare } from './Prepare.tsx'
import { Tidy } from './Tidy.tsx'
import { LocalR, RCode, RConsole, Verify } from './RDialogs.tsx'
import { SampleSize } from './SampleSize.tsx'
import { BootstrapDialog, PredictDialog, SettingsDialog } from './Runs.tsx'

// Só quem exporta os passos carrega os textos do documento.
const AnalysisReport = lazy(() => import('./AnalysisReport.tsx').then((m) => ({ default: m.AnalysisReport })))
const Offline = lazy(() => import('./Offline.tsx').then((m) => ({ default: m.Offline })))
const Steps = lazy(() => import('./Steps.tsx').then((m) => ({ default: m.Steps })))

export function Dialogs() {
  const d = useUi((s) => s.dialog)
  if (!d) return null
  switch (d.id) {
    case 'import': return <Import />
    case 'tidy': return <Tidy />
    case 'prepare': return <Prepare task={d.task} />
    case 'model-text': return <ModelText />
    case 'figure': return <PublishFigure />
    case 'versions': return <Versions />
    case 'projects': return <Projects />
    case 'examples': return <Examples />
    case 'guide': return <GuideStart />
    case 'settings': return <SettingsDialog />
    case 'bootstrap': return <BootstrapDialog />
    case 'predict': return <PredictDialog />
    case 'analysis': return <AnalysisDialog key={d.analysis} id={d.analysis} />
    case 'data-more': return <OtherAnalyses />
    case 'data-analysis': return <DataAnalysisDialog key={`${d.analysis}${d.run}`} id={d.analysis} run={d.run} />
    case 'more': return <MoreAnalyses />
    case 'sample': return <SampleSize />
    case 'fromData': return <FromData />
    case 'newConstruct': return <NewConstruct items={d.items} x={d.x} y={d.y} />
    case 'help': return <Help key={d.screen} screen={d.screen} />
    case 'videos': return <Videos />
    case 'smartpls': return <SmartPls />
    case 'stata': return <FromStata />
    case 'shortcuts': return <Shortcuts />
    case 'rcode': return <RCode />
    case 'console': return <RConsole />
    case 'verify': return <Verify />
    case 'local': return <LocalR />
    case 'about': return <About />
    case 'offline': return <Suspense><Offline /></Suspense>
    case 'mandu': return <Mandu />
    case 'analysis-report': return <Suspense><AnalysisReport /></Suspense>
    case 'replica': return <ReplicaDialog />
    case 'replica-file': return <ReplicaFile />
    case 'steps': return <Suspense><Steps /></Suspense>
  }
}
