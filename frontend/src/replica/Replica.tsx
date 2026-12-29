import { Check, Play, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { describeEntry } from '../audit/phrases.ts'
import { record } from '../audit/record.ts'
import { describe } from '../dialogs/topics.ts'
import { TOOL } from '../document/tool.ts'
import { formatNumber, useT } from '../i18n.ts'
import { useAnalysis } from '../state/analysis.ts'
import { toFile } from '../state/fileText.ts'
import { useProject, type Project } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { download, safeName } from '../ui/files.ts'
import { Modal } from '../ui/Modal.tsx'
import { difference, stepName, verdictText } from './report.ts'
import { doAll, guideStep, solve, useReplicating } from './run.ts'
import { candidates, outcomeOf, replicaProject, verdictOf } from './study.ts'

const useOutcomes = (p: Project | null) => useMemo(() => (p?.replica ? p.replica.steps.map((s) => outcomeOf(s, p)) : []), [p])

/** Janela de quem recebe o estudo: de quem é, o que vai ser refeito e, no fim, a conferência. */
export function ReplicaDialog() {
  const { t, lang } = useT()
  const set = useUi((s) => s.set)
  const project = useProject((s) => s.project)
  const outcomes = useOutcomes(project)
  if (!project?.replica) return null
  const { replica } = project
  const left = outcomes.filter((o) => !o).length
  const same = outcomes.filter((o) => o && verdictOf(o) === 'same').length
  const finished = !left
  const rows = project.dataset?.rows ?? 0
  const lead = finished
    ? same === outcomes.length
      ? t('Todos os números são iguais aos do autor.', 'All the numbers are the same as those of the author.')
      : t(`${same} de ${outcomes.length} passos deram os números do autor. Veja abaixo os que mudaram.`, `${same} of ${outcomes.length} steps gave the author’s numbers. See below the ones that changed.`)
    : t('Este arquivo traz os dados, o modelo e os passos de um estudo. Refaça tudo aqui: a ferramenta confere cada número com o do autor.', 'This file brings the data, the model and the steps of a study. Redo everything here: the tool checks each number against the author’s.')
  return (
    <Modal
      wide title={finished ? t('Replicação concluída', 'Replication finished') : t('Refazer um estudo', 'Redo a study')} lead={lead}
      footer={finished ? (
        <button className="button primary" onClick={() => set({ dialog: null, view: 'report', section: 'replica' })}>{t('Ver no relatório', 'See in the report')}</button>
      ) : (
        <>
          <button className="button" onClick={() => void doAll()}><Play />{left < outcomes.length ? t('Executar os que faltam', 'Run the remaining ones') : t('Executar tudo de uma vez', 'Run everything at once')}</button>
          <button className="button primary" onClick={() => { set({ dialog: null, plan: true }); void guideStep(outcomes.findIndex((o) => !o)) }}>{t('Seguir passo a passo', 'Follow step by step')}</button>
        </>
      )}
    >
      <dl className="replica-about">
        <div><dt>{t('Estudo', 'Study')}</dt><dd>{project.name}</dd></div>
        {replica.author ? <div><dt>{t('Autoria', 'Authorship')}</dt><dd>{replica.author}</dd></div> : null}
        {replica.source ? <div><dt>{t('Publicação', 'Publication')}</dt><dd>{replica.source}</dd></div> : null}
        <div><dt>{t('Dados', 'Data')}</dt><dd>{t(`${formatNumber(rows, lang, 0)} casos e ${project.dataset?.columns.length ?? 0} colunas`, `${formatNumber(rows, lang, 0)} cases and ${project.dataset?.columns.length ?? 0} columns`)}</dd></div>
      </dl>
      {replica.message ? <p className="replica-message">{replica.message}</p> : null}
      <div className="table-scroll"><table className="data">
        <thead><tr><th>{t('Passo', 'Step')}</th><th className="num">{t('Números comparados', 'Numbers compared')}</th><th className="num">{t('Maior diferença', 'Largest difference')}</th><th>{t('Resultado', 'Result')}</th></tr></thead>
        <tbody>{replica.steps.map((s, i) => {
          const o = outcomes[i]
          return (
            <tr key={i}>
              <th scope="row">{i + 1}. {stepName(s, project, t)}{s.note ? <small className="hint">{s.note}</small> : null}</th>
              <td className="num">{o ? formatNumber(o.values, lang, 0) : ''}</td><td className="num">{o ? difference(o, lang, t) : ''}</td>
              <td>{o ? <span className={`mark ${verdictOf(o) === 'same' ? 'ok' : 'warn'}`}><i aria-hidden="true">{verdictOf(o) === 'same' ? '✓' : '!'}</i><span>{verdictText(o, t)}</span></span> : t('por fazer', 'to do')}</td>
            </tr>
          )
        })}</tbody>
      </table></div>
      {replica.history.length ? (
        <details className="more"><summary>{t('Como o autor preparou os dados', 'How the author prepared the data')}</summary>
          <p className="hint">{t('Os dados do arquivo já vêm assim; não é preciso refazer.', 'The data in the file already come this way; there is no need to redo it.')}</p>
          <ol className="replica-history">{replica.history.map((e, i) => <li key={i}>{describeEntry(e, lang)}</li>)}</ol>
        </details>
      ) : null}
    </Modal>
  )
}

/** O roteiro de quem refaz passo a passo, no pé da tela. */
export function ReplicaCard() {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const free = useUi((s) => s.plan && !s.guide && !s.dialog && s.tutorial === null)
  const project = useProject((s) => s.project)
  const busy = useAnalysis((s) => !!s.job)
  const running = useReplicating((s) => s.at !== null)
  const outcomes = useOutcomes(project)
  if (!free || busy || running || !project?.replica) return null
  const { steps } = project.replica
  const at = outcomes.indexOf(null)
  const next = steps[at]
  const last = at > 0 ? outcomes[at - 1] : null
  const same = outcomes.filter((o) => o && verdictOf(o) === 'same').length
  const said = { same: t('O passo anterior deu os mesmos números do autor.', 'The previous step gave the same numbers as the author.'), different: t('O passo anterior deu números diferentes dos do autor.', 'The previous step gave numbers different from the author’s.'), changed: t('No passo anterior você mudou as opções do autor, e os números podem ser outros.', 'In the previous step you changed the author’s options, and the numbers may be others.') }
  return (
    <aside className="plan" aria-label={t('Roteiro da replicação', 'Replication roadmap')}>
      <div>
        <h2>{next ? t(`Passo ${at + 1} de ${steps.length}: ${stepName(next, project, t)}`, `Step ${at + 1} of ${steps.length}: ${stepName(next, project, t)}`) : t('Você refez todos os passos do estudo', 'You redid all the steps of the study')}</h2>
        <p>
          {last ? `${said[verdictOf(last)]} ` : ''}
          {next ? next.note || describe(next.key, t).lead : t(`${same} de ${steps.length} com os mesmos números do autor. Veja a diferença de cada passo na conferência.`, `${same} of ${steps.length} with the same numbers as the author. See the difference of each step in the check.`)}
        </p>
        <ol>
          {steps.map((s, i) => {
            const o = outcomes[i]
            return <li key={i}><button className={i === at ? 'is-now' : ''} aria-current={i === at ? 'step' : undefined} title={o ? verdictText(o, t) : t('por fazer', 'to do')} onClick={() => void guideStep(i)}>{o ? verdictOf(o) === 'same' ? <Check aria-label={t('igual', 'same')} /> : '!' : `${i + 1}.`} {stepName(s, project, t)}</button></li>
          })}
        </ol>
      </div>
      {next ? <button className="button" onClick={() => void doAll()}>{t('Executar o resto', 'Run the rest')}</button> : null}
      {next
        ? <button className="button primary" onClick={() => void guideStep(at)}>{at ? t('Fazer o próximo', 'Do the next one') : t('Começar', 'Start')}</button>
        : <button className="button primary" onClick={() => set({ dialog: { id: 'replica' } })}>{t('Ver a conferência', 'See the check')}</button>}
      <button className="tool icon small" aria-label={t('Fechar o roteiro', 'Close the roadmap')} onClick={() => { set({ plan: false }); useUi.getState().toast(t('Para voltar: Ajuda, Roteiro da replicação.', 'To come back: Help, Replication roadmap.')) }}><X /></button>
    </aside>
  )
}

/** Janela do autor: escolhe os passos, escreve o que observar em cada um e salva o arquivo. */
export function ReplicaFile() {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const project = useProject((s) => s.project!)
  const { steps, left } = useMemo(() => candidates(project), [project])
  const [off, setOff] = useState<ReadonlySet<number>>(() => new Set(steps.flatMap((s, i) => (s.spare ? [i] : []))))
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [author, setAuthor] = useState(project.cover?.author ?? '')
  const [source, setSource] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  // Sem o cálculo do modelo, as análises dele ficariam sem ponto de partida.
  const needed = (i: number) => steps[i].key === 'model:pls' && steps.some((s, k) => k !== i && s.model === steps[i].model && !off.has(k))
  const chosen = steps.flatMap((s, i) => (off.has(i) && !needed(i) ? [] : [{ ...s, ...(notes[i]?.trim() ? { note: notes[i].trim() } : {}) }]))
  const save = async () => {
    setBusy(true)
    const name = `${safeName(project.name)} - ${t('replicação', 'replication')}.mandu`
    try {
      const p = await replicaProject(project, chosen, { author: author.trim(), source: source.trim(), message: message.trim(), tool: `${TOOL.name} ${TOOL.version}` }, solve)
      download(name, toFile(p), 'application/json')
      record({ kind: 'file', what: 'replica', name })
      set({ dialog: null })
      useUi.getState().toast(t('Arquivo salvo na pasta de downloads. Quem o abrir em Importar refaz o seu estudo e confere os números.', 'File saved to the downloads folder. Whoever opens it with Import redoes your study and checks the numbers.'), 'ok')
    } catch {
      setBusy(false)
      useUi.getState().toast(t('Não foi possível criar o arquivo. Confira se o modelo está sendo calculado.', 'The file could not be created. Check that the model is being calculated.'), 'error')
    }
  }
  return (
    <Modal
      wide title={t('Arquivo de replicação', 'Replication file')}
      lead={t('Leva os seus dados, o seu modelo e os cálculos que você fez, com as mesmas opções e sementes. Quem abrir o arquivo refaz tudo, guiado ou de uma vez, e vê se os números são iguais aos seus.', 'Takes your data, your model and the calculations you did, with the same options and seeds. Whoever opens the file redoes everything, guided or at once, and sees whether the numbers match yours.')}
      footer={
        <>
          <button className="button" onClick={() => set({ dialog: null })}>{t('Cancelar', 'Cancel')}</button>
          <button className="button primary" disabled={busy || !chosen.length} onClick={() => void save()}>{busy ? t('Preparando…', 'Preparing…') : t('Salvar o arquivo', 'Save the file')}</button>
        </>
      }
    >
      <div className="fields">
        <p className="notice">{t('Os dados vão dentro do arquivo. Antes de publicar, confira se nenhuma coluna identifica as pessoas.', 'The data go inside the file. Before publishing, check that no column identifies people.')}</p>
        <label className="field">{t('Quem assina o estudo', 'Who signs the study')}<input value={author} onChange={(e) => setAuthor(e.target.value)} /></label>
        <label className="field">{t('Referência ou endereço da publicação (se houver)', 'Reference or address of the publication (if any)')}<input value={source} onChange={(e) => setSource(e.target.value)} /></label>
        <label className="field">{t('Recado para quem vai refazer (se quiser)', 'Message to whoever will redo it (if you want)')}<textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
      </div>
      <h3>{t('Passos que vão no arquivo', 'Steps that go in the file')}</h3>
      {steps.length ? null : <p>{t('Ainda não há cálculos. Calcule o modelo ou faça uma análise primeiro.', 'There are no calculations yet. Calculate the model or do an analysis first.')}</p>}
      <ol className="replica-steps">
        {steps.map((s, i) => (
          <li key={i}>
            <label><input type="checkbox" checked={!off.has(i) || needed(i)} disabled={needed(i)} onChange={(e) => setOff((x) => { const n = new Set(x); if (e.target.checked) n.delete(i); else n.add(i); return n })} /> {stepName(s, project, t)}</label>
            <input aria-label={t(`O que observar em ${stepName(s, project, t)}`, `What to look at in ${stepName(s, project, t)}`)} placeholder={t('O que observar neste passo (se quiser)', 'What to look at in this step (if you want)')} value={notes[i] ?? ''} onChange={(e) => setNotes({ ...notes, [i]: e.target.value })} />
          </li>
        ))}
      </ol>
      {left ? <p className="hint">{t(`${left} ${left === 1 ? 'cálculo ficou de fora: foi feito' : 'cálculos ficaram de fora: foram feitos'} antes de uma mudança no modelo ou nos dados, ou em uma versão antiga da ferramenta. Refaça para incluir.`, `${left} ${left === 1 ? 'calculation was' : 'calculations were'} left out: done before a change in the model or the data, or in an old version of the tool. Redo to include.`)}</p> : null}
    </Modal>
  )
}

