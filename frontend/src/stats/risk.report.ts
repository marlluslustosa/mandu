import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import type { Range, Risk } from './risk.ts'
import { cases, from, named, num, percent, pvalue, range95 } from './text.ts'

const count = (v: number) => ({ v, digits: 0 })
/** Casos a mais, ou a menos, em linguagem de gente. */
export function riskSection(of: Risk, t: T): Section {
  const r = { ...of, exposed: named(of.exposure, of.exposed), other: named(of.exposure, of.other), happened: named(of.event, of.happened) }
  const [a, b, c, d] = r.cells
  const k = r.risks
  const sure = r.test.p < 0.05
  const two = (v: Range, show: (x: number) => string | number) => [show(v.value), show(v.low), show(v.high)].map((v2, i) => ({ v: v2, digits: 2, strong: !i }))
  const plain = (v: number) => v
  const pct = (v: number) => percent(v, t, 1)
  const s = r.strata
  const moved = s && Math.abs(Math.log(s.odds.value / s.crude.odds)) > Math.log(1.1)
  const apart = s?.same && s.same.p < 0.05
  const more = k && k.risks[0] > k.risks[1]
  return {
    id: 'risk', group: 'data', title: t(`Risco: ${r.event} conforme ${r.exposure}`, `Risk: ${r.event} by ${r.exposure}`),
    lead: `${t(`Compara com que frequência acontece “${r.happened}” em “${r.exposed}” e em “${r.other}”.`, `Compares how often “${r.happened}” happens in “${r.exposed}” and in “${r.other}”.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      { text: t('Razão de 1: o risco é igual nos dois lados. Se a faixa de 95% não inclui o 1, a diferença não se explica só pelo acaso.', 'Ratio of 1: the risk is the same on both sides. If the 95% range does not include 1, the difference is not explained by chance alone.'), source: '' },
      ...(s ? [from('mantel1959', t('Mantel-Haenszel: compara dentro de cada grupo e junta os resultados. Se muda muito em relação à conta sem separar, o grupo estava confundindo a comparação.', 'Mantel-Haenszel: compares within each group and joins the results. If it changes a lot from the calculation without separating, the group was confounding the comparison.'))] : []),
      ...(r.hidden ? [from('vanderweele2017', t('Valor E: a força que algo não medido precisaria ter, ligado aos dois lados, para explicar sozinho o resultado. Perto de 1, o resultado é frágil.', 'E-value: the strength that something not measured would need to have, linked to both sides, to explain the result on its own. Close to 1, the result is fragile.'))] : []),
    ],
    tables: [
      { title: t('Quantos casos?', 'How many cases?'), corner: r.exposure, columns: [r.happened, named(r.event, r.not), t('Risco', 'Risk')], rows: [{ head: r.exposed, cells: [count(a), count(b), { v: a + b ? pct(a / (a + b)) : null, strong: true }] }, { head: r.other, cells: [count(c), count(d), { v: c + d ? pct(c / (c + d)) : null, strong: true }] }] },
      {
        title: t('Qual o tamanho da diferença?', 'How large is the difference?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value'), ...range95(t)],
        rows: [
          ...(k ? [{ head: t('Razão de riscos', 'Risk ratio'), cells: two(k.ratio, plain) }, { head: t('Diferença de riscos', 'Risk difference'), cells: two(k.gap, pct) }] : []),
          ...(r.odds ? [{ head: t('Razão de chances', 'Odds ratio'), cells: two(r.odds, plain) }] : []),
          ...(k?.due ? [{ head: t('Dos casos expostos, parte ligada à exposição', 'Of the exposed cases, share linked to the exposure'), cells: two(k.due, pct) }] : []),
        ],
        note: `${t('Valor-p', 'P-value')} (${r.test.exact ? t('teste exato de Fisher', "Fisher's exact test") : t('qui-quadrado', 'chi-square')}): ${r.test.p < 0.001 ? t('< 0,001', '< 0.001') : num(r.test.p, t, 3)}. ${t('Em estudos que partem dos casos e escolhem os controles, use só a razão de chances: o risco ali depende de quantos controles se escolheu.', 'In studies that start from the cases and choose the controls, use only the odds ratio: the risk there depends on how many controls were chosen.')}`,
      },
      ...(k ? [{
        title: t('Em termos práticos', 'In practical terms'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value')], rows: [
          ...(Number.isFinite(k.needed) ? [{ head: t('Um caso a mais ou a menos a cada', 'One more or one fewer case for every'), cells: [count(Math.ceil(k.needed))] }] : []),
          ...(k.population === undefined ? [] : [{ head: t('De todos os casos, parte ligada à exposição', 'Of all cases, share linked to the exposure'), cells: [{ v: pct(k.population) }] }]),
          ...(r.hidden ? [{ head: t('Valor E', 'E-value'), cells: [{ v: r.hidden.value, digits: 2 }] }, { head: t('Valor E para a faixa chegar ao 1', 'E-value for the range to reach 1'), cells: [{ v: r.hidden.edge, digits: 2 }] }] : []),
        ], note: t('O número de casos a mais ou a menos é o NNT quando a exposição protege, e o NNH quando faz mal.', 'The number of more or fewer cases is the NNT when the exposure protects, and the NNH when it harms.'),
      }] : []),
      ...(r.rates ? [{
        title: t('Contando o tempo de acompanhamento', 'Counting the follow-up time'), corner: r.exposure, columns: [t('Acontecimentos', 'Events'), t('Tempo somado', 'Total time'), t('A cada 1.000 de tempo', 'Per 1,000 of time')],
        rows: [r.exposed, r.other].map((head, i) => ({ head, cells: [count(r.rates!.events[i]), { v: r.rates!.time[i], digits: 1 }, { v: 1000 * r.rates!.rates[i], digits: 2 }] })),
        note: t(`Razão entre as taxas: ${num(r.rates.ratio.value, t)}, com faixa de 95% de ${num(r.rates.ratio.low, t)} a ${num(r.rates.ratio.high, t)} (exata).`, `Ratio between the rates: ${num(r.rates.ratio.value, t)}, with a 95% range from ${num(r.rates.ratio.low, t)} to ${num(r.rates.ratio.high, t)} (exact).`),
      }] : []),
      ...(s ? [{
        title: t(`E comparando dentro de cada ${s.name}?`, `And comparing within each ${s.name}?`), corner: t('Comparação', 'Comparison'), columns: [t('Razão de chances', 'Odds ratio'), t('Razão de riscos', 'Risk ratio'), t('Casos', 'Cases')],
        rows: [...s.each.map((x) => ({ head: named(s.name, x.level), cells: [{ v: Number.isFinite(x.odds) ? x.odds : null, digits: 2 }, { v: x.ratio, digits: 2 }, count(x.cells.reduce((p, q) => p + q, 0))] })),
          { head: t('Sem separar', 'Without separating'), cells: [{ v: s.crude.odds, digits: 2 }, { v: s.crude.ratio, digits: 2 }, { v: null }] },
          { head: t('Juntando os grupos (Mantel-Haenszel)', 'Joining the groups (Mantel-Haenszel)'), cells: [{ v: s.odds.value, digits: 2, strong: true }, { v: s.ratio.value, digits: 2, strong: true }, { v: null }] }],
        note: t(`Faixa de 95%: chances, ${num(s.odds.low, t)} a ${num(s.odds.high, t)}; riscos, ${num(s.ratio.low, t)} a ${num(s.ratio.high, t)}.`, `95% range: odds, ${num(s.odds.low, t)} to ${num(s.odds.high, t)}; risks, ${num(s.ratio.low, t)} to ${num(s.ratio.high, t)}.`),
      }, {
        title: t('Testes dentro dos grupos', 'Tests within the groups'), corner: t('Teste', 'Test'), columns: [t('Qui-quadrado', 'Chi-square'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)], detail: true,
        rows: [{ head: t('Há ligação dentro dos grupos? (Mantel-Haenszel)', 'Is there a link within the groups? (Mantel-Haenszel)'), cells: [{ v: s.test.stat, digits: 2 }, count(1), { v: s.test.p, p: true }] }, ...(s.same ? [{ head: t('A razão muda de um grupo para outro? (Breslow-Day)', 'Does the ratio change from one group to another? (Breslow-Day)'), cells: [{ v: s.same.stat, digits: 2 }, count(s.same.df), { v: s.same.p, p: true }] }] : [])],
      }] : []),
    ],
    ...(s && s.each.length > 1 && k ? { bars: [{ title: t('Risco em cada lado', 'Risk on each side'), rows: [{ name: r.exposed, v: k.risks[0] }, { name: r.other, v: k.risks[1] }] }] } : {}),
    advice: [
      !k ? t('Um dos lados não teve nenhum caso. As razões não podem ser calculadas: relate os números da primeira tabela.', 'One of the sides had no cases. The ratios cannot be computed: report the numbers in the first table.')
        : !sure ? t('Não há evidência de que o risco seja diferente entre os dois lados.', 'There is no evidence that the risk differs between the two sides.')
          : more ? t(`O risco em “${r.exposed}” é ${num(k.ratio.value, t, 1)} vezes o de “${r.other}”: ${pct(k.risks[0])} contra ${pct(k.risks[1])}.`, `The risk in “${r.exposed}” is ${num(k.ratio.value, t, 1)} times that of “${r.other}”: ${pct(k.risks[0])} against ${pct(k.risks[1])}.`)
            : t(`O risco em “${r.exposed}” é ${percent(1 - k.ratio.value, t)} menor que em “${r.other}”: ${pct(k.risks[0])} contra ${pct(k.risks[1])}.`, `The risk in “${r.exposed}” is ${percent(1 - k.ratio.value, t)} lower than in “${r.other}”: ${pct(k.risks[0])} against ${pct(k.risks[1])}.`),
      s && apart ? t(`A ligação muda conforme ${s.name}. Relate cada grupo em separado, e não o número que junta todos.`, `The link changes with ${s.name}. Report each group separately, and not the number that joins them all.`) : '',
      s && !apart ? (moved ? t(`Parte da diferença vinha de ${s.name}: a razão de chances passa de ${num(s.crude.odds, t)} para ${num(s.odds.value, t)} quando se compara dentro dos grupos. Relate a segunda.`, `Part of the difference came from ${s.name}: the odds ratio goes from ${num(s.crude.odds, t)} to ${num(s.odds.value, t)} when comparing within the groups. Report the second.`) : t(`Separar por ${s.name} quase não muda o resultado.`, `Separating by ${s.name} hardly changes the result.`)) : '',
      r.hidden && sure ? (r.hidden.edge < 1.5 ? t('O valor E é baixo: algo não medido, de força pequena, bastaria para explicar o resultado.', 'The E-value is low: something not measured, of small strength, would be enough to explain the result.') : t(`Para explicar o resultado, algo não medido teria de multiplicar por ${num(r.hidden.value, t, 1)} tanto a chance de exposição quanto o risco.`, `To explain the result, something not measured would have to multiply by ${num(r.hidden.value, t, 1)} both the chance of exposure and the risk.`)) : '',
      t('Diferença de risco não é prova de causa: veja se a exposição veio antes e o que mais distingue os dois lados.', 'A difference in risk is not proof of cause: check whether the exposure came first and what else distinguishes the two sides.'),
    ].filter(Boolean),
  }
}
export function riskScript(r: Risk, t: T, all: string): string {
  const f = (v: string, yes: string, no: string) => `factor(as.character(d[[${text2r(v)}]]), levels = ${list2r([yes, no])})`
  const cols = [r.exposure, r.event, ...(r.strata ? [r.strata.name] : []), ...(r.time ? [r.time] : [])]
  return `# ${t('Risco em tabelas de dois por dois; requer', 'Risk in two-by-two tables; requires')} install.packages("epiR")
d <- na.omit(${all}[${list2r([...new Set(cols)])}])
x <- ${f(r.exposure, r.exposed, r.other)}
y <- ${f(r.event, r.happened, r.not)}
print(table(x, y)); print(${r.test.exact ? 'fisher.test(table(x, y))' : 'chisq.test(table(x, y), correct = FALSE)'})
${r.strata ? `s <- d[[${text2r(r.strata.name)}]]\nprint(mantelhaen.test(table(x, y, s), correct = FALSE))\n` : ''}if (requireNamespace("epiR", quietly = TRUE)) {
  print(epiR::epi.2by2(table(x, y), method = "cohort.count"))${r.strata ? '\n  print(epiR::epi.2by2(table(x, y, s), method = "cohort.count"))' : ''}${r.rates && r.time ? `
  tempo <- tapply(d[[${text2r(r.time)}]], x, sum); casos <- tapply(y == ${text2r(r.happened)}, x, sum)
  print(epiR::epi.2by2(cbind(casos, tempo), method = "cohort.time"))` : ''}
}
${r.hidden ? `rr <- ${r.risks!.ratio.value < 1 ? '1 / ' : ''}(mean(y[x == ${text2r(r.exposed)}] == ${text2r(r.happened)}) / mean(y[x == ${text2r(r.other)}] == ${text2r(r.happened)}))\ncat("${t('Valor E', 'E-value')}:", rr + sqrt(rr * (rr - 1)), "\\n")\n` : ''}`
}
