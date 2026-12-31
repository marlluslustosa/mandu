import type { Button } from '../chat/answer.ts'
import type { TopicId } from '../chat/cards.ts'
import type { Facts } from '../chat/numbers.ts'
import type { Go, Intent } from '../chat/types.ts'
import { inspectData } from '../data/prepare.ts'
import type { Key } from '../data/recipes.ts'
import { asks } from '../data/tidy.ts'
import { describe } from '../dialogs/topics.ts'
import { help } from '../help/content.ts'
import { translator, type Lang, type Text } from '../i18n.ts'
import { groupByPrefix } from '../model/suggest.ts'
import { numericColumns, type Dataset, type Model } from '../model/types.ts'
import type { Issue } from '../model/validate.ts'
import type { Section } from '../report/types.ts'
import type { Results } from '../state/analysis.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { dataDefinition } from '../stats/index.ts'
import { answersOf, levelsOf } from '../stats/columns.ts'
import type { HelpedDialog } from './place.ts'
import { tellModel } from './tell.ts'

/** Um botão do balão. `explain` conta o que é a tela; `pick` seleciona no desenho o que está com problema. */
export type Offer = { label: string } & (
  | { go: Go; /** Colunas que a janela já deve trazer escolhidas. */ roles?: Record<string, string[]> }
  | { ask: { topic: TopicId; intent: Intent } }
  | { explain: true }
  | { chat: true }
  | { guide: Key }
  | { pick: string }
)
export interface Tip {
  /** Uma ou duas frases: o que é esta tela e o que se destaca nela agora. */
  text: string
  offers: Offer[]
  /** A explicação mais longa, para quem pede. */
  more: string[]
  /** Os itens da explicação são passos, em ordem. */
  steps?: true
  /** O que a conversa oferece depois da explicação. */
  then: Button[]
}
export interface Scene {
  lang: Lang
  facts: Facts
  dataset: Dataset | null
  model: Model | null
  results: Results
  issues: Issue[]
  /** O que se vê na janela aberta, para falar do que falta nela. */
  shown: { /** O botão principal está apagado. */ waiting: boolean; /** Lugares ainda vazios. */ empty: string[]; /** Um arquivo já foi escolhido. */ loaded: boolean }
}

const go = (label: string, to: Go): Offer & Button => ({ label, go: to })
/** Do que cada parte do relatório trata, para a pergunta "como leio isto?". */
const topics: Record<string, TopicId> = {
  paths: 'caminho', indirect: 'indireto', totals: 'total', loadings: 'carga', weights: 'peso', r2: 'r2', f2: 'f2', reliability: 'convergente', discriminant: 'discriminante', vif: 'vif',
  dimensions: 'ordem', fit: 'srmr', bias: 'vies', sample: 'amostra', 'boot-paths': 'hipotese', 'boot-indirect': 'indireto', 'boot-totals': 'total', 'boot-measurement': 'bootstrap', 'boot-htmt': 'htmt', 'boot-r2': 'r2',
  mediation: 'mediacao', moderation: 'moderacao', 'predict-items': 'plspredict', ipma: 'ipma', summary: 'relatorio', writeup: 'relatorioanalise', checklist: 'relatorioanalise',
}
/** A maior base que vale examinar só para dar um palpite. */
const LIGHT = 1_500_000

/** O que o Mandu diz desta tela. Nulo quando não há nada útil a dizer. */
export function tipFor(place: string, s: Scene): Tip | null {
  const [kind, id, extra] = place.split(':')
  const t = translator(s.lang)
  if (place === 'procura')
    return {
      text: t('Você abriu algumas janelas e saiu. Se me disser o que quer descobrir, eu mostro onde fica.', 'You opened a few windows and left. If you tell me what you want to find out, I will show you where it is.'),
      offers: [{ label: t('Perguntar ao Mandu', 'Ask Mandu'), chat: true }, go(t('Me guie passo a passo', 'Guide me step by step'), { dialog: { id: 'guide' } }), ...(s.facts.data ? [go(t('Ver todos os testes', 'See all the tests'), { dialog: { id: 'data-more' } })] : [])],
      more: [], then: [],
    }
  if (place === 'inicio') return start(s)
  if (place === 'studio') return studio(s)
  if (kind === 'dados') return id === 'vazio' ? noData(s) : data(id === 'rows', s)
  if (kind === 'modelo') return id === 'semdados' ? noData(s) : drawing(id, s)
  if (kind === 'relatorio') return report(id === 'data' ? extra : id, id === 'data', s)
  return dialog(id as HelpedDialog, extra, s)
}

