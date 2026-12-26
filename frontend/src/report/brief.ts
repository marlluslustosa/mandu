/** Acima disto, o nome da coluna é uma pergunta inteira, como nas planilhas do Google Forms. */
export const LONG_NAME = 40

/** Nome que cabe em um desenho. Em “pergunta [item]”, do Google Forms, o que distingue é o item. */
export function brief(s: string, most: number): string {
  if (s.length <= most) return s
  const parts = s.split(/( → | × | – )/)
  if (parts.length > 1) {
    const names = (parts.length + 1) / 2
    const room = Math.max(6, Math.floor((most - 3 * (names - 1)) / names))
    return parts.map((p, i) => (i % 2 ? p : brief(p, room))).join('')
  }
  const own = /\[([^[\]]+)\]\s*$/.exec(s)?.[1] ?? s
  return own.length > most ? `${own.slice(0, most - 1).trimEnd()}…` : own
}
