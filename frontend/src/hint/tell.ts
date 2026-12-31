import { formatNumber, type Lang, translator } from '../i18n.ts'
import type { Model } from '../model/types.ts'
import { significant } from '../report/build.ts'
import type { Results } from '../state/analysis.ts'

/** "A, B e C", cortado quando a lista é longa. */
export function join(names: string[], lang: Lang, most = 5): string {
  const t = translator(lang)
  const over = names.length - most
  const list = over > 1 ? [...names.slice(0, most), t(`mais ${over}`, `${over} more`)] : names
  return new Intl.ListFormat(lang === 'pt' ? 'pt-BR' : 'en-US', { type: 'conjunction' }).format(list)
}

/** Conta em palavras o que o desenho diz e, se já houver cálculo, o que os números dizem. */
export function tellModel(m: Model, r: Results, lang: Lang): string[] {
  const t = translator(lang)
  const name = new Map(m.constructs.map((c) => [c.id, c.name]))
  const into = new Map<string, string[]>()
  for (const p of m.paths) into.set(p.target, [...(into.get(p.target) ?? []), p.source])
  const from = new Set(m.paths.map((p) => p.source))
  const targets = m.constructs.filter((c) => into.has(c.id))
  const out = [
    t('Cada círculo é uma ideia que não se mede direto, como satisfação. Por isso ela é medida por várias perguntas, os retângulos. Cada seta é uma hipótese: uma ideia ajuda a explicar a outra.',
      'Each circle is an idea that cannot be measured directly, such as satisfaction. That is why it is measured by several questions, the rectangles. Each arrow is a hypothesis: one idea helps to explain another.'),
  ]
  if (!targets.length) {
    out.push(t(`O seu desenho tem ${join(m.constructs.map((c) => c.name), lang)}, ainda sem setas entre eles.`, `Your drawing has ${join(m.constructs.map((c) => c.name), lang)}, still with no arrows between them.`))
    return out
  }
  const says = targets.slice(0, 5).map((c) => {
    const causes = into.get(c.id)!
    const list = join(causes.map((id) => name.get(id)!), lang)
    return causes.length > 1 ? t(`${list} explicam ${c.name}`, `${list} explain ${c.name}`) : t(`${list} explica ${c.name}`, `${list} explains ${c.name}`)
  })
  const rest = targets.length - says.length
  out.push(`${t('O seu desenho diz que', 'Your drawing says that')} ${says.join('; ')}${rest ? t(`; e assim por diante, com mais ${rest}`, `; and so on, with ${rest} more`) : ''}.`)
  const middle = targets.filter((c) => from.has(c.id)).map((c) => c.name)
  if (middle.length)
    out.push(middle.length === 1
      ? t(`${middle[0]} fica no meio do caminho: parte do efeito pode passar por ali. É o que se chama de mediação.`, `${middle[0]} is in the middle of the way: part of the effect may pass through it. This is called mediation.`)
      : t(`${join(middle, lang)} ficam no meio do caminho: parte do efeito pode passar por ali. É o que se chama de mediação.`, `${join(middle, lang)} are in the middle of the way: part of the effect may pass through them. This is called mediation.`))
  for (const x of m.moderations.slice(0, 2)) {
    const p = m.paths.find((q) => q.id === x.path)
    if (p) out.push(t(`${name.get(x.moderator)} pode deixar mais forte ou mais fraca a ligação de ${name.get(p.source)} com ${name.get(p.target)}. É uma moderação.`, `${name.get(x.moderator)} may make the link from ${name.get(p.source)} to ${name.get(p.target)} stronger or weaker. This is a moderation.`))
  }

  const { input, estimate: e, bootstrap: b } = r
  if (!input || !e) return out
  const number = (v: number, digits: number) => formatNumber(v, lang, digits)
  const at = new Map(e.ids.map((id, i) => [id, i]))
  // As ideias em que o desenho termina são as que a pesquisa quer explicar.
  const ends = targets.filter((c) => !from.has(c.id))
  for (const c of (ends.length ? ends : targets).slice(0, 2)) {
    const id = input.constructId[c.id]
    const i = at.get(id)
    const r2 = i === undefined ? null : e.r2[i]
    if (i === undefined || r2 === null) continue
    const forces = input.spec.paths.filter(([, to]) => to === id).map(([a]) => ({ name: input.label[a], v: e.paths[at.get(a)!]?.[i] ?? 0 })).sort((x, y) => Math.abs(y.v) - Math.abs(x.v))
    const [top] = forces
    out.push([
      t(`Pelos seus dados, o modelo explica ${number(r2 * 100, 0)}% do que varia em ${c.name}.`, `According to your data, the model explains ${number(r2 * 100, 0)}% of what varies in ${c.name}.`),
      forces.length > 1 ? t(`A ligação mais forte é a de ${top.name} (${number(top.v, 2)}).`, `The strongest link is the one from ${top.name} (${number(top.v, 2)}).`) : '',
    ].filter(Boolean).join(' '))
  }
  if (!b) out.push(t('Falta saber quais dessas ligações não são obra do acaso. É o que o Bootstrapping responde.', 'What is missing is knowing which of these links are not due to chance. That is what Bootstrapping answers.'))
  else {
    const sure = b.paths.filter((x) => significant(x.stat, b.alpha)).length
    const all = b.paths.length
    out.push(sure === all ? t('O Bootstrapping mostrou que nenhuma dessas ligações parece ser obra do acaso.', 'Bootstrapping showed that none of these links seems to be due to chance.')
      : t(`No Bootstrapping, ${sure} de ${all} ligações tiveram significância. As outras podem ser obra do acaso.`, `In Bootstrapping, ${sure} of ${all} links were significant. The others may be due to chance.`))
  }
  return out
}
