# Vídeo 64. Achar respostas sem atenção

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `careless` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Questionário simulado com desatentos (n = 300) e 25 perguntas de personalidade (n = 2.800) |
| Pré-requisito | Vídeo 13 |
| Autor | Marllus Lustosa |

## Objetivo

Encontrar quem marcou qualquer coisa só para terminar o questionário, entender o que cada indício mede e decidir o que fazer sem apagar ninguém às cegas.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Quem nunca?

**Tela:** cartão com a pergunta.

**Fala:**
> Você já respondeu um questionário sem ler? Marcou qualquer coisa, só para acabar logo?
> Pois é. Agora pense nos seus dados. Alguém fez isso com você também.
> Essas respostas entram na conta como se fossem de verdade. Elas bagunçam as relações e podem mudar a sua conclusão.

### Cena 2. Quem lê combina consigo mesmo

**Tela:** cartão: tabela com as metades de cada assunto, para duas pessoas.

**Fala:**
> A ideia é simples. Um bom questionário faz várias perguntas sobre o mesmo assunto. Divido as perguntas de cada assunto em duas metades.
> Quem leu combina consigo mesmo: alto nas duas, ou baixo nas duas.
> Quem não leu se contradiz o tempo todo.
> Esse é o índice de consistência pessoal. Como a divisão é sorteada, a ferramenta repete o sorteio várias vezes e tira a média.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use com questionários de escala que tenham vários assuntos. Quanto mais assuntos, melhor.
> Faça isso antes de calcular o modelo, e não depois de ver se o resultado agradou.
> E deixe de fora idade, renda e códigos. Só entram as perguntas de escala.

### Cena 4. Abrir o exemplo

**Tela:** exemplo do questionário com desatentos; Mais opções.

**Fala:**
> Neste exemplo, os dados foram simulados. São 300 pessoas, e nós sabemos que 90 delas marcaram qualquer coisa.
> São 60 perguntas, de 15 assuntos.
> Em Mais opções, o corte: abaixo de 0,30, a pessoa merece um olhar. É um ponto de partida, e não uma lei.
> Iniciar.

### Cena 5. Quantas pessoas?

**Tela:** O que fazer e tabela Quantas pessoas têm cada indício.

**Fala:**
> A resposta vem primeiro: 89 pessoas têm algum indício, e 56 têm sinal forte.
> 82 pessoas deram respostas incoerentes, que se contradizem.
> E 63 deram uma combinação de respostas muito distante da de todo mundo. É outro jeito de olhar: a distância de Mahalanobis.
> Sinal forte é quando os dois indícios aparecem na mesma pessoa, ou quando ela marcou tudo igual.

### Cena 6. Pessoa por pessoa

**Tela:** tabela Quem merece um olhar.

**Fala:**
> Aqui está a lista, das mais suspeitas às menos. A pessoa da linha 41 vem primeiro.
> A consistência dela é menos 1. Pior não existe: as metades dizem o contrário uma da outra.
> E repare na maior sequência igual: só 4 respostas repetidas. Quem procura apenas quem marcou tudo igual não acharia essa pessoa.

### Cena 7. Os índices acertaram?

**Tela:** tabela Os índices acertaram? e terceiro item de O que fazer.

**Fala:**
> Como o exemplo traz o gabarito, dá para conferir. Os indícios encontraram 84 dos 90 desatentos, e acusaram por engano 5 atentos.
> A área da consistência é 0,991. Um separaria todos, e 0,5 seria sorte.
> Já a sequência mais longa não encontrou ninguém. Sozinha, ela engana.

### Cena 8. Indício não é prova

**Tela:** segundo item de O que fazer; botão Guardar como coluna dos dados.

**Fala:**
> Indício não é prova. A ferramenta não apaga ninguém, e você também não deve apagar no susto.
> O caminho é guardar o resultado como uma coluna dos dados.
> Depois, calcule o modelo com essas pessoas e sem elas. Se a conclusão não muda, ótimo. Se muda, o leitor precisa saber.

### Cena 9. Com poucos assuntos, cuidado

**Tela:** relatório das 25 perguntas de personalidade.

**Fala:**
> Segundo exemplo, com gente de verdade: 2.800 pessoas e 25 perguntas, mas só 5 assuntos.
> Aqui 514 pessoas têm algum indício, mas só 31 pessoas têm sinal forte.
> Com 5 assuntos, a consistência oscila muito, e acusa também quem leu. Por isso, exija um segundo indício.
> Olhe esta pessoa: as 25 respostas iguais. Esse caso, sim, é claro.

### Cena 10. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga que índices usou e com que corte.
> Diga quantas pessoas tinham indício, e quantas saíram.
> E conte o resultado com e sem elas.

### Cena 11. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: olhar só quem marcou tudo igual. Quem marca ao acaso passa batido.
> Outro, bem mais grave: tirar gente até o resultado ficar bom. A regra vem antes do resultado.

### Cena 12. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Abra Mais opções e troque o corte de 30 para 55. Quantas pessoas a mais têm indício?

### Cena 13. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Quem lê combina consigo mesmo.
> Dois indícios valem mais que um.
> E compare com e sem essas pessoas, contando os dois resultados.

## Como escrever no artigo

> A atenção às respostas foi avaliada pela consistência pessoal reamostrada (25 divisões, corte de 0,30) e pela distância de Mahalanobis (p < 0,001). De 300 participantes, 89 tinham ao menos um indício e 56 tinham os dois. As análises foram refeitas sem esses participantes, e os dois resultados são apresentados.

## Erros comuns

- Procurar só quem marcou a mesma resposta em tudo.
- Usar a consistência com poucos assuntos, sem um segundo indício.
- Escolher o corte depois de ver o resultado do modelo.
- Excluir pessoas sem contar quantas e por quê.

## Exercício para a descrição do vídeo

Abra Mais opções e troque o corte de 30 para 55. Quantas pessoas a mais têm indício?
