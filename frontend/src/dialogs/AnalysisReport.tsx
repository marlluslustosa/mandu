import { Copy, FileText } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import type { Study } from '../audit/log.ts'
import { buildAnalysis } from '../document/analysis.ts'
import { flat, type Block, type Rich } from '../document/blocks.ts'
import { useT } from '../i18n.ts'
import { useResults } from '../state/analysis.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { Modal } from '../ui/Modal.tsx'
import { CoverFields } from './CoverFields.tsx'
import { useCover } from './cover.ts'

const Text = ({ of }: { of: Rich }) => <>{of.map((x, i) => (x.bold ? <strong key={i}>{x.text}</strong> : x.italic ? <em key={i}>{x.text}</em> : x.text))}</>

function Piece({ b }: { b: Block }) {
  switch (b.kind) {
    case 'heading': return b.level === 1 ? <h3>{b.number} {b.text}</h3> : <h4>{b.number} {b.text}</h4>
    case 'p': return <p><Text of={b.text} /></p>
    case 'ref': return <p className="reference"><Text of={b.text} /></p>
    case 'items': return <ul>{b.items.map((x, i) => <li key={i}><Text of={x} /></li>)}</ul>
    case 'code': return <pre>{b.text}</pre>
    case 'figure': return <figure><figcaption>{b.label} – {b.caption}</figcaption><img alt={b.caption} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(b.svg)}`} style={{ aspectRatio: `${b.width} / ${b.height}`, width: b.width }} /></figure>
    case 'grid': return (
      <figure>
        <figcaption>{b.label} – {b.caption}</figcaption>
        <div className="table-scroll">
          <table className="data compact">
            <thead><tr>{b.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, i) => (i ? <td key={i} className={b.left[i] ? 'long' : 'num'}>{b.strong?.has(`${k},${i}`) ? <strong>{c}</strong> : c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
          </table>
        </div>
        {b.note ? <p className="hint">{b.note}</p> : null}
      </figure>
    )
  }
}

/** O relatório de análise: a pessoa lê aqui, copia ou baixa. */
export function AnalysisReport() {
  const { t, lang } = useT()
  const project = useProject((s) => s.project!)
  const setCover = useProject((s) => s.setCover)
  const toast = useUi((s) => s.toast)
  const results = useResults()
  const [busy, setBusy] = useState(false)
  const cover = useCover()
  // Digitar não espera o relatório ser refeito.
  const [late, given] = [useDeferredValue(project), useDeferredValue(cover)]
  const doc = useMemo(() => buildAnalysis({ project: late, results, cover: given, lang, now: new Date() }), [late, results, given, lang])
  const study: Study = cover.study ?? {}
  const about = (key: keyof Study, label: string, hint: string) => (
    <label className="field">{label}
      <textarea rows={2} value={study[key] ?? ''} placeholder={hint} onChange={(e) => setCover({ ...cover, study: { ...study, [key]: e.target.value } })} />
    </label>
  )
  const failed = (e: unknown) => toast(t(`Não foi possível gerar o documento: ${e instanceof Error ? e.message : String(e)}`, `The document could not be generated: ${e instanceof Error ? e.message : String(e)}`), 'error')
  const save = async (kind: 'pdf' | 'odt' | 'docx') => {
    setBusy(true)
    try {
      const { exportAnalysis } = await import('../document/export.ts')
      await exportAnalysis(kind, cover)
      toast(t('Relatório salvo na pasta de downloads.', 'Report saved to the downloads folder.'), 'ok')
    } catch (e) {
      failed(e)
    }
    setBusy(false)
  }
  const copy = () => {
    const text = doc.body.flatMap((b) => (b.kind === 'heading' ? [`${b.number ? `${b.number} ` : ''}${b.text}`] : b.kind === 'p' || b.kind === 'ref' ? [flat(b.text)] : [])).join('\n\n')
    navigator.clipboard.writeText(text).then(() => toast(t('Texto copiado.', 'Text copied.'), 'ok'), failed)
  }
  return (
    <Modal
      wide title={t('Relatório de análise', 'Analysis report')}
      lead={t('O texto é escrito por regras, a partir dos seus resultados, com os nomes das suas variáveis. O que elas significam e por que se relacionam fica para a sua teoria.', 'The text is written by rules, from your results, with the names of your variables. What they mean and why they relate is left to your theory.')}
      footer={
        <>
          <span className="hint grow" role="status">{busy ? t('Montando o documento…', 'Preparing the document…') : null}</span>
          <button className="button" onClick={copy}><Copy />{t('Copiar texto', 'Copy text')}</button>
          <button className="button" disabled={busy} onClick={() => void save('odt')}><FileText />{t('Baixar ODT', 'Download ODT')}</button>
          <button className="button" disabled={busy} onClick={() => void save('pdf')}><FileText />{t('Baixar PDF', 'Download PDF')}</button>
          <button className="button primary" disabled={busy} onClick={() => void save('docx')}><FileText />{t('Baixar Word', 'Download Word')}</button>
        </>
      }
    >
      <details className="more" data-private>
        <summary>{t('Capa e dados do estudo (opcional)', 'Cover and study details (optional)')}</summary>
        <CoverFields cover={cover} title="report" />
        <fieldset className="cover-fields wide">
          <legend>{t('Só você sabe', 'Only you know')}</legend>
          {about('goal', t('Objetivo do estudo', 'Aim of the study'), t('Ex.: verificar o que explica a satisfação', 'E.g.: find out what explains satisfaction'))}
          {about('who', t('Quem respondeu', 'Who answered'), t('Ex.: estudantes de graduação de uma universidade', 'E.g.: undergraduate students of one university'))}
          {about('how', t('Como os dados foram coletados', 'How the data were collected'), t('Ex.: questionário on-line, em março de 2026', 'E.g.: online questionnaire, in March 2026'))}
        </fieldset>
      </details>
      <article className="paper" data-private>{doc.body.map((b, i) => <Piece key={i} b={b} />)}</article>
    </Modal>
  )
}
