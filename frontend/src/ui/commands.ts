import { useStore } from 'zustand'
import type { AnalysisId } from '../analyses/index.ts'
import { analysisIds } from '../analyses/compute.ts'
import type { Key } from '../data/recipes.ts'
import { copySelection, organize, pasteSelection, removeSelection } from '../editor/actions.ts'
import { openedByR } from '../engines/local.ts'
import { planOf } from '../guide/plan.ts'
import { startTutorial } from '../help/startTutorial.ts'
import { useHint } from '../hint/store.ts'
import { useT } from '../i18n.ts'
import { exportData, exportFigure, exportProject } from '../report/export.tsx'
import { runEstimate, useResults } from '../state/analysis.ts'
import { redo, undo, useModel, useProject } from '../state/project.ts'
import { useUi, type DialogId } from '../state/ui.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { useIssues } from './CalculateButton.tsx'
import { openProjectFile, startBlank } from './files.ts'
import { install, installed } from './install.ts'
import { commandLabels } from './menus.ts'

export interface Command { label: string; run(): void; keys?: string; disabled?: boolean; /** Não se aplica agora: nem aparece. */ hidden?: boolean }

/** Tudo o que os menus fazem, uma vez só. Cada aparência escolhe em que menu cada comando fica. */
export function useCommands() {
  const { t } = useT()
  const name = commandLabels(t)
  const ui = useUi()
  const { set } = ui
  const hints = useHint((s) => s.on)
  const project = useProject((s) => s.project)
  const close = useProject((s) => s.close)
  const model = useModel()
  const { estimate: done } = useResults()
  const blocked = useIssues().some((i) => i.level === 'error')
  const past = useStore(useProject.temporal, (s) => s.pastStates.length)
  const future = useStore(useProject.temporal, (s) => s.futureStates.length)
  const picked = ui.selection.length > 0
  const drawn = !!model?.constructs.length
  const data = !!project?.dataset
  const estimate = async () => { if (await runEstimate()) set({ view: 'report', section: 'summary' }) }

  return {
    home: { label: t('Início', 'Home'), run: () => { close(); set({ dialog: null, selection: [], tutorial: null, guide: null }) } },
    blank: { label: t('Começar projeto do zero', 'Start a project from scratch'), run: () => startBlank() },
    projects: { label: t('Meus projetos…', 'My projects…'), run: () => set({ dialog: { id: 'projects' } }) },
    examples: { label: t('Abrir exemplo…', 'Open example…'), run: () => set({ dialog: { id: 'examples' } }) },
    import: { label: data ? t('Substituir dados…', 'Replace data…') : t('Importar dados…', 'Import data…'), run: () => set({ dialog: { id: 'import' } }) },
    tidy: { label: t('Arrumar os dados…', 'Tidy the data…'), run: () => set({ dialog: { id: 'tidy' } }), disabled: !data || !!project.dataset?.matrix },
    prepare: { label: t('Preparar os dados…', 'Prepare the data…'), run: () => set({ dialog: { id: 'prepare' } }), disabled: !data },
    dataXlsx: { label: t('Em Excel', 'In Excel'), run: () => void exportData('xlsx'), disabled: !data },
    dataCsv: { label: t('Em CSV', 'In CSV'), run: () => void exportData('csv'), disabled: !data },
    open: { label: t('Abrir arquivo .mandu…', 'Open .mandu file…'), run: () => openProjectFile(t) },
    save: { label: t('Salvar arquivo .mandu', 'Save .mandu file'), run: () => exportProject(), keys: 'Ctrl S' },

    undo: { label: t('Desfazer', 'Undo'), run: undo, disabled: !past, keys: 'Ctrl Z' },
    redo: { label: t('Refazer', 'Redo'), run: redo, disabled: !future, keys: 'Ctrl Y' },
    copy: { label: t('Copiar constructos', 'Copy constructs'), run: () => copySelection(t), disabled: !picked, keys: 'Ctrl C' },
    paste: { label: t('Colar', 'Paste'), run: () => pasteSelection(t), disabled: !ui.clipboard, keys: 'Ctrl V' },
    selectAll: { label: t('Selecionar todos os constructos', 'Select all constructs'), run: () => set({ selection: model?.constructs.map((c) => c.id) ?? [], view: 'model' }), keys: 'Ctrl A' },
    remove: { label: t('Excluir', 'Delete'), run: removeSelection, disabled: !picked, keys: 'Del' },

    fromData: { label: t('Montar a partir dos dados…', 'Build from the data…'), run: () => set({ dialog: { id: 'fromData' } }), disabled: !data },
    modelText: { label: t('Modelo em texto…', 'Model as text…'), run: () => set({ dialog: { id: 'model-text' } }) },
    versions: { label: t('Comparar versões…', 'Compare versions…'), run: () => set({ dialog: { id: 'versions' } }), disabled: !drawn },
    organize: { label: t('Organizar automaticamente', 'Arrange automatically'), run: () => void organize(), disabled: !drawn },

    pls: { label: name.pls, run: () => void estimate(), disabled: blocked },
    bootstrap: { label: name.bootstrap, run: () => set({ dialog: { id: 'bootstrap' } }), disabled: blocked },
    predict: { label: name.predict, run: () => set({ dialog: { id: 'predict' } }), disabled: blocked },
    ipma: { label: t('Mapa de importância e desempenho (IPMA)', 'Importance-performance map (IPMA)'), run: () => set({ view: 'report', section: 'ipma' }), disabled: !done },
    more: { label: t('Mais análises…', 'More analyses…'), run: () => set({ dialog: { id: 'more' } }), disabled: blocked },
    dataMore: { label: name.dataMore, run: () => set({ dialog: { id: 'data-more' } }), disabled: !data },
    sample: { label: name.sample, run: () => set({ dialog: { id: 'sample' } }) },
    settings: { label: t('Opções do algoritmo…', 'Algorithm options…'), run: () => set({ dialog: { id: 'settings' } }) },

    rcode: { label: t('Ver código R', 'View R code'), run: () => set({ dialog: { id: 'rcode' } }), disabled: blocked && !project?.dataRuns?.length },
    console: { label: t('Console R e trazer modelo do R…', 'R console and import model from R…'), run: () => set({ dialog: { id: 'console' } }) },
    studio: { label: t('Tela RStudio-like…', 'RStudio-like screen…'), run: () => set({ studio: true, dialog: null }) },
    verify: { label: t('Conferir com o seminr…', 'Check against seminr…'), run: () => set({ dialog: { id: 'verify' } }), disabled: blocked },

    figure: { label: t('Figura para revista…', 'Figure for a journal…'), run: () => set({ dialog: { id: 'figure' } }), disabled: !drawn },
    svg: { label: t('Figura do modelo em SVG', 'Model figure in SVG'), run: () => exportFigure('svg'), disabled: !drawn },
    png: { label: t('Figura do modelo em PNG', 'Model figure in PNG'), run: () => exportFigure('png'), disabled: !drawn },

    viewRows: { label: t('Dados', 'Data'), run: () => set({ view: 'data', dataTab: 'rows' }) },
    viewColumns: { label: t('Variáveis', 'Variables'), run: () => set({ view: 'data', dataTab: 'stats' }) },
    viewModel: { label: t('Modelo', 'Model'), run: () => set({ view: 'model' }) },
    viewReport: { label: t('Relatório', 'Report'), run: () => set({ view: 'report' }) },

    help: { label: t('Como usar esta tela', 'How to use this screen'), run: () => set({ dialog: { id: 'help', screen: project ? ui.view : 'start' } }), keys: 'F1' },
    ask: { label: t('Pergunte ao Mandu', 'Ask Mandu'), run: () => set({ chat: true }) },
    hints: {
      label: hints ? t('Esconder o balão de ajuda', 'Hide the help balloon') : t('Mostrar o balão de ajuda', 'Show the help balloon'),
      run: () => {
        useHint.getState().turn(!hints)
        ui.toast(hints ? t('O balão de ajuda não aparece mais. Para trazê-lo de volta, use o menu Ajuda.', 'The help balloon no longer appears. To bring it back, use the Help menu.')
          : t('Quando você parar um pouco em uma tela, o Mandu oferece ajuda sobre ela.', 'When you stop for a while on a screen, Mandu offers help about it.'))
      },
    },
    videos: { label: t('Vídeos', 'Videos'), run: () => set({ dialog: { id: 'videos' } }) },
    guide: { label: t('Fazer análise guiada…', 'Take a guided analysis…'), run: () => set({ dialog: { id: 'guide' } }) },
    replica: { label: t('Roteiro da replicação', 'Replication roadmap'), run: () => set({ guide: null, plan: true, dialog: { id: 'replica' } }), hidden: !project?.replica },
    plan: { label: t('Roteiro deste exemplo', 'Roadmap of this example'), run: () => set({ guide: null, plan: true }), hidden: !planOf(project).length },
    tutorial: { label: t('Tutorial guiado', 'Guided tutorial'), run: () => void startTutorial() },
    smartpls: { label: t('Vindo do SmartPLS?', 'Coming from SmartPLS?'), run: () => set({ dialog: { id: 'smartpls' } }) },
    stata: { label: t('Vindo do Stata?', 'Coming from Stata?'), run: () => set({ dialog: { id: 'stata' } }) },
    shortcuts: { label: t('Atalhos do teclado', 'Keyboard shortcuts'), run: () => set({ dialog: { id: 'shortcuts' } }) },
    offline: { label: t('Usar sem internet…', 'Use without internet…'), hidden: openedByR, run: () => set({ dialog: { id: 'offline' } }) },
    install: {
      label: t('Instalar como aplicativo…', 'Install as an app…'), hidden: openedByR || installed(),
      run: () => void install().then((ok) => { if (!ok) ui.toast(t('No menu do navegador, escolha “Instalar” ou “Adicionar à tela de início”. Mesmo sem instalar, a ferramenta já abre sem internet neste navegador.', 'In the browser menu, choose “Install” or “Add to Home Screen”. Even without installing, the tool already opens offline in this browser.'), 'info') }),
    },
    mandu: { label: t('Quem foi Mandu Ladino', 'Who was Mandu Ladino'), run: () => set({ dialog: { id: 'mandu' } }) },
    about: { label: t('Sobre o Mandu', 'About Mandu'), run: () => set({ dialog: { id: 'about' } }) },

    cases: { label: t('Selecionar casos…', 'Select cases…'), run: () => set({ dialog: { id: 'prepare', task: 'cases' } }), disabled: !data },
    split: { label: t('Dividir arquivo por grupo…', 'Split file by group…'), run: () => set({ dialog: { id: 'prepare', task: 'split' } }), disabled: !data },
    weight: { label: t('Ponderar casos…', 'Weight cases…'), run: () => set({ dialog: { id: 'prepare', task: 'weight' } }), disabled: !data },
    labels: { label: t('Rótulos das variáveis…', 'Variable labels…'), run: () => set({ dialog: { id: 'prepare', task: 'labels' } }), disabled: !data },
    formula: { label: t('Calcular variável (fórmula e datas)…', 'Compute variable (formula and dates)…'), run: () => set({ dialog: { id: 'prepare', task: 'formula' } }), disabled: !data },
    join: { label: t('Juntar arquivos…', 'Merge files…'), run: () => set({ dialog: { id: 'prepare', task: 'join' } }), disabled: !data },
    reshape: { label: t('Reestruturar (linha por pessoa ou por momento)…', 'Restructure (row per person or per moment)…'), run: () => set({ dialog: { id: 'prepare', task: 'shape' } }), disabled: !data },
    combine: { label: t('Média ou soma de variáveis…', 'Mean or sum of variables…'), run: () => set({ dialog: { id: 'prepare', task: 'combine' } }), disabled: !data },
    values: { label: t('Recodificar ou criar faixas…', 'Recode or create ranges…'), run: () => set({ dialog: { id: 'prepare', task: 'values' } }), disabled: !data },
    reverse: { label: t('Inverter escala…', 'Reverse scale…'), run: () => set({ dialog: { id: 'prepare', task: 'reverse' } }), disabled: !data },
    fill: { label: t('Substituir valores ausentes…', 'Replace missing values…'), run: () => set({ dialog: { id: 'prepare', task: 'fill' } }), disabled: !data },
    scores: { label: t('Salvar escores do modelo como variáveis…', 'Save model scores as variables…'), run: () => set({ dialog: { id: 'prepare', task: 'scores' } }), disabled: !done },
  } satisfies Record<string, Command>
}
export type CommandId = keyof ReturnType<typeof useCommands>

/** A janela de uma análise; nenhuma quando ela é o próprio desenho ou uma parte do relatório. */
export function dialogOf(key: Key): DialogId | null {
  const id = key.slice(key.indexOf(':') + 1)
  if (key.startsWith('data:')) return { id: 'data-analysis', analysis: id as DataAnalysisId }
  if (id === 'bootstrap' || id === 'predict' || id === 'sample') return { id }
  return analysisIds.includes(id as AnalysisId) ? { id: 'analysis', analysis: id as AnalysisId } : null
}
export function openAnalysis(key: Key): void {
  const [kind, id] = key.split(':')
  useUi.getState().set({ dialog: kind === 'data' ? { id: 'data-analysis', analysis: id as DataAnalysisId } : { id: 'analysis', analysis: id as AnalysisId } })
}
