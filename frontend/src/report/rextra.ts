import { absent, type Nested } from '../analyses/nested.ts'
import { clusterOf, descriptors, membership } from '../analyses/groupings.ts'
import type { ExactFit } from '../analyses/exactFit.ts'
import type { Groups } from '../analyses/groups.ts'
import type { Invariance } from '../analyses/invariance.ts'
import type { Models } from '../analyses/models.ts'
import type { Pos } from '../analyses/pos.ts'
import type { Redundancy } from '../analyses/redundancy.ts'
import { rivalsOf } from '../analyses/rivals.ts'
import { canWeaken, type Simulation } from '../analyses/simulation.ts'
import type { Tree } from '../analyses/tree.ts'
import type { EngineSpec, Prediction } from '../contract/engine.ts'
import { lowerOrder } from '../core/model.ts'
import type { T } from '../i18n.ts'
import { numericColumn, toEngine, type EngineInput } from '../model/toEngine.ts'
import type { Dataset, Model, Settings } from '../model/types.ts'
import { text2r } from '../stats/columns.ts'
import { drawing, rNames, rObjects, safeNames, type Names } from './rnames.ts'

/** De onde saem as colunas que não estão no desenho, como a do grupo, e os outros modelos do projeto. */
export interface Source { dataset: Dataset; model: Model; models: Model[]; settings: Settings }

export const sourceOf = (p: { dataset: Dataset | null; models: Model[]; settings: Settings }, model: Model): Source | undefined => (p.dataset ? { dataset: p.dataset, model, models: p.models, settings: p.settings } : undefined)

const wrap = (v: (string | number)[]) => v.join(', ').replace(/(.{1,90}), /g, '$1,\n    ')
const comment = (s: string) => s.replace(/[\r\n]+/g, ' ')
const quote = (s: string) => text2r(comment(s))
/** Uma coluna escrita no próprio script. Números repetidos em sequência viram rep(), que ocupa menos. */
export function column(values: (number | null)[]): string {
  const runs: [number | null, number][] = []
  for (const v of values) { const last = runs.at(-1); if (last && last[0] === v) last[1]++; else runs.push([v, 1]) }
  const show = (v: number | null) => (v === null ? 'NA' : String(v))
  return 2 * runs.length < values.length
    ? `rep(\n  c(${wrap(runs.map(([v]) => show(v)))}),\n  times = c(${wrap(runs.map(([, n]) => n))})\n)`
    : `c(\n    ${wrap(values.map(show))})`
}

interface Context { spec: EngineSpec; names: Names; r: ReturnType<typeof rObjects>; t: T; source?: Source }
export const contextOf = (input: EngineInput, source: Source | undefined, t: T): Context => ({ spec: input.spec, names: rNames(input), r: rObjects(t), t, source })

/** Um `estimate_pls()` inteiro para qualquer desenho com estes nomes. */
function estimation(x: Context, spec: EngineSpec, data: string, names = x.names): string {
  const d = drawing(spec, names)
  return `estimate_pls(
  ${data},
  constructs(
${d.measures.join(',\n').replace(/^/gm, '  ')}
  ),
  relationships(
${d.paths.join(',\n').replace(/^/gm, '  ')}
  ),
  inner_weights = ${spec.scheme === 'centroid' ? 'path_centroid' : spec.scheme === 'path' ? 'path_weighting' : 'path_factorial'}, missing = mean_replacement, missing_value = NA, maxIt = ${spec.maxIterations}, stopCriterion = ${spec.stopCriterion}
)`
}
/** O desenho sem os termos de moderação, que não têm indicadores próprios. */
const linear = (spec: EngineSpec): EngineSpec => {
  const terms = new Set(spec.interactions.map((i) => i.id))
  return { ...spec, interactions: [], paths: spec.paths.filter(([a]) => !terms.has(a)) }
}
/** Alinha uma coluna de todas as linhas às que ficaram em `dados` depois de tirar as incompletas. */
const kept = (x: Context, name: string) => (x.spec.missing === 'casewise' ? `${name} <- ${name}[as.integer(rownames(${x.r.data}))]\n` : '')

export function predictScript(x: Context, p: Prediction): string {
  const { t, r } = x
  const o = t('predicao', 'prediction')
  return `# PLSpredict (${t('validação cruzada', 'cross-validation')})
set.seed(${p.seed})
${o} <- predict_pls(${r.model}, technique = ${p.technique === 'direct' ? 'predict_DA' : 'predict_EA'}, noFolds = ${p.folds}, reps = ${p.reps}, cores = 1)
print(summary(${o}))
# ${t('Q² de predição de cada item: acima de 0, o modelo prevê melhor do que a média dos casos de treino', 'Q² of prediction of each item: above 0, the model predicts better than the mean of the training cases')}
${t('erro', 'error')} <- ${o}$items$PLS_out_of_sample_residuals
x <- as.matrix(${r.model}$data[, colnames(${t('erro', 'error')})])
set.seed(${p.seed})
${t('media_do_treino', 'training_mean')} <- Reduce("+", lapply(seq_len(${p.reps}), function(i) {
  ${t('ordem', 'order_of')} <- sample(nrow(x)); ${t('parte', 'fold')} <- cut(seq_len(nrow(x)), ${p.folds}, labels = FALSE)
  m <- x; for (k in seq_len(${p.folds})) { ${t('fora', 'out')} <- ${t('ordem', 'order_of')}[${t('parte', 'fold')} == k]; m[${t('fora', 'out')}, ] <- rep(colMeans(x[-${t('fora', 'out')}, , drop = FALSE]), each = length(${t('fora', 'out')})) }
  m
})) / ${p.reps}
print(1 - colSums(${t('erro', 'error')}^2) / colSums((x - ${t('media_do_treino', 'training_mean')})^2))`
}

