import { translator, type Lang } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { shownLevels } from '../stats/columns.ts'
import type { Button, Reply } from './answer.ts'
import { cards } from './cards.ts'
import { seeOf } from './deep.ts'
import type { P } from './types.ts'

/** "Que análise eu faço?": poucas perguntas, respondidas por botões, até a análise certa. */
type Step = 'goal' | 'type' | 'same' | 'groups' | 'times' | 'check'
export type Answers = [step: Step, value: string][]
interface Option { value: string; label: P }

const questions: Record<Step, P> = {
  goal: ['O que você quer descobrir?', 'What do you want to find out?'],
  type: ['Como é a resposta que interessa, aquela que você quer entender?', 'What is the answer of interest like, the one you want to understand?'],
  same: ['São as mesmas pessoas em todas as medidas?', 'Are they the same people in all measurements?'],
  groups: ['Quantos grupos você vai comparar?', 'How many groups will you compare?'],
  times: ['Quantas vezes as pessoas foram medidas?', 'How many times were the people measured?'],
  check: ['O que você quer saber do questionário?', 'What do you want to know about the questionnaire?'],
}
const goals: Option[] = [
  { value: 'describe', label: ['Descrever', 'Describe'] }, { value: 'compare', label: ['Comparar grupos', 'Compare groups'] }, { value: 'relate', label: ['Ver relações', 'See relationships'] },
  { value: 'predict', label: ['Prever ou explicar', 'Predict or explain'] }, { value: 'change', label: ['Ver mudança no tempo', 'See change over time'] }, { value: 'group', label: ['Agrupar pessoas', 'Group people'] },
  { value: 'check', label: ['Conferir um questionário', 'Check a questionnaire'] }, { value: 'model', label: ['Testar um modelo teórico', 'Test a theoretical model'] },
]
const types: Option[] = [
  { value: 'number', label: ['Notas ou números', 'Scores or numbers'] }, { value: 'category', label: ['Categorias', 'Categories'] },
  { value: 'yesno', label: ['Sim ou não', 'Yes or no'] }, { value: 'time', label: ['Tempo até acontecer', 'Time until it happens'] }, { value: 'unsure', label: ['Não sei', 'I do not know'] },
]
const same: Option[] = [
  { value: 'no', label: ['Não, grupos diferentes', 'No, different groups'] }, { value: 'yes', label: ['Sim, medidas mais de uma vez', 'Yes, measured more than once'] }, { value: 'nested', label: ['São duplas ou turmas', 'They are pairs or classes'] },
]
const groups: Option[] = [{ value: '1', label: ['Um', 'One'] }, { value: '2', label: ['Dois', 'Two'] }, { value: '3', label: ['Três ou mais', 'Three or more'] }]
const times: Option[] = [{ value: '2', label: ['Duas', 'Twice'] }, { value: '3', label: ['Três ou mais', 'Three or more'] }, { value: 'series', label: ['Não são pessoas: é um número por mês ou ano', 'Not people: one number per month or year'] }]
const checks: Option[] = [
  { value: 'reliability', label: ['As perguntas de um tema combinam?', 'Do the questions on a subject fit together?'] }, { value: 'factor', label: ['Quais perguntas andam juntas?', 'Which questions go together?'] },
  { value: 'item', label: ['Cada pergunta é boa?', 'Is each question good?'] }, { value: 'raters', label: ['Os avaliadores concordam?', 'Do the raters agree?'] },
]

/** O que as colunas dos dados já respondem. */
interface Kinds { number: string[]; yesno: string[]; category: string[]; two: string[]; more: string[] }
function kindsOf(d: Dataset): Kinds {
  const out: Kinds = { number: [], yesno: [], category: [], two: [], more: [] }
  for (const c of d.columns) {
    const n = shownLevels(d, c).length
    if (n < 2) continue
    if (n === 2) { out.yesno.push(c.name); out.two.push(c.name) }
    else if (c.kind === 'number') {
      out.number.push(c.name)
      // Um número com nomes nas respostas (1 = Direito) pode ser um código.
      if (c.answers && n <= 10) { out.category.push(c.name); out.more.push(c.name) }
    }
    // Nome, e-mail e comentário têm quase uma resposta por pessoa: não são categorias.
    else if (n <= 15 || n < d.rows / 4) { out.category.push(c.name); out.more.push(c.name) }
  }
  return out
}

