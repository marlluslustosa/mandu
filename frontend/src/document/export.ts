import type { Cover } from '../audit/log.ts'
import { record } from '../audit/record.ts'
import { translator, useLangStore } from '../i18n.ts'
import { toPng } from '../report/figure.tsx'
import { useProject } from '../state/project.ts'
import { download, safeName } from '../ui/files.ts'
import { currentResults } from '../state/analysis.ts'
import { buildAnalysis } from './analysis.ts'
import type { Doc } from './blocks.ts'
import { buildDocument } from './build.ts'
import { docToWord } from './docx.ts'
import { toOdt } from './odt.ts'
import { layout, toPdf, type Pictures } from './pdf.ts'

async function picturesOf(doc: Doc): Promise<Pictures> {
  const pictures: Pictures = new Map()
  for (const b of doc.body) if (b.kind === 'figure') pictures.set(b.id, new Uint8Array(await (await toPng(b)).arrayBuffer()))
  return pictures
}

/** O relatório de análise, com o texto escrito por regras a partir dos resultados que valem agora. */
export async function exportAnalysis(kind: 'pdf' | 'odt' | 'docx', cover: Cover): Promise<string> {
  const { lang } = useLangStore.getState()
  const project = useProject.getState().project!
  const doc = buildAnalysis({ project, results: currentResults(), cover, lang, now: new Date() })
  const pictures = await picturesOf(doc)
  const blob = kind === 'pdf' ? await toPdf(doc, pictures) : kind === 'odt' ? toOdt(doc, pictures, await layout(doc, pictures)) : docToWord(doc, pictures)
  const name = `${safeName(project.name)} - ${translator(lang)('relatório de análise', 'analysis report')}.${kind}`
  record({ kind: 'file', what: `analysis-${kind}`, name })
  download(name, blob)
  return name
}

/** Gera e baixa o documento de passos. O arquivo sai com tudo o que foi feito até o clique. */
export async function exportSteps(kind: 'pdf' | 'odt', cover: Cover): Promise<string> {
  const { lang } = useLangStore.getState()
  const project = useProject.getState().project!
  const doc = buildDocument({ project, cover, lang, now: new Date() })
  const pictures = await picturesOf(doc)
  const blob = kind === 'pdf' ? await toPdf(doc, pictures) : toOdt(doc, pictures, await layout(doc, pictures))
  const name = `${safeName(project.name)} - ${translator(lang)('passos da execução', 'execution steps')}.${kind}`
  record({ kind: 'file', what: kind === 'pdf' ? 'steps-pdf' : 'steps-odt', name })
  download(name, blob)
  return name
}
