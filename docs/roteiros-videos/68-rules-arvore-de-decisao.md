# Vídeo 68. Montar uma árvore de decisão

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `rules` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Passageiros do Titanic (n = 1.309) e cirurgia de coluna em crianças (n = 81) |
| Pré-requisito | Vídeo 21 |
| Autor | Marllus Lustosa |

## Objetivo

Transformar os dados em perguntas de sim ou não que levam a uma previsão, ler as regras e conferir se elas acertam em casos novos.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Quem sobreviveu ao Titanic?

**Tela:** cartão com a pergunta.

**Fala:**
> Vamos jogar um jogo. Penso em um passageiro do Titanic, e você precisa adivinhar se ele sobreviveu.
> Você só pode fazer perguntas de sim ou não. É homem? É criança? Viajava em que classe?
> Qual pergunta você faria primeiro? A que mais ajuda, claro.

### Cena 2. A árvore joga esse jogo

**Tela:** cartão: uma árvore pequena, com raiz, pergunta e pontas.

**Fala:**
> A árvore de decisão faz exatamente isso. Começa com todo mundo junto e procura a pergunta que mais separa.
> Em cada lado, procura a próxima. E assim por diante, até chegar às pontas, que dão a previsão.
> O bom dela é que qualquer pessoa entende. Basta seguir os galhos.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando você quer regras fáceis de explicar, para um médico, um gerente ou um professor.
> E quando você desconfia que uma coisa depende da outra. A árvore acha essas combinações sozinha.
> Para testar hipóteses, com valor-p, o caminho é a regressão.

### Cena 4. Abrir o exemplo

**Tela:** exemplo do Titanic; resultado e o que pode ajudar.

**Fala:**
> Abro o exemplo do Titanic. O resultado que quero prever é se a pessoa sobreviveu.
> O que pode ajudar: sexo, idade e classe. Só entre com o que se sabia antes do resultado.
> Iniciar.

### Cena 5. Ler a árvore

**Tela:** A árvore de Sobreviveu.

**Fala:**
> Aqui está ela. No alto, todos os 1046 passageiros com os dados completos. A maioria não sobreviveu: 59%.
> A primeira pergunta é se era homem. É a que mais separa.
> Se sim, desça pela esquerda. Se não, pela direita. A cor mostra a previsão, e a porcentagem, quantos tiveram mesmo aquele resultado.

### Cena 6. As regras, em palavras

**Tela:** tabela As regras, em palavras.

**Fala:**
> Quem não gosta de desenho pode ler as regras em palavras. Mulher da 1ª ou da 2ª classe: 93% sobreviveram.
> Homem com mais de 9 anos: 82% morreram.
> E os meninos? Nas duas primeiras classes, todos os 14 se salvaram. Na 3ª, a maioria não.
> Mulheres e crianças primeiro, sim. Mas a classe também pesou.

### Cena 7. Nem toda ponta é firme

**Tela:** última regra: mulheres da terceira classe.

**Fala:**
> Cuidado com esta aqui. Mulher da 3ª classe: a árvore prevê que não sobreviveu.
> Mas só 54% tiveram esse resultado. É quase cara ou coroa.
> E uma ponta com 7 casos é pouca gente. Olhe sempre a porcentagem e o número de casos juntos.

### Cena 8. Acerta em casos novos?

**Tela:** segundo item de O que fazer e tabela Acerta em casos que não viu?

**Fala:**
> Uma árvore grande decora os dados. Por isso, a ferramenta esconde uma parte dos casos, monta a árvore sem eles e vê se acerta.
> Ela acerta 79%. Quem apostasse sempre que a pessoa morreu acertaria 59%. Há um ganho de verdade.
> Mas não por igual. Entre os que morreram, acerta 92,7%. Entre os que sobreviveram, só 59,3%.

### Cena 9. Quando ela quase não ajuda

**Tela:** relatório da cirurgia de coluna.

**Fala:**
> Segundo exemplo: 81 crianças operadas da coluna. Quais continuam com a curvatura?
> A árvore ficou com uma pergunta só: qual foi a primeira vértebra operada.
> E acerta 81%, contra 79% de quem apostasse na resposta mais comum. Quase nada de ganho.
> Com tão poucos casos, a árvore muda se poucos deles mudarem. Trate as regras como pistas, e não como protocolo.

### Cena 10. Regra não é causa

**Tela:** seção Critério.

**Fala:**
> Uma regra mostra quem costuma ter cada resultado. Ela não diz o que causou.
> E mais uma coisa, para quem vem do SPSS. Ele costuma usar outro método, o CHAID, que divide por testes de qui-quadrado. A árvore pode sair diferente, e nenhuma das duas está errada.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga o método, CART, e como escolheu o tamanho da árvore.
> Mostre a figura, com o número de casos em cada ponta.
> E o acerto em casos novos, ao lado do acerto de quem aposta na resposta mais comum.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: contar o acerto nos mesmos dados que montaram a árvore. Ele sempre parece melhor do que é.
> Outro: usar para prever algo que só se sabe depois, como o número do bote salva-vidas.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo do Titanic, tire o sexo da lista. Qual passa a ser a primeira pergunta?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. A árvore faz perguntas de sim ou não, da mais útil para a menos.
> Leia a porcentagem e o número de casos juntos.
> E o que vale é o acerto em casos novos.

## Como escrever no artigo

> Uma árvore de classificação (CART, n = 1.046) com cinco divisões previu a sobrevivência a partir de sexo, idade e classe. Na validação cruzada com dez partes, acertou 79,1% dos casos, ante 59,2% da resposta mais comum. A primeira divisão foi o sexo; entre as mulheres da primeira e da segunda classe, 93% sobreviveram.

## Erros comuns

- Relatar o acerto nos mesmos casos que montaram a árvore.
- Confiar em pontas com poucos casos.
- Ler as regras como causas.
- Não comparar com quem aposta sempre na resposta mais comum.

## Exercício para a descrição do vídeo

No exemplo do Titanic, tire o sexo da lista. Qual passa a ser a primeira pergunta?
