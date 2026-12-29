import { idOf } from '../data/recipes.ts'
import { describe } from '../dialogs/topics.ts'
import { formatNumber, type Lang, type T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import type { Project } from '../state/project.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { dataDefinition } from '../stats/index.ts'
import type { DataOptions } from '../stats/types.ts'
import { outcomeOf, verdictOf, type Outcome, type ReplicaStep } from './study.ts'

/** Nome do passo como aparece nas listas: a análise e, com mais de um modelo, em qual deles. */
export function stepName(s: Pick<ReplicaStep, 'key' | 'model' | 'options'>, p: Project, t: T): string {
  if (s.key.startsWith('data:')) return dataDefinition(idOf(s.key) as DataAnalysisId, t).title(s.options as DataOptions)
  const name = s.key === 'model:pls' ? t('Cálculo do modelo', 'Model calculation') : describe(s.key, t).name
  return p.models.length > 1 ? `${name} (${p.models.find((m) => m.id === s.model)?.name ?? ''})` : name
}
export const verdictText = (o: Outcome, t: T): string => ({ same: t('igual', 'same'), different: t('diferente', 'different'), changed: t('opções mudadas', 'options changed') })[verdictOf(o)]
const RANDOM = new Set(['samples', 'seed', 'splits', 'folds', 'reps'])
/** As opções que mais importam a quem confere, como sementes e número de sorteios. */
export const drawsOf = (s: ReplicaStep, t: T): string => {
  const names: Record<string, string> = { samples: t('sorteios', 'draws'), seed: t('semente', 'seed'), splits: t('divisões', 'splits'), folds: t('grupos', 'folds'), reps: t('repetições', 'repetitions') }
  return Object.entries(s.options).filter(([k, v]) => RANDOM.has(k) && typeof v === 'number').map(([k, v]) => `${names[k]} ${v}`).join(', ')
}
export const difference = (o: Outcome, lang: Lang, t: T): string =>
  o.max === null ? t('faltam números', 'numbers missing') : o.max === 0 ? '0' : o.max < 1e-3 ? t('menos de ', 'less than ') + formatNumber(10 ** Math.max(-15, Math.floor(Math.log10(o.max)) + 1), lang, Math.min(15, -Math.floor(Math.log10(o.max)) - 1)) : formatNumber(o.max, lang, 3)

/** Parte do relatório que diz se os números do autor se repetiram. */
export function replicaSection(p: Project, t: T, lang: Lang): Section | null {
  const { replica } = p
  if (!replica) return null
  const rows = replica.steps.map((s) => ({ s, o: outcomeOf(s, p) }))
  const done = rows.filter((r) => r.o)
  if (!done.length) return null
  const same = done.filter((r) => verdictOf(r.o!) === 'same').length
  const total = done.reduce((n, r) => n + r.o!.values, 0)
  const who = replica.author || t('autor do arquivo', 'author of the file')
  return {
    id: 'replica', group: 'config', title: t('Conferência da replicação', 'Replication check'),
    lead: t(
      `${replica.steps.length === 1 ? (same ? 'O passo deu' : 'O passo não deu') : `${same} de ${replica.steps.length} passos deram`} os mesmos números de ${who}. Foram comparados ${formatNumber(total, lang, 0)} números.`,
      `${replica.steps.length === 1 ? (same ? 'The step gave' : 'The step did not give') : `${same} of ${replica.steps.length} steps gave`} the same numbers as ${who}. ${formatNumber(total, lang, 0)} numbers were compared.`),
    criteria: [],
    tables: [{
      title: t('Passos do autor e resultado da conferência', 'Steps of the author and result of the check'), corner: t('Passo', 'Step'),
      columns: [t('Sorteios', 'Draws'), t('Números comparados', 'Numbers compared'), t('Maior diferença', 'Largest difference'), t('Resultado', 'Result')],
      rows: rows.map(({ s, o }, i) => ({ head: `${i + 1}. ${stepName(s, p, t)}`, cells: [
        { v: drawsOf(s, t) || t('sem sorteio', 'no draws') }, { v: o?.values ?? null, digits: 0 }, { v: o ? difference(o, lang, t) : null },
        o ? { v: verdictText(o, t), status: verdictOf(o) === 'same' ? 'ok' as const : 'warn' as const, tag: ' ' } : { v: t('por fazer', 'to do') },
      ] })),
      note: t(`Números iguais têm diferença de até 0,000001, que vem do arredondamento do computador. Em números maiores que 1, a diferença é proporcional. Arquivo criado em ${new Date(replica.at).toLocaleDateString('pt-BR')}, com ${replica.tool}.`, `Same numbers differ by up to 0.000001, which comes from computer rounding. For numbers above 1, the difference is proportional. File created on ${new Date(replica.at).toLocaleDateString('en-US')}, with ${replica.tool}.`),
    }],
    advice: [
      ...(replica.source ? [t(`Estudo de origem: ${replica.source}`, `Original study: ${replica.source}`)] : []),
      ...(done.some((r) => verdictOf(r.o!) === 'different') ? [t('Um passo com números diferentes pede atenção: veja se os dados ou o modelo foram mudados depois de abrir o arquivo.', 'A step with different numbers needs attention: check whether the data or the model were changed after opening the file.')] : []),
      ...(done.some((r) => r.o!.changed) ? [t('Onde as opções foram mudadas, os números já não têm de ser iguais aos do autor.', 'Where the options were changed, the numbers no longer have to match those of the author.')] : []),
    ],
  }
}
