import { Check, X } from 'lucide-react'
import { exampleOf, recipeFor } from '../data/prefill.ts'
import { describe } from '../dialogs/topics.ts'
import { useT } from '../i18n.ts'
import { useAnalysis } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { Published } from './Published.tsx'
import { doneIn, follow, planOf } from './plan.ts'

/** O roteiro do exemplo aberto: que análises fazer, em que ordem, até o relatório. */
export function PlanCard() {
  const { t, x } = useT()
  const set = useUi((s) => s.set)
  const free = useUi((s) => s.plan && !s.guide && !s.dialog && s.tutorial === null)
  const project = useProject((s) => s.project)
  const busy = useAnalysis((s) => !!s.job)
  const keys = planOf(project)
  if (!free || busy || !project || !keys.length) return null
  const done = keys.map((k) => doneIn(k, project))
  const at = done.indexOf(false)
  const next = keys[at]
  const e = exampleOf(project.example!)
  const found = next && recipeFor(next, project)
  const recipe = found?.example === project.example ? found : undefined
  return (
    <aside className="plan" aria-label={t('Roteiro do exemplo', 'Example roadmap')}>
      <div>
        <h2>{next ? (recipe ? x(recipe.ask) : describe(next, t).question) : t('Todas as análises foram feitas', 'All the analyses are done')}</h2>
        <p>{next
          ? t('Tudo já está preenchido: siga o roteiro na ordem ou escolha uma análise.', 'Everything is already filled in: follow the roadmap in order or choose an analysis.')
          : t('Agora gere o relatório: o texto dos resultados sai pronto, para ler e baixar.', 'Now generate the report: the text of the results comes ready, to read and download.')}
          {at === 0 && e?.drawn ? t(' O modelo foi desenhado para ensinar; não é o da fonte.', ' The model was drawn for teaching; it is not the one in the source.') : e && !e.models.some((m) => m.paths.length) ? t(' Estes dados pedem análises sem desenho de modelo.', ' These data call for analyses without a drawn model.') : ''}</p>
        <ol>
          {keys.map((k, i) => (
            <li key={k}><button className={i === at ? 'is-now' : ''} aria-current={i === at ? 'step' : undefined} title={describe(k, t).question} onClick={() => follow(k)}>{done[i] ? <Check aria-label={t('feita', 'done')} /> : `${i + 1}.`} {describe(k, t).name}</button></li>
          ))}
        </ol>
        {e?.published ? <Published example={e} /> : null}
      </div>
      {next
        ? <button className="button primary" onClick={() => follow(next)}>{at ? t('Fazer a próxima', 'Do the next one') : t('Começar o roteiro', 'Start the roadmap')}</button>
        : <button className="button primary" onClick={() => set({ dialog: { id: 'analysis-report' } })}>{t('Gerar o relatório', 'Generate the report')}</button>}
      <button className="tool icon small" aria-label={t('Fechar o roteiro', 'Close the roadmap')} onClick={() => { set({ plan: false }); useUi.getState().toast(t('Para voltar: Ajuda, Roteiro deste exemplo.', 'To come back: Help, Roadmap of this example.')) }}><X /></button>
    </aside>
  )
}
