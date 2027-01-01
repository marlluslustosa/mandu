suppressMessages({library(AER);library(plm);library(quantreg);library(sandwich);library(survival)})
# Referências do R para as regressões especiais e para o que o Stata-like trouxe. Uso, na pasta frontend:
#   Rscript scripts/conferencia-regressoes.R
out <- "tests/golden/_especiais.json"; J <- function(x) jsonlite::toJSON(x, digits=NA, auto_unbox=TRUE, na="null")
data(Fatalities); data(PSID1976)
f <- data.frame(state=as.integer(Fatalities$state), year=as.integer(as.character(Fatalities$year)), deaths=round(Fatalities$fatal/Fatalities$pop*10000,4), beertax=round(Fatalities$beertax,4), unemp=Fatalities$unemp, income=round(Fatalities$income/1000,3), jail=Fatalities$jail, dry=round(Fatalities$dry,3))
f$jail <- as.character(f$jail)
m <- with(PSID1976, data.frame(works=as.integer(participation=="yes"), hours=hours, wage=ifelse(hours>0, round(wage,4), NA), lwage=ifelse(hours>0, round(log(wage),4), NA), education=education, experience=experience, age=age, youngkids=youngkids, oldkids=oldkids, other=round((fincome-wage*hours)/1000,3), meducation=meducation, feducation=feducation, city=as.character(city)))
cf <- function(x) unname(x)
se <- function(V) unname(sqrt(diag(V)))
R <- list()
p <- pdata.frame(f[c(-3,-20,-21),], index=c("state","year")); pb <- pdata.frame(f, index=c("state","year"))
for (k in c("b","u")) { d <- if (k=="b") pb else p
 fe <- plm(deaths~beertax+unemp+income, d, model="within"); re <- plm(deaths~beertax+unemp+income, d, model="random"); ht <- phtest(fe,re)
 n<-nobs(fe);G<-48; adj <- G/(G-1)*(n-1)/(n-4)
 pf <- pFtest(fe, plm(deaths~beertax+unemp+income, d, model="pooling"))
 R[[k]] <- list(fe=cf(coef(fe)), fse=se(vcov(fe)), fcl=se(vcovHC(fe,method="arellano",type="HC0")*adj), re=cf(coef(re)), rse=se(vcov(re)), h=cf(ht$statistic), rho=unname(re$ercomp$sigma2[2]/sum(re$ercomp$sigma2)), f=cf(pf$statistic), r2=unname(summary(fe)$r.squared[1])) }
