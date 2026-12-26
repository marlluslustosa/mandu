# Vídeo 46. Descobrir que característica muda o modelo

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `tree` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Reputação corporativa (n = 344) e influenciadores (n = 222) |
| Pré-requisito | Vídeo 31 |
| Autor | Marllus Lustosa |

## Objetivo

Deixar a ferramenta testar todas as colunas e apontar a que mais muda os caminhos, entender a correção por muitas tentativas e confirmar com Comparar grupos.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Qual pergunta separa melhor?

**Tela:** cartão com a pergunta.

**Fala:**
> Lembra do jogo de adivinhar a pessoa? A boa pergunta é a que separa melhor o grupo.
> Usa óculos? Separa muita gente. O nome começa com X? Quase não ajuda.
> A árvore de grupos joga esse jogo com o seu modelo: que característica das pessoas mais muda os caminhos?

### Cena 2. Como ela decide

**Tela:** cartão: um grupo que se divide em dois.

**Fala:**
> Ela pega cada coluna que descreve as pessoas e tenta todas as divisões em dois lados.
> Fica com a divisão em que os caminhos mais diferem.
> Depois repete dentro de cada lado, até que nada mais separe. Daí o nome, árvore.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando você tem várias características e não sabe qual delas importa.
> Se a hipótese já é, por exemplo, a operadora, vá direto a Comparar grupos.

### Cena 4. Abrir o exemplo

**Tela:** exemplo da reputação; dois campos.

**Fala:**
> Abro o exemplo da reputação. Deixo até 2 níveis de divisão. Árvore funda demais ninguém entende.
> E o menor grupo aceito é de 50 pessoas, para não calcular um modelo com meia dúzia de gente.
> Iniciar.

### Cena 5. A divisão encontrada

**Tela:** tabela As divisões.

**Fala:**
> A coluna que mais muda o modelo é serviceprovider, a operadora do cliente.
> De um lado, a operadora 1, com 130 clientes. Do outro, as demais, com 214.
> E o valor-p corrigido é 0,001. A diferença não parece sorte.

### Cena 6. Por que corrigido?

**Tela:** seção Critério, correção.

**Fala:**
> Corrigido por quê? Porque a ferramenta tentou muitas divisões. Quem joga a moeda cem vezes acaba vendo uma sequência estranha.
> A correção cobra essa conta, e deixa a exigência mais alta.

### Cena 7. O que muda entre os lados

**Tela:** tabela Os caminhos em cada grupo.

**Fala:**
> A seta que mais muda vai da simpatia para a satisfação: 0,576 na operadora 1 e 0,312 nas outras.
> Na operadora 1, gostar da empresa pesa quase o dobro. E o modelo explica 0,503 da satisfação, contra 0,214.

### Cena 8. As outras candidatas

**Tela:** abrir "Todas as colunas".

**Fala:**
> Aqui estão todas as colunas testadas. A segunda, qual_3, também separa, com valor-p de 0,021.
> Da terceira em diante, nada passa. Isso também é resultado: essas características não mudam o modelo.

### Cena 9. Uma divisão muito nítida

**Tela:** relatório dos influenciadores.

**Fala:**
> Segundo exemplo: seguidores de influenciadores. O F é 14,62, bem maior. O grupo do influenciador muda muito o modelo.
> Da intenção de compra para o preço que aceitam pagar, 0,338 em um grupo e 0,541 no outro.

### Cena 10. Pista, não prova

**Tela:** quadro "O que fazer" e botão Comparar grupos.

**Fala:**
> A árvore escolheu a divisão olhando os dados. Então ela é uma pista.
> O passo seguinte é este botão, Comparar grupos. Lá você testa a invariância e a diferença de cada caminho.

### Cena 11. Qual das três ferramentas?

**Tela:** cartão comparando as ferramentas de grupos.

**Fala:**
> Para não se perder: se já sabe a coluna, Comparar grupos.
> Se tem as colunas e não sabe qual importa, a árvore.
> E, se a causa pode ser algo que você nem mediu, Grupos escondidos.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, liste todas as colunas testadas, e não só a que deu certo.
> Dê o F e o valor-p corrigido da divisão.
> E a confirmação em Comparar grupos.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: ver a árvore e escrever a hipótese como se fosse de antes.
> Outro: dividir tanto que cada ponta fica com pouca gente.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No primeiro exemplo, peça 1 nível em vez de 2. A primeira divisão continua a mesma?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. A árvore testa todas as colunas por você.
> O valor-p já vem corrigido.
> E, se achou algo, confirme em Comparar grupos.

## Como escrever no artigo

> A heterogeneidade observada foi explorada com o PATHMOX (até 2 níveis; mínimo de 50 casos por grupo; correção de Bonferroni; n = 344). A operadora foi a coluna que mais diferenciou os caminhos (F = 5,07; p corrigido = 0,001), sobretudo o da simpatia para a satisfação (0,58 na operadora 1; 0,31 nas demais). A divisão foi depois testada por análise multigrupo.

## Erros comuns

- Apresentar a divisão encontrada como hipótese prévia.
- Parar na árvore, sem testar invariância e diferença.
- Aceitar grupos pequenos demais.
- Usar perguntas do próprio modelo como característica das pessoas.

## Exercício para a descrição do vídeo

No primeiro exemplo, peça 1 nível em vez de 2. A primeira divisão continua a mesma?
