import { onlyName, scopeInText } from '../stats/scope.ts'
import { analysisIds, sectionOf, type AnalysisId } from '../analyses/compute.ts'
import type { Cover, Study } from '../audit/log.ts'
import { quote } from '../audit/phrases.ts'
import type { Lang } from '../i18n.ts'
import { buildReport } from '../report/build.ts'
import { reportFacts } from '../report/facts.ts'
import { references, sortRefs, withoutLoneLetters } from '../report/references.ts'
import type { Section } from '../report/types.ts'
import type { Results } from '../state/analysis.ts'
import type { Project } from '../state/project.ts'
import type { DataAnalysisId, DataRun } from '../stats/compute.ts'
import { dataReport } from '../stats/index.ts'
import { flat, marked, plain, type Doc, type Rich } from './blocks.ts'
import { acronyms, writer } from './build.ts'
import { coded } from './codes.ts'
import { guide } from './guide.ts'
import { TOOL } from './tool.ts'
import { ipma, titles, writers, type Subject } from './academic/index.ts'
import { preparation, withUsedPreparation } from './academic/prepared.ts'
import { makeKit } from './academic/kit.ts'
import type { Writer } from './academic/writer.ts'
import { plsText, type Check, type Grade } from './academic/pls.ts'

export interface AnalysisInput {
  project: Project
  results: Results
  cover: Cover
  lang: Lang
  now: Date
}

/**
 * O relatório de um estatístico, por regras. Não usa inteligência artificial:
 * cada frase pronta é escolhida pelos números dos mesmos resultados da tela, por
 * isso o texto e a tabela não se contradizem. Os nomes entram como a pessoa os
 * deu; o que eles significam fica para a teoria.
 */
