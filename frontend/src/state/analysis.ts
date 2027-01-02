import { useMemo } from 'react'
import { create } from 'zustand'
import type { AnalysisId } from '../analyses/compute.ts'
import type { Models } from '../analyses/models.ts'
import { completeOptions } from '../analyses/options.ts'
import { stillCompared } from '../analyses/rivals.ts'
import type { JobName } from '../audit/log.ts'
import { keepResult, record, snapshot, type StoredResult } from '../audit/record.ts'
import type { Estimate, Prediction, Technique } from '../contract/engine.ts'
import { bootstrapOriginal } from '../core/bootstrap.ts'
import { buildSummary, type BootstrapOptions } from '../core/summary.ts'
import { analyze, coreEngine, jackknife, LiveEstimator } from '../engines/core.ts'
import { localEngine, localInfo, openedByR, setLocalCores } from '../engines/local.ts'
import { EngineError, type Engine, type EngineId } from '../engines/types.ts'
import { webrEngine } from '../engines/webr.ts'
import { translator, useLangStore, type T } from '../i18n.ts'
import { toEngine, type EngineInput } from '../model/toEngine.ts'
import type { Model } from '../model/types.ts'
import { validate } from '../model/validate.ts'
import { isDataAnalysis, type DataAnalysisId } from '../stats/compute.ts'
import { gather as gatherData } from '../stats/columns.ts'
import { diagnose } from '../stats/diagnose.ts'
import type { DataOptions } from '../stats/types.ts'
import { sessionStore } from './browserStore.ts'
import { currentModel, useProject, type BootstrapSummary, type Project, type SavedResult } from './project.ts'
import { useUi } from './ui.ts'

export type JobKind = JobName
export interface Job {
  kind: JobKind
  engine: EngineId
  done: number
  total: number
  /** Segundos que faltam, pelo ritmo até aqui; nulo enquanto o ritmo não for confiável. */
  left: number | null
}

interface AnalysisState {
  engine: EngineId
  /** Pedido do modelo atual; nulo enquanto houver erro que impeça o cálculo. */
  input: EngineInput | null
  estimate: { key: string; value: Estimate } | null
  failure: { key: string; error: EngineError } | null
  job: Job | null
  setEngine(e: EngineId): void
}

export const useAnalysis = create<AnalysisState>((set) => ({
  engine: 'core',
  input: null,
  estimate: null,
  failure: null,
  job: null,
  setEngine: (engine) => {
    // Lembrado só nesta aba, para recarregar a página não trocar o motor em silêncio.
    sessionStore.set('plsweb.motor', engine)
    record({ kind: 'engine', engine })
    set({ engine })
  },
}))

export const engines: Record<EngineId, Engine> = { core: coreEngine, webr: webrEngine, local: localEngine }

/** O seminr não conhece pesos amostrais nem estes tipos de estimação: com eles, o cálculo é sempre do núcleo próprio. */
const engineFor = (input: EngineInput): EngineId => (input.spec.weighted || input.spec.method || input.spec.correlations ? 'core' : useAnalysis.getState().engine)

/** O mesmo desenho em PLS-SEM padrão, para conferir com o seminr quando ele não faz o tipo escolhido. */
export const comparable = ({ spec, data }: EngineInput): { spec: EngineInput['spec']; data: EngineInput['data']; same: boolean } =>
  spec.weighted || spec.method || spec.correlations
    ? { spec: { ...spec, weighted: undefined, method: undefined, correlations: undefined, consistent: undefined }, data: data.slice(0, spec.indicators.length), same: false }
    : { spec, data, same: true }

const live = new LiveEstimator()
let abort: AbortController | null = null

/** Volta ao motor que estava em uso antes de recarregar. */
async function restoreEngine(): Promise<void> {
  const saved = sessionStore.get('plsweb.motor')
  if (saved === 'webr' && !openedByR) useAnalysis.setState({ engine: 'webr' })
  if (saved !== 'local' || !openedByR) return
  const r = await localInfo()
  if (!r) return
  setLocalCores(r.cores)
  useAnalysis.setState({ engine: 'local' })
}
let engineReady: Promise<void> = Promise.resolve()

