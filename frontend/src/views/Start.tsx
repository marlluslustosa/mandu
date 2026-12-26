import { FolderOpen } from 'lucide-react'
import { examples } from '../data/examples.ts'
import { Gallery } from '../dialogs/Gallery.tsx'
import { ExampleList, ProjectList } from '../dialogs/InfoDialogs.tsx'
import { CreditLine } from '../help/Credits.tsx'
import { useT } from '../i18n.ts'
import { useUi } from '../state/ui.ts'
import { openProjectFile } from '../ui/files.ts'
import { startExample } from '../ui/recipes.ts'
import { LiveModel } from './LiveModel.tsx'

export function Start() {
  const { t } = useT()
  const set = useUi((s) => s.set)
  return (
    <main className="start">
      <section className="hero">
        <LiveModel />
        <div className="hero-copy">
          <h1>{t('PLS-SEM, bootstrapping e redes psicológicas,', 'PLS-SEM, bootstrapping and psychological networks,')} <span>{t('no seu computador', 'on your computer')}</span></h1>
          <p><strong>{t('Privacidade de dados em primeiro lugar.', 'Data privacy first.')}</strong> {t('Todos os cálculos são feitos aqui, no navegador, e seus dados não saem deste computador.', 'Every calculation is done here, in the browser, and your data never leave this computer.')}</p>
          <div className="hero-actions">
            <button className="hero-main" data-tour="import" onClick={() => set({ dialog: { id: 'import' } })}>{t('Usar meus dados', 'Use my data')}</button>
            <button className="hero-main hero-guide" onClick={() => set({ dialog: { id: 'guide' } })}>{t('Fazer análise guiada', 'Take a guided analysis')}</button>
            <button className="hero-link" onClick={() => void startExample(examples[0])}>{t('Abrir o exemplo do livro', 'Open the example from the book')}</button>
          </div>
        </div>
      </section>
      <div className="start-columns">
        <section>
          <h2>{t('Continuar um projeto', 'Continue a project')}</h2>
          <ProjectList limit={5} />
          <button className="button" onClick={() => openProjectFile(t)}><FolderOpen />{t('Importar projeto (.mandu)', 'Import project (.mandu)')}</button>
          <p><button className="link" onClick={() => set({ dialog: { id: 'projects' } })}>{t('Todos os projetos', 'All projects')}</button></p>
          <p className="aside">{t('Usa SmartPLS?', 'Do you use SmartPLS?')} <button className="link" onClick={() => set({ dialog: { id: 'smartpls' } })}>{t('Veja onde fica cada comando', 'See where each command is')}</button></p>
        </section>
        <section>
          <h2>{t('Exemplos da literatura', 'Examples from the literature')}</h2>
          <ExampleList />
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
