import type { T } from '../i18n.ts'
import type { Cell, Section, Table } from '../report/types.ts'
import { from, num, percent } from '../stats/text.ts'
import type { Change, Neighbor, Plausibility } from './plausibility.ts'

/** A mudança em uma frase curta: "sem A → B", "com A → B". */
export const changeName = (c: Change, t: T, L: (id: string) => string): string => {
  const link = c.kind === 'path' ? `${L(c.from)} → ${L(c.to)}` : c.kind === 'covariance' ? `${L(c.from)} ↔ ${L(c.to)}` : t(`${L(c.from)} medindo também ${L(c.to)}`, `${L(c.from)} also measuring ${L(c.to)}`)
  return c.op === 'add' ? t(`com ${link}`, `with ${link}`) : t(`sem ${link}`, `without ${link}`)
}
/** Uma probabilidade perto de 0 ou de 1 não pode parecer certeza. */
export const chance = (p: number, t: T): string => (p < 0.001 ? t('menos de 0,1%', 'less than 0.1%') : p > 0.999 ? t('mais de 99,9%', 'more than 99.9%') : percent(p, t, 1))
const chanceCell = (p: number, t: T): Cell => ({ v: p < 0.001 ? '< 0,1%'.replace(',', t(',', '.')) : p > 0.999 ? '> 99,9%'.replace(',', t(',', '.')) : percent(p, t, 1) })
/** Raftery (1995): força da evidência pela diferença de BIC entre dois modelos. */
export const strength = (gap: number): 0 | 1 | 2 | 3 => (gap > 10 ? 3 : gap > 6 ? 2 : gap > 2 ? 1 : 0)
const SHOWN = 10

