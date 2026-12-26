# Vídeo 55. Pessoas dentro de grupos: a regressão multinível

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `multilevel` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Alunos em 211 escolas (n = 3.766) e satisfação em 48 equipes (n = 531, dados simulados) |
| Pré-requisito | Vídeo 23 |
| Autor | Marllus Lustosa |

## Objetivo

Reconhecer dados aninhados, ler o ICC, entender por que a regressão comum engana e ler os efeitos com os grupos na conta.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Dez irmãos não são dez famílias

**Tela:** cartão com a pergunta.

**Fala:**
> Você entrevista dez irmãos sobre comida. São dez respostas.
> Mas eles comeram na mesma mesa a vida toda. É quase uma família só falando dez vezes.
> Com alunos da mesma escola e funcionários da mesma equipe é igual. Eles se parecem, e a regressão comum não sabe disso.

### Cena 2. Uma linha para cada escola

**Tela:** cartão: linhas paralelas em alturas diferentes.

**Fala:**
> A saída é dar a cada escola a sua própria altura. Todas aprendem com o QI, mas umas partem mais alto.
> Isso é um modelo multinível: um nível são as pessoas, e o outro, os grupos.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando as pessoas vêm de grupos: turmas, hospitais, equipes, cidades.
> O número que manda é o de grupos, e não o de pessoas. O ideal é 50 ou mais.

### Cena 4. Abrir o exemplo

**Tela:** exemplo das escolas; os três campos.

**Fala:**
> Abro o exemplo das escolas da Holanda. O que quero explicar é a nota de linguagem.
> Este campo é a novidade: que grupo cada pessoa tem. Aqui, a escola.
> E o que pode explicar: QI verbal e nível socioeconômico. Iniciar.

### Cena 5. O grupo pesa?

**Tela:** tabela O grupo pesa no resultado.

**Fala:**
> Comece pelo ICC: 22%. É a parte da variação das notas que está entre as escolas.
> O resto está entre alunos da mesma escola. Trocar de escola importa, mas a maior diferença está dentro da sala.
> E a variância real é 4,79 vezes a que a conta comum acharia. Quem ignora os grupos fica confiante demais.

### Cena 6. Os efeitos

**Tela:** tabela Efeito de cada variável.

**Fala:**
> Os efeitos se leem como na regressão. Um ponto a mais de QI verbal traz 2,268 pontos a mais na nota.
> O nível socioeconômico, 0,167, com a mesma inteligência.
> Olhe a primeira linha: o erro-padrão certo é 0,238, e o da conta comum seria 0,112. Menos da metade.

### Cena 7. Dois R²

**Tela:** tabela O modelo explica o resultado.

**Fala:**
> Há dois R². O marginal, 0,388, é o que as variáveis explicam.
> O condicional, 0,510, soma as variáveis e a escola. A distância entre eles é o peso do grupo.

### Cena 8. Escolas fora do esperado

**Tela:** gráfico dos grupos.

**Fala:**
> O gráfico mostra as escolas mais distantes do esperado, já descontando o QI e a renda dos alunos.
> As do alto merecem uma visita: o que elas fazem de diferente? Só não use para fazer ranking. As faixas se cruzam muito.

### Cena 9. Quando o grupo pesa pouco

**Tela:** relatório das equipes.

**Fala:**
> Segundo exemplo: satisfação no trabalho em 48 equipes. São dados simulados pelos autores do estudo.
> O ICC é só 8%. Pouco? Mesmo assim, a variância é 1,80 vez a da conta comum. Não dá para ignorar.
> A liderança negativa derruba a satisfação: −0,535. E menos carga de trabalho a aumenta: 0,784.

### Cena 10. Dentro ou entre?

**Tela:** Mudar as escolhas: campo Comparar.

**Fala:**
> Para ir além, volte às escolhas. O campo Comparar deixa perguntar outra coisa.
> Um exemplo: ter um chefe ruim pesa mais, ou ter um chefe pior do que o que os seus colegas veem? São efeitos diferentes, entre equipes e dentro de cada uma.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga quantas pessoas e quantos grupos.
> Dê o ICC.
> E os efeitos com a faixa, mais os dois R².

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: voltar para a regressão comum porque o ICC é baixo. Com grupos grandes, até um ICC pequeno engana.
> Outro: usar com quatro ou cinco grupos. É pouco para medir a variação entre eles.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo das escolas, tire o nível socioeconômico e rode de novo. O peso da escola aumenta?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Colegas se parecem, e a conta precisa saber disso.
> O ICC diz quanto o grupo pesa.
> E conte grupos, não só pessoas.

## Como escrever no artigo

> A nota de linguagem foi analisada com um modelo multinível com intercepto aleatório (3.766 alunos em 211 escolas). A escola respondeu por 22% da variação (ICC). O QI verbal (b = 2,27; IC 95% [2,16; 2,38]) e o nível socioeconômico (b = 0,17; IC 95% [0,15; 0,19]) previram a nota. R² marginal = 0,39; R² condicional = 0,51.

## Erros comuns

- Ignorar os grupos na análise.
- Informar só o número de pessoas.
- Fazer ranking de grupos com faixas que se cruzam.
- Usar multinível com pouquíssimos grupos.

## Exercício para a descrição do vídeo

No exemplo das escolas, tire o nível socioeconômico e rode de novo. O peso da escola aumenta?