const written = (topic: string, lang: Lang): string[] => (help[topic]?.steps ?? []).map((x: Text) => x[lang])
/** Os mesmos passos para quem já está na janela: sai o primeiro, quando só diz como chegar a ela. */
const inWindow = (topic: string, lang: Lang): string[] => {
  const all = written(topic, lang)
  return all.length > 1 && /^(Em Dados|In Data|Calcular|Calculate|Abra|Open|A tela aparece|The screen appears)\b/.test(all[0]) ? all.slice(1) : all
}

function start({ lang }: Scene): Tip {
  const t = translator(lang)
  const buttons = [go(t('Me guie passo a passo', 'Guide me step by step'), { dialog: { id: 'guide' } }), go(t('Trazer os meus dados', 'Bring my data'), { dialog: { id: 'import' } })]
  return {
    text: t('Aqui você escolhe como começar: com a sua planilha, com um exemplo pronto ou com alguém mostrando cada clique.', 'Here you choose how to start: with your spreadsheet, with a ready example or with someone showing each click.'),
    offers: [...buttons, { label: t('O que dá para fazer aqui?', 'What can I do here?'), explain: true }],
    more: [
      t('O Mandu faz contas estatísticas com a sua planilha, sem enviar nada pela internet.', 'Mandu does statistics with your spreadsheet, without sending anything over the internet.'),
      t('Há dois caminhos. Um é fazer um teste, como comparar grupos ou ver se duas perguntas se relacionam. O outro é desenhar um modelo, com círculos e setas, para ver o que explica o quê.', 'There are two ways. One is to run a test, such as comparing groups or seeing whether two questions are related. The other is to draw a model, with circles and arrows, to see what explains what.'),
      t('Se ainda não sabe qual serve para você, escolha o passo a passo: diga o que quer descobrir, e ele indica a análise.', 'If you do not know yet which one suits you, choose the step by step: say what you want to find out, and it points to the analysis.'),
    ],
    then: [...buttons, go(t('Ver um exemplo pronto', 'See a ready example'), { dialog: { id: 'examples' } })],
  }
}
function studio({ lang }: Scene): Tip {
  const t = translator(lang)
  return {
    text: t('Esta tela é para quem escreve comandos do R. Dá para fazer as mesmas análises nas outras telas, só com botões.', 'This screen is for those who write R commands. You can do the same analyses on the other screens, with buttons only.'),
    offers: [{ label: t('Explicar esta tela', 'Explain this screen'), explain: true }, go(t('Ver as análises com botões', 'See the analyses with buttons'), { dialog: { id: 'guide' } })],
    more: written('rstudio', lang).length ? written('rstudio', lang) : [
      t('No alto, à esquerda, fica o seu código. Escreva ou abra um arquivo e aperte Rodar: a linha em que está o cursor é executada.', 'At the top left is your code. Write or open a file and press Run: the line where the cursor is gets executed.'),
      t('Embaixo, o Console mostra a resposta de cada comando.', 'Below, the Console shows the answer to each command.'),
      t('À direita ficam as tabelas e os resultados guardados, os gráficos, os pacotes e a ajuda.', 'On the right are the stored tables and results, the plots, the packages and the help.'),
    ],
    steps: true, then: [],
  }
}
function noData({ lang }: Scene): Tip {
  const t = translator(lang)
  return {
    text: t('Este projeto ainda não tem dados. Traga uma planilha com um caso por linha e uma pergunta por coluna.', 'This project has no data yet. Bring a spreadsheet with one case per row and one question per column.'),
    offers: [go(t('Trazer os meus dados', 'Bring my data'), { dialog: { id: 'import' } }), go(t('Usar um exemplo', 'Use an example'), { dialog: { id: 'examples' } }), { label: t('Como deve ser a planilha?', 'What should the spreadsheet be like?'), ask: { topic: 'importar', intent: 'oque' } }],
    more: [], then: [],
  }
}

