import { renderToStaticMarkup } from 'react-dom/server'
import { RotateCcw } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { translator, useT, type Lang } from '../i18n.ts'
import { ink, muted, sans } from '../ui/palette.ts'
import { useProject } from '../state/project.ts'
import { Tip } from '../ui/Tip.tsx'
import { brief } from './brief.ts'
import { ChartFrame } from './ChartFrame.tsx'
import type { GraphPlot } from './types.ts'

const [W, H] = [560, 440]
const PAD = 46
const FILL = ['#cfe6ea', '#fbdcc0', '#ddd3ee', '#d3e8cf', '#f5cfd3', '#fbeeb4', '#d5dce2', '#c9dcf5', '#ecd9c6', '#dff0e4']
const [PLUS, MINUS] = ['#1f6f7d', '#b3362b']
const [SX, SY] = [W - 2 * PAD, H - 2 * PAD - 26]
const inside = (v: number) => Math.round(Math.max(-0.05, Math.min(1.05, v)) * 1e4) / 1e4
const short = (s: string) => s.length <= 6

/** Nós e ligações: a espessura é a força, a cor e o traço são o sinal, o fundo é o grupo. */
export function Graph({ plot, lang, onMove }: { plot: GraphPlot; lang: Lang; /** Sem ele, o desenho é fixo, como nas exportações. */ onMove?: (name: string, to: [number, number], done: boolean) => void }) {
  const t = translator(lang)
  const X = (v: number) => PAD + v * SX
  const Y = (v: number) => PAD + v * SY
  const top = plot.top ?? Math.max(...plot.edges.map((e) => Math.abs(e.v)), 1e-9)
  const R = plot.nodes.length > 25 ? 14 : 18
  const held = useRef<{ name: string; dx: number; dy: number; from: [number, number]; moved: boolean } | null>(null)
  /** Do ponteiro para as unidades do desenho, em qualquer tamanho. */
  const at = (e: PointerEvent<SVGGElement>): [number, number] => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.ownerSVGElement!.getScreenCTM()!.inverse())
    return [(p.x - PAD) / SX, (p.y - PAD) / SY]
  }
  const hold = (n: GraphPlot['nodes'][number]) => {
    if (!onMove) return {}
    const drop = (e: PointerEvent<SVGGElement>) => {
      const h = held.current
      held.current = null
      // Um clique sem arrastar não muda nada.
      if (h?.moved) { const [x, y] = at(e); onMove(h.name, [inside(x - h.dx), inside(y - h.dy)], true) }
    }
    return {
      tabIndex: 0, className: 'node', 'aria-label': t(`${n.name}: arraste, ou use as setas, para mudar de lugar`, `${n.name}: drag, or use the arrow keys, to move`),
      onPointerDown: (e: PointerEvent<SVGGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); const [x, y] = at(e); held.current = { name: n.name, dx: x - n.x, dy: y - n.y, from: [e.clientX, e.clientY], moved: false } },
      onPointerMove: (e: PointerEvent<SVGGElement>) => { const h = held.current; if (!h) return; h.moved ||= Math.hypot(e.clientX - h.from[0], e.clientY - h.from[1]) > 3; if (h.moved) { const [x, y] = at(e); onMove(h.name, [inside(x - h.dx), inside(y - h.dy)], false) } },
      onPointerUp: (e: PointerEvent<SVGGElement>) => drop(e), onPointerCancel: (e: PointerEvent<SVGGElement>) => drop(e),
      onKeyDown: (e: KeyboardEvent) => {
        const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
        if (!step) return
        e.preventDefault()
        onMove(n.name, [inside(n.x + step[0] * 0.02), inside(n.y + step[1] * 0.02)], true)
      },
    }
  }
  const groups = [...new Set(plot.nodes.map((n) => n.group))]
  return (
    <>
      {[...plot.edges].sort((a, b) => Math.abs(a.v) - Math.abs(b.v)).map((e) => {
        const [a, b] = [plot.nodes[e.a], plot.nodes[e.b]]
        const s = Math.abs(e.v) / top
        const plain = plot.directed ? !e.arrow : e.v < 0
        const [x1, y1, x2, y2] = [X(a.x), Y(a.y), X(b.x), Y(b.y)]
        const tone = { stroke: e.v > 0 ? PLUS : MINUS, strokeWidth: plot.directed ? 1 + 3 * s : 0.6 + 7 * s, strokeOpacity: 0.25 + 0.6 * s, strokeDasharray: plain ? '6 4' : undefined }
        if (!e.arrow) return <line key={`${e.a}-${e.b}`} x1={x1} y1={y1} x2={x2} y2={y2} {...tone} />
        // A linha para na borda do círculo, e a ponta fica ali.
        const size = Math.hypot(x2 - x1, y2 - y1) || 1
        const [ux, uy] = [(x2 - x1) / size, (y2 - y1) / size]
        const [tx, ty] = [x2 - ux * (R + 2), y2 - uy * (R + 2)]
        const [mx, my] = [tx - ux * 11, ty - uy * 11]
        return (
          <g key={`${e.a}-${e.b}`}>
            <line x1={x1} y1={y1} x2={mx} y2={my} {...tone} />
            <path d={`M${tx} ${ty}L${mx - uy * 5.5} ${my + ux * 5.5}L${mx + uy * 5.5} ${my - ux * 5.5}Z`} fill={PLUS} fillOpacity={0.35 + 0.65 * s} />
          </g>
        )
      })}
      {plot.nodes.map((n) => (
        <g key={n.name} {...hold(n)}>
          <circle cx={X(n.x)} cy={Y(n.y)} r={R} fill={FILL[n.group % FILL.length]} stroke={ink} strokeWidth="1.2"><title>{n.name}</title></circle>
          <text x={X(n.x)} y={Y(n.y) + (short(n.name) ? 4 : R + 12)} textAnchor="middle" fontSize={short(n.name) ? (n.name.length > 4 ? 9.5 : 11.5) : 10.5} fill={ink} stroke={short(n.name) ? 'none' : '#fff'} strokeWidth="3" paintOrder="stroke">{brief(n.name, 18)}</text>
        </g>
      ))}
      <g fontSize="11" fill={muted}>
        {plot.directed ? <>
          <line x1={PAD} x2={PAD + 18} y1={H - 12} y2={H - 12} stroke={PLUS} strokeWidth="3" /><path d={`M${PAD + 28} ${H - 12}l-10 -5v10Z`} fill={PLUS} /><text x={PAD + 34} y={H - 8}>{t('sentido definido', 'direction defined')}</text>
          <line x1={PAD + 144} x2={PAD + 170} y1={H - 12} y2={H - 12} stroke={PLUS} strokeWidth="3" strokeDasharray="6 4" /><text x={PAD + 176} y={H - 8}>{t('sentido em aberto', 'direction left open')}</text>
          <text x={W - PAD} y={H - 8} textAnchor="end">{t('mais grossa: mais firme', 'thicker: firmer')}</text>
        </> : <><line x1={PAD} x2={PAD + 26} y1={H - 12} y2={H - 12} stroke={PLUS} strokeWidth="4" /><text x={PAD + 32} y={H - 8}>{plot.signs?.[0] ?? t('sobem juntas', 'rise together')}</text>
        <line x1={PAD + 144} x2={PAD + 170} y1={H - 12} y2={H - 12} stroke={MINUS} strokeWidth="4" strokeDasharray="6 4" /><text x={PAD + 176} y={H - 8}>{plot.signs?.[1] ?? t('uma sobe, a outra desce', 'one rises, the other falls')}</text></>}
        {groups.length > 1 ? <text x={W - PAD} y={H - 8} textAnchor="end">{plot.by}</text> : null}
      </g>
    </>
  )
}
type Places = Record<string, [number, number]>
const placed = (plot: GraphPlot, to: Places | null): GraphPlot => (to ? { ...plot, nodes: plot.nodes.map((n) => (Object.hasOwn(to, n.name) ? { ...n, x: to[n.name][0], y: to[n.name][1] } : n)) } : plot)

