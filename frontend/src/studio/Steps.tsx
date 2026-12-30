import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { describe } from '../dialogs/topics.ts'
import { useT, type T } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { localStore } from '../state/browserStore.ts'
import { useStudio } from './store.ts'

type Area = 'source' | 'console' | 'environment' | 'side'
interface Step { id: string; title: string; text: string; area: Area; done?: boolean }

const KEY = 'mandu.studio.passos'
/** Quem fecha o passo a passo não o vê de novo até pedir. */
export const stepsWanted = () => localStore.get(KEY) !== 'nao'
export const keepSteps = (on: boolean) => localStore.set(KEY, on ? 'sim' : 'nao')

function useSteps(t: T): Step[] {
  const { ready, did, about, tabs, files, plots } = useStudio()
  const own = useProject((s) => !!s.project?.dataset)
  const failed = did.includes('failed') && !did.includes('all')
  return [
    {
      id: 'open', area: 'console', done: ready === 'on', title: t('Espere o R abrir', 'Wait for R to open'),
      text: t('A barra do Console mostra quanto falta. Só a primeira vez demora. Os botões Executar são liberados no fim.', 'The bar in the Console shows how much is left. Only the first time takes long. The Run buttons are enabled at the end.'),
    },
    own
      ? {
        id: 'data', area: 'environment' as const, done: did.includes('table') || did.includes('all'), title: t('Conheça os dados', 'Get to know the data'),
        text: t('Em Ambiente, clique no nome da tabela. Cada linha é um caso, e cada coluna, uma pergunta ou medida. Para voltar ao código, clique na aba do script.', 'In Environment, click the name of the table. Each row is a case, and each column, a question or measure. To go back to the code, click the script tab.'),
      }
      : {
        id: 'bring', area: files.length ? 'side' as const : 'source' as const, done: tabs.length > 0, title: t('Traga um código', 'Bring some code'),
        text: t('Clique em um exemplo pronto, ou em Enviar arquivos para usar o seu script e a sua tabela.', 'Click a ready example, or Upload files to use your script and your table.'),
      },
    {
      id: 'line', area: 'source', done: did.includes('line') || did.includes('all'), title: t('Rode um comando', 'Run one command'),
      text: t('Clique em uma linha do script e aperte Executar, ou Ctrl+Enter. O comando e a resposta aparecem no Console, e o cursor desce para o próximo. As linhas que começam com # são só explicações.', 'Click a line of the script and press Run, or Ctrl+Enter. The command and the answer appear in the Console, and the cursor moves to the next one. Lines starting with # are only explanations.'),
    },
    {
      id: 'all', area: 'source', done: did.includes('all'), title: t('Rode o script inteiro', 'Run the whole script'),
      text: failed
        ? t('Algum comando deu erro. A explicação está no Console, em vermelho. Corrija e rode de novo.', 'Some command gave an error. The explanation is in the Console, in red. Fix it and run again.')
        : t('Use o botão à direita de Executar. Se o código precisar de pacotes, uma janela pergunta antes de baixá-los: aceite. O bootstrapping pode levar alguns minutos.', 'Use the button to the right of Run. If the code needs packages, a window asks before downloading them: accept. Bootstrapping may take a few minutes.'),
    },
    {
      id: 'read', area: plots.length ? 'side' : 'console', title: t('Leia o resultado', 'Read the result'),
      text: `${about ? t(`A pergunta desta análise é: ${describe(about, t).question} `, `The question of this analysis is: ${describe(about, t).question} `) : ''}${t('Suba no Console: cada comando está em azul, com a resposta logo abaixo. Os desenhos ficam em Gráficos.', 'Scroll up in the Console: each command is in blue, with its answer right below. Drawings stay in Plots.')}`,
    },
    {
      id: 'change', area: 'source', title: t('Mude algo e rode de novo', 'Change something and run again'),
      text: t('Troque um número ou o nome de uma coluna no código e rode só aquele comando. É assim que se aprende o que cada parte faz.', 'Change a number or a column name in the code and run only that command. That is how you learn what each part does.'),
    },
    {
      id: 'keep', area: 'side', title: t('Guarde o seu trabalho', 'Keep your work'),
      text: own
        ? t('O script fica salvo neste navegador. Para levá-lo, baixe-o em Arquivos. Em Voltar ao Mandu, os mesmos dados têm relatório com texto pronto.', 'The script is saved in this browser. To take it with you, download it in Files. In Back to Mandu, the same data have a report with ready text.')
        : t('O script fica salvo neste navegador. Para levá-lo, baixe-o em Arquivos.', 'The script is saved in this browser. To take it with you, download it in Files.'),
    },
  ]
}

/** O passo a passo da tela: anda sozinho quando a pessoa faz o que o passo pede. */
export function Steps({ close, point }: { close(): void; point(a: Area | null): void }) {
  const { t } = useT()
  const steps = useSteps(t)
  const [at, setAt] = useState(0)
  const now = steps[at]
  // Quem volta a um passo já feito fica nele; só o que se completa agora passa adiante.
  const count = steps.filter((s) => s.done).length
  const [seen, setSeen] = useState(0)
  if (seen !== count) {
    setSeen(count)
    // Quem roda tudo de uma vez pula o que já ficou feito.
    if (count > seen && now.done) setAt(steps.findIndex((s, i) => i > at && !s.done))
  }
  useEffect(() => { point(now.area); return () => point(null) }, [now.area, point])
  return (
    <aside className="st-steps" aria-label={t('Passo a passo', 'Step by step')}>
      <p className="st-count">{t(`Passo ${at + 1} de ${steps.length}`, `Step ${at + 1} of ${steps.length}`)}</p>
      <div aria-live="polite"><h2>{now.title}</h2><p>{now.text}</p></div>
      <button className="button small" disabled={!at} onClick={() => setAt(at - 1)}>{t('Anterior', 'Previous')}</button>
      {at < steps.length - 1
        ? <button className={`button small ${now.done || !('done' in now) ? 'primary' : ''}`} onClick={() => setAt(at + 1)}>{t('Próximo', 'Next')}</button>
        : <button className="button small primary" onClick={close}>{t('Terminar', 'Finish')}</button>}
      <button className="tool icon small" aria-label={t('Fechar o passo a passo', 'Close the step by step')} title={t('Fechar o passo a passo', 'Close the step by step')} onClick={close}><X /></button>
    </aside>
  )
}
