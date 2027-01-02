import { ChevronDown, ChevronRight, Download, FolderOpen } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import type { ReactNode } from 'react'
import { useT } from '../i18n.ts'
import { exportData, exportFigure, exportHtml, exportProject, exportOther, exportReplication, exportScores, exportWord, exportWorkbook } from '../report/export.tsx'
import { useResults } from '../state/analysis.ts'
import { useModel, useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { openProjectFile } from './files.ts'

function Entry({ children, about, onSelect, disabled, keys, tour }: { children: ReactNode; about?: string; onSelect: () => void; disabled?: boolean; keys?: string; tour?: string }) {
  return (
    <DropdownMenu.Item data-tour={tour} className={`menu-item ${about ? 'tall' : ''}`} onSelect={onSelect} disabled={disabled}>
      <span>{children}{keys ? <> <kbd>{keys}</kbd></> : null}</span>{about ? <small>{about}</small> : null}
    </DropdownMenu.Item>
  )
}

function Drop({ icon, label, tour, children }: { icon: ReactNode; label: string; tour?: string; children: ReactNode }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="button small" data-tour={tour}>{icon}{label}<ChevronDown className="caret" /></DropdownMenu.Trigger>
      <DropdownMenu.Portal><DropdownMenu.Content className="menu" align="end" sideOffset={4}>{children}</DropdownMenu.Content></DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** Trazer e levar trabalho, sempre à vista na barra de cima. */
export function Transfer() {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const project = useProject((s) => s.project)
  const drawn = !!useModel()?.constructs.length
  const { estimate, input } = useResults()
  // Uma análise só com os dados também rende relatório e código.
  const extra = !!project?.dataRuns?.length
  return (
    <>
      <Drop icon={<FolderOpen />} label={t('Importar', 'Import')}>
        <Entry onSelect={() => openProjectFile(t)} about={t('Continua um trabalho exportado ou refaz o estudo de outra pessoa', 'Continues an exported work or redoes the study of another person')}>
          {t('Projeto completo ou replicação (.mandu)', 'Whole project or replication (.mandu)')}
        </Entry>
        <Entry onSelect={() => set({ dialog: { id: 'import' } })} about={t('Excel, CSV, SPSS, Stata ou LibreOffice, com um caso por linha', 'Excel, CSV, SPSS, Stata or LibreOffice, one case per row')}>
          {project?.dataset ? t('Dados, no lugar dos atuais…', 'Data, replacing the current ones…') : t('Dados…', 'Data…')}
        </Entry>
      </Drop>
      {project ? (
        <Drop tour="export" icon={<Download />} label={t('Exportar', 'Export')}>
          <Entry onSelect={() => exportProject()} keys="Ctrl S" about={t('Tudo em um arquivo: dados, desenho, resultados, código R e passos', 'Everything in one file: data, drawing, results, R code and steps')}>
            {t('Projeto completo (.mandu)', 'Whole project (.mandu)')}
          </Entry>
          <Entry tour="analysis-report" onSelect={() => set({ dialog: { id: 'analysis-report' } })} disabled={!estimate && !extra} about={t('O texto pronto, como um estatístico escreveria: Word, PDF ou ODT', 'The text ready, as a statistician would write it: Word, PDF or ODT')}>
            {t('Relatório de análise…', 'Analysis report…')}
          </Entry>
          <Entry onSelect={() => set({ dialog: { id: 'steps' } })} about={t('PDF ou ODT em ABNT, com tudo o que você fez, passo a passo', 'PDF or ODT in ABNT format, with everything you did, step by step')}>
            {t('Passos da execução…', 'Execution steps…')}
          </Entry>
          <DropdownMenu.Separator className="menu-line" />
          <Entry onSelect={() => void exportWord()} disabled={!estimate && !extra} about={t('As mesmas partes da tela, com todas as tabelas', 'The same parts as on the screen, with all the tables')}>{t('Relatório em Word', 'Report in Word')}</Entry>
          <Entry onSelect={() => void exportWorkbook()} disabled={!estimate && !extra}>{t('Relatório em Excel', 'Report in Excel')}</Entry>
          <Entry onSelect={exportHtml} disabled={!estimate && !extra}>{t('Relatório em HTML', 'Report in HTML')}</Entry>
          <Entry onSelect={() => exportFigure('svg')} disabled={!drawn}>{t('Figura em SVG', 'Figure in SVG')}</Entry>
          <Entry onSelect={() => exportFigure('png')} disabled={!drawn}>{t('Figura em PNG', 'Figure in PNG')}</Entry>
          <Entry onSelect={() => set({ dialog: { id: 'figure' } })} disabled={!drawn}>{t('Figura para revista…', 'Figure for a journal…')}</Entry>
          <Entry onSelect={exportScores} disabled={!estimate}>{t('Escores dos constructos (CSV)', 'Construct scores (CSV)')}</Entry>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger className="menu-item" disabled={!project.dataset}><span>{t('Base de dados', 'Data')}</span><ChevronRight className="caret" /></DropdownMenu.SubTrigger>
            <DropdownMenu.Portal>
              <DropdownMenu.SubContent className="menu">
                <Entry onSelect={() => void exportData('xlsx')}>{t('Em Excel', 'In Excel')}</Entry>
                <Entry onSelect={() => void exportData('csv')}>{t('Em CSV', 'In CSV')}</Entry>
              </DropdownMenu.SubContent>
            </DropdownMenu.Portal>
          </DropdownMenu.Sub>
          <Entry onSelect={() => set({ dialog: { id: 'rcode' } })} disabled={!input && !extra}>{t('Código R e dados…', 'R code and data…')}</Entry>
          <Entry onSelect={() => void exportReplication()} disabled={!estimate && !extra} about={t('Para refazer no R: dados, código, relatório e instruções, em um .zip', 'To redo it in R: data, code, report and instructions, in a .zip')}>{t('Pacote de replicação', 'Replication package')}</Entry>
          <Entry onSelect={() => set({ dialog: { id: 'replica-file' } })} disabled={!estimate && !extra} about={t('Outra pessoa abre aqui, refaz os seus cálculos e confere os números', 'Another person opens it here, redoes your calculations and checks the numbers')}>{t('Arquivo de replicação (.mandu)…', 'Replication file (.mandu)…')}</Entry>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger className="menu-item" disabled={!estimate && !extra}><span>{t('Mais formatos', 'More formats')}</span><ChevronRight className="caret" /></DropdownMenu.SubTrigger>
            <DropdownMenu.Portal>
              <DropdownMenu.SubContent className="menu">
                <Entry onSelect={() => void exportOther('tex')}>{t('Relatório em LaTeX', 'Report in LaTeX')}</Entry>
                <Entry onSelect={() => void exportOther('csv')}>{t('Tabelas em CSV', 'Tables in CSV')}</Entry>
                <Entry onSelect={() => void exportOther('json')}>{t('Tabelas em JSON', 'Tables in JSON')}</Entry>
              </DropdownMenu.SubContent>
            </DropdownMenu.Portal>
          </DropdownMenu.Sub>
        </Drop>
      ) : null}
    </>
  )
}
