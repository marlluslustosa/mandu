import { useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { formatNumber, translator, useT, type Lang } from '../i18n.ts'
import { ink, line, muted, reflective, sans } from '../ui/palette.ts'
import { brief } from './brief.ts'
import { ChartFrame } from './ChartFrame.tsx'
import type { Picture } from './image.ts'
import { digits, ticks } from './scale.ts'
import type { Section, ShapePlot, StackPlot } from './types.ts'

export type ShapeKind = 'rain' | 'hist' | 'bars'
const W = 560
const [CLOUD, STRONG] = ['#8fbac2', reflective.stroke]
const room = (names: string[], most: number) => Math.max(...names.map((n) => brief(n, most).length)) * 6.8 + 14

export const kindsOf = (p: ShapePlot): ShapeKind[] => (p.as === 'number' ? ['rain', 'hist'] : p.as === 'scale' && p.rows.some((r) => r.part.shape) ? ['bars', 'rain'] : ['bars'])

/** Espalha os pontos sem sorteio: a tela, o Word e a imagem salva ficam iguais. */
const spread = (i: number) => (i * 0.618034) % 1

const RAIN = 104
const HIST = 92
function measure(p: ShapePlot, kind: ShapeKind) {
  const several = p.rows.length > 1
  if (kind === 'bars') {
    const step = p.rows.length * 17 + (several ? 26 : 9)
    return { left: several ? 24 + room(p.rows.map((r) => r.name), 22) : room(p.levels!, 26), top: 8, step, height: 8 + p.levels!.length * step + 6 }
  }
  const step = kind === 'rain' ? RAIN : HIST
  // Abaixo do nome do grupo vai o número de casos, que também precisa caber.
  return { left: several ? room(p.rows.flatMap((r) => [r.name, `n = ${r.part.n}`]), 20) : 20, top: 14, step, height: 14 + p.rows.length * step + 44 }
}

function Shapes({ plot: p, kind, lang }: { plot: ShapePlot; kind: ShapeKind; lang: Lang }) {
  const t = translator(lang)
  const { left, top, step, height } = measure(p, kind)
  const f = (v: number, d = 2) => formatNumber(v, lang, d)
  const several = p.rows.length > 1
  const strong = (i: number) => p.colors?.[i % p.colors.length] ?? STRONG
  const cloud = (i: number) => p.colors?.[i % p.colors.length] ?? CLOUD
  if (kind === 'bars') {
    const share = (r: ShapePlot['rows'][number], k: number) => (r.part.n ? r.part.answers![k] / r.part.n : 0)
    const most = Math.max(...p.rows.flatMap((r) => p.levels!.map((_, k) => share(r, k))), 0.01)
    return (
      <>
        <line x1={left} x2={left} y1={top} y2={height - 6} stroke={line} />
        {p.levels!.map((l, k) => {
          const y = top + k * step
          return (
            <g key={k}>
              {several ? <text x={8} y={y + 13} fontSize="12" fontWeight="600" fill={ink}>{brief(l, 60)}</text> : null}
              {p.rows.map((r, i) => {
                const at = y + (several ? 20 : 2) + i * 17
                return (
                  <g key={i}>
                    <text x={left - 8} y={at + 11} textAnchor="end" fontSize="12" fill={several ? muted : ink}>{brief(several ? r.name : l, several ? 22 : 26)}</text>
                    <rect x={left} y={at} width={Math.max(0.5, (share(r, k) / most) * (W - left - 92))} height={14} rx={2} fill={strong(i)}><title>{`${l}${several ? `, ${r.name}` : ''}: ${r.part.answers![k]}`}</title></rect>
                    <text x={left + (share(r, k) / most) * (W - left - 92) + 7} y={at + 11} fontSize="11.5" fill={ink}>{f(100 * share(r, k), 1)}% <tspan fill={muted}>({r.part.answers![k]})</tspan></text>
                  </g>
                )
              })}
            </g>
          )
        })}
      </>
    )
  }
  const drawn = p.rows.filter((r) => r.part.summary)
  const end = p.bins ? p.bins.from + p.bins.width * (drawn[0]?.part.shape!.counts.length ?? 0) : 0
  const low = Math.min(...drawn.map((r) => r.part.summary!.min))
  const high = Math.max(...drawn.map((r) => r.part.summary!.max))
  const pad = (high - low) * 0.03
  const [a, b] = kind === 'hist' ? [p.bins!.from, end] : [low - pad, high + pad]
  const x = (v: number) => left + ((v - a) / (b - a)) * (W - left - 20)
  const marks = ticks([a, b])
  const floor = height - 44
  // A mesma altura quer dizer a mesma concentração em todos os grupos.
  const peak = Math.max(...drawn.flatMap((r) => r.part.shape!.density.map((q) => q[1])))
  const tallest = Math.max(...drawn.flatMap((r) => r.part.shape!.counts.map((c) => c / r.part.n)))
  return (
    <>
      {marks.map((v) => <g key={v}><line x1={x(v)} x2={x(v)} y1={top} y2={floor} stroke={line} strokeOpacity="0.35" /><text x={x(v)} y={floor + 16} textAnchor="middle" fontSize="11" fill={muted}>{f(v, digits(marks))}</text></g>)}
      <line x1={left} x2={W - 20} y1={floor} y2={floor} stroke={line} />
      <text x={(left + W - 20) / 2} y={floor + 36} textAnchor="middle" fontSize="12" fill={ink}>{brief(p.name, 70)}</text>
      {p.rows.map((r, i) => {
        const y = top + i * step
        const label = several ? <text x={left - 10} y={y + step * 0.5} textAnchor="end" fontSize="12" fill={ink}>{brief(r.name, 20)}<tspan x={left - 10} dy="14" fontSize="11" fill={muted}>n = {r.part.n}</tspan></text> : null
        const [s, h] = [r.part.summary, r.part.shape]
        if (!s || !h) return <g key={i}>{label}<text x={left + 10} y={y + step * 0.5} fontSize="11.5" fill={muted}>{t('sem variação ou com menos de três casos', 'no variation or fewer than three cases')}</text></g>
        const tip = <title>{`${r.name ? `${r.name}: ` : ''}${t('média', 'mean')} ${f(s.mean)}; ${t('mediana', 'median')} ${f(s.median)}; ${t('desvio-padrão', 'standard deviation')} ${f(s.sd)}`}</title>
        if (kind === 'hist') {
          const base = y + step - 6
          return (
            <g key={i}>
              {label}
              {h.counts.map((c, k) => {
                const tall = (c / r.part.n / tallest) * (step - 20)
                const from = p.bins!.from + k * p.bins!.width
                return <rect key={k} x={x(from) + 0.8} width={Math.max(0.5, x(from + p.bins!.width) - x(from) - 1.6)} y={base - tall} height={tall} fill={strong(i)}><title>{`${f(from)} ${t('a', 'to')} ${f(from + p.bins!.width)}: ${c}`}</title></rect>
              })}
              <line x1={left} x2={W - 20} y1={base} y2={base} stroke={line} />
              <line x1={x(s.mean)} x2={x(s.mean)} y1={y + 6} y2={base} stroke={ink} strokeDasharray="4 3" />
              <text x={x(s.mean) + 5} y={y + 10} fontSize="11" fill={ink} stroke="#fff" strokeWidth="3" paintOrder="stroke">{t('média', 'mean')} {f(s.mean)}</text>
            </g>
          )
        }
        const [ground, box] = [y + 54, y + 64]
        return (
          <g key={i}>
            {label}
            <path d={`M${x(h.density[0][0])} ${ground}${h.density.map(([v, d]) => `L${x(v).toFixed(1)} ${(ground - (d / peak) * 48).toFixed(1)}`).join('')}L${x(h.density.at(-1)![0])} ${ground}Z`} fill={cloud(i)} fillOpacity={p.colors ? 0.4 : 0.75} stroke={strong(i)} strokeWidth="1.2">{tip}</path>
            <line x1={x(h.whisker[0])} x2={x(h.whisker[1])} y1={box} y2={box} stroke={strong(i)} strokeWidth="1.6" />
            <rect x={x(s.q1)} width={Math.max(1, x(s.q3) - x(s.q1))} y={box - 6} height={12} rx={2} fill="#fff" stroke={strong(i)} strokeWidth="1.6">{tip}</rect>
            <line x1={x(s.median)} x2={x(s.median)} y1={box - 6} y2={box + 6} stroke={ink} strokeWidth="2.6" />
            <path d={`M${x(s.mean)} ${box - 4.5}l4.5 4.5l-4.5 4.5l-4.5 -4.5Z`} fill="#c2691c" stroke="#fff" strokeWidth="1" />
            {h.dots.map((v, k) => <circle key={k} cx={x(v).toFixed(1)} cy={(box + 13 + spread(k) * 18).toFixed(1)} r="2" fill={strong(i)} fillOpacity="0.4" />)}
          </g>
        )
      })}
    </>
  )
}

export const shapeTitle = (p: ShapePlot, lang: Lang) => {
  const t = translator(lang)
  return p.by ? t(`Distribuição de ${p.name} por ${p.by}`, `Distribution of ${p.name} by ${p.by}`) : t(`Distribuição de ${p.name}`, `Distribution of ${p.name}`)
}
const wrap = (width: number, height: number, inner: React.ReactNode): Picture => ({
  svg: renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} fontFamily={sans}><rect width={width} height={height} fill="#ffffff" />{inner}</svg>), width, height,
})
export const shapeSvg = (p: ShapePlot, lang: Lang, kind: ShapeKind = p.kind ?? kindsOf(p)[0]): Picture => wrap(W, measure(p, kind).height, <Shapes plot={p} kind={kind} lang={lang} />)

