import{as as b,b2 as g,aN as u}from"./index-DUWpacms.js";import{strToU8 as f,zipSync as j}from"./browser-ChXyfB1-.js";const d={"\\":"\\textbackslash{}","{":"\\{","}":"\\}","&":"\\&","%":"\\%",$:"\\$","#":"\\#",_:"\\_","~":"\\textasciitilde{}","^":"\\textasciicircum{}","→":"$\\rightarrow$","×":"$\\times$","−":"$-$","²":"\\textsuperscript{2}","⁻":"\\textsuperscript{$-$}",...Object.fromEntries([..."⁰¹³⁴⁵⁶⁷⁸⁹"].map(e=>[e,`\\textsuperscript{${"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(e)}}`])),"<":"$<$",">":"$>$","≤":"$\\leq$","≥":"$\\geq$","–":"--",...Object.fromEntries([..."₀₁₂₃₄₅₆₇₈₉"].map((e,n)=>[e,`\\textsubscript{${n}}`])),...Object.fromEntries(Object.entries({α:"alpha",β:"beta",γ:"gamma",η:"eta",θ:"theta",λ:"lambda",ρ:"rho",τ:"tau",χ:"chi",ω:"omega",Δ:"Delta",Λ:"Lambda","∞":"infty","●":"bullet","≈":"approx","≠":"neq"}).map(([e,n])=>[e,`$\\${n}$`]))},h=new RegExp(`[${Object.keys(d).map(e=>/[\\^\]-]/.test(e)?`\\${e}`:e).join("")}]`,"g"),r=e=>e.replace(h,n=>d[n]);function O(e,n,i){const o=e.map(a=>[`\\section{${r(a.title)}}`,r(a.lead),"",...(a.text??[]).flatMap(t=>[`\\subsection*{${r(t.title)}}`,...t.text.map(c=>`${r(c.map(s=>s.text).join(""))}
`)]),...a.tables.map(t=>{const c=`l${t.columns.map((l,m)=>g(t,m)?"l":"r").join("")}`,s=l=>`    ${l.map(r).join(" & ")} \\\\`;return["\\begin{table}[htbp]","  \\centering",`  \\caption{${r(t.title&&t.title!==a.title?`${a.title}: ${t.title}`:a.title)}}`,"  \\begin{adjustbox}{max width=\\textwidth}",`  \\begin{tabular}{${c}}`,"    \\toprule",s([t.corner,...t.columns]),"    \\midrule",...t.rows.map(l=>s([l.head,...l.cells.map(m=>u(m,i))])),"    \\bottomrule","  \\end{tabular}","  \\end{adjustbox}",...t.note?[`  \\par\\smallskip\\footnotesize ${r(t.note)}`]:[],"\\end{table}",""].join(`
`)})].join(`
`)).join(`
\\clearpage
`);return`\\documentclass[12pt,a4paper]{article}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage[${i==="pt"?"brazilian":"english"}]{babel}
\\usepackage{booktabs,adjustbox,amsmath}
\\usepackage[margin=2.5cm]{geometry}
\\title{${r(n)}}
\\date{}
\\begin{document}
\\maketitle
${o}
\\end{document}
`}function v(e,n){const[i,o]=n==="pt"?[";",","]:[",","."],a=s=>`"${s.replaceAll('"','""')}"`,t={};let c=0;for(const s of e)for(const l of s.tables){const m=`${String(++c).padStart(2,"0")} ${s.title}${l.title&&l.title!==s.title?` - ${l.title}`:""}`.replace(/[\\/:*?"<>|]+/g," "),x=[[l.corner,...l.columns].map(a).join(i),...l.rows.map($=>[a($.head),...$.cells.map(p=>p.v===null||Number.isNaN(p.v)?"":typeof p.v=="string"||!Number.isFinite(p.v)?a(u(p,n)):String(p.v).replace(".",o))].join(i))];t[`${m}.csv`]=f(`\uFEFF${x.join(`\r
`)}\r
`)}return j(t)}function y(e,n){return JSON.stringify({tool:b.name,title:n,sections:e.map(i=>({id:i.id,title:i.title,...i.text?{text:i.text.map(o=>({title:o.title,paragraphs:o.text.map(a=>a.map(t=>t.text).join(""))}))}:{},tables:i.tables.map(o=>({title:o.title??i.title,columns:[o.corner,...o.columns],rows:o.rows.map(a=>[a.head,...a.cells.map(t=>t.v)]),note:o.note}))}))},null,1)}export{v as toCsvZip,y as toJson,O as toLatex};