/** O grupo de cada linha vai no próprio script: a coluna que os separa não está no CSV. */
export function groupsScript(x: Context, g: Groups): string {
  const { t, r, spec } = x
  const [name, both, cmp] = [t('grupo', 'group'), t('juntos', 'both'), t('comparacao', 'comparison')]
  const total = g.samples + g.failed
  const own = !spec.interactions.length && !spec.dimensions
  const measured = own ? '' : estimation(x, spec.dimensions ? lowerOrder(spec) : linear(spec), `${r.data}[${name} > 0, ]`)
  const constructs = [...spec.constructs, ...(spec.dimensions ?? [])].filter((c) => !x.names.construct.has(c.items[0])).map((c) => `"${x.names.construct.get(c.id)}"`).join(', ')
  return `# ${t('Comparação de grupos', 'Group comparison')}: ${comment(g.column)}, ${name} 1 = ${comment(g.a.name)}, ${name} 2 = ${comment(g.b.name)}
${name} <- rep(
  c(${wrap(g.runs.map((v) => v[0]))}),
  times = c(${wrap(g.runs.map((v) => v[1]))})
)
${kept(x, name)}${both} <- rerun(${r.model}, data = ${r.data}[${name} > 0, ])
${cmp} <- estimate_pls_mga(${both}, ${name}[${name} > 0] == 1, nboot = ${total}, seed = ${g.seed})
print(${cmp})

# ${t('Invariância da mensuração (MICOM) e diferença dos caminhos, por permutação (demora alguns minutos)', 'Measurement invariance (MICOM) and difference of the paths, by permutation (takes a few minutes)')}
micom <- local({
  ${t('medida', 'measured')} <- ${own ? both : measured.replace(/\n/g, '\n  ')}
  ${t('ordem', 'order_of')} <- order(${name}[${name} > 0])
  d1 <- ${r.data}[${name} > 0, ][${t('ordem', 'order_of')}, ]
  d2 <- as.data.frame(${t('medida', 'measured')}$data, check.names = FALSE)[${t('ordem', 'order_of')}, ]
  n <- c(sum(${name} == 1), sum(${name} == 2)); k <- c(${constructs})
  z <- scale(d2[, rownames(${t('medida', 'measured')}$outer_weights)])
  ${t('composto', 'composite_of')} <- function(w) scale(z %*% w)[, k, drop = FALSE]
  ${t('todos', 'pooled')} <- ${t('composto', 'composite_of')}(${t('medida', 'measured')}$outer_weights)
  ${t('conta', 'calc')} <- function(i) {
    a <- i[seq_len(n[1])]; b <- i[-seq_len(n[1])]
    m <- suppressMessages(list(rerun(${t('medida', 'measured')}, data = d1[a, ]), rerun(${t('medida', 'measured')}, data = d1[b, ])))
    p <- ${own ? 'm' : `suppressMessages(list(rerun(${both}, data = d1[a, ]), rerun(${both}, data = d1[b, ])))`}
    s <- ${t('todos', 'pooled')}
    list(c = diag(cor(${t('composto', 'composite_of')}(m[[1]]$outer_weights), ${t('composto', 'composite_of')}(m[[2]]$outer_weights))),
      ${t('media', 'mean')} = colMeans(s[a, , drop = FALSE]) - colMeans(s[b, , drop = FALSE]),
      ${t('variancia', 'variance')} = log(apply(s[a, , drop = FALSE], 2, var)) - log(apply(s[b, , drop = FALSE], 2, var)),
      ${t('caminho', 'path')} = (p[[1]]$path_coef - p[[2]]$path_coef)[${both}$path_coef != 0])
  }
  ${t('visto', 'seen')} <- ${t('conta', 'calc')}(seq_len(sum(n)))
  ${t('acaso', 'chance')} <- lapply(seq_len(${total}), function(i) { set.seed(${g.seed} + i); tryCatch(${t('conta', 'calc')}(sample(sum(n))), error = function(e) NULL) })
  ${t('acaso', 'chance')} <- Filter(Negate(is.null), ${t('acaso', 'chance')})
  ${t('junta', 'bind')} <- function(q) do.call(rbind, lapply(${t('acaso', 'chance')}, \`[[\`, q))
  ${t('dois_lados', 'two_sided')} <- function(q) rowMeans(abs(t(${t('junta', 'bind')}(q))) >= abs(${t('visto', 'seen')}[[q]]) - 1e-9)
  cc <- ${t('junta', 'bind')}("c")
  q <- which(${both}$path_coef != 0, arr.ind = TRUE)
  list(
    ${t('passo_2_composicao', 'step_2_composition')} = cbind(c = ${t('visto', 'seen')}$c, ${t('limite_5', 'limit_5')} = apply(cc, 2, quantile, 0.05), p = rowMeans(t(cc) <= ${t('visto', 'seen')}$c + 1e-9)),
    ${t('passo_3_medias', 'step_3_means')} = cbind(${t('diferenca', 'difference')} = ${t('visto', 'seen')}$${t('media', 'mean')}, p = ${t('dois_lados', 'two_sided')}("${t('media', 'mean')}")),
    ${t('passo_3_variancias', 'step_3_variances')} = cbind(log_${t('razao', 'ratio')} = ${t('visto', 'seen')}$${t('variancia', 'variance')}, p = ${t('dois_lados', 'two_sided')}("${t('variancia', 'variance')}")),
    ${t('caminhos', 'paths')} = data.frame(${t('de', 'from')} = rownames(${both}$path_coef)[q[, 1]], ${t('para', 'to')} = colnames(${both}$path_coef)[q[, 2]], ${t('diferenca', 'difference')} = ${t('visto', 'seen')}$${t('caminho', 'path')}, p = ${t('dois_lados', 'two_sided')}("${t('caminho', 'path')}"), row.names = NULL))
})
print(micom)`
}

