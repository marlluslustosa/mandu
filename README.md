<img src="frontend/public/mandu.svg" alt="" width="140">

# Mandu

Até a versão 3.0, a ferramenta se chamava PLS-SEM Web. O nome homenageia Mandu Ladino, líder da resistência indígena no Piauí, no Maranhão e no Ceará no início do século XVIII; o menu **Ajuda, Quem foi Mandu Ladino** conta a história, com as fontes.

Análise de dados no navegador, com a modelagem de equações estruturais por mínimos quadrados parciais (PLS-SEM) no centro: desenhe o modelo ou use só os dados, calcule e leia o relatório com o critério e a fonte de cada valor.

A aparência pode ser a original, SPSS-like (menus Dados, Transformar e Analisar), SmartPLS-like (botões grandes, modelo em azul e amarelo), Stata-like (linha de comando, histórico e variáveis) ou RStudio-like (os exemplos e os seus dados abrem com o código em R já escrito e um passo a passo). As funções e os resultados são os mesmos. SPSS, SmartPLS, Stata e RStudio são marcas de seus titulares, sem vínculo com o Mandu.

- **Sem instalação e sem cadastro.** Os dados ficam no computador de quem usa.
- **Gestos conhecidos.** Quem usa SmartPLS encontra os mesmos comandos; o menu Ajuda traz a correspondência.
- **Funciona sem internet** depois da primeira visita, e pode ser instalado como aplicativo.
- **R opcional.** O programa funciona sem ele. Quem quiser pode ver o código `seminr` do modelo, rodar o próprio script em uma tela RStudio-like, com pacotes, ou ligar o R instalado no computador.

## O que faz