export function plausibilitySection(r: Plausibility, t: T, label: (id: string) => string): Section {
  const name = (m: Neighbor) => (m.change ? changeName(m.change, t, label) : t('O seu modelo', 'Your model'))
  const rank = r.models.findIndex((m) => !m.change)
  const own = r.models[rank]
  const rival = r.models[rank ? 0 : 1]
  const count = r.models.length
  const ahead = rank ? own.gap - rival.gap : rival.gap - own.gap
  const force = [t('fraca', 'weak'), t('positiva', 'positive'), t('forte', 'strong'), t('muito forte', 'very strong')][strength(ahead)]
  const top = r.models.slice(0, SHOWN)
  const shown = top.includes(own) ? top : [...top, own]
  const rows = (list: Neighbor[]) => list.map((m) => ({
    head: name(m),
    cells: [{ ...chanceCell(m.p, t), strong: !m.change }, { v: m.gap, digits: 1 }, { v: m.df, digits: 0 }, { v: m.cfi }, { v: m.rmsea }, { v: m.srmr }],
  }))
  const columns = [t('Probabilidade', 'Probability'), t('BIC a mais ou a menos', 'BIC above or below'), t('Graus de liberdade', 'Degrees of freedom'), 'CFI', 'RMSEA', 'SRMR']
  const equal = r.models.filter((m) => m.same.length)
  const goal = percent(r.target, t)
  const good = own.p >= r.target
  const tables: Table[] = [
    {
      title: t('Os modelos mais plausíveis', 'The most plausible models'), corner: t('Modelo', 'Model'), columns, rows: rows(shown),
      note: t(`${count} modelos comparados: o seu e ${count - 1} vizinhos, cada um com uma ligação a mais ou a menos. BIC menor é melhor; o do seu modelo é o zero. ${r.n} casos completos.`, `${count} models compared: yours and ${count - 1} neighbors, each with one link more or less. A lower BIC is better; that of your model is the zero. ${r.n} complete cases.`),
    },
    {
      title: t('Quanto confiar no seu modelo', 'How much to trust your model'), corner: '', columns: [t('Valor', 'Value')],
      rows: [
        { head: t('Posição entre os modelos', 'Rank among the models'), cells: [{ v: t(`${rank + 1}º de ${count}`, `${rank + 1} of ${count}`) }] },
        { head: t('Probabilidade, com todos em pé de igualdade antes dos dados', 'Probability, with all on an equal footing before the data'), cells: [{ ...chanceCell(own.p, t), strong: true }] },
        { head: t('Probabilidade, se a teoria já dava ao seu modelo uma vantagem pequena', 'Probability, if theory already gave your model a small advantage'), cells: [chanceCell(own.led, t)] },
        { head: t(`Confiança prévia que levaria o seu modelo a ${goal}`, `Prior confidence that would take your model to ${goal}`), cells: [chanceCell(r.needed, t)] },
      ],
      note: t('Vantagem pequena: antes dos dados, cada vizinho tinha 0,8 da chance do seu modelo. A confiança prévia responde: quão certo eu precisaria estar, antes de ver os dados, para acreditar no modelo depois deles?', 'Small advantage: before the data, each neighbor had 0.8 of the chance of your model. The prior confidence answers: how sure would I have to be, before seeing the data, to believe in the model after them?'),
    },
    ...(count > SHOWN ? [{ title: t('Todos os modelos comparados', 'All the models compared'), corner: t('Modelo', 'Model'), detail: true, columns, rows: rows(r.models) }] : []),
    ...(equal.length ? [{
      title: t('Modelos que nenhum dado separa', 'Models that no data can tell apart'), corner: t('Modelo', 'Model'), detail: true, columns: [t('Dá o mesmo ajuste que', 'Gives the same fit as')],
      rows: equal.map((m) => ({ head: name(m), cells: [{ v: m.same.map((c) => changeName(c, t, label)).join('; ') }] })),
      note: t('São formas diferentes de escrever o mesmo ajuste; contam uma vez só. Só a teoria escolhe entre elas.', 'They are different ways of writing the same fit; they count only once. Only theory chooses among them.'),
    }] : []),
  ]
  return {
    id: 'plausibility', group: 'more', title: t('Plausibilidade do modelo', 'Model plausibility'),
    lead: t('Um ajuste bom não prova que o modelo é o certo: outro, quase igual, pode combinar melhor com os dados. Aqui o seu modelo disputa com os vizinhos, aqueles que têm uma ligação a mais ou a menos.', 'A good fit does not prove that the model is the right one: another, almost the same, may match the data better. Here your model competes with its neighbors, those with one link more or less.'),
    criteria: [
      from('pesigan2026', t('Probabilidade alta: entre os modelos comparados, é o que os dados mais apoiam. Ela não diz que o modelo é verdadeiro, nem compara com modelos muito diferentes.', 'High probability: among the models compared, it is the one the data support most. It does not say that the model is true, nor does it compare with very different models.')),
      from('wu2020', t('A probabilidade sai do BIC de cada modelo, que premia o ajuste e cobra por ligação a mais.', 'The probability comes from the BIC of each model, which rewards fit and charges for each extra link.')),
      from('raftery1995', t('Diferença de BIC entre dois modelos: até 2, evidência fraca; de 2 a 6, positiva; de 6 a 10, forte; acima de 10, muito forte.', 'BIC difference between two models: up to 2, weak evidence; 2 to 6, positive; 6 to 10, strong; above 10, very strong.')),
      from('maccallum1992', t('Mudar o modelo só porque a lista mandou ajusta o desenho a esta amostra, e não ao fenômeno.', 'Changing the model only because the list says so fits the drawing to this sample, not to the phenomenon.')),
    ],
    bars: [{ title: t('Probabilidade de cada modelo', 'Probability of each model'), rows: shown.map((m) => ({ name: name(m), v: m.p, ...(m.change ? {} : { status: rank ? 'warn' as const : 'ok' as const }) })), limit: r.target, limitName: goal }],
    tables,
    advice: [
      !rank
        ? good ? t(`O seu modelo é o mais plausível entre ${count}: ${chance(own.p, t)}. Os vizinhos não oferecem nada melhor.`, `Your model is the most plausible among ${count}: ${chance(own.p, t)}. The neighbors offer nothing better.`)
          : t(`O seu modelo é o mais plausível entre ${count}, mas com ${chance(own.p, t)}, abaixo dos ${goal} pedidos. O segundo colocado, ${name(rival)}, tem ${chance(rival.p, t)}: os dados ainda não separam bem os dois.`, `Your model is the most plausible among ${count}, but with ${chance(own.p, t)}, below the ${goal} asked for. The runner-up, ${name(rival)}, has ${chance(rival.p, t)}: the data do not separate the two well yet.`)
        : t(`O seu modelo ficou em ${rank + 1}º lugar entre ${count}, com ${chance(own.p, t)}. O mais plausível é o modelo ${name(rival)}, com ${chance(rival.p, t)}.`, `Your model came ${rank + 1} out of ${count}, with ${chance(own.p, t)}. The most plausible is the model ${name(rival)}, with ${chance(rival.p, t)}.`),
      t(`A evidência a favor do ${rank ? 'primeiro colocado' : 'seu modelo contra o segundo'} é ${force} (diferença de BIC de ${num(ahead, t, 1)}).`, `The evidence for ${rank ? 'the first-placed model' : 'your model against the second'} is ${force} (BIC difference of ${num(ahead, t, 1)}).`),
      ...(rank ? [t('Pergunte-se se a teoria sustenta essa ligação. Se sustenta, trate-a como hipótese nova, a testar em outra amostra. Se não, mantenha o seu modelo e conte no trabalho que há um concorrente.', 'Ask whether theory supports that link. If it does, treat it as a new hypothesis, to be tested in another sample. If not, keep your model and tell in the paper that there is a competitor.')] : []),
      ...(!good ? [t(`Para o seu modelo chegar a ${goal}, seria preciso já ter ${chance(r.needed, t)} de confiança nele antes dos dados. ${r.needed > 0.95 ? 'É certeza demais para pedir ao leitor.' : 'Veja se os estudos anteriores justificam isso.'}`, `For your model to reach ${goal}, you would need to already have ${chance(r.needed, t)} confidence in it before the data. ${r.needed > 0.95 ? 'That is too much certainty to ask of the reader.' : 'See whether earlier studies justify that.'}`)] : []),
      ...(r.failed ? [t(`${r.failed} ${r.failed === 1 ? 'vizinho não teve solução e ficou' : 'vizinhos não tiveram solução e ficaram'} de fora.`, `${r.failed} ${r.failed === 1 ? 'neighbor had no solution and was' : 'neighbors had no solution and were'} left out.`)] : []),
    ],
  }
}
