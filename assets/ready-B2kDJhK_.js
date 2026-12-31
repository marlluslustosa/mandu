import{n as Y,k as H,v as Q,d as U,G as V,b4 as X,b5 as z,aJ as Z,o as D,b6 as ee,b7 as I,b8 as te,b9 as L,ba as ae,q as P,ag as se,bb as oe,bc as ne,w as re,bd as ie,t as ce,a1 as le,x as me}from"./index-CsmvJ3LV.js";import{p as pe,b as de}from"./Studio-erT_Q8JZ.js";import"./word-Bt1cropK.js";import"./browser-ChXyfB1-.js";import"./eraser-aoFyT3kZ.js";const l=100,v=20,ue=[...de,"mclust"],m=t=>le.includes(t),T=t=>t.startsWith("model:")&&!m(z(t))?"model:pls":t;function Oe(t,r){if(r)return[T(r)];const e=[...new Set(ie(t).map(T))];return e.length?e:P().input?["model:pls"]:[]}const W=t=>`${t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,be=t=>({indicators:t,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function he(t){const{lang:r}=Y.getState(),e=ce(r),o=H.getState().project,p=o.dataset,{object:b,file:_}=Q(e),O=`${b} <- read.csv("${_}", check.names = FALSE, na.strings = "")`,R=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!t)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${R}

# ${e("Ler e conferir","Read and check")}
${O}
str(${b})
summary(${b})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const c=U(t,e),x=V(o.example??""),y=X(t,o),j=[`# ${y?y.ask[r]:c.question}`,...x?[`# ${e("Dados","Data")}: ${x.source[r]}`]:[],R].join(`
`),S=s=>pe(s).filter(n=>ue.includes(n)).map(n=>`# ${e(`O pacote ${n} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${n} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),F=new AbortController().signal,N=()=>{},a=z(t);if(t.startsWith("data:")){const s=Z(a,e),n=D(),k=n?.constructs.flatMap(i=>i.items)??[],q=ee(p,a),u={...s.defaults,roles:s.start?.(k)??s.defaults.roles,...I(t,o),...q?{weight:q}:{},...s.blocks?{blocks:Object.fromEntries(n?.constructs.flatMap(i=>i.items.map(K=>[K,i.name]))??[])}:{}},{variables:M,data:B,more:G}=te(p,u),$=Number(u.samples),w=await L(a,be(M.map(i=>i.name)),B,{...u,...$>v?{samples:v}:{},...G,variables:M},N,F),J=$>v&&"samples"in w?{...w,samples:$}:w,A=ae(a,J,u,p,e).trim();return{name:W(c.name),text:`${[j,...S(A)].join(`
`)}

${O}

${A}
`}}const{input:h}=P(),C=D();if(!h)return he(null);const E={};if(m(a)){const s={...se(a,e).defaults,...I(t,o)};Number(s.samples)>l&&(s.samples=l),E[a]=await L(a,...oe(a,h),ne(a,s,p,C,o.models,o.settings),N,F)}const f=s=>me(h,{modelName:C.name,bootstrap:null,analyses:s,nboot:l},e),d=f(E),g=[`# ${e(`O bootstrapping está com ${l} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${l} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(a)&&d===f({})?[`# ${e(`${c.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${c.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return g.push(...S(d)),m(a)&&d!==f({})&&g.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(a)?W(c.name):re(e).scriptFile,text:`${j}
${g.join(`
`)}

${d}`}}export{Oe as readyKeys,he as readyScript};
