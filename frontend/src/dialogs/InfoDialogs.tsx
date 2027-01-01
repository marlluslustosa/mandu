import { FolderOpen, Play, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { examples, type Example } from '../data/examples.ts'
import { institutional } from '../data/institutional.ts'
import { music } from '../data/music.ts'
import { politics } from '../data/politics.ts'
import { samples } from '../data/samples.ts'
import { help, shortcuts, smartpls } from '../help/content.ts'
import { TOOL } from '../document/tool.ts'
import { Author } from '../help/Credits.tsx'
import { Player } from '../help/Player.tsx'
import { startTutorial } from '../help/startTutorial.ts'
import { useVideos } from '../help/videos.ts'
import { useT } from '../i18n.ts'
import { deleteProject, listProjects, loadProject, type ProjectInfo } from '../state/storage.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { references, refParts, sortRefs, type RefKey } from '../report/references.ts'
import { openProject, openProjectFile } from '../ui/files.ts'
import { Modal } from '../ui/Modal.tsx'
import { startExample } from '../ui/recipes.ts'
import { Gallery } from './Gallery.tsx'

/** Exemplos publicados com o próprio modelo; os demais entram pela pergunta que respondem. */
const published = examples.filter((e) => !samples.includes(e) && !institutional.includes(e) && !politics.includes(e) && !music.includes(e))
/** O de Bollen também é dos dados clássicos, e aparece nos dois lugares. */
export const political = [...politics, ...samples.filter((e) => e.id === 'democracy')]

export function ExampleList({ of = published }: { of?: Example[] }) {
  const { t, x } = useT()
  return (
    <ul className="cards examples">
      {of.map((e) => (
        <li key={e.id}>
          <b>{x(e.title)}</b>
          <span>{x(e.about)}</span>
          <small>{x(e.source)}{e.drawn ? t(' · modelo desenhado para ensinar', ' · model drawn for teaching') : ''}{e.link ? <> · <a href={e.link} target="_blank" rel="noreferrer">{t('Ver a fonte', 'See the source')}</a></> : null}{e.data ? <> · <a href={e.data} target="_blank" rel="noreferrer">{t('Ver os dados', 'See the data')}</a></> : null}</small>
          <button className="card-action" aria-label={t(`Abrir: ${x(e.title)}`, `Open: ${x(e.title)}`)} onClick={() => void startExample(e)}>{t('Abrir', 'Open')}</button>
        </li>
      ))}
    </ul>
  )
}

export function Examples() {
  const { t } = useT()
  return (
    <Modal wide title={t('Exemplos', 'Examples')} lead={t('Dados publicados em livros, artigos e pacotes do R, prontos para analisar. O projeto atual continua salvo em Meus projetos.', 'Data published in books, articles and R packages, ready to analyze. The current project stays saved in My projects.')}>
      <ExampleList />
      <h3 className="gallery-title">{t('Avaliação institucional', 'Institutional evaluation')}</h3>
      <ExampleList of={institutional} />
      <h3 className="gallery-title">{t('Ciência política', 'Political science')}</h3>
      <ExampleList of={political} />
      <h3 className="gallery-title">{t('Música', 'Music')}</h3>
      <ExampleList of={music} />
      <h3 className="gallery-title">{t('Um exemplo pronto para cada análise', 'A ready example for each analysis')}</h3>
      <Gallery />
    </Modal>
  )
}

export function ProjectList({ limit }: { limit?: number }) {
  const { t, lang } = useT()
  const [items, setItems] = useState<ProjectInfo[] | null>(null)
  const [sure, setSure] = useState<string | null>(null)
  const current = useProject((s) => s.project?.id)
  const toast = useUi((s) => s.toast)
  useEffect(() => {
    listProjects().then(setItems, () => setItems([]))
  }, [])
  if (!items) return null
  if (!items.length) return <p className="hint">{t('Nenhum projeto salvo neste navegador ainda.', 'No projects saved in this browser yet.')}</p>
  const open = async (id: string) => {
    const p = await loadProject(id)
    if (p) openProject(p, 'list')
    else toast(t('Este projeto está danificado e não pôde ser aberto.', 'This project is damaged and could not be opened.'), 'error')
  }
  return (
    <ul className="projects">
      {items.slice(0, limit).map((p) => (
        <li key={p.id}>
          <button className="project" onClick={() => void open(p.id)}>
            <b>{p.name}</b><small>{new Date(p.updatedAt).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</small>
          </button>
          {limit || p.id === current ? null : sure === p.id ? (
            <button className="button danger" onClick={() => void deleteProject(p.id).then(() => setItems(items.filter((x) => x.id !== p.id)))}>{t('Excluir de vez', 'Delete for good')}</button>
          ) : (
            <button className="tool icon small" aria-label={t(`Excluir ${p.name}`, `Delete ${p.name}`)} onClick={() => setSure(p.id)}><Trash2 /></button>
          )}
        </li>
      ))}
    </ul>
  )
}

export function Projects() {
  const { t } = useT()
  return (
    <Modal
      title={t('Meus projetos', 'My projects')}
      lead={t('Os projetos são salvos sozinhos neste navegador. Para levar a outro computador, use Exportar, Projeto completo.', 'Projects are saved automatically in this browser. To take one to another computer, use Export, Whole project.')}
      footer={<button className="button" onClick={() => openProjectFile(t)}><FolderOpen />{t('Importar projeto (.mandu)', 'Import project (.mandu)')}</button>}
    >
      <ProjectList />
    </Modal>
  )
}

export function Help({ screen }: { screen: string }) {
  const { t, x } = useT()
  const set = useUi((s) => s.set)
  const topic = help[screen] ?? help.start
  return (
    <Modal
      title={x(topic.title)} lead={x(topic.intro)}
      footer={
        <>
          <button className="button" onClick={() => set({ dialog: { id: 'videos' } })}>{t('Todos os temas', 'All topics')}</button>
          <button className="button" onClick={() => void startTutorial()}>{t('Fazer o tutorial guiado', 'Take the guided tutorial')}</button>
        </>
      }
    >
      <Player screen={screen} />
      <ol className="howto">{topic.steps.map((s) => <li key={s.pt}>{x(s)}</li>)}</ol>
      {topic.tips ? <><h3>{t('Dicas', 'Tips')}</h3><ul className="tips">{topic.tips.map((s) => <li key={s.pt}>{x(s)}</li>)}</ul></> : null}
    </Modal>
  )
}

export function Videos() {
  const { t, x, lang } = useT()
  const set = useUi((s) => s.set)
  const videos = useVideos()
  return (
    <Modal title={t('Vídeos e passo a passo', 'Videos and step by step')} lead={t('Um tema por tela, com vídeo e passo a passo escrito.', 'One topic per screen, with a video and written steps.')}>
      <ul className="projects">
        {Object.entries(help).map(([id, topic]) => {
          const v = videos[id]?.[lang]
          return (
            <li key={id}>
              <button className="project with-icon" onClick={() => set({ dialog: { id: 'help', screen: id } })}>
                <Play /><b>{x(topic.title)}</b><small>{v?.url ? v.duration : t('Vídeo em breve', 'Video coming soon')}</small>
              </button>
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}

export function SmartPls() {
  const { t, x } = useT()
  return (
    <Modal wide title={t('Vindo do SmartPLS?', 'Coming from SmartPLS?')} lead={t('Os gestos e a ordem do relatório são os que você já conhece. Esta tabela mostra onde fica cada comando.', 'The gestures and the order of the report are the ones you already know. This table shows where each command is.')}>
      <table className="data">
        <thead><tr><th>{t('No SmartPLS', 'In SmartPLS')}</th><th>{t('Aqui', 'Here')}</th></tr></thead>
        <tbody>{smartpls.map((r) => <tr key={r.from.en}><th scope="row">{x(r.from)}</th><td>{x(r.here)}</td></tr>)}</tbody>
      </table>
      <p className="hint">{t('Reflexivo usa o Modo A e formativo, o Modo B, como no PLS-SEM padrão. O intervalo de confiança é o percentil. SmartPLS é marca de seus titulares; esta ferramenta não tem vínculo com eles.', 'Reflective uses Mode A and formative, Mode B, as in standard PLS-SEM. The confidence interval is the percentile one. SmartPLS is a trademark of its owners; this tool is not affiliated with them.')}</p>
    </Modal>
  )
}

export function Shortcuts() {
  const { t, x } = useT()
  return (
    <Modal title={t('Atalhos do teclado', 'Keyboard shortcuts')}>
      <table className="data"><tbody>{shortcuts.map((s) => <tr key={s.keys}><td><kbd>{s.keys}</kbd></td><td>{x(s.what)}</td></tr>)}</tbody></table>
    </Modal>
  )
}

export function About() {
  const { t } = useT()
  return (
    <Modal title={TOOL.name}>
      <img className="portrait" src="mandu.svg" alt={t('Logotipo do Mandu', 'Mandu logo')} />
      <p>{t('O Mandu foi criado para divulgar a ciência e aproximar a estatística de quem pesquisa, de iniciantes a pesquisadores experientes. A estatística não precisa ser impenetrável: com rigor e entendimento, é possível aplicar o método adequado a cada pergunta, replicar estudos e produzir novas análises. Assim, mais pessoas contribuem para o avanço da ciência.', 'Mandu was created to share science and bring statistics closer to those who do research, from beginners to experienced researchers. Statistics does not have to be impenetrable: with rigor and understanding, it is possible to apply the right method to each question, replicate studies and produce new analyses. That way, more people contribute to the advancement of science.')}</p>
      <p>{t('Análise de dados no navegador: modelagem de equações estruturais (PLS-SEM), descritivas, comparações, regressões, redes psicológicas e outras. Versão 4.0.', 'Data analysis in the browser: structural equation modeling (PLS-SEM), descriptives, comparisons, regressions, psychological networks and more. Version 4.0.')}</p>
      <p>{t('O núcleo rápido foi conferido número a número com o pacote seminr 2.5.0 do R, que também pode rodar aqui dentro (menu R, Conferir com o seminr).', 'The fast core was checked number by number against the R package seminr 2.5.0, which can also run in here (R menu, Check against seminr).')}</p>
      <p>
        {t('Software livre, distribuído sob a licença ', 'Free software, distributed under the ')}
        <a href="LICENSE.txt" target="_blank" rel="noreferrer">GNU GPL 3</a>
        {t('. Inclui o R e os pacotes seminr (GPL-3) e jsonlite (MIT).', '. Includes R and the packages seminr (GPL-3) and jsonlite (MIT).')}
      </p>
      <Author />
      <h3>{t('Referências', 'References')}</h3>
      <p>{t('Os limites da tela seguem Hair et al. (2021), livro de acesso aberto. Os de outras fontes aparecem ao lado, para comparar.', 'The cutoffs on screen follow Hair et al. (2021), an open access book. Those from other sources are shown next to them, for comparison.')}</p>
      <ul className="tips">
        {sortRefs(Object.keys(references) as RefKey[]).map((k) => (
          <li key={k}>
            {refParts(references[k].full).map((p, i) => (p.strong ? <b key={i}>{p.text}</b> : p.text))}
            {references[k].link ? <> <a href={references[k].link} target="_blank" rel="noreferrer">{t('Abrir', 'Open')}</a></> : null}
          </li>
        ))}
      </ul>
    </Modal>
  )
}