| Etapa | Recursos |
|---|---|
| Dados | CSV (vírgula ou ponto e vírgula, vírgula decimal, UTF-8 ou Windows-1252), XLSX, ODS, XLS, SPSS (`.sav`, `.zsav`) e Stata (`.dta`); códigos de ausente; estatísticas descritivas; correção de um valor com um clique; matriz de correlação ou covariância no lugar dos casos; preparo das colunas (inverter escala, preencher brancos, escolher casos, trocar valores, faixas, média ou soma) |
| Modelo | Arrastar indicadores, montar a partir dos dados, tabela de hipóteses, reflexivo e formativo, item único, moderação, constructos de ordem superior (dois estágios), modelo em texto no estilo do lavaan, comparação de versões, alinhar e organizar, desfazer, vários modelos por projeto |
| Arrumar os dados | Ao importar (ou colar do Excel), reconhece escala, categoria e número em cada coluna, aponta erros de digitação, respostas fora da escala e linhas repetidas, tira título, total, “anos” e “R$”, e separa várias respostas na mesma célula. Pontos da escala podem ser tirados ou juntados. As trocas ficam no relatório e no código R |
| Cálculo | Algoritmo PLS (ponderação por caminhos, fatorial ou centroide), PLS consistente, itens ordinais (OrdPLSc), correlações robustas, GSCA, componentes principais e soma dos itens, pesos amostrais, bootstrapping com intervalo percentil, BC ou BCa, teste de ajuste exato, PLSpredict com CVPAT |
| Mais análises | Comparação de grupos (MICOM, permutação e PLS-MGA), condições necessárias (NCA), comparação de modelos (BIC, AIC e CVPAT), plausibilidade do modelo diante dos vizinhos (BPP), relações em curva, tamanho da amostra, reflexivo ou formativo (CTA-PLS), análise de redundância, endogeneidade (cópula gaussiana e Hausman), grupos escondidos (FIMIX-PLS), segmentos pela predição (PLS-POS e REBUS-PLS), árvore de grupos (PATHMOX), contribuição do mediador (PCM), combinações que bastam (fsQCA), o mesmo modelo pelo CB-SEM (com ajuste, moderação por produto de itens, bootstrapping e Bollen-Stine) e invariância da mensuração |
| Outras análises, sem modelo | Respostas sem atenção (consistência pessoal reamostrada, distância e sequências iguais); exame dos dados (ausentes, teste de Little, normalidade e casos distantes); regressão linear, logística, ordinal, multinomial e de contagem, com conferência das suposições, importância de cada variável e efeito em pontos percentuais; dados em painel (efeitos fixos, aleatórios e painel dinâmico), erros-padrão por grupo, variáveis instrumentais, probit, tobit, regressão quantílica, seleção de Heckman, logística condicional, multinível para sim ou não e contagens, zeros em excesso, proporções, regressão gama e regressão descontínua; mediação e moderação com variáveis observadas |
| Estatística geral, sem modelo | Descritivas (média, mediana, desvio-padrão, quartis, assimetria e curtose), com raincloud, histograma e barras, por grupo; comparação de médias (t, ANOVA, ANCOVA, MANOVA, medidas repetidas e testes por ordem, com fator de Bayes); tabela cruzada; risco e razão de chances, com Mantel-Haenszel, taxas e valor E; pesquisas com pesos, estratos e conglomerados; mudança de resposta nas mesmas pessoas (McNemar); modelos log-lineares; agrupamentos (k-médias e hierárquico); árvore de decisão (CART); floresta aleatória, com explicação de cada previsão (SHAP); escolha de variáveis (lasso e rede elástica); rede neural comparada à regressão; correlação; análise fatorial e componentes principais; confiabilidade; concordância; discriminante e canônica; análise de correspondência e escalonamento multidimensional; ROC, com curva de decisão; sobrevivência, com Cox, riscos competitivos e curvas paramétricas; séries no tempo, com ARIMA, GARCH, VAR e correção de erros (VEC); meta-análise; tamanho da amostra |
| Modelos avançados | Redes psicológicas, com estabilidade e comparação de grupos; pessoas dentro de grupos; mudança ao longo do tempo; tipos de pessoas; teoria de resposta ao item; perguntas que mudam conforme o grupo; comparação de pessoas parecidas, por pares ou pesos; diferenças em diferenças, também com entradas em datas diferentes; controle sintético, para a mudança que aconteceu em um lugar só; redes bayesianas; superfície de resposta; duplas; simulação de poder para o modelo; busca de setas e modelos equivalentes |
| Relatório | Coeficientes, efeitos indiretos e totais, cargas, pesos, R², f², confiabilidade, AVE, HTMT, Fornell-Larcker, cargas cruzadas, VIF, ajuste do modelo (SRMR, d_ULS, d_G, NFI), HTMT2, Q², importância e desempenho, mediação, moderação (com faixa de Johnson-Neyman e mediação moderada) e um rascunho do texto dos resultados; critérios de Hair et al. (2021), com a página, e limites de outras fontes para comparar; Word, Excel, HTML, LaTeX, CSV, JSON, SVG e PNG; figura para revista em 300 ou 600 dpi, lista para revisores e pacote de replicação |
| Relatório de análise | **Exportar, Relatório de análise** escreve o texto dos resultados, por regras e sem inteligência artificial, na ordem das etapas do livro de Hair et al.: o que é cada etapa e cada indicador, quem o propôs, o que cada teste responde, a decisão, o que ela significa para as variáveis pelo nome, os limites e um parecer sobre o modelo. Vale para o PLS-SEM e para as análises só com os dados; sai em Word, PDF ou ODT |
| Tela RStudio-like | Menu **R**: script, console, ambiente, arquivos, gráficos e pacotes. Envie a tabela e o `.R` e rode no navegador; os pacotes que o código usa são instalados na hora, quando existem para o navegador (repositório público do projeto webR), e as versões ficam no projeto. RStudio é marca da Posit Software, PBC, que não participa do Mandu |
| Registro | Tudo o que o usuário faz fica guardado, passo a passo; **Exportar, Passos da execução** gera um documento em PDF ou ODT, no formato ABNT |
| Projeto | Recarregar a página continua de onde parou; **Exportar, Projeto completo** leva tudo em um arquivo `.mandu`, e **Importar** continua em outro computador (os `.plsweb` antigos também abrem) |
| Exemplos | Pelo menos dois para cada análise, na página inicial: escolha a pergunta, e os dados abrem com a análise preenchida. Os dados vêm de estudos publicados e de pacotes do R, com a fonte na tela; três conjuntos são simulados e dizem isso |
| Arquivo de replicação | **Exportar, Arquivo de replicação** leva dados, modelo e cálculos, com opções e sementes. Quem o abre em **Importar** refaz o estudo passo a passo, com as janelas já preenchidas, ou tudo de uma vez, e a ferramenta compara cada número com o do autor |
| Análise guiada | **Fazer análise guiada**, na página inicial: escolha a pergunta, e a ferramenta mostra onde clicar em cada passo, até o relatório. Vale para todas as análises, com um exemplo ou com os dados de quem usa |
| Ajuda | Tutorial guiado, vídeo e passo a passo por tela |

A interface está em português e inglês.

## Usar neste computador

Requer Node.js 20.19 ou mais novo.

```bash
./start.sh
```

Na primeira vez, o comando instala as dependências e compila. Depois, abra `http://localhost:5173`.

