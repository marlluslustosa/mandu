# Vídeo 67. Agrupar casos parecidos

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `clusters` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Crimes nos 50 estados americanos e medidas de pinguins (n = 342) |
| Pré-requisito | Vídeo 14 |
| Autor | Marllus Lustosa |

## Objetivo

Juntar em grupos os casos com números parecidos, por k-médias ou pelo método hierárquico, escolher quantos grupos ficam e saber até onde confiar neles.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Arrumar a gaveta

**Tela:** cartão com a pergunta.

**Fala:**
> Imagine uma tabela com 50 estados americanos e quatro números de cada um, quase todos sobre crimes.
> Você quer juntar os parecidos, como quem arruma uma gaveta. Só que ninguém disse quais são os grupos.
> A análise de agrupamentos faz essa arrumação pelos números.

### Cena 2. Perto é parecido

**Tela:** cartão: pontos cinza; depois, coloridos em três grupos.

**Fala:**
> Cada ponto é um caso. Números parecidos deixam os pontos perto um do outro.
> A conta junta quem está perto e separa quem está longe.
> Há dois caminhos. Nas k-médias, você diz quantos grupos quer, e cada caso vai para o centro mais próximo.
> No hierárquico, cada caso começa sozinho, e os mais parecidos vão se juntando, até virar um grupo só.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use para descrever pessoas, empresas, cidades ou países, quando os grupos não existem de antemão.
> As colunas precisam ser números. Deixe de fora as que dizem quase a mesma coisa, senão o assunto conta em dobro.
> Se você quer a chance de cada pessoa ser de cada tipo, use os tipos de pessoas, do vídeo 28.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos crimes; método e Mais opções.

**Fala:**
> Abro o exemplo dos estados. Os dados são de 1973.
> O método é o de Ward, um hierárquico que procura grupos bem compactos.
> Deixo os dados dizerem quantos grupos.
> E, em Mais opções, peso igual para todas as colunas. Sem isso, a que tem os números maiores manda sozinha.
> Iniciar.

### Cena 5. Quem são os grupos?

**Tela:** tabelas Quem são os grupos? e Como é cada grupo?

**Fala:**
> Saíram dois grupos: um com 31 estados e outro com 19.
> Quem são eles? No primeiro, as prisões por homicídio são 5,00 por 100 mil pessoas. No segundo, 12,33.
> Por agressão, 116,48 contra 259,32. Mais que o dobro.
> Já a população urbana quase não muda: 63,84% e 68,32%. O que separa os grupos é o crime, e não o tamanho das cidades.

### Cena 6. O desenho das junções

**Tela:** dendrograma.

**Fala:**
> Este desenho se chama dendrograma. Ele conta a história das junções, da esquerda para a direita.
> As que acontecem cedo unem casos muito parecidos. As últimas, bem à direita, unem grupos diferentes.
> Um salto grande antes de uma junção é sinal de que ali havia dois grupos separados.

### Cena 7. Os grupos são nítidos?

**Tela:** tabela Quantos grupos? e primeiro item de O que fazer.

**Fala:**
> E por que dois? Por causa da silhueta. Ela compara a distância de cada caso ao próprio grupo com a distância ao grupo vizinho.
> Com 2 grupos, 0,405, a maior de todas. Com 3, cai para 0,310.
> Mas 0,40 ainda é uma separação fraca. Os grupos se misturam nas bordas. Servem para descrever, e não para carimbar.

### Cena 8. O número ou a teoria?

**Tela:** relatório dos pinguins, k-médias com três grupos.

**Fala:**
> Segundo exemplo: 342 pinguins e quatro medidas do corpo. Usei as k-médias e pedi 3 grupos, porque sei que são três espécies.
> A ferramenta fez, mas avisou: com 2 grupos, a separação seria maior, 0,53.
> Olhe o grupo 2. Eles pesam em média 5076,02 gramas. Os outros, menos de 4 mil. São os grandalhões, e os outros dois se parecem mais.
> Quem decide? Você, com o número e a teoria na mão. E explica no texto por que escolheu.

### Cena 9. A armadilha do teste

**Tela:** quarto item de O que fazer.

**Fala:**
> Agora, a armadilha. Muita gente faz os grupos e depois testa se eles são diferentes nas mesmas colunas.
> Claro que são. Foram montados para isso. É como separar as pessoas pela altura e comemorar que um grupo é mais alto.
> Compare os grupos em outra coluna, que não entrou na conta.

### Cena 10. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga o método, as colunas usadas e se elas tinham o mesmo peso.
> Diga como escolheu quantos grupos, com a silhueta.
> E mostre o tamanho e o perfil de cada um.

### Cena 11. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: achar que os grupos existem porque a conta os deu. Ela sempre dá algum grupo.
> Outro: pôr códigos, como 1 para norte e 2 para sul. A distância entre códigos não quer dizer nada.

### Cena 12. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos estados, troque o método de Ward pelas k-médias. Os grupos continuam com 31 e 19 estados?

### Cena 13. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. O agrupamento junta casos com números parecidos.
> A silhueta diz se os grupos são nítidos.
> E, para comparar os grupos, use outra coluna.

## Como escrever no artigo

> Os 50 estados foram agrupados pelo método de Ward, com as quatro colunas padronizadas. A silhueta média foi maior com dois grupos (0,405, ante 0,310 com três), uma separação fraca. O primeiro grupo (n = 31) tem taxas de prisão abaixo da média; o segundo (n = 19), acima, com 12,33 prisões por homicídio por 100 mil habitantes, ante 5,00 no primeiro.

## Erros comuns

- Testar os grupos nas mesmas colunas que os formaram.
- Não padronizar colunas com escalas muito diferentes.
- Tratar grupos de separação fraca como categorias reais.
- Não contar como o número de grupos foi escolhido.

## Exercício para a descrição do vídeo

No exemplo dos estados, troque o método de Ward pelas k-médias. Os grupos continuam com 31 e 19 estados?
