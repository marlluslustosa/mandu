# Vídeo 69. Prever com uma rede neural

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `neural` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Diabetes (n = 532) e medidas de pinguins (n = 342) |
| Pré-requisito | Vídeos 23 e 30 |
| Autor | Marllus Lustosa |

## Objetivo

Treinar uma rede neural pequena no próprio navegador, comparar com a regressão em casos novos e decidir, com o número na mão, se ela vale a pena.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Inteligência artificial ganha sempre?

**Tela:** cartão com a pergunta.

**Fala:**
> Rede neural é a base da inteligência artificial de hoje. Então ela deve prever melhor do que a velha regressão, certo?
> Nem sempre. Com os dados de uma pesquisa comum, muitas vezes ela empata. Às vezes, perde.
> O jeito honesto é pôr as duas para disputar. É o que vamos fazer.

### Cena 2. O que é a rede

**Tela:** cartão: entradas, camada do meio e saída.

**Fala:**
> À esquerda, o que você sabe de cada pessoa: idade, peso, um exame.
> No meio, os neurônios. Cada um mistura as entradas do seu jeito, e aprende curvas e combinações.
> À direita, a previsão. A rede treina ajustando os pesos de cada fio, até errar pouco.

### Cena 3. Aprender ou decorar

**Tela:** cartão: dois alunos antes da prova.

**Fala:**
> Só que existe um perigo. Pense no aluno que decorou as respostas da lista de exercícios.
> Na lista, ele tira dez. Na prova, com questões novas, vai mal. A rede faz igual.
> Por isso, aqui, ela é sempre avaliada em casos que não viu no treino.

### Cena 4. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando o que importa é prever, e não explicar.
> E com muitos casos. A rede tem muitos pesos para ajustar.
> Para testar hipóteses, use a regressão ou o PLS-SEM.

### Cena 5. Abrir o exemplo

**Tela:** exemplo do diabetes; Mais opções.

**Fala:**
> O exemplo tem 532 mulheres. Queremos prever quem tem diabetes a partir de sete informações simples.
> Em Mais opções, a rede tem 5 neurônios no meio. É pequena, de propósito.
> A penalização dos pesos é o freio. Ela impede a rede de decorar.
> Iniciar. O treino acontece aqui mesmo, no seu computador, em poucos segundos. Os dados não saem dele.

### Cena 6. Quem ganhou?

**Tela:** tabela A rede prevê melhor do que a regressão?

**Fala:**
> E o placar? A rede acertou 75,0% dos casos que não viu. A regressão, 78,2%.
> A regressão ganhou. Na área sob a curva, também: 0,853 contra 0,816.
> E o recado da ferramenta é direto: fique com a regressão, que também explica.

### Cena 7. Olha ela decorando

**Tela:** abrir Como a rede foi montada.

**Fala:**
> Quer ver a rede decorando? Nos próprios casos do treino, ela acerta 82,0%.
> Nos casos novos, 75,0%. Essa diferença é a parte decorada. Se alguém lhe mostrar só o primeiro número, desconfie.

### Cena 8. Onde ela erra

**Tela:** tabela Onde a rede acerta e onde erra?

**Fala:**
> E veja onde ela erra. De quem não tem diabetes, acerta 84,8%.
> De quem tem, só 55,4%. Deixou passar 79 mulheres com a doença.
> Em saúde, esse erro custa caro. O acerto geral, sozinho, esconde isso.

### Cena 9. O que pesou na previsão

**Tela:** gráfico Quanto o acerto cai sem cada coluna.

**Fala:**
> A rede não mostra coeficientes. Então a ferramenta faz um teste: embaralha uma coluna e vê quanto o acerto cai.
> Sem a glicose, cai 9,3 pontos. É de longe a mais importante. A idade vem depois, com 3,2.
> Mas isso diz quanto a coluna ajuda, e não se ela aumenta ou diminui o risco. E, claro, não prova causa.

### Cena 10. Um empate

**Tela:** relatório dos pinguins.

**Fala:**
> Segundo exemplo: reconhecer a espécie de um pinguim por quatro medidas do corpo.
> A rede acerta 99,1%. Impressionante! Mas a regressão acerta 98,8%.
> É um empate. O mérito é das medidas, que já separam bem as espécies, e não da rede.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga quantos neurônios a rede tem, a penalização e a semente.
> Dê o acerto em casos novos, e não o do treino.
> E ponha o da regressão ao lado. Sem comparação, 99% não quer dizer nada.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: escolher a rede porque é moderna, sem comparar com nada.
> Outro: aumentar os neurônios até acertar tudo no treino. Ela só decorou melhor.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo do diabetes, troque a penalização de média para muito forte. A rede alcança a regressão?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. A rede serve para prever, e não para testar hipóteses.
> Só vale o acerto em casos novos.
> E, se ela não ganhou da regressão, fique com a regressão.

## Como escrever no artigo

> Uma rede neural com uma camada de cinco neurônios (penalização = 0,1) foi comparada com a regressão logística por validação cruzada em cinco partes (n = 532). A rede acertou 75,0% dos casos (área sob a curva = 0,816), e a regressão, 78,2% (0,853). Como a rede não previu melhor, os resultados da regressão foram mantidos.

## Erros comuns

- Relatar o acerto no treino como se fosse o acerto da previsão.
- Não comparar com um método mais simples.
- Ler a importância das colunas como efeito ou causa.
- Olhar só o acerto geral, sem ver em que grupo a rede erra.

## Exercício para a descrição do vídeo

No exemplo do diabetes, troque a penalização de média para muito forte. A rede alcança a regressão?
