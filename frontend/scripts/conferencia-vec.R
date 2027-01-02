# Confere o VEC com o R: urca (traço, ligação e ajuste) e a previsão refeita pelas séries em nível.
# Uso, na pasta frontend: Rscript scripts/conferencia-vec.R
suppressMessages({library(urca);library(jsonlite);library(tseries)})
data(tcm); data(denmark)
um <- function(y,K,ec,r,h=6){ y<-as.matrix(y); k<-ncol(y); n<-nrow(y); s<-ca.jo(y,type="trace",ecdet=ec,K=K,spec="transitory"); j<-cajorls(s,r=r)
 m<-summary(j$rlm); al<-t(sapply(m,function(z)z$coefficients[1:r,1:2,drop=FALSE])); E<-resid(j$rlm); df<-j$rlm$df.residual; O<-crossprod(E)/df
 b<-j$beta; a<-t(coef(j$rlm)[1:r,,drop=FALSE]); q<-nrow(b); H<-(r+1):q
 sb<-sqrt(outer(diag(solve(crossprod(s@RK)[H,H,drop=FALSE])),diag(solve(t(a)%*%solve(O)%*%a))))
 list(y=y,K=K,ec=ec,r=r,trace=rev(as.numeric(s@teststat)),crit=rev(s@cval[,2]),eig=s@lambda[1:k],beta=unname(b),sb=unname(sb),alpha=unname(al),sigma=unname(O))}
# previsão sem o pacote vars: pelo sistema em nível
prev <- function(y,K,ec,r,h=6){ y<-as.matrix(y);k<-ncol(y);n<-nrow(y);s<-ca.jo(y,type="trace",ecdet=ec,K=K,spec="transitory");j<-cajorls(s,r=r);co<-t(coef(j$rlm));E<-resid(j$rlm);O<-crossprod(E)/j$rlm$df.residual
 a<-co[,1:r,drop=FALSE];b<-j$beta;P<-a%*%t(b);G<-if(K>1)co[,(ncol(co)-k*(K-1)+1):ncol(co),drop=FALSE];c0<-if(ec=="const")P[,k+1] else co[,r+1]
 A<-array(0,c(k,k,K));A[,,1]<-diag(k)+P[,1:k];if(K>1)for(l in 1:(K-1)){g<-G[,(l-1)*k+1:k];A[,,l]<-A[,,l]+g;A[,,l+1]<-A[,,l+1]-g}
 w<-y;S<-matrix(0,k,k);Ph<-list(diag(k));se<-NULL;for(i in 1:h){v<-c0;for(l in 1:K)v<-v+A[,,l]%*%w[nrow(w)+1-l,];w<-rbind(w,t(v));if(i>1){z<-matrix(0,k,k);for(l in 1:min(K,i-1))z<-z+Ph[[i-l]]%*%A[,,l];Ph[[i]]<-z};S<-S+Ph[[i]]%*%O%*%t(Ph[[i]]);se<-rbind(se,sqrt(diag(S)))}
 list(f=unname(w[n+1:h,]),se=unname(se))}
g<-function(...) {x<-um(...);c(x,prev(...))}
x<-round(tcm[,c("tcm1y","tcm10y")],2); d<-denmark[,c("LRM","LRY","IBO","IDE")]
out<-list(a=g(x,3,"const",1),b=g(x,2,"none",1),c=g(d,2,"none",2),d=g(d,3,"const",1),e=g(d,1+1,"const",1))
write(toJSON(out,digits=14,auto_unbox=TRUE),"tests/golden/_vec.json")
