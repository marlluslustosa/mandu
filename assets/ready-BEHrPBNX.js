import{m as H,q as J,a0 as Q,e as U,w as V,bq as X,D as _,F as Z,_ as M,br as ee,E as A,bs as te,bt as I,bu as ae,$ as z,L as se,bv as oe,bw as ne,a1 as re,bx as ie,t as ce,as as le,a2 as me}from"./index-D-aMUDuw.js";import{p as pe,b as ue}from"./Studio-BXuqZuPx.js";import"./word-BGOXBDG6.js";import"./browser-ChXyfB1-.js";import"./eraser-COAzxS1J.js";const l=100,v=20,de=[...ue,"mclust"],m=t=>le.includes(t),T=t=>t.startsWith("model:")&&!m(_(t))?"model:pls":t;function Oe(t,r){if(r)return[T(r)];const e=[...new Set(ie(t).map(T))];return e.length?e:z().input?["model:pls"]:[]}const W=t=>`${t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,be=t=>({indicators:t,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function he(t){const{lang:r}=H.getState(),e=ce(r),o=J.getState().project,p=o.dataset,{object:b,file:P}=Q(e),O=`${b} <- read.csv("${P}", check.names = FALSE, na.strings = "")`,R=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!t)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${R}

# ${e("Ler e conferir","Read and check")}
${O}
str(${b})
summary(${b})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const c=U(t,e),x=V(o.example??""),y=X(t,o),j=[`# ${y?y.ask[r]:c.question}`,...x?[`# ${e("Dados","Data")}: ${x.source[r]}`]:[],R].join(`
`),F=s=>pe(s).filter(n=>de.includes(n)).map(n=>`# ${e(`O pacote ${n} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${n} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),S=new AbortController().signal,E=()=>{},a=_(t);if(t.startsWith("data:")){const s=Z(a,e),n=M(),B=n?.constructs.flatMap(i=>i.items)??[],q=ee(p,a),d={...s.defaults,roles:s.start?.(B)??s.defaults.roles,...A(t,o),...q?{weight:q}:{},...s.blocks?{blocks:Object.fromEntries(n?.constructs.flatMap(i=>i.items.map(G=>[G,i.name]))??[])}:{}},{variables:D,data:k,more:K}=te(p,d),g=Number(d.samples),w=await I(a,be(D.map(i=>i.name)),k,{...d,...g>v?{samples:v}:{},...K,variables:D},E,S),Y=g>v&&"samples"in w?{...w,samples:g}:w,L=ae(a,Y,d,p,e).trim();return{name:W(c.name),text:`${[j,...F(L)].join(`
`)}

${O}

${L}
`}}const{input:h}=z(),N=M();if(!h)return he(null);const C={};if(m(a)){const s={...se(a,e).defaults,...A(t,o)};Number(s.samples)>l&&(s.samples=l),C[a]=await I(a,...oe(a,h),ne(a,s,p,N,o.models,o.settings),E,S)}const f=s=>me(h,{modelName:N.name,bootstrap:null,analyses:s,nboot:l},e),u=f(C),$=[`# ${e(`O bootstrapping está com ${l} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${l} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(a)&&u===f({})?[`# ${e(`${c.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${c.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return $.push(...F(u)),m(a)&&u!==f({})&&$.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(a)?W(c.name):re(e).scriptFile,text:`${j}
${$.join(`
`)}

${u}`}}export{Oe as readyKeys,he as readyScript};