/** Recalcula a cada mudança válida do desenho, dos dados ou das opções. */
export function startAnalysis(): () => void {
  engineReady = restoreEngine()
  let seen: unknown[] = []
  const refresh = () => {
    const { project } = useProject.getState()
    const model = currentModel()
    const now = [model, project?.dataset, project?.settings]
    if (now.every((v, i) => v === seen[i])) return
    seen = now
    if (!project?.dataset || !model || validate(model, project.dataset, (pt) => pt, project.settings).some((i) => i.level === 'error')) {
      useAnalysis.setState({ input: null })
      return
    }
    const input = toEngine(model, project.dataset, project.settings)
    const { estimate, failure } = useAnalysis.getState()
    useAnalysis.setState({ input })
    if (estimate?.key === input.key || failure?.key === input.key) return
    live.run(input.spec, input.data, (r) => {
      if (useAnalysis.getState().input?.key !== input.key) return
      useAnalysis.setState(
        r instanceof EngineError
          ? { failure: { key: input.key, error: r } }
          : { estimate: { key: input.key, value: r }, failure: null },
      )
    })
  }
  refresh()
  return useProject.subscribe(refresh)
}

/** Resultados do modelo atual. Um resultado de outro modelo nunca aparece aqui. */
export interface Results {
  input: EngineInput | null
  estimate: Estimate | null
  bootstrap: BootstrapSummary | null
  prediction: Prediction | null
  staleBootstrap: boolean
  stalePrediction: boolean
  /** Resultados válidos das análises do catálogo. */
  analyses?: Partial<Record<AnalysisId, unknown>>
  /** Análises que o modelo atual já não sustenta. */
  staleAnalyses?: string[]
  failure: EngineError | null
}

function gather(
  { input, estimate, failure }: Pick<AnalysisState, 'input' | 'estimate' | 'failure'>, saved: SavedResult | undefined, models: Model[] = [],
): Results {
  const key = input?.key
  const boot = saved?.bootstrap
  const pred = saved?.predict
  const extra = Object.entries(saved?.analyses ?? {})
  // A comparação também depende dos outros modelos do projeto.
  const valid = (id: string, a: { key: string; value: unknown }) => !!key && a.key === key && (id !== 'models' || stillCompared(a.value as Models, models))
  return {
    input,
    estimate: key && estimate?.key === key ? estimate.value : null,
    bootstrap: key && boot?.key === key ? boot.value : null,
    prediction: key && pred?.key === key ? pred.value : null,
    staleBootstrap: !!boot && boot.key !== key,
    stalePrediction: !!pred && pred.key !== key,
    analyses: Object.fromEntries(extra.filter(([id, a]) => valid(id, a)).map(([id, a]) => [id, a.value])),
    staleAnalyses: extra.filter(([id, a]) => !valid(id, a)).map(([id]) => id),
    failure: key && failure?.key === key ? failure.error : null,
  }
}
const savedOf = (p: Project | null) => (p ? p.results[p.activeModel] : undefined)

export function useResults(): Results {
  const { input, estimate, failure } = useAnalysis()
  const saved = useProject((s) => savedOf(s.project))
  const models = useProject((s) => s.project?.models)
  return useMemo(() => gather({ input, estimate, failure }, saved, models), [input, estimate, failure, saved, models])
}
/** O mesmo que `useResults`, fora de componentes. */
export const currentResults = (): Results => gather(useAnalysis.getState(), savedOf(useProject.getState().project), useProject.getState().project?.models)

