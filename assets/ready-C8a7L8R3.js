import{l as k,n as G,I as H,d as J,S as U,aS as V,aT as L,an as X,G as M,aU as T,aV as Z,aW as W,aX as Q,H as _,aq as aa,aY as ea,aZ as ta,J as sa,a_ as na,t as oa,h as ra,K as ia}from"./index-CJoCnKp4.js";import{p as la,b as ca}from"./Studio-BEgRljk9.js";import"./eraser-Omi4SLi2.js";const c=100,v=20,ma=[...ca,"mclust"],m=e=>ra.includes(e),A=e=>e.startsWith("model:")&&!m(L(e))?"model:pls":e;function ba(e,r){if(r)return[A(r)];const a=[...new Set(na(e).map(A))];return a.length?a:_().input?["model:pls"]:[]}const D=e=>`${e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,pa=e=>({indicators:e,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function da(e){const{lang:r}=k.getState(),a=oa(r),n=G.getState().project,u=n.dataset,{object:h,file:z}=H(a),O=`${h} <- read.csv("${z}", check.names = FALSE, na.strings = "")`,R=`# ${a("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!e)return{name:a("comecar.R","start.R"),text:`# ${a("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${R}

# ${a("Ler e conferir","Read and check")}
${O}
str(${h})
summary(${h})

# ${a("Escreva aqui a sua análise","Write your analysis here")}
`};const l=J(e,a),y=U(n.example??""),x=V(e,n),S=[`# ${x?x.ask[r]:l.question}`,...y?[`# ${a("Dados","Data")}: ${y.source[r]}`]:[],R].join(`
`),j=s=>la(s).filter(o=>ma.includes(o)).map(o=>`# ${a(`O pacote ${o} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${o} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,N=()=>{},t=L(e);if(e.startsWith("data:")){const s=X(t,a),o=M(),P=o?.constructs.flatMap(i=>i.items)??[],d={...s.defaults,roles:s.start?.(P)??s.defaults.roles,...T(e,n),...s.blocks?{blocks:Object.fromEntries(o?.constructs.flatMap(i=>i.items.map(Y=>[Y,i.name]))??[])}:{}},{variables:q,data:B}=Z(u,d),g=Number(d.samples),w=await W(t,pa(q.map(i=>i.name)),B,{...d,...g>v?{samples:v}:{},variables:q},N,F),K=g>v&&"samples"in w?{...w,samples:g}:w,I=Q(t,K,d,u,a).trim();return{name:D(l.name),text:`${[S,...j(I)].join(`
`)}

${O}

${I}
`}}const{input:f}=_(),C=M();if(!f)return da(null);const E={};if(m(t)){const s={...aa(t,a).defaults,...T(e,n)};Number(s.samples)>c&&(s.samples=c),E[t]=await W(t,...ea(t,f),ta(t,s,u,C,n.models,n.settings),N,F)}const b=s=>ia(f,{modelName:C.name,bootstrap:null,analyses:s,nboot:c},a),p=b(E),$=[`# ${a(`O bootstrapping está com ${c} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${c} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(t)&&p===b({})?[`# ${a(`${l.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${l.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return $.push(...j(p)),m(t)&&p!==b({})&&$.push(`# ${a("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(t)?D(l.name):sa(a).scriptFile,text:`${S}
${$.join(`
`)}

${p}`}}export{ba as readyKeys,da as readyScript};
