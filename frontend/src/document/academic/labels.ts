import type { Lang } from '../../i18n.ts'

/**
 * Rótulos que as figuras usam na tela, em linguagem simples, e o termo técnico
 * que os substitui no relatório: em português e em inglês.
 */
const TERMS: [screen: [RegExp, string], other: [RegExp, string]][] = [
  [[/^Seus dados$/, 'Dados observados'], [/^Your data$/, 'Observed data']],
  [[/^Dados embaralhados/, 'Dados aleatórios'], [/^Shuffled data/, 'Random data']],
  [[/^Os casos nas duas primeiras funções.*/, 'Escores dos casos nas duas primeiras funções discriminantes, por grupo'], [/^The cases on the first two functions.*/, 'Case scores on the first two discriminant functions, by group']],
  [[/^cor do círculo: /, 'cor do nó: '], [/^circle colou?r: /, 'node color: ']],
  [[/^Pergunta \(1 = /, 'Item (1 = '], [/^Question \(1 = /, 'Item (1 = ']],
  [[/^Respostas( de .+ a .+)?, pergunta por pergunta$/, 'Distribuição das respostas$1 por variável'], [/^Answers( from .+ to .+)?, question by question$/, 'Distribution of the responses$1 by variable']],
  [[/^% de quem respondeu$/, '% das respostas válidas'], [/^% of those who answered$/, '% of valid responses']],
  [[/^(.+), se mudasse como os outros$/, '$1, trajetória esperada'], [/^(.+), had it changed like the others$/, '$1, expected trajectory']],
  [[/^Sorteio$/, 'Referência (AUC = 0,50)'], [/^Drawing lots$/, 'Reference (AUC = 0.50)']],
  [[/^Sem o acontecimento$/, 'Proporção sem o evento'], [/^Without the event$/, 'Proportion without the event']],
  [[/^Média dos dois$/, 'Média das duas medidas'], [/^Mean of the two$/, 'Mean of the two measures']],
  [[/^Distância do centro/, 'Distância da média conjunta das duas medidas'], [/^Distance from the centre/, 'Distance from the joint mean of the two measures']],
  [[/^(CONJUNTO|Efeito do conjunto)$/, 'Efeito combinado'], [/^(WHOLE|Effect of the whole)$/, 'Combined effect']],
]

/** O termo técnico de um rótulo da tela; os demais textos, como os nomes das variáveis, ficam como estão. */
export function formal(text: string, lang: Lang): string {
  for (const pair of TERMS) {
    const [screen, term] = pair[lang === 'pt' ? 0 : 1]
    if (screen.test(text)) return text.replace(screen, term)
  }
  return text
}
