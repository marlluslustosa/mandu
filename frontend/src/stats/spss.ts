import type { T } from '../i18n.ts'
import type { Clusters } from './clusters.ts'
import type { Survival } from './clinic.ts'
import type { Compare } from './compare.ts'
import type { Describe } from './describe.ts'
import type { Regression } from './regression.ts'

/** Por que o número daqui pode não ser o do SPSS, e o que fazer para comparar. Só o que vale para este resultado. */
export function spssNotes(id: string, value: unknown, t: T): string[] {
  /** No SPSS, a categoria de comparação é a última; aqui, a primeira. */
  const reference = (terms: { level?: string }[], ratio: string, ratioEn: string) => (terms.some((x) => x.level)
    ? [t(`O grupo de comparação aqui é o primeiro. No SPSS, uma variável marcada como categórica costuma usar o último. Com dois grupos, divida 1 pela ${ratio} do SPSS para comparar, ou escolha “Primeiro” em Categórico.`, `The comparison group here is the first one. In SPSS, a variable marked as categorical usually uses the last one. With two groups, divide 1 by the ${ratioEn} from SPSS to compare, or choose “First” under Categorical.`)] : [])
  switch (id) {
    case 'survival': {
      const r = value as Survival
      return [
        ...(r.cox ? [
          r.cox.ties === 'breslow' ? t('A regressão de Cox usou Breslow para os empates no tempo, o método do SPSS.', 'The Cox regression used Breslow for ties in time, the SPSS method.')
            : t('Quando várias pessoas passam pelo acontecimento no mesmo tempo, a regressão de Cox usa aqui o ajuste de Efron, mais preciso, e o SPSS usa o de Breslow. Para comparar, escolha Breslow em Mudar as escolhas, Mais opções.', 'When several people go through the event at the same time, the Cox regression here uses the Efron adjustment, which is more precise, and SPSS uses Breslow. To compare, choose Breslow under Change the choices, More options.'),
          ...reference(r.cox.terms, 'razão de risco', 'hazard ratio'),
        ] : []),
        t('A faixa de 95% do tempo mediano sai da curva; o SPSS a calcula pelo erro-padrão da mediana. O tempo mediano é o mesmo, mas a faixa muda.', 'The 95% range of the median time comes from the curve; SPSS calculates it from the standard error of the median. The median time is the same, but the range changes.'),
      ]
    }
    case 'regression': {
      const r = value as Regression
      return r.family === 'linear' ? [] : reference(r.equations.flatMap((e) => e.terms), 'razão', 'ratio')
    }
    case 'compare': {
      const r = value as Compare
      if (r.second || r.covariates.length) return []
      const two = r.outcomes[0]?.groups.length === 2
      return [two
        ? t('O teste t daqui é o de Welch. No SPSS, ele está na linha “Variâncias iguais não assumidas”.', 'The t-test here is Welch’s. In SPSS, it is in the row “Equal variances not assumed”.')
        : t('A ANOVA daqui é a de Welch, que aceita grupos com variações diferentes. A tabela principal do SPSS supõe variações iguais. Para comparar, marque Welch nas opções da ANOVA de um fator do SPSS.', 'The ANOVA here is Welch’s, which accepts groups with different variances. The main SPSS table assumes equal variances. To compare, check Welch in the options of the SPSS one-way ANOVA.'),
      ...(two ? [t('O Mann-Whitney daqui tem a correção de continuidade, e o do SPSS não: o valor-p muda pouco.', 'The Mann-Whitney test here has the continuity correction, and the SPSS one does not: the p-value changes little.')] : [])]
    }
    case 'describe':
      return (value as Describe).columns.some((c) => c.whole.summary) ? [t('Assimetria e curtose: o SPSS aplica uma correção pelo tamanho da amostra. A diferença só aparece em amostras pequenas.', 'Skewness and kurtosis: SPSS applies a correction for the sample size. The difference only shows in small samples.')] : []
    case 'factor':
      return [t('O SPSS começa com componentes principais, que dão cargas maiores. Aqui a extração é por resíduos mínimos. Para comparar, escolha no SPSS “Mínimos quadrados não ponderados”, com a mesma rotação e o mesmo número de fatores.', 'SPSS starts with principal components, which give higher loadings. Here the extraction is by minimum residuals. To compare, choose “Unweighted least squares” in SPSS, with the same rotation and the same number of factors.')]
    case 'clusters':
      return (value as Clusters).standard ? [t('Aqui as colunas são padronizadas antes. O SPSS agrupa os números como estão: nele, salve os escores padronizados antes de comparar.', 'Here the columns are standardized first. SPSS groups the numbers as they are: there, save the standardized scores before comparing.')] : []
    default: return []
  }
}
