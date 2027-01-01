import { openedByR } from '../engines/local.ts'
import { FolderOpen } from 'lucide-react'
import { examples } from '../data/examples.ts'
import { Gallery } from '../dialogs/Gallery.tsx'
import { ExampleList, political, ProjectList } from '../dialogs/InfoDialogs.tsx'
import { CreditLine } from '../help/Credits.tsx'
import { useT } from '../i18n.ts'
import { useUi } from '../state/ui.ts'
import { describeLook, lookIds, looksNotice, useLook } from '../ui/look.ts'
import { openProjectFile, startBlank } from '../ui/files.ts'
import { startExample } from '../ui/recipes.ts'
import { LiveModel } from './LiveModel.tsx'
import { institutional } from '../data/institutional.ts'
import { music } from '../data/music.ts'

export function Start() {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const { look, setLook } = useLook()
  return (
    <main className="start">
      <section className="hero">
        <LiveModel />
        <div className="hero-copy">
          <h1>{t('PLS-SEM, bootstrapping, redes psicológicas e análises estatísticas,', 'PLS-SEM, bootstrapping, psychological networks and statistical analyses,')} <span>{t('no seu computador', 'on your computer')}</span></h1>
          <p className="hero-tests">{t('Também tem os testes estatísticos comuns: teste t, ANOVA, qui-quadrado, correlação, regressão, análise fatorial, testes não paramétricos e muitos outros.', 'It also has the common statistical tests: t-test, ANOVA, chi-square, correlation, regression, factor analysis, nonparametric tests and many others.')}</p>
          <p><strong>{t('Privacidade de dados em primeiro lugar.', 'Data privacy first.')}</strong> {t('Todos os cálculos são feitos aqui, no navegador, e seus dados não saem deste computador.', 'Every calculation is done here, in the browser, and your data never leave this computer.')}</p>
          <div className="hero-actions">
            <button className="hero-main" data-tour="import" onClick={() => set({ dialog: { id: 'import' } })}>{t('Usar meus dados', 'Use my data')}</button>
            <button className="hero-main hero-guide" onClick={() => set({ dialog: { id: 'guide' } })}>{t('Fazer análise guiada', 'Take a guided analysis')}</button>
            <button className="hero-main hero-guide" onClick={startBlank}>{t('Começar projeto do zero', 'Start a project from scratch')}</button>
            <button className="hero-link" onClick={() => void startExample(examples[0])}>{t('Ver um exemplo pronto', 'See a ready example')}</button>
          </div>
          <p className="hero-source">{t('Exemplo: reputação de empresas, com 344 respostas. Do livro aberto de Hair et al. (2021).', 'Example: corporate reputation, with 344 answers. From the open access book by Hair et al. (2021).')} <a href={examples[0].link} target="_blank" rel="noreferrer">{t('Ler o livro grátis', 'Read the book for free')}</a></p>
        </div>
      </section>
      <div className="start-columns">
        <section>
          <h2>{t('Continuar um projeto', 'Continue a project')}</h2>
          <ProjectList limit={5} />
          <p className="aside">{t('Já tem um código em R?', 'Do you already have R code?')} <button className="link" onClick={() => set({ studio: true })}>{t('Rode-o na tela RStudio-like', 'Run it on the RStudio-like screen')}</button></p>
          <button className="button" onClick={() => openProjectFile(t)}><FolderOpen />{t('Importar projeto (.mandu)', 'Import project (.mandu)')}</button>
          <p><button className="link" onClick={() => set({ dialog: { id: 'projects' } })}>{t('Todos os projetos', 'All projects')}</button></p>
          {openedByR ? null : <p className="aside">{t('Vai ficar sem internet?', 'Going to be without internet?')} <button className="link" onClick={() => set({ dialog: { id: 'offline' } })}>{t('Baixe tudo antes', 'Download everything first')}</button></p>}
          <fieldset className="look-cards">
            <legend>{t('Aparência da ferramenta', 'Appearance of the tool')}</legend>
            <p>{t('Escolha a que mais lembra o que você já usa. As funções e os resultados são os mesmos.', 'Choose the one closest to what you already use. The functions and the results are the same.')}</p>
            {lookIds.map((l) => (
              <label key={l} className={look === l ? 'is-active' : ''}>
                <input type="radio" name="look" checked={look === l} onChange={() => setLook(l)} />
                <span><b>{describeLook(l, t).name}</b><small>{describeLook(l, t).about}</small></span>
              </label>
            ))}
            <p className="hint">{looksNotice(t)}</p>
          </fieldset>
          <p className="aside">{t('Usa Stata?', 'Do you use Stata?')} <button className="link" onClick={() => set({ dialog: { id: 'stata' } })}>{t('Veja os comandos que funcionam aqui', 'See the commands that work here')}</button></p>
          {look !== 'sheet' ? <p className="aside">{t('Usa SmartPLS?', 'Do you use SmartPLS?')} <button className="link" onClick={() => set({ dialog: { id: 'smartpls' } })}>{t('Veja onde fica cada comando', 'See where each command is')}</button></p> : null}
        </section>
        <section>
          <h2>{t('Exemplos com dados públicos', 'Examples with public data')}</h2>
          <p>{t('Dados publicados em livros, artigos e pacotes do R, prontos para analisar. A fonte está em cada exemplo.', 'Data published in books, articles and R packages, ready to analyze. The source is in each example.')}</p>
          <ExampleList />
          <h3 className="gallery-title">{t('Avaliação institucional', 'Institutional evaluation')}</h3>
          <ExampleList of={institutional} />
          <h3 className="gallery-title">{t('Ciência política', 'Political science')}</h3>
          <ExampleList of={political} />
          <h3 className="gallery-title">{t('Música', 'Music')}</h3>
          <ExampleList of={music} />
        </section>
      </div>
      <section className="start-gallery">
        <h2>{t('Um exemplo pronto para cada análise', 'A ready example for each analysis')}</h2>
        <p>{t('Escolha uma pergunta: os dados abrem com a análise preenchida, e é só apertar Iniciar.', 'Choose a question: the data open with the analysis filled in, and you just press Start.')}</p>
        <Gallery />
      </section>
      <CreditLine />
    </main>
  )
}
