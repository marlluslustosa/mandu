import { create } from 'zustand'
import { translator, type Lang } from '../i18n.ts'
import { localStore } from '../state/browserStore.ts'
import type { Button, Reply } from './answer.ts'
import { cards } from './cards.ts'
import { deep } from './deep.ts'
import type { P } from './types.ts'

/** De onde a pessoa vem: da qualitativa, das duas ou de nenhuma delas em especial. */
export type Who = 'quali' | 'both' | 'quant'
const KEY = 'mandu-quem'
const saved = localStore.get(KEY)
/** A escolha fica só neste navegador e muda quais exemplos aparecem nas explicações. */
export const useWho = create<{ who: Who | null; choose(who: Who): void }>((set) => ({
  who: saved === 'quali' || saved === 'both' || saved === 'quant' ? saved : null,
  choose: (who) => { localStore.set(KEY, who); set({ who }) },
}))
export const withThemes = (who?: Who | null) => who === 'quali' || who === 'both'

/** O mesmo tema, a evasão na universidade, estudado dos dois jeitos. */
export interface Versus { heads: [string, string]; rows: [aspect: string, quali: string, quant: string][] }
const rows: [P, P, P][] = [
  [['Pergunta', 'Question'], ['Como os alunos vivem a decisão de sair?', 'How do students live the decision to leave?'], ['O apoio dos professores reduz a vontade de sair?', 'Does support from teachers reduce the wish to leave?']],
  [['Objetivo mais comum', 'Most common goal'], ['Entender sentidos e gerar hipóteses novas', 'Understand meanings and generate new hypotheses'], ['Testar hipóteses, muitas delas vindas de estudos qualitativos', 'Test hypotheses, many of them from qualitative studies']],
  [['Quem participa', 'Who takes part'], ['Poucas pessoas, escolhidas pelo que podem contar', 'Few people, chosen for what they can tell'], ['Muitas pessoas, para falar de um grupo maior', 'Many people, to speak of a larger group']],
  [['Material', 'Material'], ['Falas, observações e documentos', 'Statements, observations and documents'], ['Respostas em números ou categorias', 'Answers in numbers or categories']],
  [['Resultado', 'Result'], ['“O que pesa é se sentir só”', '“What weighs is feeling alone”'], ['“Quem tem mais apoio pensa menos em sair”', '“Those with more support think less about leaving”']],
  [['Uma ajuda a outra', 'Each helps the other'], ['Descobre a solidão como motivo', 'Finds loneliness as a reason'], ['Mede em quantas pessoas ela aparece e com que força', 'Measures in how many people it appears and how strongly']],
]
export function versusOf(lang: Lang): Versus {
  const at = lang === 'pt' ? 0 : 1
  return { heads: [['Qualitativa', 'Quantitativa'], ['Qualitative', 'Quantitative']][at] as [string, string], rows: rows.map((r) => r.map((p) => p[at]) as [string, string, string]) }
}

/** Por onde cada pessoa costuma começar. */
const paths: Record<Who, string[]> = {
  quali: ['entrevistas', 'analogias', 'codigos', 'misto', 'lerartigo', 'qualteste', 'estatistica'],
  both: ['misto', 'codigos', 'kappa', 'qualteste', 'analogias', 'estatistica', 'lerartigo'],
  quant: ['qualteste', 'estatistica', 'importar', 'guiada'],
}
const short: Record<string, P> = { qualteste: ['Que análise eu faço?', 'Which analysis should I do?'], importar: ['Como trago meus dados?', 'How do I bring my data?'], guiada: ['Por onde começo?', 'Where do I start?'] }
export const openers = (who: Who, lang: Lang, seen: ReadonlySet<string>, most = 5): Button[] =>
  paths[who].filter((id) => !seen.has(`${id}:oque`)).slice(0, most).map((id) => ({ label: (short[id] ?? deep[id]?.ask ?? cards[id].name)[lang === 'pt' ? 0 : 1], ask: { topic: id, intent: 'oque' } }))

/** "Você é um pesquisador qualitativo?": as três respostas. */
export const askWho = (lang: Lang): Button[] => {
  const t = translator(lang)
  return [{ label: t('Sim', 'Yes'), who: 'quali' }, { label: t('Uso os dois métodos', 'I use both methods'), who: 'both' }, { label: t('Não', 'No'), who: 'quant' }]
}
/** Ligar ou desligar os exemplos de entrevistas, a qualquer momento. */
export function switchWho(who: Who | null | undefined, lang: Lang): Button {
  const t = translator(lang)
  return withThemes(who) ? { label: t('Parar com exemplos de entrevistas', 'Stop the interview examples'), who: 'quant' } : { label: t('Quero exemplos de entrevistas', 'I want interview examples'), who: 'quali' }
}
/** O que o Mandu diz quando a pessoa conta de onde vem. */
export function welcome(who: Who, before: Who | null, lang: Lang, seen: ReadonlySet<string>): Reply {
  const t = translator(lang)
  const buttons = openers(who, lang, seen)
  if (who === 'quant') return { text: [withThemes(before) ? t('Certo, sem exemplos de entrevistas. Você pode voltar atrás em “Outros assuntos”.', 'All right, no interview examples. You can change your mind in “Other subjects”.') : t('Certo. Por onde quer começar?', 'All right. Where would you like to start?')], buttons }
  const swap = t('Você pode mudar isso em “Outros assuntos”.', 'You can change this in “Other subjects”.')
  if (who === 'both') return { text: [t('Ótimo: então as explicações vão trazer também exemplos de entrevistas e temas.', 'Great: then the explanations will also bring examples of interviews and themes.') + ` ${swap}`, t('O que você quer fazer?', 'What do you want to do?')], buttons }
  return {
    text: [t('Que bom ter você aqui. O Mandu é quantitativo, mas vou explicar com exemplos de entrevistas e temas.', 'Good to have you here. Mandu is quantitative, but I will explain with examples of interviews and themes.') + ` ${swap}`, t('Comece por esta comparação: o mesmo tema, a evasão na universidade, dos dois jeitos. É um ponto de partida: a qualitativa também vale por si, e a quantitativa também explora.', 'Start with this comparison: the same subject, dropping out of university, in both ways. It is a starting point: qualitative research also stands on its own, and quantitative research also explores.')],
    versus: versusOf(lang), buttons,
  }
}
