import { translator, useLangStore } from '../i18n.ts'
import { parseModel } from '../model/syntax.ts'
import { validate } from '../model/validate.ts'
import { runEstimate, useAnalysis } from '../state/analysis.ts'
import { launch } from '../state/launch.ts'
import { currentModel, useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { levelsOf } from '../stats/columns.ts'
import { dataDefinition, fits, rolesFor } from '../stats/index.ts'
import { splitColumns, weightFor } from '../stats/scope.ts'
import { parse, Refusal, type Clock, type Design, type Panel, type Plan } from './parse.ts'

export interface Said { kind: 'ok' | 'note' | 'error'; text: string }

/** O `stset` de cada projeto, enquanto a página está aberta; depois, vale o da última análise de sobrevivência. */
const clocks = new Map<string, Clock>()
function clockOf(): Clock | null {
  const { project } = useProject.getState()
  if (!project) return null
  const last = project.dataRuns?.filter((r) => r.id === 'survival').at(-1)?.options.roles
  const clock = clocks.get(project.id) ?? (last ? { time: last.time[0], event: last.event[0] } : null)
  return clock && [clock.time, clock.event].every((n) => project.dataset?.columns.some((c) => c.name === n)) ? clock : null
}

/** O mesmo para o `xtset`. */
const panels = new Map<string, Panel>()
function panelOf(): Panel | null {
  const { project } = useProject.getState()
  if (!project) return null
  const last = project.dataRuns?.filter((r) => r.id === 'special' && r.options.method === 'panel').at(-1)?.options.roles
  const panel = panels.get(project.id) ?? (last ? { group: last.group[0], ...(last.time?.[0] ? { time: last.time[0] } : {}) } : null)
  return panel && [panel.group, panel.time].every((n) => !n || project.dataset?.columns.some((c) => c.name === n)) ? panel : null
}

/** E para o `svyset`. */
const designs = new Map<string, Design>()
function designOf(): Design | null {
  const { project } = useProject.getState()
  if (!project) return null
  const last = project.dataRuns?.filter((r) => r.id === 'survey').at(-1)?.options.roles
  const design = designs.get(project.id) ?? (last ? { weight: last.weight?.[0], strata: last.strata?.[0], cluster: last.cluster?.[0], population: last.population?.[0] } : null)
  return design && Object.values(design).every((n) => !n || project.dataset?.columns.some((c) => c.name === n)) ? design : null
}

/** Roda uma linha. `open` abre as telas e janelas, que são comandos dos menus. */
export async function runLine(line: string, open: (id: Extract<Plan, { do: 'open' }>['id']) => void): Promise<Said> {
  const t = translator(useLangStore.getState().lang)
  const error = (code: number, text: string): Said => ({ kind: 'error', text: `${text} r(${code})` })
  const { project } = useProject.getState()
  const d = project?.dataset ?? null
  try {
    if (useAnalysis.getState().job) throw new Refusal(1, t('Espere a análise atual terminar.', 'Wait for the current analysis to finish.'))
    const plan = parse(line, d, t, clockOf(), panelOf(), designOf())
    if (plan.do === 'open') { open(plan.id); return { kind: 'ok', text: '' } }
    if (plan.do === 'clock') {
      clocks.set(project!.id, plan.clock)
      return { kind: 'ok', text: t(`Tempo: ${plan.clock.time}. Acontecimento: ${plan.clock.event}. Agora use stcox ou sts.`, `Time: ${plan.clock.time}. Event: ${plan.clock.event}. Now use stcox or sts.`) }
    }
    if (plan.do === 'panel') {
      panels.set(project!.id, plan.panel)
      const { group, time } = plan.panel
      return { kind: 'ok', text: t(`Quem se repete: ${group}.${time ? ` Momento: ${time}.` : ''} Agora use xtreg.`, `Who repeats: ${group}.${time ? ` Moment: ${time}.` : ''} Now use xtreg.`) }
    }
    if (plan.do === 'design') {
      designs.set(project!.id, plan.design)
      const { weight, strata, cluster, population } = plan.design
      const said = [weight && t(`peso ${weight}`, `weight ${weight}`), strata && t(`estrato ${strata}`, `stratum ${strata}`), cluster && t(`conglomerado ${cluster}`, `cluster ${cluster}`), population && t(`população ${population}`, `population ${population}`)].filter(Boolean).join(', ')
      return { kind: 'ok', text: t(`Plano da amostra: ${said}. Agora use svy: mean, svy: tabulate, svy: regress ou svy: logit.`, `Sampling design: ${said}. Now use svy: mean, svy: tabulate, svy: regress or svy: logit.`) }
    }
    if (plan.do === 'model') {
      const before = currentModel()!
      const { model, problems } = parseModel(plan.text, before, d, t)
      const wrong = problems[0]?.message ?? validate(model, d, t, project!.settings).find((i) => i.level === 'error')?.message
      if (wrong) throw new Refusal(198, wrong)
      useProject.getState().replaceModel(model)
      const done = await runEstimate()
      useUi.getState().set(done ? { view: 'report', section: 'summary', selection: [] } : { view: 'model', selection: [] })
      return { kind: done ? 'note' : 'error', text: before.constructs.length ? t('O desenho anterior foi trocado. Desfazer traz ele de volta.', 'The previous drawing was replaced. Undo brings it back.') : '' }
    }
    const def = dataDefinition(plan.id, t)
    for (const r of rolesFor(def, { ...def.defaults, ...plan.options })) {
      const names = plan.options.roles[r.key] ?? []
      if (names.length < r.min || names.length > r.max) throw new Refusal(names.length < r.min ? 102 : 103, t(`${r.label}: ${names.length < r.min ? `são precisas ${r.min} colunas ou mais` : `cabem até ${r.max}`}.`, `${r.label}: ${names.length < r.min ? `${r.min} or more columns are needed` : `up to ${r.max} fit`}.`))
      const odd = names.find((n) => { const c = d!.columns.find((x) => x.name === n)!; return !fits(r, c, levelsOf(d!, c).length) })
      if (!odd) continue
      const c = d!.columns.find((x) => x.name === odd)!
      const n = levelsOf(d!, c).length
      throw new Refusal(109, n < 2 ? t(`${odd} tem um valor só: não há o que analisar.`, `${odd} has a single value: there is nothing to analyze.`)
        : r.kind === 'number' ? t(`${odd} é texto, e aqui é preciso um número.`, `${odd} is text, and a number is needed here.`)
          : r.kind === 'cluster' ? t(`${odd} tem ${n} grupos. São precisos pelo menos 5, com mais de uma pessoa em cada um.`, `${odd} has ${n} groups. At least 5 are needed, with more than one person in each.`)
            : t(`${odd} tem ${n} valores diferentes, demais para servir de grupos. O limite é 12.`, `${odd} has ${n} different values, too many to be groups. The limit is 12.`))
    }
    const weight = weightFor(d!, plan.id)
    const blocks = def.blocks ? Object.fromEntries((currentModel()?.constructs ?? []).flatMap((c) => c.items.map((i) => [i, c.name]))) : undefined
    // `seed` e as outras opções sem palavra no comando ficam como na janela.
    const options = { ...def.defaults, ...plan.options, roles: { ...Object.fromEntries(def.roles.map((r) => [r.key, []])), ...plan.options.roles }, ...(weight ? { weight } : {}), ...(blocks ? { blocks } : {}) }
    const blocked = def.plan?.(options, d!)
    if (blocked?.blocked) throw new Refusal(459, blocked.text)
    const used = Object.values(options.roles).flat()
    const splits = splitColumns(d!, plan.id).filter((c) => !used.includes(c))
    if (plan.by && !splits.includes(plan.by)) throw new Refusal(459, t(`Não dá para repetir esta análise em cada grupo de ${plan.by}.`, `This analysis cannot be repeated in each group of ${plan.by}.`))
    const split = plan.by ?? (!plan.options.only && d!.split && splits.includes(d!.split) ? d!.split : undefined)
    useUi.getState().set({ dialog: null })
    const done = await launch(plan.id, options, { split })
    return done ? { kind: plan.notes.length ? 'note' : 'ok', text: plan.notes.join(' ') } : error(1, t('A análise não terminou.', 'The analysis did not finish.'))
  } catch (e) {
    if (e instanceof Refusal) return error(e.code, e.message)
    throw e
  }
}

/** Linhas coladas de um do-file: pula comentários e junta as que continuam com `///`. */
export const linesOf = (text: string): string[] =>
  text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/\/[^\n]*\n/g, ' ').split(/\r?\n/).map((l) => l.replace(/(^|\s)\/\/.*$/, '').trim()).filter((l) => l && !l.startsWith('*'))