/** Um gráfico por vez, com a coluna e o desenho à escolha. */
export function ShapeChart({ list, fixed }: { list: ShapePlot[]; /** O desenho já foi escolhido fora daqui. */ fixed?: boolean }) {
  const { t, lang } = useT()
  const [at, setAt] = useState(0)
  const [wish, setWish] = useState<ShapeKind | null>(null)
  const p = list[at] ?? list[0]
  const kinds = fixed ? [p.kind ?? kindsOf(p)[0]] : kindsOf(p)
  const kind = wish && kinds.includes(wish) ? wish : p.kind ?? kinds[0]
  const names = { rain: 'Raincloud', hist: t('Histograma', 'Histogram'), bars: t('Barras', 'Bars') }
  const { height } = measure(p, kind)
  const title = shapeTitle(p, lang)
  return (
    <section className="shapes">
      <div className="shape-pick">
        {list.length > 1 ? (
          <label className="field">{t('Coluna', 'Column')}
            <select value={at} onChange={(e) => setAt(Number(e.target.value))}>{list.map((o, i) => <option key={o.name} value={i}>{o.name}</option>)}</select>
          </label>
        ) : null}
        {kinds.length > 1 ? (
          <div className="segmented" role="radiogroup" aria-label={t('Tipo de gráfico', 'Type of chart')}>
            {kinds.map((k) => <label key={k}><input type="radio" name="shape" checked={k === kind} onChange={() => setWish(k)} />{names[k]}</label>)}
          </div>
        ) : null}
      </div>
      <ChartFrame title={title} size={[W, height]} picture={() => shapeSvg(p, lang, kind)}>
        <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={title} fontFamily={sans}><Shapes plot={p} kind={kind} lang={lang} /></svg>
      </ChartFrame>
      <p className="hint">
        {kind === 'rain' ? t('A nuvem mostra onde as respostas se concentram. A caixa guarda a metade do meio dos casos, com a mediana no traço preto e a média no losango. Cada ponto é um caso; com mais de 250, aparece uma amostra bem espalhada.', 'The cloud shows where the answers concentrate. The box holds the middle half of the cases, with the median as the black line and the mean as the diamond. Each dot is a case; with more than 250, an evenly spread sample is shown.')
          : kind === 'hist' ? t('Cada barra conta os casos daquela faixa de valores.', 'Each bar counts the cases in that range of values.')
            : t('Porcentagem de quem respondeu; entre parênteses, o número de casos.', 'Percentage of those who answered; in parentheses, the number of cases.')}
      </p>
    </section>
  )
}