export function explain(e: unknown, t: T): string {
  const code = e instanceof EngineError ? e.code : ''
  if (code === 'singular')
    return t(
      'Não há solução com estes dados: alguma coluna repete ou soma outras, ou a amostra é pequena demais. Procure indicadores iguais, VIF muito alto e categorias com poucos casos.',
      'There is no solution with these data: some column repeats or adds up others, or the sample is too small. Look for identical indicators, very high VIF and categories with few cases.',
    )
  if (code === 'resamples')
    return t(
      'Quase nenhuma das amostras sorteadas teve solução. Isso acontece com poucos casos, indicadores que repetem outros ou respostas que quase não variam.',
      'Almost none of the drawn samples had a solution. This happens with few cases, indicators that repeat others or answers that barely vary.',
    )
  if (code === 'inadmissible')
    return t(
      'O PLS consistente não funciona com estes dados: em algum constructo, os indicadores quase não se relacionam entre si. Volte ao PLS-SEM padrão nas opções do algoritmo e veja as cargas.',
      'Consistent PLS does not work with these data: in some construct, the indicators are barely related to each other. Go back to standard PLS-SEM in the algorithm options and check the loadings.',
    )
  if (code === 'group')
    return t(
      'Não foi possível calcular em um dos grupos: ele tem poucos casos ou algum indicador quase não varia nele. Escolha grupos maiores.',
      'The calculation was not possible in one of the groups: it has few cases or some indicator barely varies in it. Choose larger groups.',
    )
  if (code === 'zeroVariance') return t('Um indicador tem sempre o mesmo valor.', 'One indicator is constant.')
  if (code === 'tooFewRows')
    return t('Há poucos casos válidos para este cálculo.', 'There are too few valid cases for this calculation.')
  if (code === 'separation')
    return t(
      'Não há solução: alguma variável separa por completo as categorias do resultado, ou há variáveis repetidas. Tire uma variável por vez para descobrir qual é.',
      'There is no solution: some variable completely separates the categories of the outcome, or some variables are repeated. Remove one variable at a time to find out which.',
    )
  if (code === 'gaps') return t('Há respostas em branco no meio da série. Preencha-as em Preparar os dados ou use um trecho sem falhas.', 'There are blank answers in the middle of the series. Fill them in Prepare the data or use a stretch without gaps.')
  if (code === 'noPairs') return t('Quase ninguém dos dois grupos se parece: não há pares para comparar. Use menos características ou outro grupo de comparação.', 'Almost nobody in the two groups is alike: there are no pairs to compare. Use fewer characteristics or another comparison group.')
  if (code === 'fewGroups') return t('São precisos pelo menos 5 grupos com, em média, 2 ou mais pessoas com todas as respostas. Escolha outra coluna ou menos variáveis.', 'At least 5 groups are needed with, on average, 2 or more people with all answers. Choose another column or fewer variables.')
  if (code === 'smallGroup') return t('Um dos grupos tem menos de dois casos com todas as respostas. Junte grupos ou escolha outra coluna.', 'One of the groups has fewer than two cases with all answers. Merge groups or choose another column.')
  if (code === 'within') return t('Nenhuma das explicações muda dentro das unidades ao longo do tempo. Sem mudança, não há o que comparar: escolha algo que varie.', 'None of the explanations changes within the units over time. Without change there is nothing to compare: choose something that varies.')
  if (code === 'repeatedMoment') return t('A mesma unidade aparece mais de uma vez no mesmo momento. No painel, cada uma tem uma linha por momento. Junte as linhas repetidas ou deixe o momento vazio.', 'The same unit appears more than once at the same moment. In a panel, each one has one row per moment. Merge the repeated rows or leave the moment empty.')
  if (code === 'instruments') return t('É preciso pelo menos um instrumento para cada causa estudada.', 'At least one instrument is needed for each studied cause.')
  if (code === 'twoAnswers') return t('O resultado precisa ter só duas respostas entre os casos usados, como sim e não.', 'The outcome must have only two answers among the cases used, such as yes and no.')
  if (code === 'number') return t('O resultado precisa ser um número.', 'The outcome must be a number.')
  if (code === 'allSeen') return t('Todos os casos têm resultado: não há seleção a corrigir. Use a regressão comum.', 'All cases have an outcome: there is no selection to correct. Use the ordinary regression.')
  if (code === 'noGroups') return t('O cálculo não encontrou diferença entre os grupos: eles parecem iguais depois das explicações. A regressão comum basta. Em Regressão, escolha as mesmas colunas.', 'The calculation found no difference between the groups: they look the same after the explanations. The ordinary regression is enough. In Regression, choose the same columns.')
  if (code === 'cutoffSide') return t('São precisos pelo menos 10 casos de cada lado do corte. Confira o número do corte.', 'At least 10 cases are needed on each side of the cutoff. Check the cutoff number.')
  if (code === 'noJump') return t('Passar do corte não muda quem recebe: sem essa diferença, não há efeito a medir. Confira o corte e a coluna de quem recebeu.', 'Going past the cutoff does not change who receives it: without that difference there is no effect to measure. Check the cutoff and the column of who received it.')
  if (code === 'share') return t('O resultado precisa ser uma proporção, de 0 a 1 ou de 0 a 100.', 'The outcome must be a proportion, from 0 to 1 or from 0 to 100.')
  if (code === 'logSeries') return t('O logaritmo e a variação em porcentagem só existem para valores acima de zero. Use os valores como estão.', 'The logarithm and the percentage change only exist for values above zero. Use the values as they are.')
  if (code === 'fewWaves') return t('São precisos pelo menos três momentos.', 'At least three periods are needed.')
  if (code === 'startChanges') return t('Há unidades com mais de uma data de entrada. A data precisa se repetir em todas as linhas da mesma unidade.', 'There are units with more than one date of entry. The date must be repeated in all the rows of the same unit.')
  if (code === 'noEntry') return t('Ninguém entrou depois do primeiro momento: não há antes e depois para comparar.', 'No one entered after the first period: there is no before and after to compare.')
  if (code === 'noneLeft') return t('Não sobra ninguém para comparar: todos entraram, ou entraram na mesma data. Escolha outro grupo de comparação.', 'No one is left to compare with: all entered, or entered on the same date. Choose another comparison group.')
  if (code === 'placeMissing') return t('O lugar da mudança não está nos dados. Escolha-o de novo.', 'The place of the change is not in the data. Choose it again.')
  if (code === 'fewBefore') return t('São precisos pelo menos três momentos medidos antes da mudança e um depois, no lugar em que ela aconteceu.', 'At least three measured periods before the change and one after are needed, in the place where it happened.')
  if (code === 'fewDonors') return t('São precisos pelo menos dois outros lugares com medida em todos os momentos.', 'At least two other places with a measure in all the periods are needed.')
  if (code === 'placeBare') return t('O lugar da mudança não tem nenhum valor antes dela em uma das características. Tire essa característica.', 'The place of the change has no value before it in one of the characteristics. Remove that characteristic.')
  if (code === 'edge') return t('Há pessoas com chance quase certa de participar, ou de não participar, e os pesos ficariam enormes. Use a opção de formar pares.', 'There are people almost certain to participate, or not to participate, and the weights would become huge. Use the option of forming pairs.')
  if (code === 'notSquare') return t('Estas colunas não formam uma tabela de distâncias: é preciso uma coluna para cada linha, na mesma ordem, com zeros na diagonal e os dois lados iguais.', 'These columns do not form a table of distances: there must be one column for each row, in the same order, with zeros on the diagonal and both sides equal.')
  if (code === 'threeLevels') return t('O mapa de duas perguntas precisa de pelo menos três respostas em cada uma.', 'The map of two questions needs at least three answers in each.')
  if (code === 'manyCases') return t('Há casos demais para um mapa legível.', 'There are too many cases for a readable map.')
  if (code === 'population') return t('Há estrato com mais casos sorteados do que o tamanho da população informado. Confira a coluna.', 'There is a stratum with more sampled cases than the population size given. Check the column.')
  if (code === 'fewUnits') return t('Há unidades sorteadas de menos: são precisos mais conglomerados do que estratos, e mais ainda com muitas variáveis.', 'There are too few sampled units: more clusters than strata are needed, and even more with many variables.')
  if (code === 'fewMoments') return t('São precisos pelo menos 100 momentos para medir épocas calmas e agitadas.', 'At least 100 moments are needed to measure calm and turbulent periods.')
  if (code === 'positiveTime') return t('Nesta conta, todo tempo precisa ser maior que zero. Troque os zeros por um tempo bem curto, como meio dia, ou use a regressão de Cox.', 'In this calculation, every time must be above zero. Replace the zeros with a very short time, such as half a day, or use the Cox regression.')
  if (code === 'positive') return t('O resultado precisa ser sempre maior que zero. Se há zeros, use o tobit ou a contagem.', 'The outcome must always be above zero. If there are zeros, use the tobit or the count.')
  if (code === 'noChoice') return t('Em quase todos os conjuntos o resultado é igual para todos: não há o que comparar. São precisos ao menos 3 conjuntos com as duas respostas.', 'In almost all sets the outcome is the same for everyone: there is nothing to compare. At least 3 sets with both answers are needed.')
  if (code === 'noZeros') return t('O resultado não tem nenhum zero. Use a regressão de contagem comum.', 'The outcome has no zeros. Use the ordinary count regression.')
  if (code === 'zerosUnsettled') return t('O modelo com zeros em excesso não chegou a uma resposta estável: estes dados não mostram dois tipos de zero. Use a regressão de contagem comum, ou tire variáveis.', 'The model with excess zeros did not reach a stable answer: these data do not show two kinds of zero. Use the ordinary count regression, or remove variables.')
  if (code === 'unsettled') return t('O cálculo não chegou a uma resposta estável com estes dados. Tire variáveis que digam quase o mesmo. Na regressão com seleção, escolha algo que influa mesmo em ter ou não resultado.', 'The calculation did not reach a stable answer with these data. Remove variables that say almost the same. In the regression with selection, choose something that really influences having an outcome or not.')
  if (code === 'levels') return t('O resultado tem categorias demais.', 'The outcome has too many categories.')
  if (code === 'counts') return t('Uma contagem só tem números inteiros a partir de zero.', 'A count only has whole numbers from zero up.')
  if (code === 'variables') return t('Faltam colunas para esta análise.', 'Columns are missing for this analysis.')
  if (code === 'worker')
    return t('O cálculo não pôde começar. Verifique a internet e recarregue a página; o projeto está salvo.', 'The calculation could not start. Check the internet and reload the page; the project is saved.')
  if (code === 'offline')
    return t('O R local não respondeu. Verifique se a janela do R continua aberta.', 'Local R did not respond. Check that the R window is still open.')
  const detail = e instanceof Error ? e.message : String(e)
  if (code === 'webr')
    return t(`O R no navegador não iniciou (${detail}). O núcleo rápido continua disponível.`, `R in the browser did not start (${detail}). The fast core is still available.`)
  return t(`Não foi possível calcular: ${detail}`, `The calculation failed: ${detail}`)
}

