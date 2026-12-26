# Vídeo 27. Descobrir o que separa os grupos

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `discriminant` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Medidas de pinguins de três espécies (n = 342) e testes em duas escolas (n = 301) |
| Pré-requisito | Vídeo 19 |
| Autor | Marllus Lustosa |

## Objetivo

Ver quais variáveis, juntas, separam grupos conhecidos, medir o acerto contra a aposta no maior grupo e não confundir separar com explicar.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Que bicho é esse?

**Tela:** cartão com a pergunta.

**Fala:**
> Você encontra um pinguim e precisa dizer a espécie. Só tem uma régua e uma balança.
> Um especialista bate o olho e sabe. Ele aprendeu quais medidas denunciam a espécie, e como combiná-las.
> A análise discriminante aprende a mesma coisa, a partir de casos em que a espécie já é conhecida.

### Cena 2. Duas medidas juntas

**Tela:** cartão: dois grupos que se misturam em cada eixo e se separam na diagonal.

**Fala:**
> Veja dois grupos. Olhando só o comprimento do bico, eles se misturam. Só a altura, também.
> Mas, combinando as duas, uma linha inclinada separa quase todo mundo.
> Essa combinação se chama função discriminante. É uma soma das medidas, cada uma com um peso.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando os grupos já são conhecidos: espécie, escola, quem ficou e quem saiu.
> E quando você tem várias medidas em números para distingui-los.
> Se você não sabe quais são os grupos e quer descobri-los, a análise é outra: Tipos de pessoas.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos pinguins; dois campos.

**Fala:**
> Abro o exemplo com 342 pinguins de três espécies. Em Grupos, a espécie.
> E aqui as quatro medidas que podem separá-las: o bico, a nadadeira e o peso.
> Iniciar.

### Cena 5. Acerta o grupo?

**Tela:** tabela Acerta o grupo.

**Fala:**
> Esta tabela cruza a espécie verdadeira com a que o cálculo adivinhou. Na diagonal estão os acertos.
> Dos Gentoo, acertou todos os 123. Dos Chinstrap, 65, e confundiu 3 com Adelie.
> No total, 98,5% de acerto. É ótimo, mas compare com o quê?

### Cena 6. Compare com a aposta cega

**Tela:** segundo item de "O que fazer".

**Fala:**
> Se você chutasse sempre a espécie mais comum, acertaria 44%. O ganho é a distância entre os dois.
> Isso evita uma ilusão. Quando 90 em cada 100 clientes ficam, dizer sempre que ficam acerta 90%, e não serve para nada.
> E cada caso é adivinhado sem participar da conta, para o acerto não parecer melhor do que é.

### Cena 7. O que mais separa

**Tela:** tabela O que mais separa, Função 1.

**Fala:**
> Agora, quais medidas denunciam a espécie. Na função 1, a nadadeira tem 0,48, e a altura do bico, −0,37.
> Sinais contrários: de um lado ficam os de nadadeira longa e bico baixo.
> Na função 2, manda o comprimento do bico: 0,74.

### Cena 8. Quantas funções e o mapa

**Tela:** tabela Quantas funções importam; depois o gráfico.

**Fala:**
> Com três grupos, cabem duas funções. A primeira faz 86,6% da separação.
> O lambda de Wilks é 0,019. Perto de zero, os grupos ficam bem separados.
> No mapa dá para ver: a primeira função afasta uma espécie das outras duas, e a segunda separa as que sobraram.

### Cena 9. Um caso menos fácil

**Tela:** relatório das duas escolas.

**Fala:**
> Com gente, quase nunca é tão limpo. Aqui, nove testes tentam adivinhar a escola de 301 alunos.
> Acerta 70%, contra 52% da aposta cega. Ajuda, mas erra três em cada dez.
> O que mais separa é completar frases, 0,52, e a soma rápida vai para o outro lado, com −0,43. Cada escola tem o seu forte.

### Cena 10. O que ela não prova

**Tela:** voltar ao começo do relatório.

**Fala:**
> Separar não é explicar. As notas distinguem as escolas, mas não dizem que a escola causou as notas.
> E cuidado ao usar isso para decidir sobre pessoas. Setenta por cento de acerto é muito erro na vida de alguém.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, dê o acerto junto com o da aposta no maior grupo.
> Dê o lambda de Wilks e o valor-p de cada função.
> E mostre as variáveis que mais pesam, com 0,30 ou mais.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: comemorar um acerto alto quando o maior grupo já é quase todo mundo.
> Outro: ter um grupo com menos pessoas do que variáveis. O cálculo decora em vez de aprender.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Nos pinguins, deixe só o peso. Para quanto cai o acerto?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Serve para grupos conhecidos e várias medidas.
> O acerto só vale comparado com a aposta cega.
> E separar não é explicar.
> Se você ainda não sabe quais são os grupos, siga para o vídeo de tipos de pessoas.

## Como escrever no artigo

> A análise discriminante linear classificou corretamente 98,5% dos casos, em validação sem o próprio caso, ante 44,2% da atribuição ao maior grupo (n = 342). A primeira função (lambda de Wilks = 0,02; p < 0,001) respondeu por 86,6% da separação, marcada pela nadadeira (0,48) e pela altura do bico (−0,37).

## Erros comuns

- Relatar o acerto sem a comparação com o maior grupo.
- Usar para descobrir grupos desconhecidos.
- Ter grupo menor que o número de variáveis.
- Ler separação como causa.

## Exercício para a descrição do vídeo

Nos pinguins, deixe só o peso. Para quanto cai o acerto?