ft <- plm(deaths~beertax+unemp+income+factor(year), pb, model="within"); R$t <- list(fe=cf(coef(ft))[1:3], fse=se(vcov(ft))[1:3])
data("Grunfeld", package="plm"); gr <- plm(inv~value+capital, Grunfeld, index=c("firm","year"), model="random"); R$g <- list(re=cf(coef(gr)), rse=se(vcov(gr)))
w <- subset(m, works==1); iv <- ivreg(lwage~education+experience|meducation+feducation+experience, data=w); si <- summary(iv, diagnostics=TRUE); R$iv <- list(b=cf(coef(iv)), se=se(vcov(iv)), d=unname(si$diagnostics[,3]), dp=unname(si$diagnostics[,4]))
nl <- function(f0, b) { o <- optim(b, f0, method="BFGS", control=list(reltol=1e-15, maxit=5000)); o <- optim(o$par, f0, method="BFGS", control=list(reltol=1e-16,maxit=5000)); H <- optimHess(o$par, f0, control=list(ndeps=rep(1e-4,length(b)))); list(b=o$par, se=sqrt(diag(solve(H))), v=-o$value, V=solve(H)) }
pr <- glm(works~education+experience+age+city, binomial("probit"), m, control=list(epsilon=1e-14)); X <- model.matrix(pr); eta <- drop(X%*%coef(pr)); y<-m$works
l <- dnorm(eta); P<-pnorm(eta); s <- ifelse(y==1,l/P,-l/(1-P)); H <- crossprod(X*sqrt(s*(s+eta))); V <- solve(H)
ame <- function(b) { e<-drop(X%*%b); X1<-X;X1[,5]<-1;X0<-X;X0[,5]<-0; c(mean(dnorm(e))*b[2:4], mean(pnorm(X1%*%b)-pnorm(X0%*%b))) }
Jm <- sapply(1:5,function(k){h<-1e-6;b<-coef(pr);u<-b;u[k]<-u[k]+h;d<-b;d[k]<-d[k]-h;(ame(u)-ame(d))/(2*h)})
R$probit <- list(b=cf(coef(pr)), se=se(V), v=as.numeric(logLik(pr)), ame=cf(ame(coef(pr))), ase=unname(sqrt(diag(Jm%*%V%*%t(Jm)))))
tb <- tobit(hours~education+experience+age+city, data=m, control=survreg.control(rel.tolerance=1e-12)); R$tobit <- list(b=cf(coef(tb)), se=se(vcov(tb))[1:5], s=tb$scale, v=as.numeric(logLik(tb)))
for (t in c(.1,.5,.75)) { q <- rq(deaths~beertax+unemp+income, t, f); R[[paste0("q",t)]] <- list(b=cf(coef(q)), se=unname(summary(q,se="nid",covariance=TRUE)$coefficients[,2])) }
q <- rq(education~age+youngkids, .5, m); R$qt <- list(loss=sum(abs(residuals(q))), se=unname(summary(q,se="ker")$coefficients[,2])) 
ol <- lm(deaths~beertax+unemp+income, f); R$cl <- list(b=cf(coef(ol)), se=se(vcovCL(ol, f$state, type="HC1")))
lo <- glm(works~education+age, binomial, m, control=list(epsilon=1e-14)); R$cll <- list(b=cf(coef(lo)), se=se(vcovCL(lo, m$oldkids, type="HC0")))
Zm <- model.matrix(~education+experience+age+youngkids, m); Xm <- model.matrix(~education+experience, w); sel <- m$works==1; ly<-w$lwage
ll <- function(b){ g<-b[1:5];be<-b[6:8];s<-exp(b[9]);r<-tanh(b[10]); z<-drop(Zm%*%g); e<-(ly-drop(Xm%*%be))/s; -(sum(pnorm(-z[!sel],log.p=TRUE))+sum(pnorm((z[sel]+r*e)/sqrt(1-r^2),log.p=TRUE)+dnorm(e,log=TRUE)-log(s))) }
hz <- nl(ll, c(coef(glm(works~education+experience+age+youngkids,binomial("probit"),m)), coef(lm(lwage~education+experience,w)), log(.7), .05)); R$heck <- list(b=cf(hz$b), se=cf(hz$se), v=hz$v)
writeLines(J(list(traffic=f, mroz=m, grun=Grunfeld[,c("firm","year","inv","value","capital")], ref=R)), out)
library(jsonlite)
# O que entrou nas análises antigas: componentes principais, erros HC1 e efeito em pontos percentuais.
e <- fromJSON("tests/golden/_estatistica2.json")$fa$data; D <- na.omit(as.data.frame(e))
pc <- function(r) suppressWarnings(psych::principal(D, 3, rotate = r))
g <- fromJSON("tests/golden/_regression.json")
L <- as.data.frame(g$linear$data); L$quente <- factor(L$quente); m <- lm(Ozone ~ Wind + Temp + quente, L)
B <- as.data.frame(g$logistic$data); B$race <- factor(B$race); l <- glm(low ~ age + lwt + race + smoke, binomial, B)
s <- as.data.frame(marginaleffects::avg_slopes(l)); s <- s[match(c("age", "lwt", "race", "race", "smoke"), s$term) + c(0, 0, 0, 1, 0), ]
write(toJSON(list(none = unclass(pc("none")$loadings), varimax = unclass(pc("varimax")$loadings), h = unname(pc("none")$communality), hc1 = unname(sqrt(diag(vcovHC(m, type = "HC1")))), margins = s$estimate, se = s$std.error), digits = 12, matrix = "rowmajor"), "tests/golden/_stata.json")
