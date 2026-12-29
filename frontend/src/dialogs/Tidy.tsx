import { useMemo, useState } from 'react'
import { inspectData, tidyData } from '../data/prepare.ts'
import { asks, tidy } from '../data/tidy.ts'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { Modal } from '../ui/Modal.tsx'
import { Preview } from './Import.tsx'
import { TidyEditor, useTidying } from './TidyEditor.tsx'

/** Arruma a base que já está no projeto. */
export function Tidy() {
  const { t } = useT()
  const { set, toast } = useUi()
  const d = useProject((s) => s.project!.dataset!)
  const setDataset = useProject((s) => s.setDataset)
  const [{ columns, findings }] = useState(() => inspectData(d))
  const work = useTidying(() => findings)
  const after = useMemo(() => tidy(columns, work.findings), [columns, work.findings])
  const waiting = work.findings.filter(asks).length
  return (
    <Modal
      wide="full" title={t('Arrumar os dados', 'Tidy the data')}
      lead={t('Veja o que a ferramenta entendeu de cada coluna e mude o que precisar. O arquivo original não muda, e Ctrl+Z desfaz.', 'See what the tool understood about each column and change what you need. The original file does not change, and Ctrl+Z undoes.')}
      footer={
        <>
          <p className="hint footer-note">{!after.prepared.length ? t('Até aqui, nada muda na tabela.', 'So far, nothing changes in the table.') : waiting ? t(`${waiting === 1 ? 'Falta 1 decisão' : `Faltam ${waiting} decisões`}. Palavras em dúvida ficam em branco, e números ficam como estão.`, `${waiting === 1 ? '1 decision is' : `${waiting} decisions are`} missing. Words in doubt become blank, and numbers stay as they are.`) : null}</p>
          <button className="button" onClick={() => set({ dialog: null })}>{t('Cancelar', 'Cancel')}</button>
          <button className="button primary" disabled={!after.prepared.length} onClick={() => {
            setDataset(tidyData(d, work.findings))
            set({ dialog: null, view: 'data' })
            toast(t('Dados arrumados. O que foi feito está em Preparo feito.', 'Data tidied. What was done is in Preparation done.'), 'ok')
          }}>{t('Usar estes dados', 'Use these data')}</button>
        </>
      }
    >
      <TidyEditor work={work} columns={columns} ready={<Preview columns={after.columns} rows={columns[0]?.values.length ?? 0} missing={d.missingCodes} />} />
    </Modal>
  )
}