/** Funções comuns ao ajuste exato e à simulação com caminhos mais fracos. */
function implied(x: Context): string {
  const { t, spec } = x
  const consistent = !!spec.consistent
  const formative = spec.constructs.filter((c) => c.mode === 'B' && c.items.length > 1).map((c) => `"${x.names.construct.get(c.id)}"`).join(', ')
  return `# ${t('Correlações que o modelo implica entre os indicadores, e os dados mudados para que ele seja exato neles', 'Correlations that the model implies among the indicators, and the data changed so that it is exact in them')}
${t('implicada', 'implied')} <- function(m, ${t('caminhos', 'paths')} = TRUE, ${t('forca', 'strength')} = NULL) {
  ${t('itens', 'items')} <- rownames(m$outer_weights)
  k <- colnames(m$outer_weights)[max.col(abs(m$outer_weights), "first")]
  S <- cor(m$data[, ${t('itens', 'items')}])
  l <- m$outer_loadings[cbind(${t('itens', 'items')}, k)]
  R <- cor(m$construct_scores)
${consistent ? `  a <- rho_A(m, colnames(R))[colnames(R), 1]; R <- R / sqrt(a %o% a); diag(R) <- 1\n` : ''}  C <- R
  if (${t('caminhos', 'paths')}) {
    B <- m$path_coef[colnames(R), colnames(R)] * ${t('se(forca)', 'if_strength')}
    ${t('prontos', 'done')} <- colnames(R)[colSums(B != 0) == 0]
    while (length(${t('prontos', 'done')}) < ncol(R)) {
      y <- Filter(function(v) !v %in% ${t('prontos', 'done')} && all(rownames(B)[B[, v] != 0] %in% ${t('prontos', 'done')}), colnames(R))[1]
      C[y, ${t('prontos', 'done')}] <- C[${t('prontos', 'done')}, y] <- B[${t('prontos', 'done')}, y] %*% C[${t('prontos', 'done')}, ${t('prontos', 'done')}]
      C[y, y] <- if (is.null(${t('forca', 'strength')})) 1 + sum(B[${t('prontos', 'done')}, y] * (C[${t('prontos', 'done')}, y] - R[${t('prontos', 'done')}, y])) else 1
      ${t('prontos', 'done')} <- c(${t('prontos', 'done')}, y)
    }
    diag(C) <- 1
  }
  Sigma <- (l %o% l) * C[k, k]
  ${t('fica', 'stay')} <- outer(k, k, "==") & (!is.null(${t('forca', 'strength')}) | k %in% c(${formative}))
  Sigma[${t('fica', 'stay')}] <- S[${t('fica', 'stay')}]; diag(Sigma) <- 1
  list(S = S, Sigma = Sigma)
}
${t('exatos', 'exact_data')} <- function(m, ...) {
  ${t('raiz', 'root')} <- function(A, e) { v <- eigen(A, symmetric = TRUE); v$vectors %*% (pmax(v$values, 1e-12)^e * t(v$vectors)) }
  i <- ${t('implicada', 'implied')}(m, ...)
  d <- scale(m$data[, rownames(i$S)]) %*% ${t('raiz', 'root')}(i$S, -0.5) %*% ${t('raiz', 'root')}(i$Sigma, 0.5)
  colnames(d) <- rownames(i$S)
  as.data.frame(d, check.names = FALSE)
}`.replace(`* ${t('se(forca)', 'if_strength')}`, `* (if (is.null(${t('forca', 'strength')})) 1 else ${t('forca', 'strength')})`)
}

