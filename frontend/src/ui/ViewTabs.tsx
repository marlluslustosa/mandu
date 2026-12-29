import { useT } from '../i18n.ts'
import { useUi, type Screen } from '../state/ui.ts'
import { useLook } from './look.ts'

/** As telas do projeto. Na planilha, os dados têm duas abas: os valores e a lista de variáveis. */
export function ViewTabs() {
  const { t } = useT()
  const { view, dataTab, set } = useUi()
  const sheet = useLook((s) => s.look) === 'sheet'
  const tabs: { id: string; label: string; to: Partial<Screen> }[] = [
    ...(sheet
      ? [{ id: 'data', label: t('Exibição de dados', 'Data view'), to: { view: 'data', dataTab: 'rows' } as const }, { id: 'columns', label: t('Exibição de variáveis', 'Variable view'), to: { view: 'data', dataTab: 'stats' } as const }]
      : [{ id: 'data', label: t('Dados', 'Data'), to: { view: 'data' } as const }]),
    { id: 'model', label: t('Modelo', 'Model'), to: { view: 'model' } },
    { id: 'report', label: t('Relatório', 'Report'), to: { view: 'report' } },
  ]
  return (
    <nav className="views" aria-label={t('Telas do projeto', 'Project screens')} data-tour="views">
      {tabs.map(({ id, label, to }) => (
        <button key={id} data-tour={`tab-${id}`} aria-current={view === to.view && (!to.dataTab || to.dataTab === dataTab) ? 'page' : undefined} onClick={() => set(to)}>{label}</button>
      ))}
    </nav>
  )
}
