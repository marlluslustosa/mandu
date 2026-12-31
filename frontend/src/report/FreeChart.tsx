import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { formatNumber, useT, type Lang } from '../i18n.ts'
import { ink, line, muted, sans } from '../ui/palette.ts'
import { brief } from './brief.ts'
import { ChartFrame } from './ChartFrame.tsx'
import type { Picture } from './image.ts'
import { digits, ticks } from './scale.ts'
import type { FreePlot } from './types.ts'

const [W, H] = [560, 360]
const DASH = [undefined, '7 4', '2 3', '10 3 2 3', '4 2', '12 5']
/** Um marcador por grupo: a cor não é a única pista. */
const SHAPES: ((r: number) => string)[] = [
  (r) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  (r) => `M0 ${-1.25 * r}L${1.15 * r} ${0.85 * r}H${-1.15 * r}Z`,
  (r) => `M${-0.9 * r} ${-0.9 * r}h${1.8 * r}v${1.8 * r}h${-1.8 * r}Z`,
  (r) => `M0 ${-1.3 * r}L${1.3 * r} 0L0 ${1.3 * r}L${-1.3 * r} 0Z`,
  (r) => `M0 ${1.25 * r}L${1.15 * r} ${-0.85 * r}H${-1.15 * r}Z`,
  (r) => `M${-r} ${-0.35 * r}H${-0.35 * r}V${-r}H${0.35 * r}V${-0.35 * r}H${r}V${0.35 * r}H${0.35 * r}V${r}H${-0.35 * r}V${0.35 * r}H${-r}Z`,
]
const Mark = ({ i, x, y, r, color, faint, tip }: { i: number; x: number; y: number; r: number; color: string; faint?: number; tip?: string }) => (
  <path d={SHAPES[i % SHAPES.length](r)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} fill={color} fillOpacity={faint ?? 1} stroke="#fff" strokeWidth={faint ? 0.4 : 1.2}>{tip ? <title>{tip}</title> : null}</path>
)

const namesOf = (p: FreePlot) => (p.series.length > 1 ? p.series.map((s) => s.name) : [])
/** Os nomes dos grupos em linhas, no alto do desenho, para a imagem salva também os trazer. */
function legendOf(p: FreePlot): { rows: { name: string; i: number; x: number; y: number }[]; height: number } {
  let [x, y] = [8, 14]
  const rows = namesOf(p).map((name, i) => {
    const wide = brief(name, 32).length * 6.8 + 34
    if (x > 8 && x + wide > W) { x = 8; y += 19 }
    const at = { name, i, x, y }
    x += wide
    return at
  })
  return { rows, height: rows.length ? y + 12 : 0 }
}
const slanted = (p: FreePlot) => p.kind !== 'scatter' && !(p.kind === 'line' && p.at) && p.levels!.some((l) => brief(l, 18).length * 6.6 > (W - 90) / p.levels!.length)
const heightOf = (p: FreePlot) => H + legendOf(p).height + (slanted(p) ? 58 : 0)

