import type { T } from '../i18n.ts'
import type { Cell, Section } from '../report/types.ts'
import { list2r, text2r } from './columns.ts'
import { coef, from, num, pvalue, range95 } from './text.ts'
import type { Step, Waves } from './waves.ts'

const line = (e: Step, strong = true): Cell[] => [{ ...coef(e.b), strong: strong && e.p < 0.05 }, coef(e.se), { v: e.p, p: true }, coef(e.low), coef(e.high)]
const heads = (t: T) => [t('Efeito', 'Effect'), t('Erro-padrão', 'Standard error'), pvalue(t), ...range95(t)]
/** No momento da entrada e depois: quantas vezes o maior desvio visto antes precisaria se repetir para apagar o efeito. */
export function holds(r: Waves): { most: number; times: number } | null {
  const [pre, first] = [r.path.filter((x) => x.at < 0), r.path.find((x) => x.at === 0)]
  const most = Math.max(0, ...pre.map((x) => Math.abs(x.b)))
  if (!pre.length || !first || !(most > 0) || first.p >= 0.05) return null
  return { most, times: Math.min(Math.abs(first.low), Math.abs(first.high)) / most }
}
export const since = (k: number, t: T) => (k < 0 ? t(`${-k} ${k === -1 ? 'momento' : 'momentos'} antes`, `${-k} ${k === -1 ? 'period' : 'periods'} before`) : k ? t(`${k} ${k === 1 ? 'momento' : 'momentos'} depois`, `${k} ${k === 1 ? 'period' : 'periods'} after`) : t('No momento da entrada', 'At the time of entry'))
export function wavesSection(r: Waves, t: T): Section {
  const o = r.overall
  const sure = o.p < 0.05
  const bad = r.parallel && r.parallel.p < 0.05
  const after = r.path.filter((x) => x.at >= 0)
  const grows = after.length > 2 ? Math.sign(o.b) * (after.at(-1)!.b - after[0].b) : 0
  const h = holds(r)
  const apart = Math.abs(r.plain.b - o.b) > 0.25 * Math.abs(o.b) && Math.abs(r.plain.b - o.b) > o.se
  const range = r.path.flatMap((x) => [x.low, x.high])
  const [lo, hi] = [Math.min(0, ...range), Math.max(0, ...range)]
  const pad = (hi - lo) * 0.06
  const control = r.against === 'never' ? t(`quem nunca entrou (${r.never})`, `those who never entered (${r.never})`) : t('quem ainda não tinha entrado', 'those who had not entered yet')
  const left = [r.partial && t(`${r.partial} sem todos os momentos`, `${r.partial} without all the periods`), r.early && t(`${r.early} que já tinham entrado no primeiro momento`, `${r.early} that had already entered in the first period`), r.alone && t(`${r.alone} que entraram sem companhia na sua data`, `${r.alone} that entered alone on their date`)].filter(Boolean).join(t(' e ', ' and '))
  return {
    id: 'waves', group: 'data', title: t(`Entradas em datas diferentes: ${r.outcome}`, `Entries on different dates: ${r.outcome}`),
    lead: t(`Compara a mudança de ${r.outcome} em cada grupo de entrada com a de ${control}. ${r.n} unidades de ${r.unit} em ${r.moments.length} momentos${left ? `; ficaram de fora ${left}` : ''}.`, `Compares the change in ${r.outcome} in each entry group with that of ${control}. ${r.n} units of ${r.unit} in ${r.moments.length} periods${left ? `; left out: ${left}` : ''}.`),
    criteria: [
      from('callaway2021', t('Cada grupo que entrou na mesma data tem o seu efeito, sempre contra quem não tinha entrado. Depois se tira a média.', 'Each group that entered on the same date has its own effect, always against those who had not entered. Then the mean is taken.')),
      from('goodmanbacon2021', t('A conta comum, com um efeito só, compara também quem entrou depois com quem já tinha entrado, e pode errar até o sinal.', 'The ordinary calculation, with a single effect, also compares those who entered later with those who had already entered, and can even get the sign wrong.')),
      from('rambachan2023', t('Antes da entrada, o efeito deveria ser zero. Se não é, os grupos já andavam separados, e é preciso perguntar quanto desse desvio apagaria o resultado.', 'Before entry, the effect should be zero. If it is not, the groups were already moving apart, and one must ask how much of that deviation would erase the result.')),
    ],
    tables: [
      { title: t('Entrar fez diferença?', 'Did entering make a difference?'), corner: t('Quem entrou em', 'Those who entered in'), columns: [...heads(t), t('Unidades', 'Units')], rows: [{ head: t('Todos', 'All'), cells: [...line(o), { v: r.cohorts.reduce((s, c) => s + c.n, 0), digits: 0 }] }, ...r.cohorts.map((c) => ({ head: String(c.start), cells: [...line(c), { v: c.n, digits: 0 }] }))], note: t('Média dos momentos a partir da entrada de cada grupo. “Todos” pesa os grupos pelo tamanho. Os valores-p não descontam o número de comparações.', 'Mean of the periods from the entry of each group. “All” weights the groups by size. The p-values do not account for the number of comparisons.') },
      { title: t('E com o passar do tempo?', 'And as time goes by?'), corner: t('Em relação à entrada', 'Relative to entry'), columns: heads(t), rows: r.path.map((x) => ({ head: since(x.at, t), cells: line(x) })), note: t('As linhas de antes da entrada servem de conferência: deveriam ficar perto de zero.', 'The rows before entry serve as a check: they should stay close to zero.') },
      ...(r.parallel ? [{ title: t('Os grupos andavam juntos antes?', 'Were the groups moving together before?'), corner: t('Teste', 'Test'), columns: [t('Qui-quadrado', 'Chi-square'), t('Graus de liberdade', 'Degrees of freedom'), pvalue(t)], rows: [{ head: t('Todos os momentos antes da entrada são zero', 'All periods before entry are zero'), cells: [{ v: r.parallel.stat, digits: 2 }, { v: r.parallel.df, digits: 0 }, { v: r.parallel.p, p: true }] }] }] : []),
      { title: t('E a conta comum?', 'And the ordinary calculation?'), corner: t('Conta', 'Calculation'), columns: heads(t), rows: [{ head: t('Por grupo de entrada', 'By entry group'), cells: line(o) }, { head: t('Um efeito só para todos', 'A single effect for all'), cells: line(r.plain, false) }] },
      { title: t('Cada grupo em cada momento', 'Each group at each period'), corner: t('Entrada e momento', 'Entry and period'), columns: heads(t), detail: true, rows: r.cells.map((c) => ({ head: t(`Entrou em ${c.start}, medido em ${c.time}`, `Entered in ${c.start}, measured in ${c.time}`), cells: line(c) })) },
    ],
    scatters: [{
      title: t('Efeito antes e depois da entrada, com a faixa de 95%', 'Effect before and after entry, with the 95% range'), x: t('Momentos desde a entrada', 'Periods since entry'), y: t(`Efeito em ${r.outcome}`, `Effect on ${r.outcome}`), whole: true, zero: true, cross: { x: -0.5 },
      points: r.path.map((x) => ({ x: x.at, y: x.b })), lines: [{ name: t('Efeito', 'Effect'), points: r.path.map((x): [number, number] => [x.at, x.b]) }, { name: t('Faixa de 95%', '95% range'), points: r.path.map((x): [number, number] => [x.at, x.low]) }, { name: '', points: r.path.map((x): [number, number] => [x.at, x.high]) }],
      xRange: [r.path[0].at - 0.3, r.path.at(-1)!.at + 0.3], yRange: [lo - pad, hi + pad],
    }],
    advice: [
      sure ? t(`Entrar ${o.b > 0 ? 'aumentou' : 'diminuiu'} ${r.outcome} em ${num(Math.abs(o.b), t, 3)}, em média.`, `Entering ${o.b > 0 ? 'increased' : 'decreased'} ${r.outcome} by ${num(Math.abs(o.b), t, 3)}, on average.`) : t(`Não há evidência de que entrar tenha mudado ${r.outcome}.`, `There is no evidence that entering changed ${r.outcome}.`),
      sure && grows > o.se ? t('O efeito cresce com o tempo.', 'The effect grows over time.') : sure && -grows > o.se ? t('O efeito enfraquece com o tempo.', 'The effect weakens over time.') : '',
      bad ? t('Os grupos já andavam separados antes da entrada. O efeito pode ser só a continuação dessa diferença: não o trate como causa.', 'The groups were already moving apart before entry. The effect may just be the continuation of that difference: do not treat it as a cause.') : r.parallel ? t('Antes da entrada, não há sinal de que os grupos andassem separados. Isso apoia a comparação, mas não a prova.', 'Before entry, there is no sign that the groups were moving apart. This supports the comparison, but does not prove it.') : r.path.some((x) => x.at < 0) ? t('São poucas unidades para testar se os grupos andavam juntos antes. Veja no gráfico se os pontos antes da entrada ficam perto de zero.', 'There are too few units to test whether the groups were moving together before. See in the chart whether the points before entry are close to zero.') : t('Não há momentos antes da entrada para conferir se os grupos andavam juntos. Diga isso como limitação.', 'There are no periods before entry to check whether the groups were moving together. State this as a limitation.'),
      h ? (h.times < 1 ? t(`Cuidado: um desvio do tamanho do maior já visto antes da entrada (${num(h.most, t, 3)}) bastaria para o efeito do primeiro momento deixar de ser claro.`, `Careful: a deviation the size of the largest seen before entry (${num(h.most, t, 3)}) would be enough for the effect of the first period to stop being clear.`) : t(`O efeito do primeiro momento resistiria a um desvio de até ${num(h.times, t, 1)} vezes o maior visto antes da entrada.`, `The effect of the first period would withstand a deviation of up to ${num(h.times, t, 1)} times the largest seen before entry.`)) : '',
      apart ? t(`A conta comum daria ${num(r.plain.b, t, 3)}: é por isso que não se deve usá-la quando as entradas têm datas diferentes.`, `The ordinary calculation would give ${num(r.plain.b, t, 3)}: that is why it should not be used when entries have different dates.`) : '',
      r.cohorts.some((c) => c.n < 5) ? t('Há grupos de entrada com menos de cinco unidades: o efeito deles é pouco certo.', 'There are entry groups with fewer than five units: their effect is not very certain.') : '',
    ].filter(Boolean),
  }
}
export function wavesScript(r: Waves, t: T, all: string): string {
  const [u, m, s, y] = [r.unit, r.time, r.start, r.outcome].map(text2r)
  return `# ${t('Diferenças em diferenças com entradas em datas diferentes; requer', 'Difference in differences with entries on different dates; requires')} install.packages("did")
if (requireNamespace("did", quietly = TRUE)) local({
d <- ${all}[${list2r([r.unit, r.time, r.start, r.outcome])}]
d <- d[complete.cases(d[c(${u}, ${m}, ${y})]), ]
d[[${s}]][is.na(d[[${s}]])] <- 0 # 0 = ${t('nunca entrou', 'never entered')}
names(d) <- c("unidade", "momento", "entrada", "y"); d$unidade <- as.integer(factor(d$unidade))
${r.alone ? `# ${t('Quem entrou sozinho na sua data fica de fora, como no Mandu.', 'Those who entered alone on their date are left out, as in Mandu.')}\nsos <- with(unique(d[c("unidade", "entrada")]), table(entrada)); d <- d[d$entrada == 0 | !d$entrada %in% names(sos)[sos == 1], ]\n` : ''}${r.against === 'later' && r.never === 1 ? `# ${t('O Mandu também não compara com uma unidade só; o pacote compara, e os últimos momentos saem diferentes.', 'Mandu also does not compare with a single unit; the package does, and the last periods come out different.')}\n` : ''}a <- did::att_gt(yname = "y", tname = "momento", idname = "unidade", gname = "entrada", data = d, control_group = "${r.against === 'never' ? 'nevertreated' : 'notyettreated'}", bstrap = FALSE, cband = FALSE)
print(summary(a)); print(did::aggte(a, type = "dynamic", bstrap = FALSE, cband = FALSE)); print(did::aggte(a, type = "group", bstrap = FALSE, cband = FALSE))
})
`
}