### Com o R local

É opcional. Na ferramenta, abra o menu **R, Motor de cálculo, R local**:

- **Windows:** baixe `abrir-mandu.cmd` e dê dois cliques. Ele acha o R instalado e abre a ferramenta.
- **Mac, Linux ou RStudio:** cole no console do R a linha que a tela mostra, `source("endereço/abrir.R")`.

Os dois instalam na primeira vez o que falta (`seminr`, `jsonlite`, `httpuv` e o pacote `mandu`, gerado na compilação) e depois só atualizam o `mandu` quando o site muda. Sem internet, `mandu::abrir()` abre a versão já instalada.

A página e os cálculos são servidos só em `127.0.0.1`, com uma chave por sessão. A porta é a 27613 ou, se ela estiver ocupada, outra livre. O navegador guarda os projetos por porta.

## Como funciona

```mermaid
graph LR
    UI[Interface<br>React, React Flow] --> C{Contrato JSON}
    C --> N[Núcleo rápido<br>TypeScript em Web Workers]
    C --> W[R no navegador<br>webR + seminr]
    C --> L[R local<br>pacote mandu]
```

Os três motores recebem o mesmo pedido e devolvem o mesmo formato. O núcleo rápido é o padrão. Ele reproduz o `seminr` 2.5.0 em 21 modelos de referência, com diferença relativa máxima de 1e-7, e usa o mesmo gerador aleatório do R, por isso a mesma semente dá as mesmas subamostras. O menu **R, Conferir com o seminr** repete essa comparação com o modelo do usuário.

O bootstrapping usa o processador do computador. O diálogo mede a máquina e mostra o tempo esperado antes de começar.

## Desenvolvimento

```bash
cd frontend
npm ci
npm run dev        # http://localhost:5173, sem o R local
npm run lint
npm test           # cálculo, importação, código R, registro e documento
npm run build      # gera dist/ e dist/mandu.tar.gz
npm run e2e        # interface e motores em R; precisa de dist/ e de um Chromium
```

| Pasta | Conteúdo |
|---|---|
| `frontend/src/core` | Núcleo de cálculo |
| `frontend/src/engines` | Os três motores |
| `frontend/src/editor`, `views`, `dialogs` | Telas |
| `frontend/src/report` | Relatório, critérios, referências, exportação e código R |
| `frontend/src/audit` | Registro do que o usuário faz e agrupamento em passos |
| `frontend/src/document` | Documento de passos: textos, blocos, PDF e ODT. Como citar a ferramenta está em `tool.ts` |
| `frontend/public/fonts` | Fontes livres do PDF, preparadas por `frontend/scripts/fontes.py` |
| `frontend/public/videos.json` | Endereço (MP4) e duração do vídeo de cada tela |
| `frontend/vendor/r-wasm` | Pacotes R compilados para o navegador |
| `r/mandu` | Pacote R; `inst/motor/motor.R` é o mesmo arquivo usado no navegador |
| `r/abrir.R` | Instala o que falta e abre o R local; publicado com a página |
| `frontend/src/analyses` | Análises complementares: cálculo, opções e seção do relatório |
| `r/testes` | Geram os valores de referência dos testes, com `seminr`, `cSEM`, `modelbpp`, `lavaan` e `haven` |

## Publicar

O resultado é um site estático: publique `frontend/dist`. Há configuração pronta para GitHub Pages, Netlify e Vercel. Não são necessários cabeçalhos especiais.

Para o Cloudflare, `docs/roteiros-videos/publicar/publicar.sh` envia a ferramenta ao Pages e os vídeos ao R2; o passo a passo está em `docs/roteiros-videos/README.md`.

## Referências

- Hair, J. F., Hult, G. T. M., Ringle, C. M., & Sarstedt, M. (2022). *A Primer on Partial Least Squares Structural Equation Modeling (PLS-SEM)* (3rd ed.). Sage.
- Hair, J. F., et al. (2021). *Partial Least Squares Structural Equation Modeling (PLS-SEM) Using R*. Springer.

## Autor

Desenvolvido por Marllus Lustosa: [marllus.com/sobre](https://marllus.com/sobre). Código-fonte: [github.com/marlluslustosa/mandu](https://github.com/marlluslustosa/mandu).

## Licença

Copyright (C) 2026 Marllus Lustosa. Distribuído sob a [GNU General Public License, versão 3](LICENSE), a mesma do `seminr`, que acompanha a ferramenta. As licenças dos pacotes R incluídos estão em `frontend/vendor/r-wasm/LEIAME.md`.
