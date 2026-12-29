import { create } from 'zustand'
import type { Estimate } from '../contract/engine.ts'
import { idOf, type Key } from '../data/recipes.ts'
import { translator, useLangStore } from '../i18n.ts'
import { coreEngine } from '../engines/core.ts'
import { openedByR } from '../engines/local.ts'
import type { AnalysisId } from '../analyses/compute.ts'
import type { BootstrapOptions } from '../core/summary.ts'
import type { EngineInput } from '../model/toEngine.ts'
import { runAnalysis, runBootstrap, runEstimate, runPredict, useAnalysis, type PredictOptions } from '../state/analysis.ts'
import { runData } from '../state/dataRuns.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import type { DataOptions } from '../stats/types.ts'
import { goTo } from '../ui/recipes.ts'
import { compare, outcomeOf, type ReplicaStep } from './study.ts'

/** A execução automática está em curso; o roteiro fica fora da tela até ela acabar. */
export const useReplicating = create<{ at: number | null }>(() => ({ at: null }))

export const solve = ({ spec, data }: EngineInput): Promise<Estimate> => coreEngine.estimate(spec, data, new AbortController().signal)

/** Põe na tela o modelo do passo e espera os números dele. Falso se ele não tem solução. */
async function open(step: ReplicaStep): Promise<boolean> {
  const { project, selectModel } = useProject.getState()
  if (!project) return false
  if (step.model && step.model !== project.activeModel) selectModel(step.model)
  if (!step.model) {
    // A análise que lê os constructos do desenho precisa do modelo que o autor tinha aberto.
    const { blocks } = step.options as { blocks?: Record<string, string> }
    const own = blocks && project.models.find((m) => Object.entries(blocks).every(([i, c]) => m.constructs.some((k) => k.name === c && k.items.includes(i))))
    if (own && own.id !== project.activeModel) selectModel(own.id)
    return true
  }
  const ready = () => { const { input, estimate, failure } = useAnalysis.getState(); return !input || failure?.key === input.key ? false : estimate?.key === input.key ? true : null }
  for (let i = 0; i < 1200; i++) {
    const r = ready()
    if (r !== null) return r
    await new Promise((f) => setTimeout(f, 50))
  }
  return false
}

/** Faz um passo com as opções do autor. Falso se foi cancelado ou não deu certo. */
export async function doStep(i: number): Promise<boolean> {
  const step = useProject.getState().project?.replica?.steps[i]
  if (!step || !(await open(step))) return false
  const id = idOf(step.key)
  const { engine, setEngine } = useAnalysis.getState()
  // Os sorteios do R são outros: quem usou o seminr é conferido com o seminr.
  const need = step.engine === 'core' ? 'core' : openedByR ? 'local' : 'webr'
  if (need !== engine) setEngine(need)
  try {
    if (id === 'pls') {
      if (!(await runEstimate())) return false
      const got = compare(step.expected, await solve(useAnalysis.getState().input!))
      useProject.getState().setReplicaStep(i, { got })
      return true
    }
    if (step.key.startsWith('data:')) {
      const before = useProject.getState().project!.dataRuns?.find((r) => r.id === id && JSON.stringify(r.options) === JSON.stringify(step.options))
      return !!(await runData(id as DataAnalysisId, step.options as DataOptions, before?.uid))
    }
    if (id === 'bootstrap') return await runBootstrap(step.options as unknown as BootstrapOptions)
    if (id === 'predict') return await runPredict(step.options as unknown as PredictOptions)
    return await runAnalysis(id as AnalysisId, step.options)
  } finally {
    if (need !== engine) useAnalysis.getState().setEngine(engine)
  }
}

/** Refaz todos os passos que faltam, em ordem, e mostra a conferência. */
export async function doAll(): Promise<void> {
  const id = useProject.getState().project?.id
  const steps = useProject.getState().project?.replica?.steps ?? []
  useUi.getState().set({ dialog: null })
  try {
    for (const i of steps.keys()) {
      const { project } = useProject.getState()
      if (project?.id !== id) return
      if (outcomeOf(project!.replica!.steps[i], project!)) continue
      useReplicating.setState({ at: i })
      if (!(await doStep(i))) {
        const t = translator(useLangStore.getState().lang)
        useUi.getState().toast(t(`A execução parou no passo ${i + 1}. Você pode continuar daí.`, `The run stopped at step ${i + 1}. You can continue from there.`), 'error')
        return
      }
    }
    if (useProject.getState().project?.id === id) useUi.getState().set({ dialog: { id: 'replica' } })
  } finally {
    useReplicating.setState({ at: null })
  }
}

/** No passo a passo, abre a janela da análise já preenchida com as opções do autor; quem aperta Iniciar é a pessoa. */
export async function guideStep(i: number): Promise<void> {
  const step = useProject.getState().project?.replica?.steps[i]
  if (!step || !(await open(step))) return
  if (step.key === 'model:pls') {
    if (await doStep(i)) useUi.getState().set({ view: 'report', section: 'summary', dialog: null })
    return
  }
  const need = step.engine === 'core' ? 'core' : openedByR ? 'local' : 'webr'
  if (useAnalysis.getState().engine !== need) useAnalysis.getState().setEngine(need)
  goTo(step.key as Key)
}
