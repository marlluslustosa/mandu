import type { AnalysisId } from '../analyses/compute.ts'
import { idOf, type Key, type ModelTask, type Recipe } from '../data/recipes.ts'
import { describe } from '../dialogs/topics.ts'
import type { T } from '../i18n.ts'
import type { Model } from '../model/types.ts'
import { dataDefinition, rolesFor } from '../stats/index.ts'
import type { DataOptions } from '../stats/types.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import type { DialogId, View } from '../state/ui.ts'
import type { Look } from '../ui/look.ts'
import { pathTo, sayPath, type MenuPath, type Named } from '../ui/menus.ts'

/** Uma análise guiada em andamento. */
export interface Guide {
  key: Key
  /** Exemplo usado para treinar; sem ele, são os dados da pessoa. */
  recipe?: Recipe
  /** Passos que a pessoa disse ter lido. */
  seen: string[]
  /** Espera um arquivo novo: a revisão dos dados que estavam abertos antes. */
  wait?: string
  /** Resultados que já existiam, para reconhecer o novo. */
  before: unknown[]
  /** O que foi retirado do exemplo para a pessoa refazer. */
  redo?: { /** Elemento do desenho a clicar. */ on: string; construct: string; parts: string[] }
}
/** O que a tela mostra agora. */
export interface Scene {
  revision?: string
  model: Model | null
  view: View
  /** Aparência em uso: cada uma tem os menus em um lugar. */
  look?: Look
  /** A tela de dados mostra os casos, e não a lista de variáveis. */
  rows?: boolean
  section: string
  dialog: DialogId | null
  selection: string[]
  busy: boolean
  /** Primeiro problema que impede o cálculo. */
  error?: string
  /** Resultados desta análise que estão no projeto. */
  results: unknown[]
  /** A análise serve ao modelo aberto. */
  fits: boolean
}
/** Um lugar da janela a preencher, com o que a pessoa já escolheu. */
export interface GuideField {
  key: string
  title: string
  text: string
  /** Já dá para seguir. */
  ok: boolean
  /** Igual ao pedido no exemplo. */
  right?: boolean
  /** Preenche como no exemplo. */
  fill?(): void
  /** Nenhuma coluna dos dados serve aqui. */
  none?: boolean
}
export interface GuideForm { fields: GuideField[]; ready: boolean; /** Por que ainda não dá para iniciar. */ problem?: string; /** Outras escolhas à vista na janela. */ also?: string[] }

/** Onde o destaque aparece: vale o primeiro da lista que estiver à vista. `{}` é o item de que o passo fala. */
export const targets = {
  import: ['.modal > footer .primary:not(:disabled)', '.modal .dropzone', '[data-tour="import"]'],
  data: ['table.data', '[data-tour="tab-data"]'],
  other: ['[data-tour="data-more"]', '[data-tour="tab-data"]'],
  card: ['.modal [data-card="{}"]', '.modal details:has([data-card="{}"]) > summary'],
  field: ['.modal [data-field="{}"]', '.modal details.more > summary'],
  start: ['[data-tour="start"]'],
  drawing: ['[data-tour="canvas"]', '[data-tour="tab-model"]'],
  model: ['[data-tour="to-model"]', '[data-tour="tab-model"]'],
  build: ['.modal .primary', '[data-tour="from-data"]', '[data-tour="canvas"]', '[data-tour="tab-model"]'],
  arrow: ['[data-tour="tool-connect"]', '[data-tour="tab-model"]'],
  element: ['.canvas .react-flow__node[data-id="{}"]', '.canvas .react-flow__edge[data-id="{}"]', '[data-tour="canvas"]', '[data-tour="tab-model"]'],
  mode: ['[data-tour="mode"]', '[data-tour="canvas"]', '[data-tour="tab-model"]'],
  moderator: ['[data-tour="moderator"]', '[data-tour="canvas"]', '[data-tour="tab-model"]'],
  parts: ['[data-tour="add-part"]', '[data-tour="measured-by"]', '.panel.right details.more > summary', '[data-tour="canvas"]', '[data-tour="tab-model"]'],
  properties: ['[data-tour="properties"]', '[data-tour="tab-model"]'],
  calculate: ['[data-tour="calculate"] > button:first-child', '[data-tour="tab-model"]'],
  more: ['[data-tour="menu-more"]', '[data-tour="calculate"] .caret-button', '[data-tour="tab-model"]'],
  bootstrap: ['[data-tour="menu-bootstrap"]', '[data-tour="calculate"] .caret-button', '[data-tour="tab-model"]'],
  predict: ['[data-tour="menu-predict"]', '[data-tour="calculate"] .caret-button', '[data-tour="tab-model"]'],
  section: ['[data-section="{}"]', '.section-pick select', '[data-tour="tab-report"]'],
  advice: ['.report-body .advice', '.report-body h1', '[data-tour="tab-report"]'],
  table: ['.report-body table.data', '.report-body h1', '[data-tour="tab-report"]'],
  criteria: ['.report-body .criteria', '.report-body h1', '[data-tour="tab-report"]'],
  export: ['[data-tour="analysis-report"]', '[data-tour="export"]'],
  write: ['.modal > footer'],
  size: ['.modal .sample-size'],
  menu: ['[data-menu="{}"]'],
} as const
export type Target = keyof typeof targets

