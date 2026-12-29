import { renderToStaticMarkup } from 'react-dom/server'
import { formatNumber, useT, type Lang } from '../i18n.ts'
import { ink, line, muted, reflective, sans } from '../ui/palette.ts'
import { brief } from './brief.ts'
import { ChartFrame } from './ChartFrame.tsx'
import type { BarPlot } from './types.ts'

const W = 560
const ROW = 24
const TOP = 22
const COLOR = { ok: reflective.stroke, warn: '#c98a1b', bad: '#b3362b' }
const LINE = 34
/** Nome em até três linhas, partido entre palavras. */
const lines = (s: string): string[] => {
  const out: string[] = []
  for (const w of brief(s, 3 * LINE).split(' ')) {
    const last = out.at(-1)
    if (last !== undefined && `${last} ${w}`.length <= LINE) out[out.length - 1] = `${last} ${w}`
    else out.push(w.length > LINE ? `${w.slice(0, LINE - 1)}…` : w)
  }
  return out.length > 3 ? [...out.slice(0, 2), `${out[2].slice(0, LINE - 1)}…`] : out
}
const tall = (p: BarPlot) => Math.max(ROW, 10 + 13 * Math.max(...p.rows.map((r) => lines(r.name).length)))

/** Barras, ou pontos com o intervalo quando ele existe. Tela e exportações usam o mesmo desenho. */
export function Bars({ plot, lang }: { plot: BarPlot; lang: Lang }) {
  // Maiúsculas ocupam mais: nomes como QUAL → COMP saíam cortados na imagem.
  const wide = (s: string) => [...s].reduce((n, c) => n + (/[\p{Lu}→×]/u.test(c) ? 9.2 : 6.8), 0)
  const left = Math.min(250, Math.max(...plot.rows.flatMap((r) => lines(r.name).map(wide))) + 14)
  const row = tall(plot)
  const all = [0, ...plot.rows.flatMap((r) => [r.v, r.low ?? r.v, r.high ?? r.v]), ...(plot.limit === undefined ? [] : [plot.limit])]
  const [lo, hi] = [Math.min(...all), Math.max(...all)]
  const room = 52
  const px = (v: number) => left + ((v - lo) / (hi - lo || 1)) * (W - left - room) + (lo < 0 ? 8 : 0)
  const H = height(plot)
  const dots = plot.rows.some((r) => r.low !== undefined)
  return (
    <>
      <line x1={px(0)} x2={px(0)} y1={TOP - 4} y2={H - 6} stroke={dots ? muted : line} strokeWidth={dots ? 1.4 : 1} />
      {plot.limit === undefined ? null : (
        <g><line x1={px(plot.limit)} x2={px(plot.limit)} y1={TOP - 4} y2={H - 6} stroke={ink} strokeDasharray="4 3" /><text x={px(plot.limit)} y={12} textAnchor="middle" fontSize="11" fill={ink}>{plot.limitName}</text></g>
      )}
      {plot.rows.map((r, i) => {
        const y = TOP + i * row + row / 2
        const name = lines(r.name)
        const color = COLOR[r.status ?? 'ok']
        const end = Math.max(px(0), px(r.high ?? r.v), px(r.v))
        return (
          <g key={i}>
            {name.map((s, k) => <text key={k} x={left - 8} y={y + 4 + (k - (name.length - 1) / 2) * 13} textAnchor="end" fontSize="12" fill={ink}>{s}<title>{r.name}</title></text>)}
            {dots ? (
              <g stroke={color} fill={color}><line x1={px(r.low ?? r.v)} x2={px(r.high ?? r.v)} y1={y} y2={y} strokeWidth="2" /><circle cx={px(r.v)} cy={y} r="4.5" /></g>
            ) : <rect x={Math.min(px(0), px(r.v))} y={y - 7} width={Math.abs(px(r.v) - px(0))} height={14} rx={2} fill={color} />}
            <text x={end + 7} y={y + 4} fontSize="11.5" fill={muted}>{formatNumber(r.v, lang, plot.digits ?? 3)}</text>
          </g>
        )
      })}
    </>
  )
}
const height = (p: BarPlot) => TOP + p.rows.length * tall(p) + 8

export function BarChart({ plot }: { plot: BarPlot }) {
  const { lang } = useT()
  const H = height(plot)
  return (
    <ChartFrame title={plot.title} size={[W, H]} picture={() => barSvg(plot, lang)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${plot.title}. ${plot.rows.map((r) => `${r.name}: ${formatNumber(r.v, lang, plot.digits ?? 3)}`).join('; ')}`} fontFamily={sans}><Bars plot={plot} lang={lang} /></svg>
    </ChartFrame>
  )
}
export function barSvg(plot: BarPlot, lang: Lang): { svg: string; width: number; height: number } {
  const H = height(plot)
  return {
    svg: renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={sans}><rect width={W} height={H} fill="#ffffff" /><Bars plot={plot} lang={lang} /></svg>),
    width: W, height: H,
  }
}