export function exactScript(x: Context, e: ExactFit): string {
  const { t, r, spec } = x
  const m = t('sem_moderacao', 'plain_model')
  const total = e.samples + e.failed
  let start = ''
  let model: string = r.model
  if (spec.dimensions) {
    // No segundo estágio, as notas das dimensões são indicadores comuns.
    const low = t('dimensoes', 'dimensions')
    const dims = spec.dimensions.map((d) => x.names.construct.get(d.id)!)
    const second: Names = { item: new Map([...x.names.item, ...spec.dimensions.map((d) => [d.id, x.names.construct.get(d.id)!] as const)]), construct: new Map([...x.names.construct].filter(([id]) => !spec.dimensions!.some((d) => d.id === id))) }
    start = `${low} <- ${estimation(x, lowerOrder(spec), r.data)}
${m} <- ${estimation(x, { ...linear(spec), dimensions: undefined }, `data.frame(${low}$data, ${low}$construct_scores[, c(${dims.map((d) => `"${d}"`).join(', ')})], check.names = FALSE)`, second)}\n`
    model = m
  } else if (spec.interactions.length) {
    start = `${m} <- ${estimation(x, linear(spec), r.data)}\n`
    model = m
  }
  const s = t('ajuste', 'fit_measures')
  return `${start}${implied(x)}

# ${t('Teste de ajuste exato: o desajuste observado e o que o acaso produziria se o modelo fosse certo (demora alguns minutos)', 'Exact fit test: the observed misfit and what chance would produce if the model were right (takes a few minutes)')}
${s} <- function(m, ${t('caminhos', 'paths')}) {
  i <- ${t('implicada', 'implied')}(m, ${t('caminhos', 'paths')}); d <- sum((i$S - i$Sigma)[lower.tri(i$S)]^2); p <- nrow(i$S)
  c(SRMR = sqrt(d / (p * (p + 1) / 2)), d_ULS = d, d_G = 0.5 * sum(log(Re(eigen(solve(i$S, i$Sigma), only.values = TRUE)$values))^2))
}
for (${t('caminhos', 'paths')} in c(FALSE, TRUE)) {
  x <- ${t('exatos', 'exact_data')}(${model}, ${t('caminhos', 'paths')})
  b <- sapply(seq_len(${total}), function(i) { set.seed(${e.seed} + i); tryCatch(${s}(suppressMessages(rerun(${model}, data = x[sample(nrow(x), replace = TRUE), ])), ${t('caminhos', 'paths')}), error = function(e) rep(NA, 3)) })
  cat(if (${t('caminhos', 'paths')}) "${t('Modelo estimado', 'Estimated model')}" else "${t('Modelo saturado', 'Saturated model')}", "\\n")
  print(cbind(${t('valor', 'value')} = ${s}(${model}, ${t('caminhos', 'paths')}), t(apply(b, 1, quantile, c(0.95, 0.99), na.rm = TRUE))))
}`
}

export function simulationScript(x: Context, sim: Simulation): string {
  const { t, r, spec } = x
  const weak = sim.strength < 100 && canWeaken(spec)
  const [name, studies, base] = [t('simula', 'simulate'), t('pesquisas', 'studies'), weak ? t('populacao', 'population') : r.data]
  return `${weak ? `${implied(x)}
${base} <- ${t('exatos', 'exact_data')}(${r.model}, TRUE, ${sim.strength / 100})  # ${t(`caminhos com ${sim.strength}% da força encontrada`, `paths with ${sim.strength}% of the strength found`)}

` : ''}# ${t('Simulação de poder: pesquisas sorteadas dos dados, cada uma com bootstrapping', 'Power simulation: studies drawn from the data, each one with bootstrapping')}${sim.strength < 100 && !weak ? t(' (usa os caminhos como foram encontrados)', ' (uses the paths as they were found)') : ''}
${name} <- function(n, ${studies}, nboot) {
  x <- sapply(seq_len(${studies}), function(i) {
    set.seed(${sim.seed} + i)
    d <- ${base}[sample(nrow(${base}), n, replace = TRUE), ]
    b <- suppressMessages(rerun(${r.model}, data = d))$path_coef
    s <- replicate(nboot, suppressMessages(rerun(${r.model}, data = d[sample(n, n, replace = TRUE), ]))$path_coef)
    abs(b) > qt(0.975, n - 1) * apply(s, 1:2, sd)
  }, simplify = "array")
  apply(x, 1:2, mean)
}
# ${t(`Assim, rápido, dá só uma ideia. Para o resultado final, use ${studies} = ${sim.samples}, nboot = 100: leva muito mais tempo.`, `Like this, quickly, it gives only an idea. For the final result, use ${studies} = ${sim.samples}, nboot = 100: it takes much longer.`)}
# ${t('Outros tamanhos que o Mandu testou', 'Other sizes that Mandu tested')}: ${sim.sizes.filter((n) => n !== sim.n).join(', ')}
print(${name}(${sim.n}, ${studies} = 20, nboot = 50))`
}