/** A causa nos dados, com o nome das colunas. Sem opções, olha os indicadores do modelo. */
export function reason(code: string, options: DataOptions | undefined, t: T): string {
  try {
    const dataset = useProject.getState().project?.dataset
    if (options) {
      if (!dataset) return ''
      const { variables, data } = gatherData(dataset, options)
      return diagnose(code, variables.map((v, i) => ({ name: v.name, role: v.role, ...(v.levels ? { levels: v.levels } : {}), values: data[i] })), t)
    }
    const { input } = useAnalysis.getState()
    return input ? diagnose(code, input.spec.indicators.map((name, i) => ({ name, values: input.data[i] })), t) : ''
  } catch { return '' }
}

/** Cálculo em andamento, para recomeçar se a página for recarregada no meio. */
const JOB = 'plsweb.calculo'
type Pending = { project: string; model: string } & (
  | { kind: 'estimate' }
  | { kind: 'bootstrap'; options: BootstrapOptions }
  | { kind: 'predict'; options: PredictOptions }
  | { kind: AnalysisId; options: Record<string, unknown> }
  | { kind: DataAnalysisId; options: DataOptions; replace?: string }
)
type Task = Pending extends infer P ? (P extends Pending ? Omit<P, 'project' | 'model'> : never) : never
function keepJob(task: Task) {
  const { project } = useProject.getState()
  // Sem armazenamento, um cálculo cortado precisa ser pedido de novo.
  if (project) sessionStore.set(JOB, JSON.stringify({ ...task, project: project.id, model: project.activeModel }))
}

