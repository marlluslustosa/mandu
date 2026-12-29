import { renderToStaticMarkup } from 'react-dom/server'
import { formatNumber, useT, type Lang } from '../i18n.ts'
import { ink, line, muted, sans } from '../ui/palette.ts'
import { brief } from './brief.ts'
import { ChartFrame } from './ChartFrame.tsx'
import type { TreePlot } from './types.ts'

const TINTS = ['#dbeaec', '#fae5cb', '#e4dcef', '#dcead6', '#f6dcd9', '#e6e6e6']
const [BOX, HIGH, STEP, GAP] = [112, 46, 100, 8]
const [ROW, LEFT, SPAN] = [20, 86, 430]
type Placed = { x: number; y: number }

/** De cima para baixo: cada ponta ocupa uma coluna, e cada pergunta fica no meio das suas respostas. */
function decision(p: Extract<TreePlot, { kind: 'rules' }>): { at: Placed[]; W: number; H: number } {
  const at: Placed[] = p.nodes.map(() => ({ x: 0, y: 0 }))
  let [leaf, deep] = [0, 0]
  const walk = (i: number, depth: number): number => {
    deep = Math.max(deep, depth)
    const kids = p.nodes[i].kids
    const x = kids ? (walk(kids[0], depth + 1) + walk(kids[1], depth + 1)) / 2 : GAP + BOX / 2 + leaf++ * (BOX + GAP)
    at[i] = { x, y: 8 + depth * STEP }
    return x
  }
  walk(0, 0)
  return { at, W: Math.max(320, leaf * (BOX + GAP) + GAP), H: deep * STEP + HIGH + 18 }
}
function Decision({ plot, lang }: { plot: Extract<TreePlot, { kind: 'rules' }>; lang: Lang }) {
  const { at } = decision(plot)
  const [yes, no] = lang === 'pt' ? ['sim', 'não'] : ['yes', 'no']
  return (
    <>
      {plot.nodes.map((n, i) => n.kids?.map((k, side) => (
        <g key={`${i}-${k}`}>
          <path d={`M${at[i].x} ${at[i].y + HIGH + 18}V${at[i].y + HIGH + 30}H${at[k].x}V${at[k].y}`} fill="none" stroke={line} strokeWidth="1.3" />
          <text x={at[k].x + (side ? -6 : 6)} y={at[k].y - 9} textAnchor={side ? 'end' : 'start'} fontSize="11" fill={muted}>{side ? no : yes}</text>
        </g>
      )))}
      {plot.nodes.map((n, i) => (
        <g key={i}>
          <rect x={at[i].x - BOX / 2} y={at[i].y} width={BOX} height={HIGH} rx={5} fill={TINTS[n.tint % TINTS.length]} stroke={ink} strokeWidth={n.kids ? 0.7 : 1.5} />
          <text x={at[i].x} y={at[i].y + 19} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={ink}>{brief(n.label, 20)}<title>{n.label}</title></text>
          <text x={at[i].x} y={at[i].y + 36} textAnchor="middle" fontSize="11" fill={ink}>{n.detail}</text>
          {n.ask ? <text x={at[i].x} y={at[i].y + HIGH + 14} textAnchor="middle" fontSize="11.5" fill={ink} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{brief(n.ask, 34)}<title>{n.ask}</title></text> : null}
        </g>
      ))}
    </>
  )
}

/** Deitada: as folhas à esquerda, as junções para a direita na distância em que acontecem. */
function joining(p: Extract<TreePlot, { kind: 'joins' }>): { rows: number[]; W: number; H: number } {
  const order: number[] = []
  const walk = (v: number) => { if (v >= 0) order.push(v); else { const m = p.merges[-1 - v]; walk(m.a); walk(m.b) } }
  walk(-p.merges.length)
  const rows = p.leaves.map(() => 0)
  order.forEach((leaf, i) => { rows[leaf] = i })
  return { rows, W: LEFT + SPAN + 24, H: p.leaves.length * ROW + 56 }
}
function Joins({ plot, lang }: { plot: Extract<TreePlot, { kind: 'joins' }>; lang: Lang }) {
  const { rows, H } = joining(plot)
  const top = plot.merges.at(-1)!.height || 1
  const X = (h: number) => LEFT + (h / top) * SPAN
  const spots: Placed[] = []
  const spot = (v: number): Placed => (v >= 0 ? { x: LEFT, y: 14 + rows[v] * ROW } : spots[-1 - v])
  const paths = plot.merges.map((m) => {
    const [a, b] = [spot(m.a), spot(m.b)]
    spots.push({ x: X(m.height), y: (a.y + b.y) / 2 })
    return `M${a.x} ${a.y}H${X(m.height)}V${b.y}H${b.x}`
  })
  const base = H - 42
  return (
    <>
      {plot.leaves.map((n, i) => <text key={i} x={LEFT - 6} y={14 + rows[i] * ROW + 4} textAnchor="end" fontSize="11" fill={ink}>{n}</text>)}
      {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={ink} strokeWidth="1.3" strokeOpacity={plot.merges[i].height > plot.cut ? 1 : 0.55} />)}
      <line x1={X(plot.cut)} x2={X(plot.cut)} y1={4} y2={base} stroke="#b3362b" strokeDasharray="5 4" strokeWidth="1.4" />
      <line x1={LEFT} x2={LEFT + SPAN} y1={base} y2={base} stroke={line} />
      {[0, 0.5, 1].map((s) => <text key={s} x={LEFT + s * SPAN} y={base + 14} textAnchor="middle" fontSize="11" fill={muted}>{formatNumber(s * top, lang, 1)}</text>)}
      <text x={LEFT + SPAN / 2} y={base + 32} textAnchor="middle" fontSize="12" fill={ink}>{plot.unit}</text>
    </>
  )
}
const sizeOf = (p: TreePlot): [number, number] => { const { W, H } = p.kind === 'rules' ? decision(p) : joining(p); return [W, H] }
const Drawing = ({ plot, lang }: { plot: TreePlot; lang: Lang }) => (plot.kind === 'rules' ? <Decision plot={plot} lang={lang} /> : <Joins plot={plot} lang={lang} />)

export function TreeChart({ plot }: { plot: TreePlot }) {
  const { lang } = useT()
  const [W, H] = sizeOf(plot)
  return (
    <ChartFrame title={plot.title} size={[W, H]} picture={() => treeSvg(plot, lang)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={plot.kind === 'rules' ? `${plot.title}. ${plot.nodes.map((n) => [n.label, n.detail, n.ask].filter(Boolean).join(', ')).join('; ')}` : plot.title} fontFamily={sans}><Drawing plot={plot} lang={lang} /></svg>
    </ChartFrame>
  )
}
export function treeSvg(plot: TreePlot, lang: Lang): { svg: string; width: number; height: number } {
  const [width, height] = sizeOf(plot)
  return {
    svg: renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} fontFamily={sans}><rect width={width} height={height} fill="#ffffff" /><Drawing plot={plot} lang={lang} /></svg>),
    width, height,
  }
}
