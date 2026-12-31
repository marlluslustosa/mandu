import { useDeferredValue, useMemo } from 'react'
import { useT } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { FreeChart } from '../report/FreeChart.tsx'
import { ShapeChart } from '../report/ShapeChart.tsx'
import { chart, colorsOf, PALETTES, type ChartOptions, type Palette } from '../stats/chart.ts'
import { chartSection } from '../stats/chart.report.ts'
import { gather } from '../stats/columns.ts'
import type { DataOptions } from '../stats/types.ts'
import { wholeCounts } from '../stats/weights.ts'

/** O gráfico como vai sair, refeito a cada escolha. */
export function ChartPreview({ dataset, options }: { dataset: Dataset; options: DataOptions }) {
  const { t } = useT()
  const later = useDeferredValue(options)
  const section = useMemo(() => {
    try {
      const { variables, data, more } = gather(dataset, later)
      const r = chart.finish(null as never, data, { ...later, ...more, variables } as never)
      return chartSection(more.w ? wholeCounts(r) : r, t)
    } catch {
      return null
    }
  }, [dataset, later, t])
  if (!section) return <p className="notice" aria-live="polite">{t('Com estas colunas não sobra o que desenhar. Troque uma delas.', 'With these columns there is nothing left to draw. Change one of them.')}</p>
  return (
    <div className="chart-preview">
      {section.shapes ? <ShapeChart list={section.shapes} fixed /> : null}
      {section.charts?.map((p) => <FreeChart key={p.title} plot={p} />)}
    </div>
  )
}

/** Paleta e cor principal, com as cores à vista. */
export function Colors({ options, onChange }: { options: DataOptions; onChange(o: DataOptions): void }) {
  const { t } = useT()
  const o = options as ChartOptions
  const names: Record<Palette, string> = { mandu: t('Padrão', 'Default'), vivid: t('Viva', 'Vivid'), safe: t('Para daltônicos', 'Colorblind-safe'), gray: t('Tons de cinza', 'Grayscale') }
  return (
    <fieldset className="field palettes"><legend>{t('Cores', 'Colors')}</legend>
      <div className="palette-list">
        {(Object.keys(PALETTES) as Palette[]).map((p) => (
          <label key={p}><input type="radio" name="palette" checked={o.palette === p} onChange={() => onChange({ ...o, palette: p, color: '' })} />
            <span className="swatches" aria-hidden="true">{PALETTES[p].map((c) => <i key={c} style={{ background: c }} />)}</span>{names[p]}
          </label>
        ))}
      </div>
      <label className="main-color"><input type="color" value={colorsOf(o)[0]} onChange={(e) => onChange({ ...o, color: e.target.value })} />{t('Cor principal', 'Main color')}</label>
    </fieldset>
  )
}
