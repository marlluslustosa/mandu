import { uid, type Column, type Dataset } from '../model/types.ts'
import { inspectData, prepareData, preparedText, tidyData, type Recipe } from './prepare.ts'
import { detach, toScale, type Finding, type ScaleFinding } from './tidy.ts'
import type { T } from '../i18n.ts'

/** O que foi feito com uma base e pode ser feito de novo em outra, na ordem. */
export type Step = { do: 'tidy'; findings: Finding[] } | { do: 'recipe'; recipe: Recipe }
export const stepsOf = (d: Dataset | null | undefined): Step[] => (d?.steps ?? []) as Step[]

/** As decisões tomadas antes, aplicadas às colunas da planilha nova. O que é novo continua como pergunta. */
export function carry(now: Finding[], before: Finding[], columns: Column[]): Finding[] {
  // Uma pergunta que foi tratada à parte continua à parte.
  let all = now
  for (const b of before) if (b.kind === 'scale') for (const c of b.columns) {
    const f = all.find((x): x is ScaleFinding => x.kind === 'scale' && x.columns.includes(c))
    if (f && f.columns.length > 1 && f.columns.some((x) => !b.columns.includes(x))) {
      all = detach(all, f, c, columns)
    }
  }
  return all.map((f): Finding => {
    const b = before.find((x) => f.columns.length && f.columns.every((c) => x.columns.includes(c)) && (x.kind === f.kind || (x.kind === 'scale' && f.kind === 'category')))
    if (!b) return f
    switch (b.kind) {
      case 'number': case 'odd': {
        if (f.kind !== b.kind) return f
        const known = f.open.filter((d) => d.answer in b.map)
        const g = { ...f, map: { ...f.map, ...Object.fromEntries(known.map((d) => [d.answer, b.map[d.answer]])) }, open: f.open.filter((d) => !known.includes(d)) }
        return g.kind === 'number' && b.kind === 'number' ? { ...g, on: b.on } as Finding : g as Finding
      }
      case 'category': {
        if (f.kind !== 'category') return f
        const decided = (a: string) => a in b.counts && !b.open.some((d) => d.answer === a)
        return { ...f, map: { ...f.map, ...Object.fromEntries(Object.entries(b.map).filter(([a, to]) => a in f.counts && to in f.counts)) }, open: f.open.filter((d) => !decided(d.answer)) }
      }
      case 'scale': {
        const g = f.kind === 'category' ? toScale(f) : f.kind === 'scale' ? f : null
        if (!g) return f
        const seen = new Set([...b.slots.flat(), ...b.blank, ...b.open.map((d) => d.answer)])
        const fresh = Object.keys(g.counts).filter((a) => !seen.has(a))
        const doubts = new Map([...g.open, ...b.open].map((d) => [d.answer, d]))
        // O que já foi mantido como veio, como um 6 que estava certo, não está em nenhum lugar da escala.
        const kept = (a: string) => a in b.counts && !seen.has(a)
        const open = Object.keys(g.counts).filter((a) => (fresh.includes(a) && !kept(a)) || b.open.some((d) => d.answer === a)).map((a) => ({ ...doubts.get(a), answer: a, count: g.counts[a] }))
        // Uma resposta nova que a leitura de agora entendeu, com a escala do mesmo tamanho, fica onde está.
        const place = (a: string) => (g.slots.length === b.slots.length && g.start === b.start ? g.slots.findIndex((s) => s.includes(a)) : -1)
        return {
          ...g, as: b.as, start: b.start, blank: [...b.blank, ...g.blank.filter((a) => !seen.has(a))], removed: b.removed.filter((a) => g.counts[a]),
          slots: b.slots.map((s, i) => [...s, ...fresh.filter((a) => !kept(a) && place(a) === i)]), open: open.filter((d) => place(d.answer) < 0 && !g.blank.includes(d.answer)),
        }
      }
      case 'many': case 'thousand': case 'merged': case 'repeated': return f.kind === b.kind ? ({ ...f, on: b.on ?? f.on } as Finding) : f
      case 'codes': return f.kind === 'codes' ? { ...f, on: b.on, names: { ...f.names, ...Object.fromEntries(Object.entries(b.names).filter(([a]) => a in f.counts)) } } : f
      case 'out': return f.kind === 'out' ? { ...f, keep: b.keep.filter((c) => f.columns.includes(c)) } : f
      default: return f
    }
  })
}

const needs = (r: Recipe): string[] => ('columns' in r && r.kind !== 'scores' ? r.columns : 'column' in r ? [r.column] : [])
/** Refaz na base nova os preparos da antiga, menos o primeiro, que a própria importação já mostrou. */
export function repeatSteps(d: Dataset, steps: Step[], t: T): { dataset: Dataset; done: number; lost: string[] } {
  let [dataset, done] = [d, 0]
  const lost: string[] = []
  for (const s of steps) {
    const names = new Set(dataset.columns.map((c) => c.name))
    if (s.do === 'tidy') {
      const { columns, findings } = inspectData(dataset)
      const next = tidyData(dataset, carry(findings, s.findings, columns))
      if (next !== dataset) done++
      dataset = next
      continue
    }
    const missing = needs(s.recipe).filter((c) => !names.has(c))
    const labels = s.recipe.kind === 'labels' ? { ...s.recipe, labels: Object.fromEntries(Object.entries(s.recipe.labels).filter(([c]) => names.has(c))) } : s.recipe
    const r = missing.length ? 'none' : prepareData(dataset, labels)
    if (typeof r === 'string') {
      // Sem nada a preencher ou a tirar, o preparo já está feito.
      if (missing.length || r !== 'none') lost.push(preparedText({ id: uid('p'), kind: s.recipe.kind, made: 'name' in s.recipe ? [s.recipe.name] : [], count: 0, from: needs(s.recipe), ...('how' in s.recipe ? { how: s.recipe.how } : {}) }, t))
      continue
    }
    dataset = r.dataset
    done++
  }
  return { dataset, done, lost }
}
