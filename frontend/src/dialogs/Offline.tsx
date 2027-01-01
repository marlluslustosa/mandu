import { Check, Download, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { help } from '../help/content.ts'
import { useVideos } from '../help/videos.ts'
import { formatNumber, useT, type Lang } from '../i18n.ts'
import { cancelOffline, checkOffline, download, eraseR, eraseVideos, useOffline, type Clip } from '../state/offline.ts'
import { useUi } from '../state/ui.ts'
import { install, installed } from '../ui/install.ts'
import { Modal } from '../ui/Modal.tsx'

const weight = (bytes: number, lang: Lang) => (bytes >= 1e9 ? `${formatNumber(bytes / 1e9, lang, 1)} GB` : `${formatNumber(Math.max(1, bytes / 1e6), lang, 0)} MB`)

/** Baixa tudo de uma vez, para usar a ferramenta sem internet. Fechar a janela não interrompe. */
export function Offline() {
  const { t, x, lang } = useT()
  const toast = useUi((s) => s.toast)
  const videos = useVideos()
  const s = useOffline()
  const [withR, setWithR] = useState(true)
  const [which, setWhich] = useState<'none' | 'all' | 'some'>('none')
  const [picked, setPicked] = useState<string[]>([])
  useEffect(() => void checkOffline(), [])

  const list = Object.entries(help).flatMap(([id, topic]): (Clip & { id: string; title: string; duration: string })[] => {
    const v = videos[id]?.[lang]
    return v?.url ? [{ id, title: x(topic.title), url: v.url, size: v.size ?? 0, duration: v.duration }] : []
  })
  const kept = list.filter((v) => s.videos.includes(v.url))
  const wanted = which === 'all' ? list : which === 'some' ? list.filter((v) => picked.includes(v.url)) : []
  const sum = (c: Clip[]) => c.reduce((a, v) => a + v.size, 0)
  const rSize = s.parts?.r.files.reduce((a, [, n]) => a + n, 0) ?? 0
  const left = (withR && !s.r ? rSize : 0) + sum(wanted.filter((v) => !s.videos.includes(v.url)))
  const ready = s.works && s.shell && !left && !s.job
  const start = async () => {
    if (await download(withR, wanted)) toast(t('Tudo baixado. O Mandu já funciona sem internet neste navegador.', 'Everything downloaded. Mandu now works without internet in this browser.'), 'ok')
    else if (useOffline.getState().trouble) toast(t('O download parou. Abra Ajuda, Usar sem internet, para continuar de onde parou.', 'The download stopped. Open Help, Use without internet, to continue from where it stopped.'), 'error')
  }
  const busy = !!s.job
  const stored = <small className="offline-kept"><Check />{t('Guardado', 'Stored')}</small>
  if (s.works === false)
    return <Modal title={t('Usar sem internet', 'Use without internet')}><p className="notice">{t('Este navegador não deixa guardar o Mandu. Isso acontece em janela anônima. Abra o site em uma janela comum do Chrome, Edge, Firefox ou Safari.', 'This browser does not allow storing Mandu. This happens in a private window. Open the site in a normal window of Chrome, Edge, Firefox or Safari.')}</p></Modal>
  return (
    <Modal
      title={t('Usar sem internet', 'Use without internet')}
      lead={t('Baixe uma vez, com internet, e use o Mandu sem ela neste navegador.', 'Download once, with internet, and use Mandu without it in this browser.')}
      footer={
        <>
          {s.job ? <p className="offline-job" role="status"><progress aria-label={t('Baixando', 'Downloading')} value={s.job.done} max={s.job.total} />{t(`${weight(s.job.done, lang)} de ${weight(s.job.total, lang)}`, `${weight(s.job.done, lang)} of ${weight(s.job.total, lang)}`)}</p> : null}
          {busy ? <button className="button" onClick={cancelOffline}>{t('Parar', 'Stop')}</button>
            : <button className="button primary" disabled={!s.works || ready === true} onClick={() => void start()}><Download />{left ? t(`Baixar (${weight(left, lang)})`, `Download (${weight(left, lang)})`) : t('Baixar', 'Download')}</button>}
        </>
      }
    >
      <div className="fields offline">
        {ready ? <p className="notice ok" role="status"><b>{t('Pronto. Pode desligar a internet.', 'Ready. You can turn off the internet.')}</b> {withR ? '' : t('O R do navegador ficou de fora.', 'The browser R was left out.')}</p> : null}
        {s.trouble && !busy ? <p className="field-error" role="alert">{
          s.trouble === 'net' ? t('A conexão falhou. O que já chegou está guardado: clique em Baixar para continuar.', 'The connection failed. What already arrived is stored: click Download to continue.')
          : s.trouble === 'full' ? t('Não há espaço para tudo neste aparelho. Escolha menos vídeos ou libere espaço.', 'There is no room for everything on this device. Choose fewer videos or free some space.')
          : t('O navegador não deixou guardar os arquivos.', 'The browser did not allow storing the files.')}</p> : null}
        <ul>
          <li><label className="check"><input type="checkbox" checked disabled />
            <span><b>{t('Mandu', 'Mandu')}</b> {s.parts ? weight(s.parts.shell, lang) : ''}</span></label>
            <p className="hint">{t('Telas, análises, relatório, chat e exemplos.', 'Screens, analyses, report, chat and examples.')}</p>{s.shell ? stored : null}</li>
          <li><label className="check"><input type="checkbox" checked={withR} disabled={busy} onChange={(e) => setWithR(e.target.checked)} />
            <span><b>{t('R do navegador', 'Browser R')}</b> {rSize ? weight(rSize, lang) : ''}</span></label>
            <p className="hint">{t('Para a tela RStudio-like, o Console R e a conferência com o seminr. Outros pacotes do R são guardados quando você os instala.', 'For the RStudio-like screen, the R Console and the check with seminr. Other R packages are stored when you install them.')}</p>
            {s.r ? <>{stored} <button className="link" disabled={busy} onClick={() => { setWithR(false); void eraseR() }}><Trash2 />{t('Apagar o R', 'Delete R')}</button></> : null}</li>
          <li><fieldset className="segmented" disabled={busy}><legend><b>{t('Vídeos', 'Videos')}</b> {t(`${list.length} em português, ${weight(sum(list), lang)}`, `${list.length} in English, ${weight(sum(list), lang)}`)}</legend>
            {([['none', t('Não baixar', 'Do not download')], ['all', t('Todos', 'All')], ['some', t('Escolher', 'Choose')]] as const).map(([k, label]) => <label key={k}><input type="radio" name="offline-videos" checked={which === k} onChange={() => setWhich(k)} />{label}</label>)}
          </fieldset>
            {which === 'some' ? <div className="offline-list" role="group" aria-label={t('Vídeos a baixar', 'Videos to download')}>{list.map((v) => {
              const has = s.videos.includes(v.url)
              return <label key={v.id} className="check"><input type="checkbox" disabled={busy || has} checked={has || picked.includes(v.url)} onChange={(e) => setPicked(e.target.checked ? [...picked, v.url] : picked.filter((u) => u !== v.url))} /><span>{v.title} <small>{v.duration} · {has ? t('guardado', 'stored') : weight(v.size, lang)}</small></span></label>
            })}</div> : null}
            {s.videos.length ? <><small className="offline-kept"><Check />{t(`${kept.length} de ${list.length} guardados`, `${kept.length} of ${list.length} stored`)}</small> <button className="link" disabled={busy} onClick={() => { setWhich('none'); setPicked([]); void eraseVideos() }}><Trash2 />{t('Apagar os vídeos', 'Delete the videos')}</button></> : null}</li>
        </ul>
        {busy ? <p className="hint">{t('Pode fechar esta janela e continuar usando: o download segue. Só não feche o Mandu.', 'You can close this window and keep working: the download goes on. Just do not close Mandu.')}</p> : null}
        <p className="hint">{s.safe ? t('O navegador vai manter estes arquivos mesmo com pouco espaço.', 'The browser will keep these files even when space is low.') : t('O navegador pode apagar estes arquivos se faltar espaço no aparelho.', 'The browser may delete these files if the device runs out of space.')} {t('Limpar os dados do navegador apaga tudo, inclusive os projetos: guarde cópias com Exportar, Projeto completo.', 'Clearing the browser data deletes everything, including the projects: keep copies with Export, Whole project.')}</p>
        {installed() ? null : <p><button className="link" onClick={() => void install().then((ok) => { if (!ok) toast(t('No menu do navegador, escolha “Instalar” ou “Adicionar à tela de início”.', 'In the browser menu, choose “Install” or “Add to Home Screen”.'), 'info') })}>{t('Criar um ícone do Mandu neste aparelho', 'Create a Mandu icon on this device')}</button></p>}
      </div>
    </Modal>
  )
}