interface Result { topic: string; why: P; others?: string[] }
const end = (topic: string, pt: string, en: string, ...others: string[]): Result => ({ topic, why: [pt, en], ...(others.length ? { others } : {}) })

/** A próxima pergunta, ou a análise a que as respostas levam. */
export function next(answers: Answers): Step | Result {
  const a = Object.fromEntries(answers) as Partial<Record<Step, string>>
  const category = a.type === 'category' || a.type === 'yesno'
  const two = end('quiquadrado', 'Com respostas de categoria, conta-se quantas pessoas de cada grupo deram cada resposta, e o teste diz se a diferença passa do acaso.', 'With categorical answers, you count how many people in each group gave each answer, and the test tells whether the difference exceeds chance.', 'fisher')
  if (!a.goal) return 'goal'
  if (a.goal === 'model') return end('pls', 'Um modelo teórico liga vários conceitos por setas, e cada conceito é medido por algumas perguntas. Desenhe os conceitos, ligue-os e calcule.', 'A theoretical model links several concepts with arrows, and each concept is measured by a few questions. Draw the concepts, link them and calculate.', 'constructo', 'cbsem')
  if (a.goal === 'check') {
    if (!a.check) return 'check'
    if (a.check === 'factor') return end('fatorial', 'Ela junta as perguntas que recebem respostas parecidas e mostra quantas ideias há por trás delas.', 'It groups the questions that get similar answers and shows how many ideas lie behind them.', 'nfatores')
    if (a.check === 'item') return end('tri', 'Ela mostra, pergunta por pergunta, quem tende a concordar e o quanto a pergunta separa as pessoas.', 'It shows, question by question, who tends to agree and how well the question separates people.', 'dif_item')
    if (a.check === 'raters') return end('concordancia', 'Ela compara as marcas de cada avaliador nos mesmos casos. Com categorias usa o kappa; com notas, o ICC.', 'It compares the marks of each rater on the same cases. With categories it uses kappa; with scores, the ICC.', 'kappa', 'icc')
    return end('omega', 'Ela diz se as respostas de um mesmo tema andam juntas a ponto de virar uma nota só. Traz o alfa e o ômega.', 'It tells whether the answers on one subject go together enough to become a single score. It gives alpha and omega.', 'alfa', 'escala')
  }
  if (!a.type || a.type === 'unsure') return 'type'
  if (a.goal === 'group') return category
    ? end('classes', 'Com respostas de categoria, as classes latentes acham tipos de pessoas que respondem de modo parecido.', 'With categorical answers, latent classes find types of people who answer alike.')
    : end('agrupamentos', 'Ela junta as pessoas com números parecidos e ajuda a escolher quantos grupos usar.', 'It gathers people with similar numbers and helps choose how many groups to use.', 'classes')
  if (a.type === 'time') return a.goal === 'predict'
    ? end('cox', 'Ela diz o que adianta ou atrasa o acontecimento, sem descartar quem ainda não passou por ele.', 'It tells what speeds up or delays the event, without discarding those who have not been through it yet.', 'sobrevivencia')
    : end('sobrevivencia', 'Ela mostra quantos ainda não passaram pelo acontecimento a cada momento, e compara grupos. Quem não passou até o fim também conta.', 'It shows how many have not been through the event at each moment, and compares groups. Those who never went through it count too.', 'cox')
  if (a.goal === 'describe') return category
    ? end('graficoavulso', 'Para categorias, o que descreve é a contagem: quantas pessoas deram cada resposta, em um gráfico de barras.', 'For categories, what describes them is the count: how many people gave each answer, in a bar chart.', 'quiquadrado')
    : end('descritivas', 'Ela dá a média, a mediana, o desvio-padrão e o gráfico de cada coluna, no total ou por grupo.', 'It gives the mean, the median, the standard deviation and the chart of each column, overall or by group.', 'media', 'dispersao')
  if (a.goal === 'relate') return category ? two
    : end('correlacao', 'Ela diz se duas colunas de números sobem e descem juntas, e com que força.', 'It tells whether two columns of numbers rise and fall together, and how strongly.', 'spearman', 'causalidade')
  if (a.goal === 'predict') return category
    ? end('logistica', 'O resultado é uma categoria, e então ela estima a chance de cada resposta a partir das outras colunas.', 'The outcome is a category, so it estimates the chance of each answer from the other columns.', 'odds', 'decisao')
    : end('regressao', 'O resultado é um número, e ela diz o quanto cada coluna ajuda a explicá-lo, descontando as outras.', 'The outcome is a number, and it tells how much each column helps explain it, discounting the others.', 'controle', 'multinivel')
  if (!a.same) return 'same'
  if (a.same === 'nested') return category
    ? end('quiquadrado', 'Ela compara as porcentagens. Atenção: colegas da mesma turma se parecem, e este teste não conta com isso. Leia o valor-p com cautela e diga isso no trabalho.', 'It compares the percentages. Beware: people in the same class are alike, and this test does not account for that. Read the p value with caution and say so in your paper.')
    : end('multinivel', 'Colegas da mesma turma se parecem, e ela desconta isso. Se são duplas, como casais ou chefe e funcionário, use a análise de duplas.', 'People in the same class are alike, and it accounts for that. If they are pairs, such as couples or manager and employee, use the analysis for pairs.', 'diades')
  if (a.same === 'yes') {
    if (category) return end('mcnemar', 'Ela olha quem trocou de resposta entre dois momentos e diz se as trocas foram mais para um lado.', 'It looks at who switched answers between two moments and tells whether the switches went more to one side.')
    if (a.goal === 'change' && !a.times) return 'times'
    if (a.times === 'series') return end('serie', 'É uma sequência de valores de uma coisa só. Ela separa a tendência do sobe e desce de cada época e prevê os próximos.', 'It is a sequence of values of a single thing. It separates the trend from the seasonal ups and downs and predicts the next ones.')
    if (a.times === '3') return end('antesdepois', 'Ela compara as médias das mesmas pessoas em vários momentos. Se interessa o ritmo de cada uma, use a curva de crescimento.', 'It compares the means of the same people at several moments. If the pace of each person matters, use the growth curve.', 'crescimento', 'painel')
    return end('antesdepois', 'São as mesmas pessoas, e então ela compara cada uma com ela mesma. Se só uma parte recebeu a ação, veja diferenças em diferenças.', 'They are the same people, so it compares each one with themselves. If only some received the action, see differences in differences.', 'wilcoxon', 'did')
  }
  if (category) return two
  if (!a.groups) return 'groups'
  if (a.groups === '1') return end('umaamostra', 'Com um grupo só, compara-se a média dele com um valor conhecido, como a média nacional ou o meio da escala.', 'With a single group, its mean is compared with a known value, such as the national mean or the middle of the scale.')
  return a.groups === '2'
    ? end('testet', 'São dois grupos de pessoas diferentes e um número. Se a resposta é só uma ordem ou há valores muito distantes, leia a linha do Mann-Whitney, no mesmo resultado.', 'They are two groups of different people and one number. If the answer is only an order or there are very distant values, read the Mann-Whitney row, in the same result.', 'mann')
    : end('anova', 'São três ou mais grupos e um número. Ela diz se algum grupo difere e depois mostra quais. Se a resposta é só uma ordem, leia a linha do Kruskal-Wallis, no mesmo resultado.', 'They are three or more groups and one number. It tells whether any group differs and then shows which. If the answer is only an order, read the Kruskal-Wallis row, in the same result.', 'posthoc', 'kruskal')
}

