# Vídeo 31. Comparar os caminhos entre grupos

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `groups` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Reputação corporativa, clientes de dois tipos de serviço (n = 125 e 219), e influenciadores (n = 122 e 100) |
| Pré-requisito | Vídeos 1 a 5 |
| Autor | Marllus Lustosa |

## Objetivo

Comparar um modelo PLS-SEM entre dois grupos na ordem certa: primeiro a medida (MICOM), depois os caminhos, e saber quando não comparar.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Vale para todo mundo?

**Tela:** cartão com a pergunta.

**Fala:**
> Seu modelo diz que cliente satisfeito fica. Mas isso vale igual para todo tipo de cliente?
> Talvez, para uns, pese mais a satisfação, e para outros, gostar da empresa.
> Se você junta todos, a média esconde os dois. Neste vídeo, vamos separar e comparar.

### Cena 2. A armadilha de comparar no olho

**Tela:** cartão: dois modelos, 0,60 e 0,44.

**Fala:**
> O erro mais comum é rodar o modelo duas vezes e comparar no olho.
> Um deu 0,60 e o outro, 0,44. Parece diferente. Mas, se você sorteasse os clientes em dois grupos quaisquer, também sairiam números diferentes.
> A pergunta é se a diferença é maior do que a do sorteio. É isso que o teste de permutação faz.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use depois de ter o modelo pronto, com uma coluna que separa os casos: sexo, país, tipo de cliente.
> Cada grupo precisa de gente suficiente para o modelo sozinho.
> Se você acha que há grupos, mas não sabe quais, os vídeos são outros: FIMIX e POS.

### Cena 4. Abrir o exemplo

**Tela:** exemplo da reputação corporativa; coluna e grupos.

**Fala:**
> Abro o exemplo da reputação corporativa. O modelo já vem calculado.
> Aqui, a coluna que separa: o tipo de serviço. E os dois grupos, com 125 e 219 clientes.
> A ferramenta vai embaralhar os clientes entre os grupos 1000 vezes, para saber que diferença o acaso produz.
> Iniciar.

### Cena 5. Primeiro a régua

**Tela:** tabela 1, Os constructos são medidos do mesmo jeito.

**Fala:**
> Antes dos caminhos, a régua. Não adianta comparar alturas se um grupo mediu em centímetros e o outro em polegadas.
> Este teste se chama MICOM. Ele vê se cada constructo é montado do mesmo jeito nos dois grupos.
> Para a competência, a correlação c é 0,993. O mínimo esperado era 0,986, então passou.
> Todos passaram. Podemos olhar os caminhos.

### Cena 6. Agora os caminhos

**Tela:** tabela 2, Os caminhos mudam entre os grupos.

**Fala:**
> Da satisfação para a lealdade, 0,598 no grupo 1 e 0,440 no grupo 2.
> A diferença é 0,159, com valor-p de 0,069. Não passa de 0,05: sem diferença clara.
> A simpatia faz o contrário: 0,206 em um e 0,418 no outro. O valor-p, 0,067, também não basta.

### Cena 7. Quando os testes discordam

**Tela:** abrir "Outros testes da diferença".

**Fala:**
> Há outros dois testes. Para esse mesmo caminho, eles dão 0,041 e 0,046, abaixo de 0,05.
> E agora? Não escolha o que agrada. Quando eles discordam, o honesto é dizer que a evidência está na fronteira.
> A ferramenta conclui pela permutação, que exige menos dos dados.

### Cena 8. Então posso juntar?

**Tela:** abrir "Médias e variâncias" e o quadro "O que fazer".

**Fala:**
> Se as médias e as variâncias também forem iguais, a invariância é completa.
> É o caso aqui, e por isso a ferramenta diz que você pode analisar os casos juntos. Isso também é um bom resultado.

### Cena 9. Quando a régua muda

**Tela:** relatório dos influenciadores, tabela 1.

**Fala:**
> Segundo exemplo: dois grupos que viram influenciadores diferentes.
> A qualidade percebida não passou. A correlação é 0,999 e parece ótima, mas o valor-p é 0,048.
> Quer dizer que os itens pesam diferente em cada grupo. Ela não é exatamente a mesma coisa nos dois.

### Cena 10. O que ainda dá para comparar

**Tela:** tabela 2, linhas marcadas com não comparar.

**Fala:**
> Os caminhos ligados a ela saem marcados: não comparar.
> Os outros continuam valendo. Da intenção de compra para o quanto a pessoa pagaria, 0,338 contra 0,541, com valor-p de 0,053.
> Quase. E quase se escreve como sem diferença clara.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, apresente primeiro o MICOM, passo a passo.
> Depois, os dois coeficientes, a diferença e o valor-p de cada caminho.
> E diga quantos sorteios fez e o tamanho de cada grupo.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: dizer que os grupos diferem porque o caminho foi significativo em um e não no outro. Isso não testa a diferença.
> Outro: ir direto aos caminhos, sem conferir a medida.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Abra a tabela de R² de cada grupo no primeiro exemplo. Em qual deles a lealdade é mais explicada?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Primeiro a medida, depois os caminhos.
> Teste a diferença, e não cada grupo sozinho.
> E, se a régua mudou, não compare.

## Como escrever no artigo

> A invariância composicional foi sustentada para todos os constructos (MICOM, 1.000 permutações). Nenhum caminho diferiu entre os grupos (n = 125 e 219): a maior diferença com evidência na fronteira foi a da satisfação sobre a lealdade (0,60 e 0,44; diferença = 0,16; p = 0,069 na permutação e 0,041 no PLS-MGA).

## Erros comuns

- Comparar a significância de cada grupo em vez da diferença.
- Pular o MICOM.
- Escolher, entre os testes, o que deu significativo.
- Comparar grupos pequenos demais para o modelo.

## Exercício para a descrição do vídeo

Abra a tabela de R² de cada grupo no primeiro exemplo. Em qual deles a lealdade é mais explicada?
