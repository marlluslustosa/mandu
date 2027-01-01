import{j as Z,n as G,_ as H,d as Q,q as U,bt as V,B as W,D as X,Y as M,bu as ee,C as z,bv as te,bw as I,bx as ae,Z as _,J as se,by as ne,bz as oe,$ as re,bA as ie,t as ce,at as le,a0 as me}from"./index-CLnR-EYf.js";import{p as pe,b as ue}from"./Studio-IYNUf5ss.js";import"./word-D9-FE4YX.js";import"./browser-ChXyfB1-.js";import"./eraser-Dka6jAE2.js";const l=100,v=20,de=[...ue,"mclust"],m=t=>le.includes(t),L=t=>t.startsWith("model:")&&!m(W(t))?"model:pls":t;function ye(t,r){if(r)return[L(r)];const e=[...new Set(ie(t).map(L))];return e.length?e:_().input?["model:pls"]:[]}const T=t=>`${t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,be=t=>({indicators:t,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function he(t){const{lang:r}=Z.getState(),e=ce(r),n=G.getState().project,p=n.dataset,{object:b,file:B}=H(e),y=`${b} <- read.csv("${B}", check.names = FALSE, na.strings = "")`,O=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!t)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${O}

# ${e("Ler e conferir","Read and check")}
${y}
str(${b})
summary(${b})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const c=Q(t,e),R=U(n.example??""),x=V(t,n),j=[`# ${x?x.ask[r]:c.question}`,...R?[`# ${e("Dados","Data")}: ${R.source[r]}`]:[],O].join(`
`),S=s=>pe(s).filter(o=>de.includes(o)).map(o=>`# ${e(`O pacote ${o} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${o} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,C=()=>{},a=W(t);if(t.startsWith("data:")){const s=X(a,e),o=M(),P=o?.constructs.flatMap(i=>i.items)??[],q=ee(p,a),d={...s.defaults,roles:s.start?.(P)??s.defaults.roles,...z(t,n),...q?{weight:q}:{},...s.blocks?{blocks:Object.fromEntries(o?.constructs.flatMap(i=>i.items.map(K=>[K,i.name]))??[])}:{}},{variables:A,data:Y,more:k}=te(p,d),g=Number(d.samples),w=await I(a,be(A.map(i=>i.name)),Y,{...d,...g>v?{samples:v}:{},...k,variables:A},C,F),J=g>v&&"samples"in w?{...w,samples:g}:w,D=ae(a,J,d,p,e).trim();return{name:T(c.name),text:`${[j,...S(D)].join(`
`)}

${y}

${D}
`}}const{input:h}=_(),N=M();if(!h)return he(null);const E={};if(m(a)){const s={...se(a,e).defaults,...z(t,n)};Number(s.samples)>l&&(s.samples=l),E[a]=await I(a,...ne(a,h),oe(a,s,p,N,n.models,n.settings),C,F)}const f=s=>me(h,{modelName:N.name,bootstrap:null,analyses:s,nboot:l},e),u=f(E),$=[`# ${e(`O bootstrapping está com ${l} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${l} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(a)&&u===f({})?[`# ${e(`${c.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${c.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return $.push(...S(u)),m(a)&&u!==f({})&&$.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(a)?T(c.name):re(e).scriptFile,text:`${j}
${$.join(`
`)}

${u}`}}export{ye as readyKeys,he as readyScript};