/** O lugar escolhido para cada círculo fica no projeto e vale também no Word e nas imagens. */
export function GraphChart({ plot, run }: { plot: GraphPlot; run?: string }) {
  const { t, lang } = useT()
  const layout = useProject((s) => s.project?.dataRuns?.find((r) => r.uid === run)?.layout)
  const { arrange } = useProject.getState()
  const [now, setNow] = useState<Places | null>(null)
  const shown = placed(plot, now)
  const move = (name: string, to: [number, number], done: boolean) => {
    if (!done || !run) return setNow((v) => ({ ...v, [name]: to }))
    setNow(null)
    arrange(run, { ...layout, [name]: to })
  }
  return (
    <ChartFrame
      title={plot.title} size={[W, H]} picture={() => graphSvg(shown, lang)}
      tools={layout ? <Tip text={t('Voltar ao desenho original', 'Back to the original drawing')}><button className="tool icon" aria-label={t('Voltar ao desenho original', 'Back to the original drawing')} onClick={() => arrange(run!, undefined)}><RotateCcw /></button></Tip> : null}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={plot.title} fontFamily={sans}><Graph plot={shown} lang={lang} onMove={move} /></svg>
      <p className="hint">{t('Arraste os círculos para arrumar o desenho. O lugar não muda o resultado.', 'Drag the circles to tidy up the drawing. The place does not change the result.')}</p>
    </ChartFrame>
  )
}
export function graphSvg(plot: GraphPlot, lang: Lang): { svg: string; width: number; height: number } {
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={sans}>
      <rect width={W} height={H} fill="#ffffff" />
      <Graph plot={plot} lang={lang} />
    </svg>,
  )
  return { svg, width: W, height: H }
}