/** Refaz, com as mesmas opções, o cálculo que a recarga interrompeu. */
export async function resumeJob(): Promise<void> {
  const raw = sessionStore.get(JOB)
  sessionStore.drop(JOB)
  if (!raw) return
  const j = JSON.parse(raw) as Pending
  const { project } = useProject.getState()
  if (project?.id !== j.project || (project.activeModel !== j.model && !isDataAnalysis(j.kind))) return
  await engineReady
  record({ kind: 'stopped', job: j.kind, reason: 'reload', detail: '' })
  const t = translator(useLangStore.getState().lang)
  const { toast } = useUi.getState()
  toast(t('A página foi recarregada durante um cálculo. Ele recomeçou com as mesmas opções.', 'The page was reloaded during a calculation. It started again with the same options.'))
  const ok = await (j.kind === 'bootstrap' ? runBootstrap(j.options) : j.kind === 'predict' ? runPredict(j.options) : j.kind === 'estimate' ? runEstimate()
    // Importado na hora: aquele módulo depende deste.
    : isDataAnalysis(j.kind) ? import('./dataRuns.ts').then((m) => m.runData(j.kind as DataAnalysisId, j.options as DataOptions, (j as { replace?: string }).replace))
    : runAnalysis(j.kind as AnalysisId, j.options as Record<string, unknown>))
  if (ok) toast(t('Cálculo concluído. Veja no Relatório.', 'Calculation finished. See it in the Report.'), 'ok')
}