interface Hunch { block?: { name: string; items: string[] }; group?: { name: string; answers: string[] }; doubts: number; blanks: number }
/** O que salta aos olhos nestes dados: perguntas de um mesmo bloco, uma coluna de grupos e pontos por decidir. */
export function hunch(d: Dataset): Hunch {
  if (d.matrix || d.rows * d.columns.length > LIGHT) return { doubts: 0, blanks: 0 }
  const role = dataDefinition('reliability', (pt) => pt).roles[0]
  // Um bloco são de 3 a 12 perguntas com o mesmo começo de nome e poucas respostas diferentes.
  const blocks = groupByPrefix(numericColumns(d)).filter((g) => g.items.length >= Math.max(3, role.min) && g.items.length <= 12
    && g.items.every((n) => { const k = levelsOf(d, d.columns.find((c) => c.name === n)!).length; return k > 2 && k <= 11 }))
  const inBlocks = new Set(groupByPrefix(d.columns.map((c) => c.name)).filter((g) => g.items.length > 1).flatMap((g) => g.items))
  const group = d.columns.find((c) => {
    if (inBlocks.has(c.name)) return false
    const levels = levelsOf(d, c)
    // Um número só é grupo quando as respostas têm nome, como 1 = Masculino.
    return levels.length >= 2 && levels.length <= 6 && levels.length * 5 <= d.rows && (c.kind === 'text' || !!answersOf(c))
  })
  let doubts = 0
  try { doubts = inspectData(d).findings.filter(asks).length } catch { /* Sem o exame, o balão fala só do que é certo. */ }
  const blanks = d.columns.reduce((n, c) => n + c.values.reduce<number>((k, v) => k + (v === null || (typeof v === 'number' && d.missingCodes.includes(v)) ? 1 : 0), 0), 0)
  return {
    doubts, blanks,
    ...(blocks.length ? { block: blocks[0] } : {}),
    ...(group ? { group: { name: group.name, answers: levelsOf(d, group).map((v) => answersOf(group)?.[v] ?? v) } } : {}),
  }
}
function data(rows: boolean, { lang, dataset, facts }: Scene): Tip | null {
  const t = translator(lang)
  if (!dataset) return null
  const h = hunch(dataset)
  const offers: Offer[] = []
  const tidy = go(t('Arrumar os dados', 'Tidy the data'), { dialog: { id: 'tidy' } })
  const guide = go(t('Que análise eu faço?', 'Which analysis should I do?'), { dialog: { id: 'guide' } })
  if (h.doubts) offers.push(tidy)
  if (h.group) offers.push({ label: t(`Comparar os grupos de ${h.group.name}`, `Compare the groups of ${h.group.name}`), go: { run: 'data:compare' }, roles: { group: [h.group.name] } })
  else if (h.block) offers.push({ label: t(`Ver se as perguntas ${h.block.name} andam juntas`, `See whether the ${h.block.name} questions go together`), go: { run: 'data:reliability' }, roles: { items: h.block.items } })
  offers.push(guide, { label: t('Explicar esta tela', 'Explain this screen'), explain: true })
  const what = rows
    ? t('Aqui está a sua planilha: um caso por linha e uma pergunta por coluna. Clique em um valor errado para corrigir.', 'Here is your spreadsheet: one case per row and one question per column. Click a wrong value to correct it.')
    : t('Aqui cada linha resume uma coluna da sua planilha: a média, o menor e o maior valor, e quantos ficaram em branco.', 'Here each row sums up a column of your spreadsheet: the mean, the lowest and the highest value, and how many were left blank.')
  const doubt = h.doubts === 1 ? t('Encontrei 1 ponto que pede a sua decisão antes de calcular.', 'I found 1 point that needs your decision before calculating.')
    : h.doubts ? t(`Encontrei ${h.doubts} pontos que pedem a sua decisão antes de calcular.`, `I found ${h.doubts} points that need your decision before calculating.`) : ''
  return {
    text: [what, doubt].filter(Boolean).join(' '),
    offers: offers.slice(0, 3).some((o) => 'explain' in o) ? offers.slice(0, 3) : [...offers.slice(0, 2), offers.at(-1)!],
    more: [
      what,
      ...(doubt ? [`${doubt} ${t('Podem ser respostas escritas de formas diferentes, valores fora da escala ou linhas repetidas.', 'They may be answers written in different ways, values outside the scale or repeated rows.')}`] : []),
      ...(h.blanks ? [t(`Há ${h.blanks.toLocaleString('pt-BR')} respostas em branco. Nem sempre é problema: cada análise diz o que fez com elas.`, `There are ${h.blanks.toLocaleString('en-US')} blank answers. This is not always a problem: each analysis says what it did with them.`)] : []),
      ...(h.block ? [t(`As colunas de ${h.block.items[0]} a ${h.block.items.at(-1)} parecem medir uma mesma ideia. Dá para ver se elas andam juntas antes de somar.`, `The columns from ${h.block.items[0]} to ${h.block.items.at(-1)} seem to measure the same idea. You can see whether they go together before adding them up.`)] : []),
      ...(h.group ? [t(`A coluna ${h.group.name} separa os casos em grupos (${h.group.answers.slice(0, 4).join(', ')}${h.group.answers.length > 4 ? '…' : ''}). Dá para comparar os outros resultados entre eles.`, `The column ${h.group.name} splits the cases into groups (${h.group.answers.slice(0, 4).join(', ')}${h.group.answers.length > 4 ? '…' : ''}). You can compare the other results between them.`)] : []),
      t('Daqui saem dois caminhos: fazer um teste só com estas colunas, ou desenhar um modelo para ver o que explica o quê.', 'Two ways start here: run a test with these columns only, or draw a model to see what explains what.'),
    ],
    then: [...(h.doubts ? [tidy] : []), go(t('Fazer um teste', 'Run a test'), { dialog: { id: 'data-more' } }), go(t('Desenhar um modelo', 'Draw a model'), { view: 'model' }), ...(facts.sections.length ? [go(t('Ver o relatório', 'See the report'), { view: 'report' })] : [guide])].slice(0, 4),
  }
}

