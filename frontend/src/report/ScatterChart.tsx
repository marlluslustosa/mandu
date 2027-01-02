import { renderToStaticMarkup } from 'react-dom/server'
import { formatNumber, useT, type Lang } from '../i18n.ts'
import { ink, line, muted, reflective, sans } from '../ui/palette.ts'
import { brief } from './brief.ts'
import { ChartFrame } from './ChartFrame.tsx'
import { digits, ticks } from './scale.ts'
import type { ScatterPlot } from './types.ts'

const W = 480
const H = 320
const M = { left: 54, right: 24, top: 16, bottom: 46 }
const LINES = [{ color: '#1f6f7d', dash: undefined }, { color: '#9a5b13', dash: '7 4' }, { color: '#9a5b13', dash: '7 4' }]
/** Azul-petróleo, laranja, roxo, verde, vermelho e cinza; o traço também muda, para impressão em preto e branco. */
const GROUPS = [['#1f6f7d', undefined], ['#c2691c', '7 4'], ['#6a4c93', '2 3'], ['#3f7d3a', '10 3 2 3'], ['#a8323e', '4 2'], ['#5b6770', '12 5']].map(([color, dash]) => ({ color: color!, dash }))
const styleOf = (plot: ScatterPlot, i: number): { color: string; dash?: string } => {
  if (plot.lines![i].faint) return FAINT
  // Uma linha sem nome continua a anterior, como a outra ponta de uma faixa.
  if (plot.distinct) while (i && !plot.lines![i].name) i--
  return plot.distinct ? GROUPS[i % GROUPS.length] : LINES[i % LINES.length]
}

const FAINT = { color: '#b9c3c8' }

