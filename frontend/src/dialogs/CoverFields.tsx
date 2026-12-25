import type { Cover } from '../audit/log.ts'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'

type Key = Exclude<keyof Cover, 'study'>

/** Campos da capa. `title` diz qual dos dois documentos leva o título digitado. */
export function CoverFields({ cover, title }: { cover: Cover; title: 'title' | 'report' }) {
  const { t } = useT()
  const setCover = useProject((s) => s.setCover)
  const field = (key: Key, label: string, hint?: string) => (
    <label className="field">{label}
      <input value={cover[key] ?? ''} placeholder={hint} onChange={(e) => setCover({ ...cover, [key]: e.target.value })} />
    </label>
  )
  return (
    <fieldset className="cover-fields" data-private>
      <legend>{t('Capa', 'Cover')}</legend>
      {field('institution', t('Instituição', 'Institution'), t('Universidade…', 'University…'))}
      {field('program', t('Programa ou curso', 'Program or course'))}
      {field('author', t('Autoria', 'Author'), t('Seu nome completo', 'Your full name'))}
      {field(title, t('Título', 'Title'), title === 'report' ? t('Relatório de análise de dados', 'Data analysis report') : undefined)}
      {field('city', t('Cidade', 'City'))}
      {field('year', t('Ano', 'Year'))}
      <p className="hint">{t('Campos em branco ficam fora da capa. O que você digitar aqui é lembrado neste projeto.', 'Blank fields are left out of the cover. What you type here is remembered in this project.')}</p>
    </fieldset>
  )
}
