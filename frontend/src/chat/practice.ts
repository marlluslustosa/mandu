import type { AnalysisId } from '../analyses/compute.ts'
import { definitionOf, sectionOf } from '../analyses/index.ts'
import { openExample } from '../data/examples.ts'
import { exampleOf, prefill } from '../data/prefill.ts'
import { idOf } from '../data/recipes.ts'
import { translator, useLangStore } from '../i18n.ts'
import { runAnalysis, runBootstrap, runPredict, useAnalysis } from '../state/analysis.ts'
import { runData } from '../state/dataRuns.ts'
import { useProject } from '../state/project.ts'
import { here } from '../state/trail.ts'
import { useUi } from '../state/ui.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { dataDefinition, runSection } from '../stats/index.ts'
import type { DataOptions } from '../stats/types.ts'
import { openProject } from '../ui/files.ts'
import { countRun, discard, estimated, keepAway, startedWith, useAway } from './away.ts'
import type { See } from './deep.ts'
import { seeOf } from './see.ts'

/** Calcula o que o assunto pede e devolve a parte do relatório; nulo se não terminou. */
async function calculate(see: See): Promise<string | null> {
  const t = translator(useLangStore.getState().lang)
  const { project } = useProject.getState()
  if (!see.run) return see.section ?? ''
  const id = idOf(see.run)
  if (see.run.startsWith('data:')) {
    const options = { ...dataDefinition(id as DataAnalysisId, t).defaults, ...prefill(see.run, project, see.roles ? { example: see.example, ask: { pt: '', en: '' }, roles: see.roles, options: see.options } : undefined) } as DataOptions
    countRun()
    const uid = await runData(id as DataAnalysisId, options)
    return uid && runSection(uid)
  }
  // No passeio bastam mil subamostras: o resultado sai em segundos.
  const done = id === 'bootstrap' ? await runBootstrap({ samples: 1000, seed: 123, alpha: 0.05, tails: 2, interval: 'percentile' })
    : id === 'predict' ? await runPredict({ folds: 10, reps: 1, seed: 123, technique: 'direct' })
    : await runAnalysis(id as AnalysisId, { ...definitionOf(id as AnalysisId, t).defaults, ...prefill(see.run, project) })
  return done ? see.section ?? sectionOf[id as AnalysisId] : null
}

/** Abre o exemplo do assunto, calcula e leva à tabela. Falso se não deu certo ou se a pessoa cancelou. */
export async function practice(topic: string): Promise<boolean> {
  if (useAway.getState().busy) return false
  const see = seeOf(topic)
  if (!see) return false
  const { lang } = useLangStore.getState()
  const t = translator(lang)
  if (useAnalysis.getState().job) {
    useUi.getState().toast(t('Há um cálculo em andamento. Espere ele terminar para abrir o exemplo.', 'A calculation is running. Wait for it to finish to open the example.'), 'error')
    return false
  }
  useAway.setState({ busy: true })
  const { engine, setEngine } = useAnalysis.getState()
  try {
    const now = useProject.getState().project?.id ?? null
    const { away } = useAway.getState()
    const inside = !!away && away.example === now
    const from = inside ? away.from : { ...here(), dialog: null }
    const e = exampleOf(see.example)!
    // Os exemplos só de dados não têm modelo desenhado.
    const wanted = e.models[see.model ?? 0]?.name[lang]
    const again = inside && away.of === see.example
    const same = again ? useProject.getState().project!.models.find((m) => m.name === wanted) : undefined
    if (same) useProject.getState().selectModel(same.id)
    else if (!again || wanted) {
      const project = await openExample(e, lang, true, see.model ?? 0)
      openProject(project, 'example')
      if (inside) discard()
      startedWith(useProject.getState().project)
    }
    const example = useProject.getState().project!.id
    keepAway({ from, example, of: see.example, topic })
    // A conversa aponta para o relatório e o desenho de sempre, em qualquer aparência.
    useUi.setState({ studio: false, dialog: null, plan: false, view: 'model' })
    // Os números citados nos textos são do núcleo próprio.
    if (engine !== 'core') setEngine('core')
    if (see.view) {
      useUi.setState({ view: 'data', dataTab: see.view, dialog: null })
      if (see.column) show(see.column)
      else point(0, '.page table.data')
      return true
    }
    // Uma análise feita só com os dados não espera o modelo, que pode nem estar ligado.
    if (!see.run?.startsWith('data:') && !(await estimated())) return false
    const section = await calculate(see)
    if (section === null || useProject.getState().project?.id !== example) return false
    useUi.setState(section ? { view: 'report', section, dialog: null } : { view: 'model', dialog: null })
    if (section) point(see.table ?? 0)
    return true
  } catch {
    useUi.getState().toast(t('Não foi possível abrir o exemplo.', 'The example could not be opened.'), 'error')
    return false
  } finally {
    if (engine !== 'core') setEngine(engine)
    useAway.setState({ busy: false })
  }
}

/** Na tela Dados, traz à vista a linha ou a coluna de que a conversa fala. */
function show(column: string) {
  setTimeout(() => {
    const th = [...document.querySelectorAll<HTMLElement>('.page table.data th')].find((x) => x.textContent === column)
    const el = th?.closest<HTMLElement>('tbody tr') ?? th
    el?.scrollIntoView({ block: 'center', inline: 'center' })
    el?.classList.add('is-pointed')
    setTimeout(() => el?.classList.remove('is-pointed'), 4000)
  }, 150)
}
/** Mostra a tabela de que a conversa fala, mesmo recolhida, e a destaca por um instante. */
function point(table: number, where = '.report-body .report-table') {
  let tries = 0
  const find = () => {
    const el = document.querySelectorAll<HTMLElement>(where)[table]
    if (!el) { if (++tries < 40) setTimeout(find, 50); return }
    const fold = el.closest('details')
    if (fold) fold.open = true
    if (table) el.scrollIntoView({ block: 'start' })
    el.classList.add('is-pointed')
    setTimeout(() => el.classList.remove('is-pointed'), 4000)
  }
  setTimeout(find, 50)
}