function Free({ plot: p, lang }: { plot: FreePlot; lang: Lang }) {
  const legend = legendOf(p)
  const tilt = slanted(p)
  const [top, bottom, right] = [legend.height + 14, heightOf(p) - 46 - (tilt ? 58 : 0), W - 20]
  const f = (v: number, d = 2) => formatNumber(v, lang, d)
  const color = (i: number) => p.colors[i % p.colors.length]
  const points = p.kind === 'scatter' ? p.series.flatMap((s) => [...s.points!, ...(s.fit ? [s.fit.from, s.fit.to] : [])]) : []
  const spots = p.kind === 'scatter' ? [] : p.series.flatMap((s) => s.spots!.filter((q) => q !== null))
  const values = p.kind === 'scatter' ? points.map((q) => q[1]) : spots.flatMap((s) => [s.low, s.high])
  // Uma barra começa do zero; ponto e linha podem mostrar só o trecho em que variam.
  let [lo, hi] = [Math.min(...values, ...(p.kind === 'means' ? [0] : [])), Math.max(...values, ...(p.kind === 'means' ? [0] : []))]
  if (hi === lo) { lo -= 1; hi += 1 }
  const air = (hi - lo) * 0.05
  if (lo !== 0 || p.kind !== 'means') lo -= air
  if (hi !== 0 || p.kind !== 'means') hi += air
  const ty = ticks([lo, hi])
  const left = Math.max(...ty.map((v) => f(v, digits(ty)).length)) * 6.6 + 40
  const py = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top)
  const number = p.kind === 'scatter' ? points.map((q) => q[0]) : p.kind === 'line' && p.at ? p.at : null
  const [a, b] = number ? [Math.min(...number), Math.max(...number)] : [0, 1]
  const side = (b - a || 1) * 0.04
  const pn = (v: number) => left + ((v - a + side) / (b - a + 2 * side || 1)) * (right - left)
  const slot = (right - left) / (p.levels?.length ?? 1)
  const at = (k: number) => (number ? pn(p.at![k]) : left + (k + 0.5) * slot)
  const tx = number ? ticks([a, b === a ? a + 1 : b]) : []
  const tip = (s: FreePlot['series'][number], k: number) => { const q = s.spots![k]!; return `${[s.name, p.levels![k]].filter(Boolean).join(', ')}: ${f(q.mean)} (${f(q.low)} – ${f(q.high)}); n = ${f(q.n, 0)}` }
  const many = p.series.length
  const width = Math.min(46, (slot * 0.76) / many)
  return (
    <>
      {legend.rows.map(({ name, i, x, y }) => (
        <g key={i}>
          {p.kind === 'means' ? <rect x={x} y={y - 9} width={14} height={10} rx={2} fill={color(i)} /> : p.kind === 'line' ? <g><line x1={x - 2} x2={x + 18} y1={y - 4} y2={y - 4} stroke={color(i)} strokeWidth="2" strokeDasharray={DASH[i]} /><Mark i={i} x={x + 8} y={y - 4} r={4} color={color(i)} /></g> : <Mark i={i} x={x + 8} y={y - 4} r={4.5} color={color(i)} />}
          <text x={x + 23} y={y} fontSize="12" fill={ink}>{brief(name, 32)}</text>
        </g>
      ))}
      {ty.map((v) => <g key={v}><line x1={left} x2={right} y1={py(v)} y2={py(v)} stroke="#e6eaec" /><text x={left - 8} y={py(v) + 4} textAnchor="end" fontSize="11" fill={muted}>{f(v, digits(ty))}</text></g>)}
      {number ? tx.map((v) => <text key={v} x={pn(v)} y={bottom + 18} textAnchor="middle" fontSize="11" fill={muted}>{f(v, digits(tx))}</text>)
        : p.levels!.map((l, k) => <text key={k} {...(tilt ? { transform: `translate(${at(k) + 4} ${bottom + 14}) rotate(-35)`, textAnchor: 'end' } : { x: at(k), y: bottom + 18, textAnchor: 'middle' })} fontSize="11.5" fill={ink}>{brief(l, 18)}<title>{l}</title></text>)}
      <text x={(left + right) / 2} y={heightOf(p) - 8} textAnchor="middle" fontSize="12" fill={ink}>{brief(p.x, 70)}</text>
      <text transform={`translate(14 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill={ink}>{brief(p.y, 44)}</text>
      {p.kind === 'means' ? p.series.map((s, i) => s.spots!.map((q, k) => {
        if (!q) return null
        const x = at(k) + (i - (many - 1) / 2) * width
        return (
          <g key={`${i}.${k}`}>
            <rect x={x - width / 2 + 1} width={Math.max(1, width - 2)} y={Math.min(py(0), py(q.mean))} height={Math.max(0.5, Math.abs(py(q.mean) - py(0)))} rx={2} fill={color(i)}><title>{tip(s, k)}</title></rect>
            {q.high > q.low ? <path d={`M${x} ${py(q.low)}V${py(q.high)}M${x - 4} ${py(q.low)}h8M${x - 4} ${py(q.high)}h8`} stroke={ink} strokeWidth="1.3" fill="none" /> : null}
          </g>
        )
      })) : null}
      <line x1={left} x2={right} y1={p.kind === 'means' ? py(0) : bottom} y2={p.kind === 'means' ? py(0) : bottom} stroke={line} />
      {p.kind === 'line' ? p.series.map((s, i) => {
        // Séries lado a lado, para as faixas não se cobrirem.
        const x = (k: number) => at(k) + (i - (many - 1) / 2) * Math.min(6, slot * 0.12)
        const own = s.spots!.flatMap((q, k) => (q ? [{ q, k }] : []))
        return (
          <g key={i}>
            <polyline points={own.map(({ q, k }) => `${x(k).toFixed(1)},${py(q.mean).toFixed(1)}`).join(' ')} fill="none" stroke={color(i)} strokeWidth="2" strokeDasharray={DASH[i]} />
            {own.map(({ q, k }) => <g key={k}><line x1={x(k)} x2={x(k)} y1={py(q.low)} y2={py(q.high)} stroke={color(i)} strokeWidth="1.3" /><Mark i={i} x={x(k)} y={py(q.mean)} r={4.5} color={color(i)} tip={tip(s, k)} /></g>)}
          </g>
        )
      }) : null}
      {p.kind === 'scatter' ? p.series.map((s, i) => <g key={i}>{s.points!.map(([x, y], k) => <Mark key={k} i={i} x={pn(x)} y={py(y)} r={points.length > 300 ? 2.6 : 3.8} color={color(i)} faint={points.length > 300 ? 0.45 : 0.7} tip={`${s.name ? `${s.name}: ` : ''}${f(x)}; ${f(y)}`} />)}</g>) : null}
      {p.kind === 'scatter' ? p.series.map((s, i) => (s.fit ? <line key={i} x1={pn(s.fit.from[0])} y1={py(s.fit.from[1])} x2={pn(s.fit.to[0])} y2={py(s.fit.to[1])} stroke={many > 1 ? color(i) : ink} strokeWidth="2" strokeDasharray={DASH[i]} /> : null)) : null}
    </>
  )
}
export const freeSvg = (p: FreePlot, lang: Lang): Picture => {
  const height = heightOf(p)
  return { svg: renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={height} viewBox={`0 0 ${W} ${height}`} fontFamily={sans}><rect width={W} height={height} fill="#ffffff" /><Free plot={p} lang={lang} /></svg>), width: W, height }
}
export function FreeChart({ plot }: { plot: FreePlot }): ReactNode {
  const { lang } = useT()
  const height = heightOf(plot)
  return (
    <ChartFrame title={plot.title} size={[W, height]} picture={() => freeSvg(plot, lang)}>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={plot.title} fontFamily={sans}><Free plot={plot} lang={lang} /></svg>
    </ChartFrame>
  )
}