export interface GuideStep {
  id: string
  title: string
  text: string
  target?: Target
  /** Que item do alvo: uma análise, um campo ou uma parte do relatório. */
  on?: string
  /** Caminho no menu, quando o alvo é um item dele. */
  path?: MenuPath
  done: boolean
  /** A própria pessoa diz que terminou de ler ou de escolher. */
  manual?: boolean
  /** Ainda falta algo para poder continuar. */
  blocked?: boolean
  field?: GuideField
  /** Só um caminho: escolher outra pergunta. */
  stuck?: boolean
}

const DRAWN: Partial<Record<ModelTask, string>> = { formative: 'weights', moderation: 'moderation', higher: 'dimensions' }
/** Análises de modelo cuja janela pede uma escolha, além dos números. */
const ASKS: Partial<Record<AnalysisId, true>> = { groups: true, invariance: true, nested: true, redundancy: true, qca: true, plausibility: true }

/** O que falta ao modelo ou aos dados quando a análise não aparece no catálogo. */
const lacks = (id: string, t: T): string => ({
  redundancy: t('Esta análise precisa de um constructo formativo com dois itens ou mais e de uma pergunta geral sobre o mesmo conceito, fora do modelo.', 'This analysis needs a formative construct with two or more items and an overall question on the same concept, outside the model.'),
  nested: t('Esta análise precisa de uma coluna que diga o grupo de cada pessoa, como turma, equipe ou loja, com cinco grupos ou mais.', 'This analysis needs a column that tells the group of each person, such as class, team or store, with five or more groups.'),
  pcm: t('Esta análise precisa de um mediador: um constructo no meio do caminho entre outros dois, como A → B → C.', 'This analysis needs a mediator: a construct on the way between two others, such as A → B → C.'),
  qca: t('Esta análise precisa de um constructo que receba de duas a oito setas.', 'This analysis needs a construct that receives two to eight arrows.'),
  cbsem: t('Esta análise não serve a este modelo: ela precisa de constructos reflexivos, sem moderação nem ordem superior, e de itens suficientes em cada um.', 'This analysis does not suit this model: it needs reflective constructs, without moderation or higher order, and enough items in each one.'),
  plausibility: t('Esta análise não serve a este modelo: ela precisa de dois constructos ou mais, todos reflexivos, sem moderação nem ordem superior.', 'This analysis does not suit this model: it needs two or more constructs, all reflective, without moderation or higher order.'),
  invariance: t('Esta análise não serve a este modelo: ela precisa de constructos reflexivos, sem moderação nem ordem superior, e de itens suficientes em cada um.', 'This analysis does not suit this model: it needs reflective constructs, without moderation or higher order, and enough items in each one.'),
}[id] ?? t('Esta análise não serve ao modelo que está aberto.', 'This analysis does not suit the open model.'))

