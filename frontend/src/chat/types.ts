import type { Key } from '../data/recipes.ts'
import type { Call, RefKey } from '../report/references.ts'
import type { DialogId } from '../state/ui.ts'

/** Texto em português e em inglês. */
export type P = [pt: string, en: string]

/** O que a pessoa quer saber sobre um assunto. */
export const intents = ['oque', 'corte', 'ler', 'meu', 'melhorar', 'fazer', 'relatar', 'quando', 'fonte'] as const
export type Intent = (typeof intents)[number]

/** Para onde o botão da resposta leva. */
export type Go =
  | { dialog: DialogId }
  | { section: string }
  | { view: 'data' | 'model' | 'report' }
  | { run: Key }
  | { act: 'calculate' | 'home' | 'tutorial' | 'language' | 'undo' | 'arrange' | 'save' | 'studio' }

/**
 * Uma ficha: um assunto e as respostas escritas para cada intenção. Os números
 * do projeto entram na hora, tirados do relatório; aqui só há texto conferido.
 */
export interface Card extends Partial<Record<Exclude<Intent, 'meu' | 'fonte'>, P>> {
  name: P
  /** Como as pessoas chamam o assunto, sem acento e em minúsculas. */
  words: [pt: string[], en: string[]]
  /** Quem propôs. */
  by?: RefKey[]
  /** De onde vem o limite. */
  limit?: Call[]
  /** Análise da ferramenta: dá o caminho dos menus e o botão. */
  run?: Key
  go?: Go
  /** Parte do relatório com os números deste assunto. */
  section?: string
  /** Leitura de um valor citado na pergunta: vale a primeira faixa com `valor < limite`. */
  bands?: [below: number, says: P][]
  /** Resposta única: qualquer intenção recebe a mesma. */
  only?: P
  /** Assuntos vizinhos, oferecidos depois da resposta. */
  near?: string[]
}