/** As respostas possíveis, sem as que os dados já descartam, e as colunas que servem a cada uma. */
function optionsOf(step: Step, answers: Answers, kinds: Kinds | null): { value: string; label: P; of?: string[] }[] {
  const goal = answers.find(([s]) => s === 'goal')?.[1]
  if (step === 'goal') return goals
  if (step === 'check') return checks
  if (step === 'times') return times
  if (step === 'same') return goal === 'change' ? same.filter((o) => o.value !== 'nested') : same
  if (step === 'groups') {
    const list = goal === 'change' ? groups.slice(1) : groups
    if (!kinds || !(kinds.two.length + kinds.more.length)) return list
    return list.filter((o) => o.value === '1' || (o.value === '2' ? kinds.two : kinds.more).length).map((o) => ({ ...o, ...(o.value === '1' ? {} : { of: o.value === '2' ? kinds.two : kinds.more }) }))
  }
  const asked = answers.some(([s, v]) => s === 'type' && v === 'unsure')
  return types.filter((o) => (o.value !== 'unsure' || !asked) && (o.value !== 'time' || (goal !== 'relate' && goal !== 'group' && (!kinds || (kinds.number.length > 0 && kinds.yesno.length + kinds.category.length > 0))))
    && (!kinds || o.value === 'time' || o.value === 'unsure' || kinds[o.value as 'number' | 'yesno' | 'category'].length > 0))
    .map((o) => ({ ...o, ...(kinds && o.value in kinds ? { of: kinds[o.value as 'number' | 'yesno' | 'category'] } : {}) }))
}