/** Conduz um cálculo demorado. As análises só com os dados não precisam de modelo e rodam sempre no núcleo próprio. */
export async function run<R>(task: Task, f: (e: Engine, input: EngineInput, signal: AbortSignal, step: (d: number, t: number) => void) => Promise<R>, failed?: (why: string) => void): Promise<R | null> {
  const { input, job } = useAnalysis.getState()
  const t = translator(useLangStore.getState().lang)
  const free = isDataAnalysis(task.kind)
  if (job) useUi.getState().toast(t('Já há um cálculo em andamento. Espere terminar ou cancele-o, e peça este de novo.', 'A calculation is already running. Wait for it to finish or cancel it, and ask for this one again.'))
  if (job || (!input && !free)) return null
  const engine = free ? 'core' : engineFor(input!)
  abort = new AbortController()
  const startedAt = Date.now()
  const { kind } = task
  keepJob(task)
  useAnalysis.setState({ job: { kind, engine, done: 0, total: 1, left: null } })
  try {
    return await f(engines[engine], input!, abort.signal, (done, total) => {
      const part = done / total
      const left = part > 0.03 ? ((Date.now() - startedAt) * (1 - part)) / part / 1000 : null
      useAnalysis.setState({ job: { kind, engine, done, total, left } })
    })
  } catch (e) {
    const cancelled = e instanceof DOMException && e.name === 'AbortError'
    const detail = cancelled ? '' : (e instanceof EngineError && reason(e.code, free ? (task as { options?: DataOptions }).options : undefined, t)) || explain(e, t)
    record({ kind: 'stopped', job: kind, reason: cancelled ? 'cancel' : 'error', detail })
    if (cancelled) useUi.getState().toast(t('Cálculo cancelado.', 'Calculation cancelled.'))
    else if (failed) failed(detail)
    else useUi.getState().toast(detail, 'error')
    return null
  } finally {
    abort = null
    sessionStore.drop(JOB)
    useAnalysis.setState({ job: null })
  }
}

/** Quantas vezes o usuário cancelou, para uma fila de cálculos saber que deve parar. */
export const cancels = { count: 0 }
export const cancelJob = () => {
  cancels.count++
  abort?.abort()
}

function recordEstimate() {
  const r = currentResults()
  const at = snapshot(r)
  if (at) record({ kind: 'estimate', snap: at.snap, engine: r.estimate!.engine, version: r.estimate!.engineVersion })
}

/** Algoritmo PLS com o motor escolhido. O núcleo já manteve o resultado em dia. */
export async function runEstimate(): Promise<boolean> {
  const { estimate, input } = useAnalysis.getState()
  if (!input) return false
  const engine = engineFor(input)
  if (engine === 'core' && estimate?.key === input.key) {
    recordEstimate()
    return true
  }
  const value = await run({ kind: 'estimate' }, (e, i, signal) => e.estimate(i.spec, i.data, signal))
  if (!value) return false
  // O ajuste e o HTMT2 são sempre do núcleo próprio: o seminr não os calcula.
  const own = await coreEngine.estimate(input.spec, input.data, new AbortController().signal).catch(() => null)
  Object.assign(value, own && { fit: own.fit, htmt2: own.htmt2, ipma: own.ipma, q2: own.q2, bias: own.bias })
  // Se o desenho mudou durante o cálculo, valem os números do desenho novo, que já estão na tela.
  if (useAnalysis.getState().input?.key !== input.key) return false
  useAnalysis.setState({ estimate: { key: input.key, value }, failure: null })
  recordEstimate()
  return true
}

/**
 * Marca de onde o cálculo partiu. Enquanto ele roda, dá para editar o desenho ou
 * abrir outro projeto; o resultado vale para o modelo daquele momento.
 */
