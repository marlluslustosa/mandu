import{o as Y,w as J,a2 as Q,g as U,y as V,bs as X,F as W,H as Z,a0 as A,bt as ee,G as D,bu as ae,bv as I,bw as te,a1 as P,N as se,bx as oe,by as ne,a3 as re,bz as ie,t as ce,au as le,a4 as me}from"./index-Dx7C2qrq.js";import{p as pe,b as ue}from"./Studio-iN8YCreu.js";import"./word-DSgwKZpw.js";import"./browser-ChXyfB1-.js";import"./eraser-DxPNVFX1.js";const l=100,v=20,de=[...ue,"mclust"],m=a=>le.includes(a),L=a=>a.startsWith("model:")&&!m(W(a))?"model:pls":a;function ye(a,r){if(r)return[L(r)];const e=[...new Set(ie(a).map(L))];return e.length?e:P().input?["model:pls"]:[]}const T=a=>`${a.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}.R`,be=a=>({indicators:a,constructs:[],paths:[],interactions:[],scheme:"path",missing:"casewise",maxIterations:300,stopCriterion:7});async function he(a){const{lang:r}=Y.getState(),e=ce(r),o=J.getState().project,p=o.dataset,{object:b,file:_}=Q(e),y=`${b} <- read.csv("${_}", check.names = FALSE, na.strings = "")`,O=`# ${e("Rode linha por linha com Ctrl+Enter, ou tudo com Executar tudo.","Run line by line with Ctrl+Enter, or everything with Run all.")}`;if(!a)return{name:e("comecar.R","start.R"),text:`# ${e("Os seus dados já estão em Arquivos.","Your data are already in Files.")}
${O}

# ${e("Ler e conferir","Read and check")}
${y}
str(${b})
summary(${b})

# ${e("Escreva aqui a sua análise","Write your analysis here")}
`};const c=U(a,e),R=V(o.example??""),x=X(a,o),j=[`# ${x?x.ask[r]:c.question}`,...R?[`# ${e("Dados","Data")}: ${R.source[r]}`]:[],O].join(`
`),F=s=>pe(s).filter(n=>de.includes(n)).map(n=>`# ${e(`O pacote ${n} não funciona no navegador. Para essa parte, baixe o script e a tabela e use o R instalado.`,`The ${n} package does not work in the browser. For that part, download the script and the table and use the installed R.`)}`),S=new AbortController().signal,N=()=>{},t=W(a);if(a.startsWith("data:")){const s=Z(t,e),n=A(),B=n?.constructs.flatMap(i=>i.items)??[],M=ee(p,t),d={...s.defaults,roles:s.start?.(B)??s.defaults.roles,...D(a,o),...M?{weight:M}:{},...s.blocks?{blocks:Object.fromEntries(n?.constructs.flatMap(i=>i.items.map(K=>[K,i.name]))??[])}:{}},{variables:q,data:k,more:G}=ae(p,d),$=Number(d.samples),w=await I(t,be(q.map(i=>i.name)),k,{...d,...$>v?{samples:v}:{},...G,variables:q},N,S),H=$>v&&"samples"in w?{...w,samples:$}:w,z=te(t,H,d,p,e).trim();return{name:T(c.name),text:`${[j,...F(z)].join(`
`)}

${y}

${z}
`}}const{input:h}=P(),C=A();if(!h)return he(null);const E={};if(m(t)){const s={...se(t,e).defaults,...D(a,o)};Number(s.samples)>l&&(s.samples=l),E[t]=await I(t,...oe(t,h),ne(t,s,p,C,o.models,o.settings),N,S)}const f=s=>me(h,{modelName:C.name,bootstrap:null,analyses:s,nboot:l},e),u=f(E),g=[`# ${e(`O bootstrapping está com ${l} reamostras, para caber no navegador.
# No artigo, use 10.000, de preferência no R instalado.`,`Bootstrapping is set to ${l} resamples, to fit in the browser.
# For a paper, use 10,000, preferably in the installed R.`)}`,...m(t)&&u===f({})?[`# ${e(`${c.name}: esta análise ainda não tem código em R.
# O código abaixo calcula o modelo; a análise está em Calcular, no Mandu.`,`${c.name}: this analysis does not have R code yet.
# The code below calculates the model; the analysis is in Calculate, in Mandu.`)}`]:[]];return g.push(...F(u)),m(t)&&u!==f({})&&g.push(`# ${e("No navegador, esta análise pode levar vários minutos. O botão Parar interrompe.","In the browser, this analysis may take several minutes. The Stop button interrupts it.")}`),{name:m(t)?T(c.name):re(e).scriptFile,text:`${j}
${g.join(`
`)}

${u}`}}export{ye as readyKeys,he as readyScript};