/** A etapa da conversa a que estas respostas levaram. */
export function guideTo(given: Answers, dataset: Dataset | null, lang: Lang): Reply {
  const t = translator(lang)
  const at = lang === 'pt' ? 0 : 1
  const kinds = dataset ? kindsOf(dataset) : null
  const answers = [...given]
  const text: string[] = []
  let step = next(answers)
  // O que os dados já dizem não se pergunta.
  if (step === 'type' && kinds && !answers.some(([s]) => s === 'type')) {
    const real = optionsOf('type', answers, kinds).filter((o) => o.value !== 'unsure')
    if (real.length === 1) {
      text.push(t(`Pulei uma pergunta: nos seus dados, as colunas são todas do tipo “${real[0].label[0].toLowerCase()}”.`, `I skipped a question: in your data, all columns are of the type “${real[0].label[1].toLowerCase()}”.`))
      answers.push(['type', real[0].value])
      step = next(answers)
    }
  }
  const back: Button[] = given.length ? [{ label: t('Mudar a resposta anterior', 'Change the previous answer'), guide: given.slice(0, -1) }] : []
  if (typeof step === 'string') {
    if (!given.length) text.push(t('Responda a poucas perguntas, e eu digo que análise usar.', 'Answer a few questions, and I will tell which analysis to use.'))
    if (given.at(-1)?.[1] === 'unsure') text.push(t('Veja um exemplo de cada. Notas ou números: idade, renda, nota de 0 a 10, a média de várias perguntas de 1 a 5. Categorias: curso, cidade, religião. Sim ou não: comprou ou não, saiu ou ficou. Tempo até acontecer: quantos meses até a pessoa sair.', 'See an example of each. Scores or numbers: age, income, a 0-to-10 score, the mean of several 1-to-5 questions. Categories: course, city, religion. Yes or no: bought or not, left or stayed. Time until it happens: how many months until the person leaves.'))
    text.push(questions[step][at])
    const few = (of?: string[]) => (of?.length ? ` (${of.slice(0, 2).join(', ')}${of.length > 2 ? '…' : ''})` : '')
    // Depois de "Não sei", a resposta nova toma o lugar dela.
    const before = answers.filter(([, v]) => v !== 'unsure')
    return { text, buttons: [...optionsOf(step, answers, kinds).map((o) => ({ label: `${o.label[at]}${few(o.of)}`, guide: [...(o.value === 'unsure' ? answers : before), [step, o.value]] as Answers })), ...back] }
  }
  const { topic, why, others = [] } = step
  const name = cards[topic].name[at]
  const { run } = cards[topic]
  const see = seeOf(topic)
  text.push(t(`Pelas suas respostas, a análise é: ${name}.`, `From your answers, the analysis is: ${name}.`), why[at])
  if (!dataset) text.push(t('Para fazer com os seus dados, importe a planilha. Para só ver como fica, abra o exemplo.', 'To do it with your data, import the spreadsheet. To just see what it looks like, open the example.'))
  return {
    text,
    buttons: [
      ...(dataset ? (run?.startsWith('data:') ? [{ label: t('Abrir esta análise', 'Open this analysis'), go: { run } }] : topic === 'pls' ? [{ label: t('Ir para Modelo', 'Go to Model'), go: { view: 'model' as const } }] : []) : [{ label: t('Importar dados', 'Import data'), go: { dialog: { id: 'import' as const } } }]),
      ...(see ? [{ label: t(`Carregar um exemplo e ${see.does[0]}`, `Load an example and ${see.does[1]}`), see: topic }] : []),
      { label: t(`${name}: o que é?`, `${name}: what is it?`), ask: { topic, intent: 'oque' } },
      ...others.map((id) => ({ label: cards[id].name[at], ask: { topic: id, intent: 'oque' as const } })),
      ...back,
    ],
  }
}
