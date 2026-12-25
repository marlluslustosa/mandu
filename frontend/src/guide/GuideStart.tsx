import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { exampleOf } from '../data/prefill.ts'
import { recipes, type Key } from '../data/recipes.ts'
import { CatalogList } from '../dialogs/Catalog.tsx'
import { allTopics, describe } from '../dialogs/topics.ts'
import { startTutorial } from '../help/startTutorial.ts'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { Modal } from '../ui/Modal.tsx'
import { guideExample, guideMine } from './start.ts'

/** Começo da análise guiada: primeiro a pergunta, depois com que dados. */
export function GuideStart() {
  const { t, x } = useT()
  const [key, setKey] = useState<Key | null>(null)
  const open = useProject((s) => s.project?.dataset?.name)
  if (!key) return (
    <Modal wide title={t('Análise guiada', 'Guided analysis')} lead={t('O que você quer saber? Escolha a pergunta, e a ferramenta mostra onde clicar, passo a passo, até o relatório.', 'What do you want to know? Choose the question, and the tool shows where to click, step by step, up to the report.')}>
      <CatalogList folded themes={allTopics(t).map((g) => ({ title: g.title, items: g.keys.map((k) => ({ ...describe(k, t), id: k, open: () => setKey(k) })) }))} />
    </Modal>
  )
  const d = describe(key, t)
  const option = (id: string, title: string, about: string, go: () => void) => <li key={id}><button onClick={go}><b>{title}</b><small>{about}</small></button></li>
  return (
    <Modal wide title={d.question} lead={d.lead} footer={<button className="button" onClick={() => setKey(null)}><ArrowLeft />{t('Outra pergunta', 'Another question')}</button>}>
      <section className="theme">
        <h3>{t('Treinar com um exemplo', 'Practice with an example')}</h3>
        <ul className="ready options">
          {key === 'model:pls' ? option('book', t('Desenhar o modelo do livro, do zero', 'Draw the model from the book, from scratch'), t('Reputação corporativa: criar os conceitos, ligar as setas e calcular', 'Corporate reputation: create the concepts, link the arrows and calculate'), () => void startTutorial()) : null}
          {recipes[key].map((r) => option(r.example, x(r.ask), x(exampleOf(r.example)!.title), () => void guideExample(key, r)))}
        </ul>
      </section>
      <section className="theme">
        <h3>{t('Fazer com os meus dados', 'Do it with my data')}</h3>
        <ul className="ready options">
          {open ? option('open', t('Usar os dados que estão abertos', 'Use the data that are open'), open, () => guideMine(key, false)) : null}
          {option('file', open ? t('Trazer outro arquivo', 'Bring another file') : t('Escolher o arquivo', 'Choose the file'), t('Excel, CSV, SPSS, Stata ou LibreOffice. Os dados não saem deste computador.', 'Excel, CSV, SPSS, Stata or LibreOffice. The data do not leave this computer.'), () => guideMine(key, true))}
        </ul>
      </section>
    </Modal>
  )
}
