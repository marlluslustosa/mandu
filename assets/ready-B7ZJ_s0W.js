import{j as G,m as H,Z as J,b as Q,o as U,bp as V,A as _,C as X,W as M,bq as ee,B as W,br as te,bs as D,bt as ae,Y as z,I as se,bu as oe,bv as ne,_ as re,bw as ie,t as ce,ar as le,$ as me}from"./index-BFnFCVzy.js";import{p as pe,b as ue}from"./Studio-CuQIXER9.js";import"./word-BaPK9XCh.js";import"./browser-ChXyfB1-.js";import"./eraser-D9tnmxbz.js";const l=100,v=20,de=[...ue,"mclust"],m=t=>le.includes(t),L=t=>t.startsWith("model:")&&!m(_(t))?"model:pls":t;function Oe(t,r){if(r)return[L(r)];const e=[...new Set(ie(t).map(L))];return e.length?e:z().input?["model:pls"]:[]}const T=t=>`${t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,be=t=>({indicators:t,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function he(t){const{lang:r}=G.getState(),e=ce(r),o=H.getState().project,p=o.dataset,{object:b,file:B}=J(e),O=`${b} <- read.csv("${B}", check.names = FALSE, na.strings = "")`,R=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!t)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${R}

# ${e("Ler e conferir","Read and check")}
${O}
str(${b})
summary(${b})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const c=Q(t,e),y=U(o.example??""),x=V(t,o),j=[`# ${x?x.ask[r]:c.question}`,...y?[`# ${e("Dados","Data")}: ${y.source[r]}`]:[],R].join(`
`),S=s=>pe(s).filter(n=>de.includes(n)).map(n=>`# ${e(`O pacote ${n} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${n} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,C=()=>{},a=_(t);if(t.startsWith("data:")){const s=X(a,e),n=M(),P=n?.constructs.flatMap(i=>i.items)??[],q=ee(p,a),d={...s.defaults,roles:s.start?.(P)??s.defaults.roles,...W(t,o),...q?{weight:q}:{},...s.blocks?{blocks:Object.fromEntries(n?.constructs.flatMap(i=>i.items.map(Z=>[Z,i.name]))??[])}:{}},{variables:A,data:Y,more:k}=te(p,d),g=Number(d.samples),w=await D(a,be(A.map(i=>i.name)),Y,{...d,...g>v?{samples:v}:{},...k,variables:A},C,F),K=g>v&&"samples"in w?{...w,samples:g}:w,I=ae(a,K,d,p,e).trim();return{name:T(c.name),text:`${[j,...S(I)].join(`
`)}

${O}

${I}
`}}const{input:h}=z(),N=M();if(!h)return he(null);const E={};if(m(a)){const s={...se(a,e).defaults,...W(t,o)};Number(s.samples)>l&&(s.samples=l),E[a]=await D(a,...oe(a,h),ne(a,s,p,N,o.models,o.settings),C,F)}const f=s=>me(h,{modelName:N.name,bootstrap:null,analyses:s,nboot:l},e),u=f(E),$=[`# ${e(`O bootstrapping está com ${l} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${l} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(a)&&u===f({})?[`# ${e(`${c.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${c.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return $.push(...S(u)),m(a)&&u!==f({})&&$.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(a)?T(c.name):re(e).scriptFile,text:`${j}
${$.join(`
`)}

${u}`}}export{Oe as readyKeys,he as readyScript};
