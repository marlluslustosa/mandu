import { definitionOf, type AnalysisId } from '../analyses/index.ts'
import { analysisIds } from '../analyses/compute.ts'
import { translator, type Lang } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { dataDefinition } from '../stats/index.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import type { Button, Reply } from './answer.ts'
import { cards } from './cards.ts'
import { deep } from './deep.ts'
import { askAbout } from './steps.ts'
import { rows } from './terms.ts'
import { normalize } from './text.ts'

/** Um termo da tela: o que está escrito nela e o que quer dizer. */
export interface Term { label: string; says: string; to?: string; /** O assunto trata só deste termo. */ full?: true }

/** Como está na tela, sem diferença de maiúsculas, aspas curvas ou espaços. */
const bare = (s: string) => s.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim()
interface Entry { start: string; end: string; exact: boolean; at?: string[]; row: (typeof rows)[number] }
const entries: Record<Lang, Entry[]> = { pt: [], en: [] }
for (const row of rows)
  for (const [k, lang] of (['pt', 'en'] as const).entries())
    for (const name of (k ? row[1] : row[0]).split('|')) {
      const [start = '', end = ''] = bare(name).split('*')
      entries[lang].push({ start, end, exact: !name.includes('*'), ...(row[5] ? { at: row[5].split(' ') } : {}), row })
    }

/** O termo escrito na tela. `at` é a análise aberta: “Peso” numa rede não é o peso do PLS. */
export function termOf(label: string, lang: Lang, at = ''): Term | null {
  const s = bare(label)
  const fits = entries[lang].filter((e) => (e.exact ? e.start === s : s.length > e.start.length + e.end.length && s.startsWith(e.start) && s.endsWith(e.end)))
  const best = fits.find((e) => e.at?.includes(at)) ?? fits.find((e) => !e.at) ?? (at ? undefined : fits[0])
  if (!best) return null
  const [, , pt, en, to] = best.row
  return { label, says: lang === 'pt' ? pt : en, ...(to ? { to } : {}), ...(ownTopic(best.row, lang) ? { full: true as const } : {}) }
}

/** Os campos de uma janela, na ordem em que aparecem. O que já se explica ao lado vale como explicação. */
function fieldsOf(place: string, lang: Lang): Term[] {
  const t = translator(lang)
  const [, id, analysis = ''] = place.split(':')
  const known = (labels: string[]) => labels.flatMap((l) => termOf(l, lang) ?? [])
  if (id === 'bootstrap') return known([t('Subamostras', 'Subsamples'), t('Semente aleatória', 'Random seed'), t('Tipo de teste', 'Test type'), t('Nível de significância', 'Significance level'), t('Intervalo de confiança', 'Confidence interval')])
  if (id === 'predict') return known([t('Grupos (folds)', 'Folds'), t('Repetições', 'Repetitions'), t('Predição a partir de', 'Predict from'), t('Semente aleatória', 'Random seed')])
  if (id === 'sample') return known([t('O que você vai testar', 'What you are going to test'), t('Efeito que você espera', 'Effect you expect'), t('Poder', 'Power'), t('Nível de significância', 'Significance level')])
  if (id === 'settings') return known([t('Tipo de estimação', 'Estimation type'), t('Esquema de ponderação', 'Weighting scheme'), t('Máximo de iterações', 'Maximum iterations'), t('Critério de parada', 'Stop criterion'), t('Valores ausentes', 'Missing values'), t('Pesos amostrais', 'Sampling weights')])
  const field = (f: { label: string; hint?: string; options?: { label: string }[] }): Term[] => {
    const own = termOf(f.label, lang, analysis)
    const says = own?.says ?? f.hint
    if (!says) return []
    const options = f.options?.length ? ` ${t('Opções:', 'Options:')} ${f.options.map((o) => o.label).join('; ')}.` : ''
    return [{ label: f.label, says: says + options, ...(own?.to ? { to: own.to } : {}) }]
  }
  if (id === 'data-analysis') {
    const d = dataDefinition(analysis as DataAnalysisId, t)
    return [...d.roles, ...(d.choices ?? []), ...d.fields].flatMap(field)
  }
  if (id === 'analysis' && (analysisIds as string[]).includes(analysis)) return definitionOf(analysis as AnalysisId, t).fields.flatMap(field)
  return []
}
/** Os títulos de colunas e de linhas das tabelas de uma parte do relatório que têm explicação. */
export function termsIn(section: Section, lang: Lang, at = ''): Term[] {
  // Um nome de linha com uma ou duas letras é de coluna dos dados, e não um termo.
  const labels = section.tables.flatMap((x) => [...(x.corner ? [x.corner] : []), ...x.columns, ...x.rows.map((r) => r.head).filter((h) => h.length > 2)])
  return [...new Set(labels)].flatMap((l) => termOf(l, lang, at) ?? [])
}
/** Tudo o que tem explicação na tela aberta, sem repetir a mesma. */
export function termsAt(place: string | null, section: Section | undefined, lang: Lang): Term[] {
  const list = place?.startsWith('janela:') ? fieldsOf(place, lang) : place?.startsWith('relatorio:') && section ? termsIn(section, lang, place.replace(/^relatorio:(data:)?/, '')) : []
  // As duas pontas do mesmo intervalo têm uma explicação só: o botão leva os dois nomes.
  const joined = new Map<string, Term>()
  for (const x of list) {
    const same = joined.get(x.says)
    if (!same) joined.set(x.says, x)
    else if (same.label.split(' · ').length < (place?.startsWith('janela:') ? 9 : 3)) joined.set(x.says, { ...same, label: `${same.label} · ${x.label}` })
  }
  return [...joined.values()]
}