function origin() {
  const project = useProject.getState().project
  const model = currentModel()
  const { input } = useAnalysis.getState()
  const at = snapshot(currentResults())
  return {
    /** Guarda e registra o resultado; falso se o projeto já é outro. */
    finish(kind: Exclude<JobName, 'estimate' | DataAnalysisId>, value: StoredResult | null, options: object): boolean {
      if (!value || !input || !model || useProject.getState().project?.id !== project?.id) return false
      const own = kind === 'bootstrap' || kind === 'predict'
      const entry = { [kind]: { key: input.key, value, options: options as Record<string, unknown>, at: Date.now() } }
      useProject.getState().saveResult(model.id, own ? entry : { analyses: entry })
      const result = keepResult(own ? input.key : `${kind}${input.key}`, value)
      if (at) record(own ? { kind, snap: at.snap, result } : { kind: 'analysis', id: kind, snap: at.snap, result })
      return true
    },
  }
}

export async function runBootstrap(o: BootstrapOptions): Promise<boolean> {
  const from = origin()
  const value = await run({ kind: 'bootstrap', options: o }, async (e, i, signal, step) => {
    const rows = await e.bootstrap(i.spec, i.data, o, step, signal)
    const { layout, original } = bootstrapOriginal(i.spec, i.data)
    const jack = o.interval === 'bca' ? await jackknife(i.spec, i.data, signal) : undefined
    return buildSummary(e.id, i.spec, layout, original, rows, o, jack)
  })
  return from.finish('bootstrap', value, o)
}

export interface PredictOptions {
  folds: number
  reps: number
  seed: number
  technique: Technique
}
export async function runPredict(o: PredictOptions): Promise<boolean> {
  const from = origin()
  const value = await run({ kind: 'predict', options: o }, async (e, i, signal, step) => {
    const r = await e.predict(i.spec, i.data, o, step, signal)
    // O CVPAT é sempre do núcleo próprio: o seminr não o calcula.
    return r.cvpat ? r : { ...r, cvpat: (await coreEngine.predict(i.spec, i.data, o, () => undefined, signal)).cvpat }
  })
  return from.finish('predict', value, o)
}

/** Análises que respeitam os pesos amostrais; as outras contam cada caso uma vez. */
export const WEIGHTED: ReadonlySet<AnalysisId> = new Set(['curves', 'redundancy'])
export const unweighted = (id: AnalysisId, { spec, data }: EngineInput): [EngineInput['spec'], EngineInput['data']] =>
  [{ ...spec, correlations: undefined, ...(spec.weighted && !WEIGHTED.has(id) ? { weighted: undefined } : {}) }, spec.weighted && !WEIGHTED.has(id) ? data.slice(0, spec.indicators.length) : data]

/** Guarda o segmento de cada caso como uma coluna dos dados. Devolve o nome dela. */
export function saveSegments(from: 'fimix' | 'pos' | 'tree' | 'types' | 'clusters' | 'careless', run?: string): string | null {
  const { project, setDataset } = useProject.getState()
  const r = (from === 'types' || from === 'clusters' || from === 'careless' ? project?.dataRuns?.find((x) => x.uid === run)?.value : currentResults().analyses?.[from]) as { runs: [number, number][] } | undefined
  const d = project?.dataset
  if (!r || !d) return null
  const t = translator(useLangStore.getState().lang)
  const base = from === 'careless' ? t('Indícios de desatenção', 'Signs of carelessness') : from === 'types' ? t('Tipo de pessoa', 'Type of person') : from === 'clusters' ? t('Grupo', 'Group') : `${t('Segmento', 'Segment')} ${from === 'tree' ? 'PATHMOX' : from.toUpperCase()}`
  const used = new Set(d.columns.map((c) => c.name))
  let name = base
  for (let i = 2; used.has(name); i++) name = `${base} ${i}`
  // A revisão continua a mesma: as colunas do modelo não mudaram e os resultados valem.
  setDataset({ ...d, columns: [...d.columns, { name, kind: 'number', values: r.runs.flatMap(([g, n]) => Array<number | null>(n).fill(from === 'careless' ? g : g < 0 ? null : g + 1)) }] })
  record({ kind: 'column', name, from })
  return name
}

/** Roda uma análise do catálogo. Os cálculos são sempre do núcleo próprio. */
export async function runAnalysis(id: AnalysisId, o: Record<string, unknown>): Promise<boolean> {
  const from = origin()
  const { dataset, models, settings } = useProject.getState().project ?? {}
  const model = currentModel()
  const full = dataset && model ? completeOptions(id, o, dataset, model, models!, settings!) : o
  const value = await run({ kind: id, options: o }, (_e, i, signal, step) => analyze(id, ...unweighted(id, i), full, step, signal))
  return from.finish(id, value as object | null, o)
}