/** Os grupos dos pontos, na ordem em que aparecem. */
const teams = (plot: ScatterPlot) => [...new Set(plot.points.flatMap((q) => (q.group ? [q.group] : [])))]
const SHAPES = [(r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, (r: number) => `M${-r} ${-r}h${2 * r}v${2 * r}h${-2 * r}Z`, (r: number) => `M0 ${-1.25 * r}L${1.2 * r} ${r}H${-1.2 * r}Z`, (r: number) => `M0 ${-1.3 * r}L${1.3 * r} 0L0 ${1.3 * r}L${-1.3 * r} 0Z`, (r: number) => `M0 ${1.25 * r}L${1.2 * r} ${-r}H${-1.2 * r}Z`, (r: number) => `M${-1.3 * r} ${-0.5 * r}h${2.6 * r}v${r}h${-2.6 * r}Z`]
/** Um ponto; com grupos, a cor e a forma dizem de qual ele é. */
function Dot({ plot, q, x, y, r, faint, title }: { plot: ScatterPlot; q: { group?: string }; x: number; y: number; r: number; faint?: boolean; title?: string }) {
  const k = q.group ? teams(plot).indexOf(q.group) : -1
  if (k <= 0) return <circle cx={x} cy={y} r={r} fill={k < 0 ? reflective.stroke : GROUPS[0].color} fillOpacity={faint ? 0.45 : 1}>{title ? <title>{title}</title> : null}</circle>
  return <path transform={`translate(${x} ${y})`} d={SHAPES[(Math.max(0, k) + Math.floor(Math.max(0, k) / GROUPS.length)) % SHAPES.length](r)} fill={k < 0 ? reflective.stroke : GROUPS[k % GROUPS.length].color} fillOpacity={faint ? 0.45 : 1}>{title ? <title>{title}</title> : null}</path>
}
/** O nome ao lado do ponto; o inteiro aparece ao passar o mouse. */
const tag = (q: ScatterPlot['points'][number]) => brief(q.name!, 44)

/** Pontos, linhas e a região destacada, sem depender da interface: as exportações usam o mesmo desenho. */
export function Scatter({ plot, lang }: { plot: ScatterPlot; lang: Lang }) {
  const px = (x: number) => M.left + ((x - plot.xRange[0]) / (plot.xRange[1] - plot.xRange[0])) * (W - M.left - M.right)
  const py = (y: number) => H - M.bottom - ((y - plot.yRange[0]) / (plot.yRange[1] - plot.yRange[0])) * (H - M.top - M.bottom)
  const [tx, ty] = [plot.whole ? ticks(plot.xRange).filter(Number.isInteger) : ticks(plot.xRange), ticks(plot.yRange)]
  const many = plot.points.length > 40
  const grouped = teams(plot).length > 0
  // Cada rótulo ocupa o primeiro lugar livre em volta do ponto, sem sair do gráfico nem cobrir outro.
  type Spot = { x: number; y: number; w: number; h: number }
  const place = (named: ScatterPlot['points']) => {
    const taken: Spot[] = many ? [] : plot.points.map((q) => ({ x: px(q.x) - 6, y: py(q.y) - 6, w: 12, h: 12 }))
    let far = 0
    const labels = named.flatMap((q) => {
      const [x, y, w] = [px(q.x), py(q.y), tag(q).length * 6.1]
      const spots = [0, -15, 15, -29, 29, -43, 43].flatMap((d) => [
        { x: x + 9, y: y + d, d, anchor: 'start' as const, left: x + 9 }, { x: x - 9, y: y + d, d, anchor: 'end' as const, left: x - 9 - w },
        ...(d ? [{ x, y: y + d, d, anchor: 'middle' as const, left: x - w / 2 }] : []),
      ])
      const box = (s: (typeof spots)[number]): Spot => ({ x: s.left, y: s.y - 7, w, h: 14 })
      const inside = (s: Spot) => s.x >= M.left - 6 && s.x + s.w <= W - 2 && s.y >= 0 && s.y + s.h <= H - M.bottom
      const own = { x: x - 6, y: y - 6 }
      const free = (s: Spot) => !taken.some((k) => !(k.x === own.x && k.y === own.y) && s.x < k.x + k.w && k.x < s.x + s.w && s.y < k.y + k.h && k.y < s.y + s.h)
      const spot = spots.find((s) => inside(box(s)) && free(box(s)))
      // Entre muitos pontos, ou em um mapa com grupos, um nome que cairia sobre outro só aparece ao passar o mouse.
      if ((many || grouped) && !spot) return []
      const at = spot ?? spots.find((s) => inside(box(s))) ?? spots[0]
      far += spot ? Math.abs(at.d) : 200
      taken.push(box(at))
      return [{ q, at }]
    })
    return { labels, far }
  }
  // Com poucos nomes, vale a ordem que os deixa mais perto dos seus pontos.
  // Em um mapa com grupos, os mais longe do centro têm preferência: são os que mais dizem.
  const named = plot.points.filter((q) => q.name).sort((a, b) => (grouped ? Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y) : 0))
  const orders = (v: ScatterPlot['points']): ScatterPlot['points'][] => (v.length < 2 ? [v] : v.flatMap((q, i) => orders(v.filter((_, k) => k !== i)).map((o) => [q, ...o])))
  const { labels } = (named.length <= 5 ? orders(named) : [named]).map(place).reduce((best, o) => (o.far < best.far ? o : best))
  return (
    <>
      {plot.cross?.y !== undefined && plot.zone ? <rect x={px(plot.cross.x)} y={py(plot.cross.y)} width={W - M.right - px(plot.cross.x)} height={H - M.bottom - py(plot.cross.y)} fill="#f8ead9" opacity="0.6" /> : null}
      {ty.map((v) => (
        <g key={v}>
          <line x1={M.left} x2={W - M.right} y1={py(v)} y2={py(v)} stroke="#e6eaec" />
          <text x={M.left - 8} y={py(v) + 4} textAnchor="end" fontSize="11" fill={muted}>{formatNumber(plot.mirror ? Math.abs(v) : v, lang, digits(ty))}</text>
        </g>
      ))}
      {tx.map((v) => <text key={v} x={px(v)} y={H - M.bottom + 18} textAnchor="middle" fontSize="11" fill={muted}>{formatNumber(v, lang, plot.whole ? 0 : digits(tx))}</text>)}
      <line x1={M.left} x2={W - M.right} y1={H - M.bottom} y2={H - M.bottom} stroke={line} />
      <text x={(M.left + W - M.right) / 2} y={H - 8} textAnchor="middle" fontSize="12" fill={ink}>{brief(plot.x, 62)}</text>
      <text transform={`translate(13 ${(M.top + H - M.bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill={ink}>{brief(plot.y, 46)}</text>
      {plot.zero ? <line x1={M.left} x2={W - M.right} y1={py(0)} y2={py(0)} stroke={muted} strokeWidth="1.5" /> : null}
      {plot.cross ? (
        <g stroke={line} strokeDasharray="4 4">
          <line x1={px(plot.cross.x)} x2={px(plot.cross.x)} y1={M.top} y2={H - M.bottom} />
          {plot.cross.y === undefined ? null : <line x1={M.left} x2={W - M.right} y1={py(plot.cross.y)} y2={py(plot.cross.y)} />}
        </g>
      ) : null}
      {plot.cross?.y !== undefined && plot.zone ? <text x={W - M.right - 6} y={H - M.bottom - 8} textAnchor="end" fontSize="11" fill="#9a5b13">{plot.zone}</text> : null}
      {plot.points.map((q, i) => <Dot key={i} plot={plot} q={q} x={px(q.x)} y={py(q.y)} r={many && !q.name ? 2.6 : many ? 3.4 : 5} faint={many && !q.name} title={q.name ? `${q.name}: ${formatNumber(q.x, lang, 3)}; ${formatNumber(q.y, lang, 1)}` : undefined} />)}
      {plot.lines?.map((l, i) => ({ l, i })).sort((a, b) => Number(!!b.l.faint) - Number(!!a.l.faint)).map(({ l, i }) => <polyline key={i} points={l.points.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')} fill="none" stroke={styleOf(plot, i).color} strokeWidth={l.faint ? 1 : 2} strokeDasharray={styleOf(plot, i).dash} />)}
      {plot.lines?.flatMap((l, i) => (l.marks ?? []).map(([x, y], k) => <line key={`${i} ${k}`} x1={px(x)} x2={px(x)} y1={py(y) - 4} y2={py(y) + 4} stroke={styleOf(plot, i).color} strokeWidth="1.2" />))}
      {labels.map(({ q, at }, i) => (Math.abs(at.d) > 15 ? <line key={i} x1={px(q.x)} y1={py(q.y) + Math.sign(at.d) * 6} x2={at.x} y2={at.y - Math.sign(at.d) * 7} stroke={muted} strokeWidth="0.8" /> : null))}
      {labels.map(({ q, at }, i) => <text key={i} x={at.x} y={at.y + 4} textAnchor={at.anchor} fontSize="11.5" fill={ink} stroke="#fff" strokeWidth="3" paintOrder="stroke">{tag(q)}</text>)}
      {plot.under ? (
        <g>
          <text x={6} y={H + 14} fontSize="11" fill={ink}>{plot.under.title}</text>
          {plot.under.rows.map((r, i) => (
            <g key={r.name} transform={`translate(0 ${H + 14 + (r.name ? 34 * i + 18 : ROW)})`}>
              {r.name ? <><line x1={6} x2={28} y1={-4} y2={-4} stroke={styleOf(plot, i).color} strokeWidth="2" strokeDasharray={styleOf(plot, i).dash} /><text x={34} fontSize="11" fill={muted}>{brief(r.name, 60)}</text></> : null}
              {r.values.map((v, k) => <text key={k} x={px(tx[k])} y={r.name ? ROW : 0} textAnchor="middle" fontSize="11" fill={ink}>{formatNumber(v, lang, 0)}</text>)}
            </g>
          ))}
        </g>
      ) : null}
    </>
  )
}
/** Altura do desenho, com os números que vão por baixo. */
const ROW = 15
const tall = (plot: ScatterPlot) => H + (plot.under ? (plot.under.rows[0]?.name ? 34 * plot.under.rows.length + 10 : 38) : 0)

export function ScatterChart({ plot }: { plot: ScatterPlot }) {
  const { lang } = useT()
  return (
    <ChartFrame
      title={plot.title} size={[W, tall(plot)]} picture={() => scatterSvg(plot, lang)}
      legend={plot.lines || teams(plot).length ? (
        <div className="legend">
          {teams(plot).map((name) => <span key={name}><svg width="14" height="12" aria-hidden="true"><Dot plot={plot} q={{ group: name }} x={7} y={6} r={4.2} /></svg>{name}</span>)}
          {plot.lines?.map((l, i) => l.name && <span key={l.name}><svg width="26" height="8" aria-hidden="true"><line x1="1" x2="25" y1="4" y2="4" stroke={styleOf(plot, i).color} strokeWidth="2" strokeDasharray={styleOf(plot, i).dash} /></svg>{l.name}</span>)}
        </div>
      ) : null}
    >
      <svg viewBox={`0 0 ${W} ${tall(plot)}`} role="img" aria-label={plot.title} fontFamily={sans}><Scatter plot={plot} lang={lang} /></svg>
    </ChartFrame>
  )
}

export function scatterSvg(plot: ScatterPlot, lang: Lang): { svg: string; width: number; height: number } {
  const names = (plot.lines ?? []).flatMap((l, i) => (l.name ? [{ name: l.name, style: styleOf(plot, i) }] : []))
  const groups = teams(plot)
  const top = (names.length + groups.length) * 17
  const height = tall(plot) + top
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={height} viewBox={`0 0 ${W} ${height}`} fontFamily={sans}>
      <rect width={W} height={height} fill="#ffffff" />
      {names.map(({ name, style }, i) => (
        <g key={name}>
          <line x1={M.left} x2={M.left + 24} y1={10 + 17 * i} y2={10 + 17 * i} stroke={style.color} strokeWidth="2" strokeDasharray={style.dash} />
          <text x={M.left + 31} y={14 + 17 * i} fontSize="11" fill={ink}>{brief(name, 68)}</text>
        </g>
      ))}
      {groups.map((name, i) => <g key={name}><Dot plot={plot} q={{ group: name }} x={M.left + 12} y={10 + 17 * (names.length + i)} r={4.2} /><text x={M.left + 31} y={14 + 17 * (names.length + i)} fontSize="11" fill={ink}>{brief(name, 68)}</text></g>)}
      <g transform={`translate(0 ${top})`}><Scatter plot={plot} lang={lang} /></g>
    </svg>,
  )
  return { svg, width: W, height }
}
