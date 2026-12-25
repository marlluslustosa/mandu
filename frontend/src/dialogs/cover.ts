import type { Cover } from '../audit/log.ts'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'

/** A capa do projeto, igual nos dois documentos; em branco até a pessoa preencher. */
export function useCover(): Cover {
  const { t } = useT()
  const cover = useProject((s) => s.project!.cover)
  return cover ?? { title: t('Sumário executivo da análise', 'Executive summary of the analysis'), author: '', institution: '', program: '', city: '', year: String(new Date().getFullYear()) }
}