export function redundancyScript(x: Context, f: Redundancy): string {
  const { t, r, spec, source, names } = x
  const c = spec.constructs.find((k) => k.id === f.construct)
  if (!source || !c) return ''
  const d = t('com_global', 'with_global')
  const items = `c(${c.items.map((i) => `"${names.item.get(i)}"`).join(', ')})`
  return `# ${t('Análise de redundância: o constructo formativo explica a pergunta global', 'Redundancy analysis: the formative construct explains the global question')} ${quote(f.column)}
${d} <- read.csv("${r.dataFile}", check.names = FALSE)[${items}]
${d}$global_item <- ${column(numericColumn(source.dataset, f.column))}
${spec.missing === 'casewise' ? `${d} <- na.omit(${d})\n` : ''}${t('redundancia', 'redundancy')} <- estimate_pls(
  ${d},
  constructs(composite("F", ${items}, weights = mode_B), composite("G", single_item("global_item"))),
  relationships(paths("F", "G")), missing = mean_replacement, missing_value = NA, maxIt = ${spec.maxIterations}, stopCriterion = ${spec.stopCriterion}
)
print(${t('redundancia', 'redundancy')}$path_coef)
print(summary(bootstrap_model(${t('redundancia', 'redundancy')}, nboot = ${f.samples + f.failed}, seed = ${f.seed}))$bootstrapped_paths)`
}

export function nestedScript(x: Context, f: Nested): string {
  const { t, r, spec, source } = x
  if (!source) return ''
  const [g, e] = [t('grupo_da_pessoa', 'group_of_person'), t('notas', 'scores_by_group')]
  const { name } = drawing(spec, x.names)
  const back = (id: string) => `\`${name(id)}\``
  const targets = [...new Set(spec.paths.map(([, b]) => b))]
  const from = (b: string) => spec.paths.filter(([, k]) => k === b).map(([a]) => a)
  const shared = new Set(f.paths.filter((p) => p.shared).map((p) => p.from))
  const slopes = targets.map((b) => `  list(${quote(`${back(b)} ~ ${from(b).map(back).join(' + ')}`)}, c(${from(b).filter((a) => !shared.has(a)).map((a) => quote(back(a))).join(', ')}))`)
  const claims = absent(spec.constructs.map((c) => c.id), spec.paths)
  return `# ${t('Pessoas dentro de grupos', 'People within groups')}: ${quote(f.column)} (${t('requer', 'requires')} install.packages("lmerTest"))
${g} <- ${column(clusterOf(source.dataset, f.column))}
${kept(x, g)}${e} <- ${spec.consistent ? estimation(x, { ...spec, consistent: undefined }, `${r.data}[!is.na(${g}), ]`) : `rerun(${r.model}, data = ${r.data}[!is.na(${g}), ])`}$construct_scores
${e} <- data.frame(${e}, .${g} = factor(${g}[!is.na(${g})]), check.names = FALSE)
# ${t('Quanto as pessoas do mesmo grupo se parecem (correlação intraclasse)', 'How much people in the same group are alike (intraclass correlation)')}
for (y in c(${spec.constructs.map((c) => quote(name(c.id))).join(', ')})) {
  v <- as.data.frame(lme4::VarCorr(lme4::lmer(${e}[[y]] ~ 1 + (1 | ${e}$.${g}))))$vcov
  cat(y, "ICC =", v[1] / sum(v), "\\n")
}
# ${t('Cada equação com a constante mudando entre os grupos; depois, se o caminho também muda', 'Each equation with the intercept changing between groups; then, whether the path changes too')}
for (q in list(
${slopes.join(',\n')}
)) {
  m <- lmerTest::lmer(as.formula(paste(q[[1]], "+ (1 | .${g})")), ${e})
  print(summary(m))
  for (a in q[[2]]) {
    v <- suppressWarnings(suppressMessages(lmerTest::lmer(as.formula(paste0(q[[1]], " + (1 + ", a, " | .${g})")), ${e})))
    d <- max(0, 2 * as.numeric(logLik(v) - logLik(m)))
    cat(a, "${t('varia entre os grupos: desvio-padrão', 'varies between groups: standard deviation')} =", attr(lme4::VarCorr(v)[[1]], "stddev")[2], " p =", mean(pchisq(d, 1:2, lower.tail = FALSE)), "\\n")
  }
}${f.missing && claims.length ? `
# ${t('Caminhos ausentes no desenho: o que sobra de ligação em cada um (Shipley, 2009)', 'Paths missing in the drawing: what is left of a link in each one (Shipley, 2009)')}
p <- sapply(c(${claims.map((c) => quote(`${back(c.to)} ~ ${[...c.given, c.from].map(back).join(' + ')}`)).join(', ')}), function(q) {
  k <- coef(summary(lmerTest::lmer(as.formula(paste(q, "+ (1 | .${g})")), ${e}))); k[nrow(k), "Pr(>|t|)"]
})
print(p)
print(c(C = -2 * sum(log(p)), ${t('gl', 'df')} = 2 * length(p), p = pchisq(-2 * sum(log(p)), 2 * length(p), lower.tail = FALSE)))` : ''}`
}

