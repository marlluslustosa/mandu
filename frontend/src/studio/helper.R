# Funções de apoio da tela RStudio-like. Ficam em um ambiente à parte, para que
# rm(list = ls()) e os nomes escolhidos pelo usuário não as atinjam.
local({
  apoio <- attach(NULL, name = "mandu:apoio", pos = 2L)
  estado <- new.env()
  assign(".st", estado, envir = apoio)
  define <- function(nome, f) { environment(f) <- apoio; assign(nome, f, envir = apoio) }

  estado$base <- c("base", "compiler", "datasets", "graphics", "grDevices", "grid", "methods", "parallel", "splines", "stats", "stats4", "tcltk", "tools", "translations", "utils", "webr")

  # Linha inicial, linha final e texto de cada comando; a última linha traz o erro, se houver.
  define(".st_partes", function(codigo) {
    e <- tryCatch(parse(text = codigo, keep.source = TRUE, encoding = "UTF-8"), error = function(e) conditionMessage(e))
    if (is.character(e)) return(c("erro", e))
    # Por linhas inteiras: com acentos, a coluna em que o R diz que o comando começa não é confiável.
    refs <- attr(e, "srcref"); linhas <- strsplit(codigo, "\n", fixed = TRUE)[[1]]
    if (!length(refs)) return("ok")
    de <- vapply(refs, function(r) r[1], 1L); ate <- vapply(refs, function(r) r[3], 1L)
    # Comandos na mesma linha, separados por ponto e vírgula, seguem juntos.
    grupo <- cumsum(c(TRUE, de[-1] > cummax(ate)[-length(ate)]))
    c("ok", unlist(lapply(split(seq_along(de), grupo), function(i) { a <- min(de[i]); z <- max(ate[i]); c(as.character(a), as.character(z), paste(linhas[a:z], collapse = "\n")) }), use.names = FALSE))
  })
  # O comando que começa em uma linha: junta linhas até ficar completo.
  define(".st_comando", function(linhas, de) {
    for (ate in seq(de, length(linhas))) {
      texto <- paste(linhas[de:ate], collapse = "\n")
      e <- tryCatch(parse(text = texto, encoding = "UTF-8"), error = function(e) conditionMessage(e))
      if (!is.character(e) && length(e)) return(c(texto, as.character(ate)))
      if (is.character(e) && !grepl("unexpected end of input|INCOMPLETE_STRING", e)) break
    }
    c(linhas[de], as.character(de))
  })
  define(".st_descreve", function(x) {
    if (is.data.frame(x) || is.matrix(x)) return(paste(nrow(x), ncol(x), sep = " x "))
    if (is.function(x)) return(sub(" *\\{?$", "", paste(deparse(args(x), width.cutoff = 120)[1], "")))
    if (is.atomic(x) && length(x) == 1) return(substr(format(x), 1, 80))
    if (is.atomic(x)) return(substr(paste0(class(x)[1], " [", length(x), "] ", paste(utils::head(format(x), 6), collapse = " ")), 1, 90))
    paste0(class(x)[1], if (is.list(x)) paste0(" [", length(x), "]") else "")
  })
  # Nome, tipo e resumo de cada objeto criado.
  define(".st_ambiente", function() {
    nomes <- ls(globalenv())
    as.character(unlist(lapply(nomes, function(n) {
      x <- get(n, globalenv())
      tipo <- if (is.data.frame(x) || is.matrix(x)) "tabela" else if (is.function(x)) "funcao" else if (inherits(x, "seminr_model") && !is.null(x$rawdata)) "seminr" else "valor"
      c(n, tipo, tryCatch(.st_descreve(x), error = function(e) class(x)[1]))
    })))
  })
  # As primeiras linhas de uma tabela, por coluna: total, nomes das linhas, e então nome e valores de cada uma.
  define(".st_tabela", function(x, linhas = 200L) {
    x <- as.data.frame(x); v <- utils::head(x, linhas)
    v <- v[seq_len(min(ncol(v), 100L))]
    c(as.character(nrow(x)), as.character(ncol(x)), as.character(nrow(v)), row.names(v),
      unlist(lapply(seq_along(v), function(i) { z <- format(v[[i]], digits = 6, trim = TRUE); z[is.na(v[[i]])] <- "NA"; c(names(v)[i], if (is.null(dim(z))) z else do.call(paste, as.data.frame(z))) })))
  })
  define(".st_ver", function(nome) { x <- get(nome, globalenv()); if (is.data.frame(x) || is.matrix(x)) .st_tabela(x) else c("texto", utils::capture.output(if (is.function(x)) print(x) else utils::str(x))) })
  define(".st_arquivos", function() {
    f <- list.files(".", recursive = TRUE); i <- file.info(f)
    as.character(rbind(f, i$size, as.numeric(i$mtime))[, !i$isdir, drop = FALSE])
  })
  # installed.packages() abriria também os pacotes do próprio R, que só são baixados quando usados.
  define(".st_pacotes", function() {
    f <- unlist(lapply(.libPaths(), list.files, full.names = TRUE))
    f <- f[!duplicated(basename(f)) & !(basename(f) %in% .st$base)]
    as.character(unlist(lapply(f, function(p) tryCatch(c(basename(p), read.dcf(file.path(p, "DESCRIPTION"), "Version")[1]), error = function(e) NULL))))
  })
  # O que pode completar o que está sendo digitado: o próprio R sabe os argumentos, os
  # nomes de funções e as colunas depois de $. As colunas das tabelas abertas entram também.
  define(".st_completa", function(linha) {
    u <- asNamespace("utils"); vazio <- c("", character())
    achados <- tryCatch({
      u$.assignLinebuffer(linha); u$.assignEnd(nchar(linha)); u$.guessTokenFromLine(); u$.completeToken(); u$.retrieveCompletions()
    }, error = function(e) character())
    palavra <- u$.CompletionEnv[["token"]]
    if (is.null(palavra)) return(vazio)
    achados <- unique(achados[!grepl("<-|^\\.__", achados)])
    aspas <- isTRUE(u$.CompletionEnv[["fileName"]]) || nchar(gsub("[^\"]", "", linha)) %% 2 == 1
    colunas <- character(); donos <- character()
    if (nzchar(palavra) && !grepl("[$@:]", palavra)) for (n in ls(globalenv())) {
      x <- get(n, globalenv())
      if (is.data.frame(x)) { c <- names(x)[startsWith(tolower(names(x)), tolower(palavra))]; colunas <- c(colunas, c); donos <- c(donos, rep(n, length(c))) }
    }
    if (length(colunas)) { fica <- !duplicated(colunas); colunas <- colunas[fica]; donos <- donos[fica] }
    if (aspas) achados <- achados[!vapply(achados, exists, NA)] else { ruim <- make.names(colunas) != colunas; colunas[ruim] <- paste0("`", colunas[ruim], "`") }
    tipo <- function(n) {
      if (grepl("=$", n)) return(c("arg", ""))
      if (grepl("[$@]", n)) return(c("coluna", ""))
      if (aspas) return(c("arquivo", ""))
      if (grepl("::", n)) return(c("funcao", sub(":.*", "", n)))
      onde <- utils::find(n)[1]
      x <- tryCatch(get(n, globalenv()), error = function(e) NULL)
      c(if (is.function(x)) "funcao" else if (is.data.frame(x)) "tabela" else "valor", if (is.na(onde) || onde == ".GlobalEnv") "" else sub("package:", "", onde))
    }
    meus <- achados %in% ls(globalenv())
    ordem <- order(!grepl("=$", achados), !meus, nchar(achados) > 40)
    achados <- utils::head(achados[ordem], 80)
    c(palavra, as.character(rbind(colunas, rep("coluna", length(colunas)), donos)), unlist(lapply(achados, function(n) c(n, tipo(n))), use.names = FALSE))
  })
  # A primeira linha de uma função: nome e argumentos.
  define(".st_assinatura", function(nome) {
    f <- tryCatch(eval(parse(text = nome), globalenv()), error = function(e) NULL)
    if (!is.function(f)) return("")
    paste0(nome, sub("^function *", "", sub(" *(NULL)? *$", "", paste(trimws(deparse(args(f), width.cutoff = 500)), collapse = " "))))
  })
  # A ajuda de uma função, em HTML: primeiro nos pacotes em uso, depois nos outros instalados.
  define(".st_ajuda", function(assunto) {
    todos <- unlist(lapply(.libPaths(), list.files, full.names = TRUE))
    em_uso <- basename(todos) %in% loadedNamespaces()
    for (p in c(todos[em_uso], todos[!em_uso])) {
      f <- tryCatch(utils:::index.search(assunto, p), error = function(e) character())
      if (length(f)) {
        pagina <- paste(utils::capture.output(tools::Rd2HTML(utils:::.getHelpFile(f[1]), dynamic = TRUE)), collapse = "\n")
        return(c(basename(p), sub("(?s)^.*<body>(.*)</body>.*$", "\\1", pagina, perl = TRUE)))
      }
    }
    c("", "")
  })
  # Guarda o que o código criou, para voltar depois de parar uma conta. Tabelas enormes ficam de fora.
  define(".st_guarda", function(arquivo, limite = 6e7) {
    nomes <- ls(globalenv(), all.names = TRUE)
    tamanho <- sum(vapply(nomes, function(n) as.numeric(utils::object.size(get(n, globalenv()))), 0))
    if (tamanho > limite) return("")
    save(list = nomes, envir = globalenv(), file = arquivo, compress = FALSE)
    c("ok", setdiff(rev(.packages()), .st$base))
  })
  define(".st_pedidos", function() { r <- c(if (is.null(.st$ver)) "" else .st$ver, if (is.null(.st$ajuda)) "" else .st$ajuda); .st$ver <- .st$ajuda <- NULL; r })

  # No RStudio estas funções abrem janelas; aqui, avisam a tela.
  define("View", function(x, title) { .st$ver <- .st_tabela(x); .st$ver <- paste(c(if (missing(title)) paste(deparse(substitute(x)), collapse = "") else title, .st$ver), collapse = "\r"); invisible(NULL) })
  define("help", function(topic, ...) { .st$ajuda <- if (missing(topic)) "help" else as.character(substitute(topic))[1]; invisible(NULL) })
  define("?", function(e1, e2) { .st$ajuda <- utils::tail(as.character(substitute(e1)), 1); invisible(NULL) })
  define("install.packages", function(pkgs, ...) {
    tem <- pkgs %in% c(.st$base, .st_pacotes()[c(TRUE, FALSE)])
    if (any(tem)) message(paste(pkgs[tem], collapse = ", "), ": ", .st$pronto)
    if (any(!tem)) stop(paste(pkgs[!tem], collapse = ", "), ": ", .st$falta, call. = FALSE)
    invisible(NULL)
  })
  define("file.choose", function(...) stop(.st$escolha, call. = FALSE))

  # O navegador só tem um processo, e muitos pacotes pedem vários, como o seminr no
  # bootstrapping. As funções de `parallel` passam a fazer tudo aqui mesmo, uma por vez.
  setHook(packageEvent("parallel", "onLoad"), function(...) {
    ns <- asNamespace("parallel")
    troca <- function(nomes, f) { environment(f) <- ns; for (n in nomes) { unlockBinding(n, ns); assign(n, f, envir = ns); lockBinding(n, ns) } }
    troca("detectCores", function(...) 1L)
    troca(c("makeCluster", "makePSOCKcluster", "makeForkCluster"), function(...) structure(list(1L), class = c("mandu_cluster", "cluster")))
    troca(c("stopCluster", "setDefaultCluster", "clusterExport"), function(...) invisible(NULL))
    troca("clusterEvalQ", function(cl = NULL, expr) list(eval(substitute(expr), parent.frame())))
    troca("clusterCall", function(cl = NULL, fun, ...) list(fun(...)))
    troca("clusterSetRNGStream", function(cl = NULL, iseed = NULL) { if (!is.null(iseed)) set.seed(iseed); invisible(NULL) })
    troca(c("clusterApply", "clusterApplyLB"), function(cl = NULL, x, fun, ...) lapply(unname(as.list(x)), fun, ...))
    troca("clusterMap", function(cl = NULL, fun, ..., MoreArgs = NULL, RECYCLE = TRUE, SIMPLIFY = FALSE, USE.NAMES = TRUE, .scheduling = NULL) mapply(fun, ..., MoreArgs = MoreArgs, SIMPLIFY = SIMPLIFY, USE.NAMES = USE.NAMES))
    troca(c("parLapply", "parLapplyLB"), function(cl = NULL, X, fun, ..., chunk.size = NULL) lapply(X, fun, ...))
    troca(c("parSapply", "parSapplyLB"), function(cl = NULL, X, FUN, ..., simplify = TRUE, USE.NAMES = TRUE, chunk.size = NULL) sapply(X, FUN, ..., simplify = simplify, USE.NAMES = USE.NAMES))
    troca("parApply", function(cl = NULL, X, MARGIN, FUN, ..., chunk.size = NULL) apply(X, MARGIN, FUN, ...))
    troca("mclapply", function(X, FUN, ..., mc.preschedule, mc.set.seed, mc.silent, mc.cores, mc.cleanup, mc.allow.recursive, affinity.list) lapply(X, FUN, ...))
    troca("mcmapply", function(FUN, ..., MoreArgs = NULL, SIMPLIFY = TRUE, USE.NAMES = TRUE, mc.preschedule, mc.set.seed, mc.silent, mc.cores, mc.cleanup, affinity.list) mapply(FUN, ..., MoreArgs = MoreArgs, SIMPLIFY = SIMPLIFY, USE.NAMES = USE.NAMES))
    troca("pvec", function(v, FUN, ..., mc.set.seed, mc.silent, mc.cores, mc.cleanup) FUN(v, ...))
  })
})