function drawing(state: string, { lang, model, results, issues, dataset }: Scene): Tip | null {
  const t = translator(lang)
  const explain: Offer = { label: state === 'vazio' ? t('O que é um modelo?', 'What is a model?') : t('Explicar este modelo', 'Explain this model'), explain: true }
  const test = go(t('Prefiro fazer um teste', 'I would rather run a test'), { dialog: { id: 'data-more' } })
  if (state === 'vazio' || !model) {
    const blocks = dataset ? groupByPrefix(numericColumns(dataset)).filter((g) => g.items.length > 1).map((g) => g.name) : []
    const build = go(t('Montar pelos meus dados', 'Build it from my data'), { dialog: { id: 'fromData' } })
    return {
      text: [
        t('Aqui você desenha o que explica o quê: cada círculo é uma ideia, e cada seta, uma hipótese.', 'Here you draw what explains what: each circle is an idea, and each arrow, a hypothesis.'),
        blocks.length > 1 ? t(`Pelos nomes das colunas, já vejo ${blocks.length} ideias possíveis.`, `From the column names, I already see ${blocks.length} possible ideas.`) : '',
      ].filter(Boolean).join(' '),
      offers: [build, explain, test],
      more: [
        t('Um modelo mostra, em desenho, o que você acha que explica o quê. Por exemplo: um bom atendimento explica a satisfação, e a satisfação explica a lealdade.', 'A model shows, as a drawing, what you think explains what. For example: good service explains satisfaction, and satisfaction explains loyalty.'),
        t('Cada círculo é uma ideia que não se mede direto. Por isso você junta a ela as perguntas do questionário que tratam do assunto.', 'Each circle is an idea that cannot be measured directly. That is why you attach to it the questionnaire questions on the subject.'),
        t('Depois você liga os círculos com setas, e a conta diz a força de cada uma.', 'Then you link the circles with arrows, and the calculation tells the strength of each one.'),
        ...(blocks.length > 1 ? [t(`Nos seus dados, os nomes das colunas sugerem estas ideias: ${blocks.slice(0, 8).join(', ')}${blocks.length > 8 ? '…' : ''}.`, `In your data, the column names suggest these ideas: ${blocks.slice(0, 8).join(', ')}${blocks.length > 8 ? '…' : ''}.`)] : []),
      ],
      then: [build, test, go(t('Aprender com um tutorial', 'Learn with a tutorial'), { act: 'tutorial' })],
    }
  }
  const more = tellModel(model, results, lang)
  const calculate = go(t('Calcular agora', 'Calculate now'), { act: 'calculate' })
  const boot = go(t('Testar as hipóteses', 'Test the hypotheses'), { dialog: { id: 'bootstrap' } })
  const see = go(t('Abrir o relatório', 'Open the report'), { section: 'summary' })
  const what = t('Este desenho mostra o que explica o quê: cada círculo é uma ideia medida por várias perguntas.', 'This drawing shows what explains what: each circle is an idea measured by several questions.')
  if (state === 'solto')
    return {
      text: `${what} ${t('Falta ligar os círculos com setas: cada seta é uma hipótese sua.', 'What is missing is linking the circles with arrows: each arrow is a hypothesis of yours.')}`,
      offers: [{ label: t('Como ligo dois círculos?', 'How do I link two circles?'), ask: { topic: 'conectar', intent: 'oque' } }, go(t('Escrever as ligações', 'Write the links'), { dialog: { id: 'model-text' } }), explain],
      more, then: [go(t('Escrever as ligações', 'Write the links'), { dialog: { id: 'model-text' } })],
    }
  if (state === 'falta') {
    const issue = issues.find((i) => i.level === 'error')
    return {
      text: `${what}${issue ? ` ${t('Para calcular, falta resolver:', 'To calculate, this is missing:')} ${issue.message}` : ''}`,
      offers: [...(issue?.target ? [{ label: t('Mostrar onde está', 'Show me where it is'), pick: issue.target }] : []), { label: t('O que falta para calcular?', 'What is missing to calculate?'), ask: { topic: 'bloqueado', intent: 'oque' } }, explain],
      more, then: [],
    }
  }
  if (state === 'pronto') return { text: `${what} ${t('Está tudo no lugar para calcular.', 'Everything is in place to calculate.')}`, offers: [calculate, explain, go(t('Tenho respostas suficientes?', 'Do I have enough answers?'), { dialog: { id: 'sample' } })], more, then: [calculate] }
  const tested = !!results.bootstrap
  return {
    text: `${what} ${t('Os números nas setas dizem a força de cada ligação.', 'The numbers on the arrows tell the strength of each link.')}`,
    offers: [explain, tested ? { label: t('Minhas hipóteses se confirmaram?', 'Were my hypotheses supported?'), ask: { topic: 'hipotese', intent: 'meu' } } : boot, see],
    more, then: [...(tested ? [] : [boot]), see],
  }
}

