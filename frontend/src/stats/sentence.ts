import type { T } from '../i18n.ts'
import { brief } from '../report/brief.ts'
import type { DataAnalysisId } from './compute.ts'
import type { DataOptions } from './types.ts'

/** O pedido em uma frase, para a pessoa conferir se cada coluna está no lugar certo. Vazio enquanto falta escolher. */
export function sentence(id: DataAnalysisId, o: DataOptions, t: T): string {
  const own = (key: string): string[] => o.roles[key] ?? []
  const q = (key: string): string => {
    const v = own(key).map((x) => brief(x, 40))
    return v.length > 4 ? t(`${v.slice(0, 3).join(', ')} e mais ${v.length - 3}`, `${v.slice(0, 3).join(', ')} and ${v.length - 3} more`) : v.length > 1 ? `${v.slice(0, -1).join(', ')} ${t('e', 'and')} ${v.at(-1)}` : (v[0] ?? '')
  }
  const has = (key: string) => own(key).length > 0
  const n = (key: string) => own(key).length
  const less = (key: string) => (has(key) ? t(`, descontando o efeito de ${q(key)}`, `, discounting the effect of ${q(key)}`) : '')
  switch (id) {
    case 'describe': return t(`como as respostas de ${q('columns')} se distribuem${has('group') ? `, em cada grupo de ${q('group')}` : ''}.`, `how the answers of ${q('columns')} are distributed${has('group') ? `, in each group of ${q('group')}` : ''}.`)
    case 'inspect': return t(`se há valores estranhos ou respostas em branco demais em ${q('columns')}.`, `whether there are odd values or too many blank answers in ${q('columns')}.`)
    case 'careless': return t(`se alguém respondeu sem ler, olhando ${n('items')} perguntas.`, `whether someone answered without reading, looking at ${n('items')} questions.`)
    case 'reliability': return t(`se ${q('items')} combinam a ponto de virar uma nota só.`, `whether ${q('items')} fit together enough to become a single score.`)
    case 'factor': return t(`quantos assuntos há por trás de ${n('items')} perguntas, e quais andam juntas.`, `how many subjects lie behind ${n('items')} questions, and which go together.`)
    case 'items': return t(`o quanto cada uma das ${n('items')} perguntas separa bem as pessoas.`, `how well each of the ${n('items')} questions separates people.`)
    case 'dif': return t(`se as ${n('items')} perguntas funcionam igual em todos os grupos de ${q('group')}.`, `whether the ${n('items')} questions work the same in all groups of ${q('group')}.`)
    case 'compare': return t(`se ${q('outcomes')} ${n('outcomes') > 1 ? 'mudam' : 'muda'} de um grupo de ${q('group')} para outro${has('second') ? `, levando em conta também ${q('second')}` : ''}${less('covariates')}.`, `whether ${q('outcomes')} ${n('outcomes') > 1 ? 'change' : 'changes'} from one group of ${q('group')} to another${has('second') ? `, also taking ${q('second')} into account` : ''}${less('covariates')}.`)
    case 'reference': return t(`se ${q('columns')} ${n('columns') > 1 ? 'são diferentes' : 'é diferente'} de um valor que você já conhece.`, `whether ${q('columns')} ${n('columns') > 1 ? 'differ' : 'differs'} from a value you already know.`)
    case 'crosstab': return t(`se as respostas de ${q('column')} mudam conforme ${q('row')}.`, `whether the answers of ${q('column')} change according to ${q('row')}.`)
    case 'change': return t(`se as mesmas pessoas trocaram de resposta entre ${q('before')} e ${q('after')}.`, `whether the same people changed their answer between ${q('before')} and ${q('after')}.`)
    case 'loglinear': return t(`como ${q('items')} se ligam entre si.`, `how ${q('items')} are linked to each other.`)
    case 'discriminant': return t(`se dá para saber o grupo de ${q('group')} de uma pessoa olhando ${q('predictors')}.`, `whether the ${q('group')} group of a person can be told from ${q('predictors')}.`)
    case 'types': return t(`se existem tipos de pessoas com respostas parecidas em ${q('items')}.`, `whether there are types of people with similar answers in ${q('items')}.`)
    case 'clusters': return t(`quais casos se parecem em ${q('items')}.`, `which cases are alike in ${q('items')}.`)
    case 'rules': return t(`que perguntas sobre ${q('predictors')} levam a cada resultado de ${q('outcome')}.`, `which questions about ${q('predictors')} lead to each result of ${q('outcome')}.`)
    case 'neural': return t(`o quanto ${q('predictors')} conseguem prever ${q('outcome')}.`, `how well ${q('predictors')} can predict ${q('outcome')}.`)
    case 'causal': return t(`se ${q('treatment')} fez diferença em ${q('outcome')}, comparando pessoas parecidas em ${q('covariates')}.`, `whether ${q('treatment')} made a difference in ${q('outcome')}, comparing people alike in ${q('covariates')}.`)
    case 'multilevel': return t(`o quanto ${q('group')} pesa em ${q('outcome')}${has('predictors') ? `, e o que ${q('predictors')} explicam` : ''}.`, `how much ${q('group')} weighs on ${q('outcome')}${has('predictors') ? `, and what ${q('predictors')} explain` : ''}.`)
    case 'network': return t(`quais das ${n('items')} perguntas estão mais ligadas umas às outras.`, `which of the ${n('items')} questions are most linked to each other.`)
    case 'networks': return t(`se as ligações entre as ${n('items')} perguntas são diferentes nos dois grupos de ${q('group')}.`, `whether the links between the ${n('items')} questions differ in the two groups of ${q('group')}.`)
    case 'relate': return n('columns') === 2 ? t(`se, quando ${own('columns')[0]} sobe, ${own('columns')[1]} sobe ou desce junto${less('controls')}.`, `whether, when ${own('columns')[0]} goes up, ${own('columns')[1]} goes up or down with it${less('controls')}.`) : t(`quais destas colunas sobem ou descem juntas: ${q('columns')}${less('controls')}.`, `which of these columns go up or down together: ${q('columns')}${less('controls')}.`)
    case 'regression': return t(`o quanto ${q('predictors')} ${n('predictors') > 1 ? 'explicam' : 'explica'} ${q('outcome')}${less('controls')}.`, `how much ${q('predictors')} ${n('predictors') > 1 ? 'explain' : 'explains'} ${q('outcome')}${less('controls')}.`)
    case 'survey': {
      const by = [has('weight') && t(`o peso de ${q('weight')}`, `the weight of ${q('weight')}`), has('strata') && t(`os estratos de ${q('strata')}`, `the strata of ${q('strata')}`), has('cluster') && t(`os conglomerados de ${q('cluster')}`, `the clusters of ${q('cluster')}`)].filter((v): v is string => !!v)
      const plan = by.length ? t(`, com ${by.length > 1 ? `${by.slice(0, -1).join(', ')} e ${by.at(-1)}` : by[0]}`, `, with ${by.length > 1 ? `${by.slice(0, -1).join(', ')} and ${by.at(-1)}` : by[0]}`) : ''
      return o.ask === 'model' ? t(`o quanto ${q('predictors')} ${n('predictors') > 1 ? 'explicam' : 'explica'} ${q('outcome')} na população${plan}.`, `how much ${q('predictors')} ${n('predictors') > 1 ? 'explain' : 'explains'} ${q('outcome')} in the population${plan}.`)
        : t(`como ${q('outcome')} é na população${has('group') ? `, em cada grupo de ${q('group')}` : ''}${plan}.`, `what ${q('outcome')} is like in the population${has('group') ? `, in each group of ${q('group')}` : ''}${plan}.`)
    }
    case 'special': {
      const more = n('predictors') > 1
      const y = q('outcome')
      switch (o.method) {
        case 'dynamic': return t(`o quanto ${q('predictors')} ${more ? 'mudam' : 'muda'} ${y} em ${q('group')} a cada ${q('moment')}, sabendo que o valor anterior pesa no seguinte.`, `how much ${q('predictors')} ${more ? 'change' : 'changes'} ${y} in ${q('group')} at each ${q('moment')}, knowing that the previous value weighs on the next.`)
        case 'mixed': return t(`o quanto ${q('predictors')} ${more ? 'mudam' : 'muda'} ${y}, sabendo que cada ${q('group')} tem o seu ponto de partida.`, `how much ${q('predictors')} ${more ? 'change' : 'changes'} ${y}, knowing that each ${q('group')} has its own starting point.`)
        case 'matched': return t(`por que, entre os casos do mesmo ${q('group')}, ${y} muda com ${q('predictors')}.`, `why, among the cases of the same ${q('group')}, ${y} changes with ${q('predictors')}.`)
        case 'share': return t(`quantos pontos percentuais ${q('predictors')} ${more ? 'mudam' : 'muda'} em ${y}.`, `by how many percentage points ${q('predictors')} ${more ? 'change' : 'changes'} ${y}.`)
        case 'zeros': return t(`o que explica ${y} com ${q('predictors')}, separando quem nunca teria nenhum${has('always') ? ` por causa de ${q('always')}` : ''}.`, `what explains ${y} with ${q('predictors')}, separating those who would never have any${has('always') ? ` because of ${q('always')}` : ''}.`)
        case 'positive': return t(`em quantos por cento ${q('predictors')} ${more ? 'mudam' : 'muda'} ${y}.`, `by what percentage ${q('predictors')} ${more ? 'change' : 'changes'} ${y}.`)
        case 'cutoff': return t(`se ${has('treated') ? `receber ${q('treated')} muda ${y}` : `${y} salta`} quando ${q('running')} passa de ${String(o.cut ?? 0)}.`, `whether ${has('treated') ? `receiving ${q('treated')} changes ${y}` : `${y} jumps`} when ${q('running')} goes past ${String(o.cut ?? 0)}.`)
        case 'instrument': return t(`se ${q('endogenous')} muda mesmo ${y}, olhando só a parte que vem de ${q('instruments')}${less('controls')}.`, `whether ${q('endogenous')} really changes ${y}, looking only at the part that comes from ${q('instruments')}${less('controls')}.`)
        case 'panel': return t(`se, quando ${q('predictors')} ${more ? 'mudam' : 'muda'} em ${q('group')}, ${y} muda junto${has('time') ? `, descontando o que mudou para todos em ${q('time')}` : ''}.`, `whether, when ${q('predictors')} ${more ? 'change' : 'changes'} within ${q('group')}, ${y} changes along${has('time') ? `, discounting what changed for everyone in ${q('time')}` : ''}.`)
        case 'cluster': return t(`o quanto ${q('predictors')} ${more ? 'explicam' : 'explica'} ${y}, sabendo que os casos com a mesma resposta em ${q('group')} se parecem.`, `how much ${q('predictors')} ${more ? 'explain' : 'explains'} ${y}, knowing that cases in the same ${q('group')} are alike.`)
        case 'selection': return t(`o quanto ${q('predictors')} ${more ? 'explicam' : 'explica'} ${y}, corrigindo por quem tem esse resultado, que depende também de ${q('select')}.`, `how much ${q('predictors')} ${more ? 'explain' : 'explains'} ${y}, correcting for who has that outcome, which also depends on ${q('select')}.`)
        case 'binary': return t(`quantos pontos percentuais ${q('predictors')} ${more ? 'mudam' : 'muda'} na probabilidade de ${y}.`, `by how many percentage points ${q('predictors')} ${more ? 'change' : 'changes'} the probability of ${y}.`)
        case 'quantile': return t(`o quanto ${q('predictors')} ${more ? 'mudam' : 'muda'} ${y} em quem está no meio e em quem está nas pontas.`, `how much ${q('predictors')} ${more ? 'change' : 'changes'} ${y} for those in the middle and at the ends.`)
        default: return t(`o quanto ${q('predictors')} ${more ? 'explicam' : 'explica'} ${y}, levando em conta quem parou no limite.`, `how much ${q('predictors')} ${more ? 'explain' : 'explains'} ${y}, taking into account those stuck at the limit.`)
      }
    }
    case 'process': return has('mediators') || has('moderator') ? t(`se ${q('predictor')} afeta ${q('outcome')}${has('mediators') ? ` passando por ${q('mediators')}` : ''}${has('moderator') ? `${has('mediators') ? ', e' : ''} se isso muda conforme ${q('moderator')}` : ''}${less('controls')}.`, `whether ${q('predictor')} affects ${q('outcome')}${has('mediators') ? ` through ${q('mediators')}` : ''}${has('moderator') ? `${has('mediators') ? ', and' : ''} whether this changes according to ${q('moderator')}` : ''}${less('controls')}.`) : ''
    case 'canonical': return t(`se o conjunto ${q('first')} anda junto com o conjunto ${q('second')}.`, `whether the set ${q('first')} goes together with the set ${q('second')}.`)
    case 'surface': return t(`se ${q('outcome')} depende de ${q('first')} e ${q('second')} combinarem${less('covariates')}.`, `whether ${q('outcome')} depends on ${q('first')} and ${q('second')} matching${less('covariates')}.`)
    case 'dyads': return t(`se ${q('predictorA')} e ${q('predictorB')} de cada pessoa da dupla afetam o resultado dela e o da outra (${q('outcomeA')} e ${q('outcomeB')}).`, `whether ${q('predictorA')} and ${q('predictorB')} of each person in the pair affect their own result and the other’s (${q('outcomeA')} and ${q('outcomeB')}).`)
    case 'repeated': return t(`se as mesmas pessoas mudaram de ${own('measures')[0]} até ${own('measures').at(-1)}${has('group') ? `, e se a mudança é diferente em cada grupo de ${q('group')}` : ''}.`, `whether the same people changed from ${own('measures')[0]} to ${own('measures').at(-1)}${has('group') ? `, and whether the change differs in each group of ${q('group')}` : ''}.`)
    case 'did': return t(`se quem participou (${q('treatment')}) mudou mais que os outros, de ${q('before')} para ${q('after')}${less('covariates')}.`, `whether those who took part (${q('treatment')}) changed more than the others, from ${q('before')} to ${q('after')}${less('covariates')}.`)
    case 'growth': return t(`como cada pessoa muda de ${own('waves')[0]} até ${own('waves').at(-1)}${has('covariates') ? `, e se ${q('covariates')} explicam a mudança` : ''}.`, `how each person changes from ${own('waves')[0]} to ${own('waves').at(-1)}${has('covariates') ? `, and whether ${q('covariates')} explain the change` : ''}.`)
    case 'panel': return t(`o que vem antes: ${q('x')} ou ${q('y')}.`, `what comes first: ${q('x')} or ${q('y')}.`)
    case 'stability': return t(`se as perguntas do momento 1 (${q('first')}) medem o mesmo no momento 2 (${q('second')})${has('third') ? ' e nos seguintes' : ''}.`, `whether the questions at time 1 (${q('first')}) measure the same at time 2 (${q('second')})${has('third') ? ' and the following ones' : ''}.`)
    case 'series': return o.model === 'var' ? t(`se o passado de uma destas séries ajuda a prever as outras: ${q('value')} e ${q('others')}.`, `whether the past of one of these series helps predict the others: ${q('value')} and ${q('others')}.`) : o.model === 'garch' ? t(`se ${q('value')} tem épocas calmas e agitadas, e quanto elas duram.`, `whether ${q('value')} has calm and turbulent periods, and how long they last.`) : t(`como ${q('value')} se move no tempo e o que esperar dos próximos momentos.`, `how ${q('value')} moves over time and what to expect next.`)
    case 'survival': return t(`quanto tempo (${q('time')}) leva até acontecer o que está em ${q('event')}${has('group') ? `, e se isso muda conforme ${q('group')}` : ''}${less('covariates')}.`, `how long (${q('time')}) it takes until what is in ${q('event')} happens${has('group') ? `, and whether this changes according to ${q('group')}` : ''}${less('covariates')}.`)
    case 'agreement': return t(`se ${q('raters')} deram a mesma avaliação aos mesmos casos.`, `whether ${q('raters')} gave the same rating to the same cases.`)
    case 'roc': return t(`a partir de que valor ${q('tests')} ${n('tests') > 1 ? 'apontam' : 'aponta'} a resposta de ${q('outcome')}.`, `from what value ${q('tests')} ${n('tests') > 1 ? 'point' : 'points'} to the answer of ${q('outcome')}.`)
    case 'meta': return t(`o que os estudos${has('study') ? ` de ${q('study')}` : ''} dizem juntos, com o resultado em ${q('effect')} e a precisão em ${q('precision')}.`, `what the studies${has('study') ? ` in ${q('study')}` : ''} say together, with the result in ${q('effect')} and the precision in ${q('precision')}.`)
    case 'risk': return t(`se ${q('event')} acontece mais em um dos dois grupos de ${q('exposure')}${has('strata') ? `, comparando dentro de cada ${q('strata')}` : ''}${has('time') ? `, contando o tempo de ${q('time')}` : ''}.`, `whether ${q('event')} happens more in one of the two groups of ${q('exposure')}${has('strata') ? `, comparing within each ${q('strata')}` : ''}${has('time') ? `, counting the time in ${q('time')}` : ''}.`)
    case 'lasso': return t(`quais destas ${n('predictors')} variáveis valem a pena para explicar ${q('outcome')}: ${q('predictors')}.`, `which of these ${n('predictors')} variables are worth it to explain ${q('outcome')}: ${q('predictors')}.`)
    case 'forest': return t(`o quanto ${q('predictors')} conseguem prever ${q('outcome')}, e quanto cada uma pesa.`, `how well ${q('predictors')} can predict ${q('outcome')}, and how much each one weighs.`)
    case 'mapping': return o.map === 'cases' ? t(`quais casos${has('label') ? ` de ${q('label')}` : ''} ficam perto uns dos outros em ${q('numbers')}.`, `which cases${has('label') ? ` of ${q('label')}` : ''} are close to each other in ${q('numbers')}.`) : t(`que respostas de ${q(o.map === 'pair' ? 'pair' : 'items')} costumam vir juntas.`, `which answers to ${q(o.map === 'pair' ? 'pair' : 'items')} tend to come together.`)
    case 'arrows': return t(`que variável depende de qual, entre ${q('items')}${has('first') ? `, com ${q('first')} antes de todas` : ''}${has('last') ? `${has('first') ? ' e' : ', com'} ${q('last')} depois` : ''}.`, `which variable depends on which, among ${q('items')}${has('first') ? `, with ${q('first')} before all` : ''}${has('last') ? `${has('first') ? ' and' : ', with'} ${q('last')} after` : ''}.`)
    case 'waves': return t(`se ${q('outcome')} mudou em cada ${q('unit')} depois da entrada em ${q('start')}, ao longo de ${q('time')}.`, `whether ${q('outcome')} changed in each ${q('unit')} after the entry in ${q('start')}, over ${q('time')}.`)
    case 'synthetic': return t(`se ${q('outcome')} mudou em ${String(o.place || `um ${q('unit')}`)}${o.since ? ` a partir de ${String(o.since)}` : ''}, comparando com uma mistura dos outros ao longo de ${q('time')}.`, `whether ${q('outcome')} changed in ${String(o.place || `one ${q('unit')}`)}${o.since ? ` from ${String(o.since)} on` : ''}, compared with a mixture of the others over ${q('time')}.`)
    // O gráfico já aparece na janela.
    case 'chart': return ''
  }
}
