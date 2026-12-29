import type { T } from '../i18n.ts'
import type { Section } from '../report/types.ts'
import { list2r, tick } from './columns.ts'
import type { Rules, Split } from './rules.ts'
import { cases, from, num, percent } from './text.ts'

/** A pergunta de um nó: “idade < 9,5” ou “classe: 1ª, 2ª”. */
export const asks = (r: Rules, s: Split, t: T): string => ('below' in s ? `${r.names[s.x]} < ${short(s.below, t)}` : `${r.names[s.x]}: ${s.left.map((i) => r.groups[s.x]![i]).join(', ')}`)
const short = (v: number, t: T) => { const d = Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 10 ? 1 : 2; return num(v, t, Number.isInteger(v) ? 0 : d) }
export interface Path { node: Rules['nodes'][number]; when: string }
/** Uma regra por ponta, com as condições da mesma variável já juntas. */
export function paths(r: Rules, t: T): Path[] {
  const out: Path[] = []
  type Limits = Map<number, { low?: number; high?: number; only?: number[] }>
  const walk = (i: number, limits: Limits) => {
    const n = r.nodes[i]
    if (!n.kids || !n.split) {
      const when = [...limits].map(([x, c]) => c.only ? `${r.names[x]}: ${c.only.map((l) => r.groups[x]![l]).join(t(' ou ', ' or '))}`
        : c.low === undefined ? `${r.names[x]} < ${short(c.high!, t)}` : c.high === undefined ? `${r.names[x]} ≥ ${short(c.low, t)}` : t(`${r.names[x]} de ${short(c.low, t)} até menos de ${short(c.high, t)}`, `${r.names[x]} from ${short(c.low, t)} to below ${short(c.high, t)}`))
      out.push({ node: n, when: when.join('; ') || t('todos os casos', 'all cases') })
      return
    }
    const s = n.split
    n.kids.forEach((k, side) => {
      const next: Limits = new Map(limits)
      const now = next.get(s.x) ?? {}
      if ('below' in s) next.set(s.x, side ? { ...now, low: Math.max(now.low ?? -Infinity, s.below) } : { ...now, high: Math.min(now.high ?? Infinity, s.below) })
      else next.set(s.x, { only: (now.only ?? r.groups[s.x]!.map((_, l) => l)).filter((l) => s.left.includes(l) !== !!side) })
      walk(k, next)
    })
  }
  walk(0, new Map())
  return out
}
export const outcomeOf = (r: Rules, n: Rules['nodes'][number], t: T) => (r.levels ? r.levels[n.value] : num(n.value, t))
const sure = (n: Rules['nodes'][number]) => n.counts![n.value] / n.n

