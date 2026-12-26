# Vídeo 40. Descobrir grupos escondidos no modelo

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `fimix` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Reputação corporativa (n = 344) e satisfação de clientes de celular (n = 250) |
| Pré-requisito | Vídeo 31 |
| Autor | Marllus Lustosa |

## Objetivo

Verificar se um modelo só serve para todos, escolher o número de segmentos pelos critérios, ler a entropia e procurar quem são essas pessoas.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. A média que não existe

**Tela:** cartão com a pergunta.

**Fala:**
> Metade dos clientes quer café quente. A outra metade, gelado. Você faz a média e serve morno.
> Ninguém gostou.
> Um modelo calculado com todo mundo junto pode fazer a mesma coisa: descrever um cliente que não existe.

### Cena 2. Duas retas em uma

**Tela:** cartão: nuvem única e depois em duas cores com inclinações diferentes.

**Fala:**
> Todos juntos, uma reta de subida média.
> Mas ali dentro há dois grupos. Para um, a satisfação aumenta muito a lealdade. Para o outro, não muda nada.
> O FIMIX procura esses grupos pelos caminhos do modelo, sem você dizer quem é quem.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use como verificação de robustez, para ver se um modelo só serve para todos.
> Se você já tem a coluna que separa, vá direto para Comparar grupos.
> E, se quer tipos pelas respostas, sem modelo, use Tipos de pessoas.

### Cena 4. Abrir o exemplo

**Tela:** exemplo da reputação; Partidas.

**Fala:**
> Abro o exemplo da reputação. A ferramenta vai experimentar de 1 a 5 grupos.
> As partidas são quantas vezes ela recomeça de um ponto diferente. Assim não fica presa em uma solução ruim.
> Iniciar.

### Cena 5. Quantos grupos há?

**Tela:** tabela Quantos grupos há.

**Fala:**
> Em cada coluna, o menor valor aparece em negrito. No BIC, é 1570,1, com 2 segmentos.
> O CAIC concorda. Mas o AIC3 vota em 5, com 1489,1. Ele gosta de dividir demais.
> A regra mais segura é quando AIC3 e CAIC apontam o mesmo número. Aqui não apontam, então seguimos com cautela.

### Cena 6. Bem separados?

**Tela:** coluna Entropia e segundo item de "O que fazer".

**Fala:**
> A entropia, de 0 a 1, diz se dá para saber em que grupo cada pessoa está. Aqui é 0,48.
> O recomendado é passar de 0,50. Ficou abaixo: muita gente poderia estar em qualquer um dos dois.

### Cena 7. O que muda entre eles

**Tela:** tabela O que muda entre os segmentos.

**Fala:**
> Agora os caminhos de cada segmento. Da simpatia para a lealdade: 0,251 no primeiro e 0,729 no segundo.
> O segundo grupo é o do coração: fica porque gosta. São 67 clientes. O primeiro tem 277.

### Cena 8. Mas quem são eles?

**Tela:** tabela Que coluna dos dados se parece com os segmentos.

**Fala:**
> Um grupo sem rosto não serve para nada. A ferramenta procura, nas outras colunas, alguma que acompanhe os segmentos.
> A pergunta qual_5 ajuda a explicar, com ligação de 0,32. É uma pista, não uma identidade.
> O próximo passo é usar essa coluna em Comparar grupos.

### Cena 9. Separados, mas sem rosto

**Tela:** relatório da satisfação de clientes.

**Fala:**
> Segundo exemplo: clientes de celular. A entropia com dois grupos é 0,69. Bem melhor.
> Da imagem para a expectativa, 0,823 em um grupo e 0,212 no outro.
> Só que nenhuma coluna explica quem são. Sem isso, trate como exploratório.

### Cena 10. Cuidado com o círculo

**Tela:** aviso sobre valores-p otimistas.

**Fala:**
> Os grupos foram formados para serem diferentes. Se você testar a diferença entre eles nestes mesmos dados, vai dar significativo.
> É como atirar na parede e depois desenhar o alvo em volta do furo. Confirme com dados novos.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, mostre os critérios para cada número de grupos.
> Dê a entropia e o tamanho de cada segmento.
> E, se um grupo só for o melhor, escreva isso. É um ótimo resultado de robustez.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: aceitar um segmento pequeno demais para calcular o modelo.
> Outro: batizar os grupos sem nenhuma coluna que os explique.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No primeiro exemplo, compare os R² de cada segmento com o do modelo inteiro. Todos ganham com a divisão?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. A média pode descrever ninguém.
> Confie mais quando AIC3 e CAIC concordam e a entropia passa de 0,50.
> E, sem saber quem são, é só uma pista.

## Como escrever no artigo

> A heterogeneidade não observada foi examinada com o FIMIX-PLS (1 a 5 segmentos; 10 partidas; n = 344). O BIC (1.570,1) e o CAIC (1.589,1) indicaram dois segmentos, e o AIC3, cinco. A solução de dois segmentos (277 e 67 casos) teve entropia de 0,48, abaixo de 0,50, e é tratada como exploratória.

## Erros comuns

- Escolher o número de grupos por um critério só.
- Ignorar a entropia baixa.
- Testar a diferença entre segmentos nos mesmos dados.
- Relatar segmentos sem dizer quem são.

## Exercício para a descrição do vídeo

No primeiro exemplo, compare os R² de cada segmento com o do modelo inteiro. Todos ganham com a divisão?
