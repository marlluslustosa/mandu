import { weightFor } from '../stats/scope.ts'
import { analysisIds, type AnalysisId } from '../analyses/compute.ts'
import { definitionOf } from '../analyses/index.ts'
import { completeOptions } from '../analyses/options.ts'
import type { EngineSpec } from '../contract/engine.ts'
import { exampleOf, prefill, recipeFor } from '../data/prefill.ts'
import { idOf, type Key } from '../data/recipes.ts'
import { describe } from '../dialogs/topics.ts'
import { analyze } from '../engines/core.ts'
import { planOf } from '../guide/plan.ts'
import { broken } from './tested.ts'
import { packagesIn } from './code.ts'
import { translator, useLangStore } from '../i18n.ts'
import { rObjects, rScript, sourceOf } from '../report/rcode.ts'
import { currentResults, unweighted } from '../state/analysis.ts'
import { currentModel, useProject, type Project } from '../state/project.ts'
import { gather } from '../stats/columns.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { allName, dataDefinition, runScript } from '../stats/index.ts'
import type { DataOptions } from '../stats/types.ts'

/** No navegador, o R faz uma reamostra por vez: 10.000 levariam tempo demais. */
const NBOOT = 100
const FEW = 20
/** O mclust e o bnlearn não existem para o navegador; os outros não abrem nele. */
const missing = [...broken, 'mclust', 'bnlearn']
const isAnalysis = (id: string): id is AnalysisId => analysisIds.includes(id as AnalysisId)
/** O script do modelo já traz o bootstrapping, a moderação e o mapa de importância. */
const onScript = (key: Key): Key => (key.startsWith('model:') && !isAnalysis(idOf(key)) ? 'model:pls' : key)

/** As análises deste projeto que abrem escritas em R, a primeira na frente. */
export function readyKeys(p: Project, asked: Key | null): Key[] {
  if (asked) return [onScript(asked)]
  const plan = [...new Set(planOf(p).map(onScript))]
  return plan.length ? plan : currentResults().input ? ['model:pls'] : []
}

const file = (name: string) => `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}.R`
const bare = (indicators: string[]): EngineSpec => ({ indicators, constructs: [], paths: [], interactions: [], scheme: 'path', missing: 'casewise', maxIterations: 300, stopCriterion: 7 })

/**
 * O código em R de uma análise do projeto aberto, com as escolhas do exemplo. O núcleo
 * da ferramenta calcula antes, porque parte do código depende do resultado, como o
 * número de grupos; nada disso entra no projeto. Sem análise, só lê e resume os dados.
 */
export async function readyScript(key: Key | null): Promise<{ name: string; text: string }> {
  const { lang } = useLangStore.getState()
  const t = translator(lang)
  const project = useProject.getState().project!
  const dataset = project.dataset!
  const { object, file: table } = allName(t)
  const read = `${object} <- read.csv("${table}", check.names = FALSE, na.strings = "")`
  const how = `# ${t('Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.', 'Run line by line with Ctrl+Enter, or everything with Run all.')}`
  if (!key) return { name: t('comecar.R', 'start.R'), text: `# ${t('Os seus dados já estão em Arquivos.', 'Your data are already in Files.')}\n${how}\n\n# ${t('Ler e conferir', 'Read and check')}\n${read}\nstr(${object})\nsummary(${object})\n\n# ${t('Escreva aqui a sua análise', 'Write your analysis here')}\n` }
  const d = describe(key, t)
  const example = exampleOf(project.example ?? '')
  const recipe = recipeFor(key, project)
  const head = [`# ${recipe ? recipe.ask[lang] : d.question}`, ...(example ? [`# ${t('Dados', 'Data')}: ${example.source[lang]}`] : []), how].join('\n')
  /** Pacotes que o código usa e que não abrem no navegador. */
  const absent = (code: string) => packagesIn(code).filter((x) => missing.includes(x)).map((x) => `# ${t(`O pacote ${x} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`, `The ${x} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`)
  const signal = new AbortController().signal
  const quiet = () => undefined
  const id = idOf(key)
  if (key.startsWith('data:')) {
    const def = dataDefinition(id as DataAnalysisId, t)
    const model = currentModel()
    const items = model?.constructs.flatMap((c) => c.items) ?? []
    const weight = weightFor(dataset, id)
    const o = {
      ...def.defaults, roles: def.start?.(items) ?? def.defaults.roles, ...prefill(key, project),
      ...(weight ? { weight } : {}),
      ...(def.blocks ? { blocks: Object.fromEntries(model?.constructs.flatMap((c) => c.items.map((i) => [i, c.name])) ?? []) } : {}),
    } as DataOptions
    const { variables, data, more } = gather(dataset, o)
    // O código só leva o número de repetições: aqui bastam poucas, para ele não demorar a aparecer.
    const some = Number((o as { samples?: number }).samples)
    const value = (await analyze(id as DataAnalysisId, bare(variables.map((v) => v.name)), data, { ...o, ...(some > FEW ? { samples: FEW } : {}), ...more, variables }, quiet, signal)) as object
    const whole = some > FEW && 'samples' in value ? { ...value, samples: some } : value
    const text = runScript(id as DataAnalysisId, whole, o, dataset, t).trim()
    return { name: file(d.name), text: `${[head, ...absent(text)].join('\n')}\n\n${read}\n\n${text}\n` }
  }
  const { input } = currentResults()
  const model = currentModel()!
  if (!input) return readyScript(null)
  const analyses: Partial<Record<string, unknown>> = {}
  if (isAnalysis(id)) {
    const o = { ...definitionOf(id, t).defaults, ...prefill(key, project) } as Record<string, unknown>
    if (Number(o.samples) > NBOOT) o.samples = NBOOT
    analyses[id] = await analyze(id, ...unweighted(id, input), completeOptions(id, o, dataset, model, project.models, project.settings), quiet, signal)
  }
  const script = (a: typeof analyses) => rScript(input, { modelName: model.name, bootstrap: null, analyses: a, nboot: NBOOT, source: sourceOf(project, model) }, t)
  const text = script(analyses)
  const notes = [
    `# ${t(`O bootstrapping está com ${NBOOT} reamostras, para caber no navegador.\n# No artigo, use 10.000, de preferência no R instalado.`, `Bootstrapping is set to ${NBOOT} resamples, to fit in the browser.\n# For a paper, use 10,000, preferably in the installed R.`)}`,
    // Quando a análise não tem código em R, abre só o do modelo.
    ...(isAnalysis(id) && text === script({}) ? [`# ${t(`${d.name}: esta análise ainda não tem código em R.\n# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`, `${d.name}: this analysis does not have R code yet.\n# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`] : []),
  ]
  notes.push(...absent(text))
  if (isAnalysis(id) && text !== script({})) notes.push(`# ${t('No navegador, esta análise pode levar vários minutos; o botão Parar interrompe. O R instalado no computador é bem mais rápido (menu R, Usar o R do meu computador).', 'In the browser, this analysis may take several minutes; the Stop button interrupts it. The R installed on the computer is much faster (R menu, Use the R on my computer).')}`)
  return { name: isAnalysis(id) ? file(d.name) : rObjects(t).scriptFile, text: `${head}\n${notes.join('\n')}\n\n${text}` }
}