/** Lugares da janela que viram passo. No exemplo, todos os que ele preenche, até os de Mais opções; com os dados da pessoa, os que estão à vista. */
export const guidedRoles = (g: Guide, t: T, o?: DataOptions) => {
  const d = dataDefinition(idOf(g.key) as DataAnalysisId, t)
  return rolesFor(d, o ?? { ...d.defaults, ...g.recipe?.options, roles: {} }).filter((r) => (g.recipe ? !!g.recipe.roles?.[r.key]?.length : !r.more))
}

/** Todos os passos, do começo ao relatório. O passo da vez é o primeiro que não está feito; assim, fechar uma janela sem querer só volta um pouco. */
export function guideSteps(g: Guide, s: Scene, t: T, form?: GuideForm): GuideStep[] {
  const d = describe(g.key, t)
  const id = idOf(g.key)
  const data = g.key.startsWith('data:')
  const view = id in DRAWN || id === 'pls' || id === 'ipma'
  const read = (k: string) => g.seen.includes(k)
  const fresh = s.results.some((r) => !g.before.includes(r))
  const ran = view ? s.view === 'report' : id === 'sample' ? read('size') : fresh
  const arrived = g.wait === undefined || (!!s.revision && s.revision !== g.wait)
  const at = s.dialog
  const right = !!at && (data ? at.id === 'data-analysis' && at.analysis === id : at.id === id || (at.id === 'analysis' && at.analysis === id))
  const under = right || s.busy || ran
  const look = s.look ?? 'mandu'
  // Na aparência original, os passos vão pelos botões; nas outras, pelos menus que elas imitam.
  const inMenu = (item: Named) => (look === 'mandu' ? null : pathTo(look, t, item))
  const way = (p: MenuPath) => sayPath(p, t)
  /** O nome que está no menu, para a pessoa reconhecer o item. */
  const called = (p: MenuPath) => { const name = p.names.at(-1)!.replace(/…$/, ''); return t(`Abra ${name}`, `Open ${name}`) }
  const out: GuideStep[] = []
  const add = (x: Omit<GuideStep, 'done'> & { done?: boolean }) => out.push({ ...x, done: x.done ?? (read(x.id) || ran) })

  if (g.wait !== undefined) add({
    id: 'import', target: 'import', done: arrived, title: t('Traga os seus dados', 'Bring your data'),
    text: at?.id === 'import'
      ? t('Escolha o arquivo do Excel, CSV, SPSS ou Stata, com uma pessoa em cada linha e uma pergunta em cada coluna. Depois clique em Importar.', 'Choose the Excel, CSV, SPSS or Stata file, with one person in each row and one question in each column. Then click Import.')
      : t('Clique em Usar meus dados e escolha o arquivo.', 'Click Use my data and choose the file.'),
  })
  if (data || !g.recipe) add({
    id: 'look', target: 'data', manual: true, done: read('look') || under || (data ? at?.id === 'data-more' : !!s.model?.constructs.length), title: t('Conheça os dados', 'Get to know the data'),
    text: s.rows && s.view === 'data' ? (g.recipe
      ? t('Cada coluna desta tabela é uma pergunta ou medida, e cada linha é um caso. Veja os nomes no alto: são eles que você vai escolher daqui a pouco.', 'Each column of this table is a question or measure, and each row is a case. Look at the names at the top: you will choose among them shortly.')
      : look === 'sheet'
        ? t('Confira se as colunas chegaram certas. Na aba Exibição de variáveis, embaixo, veja se o mínimo e o máximo respeitam a escala da pergunta.', 'Check that the columns arrived right. In the Variable view tab, at the bottom, see whether the minimum and maximum match the scale of the question.')
        : t('Confira se as colunas chegaram certas. Na aba Estatísticas, veja se o mínimo e o máximo respeitam a escala da pergunta.', 'Check that the columns arrived right. In the Statistics tab, see whether the minimum and maximum match the scale of the question.'))
      : g.recipe
      ? t('Cada linha desta tabela é uma coluna dos dados. Veja os nomes: são eles que você vai escolher daqui a pouco.', 'Each row of this table is a column of the data. Look at the names: you will choose among them shortly.')
      : t('Confira se as colunas chegaram certas e se o mínimo e o máximo respeitam a escala da pergunta.', 'Check that the columns arrived right and that the minimum and maximum match the scale of the question.'),
  })

  if (data) {
    const own = inMenu(g.key)
    const list = own ? null : inMenu('dataMore')
    if (own) add({ id: 'open', target: 'menu', path: own, done: at?.id === 'data-more' || under, title: called(own), text: t(`${way(own)}. Responde à pergunta “${d.question}”`, `${way(own)}. It answers the question “${d.question}”`) })
    else if (list) add({ id: 'open', target: 'menu', path: list, done: at?.id === 'data-more' || under, title: t('Abra Outras análises', 'Open Other analyses'), text: t(`${way(list)}. É ali que estão todas as análises que só precisam das colunas.`, `${way(list)}. All the analyses that only need the columns are there.`) })
    else add({ id: 'open', target: 'other', done: at?.id === 'data-more' || under, title: t('Clique em Fazer um teste', 'Click Run a test'), text: t('Fica no alto da aba Dados. É ali que estão todas as análises que só precisam das colunas.', 'It is at the top of the Data tab. All the analyses that only need the columns are there.') })
    // Quem abriu a lista pelo botão escolhe nela.
    if (!own || at?.id === 'data-more') add({ id: 'pick', target: 'card', on: id, done: under, title: t(`Escolha “${d.question}”`, `Choose “${d.question}”`), text: t(`Abra o tema em destaque e clique na pergunta. O nome técnico é ${d.name}.`, `Open the highlighted topic and click the question. The technical name is ${d.name}.`) })
    for (const r of guidedRoles(g, t)) {
      const f = form?.fields.find((x) => x.key === r.key)
      add({ id: `field:${r.key}`, target: 'field', on: r.key, manual: true, ...(s.busy ? { done: true } : {}), title: f?.title ?? r.label, text: f?.text ?? r.hint, blocked: !f?.ok, ...(f ? { field: f } : {}) })
    }
  } else {
    const strip = g.redo
    const parts = strip ? strip.parts.join(t(' e ', ' and ')) : ''
    const c = strip && s.model?.constructs.find((x) => x.id === strip.on)
    /** No exemplo, primeiro o clique no elemento certo; depois, o campo que ele mostra. */
    const select = (what: string, done: boolean) => strip && add({
      id: 'select', target: 'element', on: strip.on, done: s.selection.includes(strip.on) || done || ran, title: t(`Clique ${what}`, `Click ${what}`),
      text: t('O destaque no desenho mostra onde. Depois do clique, as opções aparecem em Propriedades.', 'The highlight in the drawing shows where. After the click, the options appear under Properties.'),
    })
    if (g.recipe) add({
      id: 'meet', target: 'drawing', manual: true, done: read('meet') || under || at?.id === 'more', title: t('Conheça o modelo', 'Get to know the model'),
      text: [
        t('Cada elipse é um conceito, cada retângulo é uma pergunta que o mede e cada seta é uma hipótese.', 'Each ellipse is a concept, each rectangle is a question that measures it and each arrow is a hypothesis.'),
        id === 'higher'
          ? t(`Falta dizer que ${strip?.construct} é feito de ${parts}; por isso ainda não há números.`, `What is missing is that ${strip?.construct} is made of ${parts}; that is why there are no numbers yet.`)
          : t('O número na seta é a força do efeito.', 'The number on the arrow is the strength of the effect.'),
      ].join(' '),
    })
    else {
      const [some, many] = [s.model?.constructs.filter((x) => x.items.length || x.dimensions?.length).length ?? 0, s.model?.paths.length ?? 0]
      add({ id: 'to-model', target: 'model', done: s.view !== 'data' || some > 1 || under, title: t('Clique em Desenhar um modelo', 'Click Draw a model'), text: t('Esta análise parte de um desenho: conceitos ligados por setas.', 'This analysis starts from a drawing: concepts linked by arrows.') })
      add({ id: 'build', target: 'build', done: some > 1 || under, title: t('Crie os conceitos', 'Create the concepts'), text: t('Clique em Montar a partir dos dados: a ferramenta junta as colunas de mesmo começo, como sat_1 e sat_2. Você também pode arrastar as perguntas da lista para a tela.', 'Click Build from the data: the tool joins the columns that begin alike, such as sat_1 and sat_2. You can also drag the questions from the list to the canvas.') })
      add({ id: 'arrow', target: 'arrow', done: many > 0 || under, title: t('Ligue com setas', 'Link with arrows'), text: t('Clique em Conectar e arraste do conceito que explica até o que é explicado. Faça uma seta para cada hipótese.', 'Click Connect and drag from the concept that explains to the one being explained. Draw one arrow for each hypothesis.') })
    }
    if (id === 'formative') {
      const made = c ? c.mode === 'B' : !!s.model?.constructs.some((y) => y.mode === 'B' && y.items.length > 1)
      select(t(`em ${strip?.construct}`, `${strip?.construct}`), made)
      add({
        id: 'feature', target: 'mode', done: made || ran, title: strip ? t('Marque Formativo', 'Check Formative') : t('Diga qual conceito é formativo', 'Say which concept is formative'),
        text: strip
          ? t(`Em Mensuração. As perguntas de ${strip.construct} são partes diferentes que, juntas, formam o conceito.`, `Under Measurement. The questions of ${strip.construct} are different parts that together form the concept.`)
          : t('Um conceito é formativo quando cada pergunta traz uma parte diferente dele, e tirar uma muda o sentido. Clique nele no desenho e, em Propriedades, marque Formativo.', 'A concept is formative when each question brings a different part of it, and removing one changes the meaning. Click it in the drawing and, under Properties, check Formative.'),
      })
    }
    if (id === 'moderation') {
      const made = !!s.model?.moderations.length
      select(strip ? t(`na seta de ${strip.parts[0]} para ${strip.parts[1]}`, `the arrow from ${strip.parts[0]} to ${strip.parts[1]}`) : '', made)
      add({
        id: 'feature', target: 'moderator', done: made || ran, title: strip ? t(`Escolha ${strip.construct} como moderador`, `Choose ${strip.construct} as the moderator`) : t('Acrescente o moderador', 'Add the moderator'),
        text: strip
          ? t(`Em Adicionar moderador. A pergunta é se ${strip.construct} muda a força desta seta.`, `In Add moderator. The question is whether ${strip.construct} changes the strength of this arrow.`)
          : t('Clique na seta cujo efeito pode mudar. Em Propriedades, em Adicionar moderador, escolha o conceito que muda a força dela.', 'Click the arrow whose effect may change. Under Properties, in Add moderator, choose the concept that changes its strength.'),
      })
    }
    if (id === 'higher') {
      const made = (c ? [c] : (s.model?.constructs ?? [])).some((y) => (y.dimensions?.length ?? 0) > 1)
      select(t(`em ${strip?.construct}`, `${strip?.construct}`), made)
      add({
        id: 'feature', target: 'parts', done: made || ran, title: strip ? t(`Diga de que partes ${strip.construct} é feito`, `Say which parts ${strip.construct} is made of`) : t('Junte as partes em um conceito maior', 'Join the parts into a larger concept'),
        text: strip
          ? t(`Em Mais opções, marque Outros constructos. Depois, em Adicionar dimensão, escolha ${parts}.`, `In More options, check Other constructs. Then, in Add dimension, choose ${parts}.`)
          : t('Crie um constructo vazio com a ferramenta Constructo. Em Propriedades, em Mais opções, marque Outros constructos e adicione as partes. As setas saem dele ou chegam a ele.', 'Create an empty construct with the Construct tool. Under Properties, in More options, check Other constructs and add the parts. The arrows start from it or reach it.'),
      })
    }
    if (!g.recipe) add({ id: 'complete', target: 'properties', done: (!!s.model?.paths.length && !s.error) || under, title: t('Complete o modelo', 'Complete the model'), text: s.error ? t(`Falta resolver: ${s.error}`, `To fix: ${s.error}`) : t('Confira se cada conceito tem perguntas e se todos estão ligados.', 'Check that every concept has questions and that all are linked.') })
    if (view) {
      // No diagrama, o botão Calcular está à vista, como na original.
      const menu = look === 'sheet' ? inMenu('pls') : null
      if (menu) add({ id: 'calculate', target: 'menu', path: menu, done: ran, title: t('Calcule', 'Calculate'), text: t(`Os números já aparecem no desenho. ${way(menu)}, para abrir o relatório, com os critérios e o que fazer.`, `The numbers are already on the drawing. ${way(menu)}, to open the report, with the criteria and what to do.`) })
      else add({ id: 'calculate', target: 'calculate', done: ran, title: t('Calcule', 'Calculate'), text: t('Os números já aparecem no desenho. Clique em Calcular para abrir o relatório, com os critérios e o que fazer.', 'The numbers are already on the drawing. Click Calculate to open the report, with the criteria and what to do.') })
    } else {
      if (!s.fits && !under) add({ id: 'lacks', target: 'drawing', stuck: true, done: false, title: t('Falta algo para esta análise', 'Something is missing for this analysis'), text: lacks(id, t) })
      const menu = id === 'bootstrap' || id === 'predict' ? id : 'more'
      const own = inMenu(id === 'bootstrap' || id === 'predict' || id === 'sample' ? id : g.key)
      if (own) add({ id: 'menu', target: 'menu', path: own, done: at?.id === 'more' || under, title: called(own), text: t(`${way(own)}. Responde à pergunta “${d.question}”`, `${way(own)}. It answers the question “${d.question}”`) })
      else add({
        id: 'menu', target: menu, done: at?.id === 'more' || under, title: menu === 'more' ? t('Abra Mais análises', 'Open More analyses') : t(`Abra ${d.name}`, `Open ${d.name}`),
        text: menu === 'more' ? t('Clique na setinha ao lado de Calcular e escolha Mais análises.', 'Click the small arrow next to Calculate and choose More analyses.') : t(`Clique na setinha ao lado de Calcular e escolha ${d.name}.`, `Click the small arrow next to Calculate and choose ${d.name}.`),
      })
      if (own ? at?.id === 'more' : menu === 'more') add({ id: 'pick', target: 'card', on: id, done: under, title: t(`Escolha “${d.question}”`, `Choose “${d.question}”`), text: t(`O nome técnico é ${d.name}.`, `The technical name is ${d.name}.`) })
      if (id === 'sample') add({ id: 'size', target: 'size', manual: true, done: ran, title: t('Leia o tamanho da amostra', 'Read the sample size'), text: t('Mude o menor efeito que importa para você e veja o número de respondentes. Quanto menor o efeito, mais gente é preciso.', 'Change the smallest effect that matters to you and see the number of respondents. The smaller the effect, the more people are needed.') })
      else if (ASKS[id as AnalysisId]) {
        const f = form?.fields[0]
        add({ id: 'field:choice', target: 'field', on: 'choice', manual: true, ...(s.busy ? { done: true } : {}), title: f?.title ?? t('Faça a escolha', 'Make the choice'), text: f?.text ?? '', blocked: !f?.ok, ...(f ? { field: f } : {}) })
      }
    }
  }
  if (!view && id !== 'sample') add({
    id: 'start', target: 'start', done: ran, title: s.busy ? t('Calculando…', 'Calculating…') : id === 'chart' ? t('Aperte Pôr no relatório', 'Press Put in the report') : t('Aperte Iniciar', 'Press Start'),
    text: s.busy ? t('A conta roda neste computador. O resultado abre sozinho.', 'The computation runs on this computer. The result opens by itself.')
      : form && !form.ready ? form.problem ?? t('Ainda falta preencher um lugar da janela.', 'One place of the window is still to be filled in.')
        : form?.also?.length ? t(`Antes, confira: ${form.also.join('; ')}. O resto já vem com o valor recomendado.`, `First, check: ${form.also.join('; ')}. The rest already comes with the recommended value.`)
        : t('Os valores que já vêm na janela são os recomendados. Para mudar algum, leia a explicação embaixo dele.', 'The values already in the window are the recommended ones. To change one, read the explanation below it.'),
  })
  if (id === 'sample') return out

  // ------------------------------------------------------------ o resultado
  const told = (x: Omit<GuideStep, 'done' | 'manual'>) => out.push({ ...x, manual: true, done: read(x.id) })
  const part = id === 'ipma' ? 'ipma' : DRAWN[id as ModelTask]
  if (part) out.push({ id: 'section', target: 'section', on: part, done: s.section === part || read('advice'), title: t(`Abra a parte ${d.name}`, `Open the ${d.name} part`), text: t('A lista ao lado traz todas as partes do relatório. O Resumo mostra onde olhar primeiro.', 'The list on the side has all the parts of the report. The Summary shows where to look first.') })
  told({ id: 'advice', target: 'advice', title: t('Comece pela conclusão', 'Start with the conclusion'), text: t('As frases do alto dizem o que deu e o que fazer com isso.', 'The sentences at the top tell what came out and what to do about it.') })
  told({ id: 'table', target: 'table', title: t('Depois, os números', 'Then, the numbers'), text: t('A tabela traz os valores que sustentam a conclusão. Clique no título de uma parte recolhida para ver os detalhes.', 'The table has the values that support the conclusion. Click the title of a folded part to see the details.') })
  if (id === 'pls') told({ id: 'quality', target: 'section', on: 'reliability', title: t('Confira a qualidade', 'Check the quality'), text: t('Em Confiabilidade e em Validade discriminante, cada valor vem com um sinal: atende, atenção ou não atende. Para saber o que não é acaso, rode depois o Bootstrapping.', 'Under Reliability and Discriminant validity, each value comes with a mark: met, attention or not met. To know what is not chance, run Bootstrapping afterwards.') })
  told({ id: 'criteria', target: 'criteria', title: t('De onde vem o critério', 'Where the criterion comes from'), text: t('Aqui está a regra usada para julgar o resultado, com o autor e o ano para você citar.', 'Here is the rule used to judge the result, with the author and year for you to cite.') })
  out.push({ id: 'export', target: 'export', done: at?.id === 'analysis-report' || read('write') || read('export'), title: t('Gere o relatório', 'Generate the report'), text: t('No alto, clique em Exportar e escolha Relatório de análise. A ferramenta escreve o texto dos resultados.', 'At the top, click Export and choose Analysis report. The tool writes the text of the results.') })
  told({ id: 'write', target: 'write', title: t('Leve para o seu trabalho', 'Take it to your paper'), text: t('Leia o texto e baixe em Word, PDF ou ODT. O que as variáveis significam na sua teoria, quem escreve é você.', 'Read the text and download it as Word, PDF or ODT. What the variables mean in your theory is for you to write.') })
  return out
}
