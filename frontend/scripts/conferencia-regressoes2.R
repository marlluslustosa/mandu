# Referências do R para contagem com zeros, logística condicional, proporções, gama, grupos com sim ou não e painel dinâmico.
# Uso, na pasta frontend: Rscript scripts/conferencia-regressoes2.R
suppressMessages({library(pscl);library(survival);library(AER);library(sandwich);library(lme4);library(plm);library(MASS);library(carData);library(jsonlite)})
cf <- function(x) unname(x); se <- function(V) unname(sqrt(diag(as.matrix(V)))); R <- list()
data("bioChemists"); pub <- data.frame(art=bioChemists$art, fem=as.character(bioChemists$fem), mar=as.character(bioChemists$mar), kid5=bioChemists$kid5, phd=bioChemists$phd, ment=bioChemists$ment)
ct <- zeroinfl.control(reltol=1e-15, maxit=20000)
for (k in c("poisson","negbin")) { m <- zeroinfl(art~fem+mar+kid5+phd+ment, pub, dist=k, control=ct); R[[k]] <- list(b=cf(coef(m)), v=as.numeric(logLik(m)), se=se(vcov(m)), theta=if(k=="negbin") m$theta else 0, z=sum(predict(m,type="prob")[,1])) }
m <- zeroinfl(art~fem+ment|ment, pub, control=ct); R$other <- list(b=cf(coef(m)), se=se(vcov(m)))
i <- infert; m <- clogit(case~spontaneous+induced+strata(stratum), i, method="exact"); R$cl <- list(b=cf(coef(m)), se=se(vcov(m)), v=m$loglik)
data("CASchools"); ca <- data.frame(lunch=CASchools$lunch/100, income=CASchools$income, english=CASchools$english, grades=as.character(CASchools$grades))
m <- glm(lunch~income+english+grades, quasibinomial, ca, control=list(epsilon=1e-14)); n<-nrow(ca); R$share <- list(b=cf(coef(m)), se=se(vcovHC(m,type="HC0")*n/(n-1)))
sa <- with(Salaries, data.frame(salary=salary, rank=as.character(rank), yrs=yrs.service, sex=as.character(sex)))
m <- glm(salary~rank+yrs+sex, Gamma("log"), sa, control=list(epsilon=1e-14)); R$gamma <- list(b=cf(coef(m)), se=se(vcov(m)), d=summary(m)$dispersion, r=1-m$deviance/m$null.deviance)
ba <- with(bacteria, data.frame(y=as.character(y), ap=as.character(ap), week=week, ID=as.character(ID)))
k <- glmerControl(optimizer="Nelder_Mead", optCtrl=list(FtolAbs=1e-14,FtolRel=1e-15,XtolRel=1e-10,maxfun=1e5), calc.derivs=TRUE)
m <- suppressWarnings(glmer(y~ap+week+(1|ID), bacteria, binomial, nAGQ=15, control=k)); R$glmm <- list(b=cf(fixef(m)), s=sqrt(cf(unlist(VarCorr(m)))), se=se(vcov(m)), v=as.numeric(logLik(m)))
ep <- data.frame(y=epil$y, trt=as.character(epil$trt), age=epil$age, V4=epil$V4, id=epil$subject)
m <- suppressWarnings(glmer(y~trt+age+V4+(1|id), ep, poisson, nAGQ=15, control=k)); R$pois <- list(b=cf(fixef(m)), s=sqrt(cf(unlist(VarCorr(m)))), se=se(vcov(m)))
data("EmplUK", package="plm"); e <- with(EmplUK, data.frame(firm=firm, year=year, n=round(log(emp),6), w=round(log(wage),6), k=round(log(capital),6)))
for (s in c("onestep","twosteps")) { m <- pgmm(n~lag(n,1)+w+k|lag(n,2:99), data=pdata.frame(e,index=c("firm","year")), effect="individual", model=s, transformation="d")
 R[[s]] <- list(b=cf(coef(m)), se=se(vcovHC(m))); if (s=="twosteps") { a<-sargan(m); R$gmm <- list(j=cf(a$statistic), df=cf(a$parameter), a1=cf(mtest(m,order=1,vcov=vcovHC(m))$statistic), a2=cf(mtest(m,order=2,vcov=vcovHC(m))$statistic)) } }
# A conta do Mandu usa todas as defasagens enquanto elas não passam do número de empresas.
writeLines(toJSON(list(pub=pub, infert=i[,c("stratum","case","spontaneous","induced")], ca=ca, sal=sa, bac=ba, ep=ep, emp=e, ref=R), digits=12, auto_unbox=TRUE), "tests/golden/_raras.json")
str(R[c("gmm","onestep","twosteps","glmm")])
