import { Download, House, RotateCw } from 'lucide-react'
import { Component, type ReactNode } from 'react'
import { TOOL } from '../document/tool.ts'
import { useT, type T } from '../i18n.ts'
import { toFile } from '../state/fileText.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { download, safeName } from './files.ts'

/** Uma parte carregada só quando se usa pode faltar: sem internet, ou porque o site mudou de versão com a página aberta. */
const missingPart = (e: unknown) => /dynamically imported module|importing a module script|unable to preload/i.test(e instanceof Error ? e.message : String(e))
export const wentWrong = (e: unknown, t: T): string =>
  missingPart(e)
    ? t('Não foi possível carregar uma parte da ferramenta. Verifique a internet e recarregue a página; o projeto está salvo.', 'A part of the tool could not be loaded. Check the internet and reload the page; the project is saved.')
    : t('Um erro interrompeu esta ação. Recarregue a página e tente de novo; o projeto está salvo.', 'An error stopped this action. Reload the page and try again; the project is saved.')

/** No lugar da tela que falhou: explica, devolve o trabalho e deixa sair sem reabrir o mesmo projeto. */
export function Crashed({ error }: { error: unknown }) {
  const { t } = useT()
  const { project } = useProject.getState()
  const home = () => {
    useProject.getState().close()
    location.reload()
  }
  // Sem desenhar nem calcular nada: o erro pode estar justamente aí.
  const save = () => download(`${safeName(project!.name)}.mandu`, toFile(project), 'application/json')
  return (
    <main className="crash" role="alert">
      <h1>{t('Um erro parou esta tela', 'An error stopped this screen')}</h1>
      <p>{project
        ? t('Seu trabalho não se perdeu: ele fica salvo neste navegador, em Meus projetos. Para garantir, baixe também o arquivo do projeto.', 'Your work is not lost: it is saved in this browser, under My projects. To be safe, download the project file too.')
        : t('Recarregue a página. O que você já tinha feito continua em Meus projetos.', 'Reload the page. What you had already done is still under My projects.')}</p>
      <div className="crash-actions">
        <button className="button primary" onClick={() => location.reload()}><RotateCw />{t('Recarregar a página', 'Reload the page')}</button>
        {project ? <button className="button" onClick={save}><Download />{t('Baixar o projeto', 'Download the project')}</button> : null}
        <button className="button" onClick={home}><House />{t('Voltar ao Início', 'Back to Home')}</button>
      </div>
      <p>{t('Se o erro voltar, avise em', 'If the error comes back, report it at')} <a href={`${TOOL.url}/issues`} target="_blank" rel="noreferrer">{TOOL.url.replace('https://', '')}</a>{t(', com o texto abaixo.', ', with the text below.')}</p>
      <pre>{error instanceof Error ? `${error.name}: ${error.message}\n${error.stack ?? ''}` : String(error)}</pre>
    </main>
  )
}

/** Barreira: um erro ao desenhar a tela não deixa a página em branco. Em uma janela, só ela se fecha. */
export class Guarded extends Component<{ children: ReactNode; dialog?: boolean; t: T }, { error: unknown }> {
  state: { error: unknown } = { error: null }
  static getDerivedStateFromError(error: unknown) {
    return { error }
  }
  componentDidCatch(error: unknown) {
    if (!this.props.dialog) return
    const { set, toast } = useUi.getState()
    set({ dialog: null, chat: false })
    toast(wentWrong(error, this.props.t), 'error')
    this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return this.props.dialog ? null : <Crashed error={this.state.error} />
  }
}