export function invarianceScript(x: Context, f: Invariance): string {
  const { t, r, spec, source, names } = x
  if (!source) return ''
  const cut = /^≤ (.+)$/.exec(f.a.name)
  const numeric = source.dataset.columns.find((c) => c.name === f.column)?.kind === 'number'
  const member = membership(source.dataset, { samples: 0, seed: 0, column: f.column, a: f.a.name, b: f.b.name, ...(cut && numeric && f.b.name === `> ${cut[1]}` ? { cut: Number(cut[1]) } : {}) })
  const [d, g, w] = [t('com_grupo', 'with_group'), t('grupo', 'group'), t('medida', 'measured')]
  const factors = [...spec.constructs, ...(spec.dimensions ?? [])].filter((c) => c.items.every((i) => spec.indicators.includes(i)))
  return `# ${t('Invariância da mensuração em fatores comuns', 'Measurement invariance in common factors')}: ${comment(f.column)}, 1 = ${comment(f.a.name)}, 2 = ${comment(f.b.name)} (${t('requer', 'requires')} install.packages("lavaan"))
library(lavaan)
${d} <- read.csv("${r.dataFile}", check.names = FALSE)
${d}$.${g} <- ${column(member)}
${d} <- na.omit(${d}[${d}$.${g} > 0, ])
${w} <- "
${factors.map((c) => `${names.construct.get(c.id)} =~ ${c.items.map((i) => names.item.get(i)).join(' + ')}`).join('\n')}
"
${t('passos', 'steps')} <- lapply(list(${t('mesma_forma', 'same_form')} = NULL, ${t('mesmas_cargas', 'same_loadings')} = "loadings", ${t('mesmos_interceptos', 'same_intercepts')} = c("loadings", "intercepts"), ${t('mesmos_residuos', 'same_residuals')} = c("loadings", "intercepts", "residuals")),
  function(e) cfa(${w}, ${d}, estimator = "MLR", meanstructure = TRUE, group = ".${g}", group.label = c("1", "2"), group.equal = if (is.null(e)) "" else e))
print(sapply(${t('passos', 'steps')}, fitMeasures, c("chisq.scaled", "df.scaled", "cfi.robust", "rmsea.robust")))
d <- as.data.frame(do.call(lavTestLRT, c(unname(${t('passos', 'steps')}), method = "satorra.bentler.2001")))
rownames(d) <- names(${t('passos', 'steps')}); print(d[c("Chisq diff", "Df diff", "Pr(>Chisq)")])
# ${t('Diferença das médias dos fatores: grupo 2 menos grupo 1, em desvios-padrão do grupo 1', 'Difference of the factor means: group 2 minus group 1, in standard deviations of group 1')}
e <- parameterEstimates(${t('passos', 'steps')}[[3]]); ${t('fatores', 'factors')} <- lavNames(${t('passos', 'steps')}[[3]], "lv")
m <- e[e$op == "~1" & e$lhs %in% ${t('fatores', 'factors')} & e$group == 2, ]; v <- e[e$op == "~~" & e$lhs == e$rhs & e$group == 1, ]
print(data.frame(${t('fator', 'factor')} = m$lhs, ${t('diferenca', 'difference')} = m$est / sqrt(v$est[match(m$lhs, v$lhs)]), p = m$pvalue))`
}

/** R² e caminhos do modelo em cada grupo que o Mandu encontrou, com os mesmos números da tela. */
function segmentsScript(x: Context, runs: [number, number][], title: string, filled = false): string {
  const { t, r, spec } = x
  const [g, m] = [t('segmento', 'segment'), t('base', 'base_model')]
  // PLS-POS e REBUS-PLS repõem os ausentes uma vez, com a média de todos; a árvore, dentro de cada grupo.
  const from = filled && spec.missing === 'mean' ? `as.data.frame(${m}$data, check.names = FALSE)` : r.data
  const plain = spec.interactions.length || spec.consistent || spec.dimensions
  return `# ${title}
${g} <- rep(
  c(${wrap(runs.map(([v]) => v + 1))}),
  times = c(${wrap(runs.map(([, n]) => n))})
)
${kept(x, g)}${m} <- ${plain ? estimation(x, { ...linear(spec), consistent: undefined }, r.data) : r.model}
for (k in seq_len(max(${g}))) {
  s <- suppressMessages(rerun(${m}, data = ${from}[${g} == k, ]))
  cat("\\n${t('Grupo', 'Group')}", k, "n =", sum(${g} == k), "\\n"); print(s$rSquared[1, , drop = FALSE]); print(s$path_coef)
}`
}

