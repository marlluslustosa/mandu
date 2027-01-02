import { translator, useLangStore } from '../i18n.ts'
import { rData, rObjects, rScript, sourceOf } from '../report/rcode.ts'
import { currentResults } from '../state/analysis.ts'
import { currentModel, useProject } from '../state/project.ts'
import { allData } from '../stats/columns.ts'
import { allName, dataScript } from '../stats/index.ts'

/** O que o projeto aberto leva para a pasta do R: as tabelas, o script das análises já feitas e o comando que lê os dados. */
export function bootOf(): { files: { name: string; text: string }[]; script: { name: string; text: string } | null; /** Nenhuma análise foi feita ainda: o script é só o do desenho. */ fresh?: boolean; command: string } {
  const t = translator(useLangStore.getState().lang)
  const { project } = useProject.getState()
  const model = currentModel()
  if (!project?.dataset) return { files: [], script: null, command: '' }
  const { input, bootstrap, prediction, analyses } = currentResults()
  const { file } = allName(t)
  const { data, dataFile } = rObjects(t)
  const code = [input && model ? rScript(input, { modelName: model.name, bootstrap, prediction, analyses, source: sourceOf(project, model) }, t) : '', project.dataRuns ? dataScript(project.dataRuns, project.dataset, t) : ''].filter(Boolean).join('\n')
  return {
    files: [{ name: file, text: allData(project.dataset) }, ...(input ? [{ name: dataFile, text: rData(input) }] : [])],
    script: code ? { name: t('analises.R', 'analyses.R'), text: code } : null,
    fresh: !bootstrap && !prediction && !Object.keys(analyses ?? {}).length && !project.dataRuns?.length,
    command: `${data} <- read.csv("${file}", check.names = FALSE, na.strings = "")`,
  }
}
