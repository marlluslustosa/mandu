/** Tratamento de texto do chat: tudo em minúsculas, sem acento, com os símbolos por extenso. */

const swaps: [RegExp, string][] = [
  [/[²]/g, '2'], [/ρ/g, ' rho '], [/α/g, ' alfa '], [/β/g, ' beta '], [/χ2?/g, ' qui quadrado '], [/η/g, ' eta '],
]
const joins: [RegExp, string][] = [
  // Números: 0,72 vira 0.72; 10.000 vira 10000.
  [/(\d),(\d)/g, '$1.$2'], [/\b([1-9]\d{0,2})\.(\d{3})(?!\d)/g, '$1$2'],
  [/[-_/'’‘`]/g, ' '], [/(^|[^\d])\.(\d)/g, '$10.$2'], [/\.(?!\d)/g, ' '], [/[^a-z0-9.<>=%+ ]/g, ' '], [/ +/g, ' '],
  [/\b([rqf]) ?(2|quadrado|ao quadrado|square[d]?|sq)\b/g, '$12'],
  [/\bq2 ?pred(ict|icao)?\b/g, 'q2predict'], [/\br2 (aj|ajust|adj)\b/g, 'r2 ajustado'],
  [/\b(p valor|p valores|valores p|valores de p|pvalor|p value|p values|pvalue|pvalues|valor de p|p valeu)\b/g, 'valor p'],
  [/\b(t valor|t value|t values|valor de t|valores t)\b/g, 'valor t'],
  [/\brho ([ac])\b/g, 'rho$1'], [/\bht ?mt\b/g, 'htmt'], [/\bi ?2\b/g, 'i2'], [/\bbf ?(10|01)\b/g, 'bf$1'],
  [/\b(vc|vcs)\b/g, 'voce'], [/\b(pra|pro|pras|pros)\b/g, 'para'], [/\b(ta|tao|tah)\b/g, 'esta'], [/\b(eh)\b/g, 'e'], [/\bq\b/g, 'que'], [/\b(oq|o q)\b/g, 'o que'], [/\bpq\b/g, 'por que'], [/\bporque\b/g, 'por que'], [/\bn (e|esta|deu|sei|consigo|tenho|passou)\b/g, 'nao $1'], [/\bto\b/g, 'to'],
  [/\bwhat s\b/g, 'what is'], [/\bwhats\b/g, 'what is'], [/\bdon t\b/g, 'do not'], [/\bdidn t\b/g, 'did not'], [/\bdoesn t\b/g, 'does not'], [/\bisn t\b/g, 'is not'], [/\bcan t\b/g, 'cannot'], [/\bwon t\b/g, 'will not'],
]
export function normalize(text: string): string {
  // “Valor E” é uma medida; “qual valor é bom”, não. Só o acento e o que vem antes as separam.
  let s = text.replace(/(\b(?:qual|que|cada|um)\s+)?\bvalor[- ]e(?=\s*$|\s*[?.,;]|\s+(?:de \d|é |e |para |alto|baixo))/gi, (all: string, before?: string) => (before ? all : 'evalue'))
  for (const [a, b] of swaps) s = s.replace(a, b)
  s = ` ${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()} `
  for (const [a, b] of joins) s = s.replace(a, b)
  return s.trim()
}

/** Tira o plural. Vale para os dois lados da comparação, então não precisa ser a forma do dicionário. */
export function stem(w: string): string {
  if (w.length < 4 || /\d/.test(w)) return w
  return w
    .replace(/(oes|aes|aos)$/, 'ao')
    .replace(/ais$/, 'al').replace(/eis$/, 'el').replace(/ns$/, 'm')
    .replace(/ies$/, 'y').replace(/([^s])s$/, '$1')
}
export const tokens = (normal: string): string[] => normal.split(' ').filter(Boolean)

/** Letras trocadas, a mais ou a menos, até `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let two: number[] = []
  let one = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const now = [i]
    for (let j = 1; j <= b.length; j++) {
      now[j] = Math.min(one[j] + 1, now[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) now[j] = Math.min(now[j], two[j - 2] + 1)
    }
    if (Math.min(...now) > max) return max + 1
    two = one
    one = now
  }
  return one[b.length]
}
