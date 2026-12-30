import { formatNumber, useT } from '../i18n.ts'
import { useStudio } from './store.ts'

const MB = 1e6
/** O que o R está fazendo, com uma barra: cheia conforme os bytes chegam, ou em movimento quando não há como medir. */
export function Progress({ short }: { short?: boolean }) {
  const { t, lang } = useT()
  const { ready, loaded, busy } = useStudio()
  const n = (v: number) => formatNumber(v / MB, lang, 1)
  const coming = ready === 'opening' && !!loaded && loaded.done < loaded.total
  const text = ready === 'opening'
    ? coming ? short ? t('Baixando o R', 'Downloading R') : t(`Baixando o R: ${n(loaded.done)} de ${n(loaded.total)} MB`, `Downloading R: ${n(loaded.done)} of ${n(loaded.total)} MB`) : t('Abrindo o R…', 'Opening R…')
    : busy ?? (ready === 'on' ? t('R pronto', 'R ready') : ready === 'failed' ? t('O R não abriu', 'R did not open') : '')
  const moving = ready === 'opening' || !!busy
  return (
    <span className={`st-progress ${moving ? 'is-moving' : ''}`}>
      <span role={short ? undefined : 'status'}>{text}</span>
      {moving ? <progress aria-label={text} {...(coming ? { value: loaded.done, max: loaded.total } : {})} /> : null}
    </span>
  )
}
