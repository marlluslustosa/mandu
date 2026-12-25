/**
 * Textos curtos guardados no navegador. Com os cookies bloqueados, só encostar em
 * `localStorage` já lança erro; com o espaço cheio, gravar lança. Nos dois casos a
 * ferramenta segue sem guardar, em vez de parar.
 */
const store = (open: () => Storage | undefined) => ({
  get(key: string): string | null {
    try {
      return open()?.getItem(key) ?? null
    } catch {
      return null
    }
  },
  /** Falso se o navegador não deixou ou se não coube. */
  set(key: string, value: string): boolean {
    try {
      const s = open()
      s?.setItem(key, value)
      return !!s
    } catch {
      return false
    }
  },
  drop(key: string): void {
    try {
      open()?.removeItem(key)
    } catch {
      // Sem acesso, não há o que apagar.
    }
  },
  keys(): string[] {
    try {
      return Object.keys(open() ?? {})
    } catch {
      return []
    }
  },
})
/** Fica no navegador, para todas as abas. */
export const localStore = store(() => globalThis.localStorage)
/** Fica só nesta aba, inclusive depois de recarregar. */
export const sessionStore = store(() => globalThis.sessionStorage)
