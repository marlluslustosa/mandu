import { Download, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { record } from '../audit/record.ts'
import { useT } from '../i18n.ts'
import { useUi } from '../state/ui.ts'
import { download, safeName } from '../ui/files.ts'
import { Tip } from '../ui/Tip.tsx'
import { imageOf, pictureOf, type ImageKind, type Picture } from './image.ts'

const [SMALL, LARGE] = [0.5, 4]
const within = (v: number) => Math.max(SMALL, Math.min(LARGE, v))

/** Moldura dos gráficos: título, tamanho na página, tela cheia e salvar como imagem. */
export function ChartFrame({ title, size, picture, tools, legend, children }: {
  title: string
  /** Largura e altura do desenho, para caber inteiro na tela cheia. */
  size: [number, number]
  /** O arquivo a salvar; sem ele, vale o que está na tela. */
  picture?: () => Picture
  tools?: ReactNode
  legend?: ReactNode
  children: ReactNode
}) {
  const { t } = useT()
  const toast = useUi((s) => s.toast)
  const [scale, setScale] = useState(1)
  const [full, setFull] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const from = useRef<{ x: number; width: number; scale: number } | null>(null)
  const open = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!full) return
    const leave = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) { setFull(false); setScale(1) } }
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [full])
  const toggle = () => { setFull(!full); setScale(1); open.current?.focus() }
  const save = async (kind: ImageKind) => {
    const name = `${safeName(title).slice(0, 80).trim()}.${kind}`
    try {
      download(name, await imageOf(picture?.() ?? pictureOf(area.current!.querySelector('svg')!), kind))
      record({ kind: 'file', what: 'chart', name })
      toast(t('Imagem salva na pasta de downloads.', 'Image saved to the downloads folder.'), 'ok')
    } catch {
      toast(t('Não foi possível gerar a imagem. Tente o SVG.', 'The image could not be generated. Try the SVG.'), 'error')
    }
  }
  const grab = (e: PointerEvent<HTMLSpanElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    from.current = { x: e.clientX, width: area.current!.offsetWidth, scale }
  }
  const pull = (e: PointerEvent) => { const f = from.current; if (f) setScale(within((f.scale * (f.width + e.clientX - f.x)) / f.width)) }
  const kinds: [ImageKind, string, string][] = [
    ['png', 'PNG', t('Para Word, slides e a maioria das revistas', 'For Word, slides and most journals')],
    ['svg', 'SVG', t('Não perde qualidade ao ampliar e dá para editar', 'Keeps its quality when enlarged and can be edited')],
    ['pdf', 'PDF', t('Para LaTeX e impressão', 'For LaTeX and printing')],
    ['tif', 'TIFF', t('Quando a revista pede', 'When the journal asks for it')],
    ['jpg', 'JPG', t('Arquivo menor', 'Smaller file')],
  ]
  return (
    <figure className={`chart framed ${full ? 'is-full' : ''}`} {...(full ? { role: 'dialog', 'aria-modal': true, 'aria-label': title } : {})}>
      <div className="chart-head">
        <figcaption>{title}</figcaption>
        <div className="chart-tools">
          {tools}
          <Tip text={t('Diminuir', 'Smaller')}><button className="tool icon" aria-label={t('Diminuir o gráfico', 'Make the chart smaller')} disabled={scale <= SMALL} onClick={() => setScale(within(scale / 1.25))}><ZoomOut /></button></Tip>
          <Tip text={t('Aumentar', 'Larger')}><button className="tool icon" aria-label={t('Aumentar o gráfico', 'Make the chart larger')} disabled={scale >= LARGE} onClick={() => setScale(within(scale * 1.25))}><ZoomIn /></button></Tip>
          <Tip text={full ? t('Sair da tela cheia (Esc)', 'Leave full screen (Esc)') : t('Tela cheia', 'Full screen')}><button ref={open} className="tool icon" aria-label={full ? t('Sair da tela cheia', 'Leave full screen') : t('Ver em tela cheia', 'View in full screen')} onClick={toggle}>{full ? <Minimize2 /> : <Maximize2 />}</button></Tip>
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger className="tool"><Download /><span>{t('Salvar imagem', 'Save image')}</span></DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="menu over" align="end" sideOffset={4}>
                {kinds.map(([k, name, about]) => <DropdownMenu.Item key={k} className="menu-item tall" onSelect={() => void save(k)}><span>{name}</span><small>{about}</small></DropdownMenu.Item>)}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>
      {legend}
      <div className="chart-scroll">
        <div className="chart-area" ref={area} style={{ '--scale': scale, '--ratio': size[0] / size[1] } as CSSProperties}>
          {children}
          <span className="chart-corner" aria-hidden="true" title={t('Arraste para mudar o tamanho', 'Drag to resize')} onPointerDown={grab} onPointerMove={pull} onPointerUp={() => { from.current = null }} onPointerCancel={() => { from.current = null }} />
        </div>
      </div>
    </figure>
  )
}
