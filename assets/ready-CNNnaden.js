import{j as Z,n as G,_ as H,d as Q,q as U,bq as V,B as _,D as X,Y as A,br as ee,C as I,bs as te,bt as L,bu as ae,Z as z,J as se,bv as ne,bw as oe,$ as re,bx as ie,t as ce,aq as le,a0 as me}from"./index-DNNcrqAh.js";import{p as pe,b as ue}from"./Studio-D0hG4fi8.js";import"./word-Gwk4Wzk5.js";import"./browser-ChXyfB1-.js";import"./eraser-6x-33ra0.js";const l=100,v=20,de=[...ue,"mclust"],m=t=>le.includes(t),T=t=>t.startsWith("model:")&&!m(_(t))?"model:pls":t;function Oe(t,r){if(r)return[T(r)];const e=[...new Set(ie(t).map(T))];return e.length?e:z().input?["model:pls"]:[]}const W=t=>`${t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,be=t=>({indicators:t,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function he(t){const{lang:r}=Z.getState(),e=ce(r),n=G.getState().project,p=n.dataset,{object:b,file:B}=H(e),O=`${b} <- read.csv("${B}", check.names = FALSE, na.strings = "")`,R=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!t)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${R}

# ${e("Ler e conferir","Read and check")}
${O}
str(${b})
summary(${b})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const c=Q(t,e),x=U(n.example??""),y=V(t,n),j=[`# ${y?y.ask[r]:c.question}`,...x?[`# ${e("Dados","Data")}: ${x.source[r]}`]:[],R].join(`
`),S=s=>pe(s).filter(o=>de.includes(o)).map(o=>`# ${e(`O pacote ${o} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${o} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,C=()=>{},a=_(t);if(t.startsWith("data:")){const s=X(a,e),o=A(),P=o?.constructs.flatMap(i=>i.items)??[],E=ee(p,a),d={...s.defaults,roles:s.start?.(P)??s.defaults.roles,...I(t,n),...E?{weight:E}:{},...s.blocks?{blocks:Object.fromEntries(o?.constructs.flatMap(i=>i.items.map(K=>[K,i.name]))??[])}:{}},{variables:D,data:Y,more:k}=te(p,d),g=Number(d.samples),w=await L(a,be(D.map(i=>i.name)),Y,{...d,...g>v?{samples:v}:{},...k,variables:D},C,F),J=g>v&&"samples"in w?{...w,samples:g}:w,M=ae(a,J,d,p,e).trim();return{name:W(c.name),text:`${[j,...S(M)].join(`
`)}

${O}

${M}
`}}const{input:h}=z(),N=A();if(!h)return he(null);const q={};if(m(a)){const s={...se(a,e).defaults,...I(t,n)};Number(s.samples)>l&&(s.samples=l),q[a]=await L(a,...ne(a,h),oe(a,s,p,N,n.models,n.settings),C,F)}const f=s=>me(h,{modelName:N.name,bootstrap:null,analyses:s,nboot:l},e),u=f(q),$=[`# ${e(`O bootstrapping está com ${l} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${l} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(a)&&u===f({})?[`# ${e(`${c.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${c.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return $.push(...S(u)),m(a)&&u!==f({})&&$.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(a)?W(c.name):re(e).scriptFile,text:`${j}
${$.join(`
`)}

${u}`}}export{Oe as readyKeys,he as readyScript};