export function posScript(x: Context, f: Pos): string {
  const { t, r, spec } = x
  const own = f.method || spec.consistent || spec.dimensions || spec.interactions.length
  return `${segmentsScript(x, f.runs, `${f.method ? 'REBUS-PLS' : 'PLS-POS'}: ${t('os segmentos que o Mandu encontrou, recalculados um a um', 'the segments that Mandu found, recalculated one by one')}`, true)}${own ? '' : `
# ${t('A busca pelo pacote (requer', 'The search by the package (requires')} install.packages("seminrExtras")). ${t('Assim, com uma partida e poucas trocas, só mostra o caminho; com nstart = 10 e max_iter = 1000, pode levar horas.', 'Like this, with one start and few moves, it only shows the way; with nstart = 10 and max_iter = 1000, it may take hours.')}
if (requireNamespace("seminrExtras", quietly = TRUE)) print(seminrExtras::assess_pos(${r.model}, K = ${f.segments.length}, nstart = 1, max_iter = 5, search_depth = 5, seed = ${f.seed + 1}))`}`
}

export function treeScript(x: Context, f: Tree): string {
  const { t, r, spec, source, names } = x
  const end = f.segments.length > 1 ? segmentsScript(x, f.runs, t('Os grupos finais da árvore do Mandu, recalculados um a um', 'The final groups of the tree by Mandu, recalculated one by one')) : ''
  if (!source || spec.consistent || spec.dimensions || spec.interactions.length) return end
  const used = new Set(source.model.constructs.flatMap((c) => c.items))
  const columns = descriptors(source.dataset, used)
  if (!columns.length) return end
  const labels = safeNames(columns.map((c) => c.column))
  const [g, d] = [t('grupos', 'groups'), t('desenho_da_arvore', 'tree_drawing')]
  const { name } = drawing(spec, names)
  return `# ${t('Árvore de grupos', 'Group tree')}: PATHMOX (${t('requer', 'requires')} install.packages("genpathmox")). ${t('A ferramenta corrige o valor-p pelo número de divisões testadas; o pacote, não.', 'The tool corrects the p-value by the number of splits tested; the package does not.')}
${g} <- data.frame(
${columns.map((c, i) => `  ${labels[i]} = factor(${column(c.member.map((v) => v || null))}, labels = c(${c.names.map(quote).join(', ')}), levels = ${`1:${c.names.length}`})`).join(',\n')}
)
${spec.missing === 'casewise' ? `${g} <- ${g}[as.integer(rownames(${r.data})), , drop = FALSE]\n` : ''}${d} <- "
${[...new Set(spec.paths.map(([, y]) => y))].map((y) => `${name(y)} ~ ${spec.paths.filter(([, k]) => k === y).map(([a]) => name(a)).join(' + ')}`).join('\n')}
${spec.constructs.map((c) => `${name(c.id)} ${c.mode === 'B' && c.items.length > 1 ? '<~' : '=~'} ${c.items.map((i) => names.item.get(i)).join(' + ')}`).join('\n')}
"
${t('completos', 'complete_rows')} <- complete.cases(${g})
if (requireNamespace("genpathmox", quietly = TRUE)) print(genpathmox::pls.pathmox(${d}, as.data.frame(${r.model}$data, check.names = FALSE)[${t('completos', 'complete_rows')}, ], droplevels(${g}[${t('completos', 'complete_rows')}, , drop = FALSE]), .consistent = FALSE, .alpha = 0.05, .deep = ${f.depth}, .size_candidate = ${f.least}))${end && `\n\n${end}`}`
}

