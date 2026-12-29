import { create } from 'zustand'
import type { T } from '../i18n.ts'
import { localStore } from '../state/browserStore.ts'
import { useUi } from '../state/ui.ts'

/**
 * A cara da ferramenta: cores e lugar dos menus. As funções, os cálculos e os
 * resultados são os mesmos em todas. As cores ficam em `looks.css`.
 */
export const lookIds = ['mandu', 'sheet', 'diagram'] as const
export type Look = (typeof lookIds)[number]

/** “-like” diz que lembra, sem ser: o aviso acompanha a escolha. */
export const looksNotice = (t: T) => t('SPSS e SmartPLS são marcas de seus titulares. O Mandu não tem vínculo com eles: só as cores e o lugar dos menus lembram esses programas.', 'SPSS and SmartPLS are trademarks of their owners. Mandu is not affiliated with them: only the colors and the place of the menus resemble those programs.')

export const describeLook = (look: Look, t: T): { name: string; about: string } => ({
  mandu: { name: t('Mandu', 'Mandu'), about: t('A aparência original', 'The original appearance') },
  sheet: { name: 'SPSS-like', about: t('Menus Dados, Transformar e Analisar, com as telas em abas embaixo', 'Data, Transform and Analyze menus, with the screens in tabs at the bottom') },
  diagram: { name: 'SmartPLS-like', about: t('Botões grandes em cima, círculos azuis e indicadores amarelos', 'Large buttons at the top, blue circles and yellow indicators') },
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
  },
}))
/** Antes da primeira tela, para ela não piscar com as cores de outra aparência. */
export const paintLook = () => paint(useLook.getState().look)
