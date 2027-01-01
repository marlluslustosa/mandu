import { FilePenLine, FolderKanban, ListFilter, ListTree, Redo2, Save, Sigma, Table2, Tags, Undo2, Upload } from 'lucide-react'
import type { ReactNode } from 'react'
import { useT } from '../i18n.ts'
import { CalculateButton } from './CalculateButton.tsx'
import { useCommands, type Command, type CommandId } from './commands.ts'
import { frameOf, useLook } from './look.ts'
import { Tip } from './Tip.tsx'
import { Transfer } from './Transfer.tsx'
import { ViewTabs } from './ViewTabs.tsx'

const groups = {
  sheet: [['projects', 'import', 'save'], ['undo', 'redo'], ['labels', 'cases', 'values', 'dataMore']],
  diagram: [['projects', 'import', 'save']],
  command: [['projects', 'import', 'save'], ['undo', 'redo'], ['viewRows', 'viewColumns', 'dataMore']],
} satisfies Record<string, CommandId[][]>
const icons: Partial<Record<CommandId, ReactNode>> = {
  projects: <FolderKanban />, import: <Upload />, save: <Save />, undo: <Undo2 />, redo: <Redo2 />, labels: <Tags />, cases: <ListFilter />, values: <FilePenLine />, dataMore: <Sigma />, viewRows: <Table2 />, viewColumns: <ListTree />,
}

/** Os botões logo abaixo do menu. No diagrama levam o nome embaixo; na planilha, só o desenho. */
export function QuickButtons({ look }: { look: 'sheet' | 'diagram' | 'command' }) {
  const { t } = useT()
  const commands: Record<CommandId, Command> = useCommands()
  const short: Partial<Record<CommandId, string>> = { projects: t('Projetos', 'Projects'), import: t('Dados', 'Data'), save: t('Salvar', 'Save') }
  return groups[look].map((g, i) => (
    <div className="tool-group" key={i}>
      {g.map((id) => {
        const c = commands[id]
        return (
          <Tip key={id} text={c.label}>
            <button className="tool" onClick={c.run} disabled={c.disabled} aria-label={c.label}>{icons[id]}{look === 'diagram' ? <span>{short[id]}</span> : null}</button>
          </Tip>
        )
      })}
    </div>
  ))
}

export function QuickBar() {
  const { t } = useT()
  const look = useLook((s) => frameOf(s.look))
  if (look === 'mandu') return null
  return (
    <div className="toolbar quick" role="toolbar" aria-label={t('Atalhos', 'Shortcuts')}>
      <QuickButtons look={look} />
      <Transfer />
      {look === 'command' ? <ViewTabs /> : null}
      <span className="spacer" />
      {look === 'diagram' ? <CalculateButton /> : null}
    </div>
  )
}