/** Quantos valores a parte julga e quantos ficaram fora do critério, com o nome das linhas. */
function judged(s: Section) {
  const all = s.tables.filter((x) => !x.detail).flatMap((x) => x.rows.flatMap((r) => r.cells.filter((c) => c.status).map((c) => ({ head: r.head, status: c.status! }))))
  const names = (k: string) => [...new Set(all.filter((x) => x.status === k).map((x) => x.head))]
  return { total: all.length, bad: names('bad'), warn: names('warn') }
}
function report(id: string, own: boolean, { lang, facts, issues, dataset }: Scene): Tip | null {
  const t = translator(lang)
  if (!facts.sections.length) {
    const blocked = !facts.constructs || issues.some((i) => i.level === 'error')
    return {
      text: t('O relatório se escreve sozinho depois do primeiro cálculo. Ainda não há nenhum.', 'The report writes itself after the first calculation. There is none yet.'),
      offers: [
        ...(blocked ? [go(t('Ir para o desenho', 'Go to the drawing'), { view: 'model' })] : [go(t('Calcular agora', 'Calculate now'), { act: 'calculate' })]),
        ...(dataset ? [go(t('Fazer um teste', 'Run a test'), { dialog: { id: 'data-more' } })] : [go(t('Trazer os meus dados', 'Bring my data'), { dialog: { id: 'import' } })]),
        go(t('Me guie passo a passo', 'Guide me step by step'), { dialog: { id: 'guide' } }),
      ],
      more: [], then: [],
    }
  }
  const run = own ? facts.runs.filter((r) => r.analysis === id).at(-1)?.section : id
  const s = facts.sections.find((x) => x.id === run)
  if (!s) return null
  const { total, bad, warn } = judged(s)
  const list = (names: string[]) => `${names.slice(0, 3).join(', ')}${names.length > 3 ? '…' : ''}`
  const state = !total ? '' : bad.length ? t(`O que pede atenção primeiro: ${list(bad)}.`, `What needs attention first: ${list(bad)}.`)
    : warn.length ? t(`Vale olhar com cuidado: ${list(warn)}.`, `Worth a careful look: ${list(warn)}.`)
      : t('Aqui, tudo o que se avalia atende ao critério.', 'Here, everything assessed meets the criterion.')
  const topic = topics[id]
  const missing = facts.missing.find((x) => x.needs === 'bootstrap')
  const boot = go(t('Testar as hipóteses', 'Test the hypotheses'), { dialog: { id: 'bootstrap' } })
  const write = go(t('Montar o texto do trabalho', 'Build the text of the paper'), { dialog: { id: 'analysis-report' } })
  const flagged = facts.sections.find((x) => id === 'summary' && bad.includes(x.title))
  return {
    text: [t(`Você está em “${s.title}”.`, `You are in “${s.title}”.`), id === 'summary' ? t('O Resumo diz por onde começar a ler.', 'The Summary says where to start reading.') : s.lead, state].filter(Boolean).join(' '),
    offers: [
      { label: s.advice.length ? t('O que eu faço agora?', 'What do I do now?') : t('Explicar esta parte', 'Explain this part'), explain: true },
      ...(flagged ? [go(t(`Abrir “${flagged.title}”`, `Open “${flagged.title}”`), { section: flagged.id })] : topic ? [{ label: t('Como leio estes números?', 'How do I read these numbers?'), ask: { topic, intent: 'ler' as const } }] : []),
      missing && !own ? boot : write,
    ],
    more: [
      s.lead,
      ...(id === 'summary' ? [
        t('A primeira tabela diz quanto o modelo explica de cada ideia: quanto maior o R², mais ele explica.', 'The first table tells how much of each idea the model explains: the higher the R², the more it explains.'),
        t('A segunda diz se as medidas são confiáveis. Se houver algo em “Não atendem”, abra aquela parte na lista à esquerda: ela diz o que fazer.', 'The second tells whether the measures can be trusted. If there is something under “Not met”, open that part in the list on the left: it tells you what to do.'),
      ] : []),
      ...(state ? [state] : []), ...(s.advice.length ? s.advice.slice(0, 4) : s.criteria.slice(0, 3).map((c) => c.text)),
    ],
    then: [...(topic ? [{ label: t('Como interpreto?', 'How do I read it?'), ask: { topic, intent: 'ler' as const } }] : []), missing && !own ? boot : write],
  }
}

