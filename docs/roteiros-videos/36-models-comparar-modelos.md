# Vídeo 36. Escolher entre modelos rivais

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `models` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Reputação corporativa, quatro modelos (n = 344), e satisfação de clientes, dois modelos (n = 250) |
| Pré-requisito | Vídeos 4 e 8 |
| Autor | Marllus Lustosa |

## Objetivo

Comparar modelos rivais pelo BIC e pela predição, em vez do R², ler a chance de cada um ser o melhor e tratar as sugestões de setas como exploração.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. O mapa grande demais

**Tela:** cartão com a pergunta.

**Fala:**
> Um mapa que mostrasse cada árvore da cidade seria exato, e não caberia no bolso.
> Com modelos é igual. O melhor explica bem com poucas peças.
> Se duas teorias explicam a lealdade do cliente de jeitos diferentes, como escolher? É o que vamos fazer aqui.

### Cena 2. Por que não o R²

**Tela:** cartão: R² sobe com cada peça, BIC desconta.

**Fala:**
> O impulso é escolher o maior R². Só que ele quase sempre sobe quando você põe mais setas, mesmo inúteis.
> O BIC corrige isso: premia o que o modelo explica e cobra uma multa por seta. Ganha o menor.
> E há um segundo juiz: qual deles prevê melhor pessoas que não entraram na conta?

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando duas teorias explicam o mesmo resultado de formas diferentes.
> Desenhe os dois modelos no mesmo projeto. Eles precisam usar os mesmos casos.

### Cena 4. Abrir o exemplo

**Tela:** exemplo da reputação; Repetições.

**Fala:**
> O exemplo da reputação já traz quatro modelos: o simples, o estendido, o de ordem superior e o de moderação.
> Aqui digo quantas vezes repetir a predição, separando casos novos a cada vez.
> Iniciar.

### Cena 5. Quem tem o menor BIC?

**Tela:** tabela Quem explica melhor CUSL.

**Fala:**
> Há uma tabela para cada resultado. Vamos à lealdade, CUSL.
> O modelo simples tem BIC de −261,7, e o estendido, de −261,6. Com números negativos, o menor é o mais longe do zero.
> É praticamente um empate.

### Cena 6. A chance de cada um

**Tela:** coluna Chance de ser o melhor.

**Fala:**
> Esta coluna traduz o BIC em chance. O simples tem 46,7%, e o estendido, 45,5%.
> O de ordem superior, só 3,1%. Esse você pode descartar com calma.
> Para ter evidência forte, um deles precisaria passar de 95%.

### Cena 7. Quem prevê melhor?

**Tela:** colunas Erro de predição, Valor-p e Predição.

**Fala:**
> O segundo juiz: o erro ao prever casos novos. O simples erra 1,560, e o de moderação, 1,553.
> A diferença é mínima, e o valor-p de 0,659 confirma: empata com o atual.

### Cena 8. Decidir em um empate

**Tela:** quadro "O que fazer".

**Fala:**
> Os números empataram. A ferramenta não inventa um vencedor: manda decidir pela teoria.
> No empate, eu ficaria com o simples, e contaria no artigo que o estendido chegou junto.

### Cena 9. Uma seta a mais ou a menos?

**Tela:** tabela Alguma seta a mais ou a menos melhoraria o modelo.

**Fala:**
> A ferramenta também testa mexer no seu modelo, uma seta por vez.
> Tirar a seta da competência para a lealdade melhoraria o BIC em 5,8. Evidência positiva, não mais que isso.
> Cuidado: isto é uma busca nos seus dados. Se mudar, diga que foi exploratório.

### Cena 10. A seta que falta

**Tela:** relatório da satisfação; tabela de setas.

**Fala:**
> No segundo exemplo, dos clientes de celular, a busca encontrou algo grande.
> Uma seta da imagem para a qualidade baixaria o BIC em 133,9. Muito forte.
> Faz sentido? Quem admira a marca talvez perceba mais qualidade. Se a literatura apoia, confirme em outra amostra antes de publicar como sua hipótese.

### Cena 11. O que os dados não sabem

**Tela:** abrir "Que setas os dados não conseguem orientar?".

**Fala:**
> E uma lição de humildade. Da qualidade para o valor, ou do valor para a qualidade? As duas direções se ajustam igual.
> Nenhum cálculo escolhe entre elas. Só a teoria, ou medir em momentos diferentes.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, mostre todos os modelos que comparou, e não só o vencedor.
> Dê o BIC, a chance de cada um e o erro de predição.
> E separe o que era hipótese do que foi descoberto nos dados.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: escolher pelo maior R².
> Outro: aceitar todas as setas sugeridas e escrever como se já soubesse.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Veja a tabela da satisfação, CUSA, no primeiro exemplo. O vencedor é o mesmo da lealdade?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Procure o menor BIC, não o maior R².
> Veja também quem prevê melhor.
> E, se empatar, quem decide é a teoria.

## Como escrever no artigo

> Quatro modelos foram comparados para a lealdade (n = 344). O modelo simples (BIC = −261,7) e o estendido (BIC = −261,6) tiveram chances próximas de ser o melhor (46,7% e 45,5%), e nenhum previu de forma diferente no CVPAT (p > 0,20). O modelo simples foi mantido por parcimônia.

## Erros comuns

- Escolher o modelo pelo R².
- Comparar modelos calculados com casos diferentes.
- Apresentar como hipótese uma seta achada nos dados.
- Dizer que o ajuste provou o sentido da seta.

## Exercício para a descrição do vídeo

Veja a tabela da satisfação, CUSA, no primeiro exemplo. O vencedor é o mesmo da lealdade?
