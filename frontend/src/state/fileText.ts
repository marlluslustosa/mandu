/**
 * JSON não tem infinito nem “não calculável”: os dois viram vazio, e vazio conta
 * como zero em uma comparação. No arquivo eles levam uma marca que ninguém digita,
 * para o projeto reaberto dizer o mesmo que dizia ao ser salvo.
 */
const MARK = '\u0001'
const LOST = ['NaN', 'Infinity', '-Infinity']
export const toFile = (v: unknown): string => JSON.stringify(v, (_, x: unknown) => (typeof x === 'number' && !Number.isFinite(x) ? MARK + String(x) : x))
export const fromFile = (text: string): unknown => JSON.parse(text, (_, x: unknown) => (typeof x === 'string' && x[0] === MARK && LOST.includes(x.slice(1)) ? Number(x.slice(1)) : x))