// ------------------------------------------------- várias escalas, lado a lado
const RAMP = ['#8fbac2', '#6aa0aa', '#478490', '#286872', '#0f4752']
/** Tons do claro ao escuro, um por resposta. */
const tone = (i: number, n: number) => {
  const at = n < 2 ? 0 : (i / (n - 1)) * (RAMP.length - 1)
  const [a, b] = [RAMP[Math.floor(at)], RAMP[Math.ceil(at)]].map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)))
  return { fill: `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * (at % 1))).join(',')})`, text: at < 1.4 ? ink : '#ffffff' }
}
const stackHeight = (p: StackPlot) => 34 + p.rows.length * 26 + 22
function Stack({ plot: p, lang }: { plot: StackPlot; lang: Lang }) {
  const left = room(p.rows.map((r) => r.name), 24)
  const wide = W - left - 14
  const key = Math.min(46, wide / p.levels.length)
  return (
    <>
      {p.levels.map((l, i) => <g key={l}><rect x={left + i * key} y={6} width={12} height={12} rx={2} fill={tone(i, p.levels.length).fill} /><text x={left + i * key + 16} y={16} fontSize="11.5" fill={ink}>{l}</text></g>)}
      {p.rows.map((r, i) => {
        const total = r.counts.reduce((a, b) => a + b, 0)
        const y = 34 + i * 26
        return (
          <g key={r.name}>
            <text x={left - 8} y={y + 14} textAnchor="end" fontSize="12" fill={ink}>{brief(r.name, 24)}</text>
            {r.counts.map((c, k) => {
              const before = r.counts.slice(0, k).reduce((a, b) => a + b, 0)
              const { fill, text } = tone(k, p.levels.length)
              const w = (c / total) * wide
              return c ? (
                <g key={k}>
                  <rect x={left + (before / total) * wide} y={y} width={Math.max(0.5, w - 1.5)} height={20} fill={fill}><title>{`${r.name}, ${p.levels[k]}: ${formatNumber((100 * c) / total, lang, 1)}% (${c})`}</title></rect>
                  {w > 26 ? <text x={left + (before / total) * wide + (w - 1.5) / 2} y={y + 14} textAnchor="middle" fontSize="11" fill={text}>{Math.round((100 * c) / total)}</text> : null}
                </g>
              ) : null
            })}
          </g>
        )
      })}
      <text x={left} y={stackHeight(p) - 8} fontSize="11" fill={muted}>{translator(lang)('% de quem respondeu', '% of those who answered')}</text>
    </>
  )
}
export const stackSvg = (p: StackPlot, lang: Lang): Picture => wrap(W, stackHeight(p), <Stack plot={p} lang={lang} />)
export function StackChart({ plot }: { plot: StackPlot }) {
  const { lang } = useT()
  const H = stackHeight(plot)
  return (
    <ChartFrame title={plot.title} size={[W, H]} picture={() => stackSvg(plot, lang)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={plot.title} fontFamily={sans}><Stack plot={plot} lang={lang} /></svg>
    </ChartFrame>
  )
}

/** Figuras das exportações: a escala que já está no gráfico conjunto não se repete sozinha. */
export function shapeFigures(s: Section, lang: Lang): ({ title: string } & Picture)[] {
  const joined = new Set((s.stacks ?? []).flatMap((k) => k.rows.map((r) => r.name)))
  return [
    ...(s.stacks ?? []).map((k) => ({ title: k.title, ...stackSvg(k, lang) })),
    ...(s.shapes ?? []).filter((k) => k.by || !joined.has(k.name)).map((k) => ({ title: shapeTitle(k, lang), ...shapeSvg(k, lang) })),
  ]
}
