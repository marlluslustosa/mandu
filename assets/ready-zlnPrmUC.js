import{l as k,n as G,I as H,d as J,R as U,aR as V,aS as L,am as X,G as T,aT as W,aU as Q,aV as q,H as z,ap as Z,aW as aa,aX as ea,J as ta,aY as sa,t as na,h as oa,K as ra}from"./index-Ll6zY7iF.js";import{p as ia,b as la}from"./Studio-BQyjYoUe.js";import"./eraser-Do-mTCMx.js";const c=100,w=20,ca=[...la,"mclust"],m=a=>oa.includes(a),A=a=>a.startsWith("model:")&&!m(L(a))?"model:pls":a;function fa(a,r){if(r)return[A(r)];const e=[...new Set(sa(a).map(A))];return e.length?e:z().input?["model:pls"]:[]}const D=a=>`${a.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,ma=a=>({indicators:a,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function pa(a){const{lang:r}=k.getState(),e=na(r),n=G.getState().project,R=n.dataset,{object:p,file:P}=H(e),v=`${p} <- read.csv("${P}", check.names = FALSE, na.strings = "")`,O=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!a)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${O}

# ${e("Ler e conferir","Read and check")}
${v}
str(${p})
summary(${p})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const l=J(a,e),y=U(n.example??""),x=V(a,n),j=[`# ${x?x.ask[r]:l.question}`,...y?[`# ${e("Dados","Data")}: ${y.source[r]}`]:[],O].join(`
`),S=t=>ia(t).filter(o=>ca.includes(o)).map(o=>`# ${e(`O pacote ${o} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${o} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,N=()=>{},s=L(a);if(a.startsWith("data:")){const t=X(s,e),o=T(),_=o?.constructs.flatMap(i=>i.items)??[],u={...t.defaults,roles:t.start?.(_)??t.defaults.roles,...W(a,n),...t.blocks?{blocks:Object.fromEntries(o?.constructs.flatMap(i=>i.items.map(Y=>[Y,i.name]))??[])}:{}},{variables:I,data:B}=Q(R,u),$=Number(u.samples),g=await q(s,ma(I.map(i=>i.name)),B,{...u,...$>w?{samples:w}:{},variables:I},N,F),K=$>w&&"samples"in g?{...g,samples:$}:g,M=t.script(K,u,p).trim();return{name:D(l.name),text:`${[j,...S(M)].join(`
`)}

${v}

${M}
`}}const{input:h}=z(),C=T();if(!h)return pa(null);const E={};if(m(s)){const t={...Z(s,e).defaults,...W(a,n)};Number(t.samples)>c&&(t.samples=c),E[s]=await q(s,...aa(s,h),ea(s,t,R,C,n.models,n.settings),N,F)}const f=t=>ra(h,{modelName:C.name,bootstrap:null,analyses:t,nboot:c},e),d=f(E),b=[`# ${e(`O bootstrapping está com ${c} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${c} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(s)&&d===f({})?[`# ${e(`${l.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${l.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return b.push(...S(d)),m(s)&&d!==f({})&&b.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(s)?D(l.name):ta(e).scriptFile,text:`${j}
${b.join(`
`)}

${d}`}}export{fa as readyKeys,pa as readyScript};