export function buildAnalysis({ cover, lang, now, ...given }: AnalysisInput): Doc {
  const { project, results, codes } = coded(withUsedPreparation(given.project, given.results), given.results)
  const w = writer({ project, lang, now })
  const { t, n } = w
  const k = makeKit(w, lang, t)
  const { say, see, h1, h2, list, s, body } = k
  const { dataset, settings } = project
  const model = project.models.find((m) => m.id === project.activeModel)!
  const { estimate: e, input, bootstrap: b } = results
  const study: Study = cover.study ?? {}
  const pls = !!e && !!input && !!dataset
  /** Pesos que não vêm do algoritmo PLS. */
  const foreign = ['gsca', 'pca', 'sum'].includes(settings.estimation)
  const own = pls ? buildReport({ model, facts: reportFacts(model, dataset, input), settings, results, lang }) : { sections: [], missing: [] }
  const free = dataReport(project.dataRuns ?? [], dataset, t)
  /** Parágrafo do parecer, que se repete no resumo. */
  let opinion: { text: Rich } | null = null

  // ------------------------------------------------------------------ 1 Os dados
  const closed = (v: string) => v.trim().replace(/\.$/, '')
  h1('dados', t('Dados e método', 'Data and method'))
  // Só o que foi calculado: sem teste de relação entre variáveis, não há associação a ressalvar.
  const relating = pls || (project.dataRuns ?? []).some((run) => !['describe', 'chart', 'inspect', 'careless', 'reliability', 'factor', 'items', 'agreement'].includes(run.id))
  say(
    study.goal ? t(`Objetivo da análise, conforme informado pelo responsável: ${closed(study.goal)}.`, `Aim of the analysis, as provided by the person in charge: ${closed(study.goal)}.`) : '',
    t('Este relatório apresenta os procedimentos estatísticos adotados, os resultados obtidos e as conclusões que eles permitem.', 'This report presents the statistical procedures adopted, the results obtained and the conclusions they allow.'),
    relating
      ? t('As variáveis são designadas pelos nomes do arquivo de dados ou do modelo; o seu significado e a justificativa das relações examinadas provêm do referencial teórico do estudo.', 'The variables are designated by the names in the data file or in the model; their meaning and the justification of the relationships examined come from the theoretical framework of the study.')
      : t('As variáveis são designadas pelos nomes do arquivo de dados; o seu significado provém do referencial teórico do estudo.', 'The variables are designated by the names in the data file; their meaning comes from the theoretical framework of the study.'),
  )
  if (dataset) {
    h2('amostra', t('Dados e amostra', 'Data and sample'))
    say(
      study.who ? t(`Participantes, conforme informado: ${closed(study.who)}.`, `Participants, as provided: ${closed(study.who)}.`) : '',
      study.how ? t(`Coleta dos dados, conforme informado: ${closed(study.how)}.`, `Data collection, as provided: ${closed(study.how)}.`) : '',
      dataset.matrix
        ? t(`Os dados ${quote(dataset.name)} foram gerados a partir de uma matriz de correlações: os casos são fictícios e reproduzem as correlações da matriz.`, `The data ${quote(dataset.name)} were generated from a correlation matrix: the cases are fictitious and reproduce the correlations in the matrix.`)
        : t(`A base de dados ${quote(dataset.name)} contém ${k.count(dataset.rows, 'caso', 'casos')} e ${k.count(dataset.columns.length, 'variável', 'variáveis')}.`, `The data set ${quote(dataset.name)} contains ${k.count(dataset.rows, 'case', 'cases')} and ${k.count(dataset.columns.length, 'variable', 'variables')}.`),
      codes.length ? t(`As variáveis cujo nome na base é o enunciado completo da pergunta são designadas por códigos, que indicam a posição da coluna (${see('codigos')}).`, `The variables whose name in the data set is the full wording of the question are designated by codes, which indicate the position of the column (${see('codigos')}).`) : '',
    )
    say(...preparation(k, dataset))
    if (codes.length) k.tab('codigos', t('Códigos das variáveis', 'Codes of the variables'), t('Código', 'Code'), [t('Nome na base de dados', 'Name in the data set')], codes)
  }
  if (!e && free.sections.length) say(t(`As análises foram realizadas no ${TOOL.name}, versão ${TOOL.version} (${TOOL.call}, ${TOOL.year}). Adotou-se o nível de significância de 5%, salvo indicação em contrário. O valor-p é a probabilidade de se obter, sob a hipótese nula, uma estatística ao menos tão extrema quanto a observada; a hipótese nula é rejeitada quando ele é inferior ao nível de significância. Os intervalos de confiança (IC) são de 95%.`,
    `The analyses were performed in ${TOOL.name}, version ${TOOL.version} (${TOOL.call}, ${TOOL.year}). A significance level of 5% was adopted, unless otherwise stated. The p-value is the probability of obtaining, under the null hypothesis, a statistic at least as extreme as the one observed; the null hypothesis is rejected when it is below the significance level. The confidence intervals (CI) are 95% intervals.`))

  let checks: Check[] = []
  let closing: string[] = []
  const seen = new Set<string>()
  /** Uma análise: objetivo, método, resultados e o que ela não permite afirmar. */
  const write = (id: DataAnalysisId | AnalysisId, key: string, value: unknown, section: Section, about: Omit<Subject, 'key' | 'section' | 'first'>, name = '', scope: string[] = []) => {
    const first = !seen.has(id)
    seen.add(id)
    const g = guide[id]
    const writeOne = writers[id] as Writer<unknown>
    h2(`parte-${key}`, `${t(...titles[id])}${name ? `: ${name}` : ''}`)
    if (first) say(k.quoteFrom(t(...g.ask)))
    if (scope.length) say(...scope)
    writeOne(k, value, { ...about, key, section, first })
    if (first) say(k.quoteFrom(t(...g.limit)))
  }
  if (pls) {
    ;({ checks, closing } = plsText({ k, project, dataset, results, e, input, study, cover, sections: own.sections, foreign }))
    const more = analysisIds.flatMap((id) => {
      const value = results.analyses?.[id]
      const section = own.sections.find((x) => x.id === sectionOf[id] || x.id.startsWith(`${sectionOf[id]}-`))
      return value && section ? [{ id, value, section }] : []
    })
    const map = own.sections.find((x) => x.id === 'ipma')
    if (more.length || map) h1('complementares', t('Análises complementares', 'Additional analyses'))
    const about = { L: (id: string) => input.label[id] ?? id, spec: input.spec, alpha: b?.alpha ?? 0.05 }
    if (map) {
      h2('parte-ipma', t('Mapa de importância e desempenho', 'Importance-performance map'))
      say(t('O mapa de importância e desempenho (IPMA) confronta, para cada constructo endógeno, o efeito total dos seus antecedentes (importância) com a média dos escores destes em escala de 0 a 100 (desempenho) @. A importância expressa a variação esperada do constructo endógeno, em pontos, para cada ponto de aumento do antecedente.', 'The importance-performance map analysis (IPMA) contrasts, for each endogenous construct, the total effect of its antecedents (importance) with the mean of their scores on a 0 to 100 scale (performance) @. Importance expresses the expected change in the endogenous construct, in points, for each one-point increase in the antecedent.').replace('@', k.ref('ringle2016')))
      ipma(k, e!, { ...about, key: 'ipma', section: map, first: true })
    }
    more.forEach(({ id, value, section }) => write(id, id, value, section, about))
  } else if (model.constructs.length)
    say(t('O projeto contém um modelo estrutural ainda não estimado. Este relatório restringe-se às análises realizadas diretamente sobre os dados.', 'The project contains a structural model that has not yet been estimated. This report is restricted to the analyses performed directly on the data.'))

  // ------------------------------------------------- análises feitas só com os dados
  if (free.sections.length) {
    h1('outras', e ? t('Análises adicionais dos dados', 'Further analyses of the data') : t('Resultados', 'Results'))
    const runs = project.dataRuns ?? []
    const times = (id: string) => runs.filter((r) => r.id === id).length
    /** Com a mesma análise feita mais de uma vez, o título diz de que variável se trata. */
    const used = new Map<string, number>()
    const named = (run: DataRun) => {
      const who = onlyName(run.options)
      const alike = runs.filter((r) => r.id === run.id && onlyName(r.options) === who).length
      if (times(run.id) < 2 || (who && alike < 2)) return who
      const { roles } = run.options
      const some = (v: string[]) => (v.length <= 3 ? list(v) : t(`${v[0]} e outras ${n(v.length - 1)}`, `${v[0]} and ${n(v.length - 1)} others`))
      const pick = (keys: string[]) => keys.map((r) => roles[r]).find((v) => v?.length)
      const main = pick(['outcome', 'outcomes', 'value', 'time', 'effect', 'after', 'outcomeA', 'column', 'items']) ?? Object.values(roles).find((v) => v?.length) ?? []
      const other = pick(['group', 'treatment', 'row', 'predictors', 'predictorA']) ?? [...(roles.first ?? []), ...(roles.second ?? [])]
      // No painel, as duas variáveis têm o mesmo papel; nas demais, uma é examinada segundo a outra.
      const text = run.id === 'change' ? list([...roles.before, ...roles.after]) : run.id === 'panel' ? `${some(roles.x)}; ${some(roles.y)}` : other.length && other !== main ? t(`${some(main)} segundo ${some(other)}`, `${some(main)} by ${some(other)}`) : some(main)
      const whole = [text, who].filter(Boolean).join('; ')
      const again = (used.get(`${run.id}:${whole}`) ?? 0) + 1
      used.set(`${run.id}:${whole}`, again)
      return again > 1 ? `${whole} (${again})` : whole
    }
    // Uma análise com várias seções na tela, como a comparação de grupos, é um só texto aqui.
    runs.forEach((run, i) => {
      const [section] = dataReport([run], dataset, t).sections
      if (section) write(run.id as DataAnalysisId, `${run.id}-${i}`, run.value, section, { L: (id) => id, options: run.options, alpha: 0.05 }, named(run), scopeInText(run.options, t))
    })
  }

  // ------------------------------------------------------------------ síntese
  if (checks.length) {
    h1('sintese', t('Síntese e limitações', 'Summary and limitations'))
    h2('avaliacao', t('Avaliação geral do modelo', 'Overall assessment of the model'))
    const grade: Record<Grade, string> = { ok: t('atendido', 'met'), warn: t('atendido com ressalvas', 'met with caveats'), bad: t('não atendido', 'not met'), none: t('não avaliado', 'not assessed'), info: t('informativo', 'informative') }
    const [bad, warn, none] = (['bad', 'warn', 'none'] as const).map((g) => checks.filter((c) => c.grade === g))
    const verdict = bad.length ? 'bad' : !b ? 'none' : warn.length || none.length ? 'warn' : 'ok'
    const what = (v: Check[]) => list(v.map((c) => (/^\p{Lu}\p{Ll}/u.test(c.what) ? c.what.charAt(0).toLowerCase() + c.what.slice(1) : c.what)))
    opinion = say(
      verdict === 'ok' ? t(`O modelo atendeu a todos os critérios avaliados (${see('avaliacao')}), o que sustenta a interpretação dos resultados.`, `The model met all the criteria assessed (${see('avaliacao')}), which supports the interpretation of the results.`)
        : verdict === 'warn' ? t(`O modelo atendeu aos critérios essenciais, com ressalvas (${see('avaliacao')}). Os resultados são interpretáveis, desde que os pontos a seguir sejam relatados.`, `The model met the essential criteria, with caveats (${see('avaliacao')}). The results can be interpreted, provided that the following points are reported.`)
          : verdict === 'none' ? t(`A avaliação do modelo está incompleta (${see('avaliacao')}): a significância das relações não foi testada por bootstrapping, e as hipóteses permanecem sem decisão.`, `The assessment of the model is incomplete (${see('avaliacao')}): the significance of the relationships was not tested by bootstrapping, and the hypotheses remain undecided.`)
            : t(`O modelo, na especificação atual, não atendeu a todos os critérios (${see('avaliacao')}). A interpretação das hipóteses requer cautela até que os critérios não atendidos sejam tratados e o modelo, reestimado.`, `The model, as currently specified, did not meet all the criteria (${see('avaliacao')}). The interpretation of the hypotheses requires caution until the unmet criteria are addressed and the model is re-estimated.`),
      bad.length ? t(`Não atendido: ${what(bad)}.`, `Not met: ${what(bad)}.`) : '',
      warn.length ? t(`Com ressalvas: ${what(warn)}.`, `With caveats: ${what(warn)}.`) : '',
      none.length ? t(`Não avaliado: ${what(none)}.`, `Not assessed: ${what(none)}.`) : '',
    )
    k.show('avaliacao', { corner: t('Etapa', 'Stage'), columns: [t('Critério', 'Criterion'), t('Resultado', 'Result'), t('Situação', 'Status')], rows: checks.map((c) => ({ head: c.step, cells: [{ v: c.what }, { v: c.found }, { v: grade[c.grade], strong: c.grade === 'bad' }] })) }, t('Avaliação do modelo', 'Assessment of the model'))
    if (closing.length) {
      h2('resultados', t('Síntese dos resultados', 'Summary of the results'))
      if (verdict === 'bad') say(t('Os resultados a seguir estão condicionados às limitações apontadas na avaliação geral.', 'The following results are conditional on the limitations noted in the overall assessment.'))
      closing.forEach((x) => say(x))
    }
    h2('limites', t('Limitações', 'Limitations'))
  } else h1('limites', t('Limitações', 'Limitations'))
  say(relating ? t(
    'Os resultados expressam associações estatísticas. Quando os dados são transversais ou não há alocação aleatória, relações na direção inversa e a influência de variáveis não medidas permanecem como explicações alternativas, e a inferência causal não é sustentada.',
    'The results express statistical associations. When the data are cross-sectional or there is no random allocation, relationships in the opposite direction and the influence of unmeasured variables remain alternative explanations, and causal inference is not supported.')
    : t('Os resultados caracterizam as variáveis e as medidas nos casos analisados. Não foram testadas relações entre variáveis de interesse, e nenhuma inferência sobre influência ou causa é sustentada.', 'The results characterize the variables and the measures in the cases analyzed. No relationships between variables of interest were tested, and no inference about influence or cause is supported.'))
  say(t('A generalização depende do processo de amostragem, que os dados por si sós não permitem avaliar.', 'Generalization depends on the sampling process, which cannot be assessed from the data alone.'), relating ? t(
    'A adequação do conteúdo dos indicadores aos conceitos e a coerência das relações com a teoria também devem ser examinadas à luz do referencial do estudo.',
    'The adequacy of the content of the indicators to the concepts and the consistency of the relationships with theory must also be examined in light of the framework of the study.')
    : t('A adequação do conteúdo das variáveis aos conceitos que representam também deve ser examinada à luz do referencial do estudo.', 'The adequacy of the content of the variables to the concepts they represent must also be examined in light of the framework of the study.'))
  const undone = [...own.missing, ...free.missing].filter((m) => m.stale).map((m) => m.title)
  if (undone.length) say(t(`Não constam deste relatório, por se referirem a uma versão anterior dos dados ou do modelo: ${list([...new Set(undone)])}.`, `Not included in this report, because they refer to an earlier version of the data or of the model: ${list([...new Set(undone)])}.`))

  // --------------------------------------------------------------- acabamento
  k.finish()
  h1('citar', t('Como citar a ferramenta', 'How to cite the tool'))
  const access = (url: string) => t(` Disponível em: ${url}. Acesso em: ${w.accessed}.`, ` Available at: ${url}. Accessed on: ${w.accessed}.`)
  const toolRef: Rich = [{ text: `${TOOL.author}. ` }, { text: TOOL.name, bold: true }, { text: `. ${t('Versão', 'Version')} ${TOOL.version}. [S. l.], ${TOOL.year}.${access(TOOL.url)}` }]
  body.push({ kind: 'p', text: plain(t('Em trabalhos que utilizem estes resultados, a referência da ferramenta é a seguinte:', 'In works that use these results, the reference for the tool is as follows:')) }, { kind: 'ref', text: toolRef })
  body.push({ kind: 'heading', level: 1, text: t('Referências', 'References'), id: 'referencias' })
  const entries = sortRefs(w.used).map((k): [string, Rich] => {
    const { full, link } = references[k]
    return [full.replaceAll('**', ''), marked(full + (link && !full.includes('DOI') ? access(link) : ''))]
  })
  for (const [, text] of [...entries, [flat(toolRef), toolRef] as [string, Rich]].sort((a, z) => a[0].localeCompare(z[0], 'pt'))) body.push({ kind: 'ref', text })

  const text = body.map((q) => ('text' in q ? (typeof q.text === 'string' ? q.text : flat(q.text)) : q.kind === 'grid' ? [q.caption, ...q.head, ...q.rows.flat()].join(' ') : '')).join('\n')
  return {
    lang, ...cover, title: cover.report || t('Relatório de análise de dados', 'Data analysis report'), subtitle: pls ? model.name : project.name, year: cover.year || String(now.getFullYear()),
    nature: t(`Relatório de análise de dados gerado com a ferramenta ${TOOL.name}, versão ${TOOL.version}.`, `Data analysis report generated with the tool ${TOOL.name}, version ${TOOL.version}.`),
    abstract: plain([
      dataset ? t(`Este relatório apresenta a análise da base de dados ${quote(dataset.name)}, com ${k.count(dataset.rows, 'caso', 'casos')}.`, `This report presents the analysis of the data set ${quote(dataset.name)}, with ${k.count(dataset.rows, 'case', 'cases')}.`) : '',
      pls ? t(`O modelo ${quote(model.name)} foi estimado por ${foreign ? 'modelagem baseada em componentes' : 'PLS-SEM'}.`, `The model ${quote(model.name)} was estimated by ${foreign ? 'component-based modeling' : 'PLS-SEM'}.`) : '',
      opinion ? flat((opinion as { text: Rich }).text).replace(/ \((Quadro|Tabela|Table) \d+\)/, '') : '',
      free.sections.length ? t(`${e ? 'Inclui ainda' : 'Inclui'} ${free.sections.length} ${s(free.sections.length, 'análise realizada', 'análises realizadas')} diretamente sobre os dados.`, `It ${e ? 'also includes' : 'includes'} ${free.sections.length} ${s(free.sections.length, 'analysis', 'analyses')} performed directly on the data.`) : '',
    ].filter(Boolean).join(' ')),
    keywords: pls ? [t('análise de dados', 'data analysis'), t('modelagem de equações estruturais', 'structural equation modeling'), 'PLS-SEM'] : [t('análise de dados', 'data analysis'), t('estatística', 'statistics')],
    acronyms: acronyms(lang).filter(([k]) => new RegExp(`(^|[^\\p{L}\\p{N}])${k}(?![\\p{L}\\p{N}-])`, 'u').test(text.replaceAll(TOOL.name, ''))),
    body: withoutLoneLetters(k.body.map((x) => (x.kind === 'heading' && x.level === 1 ? { ...x, newPage: true } : x)), w.used),
  }
}