export function modelsScript(x: Context, f: Models): string {
  const { t, r, spec, source, names } = x
  if (!source) return ''
  const rivals = rivalsOf(source.model, source.models, source.dataset, source.settings).filter((v) => f.rivals.some((k) => k.id === v.id && k.design === v.design))
  if (!rivals.length) return ''
  const own = toEngine(source.model, source.dataset, source.settings)
  const known = new Map(spec.indicators.map((i) => [own.label[i], names.item.get(i)!]))
  const taken = new Set([...names.item.values(), ...names.construct.values()].map((v) => v.toLowerCase()))
  const extra: string[] = []
  const list = rivals.map((v) => {
    const input = toEngine(source.models.find((m) => m.id === v.id)!, source.dataset, source.settings)
    const item = new Map(input.spec.indicators.map((i, k) => {
      const label = input.label[i]
      if (!known.has(label)) { const [fresh] = safeNames([label], taken); known.set(label, fresh); extra.push(`  ${fresh} = ${column(input.data[k])}`) }
      return [i, known.get(label)!]
    }))
    // O mesmo resultado tem o mesmo nome em todos os modelos.
    const shared = new Map(Object.entries(v.shared).map(([a, b]) => [b, names.construct.get(a)!]))
    const ids = [...input.spec.constructs, ...(input.spec.dimensions ?? [])].map((c) => c.id)
    const free = new Set([...known.values(), ...shared.values()].map((k) => k.toLowerCase()))
    const construct = new Map(ids.map((id) => [id, shared.get(id) ?? safeNames([input.label[id]], free)[0]]))
    return { name: v.name, spec: input.spec, names: { item, construct } as Names, shared: v.shared }
  })
  const all = [{ name: source.model.name, spec, names, shared: null }, ...list]
  const [d, m, c] = [t('todos_os_casos', 'all_cases'), t('modelos', 'models'), t('comuns', 'plain_models')]
  const outcomes = f.outcomes.map((o) => `"${names.construct.get(o.construct)}"`).join(', ')
  const build = (strip: boolean) => all.map((k) => `  ${quote(k.name)} = ${estimation(x, strip ? { ...k.spec, consistent: undefined } : k.spec, d, k.names).replace(/\n/g, '\n  ')}`).join(',\n')
  return `# ${t('Comparar modelos', 'Comparing models')}: ${all.map((k) => comment(k.name)).join('; ')}
${d} <- read.csv("${r.dataFile}", check.names = FALSE)
${extra.length ? `${d} <- cbind(${d}, data.frame(\n${extra.join(',\n')}, check.names = FALSE\n))\n` : ''}${spec.missing === 'casewise' ? `${d} <- na.omit(${d})\n` : ''}${m} <- list(
${build(false)}
)
# ${t('Critérios de informação: o menor é o melhor; o peso é a chance relativa de ser o melhor do conjunto', 'Information criteria: the smallest is the best; the weight is the relative chance of being the best of the set')}
n <- nrow(${d})
for (y in c(${outcomes})) {
  ${t('linha', 'row')} <- t(sapply(Filter(function(m) y %in% colnames(m$outer_weights), ${m}), function(m) {
    k <- sum(m$path_coef[, y] != 0); r2 <- if (k) m$rSquared[1, y] else 0
    v <- n * log((1 - r2) * (n - 1) / n)
    c(${t('preditores', 'predictors')} = k, BIC = v + (k + 1) * log(n), AIC = v + 2 * (k + 1))
  }))
  ${t('peso', 'weight')} <- function(v) { e <- exp(-0.5 * (v - min(v))); e / sum(e) }
  cat("\\n", y, "\\n"); print(cbind(${t('linha', 'row')}, ${t('peso', 'weight')}_BIC = ${t('peso', 'weight')}(${t('linha', 'row')}[, "BIC"]), ${t('peso', 'weight')}_AIC = ${t('peso', 'weight')}(${t('linha', 'row')}[, "AIC"])))
}
# ${t('Quem prevê melhor: o CVPAT compara cada modelo com o primeiro (requer', 'Which one predicts better: the CVPAT compares each model with the first (requires')} install.packages("seminrExtras"))
${all.some((k) => k.spec.consistent) ? `${c} <- list(\n${build(true)}\n)\n` : `${c} <- ${m}\n`}for (k in names(${c})[-1]) tryCatch({
  cat("\\n", names(${c})[1], "x", k, "\\n")
  v <- seminrExtras::assess_cvpat_compare(${c}[[1]], ${c}[[k]], seed = ${f.seed}, noFolds = 10, reps = ${f.samples}, cores = 1)
  if (is.null(v)) cat("${t('O pacote não faz esta comparação com constructo de ordem superior', 'The package does not make this comparison with a higher-order construct')}\\n") else print(v)
}, error = function(e) cat("${t('O pacote só compara modelos que explicam os mesmos constructos', 'The package only compares models that explain the same constructs')}:", conditionMessage(e), "\\n"))`
}

/** Quantos casos cada tamanho de caminho pede (Kock e Hadaya, 2018). */
export function sampleScript({ t, r }: Context): string {
  const [b, z] = [t('caminho', 'path'), 'z']
  return `# ${t('Tamanho da amostra: casos necessários para perceber cada caminho, com 5% unicaudal e poder de 80%', 'Sample size: cases needed to detect each path, with 5% one-tailed and 80% power')}
${z} <- qnorm(0.95) + qnorm(0.80)
${b} <- c(0.1, 0.15, 0.2, 0.3, 0.4)
print(data.frame(${b}, ${t('raiz_quadrada_inversa', 'inverse_square_root')} = ceiling((${z} / ${b})^2), ${t('gama_exponencial', 'gamma_exponential')} = sapply(${b}, function(b) {
  n <- ceiling((${z} / b)^2); ${t('ultimo', 'last')} <- n
  while (n - 1 > (exp(1) * b)^2 && b * sqrt(n - 1) * exp(exp(1) * b / sqrt(n - 1)) > ${z}) n <- n - 1
  if ((exp(1) * b)^2 >= ${z} || n < ${t('ultimo', 'last')} / 2) NA else n
})))
cat("${t('Menor caminho que esta amostra percebe', 'Smallest path that this sample detects')}:", ${z} / sqrt(nrow(${r.data})), "\\n")`
}
