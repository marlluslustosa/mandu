# Vídeo 39. Procurar uma causa escondida

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `copula` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Satisfação de clientes de celular (n = 250) e influenciadores (n = 222) |
| Pré-requisito | Vídeo 23 |
| Autor | Marllus Lustosa |

## Objetivo

Entender o que é endogeneidade, saber quando o teste das cópulas funciona, ler o sinal e escrever com honestidade quando os dados não permitem saber.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Quem puxou os dois?

**Tela:** cartão com a pergunta.

**Fala:**
> Quem toma vitamina adoece menos. Foi a vitamina?
> Talvez não. Quem toma vitamina costuma também dormir bem e fazer exercício. Uma coisa que você não mediu puxa as duas.
> Quando isso acontece, o caminho do seu modelo sai errado. O nome técnico é endogeneidade.

### Cena 2. A causa que ficou de fora

**Tela:** cartão: causa escondida apontando para as duas variáveis.

**Fala:**
> No modelo, a imagem da empresa aumenta a expectativa do cliente.
> Mas e se a propaganda aumentou as duas? O seu número fica inflado, e você não vê por quê.
> A cópula gaussiana procura esse rastro dentro dos próprios dados, sem precisar medir a causa escondida.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use como verificação de robustez, quando você quer sustentar um caminho como efeito.
> Ela só funciona com amostra grande e com uma causa de distribuição bem torta. Se for parecida com a curva normal, o método não enxerga nada.

### Cena 4. Abrir o exemplo

**Tela:** exemplo da satisfação; Subamostras.

**Fala:**
> Abro o exemplo dos clientes de celular. A ferramenta vai testar todos os caminhos.
> Iniciar.

### Cena 5. Primeiro: o teste funciona aqui?

**Tela:** tabela 1, colunas Assimetria e Força do teste.

**Fala:**
> A ferramenta começa pela pergunta que muita gente pula: este teste funciona com os meus dados?
> A imagem tem assimetria de −0,40. Quase simétrica. Com 250 casos, a força do teste é fraca.
> A régua é exigente. Acima de 1.000 casos, pede assimetria de 0,77 ou mais. Com menos gente, ainda maior.

### Cena 6. Depois: há sinal?

**Tela:** tabela 2, primeira linha.

**Fala:**
> Da imagem para a expectativa, o termo da cópula é 0,657, com valor-p de 0,034. Abaixo de 0,05: há sinal de causa escondida.
> O efeito era 0,505, e corrigido vira −0,163. Mudou até de sinal.
> Não troque um pelo outro. Com teste fraco, o corrigido também é incerto. Ele serve de alerta.

### Cena 7. Não consegue dizer

**Tela:** tabela 2, linhas sem conclusão.

**Fala:**
> Nos outros caminhos, a leitura é: o teste não consegue dizer.
> Isso é bem diferente de está tudo bem. Um detector de fumaça sem pilha também não apita.
> No artigo, escreva que os dados não permitem testar, e não que não há endogeneidade.

### Cena 8. Uma segunda pista

**Tela:** tabela 3, teste de Hausman.

**Fala:**
> A ferramenta ainda tenta outro caminho: usar a imagem como instrumento.
> É como descobrir o efeito da chuva na colheita sem depender do fazendeiro, porque ninguém escolhe a chuva.
> Da expectativa para a qualidade, o efeito vai de 0,557 para 1,483. Sinal de que falta algo, talvez uma seta direta da imagem para a qualidade.

### Cena 9. Quando tudo acusa

**Tela:** relatório dos influenciadores, tabela 2.

**Fala:**
> Segundo exemplo, com 222 pessoas. Aqui quatro caminhos dão sinal, todos com teste fraco.
> Um deles vai de 0,676 para −0,508. Um efeito grande não vira o contrário assim.
> Com tão pouca gente, isso conta mais sobre o limite do método do que sobre o seu modelo.

### Cena 10. O que fazer de verdade

**Tela:** cartão com três saídas.

**Fala:**
> O melhor remédio vem antes da coleta. Pense no que pode puxar a causa e o resultado: idade, renda, experiência.
> Meça, e inclua no modelo como controle.
> Ou, quando der, faça um experimento. O sorteio corta o laço com qualquer causa escondida.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga primeiro se o teste era possível, com a assimetria e o número de casos.
> Dê o termo da cópula e o valor-p de cada caminho.
> E defenda, pela teoria, os controles que usou.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: concluir que não há problema porque o valor-p foi alto, com um teste fraco.
> Outro: trocar o seu resultado pelo corrigido, como se ele fosse a verdade.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No seu modelo, escolha uma seta. Que coisa que você não mediu poderia puxar os dois lados dela?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Endogeneidade é uma causa de fora puxando os dois lados.
> Primeiro veja se o teste funciona com os seus dados.
> E não conseguir dizer não é o mesmo que estar tudo bem.

## Como escrever no artigo

> A endogeneidade foi examinada com cópulas gaussianas (1.000 subamostras; n = 250). As variáveis de origem tiveram assimetria fraca (entre −0,72 e −0,17), o que limita o teste. Somente o caminho da imagem para a expectativa mostrou termo significativo (0,66; p = 0,034). Nos demais, os dados não permitem concluir, e a especificação do modelo se apoia na teoria.

## Erros comuns

- Usar o teste com amostra pequena e origem quase normal.
- Ler falta de sinal como ausência de endogeneidade.
- Substituir o coeficiente do modelo pelo corrigido.
- Deixar para pensar nos controles depois da coleta.

## Exercício para a descrição do vídeo

No seu modelo, escolha uma seta. Que coisa que você não mediu poderia puxar os dois lados dela?