export function rulesSection(r: Rules, t: T): Section {
  const none = r.nodes.length === 1
  const all = paths(r, t).sort((a, b) => (r.levels ? sure(b.node) - sure(a.node) : b.node.value - a.node.value))
  const order = r.names.map((name, i) => ({ name, v: r.importance[i] })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)
  const step = r.steps[r.chosen]
  const [low, high] = [Math.min(...r.nodes.map((n) => n.value)), Math.max(...r.nodes.map((n) => n.value))]
  const useful = r.levels ? r.correct! > r.chance! + 0.02 : r.r2! > 0.02
  const detail = (n: Rules['nodes'][number]) => (r.levels ? `${percent(sure(n), t)} · n = ${n.n}` : `n = ${n.n}`)
  return {
    id: 'rules', group: 'data', title: t(`Árvore de decisão: ${r.outcome}`, `Decision tree: ${r.outcome}`),
    lead: `${t(`Divide os casos com perguntas de sim ou não, até formar grupos parecidos em ${r.outcome}.`, `Splits the cases with yes or no questions, until forming groups that are alike in ${r.outcome}.`)} ${cases(r.n, r.excluded, t)}`,
    criteria: [
      from('breiman1984', t('Árvore de classificação e regressão (CART): em cada ponto, escolhe a pergunta que mais separa o resultado.', 'Classification and regression tree (CART): at each point, it chooses the question that best separates the outcome.')),
      from('breiman1984', r.size === 'best' ? t('Tamanho da árvore: o de menor erro em casos que ela não viu.', 'Size of the tree: the one with the lowest error in cases it has not seen.') : t('Tamanho da árvore: a menor cujo erro, em casos que ela não viu, fica a até um erro-padrão do melhor.', 'Size of the tree: the smallest one whose error, in cases it has not seen, is within one standard error of the best.')),
      { text: t('O SPSS costuma usar outro método, o CHAID, que divide por testes de qui-quadrado. A árvore pode sair diferente.', 'SPSS often uses another method, CHAID, which splits by chi-square tests. The tree may come out different.'), source: '' },
    ],
    tables: [
      ...(none ? [] : [{
        title: t('As regras, em palavras', 'The rules, in words'), corner: t('Quando', 'When'), columns: r.levels ? [t('Previsão', 'Prediction'), t('Parte com esse resultado', 'Share with this outcome'), t('Casos', 'Cases')] : [t('Média', 'Mean'), t('Desvio-padrão', 'Standard deviation'), t('Casos', 'Cases')],
        rows: all.map(({ node, when }) => ({ head: when, cells: r.levels ? [{ v: r.levels[node.value] }, { v: percent(sure(node), t) }, { v: node.n, digits: 0 }] : [{ v: node.value, digits: 2 }, { v: node.sd!, digits: 2 }, { v: node.n, digits: 0 }] })),
      }]),
      r.hits ? {
        title: t('Acerta em casos que não viu?', 'Does it get cases it has not seen right?'), corner: t('Resultado verdadeiro', 'True outcome'), columns: [...r.levels!.map((l) => t(`Previu ${l}`, `Predicted ${l}`)), t('Acerto', 'Hits')],
        rows: r.hits.map((h, i) => ({ head: r.levels![i], cells: [...h.map((v, j) => ({ v, digits: 0, strong: i === j })), { v: percent(h[i] / h.reduce((a, b) => a + b, 0), t, 1) }] })),
        note: t(`No total, acerta ${percent(r.correct!, t, 1)}. Apostar sempre na resposta mais comum acertaria ${percent(r.chance!, t, 1)}.`, `Overall, it gets ${percent(r.correct!, t, 1)} right. Always betting on the most common answer would get ${percent(r.chance!, t, 1)} right.`),
      } : {
        title: t('Prevê bem os casos que não viu?', 'Does it predict cases it has not seen well?'), corner: t('Medida', 'Measure'), columns: [t('Valor', 'Value')],
        rows: [{ head: t('Parte da variação prevista (R²)', 'Share of the variation predicted (R²)'), cells: [{ v: r.r2! }] }, { head: t(`Erro típico, na unidade de ${r.outcome}`, `Typical error, in the unit of ${r.outcome}`), cells: [{ v: r.rmse!, digits: 2 }] }],
      },
      { title: t('Que tamanho de árvore?', 'What size of tree?'), corner: t('Perguntas', 'Questions'), detail: true, columns: [t('Complexidade (cp)', 'Complexity (cp)'), t('Erro nos próprios casos', 'Error in its own cases'), t('Erro em casos novos', 'Error in new cases'), t('Erro-padrão', 'Standard error')], rows: r.steps.map((s, i) => ({ head: String(s.splits), cells: [{ v: s.cp }, { v: s.error }, { v: s.tested, strong: i === r.chosen }, { v: s.se }] })), note: t('Erros em relação ao de não fazer nenhuma pergunta, que vale 1. Em negrito, a árvore escolhida.', 'Errors relative to asking no question, which is 1. In bold, the chosen tree.') },
    ],
    ...(none ? {} : {
      trees: [{ kind: 'rules' as const, title: t(`A árvore de ${r.outcome}`, `The tree of ${r.outcome}`), nodes: r.nodes.map((n) => ({ label: r.levels ? r.levels[n.value] : t(`média ${num(n.value, t)}`, `mean ${num(n.value, t)}`), detail: detail(n), tint: r.levels ? n.value : high > low && n.value > (low + high) / 2 ? 1 : 0, ...(n.split && n.kids ? { ask: `${asks(r, n.split, t)}?`, kids: n.kids } : {}) })) }],
      bars: [{ title: t('Quanto cada coluna ajudou a separar (em %)', 'How much each column helped to separate (in %)'), digits: 0, rows: order.map((x) => ({ name: x.name, v: 100 * x.v })) }],
    }),
    advice: [
      none ? t(`Nenhuma pergunta melhora a previsão de ${r.outcome} em casos novos. Estas colunas não bastam para uma árvore.`, `No question improves the prediction of ${r.outcome} in new cases. These columns are not enough for a tree.`)
        : t(`A primeira pergunta é a que mais separa: ${asks(r, r.nodes[0].split!, t)}.`, `The first question is the one that separates most: ${asks(r, r.nodes[0].split!, t)}.`),
      ...(none ? [] : [useful ? r.levels ? t(`Em casos que não viu, acerta ${percent(r.correct!, t)}, contra ${percent(r.chance!, t)} de quem apostasse na resposta mais comum.`, `In cases it has not seen, it gets ${percent(r.correct!, t)} right, against ${percent(r.chance!, t)} for betting on the most common answer.`) : t(`Em casos que não viu, prevê ${percent(r.r2!, t)} da variação.`, `In cases it has not seen, it predicts ${percent(r.r2!, t)} of the variation.`)
        : t('Em casos que não viu, quase não ganha de quem não usasse a árvore. Não a use para prever.', 'In cases it has not seen, it is barely better than not using the tree. Do not use it to predict.')]),
      ...(r.n < 200 && !none ? [t(`Com ${r.n} casos, a árvore pode mudar bastante se poucos deles mudarem. Trate as regras como pistas.`, `With ${r.n} cases, the tree may change a lot if a few of them change. Treat the rules as clues.`)] : []),
      t(`Erro medido em ${step.splits === 1 ? 'uma árvore de 1 pergunta' : `uma árvore de ${step.splits} perguntas`}, refeita ${r.folds} vezes sem parte dos casos. Uma regra mostra associação, e não causa.`, `Error measured on ${step.splits === 1 ? 'a tree with 1 question' : `a tree with ${step.splits} questions`}, rebuilt ${r.folds} times without part of the cases. A rule shows association, not cause.`),
    ],
  }
}
export function rulesScript(r: Rules, t: T, all: string): string {
  const words = [...(r.levels ? [r.outcome] : []), ...r.names.filter((_, i) => r.groups[i])]
  return `# ${t('Árvore de decisão (CART); o rpart já vem com o R', 'Decision tree (CART); rpart comes with R')}
d <- na.omit(${all}[${list2r([r.outcome, ...r.names])}])
${words.length ? `for (v in ${list2r(words)}) d[[v]] <- factor(d[[v]])\n` : ''}set.seed(${r.seed})
m <- rpart::rpart(${tick(r.outcome)} ~ ${r.names.map(tick).join(' + ')}, d, method = "${r.levels ? 'class' : 'anova'}", control = rpart::rpart.control(minbucket = ${r.least}, minsplit = ${3 * r.least - 1}, cp = 0.01, xval = ${r.folds}))
# ${t('As partes da validação são sorteadas pelo R: o erro em casos novos (xerror) varia um pouco.', 'R draws the validation parts: the error in new cases (xerror) varies a little.')}
print(m$cptable); m <- rpart::prune(m, cp = ${(r.steps[r.chosen].cp * (1 + 1e-9)).toPrecision(12)}); print(m)
`
}