const MOST = 20
/** A lista de termos da tela, cada um com o seu botão. */
export function listTerms(terms: Term[], lang: Lang): Reply {
  const t = translator(lang)
  return {
    text: [t('Estes são os termos das tabelas desta tela. Toque em um para saber o que ele quer dizer.', 'These are the terms in the tables on this screen. Tap one to learn what it means.')],
    buttons: terms.slice(0, MOST).map((term): Button => ({ label: term.label, term })),
  }
}
/** A explicação de um termo e, em seguida, o assunto dele e os outros termos da mesma tela. */
export function tellTerm(term: Term, terms: Term[], read: ReadonlySet<string>, lang: Lang): Reply {
  const t = translator(lang)
  const more: Button[] = term.to && cards[term.to] ? [{ ...askAbout(term.to, lang), ...(term.full ? { label: t('Ver a explicação completa', 'See the full explanation') } : {}) }] : []
  const at = terms.findIndex((x) => x.says === term.says)
  const others = [...terms.slice(at + 1), ...terms.slice(0, Math.max(0, at))].filter((x) => x.says !== term.says && !read.has(x.says) && !more.some((b) => b.label === x.label)).slice(0, 3)
  return { text: [term.says], buttons: [...more, ...others.map((x): Button => ({ label: x.label, term: x })), ...(terms.length > 1 ? [{ label: t('Ver todos os termos', 'See all the terms'), terms: true as const }] : [])] }
}

const asking: Record<Lang, RegExp> = {
  pt: /^(e |mas )?(o que (e|sao|significa|significam|quer dizer|querem dizer)|que e|que significa|como (leio|interpreto|entendo)|para que serve|explica|explique|significado d[eo]|defina) ((essa |esta |esse |este |a |o |as |os |um |uma )*(coluna |linha |campo |termo |palavra |tal )?(de |do |da )?)/,
  en: /^(and |but )?(what (is|are|does|do)|how do i (read|interpret)|explain|meaning of|define) ((the |this |that |a |an )*(column |row |field |term |word )?(of )?)/,
}
/** O termo já tem um assunto só dele, que responde melhor: o nome está no título do assunto. */
const ownTopic = ([pt, en, , , to]: Entry['row'], lang: Lang) => {
  if (!to) return false
  const title = ` ${normalize(`${deep[to]?.ask[lang === 'pt' ? 0 : 1] ?? ''} ${cards[to]?.name[lang === 'pt' ? 0 : 1] ?? ''}`.replace(/[?!]/g, ' '))} `
  return (lang === 'pt' ? pt : en).split('|').some((n) => n.length > 1 && title.includes(` ${normalize(n)} `))
}
/** “O que é PRI?”: a pergunta inteira pede um termo das tabelas que não é assunto do chat. */
export function termAsked(question: string, place: string | null, lang: Lang): Term | null {
  const text = normalize(question.replace(/[?!“”"]/g, ' ')).replace(asking[lang], '').replace(/ (mean|means|stand for|quer dizer|significa)$/, '').trim()
  if (!text) return null
  const at = place?.split(':').at(-1) ?? ''
  const fits = entries[lang].filter((e) => e.exact && e.start.length > 2 && normalize(e.start) === text)
  const best = fits.find((e) => e.at?.includes(at)) ?? fits.find((e) => !e.at) ?? fits[0]
  return best && !ownTopic(best.row, lang) ? termOf(best.start, lang, best.at?.[0] ?? '') : null
}
