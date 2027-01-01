import { create } from 'zustand'
import type { T } from '../i18n.ts'
import { localStore } from '../state/browserStore.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'

/**
 * A cara da ferramenta: cores e lugar dos menus. As funções, os cálculos e os
 * resultados são os mesmos em todas. As cores ficam em `looks.css`.
 */
export const lookIds = ['mandu', 'sheet', 'diagram', 'command', 'rstudio'] as const
export type Look = (typeof lookIds)[number]

/** O RStudio-like é uma tela inteira por cima; fora dela, os menus e as cores são os originais. */
export type Frame = Exclude<Look, 'rstudio'>
export const frameOf = (look: Look): Frame => (look === 'rstudio' ? 'mandu' : look)

/** “-like” diz que lembra, sem ser: o aviso acompanha a escolha. */
export const looksNotice = (t: T) => t('SPSS, SmartPLS, Stata e RStudio são marcas de seus titulares. O Mandu não tem vínculo com eles: só as cores e a disposição das telas lembram esses programas.', 'SPSS, SmartPLS, Stata and RStudio are trademarks of their owners. Mandu is not affiliated with them: only the colors and the layout of the screens resemble those programs.')

export const describeLook = (look: Look, t: T): { name: string; about: string } => ({
  mandu: { name: t('Mandu', 'Mandu'), about: t('A aparência original', 'The original appearance') },
  sheet: { name: 'SPSS-like', about: t('Menus Dados, Transformar e Analisar, com as telas em abas embaixo', 'Data, Transform and Analyze menus, with the screens in tabs at the bottom') },
  diagram: { name: 'SmartPLS-like', about: t('Botões grandes em cima, círculos azuis e indicadores amarelos', 'Large buttons at the top, blue circles and yellow indicators') },
  command: { name: 'Stata-like', about: t('Linha de comando embaixo, histórico à esquerda e variáveis à direita: regress, ttest e outros funcionam', 'Command line at the bottom, history on the left and variables on the right: regress, ttest and others work') },
  rstudio: { name: 'RStudio-like', about: t('Script, console, ambiente e gráficos: exemplos e dados abrem com o código em R já escrito, para executar', 'Script, console, environment and plots: examples and data open with the R code already written, to run') },
})[look]

/** Na planilha, a tela de dados começa pelos valores. */
export const firstTab = (look: Look) => (look === 'sheet' ? 'rows' as const : 'stats' as const)

const KEY = 'plsweb.look'
const isLook = (v: unknown): v is Look => lookIds.includes(v as Look)
const saved = localStore.get(KEY)

const paint = (look: Look) => {
  if (typeof document !== 'undefined') document.documentElement.dataset.look = look
}

export const useLook = create<{ look: Look; setLook(l: Look): void }>((set) => ({
  look: isLook(saved) ? saved : 'mandu',
  setLook: (look) => {
    const before = useLook.getState().look
    localStore.set(KEY, look)
    paint(look)
    if ((look === 'sheet') !== (before === 'sheet')) useUi.getState().set({ dataTab: firstTab(look) })
    set({ look })
    // Com um projeto aberto, a troca já mostra a tela.
    if (look === 'rstudio' && useProject.getState().project) useUi.getState().set({ studio: true, dialog: null })
  },
}))
/** Antes da primeira tela, para ela não piscar com as cores de outra aparência. */
export const paintLook = () => paint(useLook.getState().look)
