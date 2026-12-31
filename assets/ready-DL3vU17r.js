import{l as H,n as J,I as U,d as V,S as X,aT as Z,aU as _,aV as Q,G as T,aW as aa,aX as W,aY as ea,aZ as A,a_ as ta,H as z,aq as sa,a$ as na,b0 as oa,J as ra,b1 as ia,t as la,h as ca,K as ma}from"./index-BWYuMb2q.js";import{p as pa,b as da}from"./Studio-D-QkVZKz.js";import"./word-CNH9fxOr.js";import"./browser-ChXyfB1-.js";import"./eraser-dvIQddD3.js";const c=100,v=20,ua=[...da,"mclust"],m=e=>ca.includes(e),D=e=>e.startsWith("model:")&&!m(_(e))?"model:pls":e;function Oa(e,r){if(r)return[D(r)];const a=[...new Set(ia(e).map(D))];return a.length?a:z().input?["model:pls"]:[]}const L=e=>`${e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,ha=e=>({indicators:e,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function fa(e){const{lang:r}=H.getState(),a=la(r),n=J.getState().project,p=n.dataset,{object:h,file:P}=U(a),O=`${h} <- read.csv("${P}", check.names = FALSE, na.strings = "")`,R=`# ${a("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!e)return{name:a("comecar.R","start.R"),text:`# ${a("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${R}

# ${a("Ler e conferir","Read and check")}
${O}
str(${h})
summary(${h})

# ${a("Escreva aqui a sua análise","Write your analysis here")}
`};const l=V(e,a),y=X(n.example??""),x=Z(e,n),S=[`# ${x?x.ask[r]:l.question}`,...y?[`# ${a("Dados","Data")}: ${y.source[r]}`]:[],R].join(`
`),j=s=>pa(s).filter(o=>ua.includes(o)).map(o=>`# ${a(`O pacote ${o} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${o} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,N=()=>{},t=_(e);if(e.startsWith("data:")){const s=Q(t,a),o=T(),B=o?.constructs.flatMap(i=>i.items)??[],q=aa(p,t),u={...s.defaults,roles:s.start?.(B)??s.defaults.roles,...W(e,n),...q?{weight:q}:{},...s.blocks?{blocks:Object.fromEntries(o?.constructs.flatMap(i=>i.items.map(G=>[G,i.name]))??[])}:{}},{variables:I,data:K,more:Y}=ea(p,u),g=Number(u.samples),w=await A(t,ha(I.map(i=>i.name)),K,{...u,...g>v?{samples:v}:{},...Y,variables:I},N,F),k=g>v&&"samples"in w?{...w,samples:g}:w,M=ta(t,k,u,p,a).trim();return{name:L(l.name),text:`${[S,...j(M)].join(`
`)}

${O}

${M}
`}}const{input:f}=z(),C=T();if(!f)return fa(null);const E={};if(m(t)){const s={...sa(t,a).defaults,...W(e,n)};Number(s.samples)>c&&(s.samples=c),E[t]=await A(t,...na(t,f),oa(t,s,p,C,n.models,n.settings),N,F)}const b=s=>ma(f,{modelName:C.name,bootstrap:null,analyses:s,nboot:c},a),d=b(E),$=[`# ${a(`O bootstrapping está com ${c} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${c} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(t)&&d===b({})?[`# ${a(`${l.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${l.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return $.push(...j(d)),m(t)&&d!==b({})&&$.push(`# ${a("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(t)?L(l.name):ra(a).scriptFile,text:`${S}
${$.join(`
`)}

${d}`}}export{Oa as readyKeys,fa as readyScript};
