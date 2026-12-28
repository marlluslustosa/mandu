import { formatNumber, useT } from '../i18n.ts'
import type { Example } from '../data/examples.ts'
import type { Results } from '../state/analysis.ts'
import { useResults } from '../state/analysis.ts'

export interface Compared { name: string; source: number; here: number | null; same: boolean }

/** Cada coeficiente publicado ao lado do calculado aqui. Vazio se o modelo aberto não é o da fonte. */
export function comparePublished(e: Example, { input, estimate }: Pick<Results, 'input' | 'estimate'>, lang: 'pt' | 'en'): Compared[] {
  if (!e.published || !input || !estimate) return []
  const digits = e.published.digits ?? 3
  // Um termo de moderação aparece como «preditor × moderador».
  const face = (id: string, l: 'pt' | 'en') => id.split('×').map((k) => e.labels?.[k]?.[l] ?? k).join(' × ')
  const at = (id: string) => estimate.ids.findIndex((k) => [face(id, 'pt'), face(id, 'en')].includes(input.label[k]))
  const list = e.published.paths.map(([from, to, source]) => {
    const [a, b] = [at(from), at(to)]
    const here = a < 0 || b < 0 ? null : estimate.paths[a][b]
    // Meia unidade da última casa publicada, com folga para o próprio arredondamento da fonte.
    return { name: `${face(from, lang)} → ${face(to, lang)}`, source, here, same: here !== null && Math.abs(here - source) <= 0.6 * 10 ** -digits }
  })
  return list.some((c) => c.here !== null) ? list : []
}

export function Published({ example }: { example: Example }) {
  const { t, x, lang } = useT()
  const results = useResults()
  const list = comparePublished(example, results, lang)
  if (!list.length) return null
  const same = list.filter((c) => c.same).length
  const digits = example.published!.digits ?? 3
  return (
    <details className="published">
      <summary>{t(`Comparar com o artigo: ${same} de ${list.length} coeficientes iguais`, `Compare with the article: ${same} of ${list.length} coefficients match`)}</summary>
      <div className="table-scroll">
        <table>
          <thead><tr><th scope="col">{t('Efeito', 'Effect')}</th><th scope="col">{t('No artigo', 'In the article')}</th><th scope="col">{t('Aqui', 'Here')}</th></tr></thead>
          <tbody>{list.map((c) => <tr key={c.name}><th scope="row">{c.name}</th><td>{formatNumber(c.source, lang, digits)}</td><td>{formatNumber(c.here, lang, 3)}</td></tr>)}</tbody>
        </table>
      </div>
      <p><a href={example.link} target="_blank" rel="noreferrer">{t('Ver o artigo', 'See the article')}</a> · {x(example.published!.table)}</p>
    </details>
  )
}