function dialog(id: HelpedDialog, of: string | undefined, { lang, shown, dataset }: Scene): Tip | null {
  const t = translator(lang)
  const step = (topic: string): Pick<Tip, 'more' | 'steps' | 'then'> => ({ more: inWindow(topic, lang), steps: true, then: [] })
  const how: Offer = { label: t('Ver o passo a passo', 'See the step by step'), explain: true }
  const guide = go(t('Que análise eu faço?', 'Which analysis should I do?'), { dialog: { id: 'guide' } })
  switch (id) {
    case 'data-analysis': case 'analysis': {
      const key = `${id === 'analysis' ? 'model' : 'data'}:${of}` as Key
      const d = describe(key, t)
      const own = inWindow(of ?? '', lang)
      const need = id === 'data-analysis' ? dataDefinition(of as DataAnalysisId, t).roles.filter((r) => r.min > 0 && shown.empty.includes(r.key)) : []
      const text = need.length ? t(`Esta análise responde: “${d.question}” Para começar, falta escolher: ${need.map((r) => r.label).join(', ')}.`, `This analysis answers: “${d.question}” To start, choose: ${need.map((r) => r.label).join(', ')}.`)
        : shown.waiting ? t(`Esta análise responde: “${d.question}” O botão Iniciar acende quando as escolhas acima estiverem completas.`, `This analysis answers: “${d.question}” The Start button lights up when the choices above are complete.`)
          : t(`Esta análise responde: “${d.question}” Está tudo escolhido: é só apertar Iniciar.`, `This analysis answers: “${d.question}” Everything is chosen: just press Start.`)
      return {
        text, more: own.length ? own : [d.lead], ...(own.length ? { steps: true as const } : {}), then: [],
        offers: [how, { label: t('Me guie nesta análise', 'Guide me in this analysis'), guide: key }, go(t('Escolher outra', 'Choose another one'), { dialog: { id: id === 'analysis' ? 'more' : 'data-more' } })],
      }
    }
    case 'import':
      return shown.loaded
        ? { text: t('Confira se a tabela saiu como na sua planilha. O que estiver em “Precisa de você” é o que eu não quis decidir sozinho.', 'Check that the table looks like your spreadsheet. What is under “Needs you” is what I did not want to decide alone.'), offers: [how], ...step('tidy') }
        : {
          text: t('Escolha a sua planilha: uma linha por caso, uma coluna por pergunta e os nomes na primeira linha. Ela não sai deste aparelho.', 'Choose your spreadsheet: one row per case, one column per question and the names in the first row. It does not leave this device.'),
          offers: [go(t('Testar com um exemplo', 'Try with an example'), { dialog: { id: 'examples' } }), { label: t('Como preparo a planilha?', 'How do I prepare the spreadsheet?'), explain: true }],
          more: [
            t('Deixe uma linha por caso, ou seja, um respondente em cada linha.', 'Keep one row per case, that is, one respondent in each row.'),
            t('Na primeira linha, escreva um nome curto para cada pergunta, sem repetir.', 'In the first row, write a short name for each question, without repeating.'),
            t('Tire títulos, totais e linhas em branco que não fazem parte das respostas.', 'Remove titles, totals and blank rows that are not part of the answers.'),
            t('Do Google Forms, baixe a planilha de respostas e traga como está: as palavras da escala viram números aqui.', 'From Google Forms, download the answer spreadsheet and bring it as it is: the words of the scale become numbers here.'),
          ],
          steps: true, then: [],
        }
    case 'tidy':
      return { text: t('Comece por “Precisa de você”: são as respostas que eu não quis decidir sozinho. O resto já está entendido, e a planilha original não muda.', 'Start with “Needs you”: those are the answers I did not want to decide alone. The rest is already understood, and the original spreadsheet does not change.'), offers: [how], ...step('tidy') }
    case 'prepare':
      return {
        text: t('Aqui você muda os dados antes de calcular, sem mexer na planilha original. Escolha a frase que descreve o que você precisa.', 'Here you change the data before calculating, without touching the original spreadsheet. Choose the sentence that describes what you need.'),
        offers: [how, ...(dataset?.matrix ? [] : [go(t('Deixar o Mandu arrumar', 'Let Mandu tidy them'), { dialog: { id: 'tidy' } })])], ...step('prepare'),
      }
    case 'data-more':
      return {
        text: t('Cada linha é uma pergunta que os seus dados podem responder. Se não souber o nome do teste, tudo bem: procure a pergunta parecida com a sua.', 'Each line is a question your data can answer. If you do not know the name of the test, that is fine: look for the question similar to yours.'),
        offers: [guide, { label: t('Como escolho?', 'How do I choose?'), explain: true }],
        more: [
          t('Quer comparar turmas, sexos ou cidades? Abra o tema das diferenças entre grupos.', 'Do you want to compare classes, sexes or cities? Open the theme on differences between groups.'),
          t('Quer saber se uma coisa anda junto com outra, ou prever um resultado? Abra o tema do que se relaciona com o quê.', 'Do you want to know whether one thing goes along with another, or predict an outcome? Open the theme on what is related to what.'),
          t('Quer conferir se o questionário ficou bom? Abra o tema das perguntas e respostas.', 'Do you want to check whether the questionnaire is good? Open the theme on questions and answers.'),
          t('Mediu a mesma coisa mais de uma vez? Abra o tema do que muda com o tempo.', 'Did you measure the same thing more than once? Open the theme on what changes over time.'),
        ],
        then: [],
      }
    case 'more':
      return { text: t('Estas análises partem do desenho que você já calculou e respondem perguntas a mais sobre ele. Nenhuma é obrigatória.', 'These analyses start from the drawing you have already calculated and answer extra questions about it. None is required.'), offers: [go(t('Testar as hipóteses', 'Test the hypotheses'), { dialog: { id: 'bootstrap' } }), guide], more: [], then: [] }
    case 'bootstrap':
      return { text: t('Aqui a conta é refeita milhares de vezes para ver quais ligações não são obra do acaso. O que já vem escolhido serve para a maioria dos trabalhos: pode iniciar.', 'Here the calculation is repeated thousands of times to see which links are not due to chance. What is already chosen suits most papers: you can start.'), offers: [how], ...step('bootstrap') }
    case 'predict':
      return { text: t('Aqui o modelo tenta adivinhar respostas que ele não viu, e a conta mostra o quanto errou. O que já vem escolhido serve para a maioria dos trabalhos.', 'Here the model tries to guess answers it has not seen, and the calculation shows how much it missed. What is already chosen suits most papers.'), offers: [how], ...step('predict') }
    case 'sample':
      return { text: t('Aqui você descobre quantas respostas precisa ter. O melhor é fazer esta conta antes da coleta.', 'Here you find out how many answers you need. It is best to do this before collecting data.'), offers: [how], ...step('sample') }
    case 'fromData':
      return {
        text: t('Agrupei as colunas pelo começo do nome. Cada grupo marcado vira um círculo do desenho: tire os que não são do seu modelo e ajuste os nomes.', 'I grouped the columns by the beginning of the name. Each checked group becomes a circle in the drawing: remove those that are not in your model and adjust the names.'),
        offers: [{ label: t('O que vem depois?', 'What comes next?'), explain: true }],
        more: [
          t('Aperte Criar: os círculos aparecem no desenho, com as perguntas de cada um.', 'Press Create: the circles appear in the drawing, with the questions of each one.'),
          t('Ligue um ao outro com setas, uma para cada hipótese: aperte C e arraste.', 'Link one to another with arrows, one for each hypothesis: press C and drag.'),
          t('Aperte Calcular para ver a força de cada ligação.', 'Press Calculate to see the strength of each link.'),
        ],
        steps: true, then: [],
      }
    case 'settings':
      return { text: t('Estas opções mudam como a conta é feita. Quase ninguém precisa mexer aqui: o que já vem escolhido é o recomendado.', 'These options change how the calculation is done. Hardly anyone needs to change them: what is already chosen is the recommended setting.'), offers: [{ label: t('Quando mudar o tipo de estimação?', 'When should I change the estimation type?'), explain: true }],
        more: inWindow('estimation', lang), then: [] }
  }
}
