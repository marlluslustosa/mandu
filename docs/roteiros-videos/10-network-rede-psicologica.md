# Vídeo 10. Descobrir quais perguntas puxam as outras

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `network` |
| Duração estimada | cerca de 7 minutos |
| Exemplos usados | Onze sintomas de depressão, 515 pessoas (Fried et al., 2015) |
| Pré-requisito | nenhum |
| Autor | Marllus Lustosa |

## Objetivo

Entender o que é uma rede psicológica, montar uma na ferramenta, ler o desenho, a centralidade, a estabilidade e as comunidades, e saber o que ela não prova.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Um sintoma puxa o outro?

**Tela:** cartão com a pergunta e a cadeia sono, cansaço, desânimo, tristeza.

**Fala:**
> Pense em alguém que dorme mal.
> No dia seguinte acorda cansado, perde o ânimo e vai ficando triste.
> E a tristeza, de novo, tira o sono. Um sintoma vai puxando o outro.
> A rede psicológica desenha esse mapa: quais perguntas estão ligadas, com que força, e quais ficam no centro.

### Cena 2. Duas formas de pensar

**Tela:** dois desenhos lado a lado: um conceito com setas para as perguntas; as perguntas ligadas entre si.

**Fala:**
> Isso é diferente do que fazemos no PLS-SEM.
> Lá, existe um conceito escondido, a depressão, e as perguntas são sinais dele.
> Na rede, ninguém está escondido. As próprias perguntas se ligam, e o conjunto delas forma o problema.
> Nenhuma das duas visões está errada. Elas respondem a perguntas diferentes.

### Cena 3. O que é uma ligação direta

**Tela:** cartão: sono e tristeza ligados por meio do cansaço; depois de descontar o cansaço, a linha some.

**Fala:**
> Cada linha da rede é uma ligação direta. O que isso quer dizer?
> Imagine que quem dorme mal também é mais triste.
> Mas, quando comparo pessoas com o mesmo cansaço, essa relação desaparece. Era o cansaço que fazia a ponte, e a rede não desenha a linha.
> O nome técnico é correlação parcial: o que sobra entre duas perguntas depois de descontar todas as outras.

### Cena 4. Abrir o exemplo

**Tela:** página inicial, grupo das redes psicológicas, exemplo dos sintomas de depressão.

**Fala:**
> Vamos fazer uma. Na página inicial, cada análise tem exemplos prontos.
> São onze sintomas de depressão, respondidos por 515 pessoas. É um exemplo conhecido nos estudos de rede.
> Com os seus dados, o caminho é o menu Calcular. A janela que abre é esta mesma.

### Cena 5. Escolher as perguntas

**Tela:** janela da análise: lista de perguntas, Mais opções aberta.

**Fala:**
> Aqui eu marco as perguntas que entram.
> De 5 a 30 funciona bem. Evite duas perguntas quase iguais: elas se grudam uma na outra e roubam a força das demais.
> Em Mais opções, a primeira escolha é quais ligações desenhar.
> As usuais é o padrão: as ligações fracas demais são apagadas, porque provavelmente são ruído.
> As reamostragens vão nos dizer se o desenho é confiável. E a semente faz o resultado sair igual sempre que eu repetir.
> Iniciar.

### Cena 6. Ler o desenho

**Tela:** relatório, figura da rede.

**Fala:**
> Este é o mapa. Cada círculo é um sintoma, e cada linha é uma ligação direta.
> Linha grossa, ligação forte. Linha cheia: os dois sobem juntos. Linha tracejada: um sobe e o outro desce.
> Solidão e Tristeza têm a ligação mais forte da rede.
> Já Feliz e Solidão estão ligados pela linha tracejada. Faz sentido: quem se sente mais só responde que está menos feliz.
> Posso arrastar os círculos para arrumar o desenho. O lugar deles não muda o resultado.

### Cena 7. Os números das ligações

**Tela:** abrir "Ligações, da mais forte à mais fraca".

**Fala:**
> Os valores de cada linha ficam aqui, em Ligações, da mais forte à mais fraca.
> Solidão com Tristeza: 0,402. A faixa vai de 0,309 a 0,464.
> E ela apareceu em 100% das reamostragens. Ou seja, não depende de sorte.
> No fim da lista, estão as ligações mais incertas.
> Esta apareceu em 49%. Eu não escreveria uma conclusão em cima dela.

### Cena 8. Quais são mais centrais

**Tela:** tabela "Que perguntas são mais centrais?".

**Fala:**
> Agora, a pergunta do título: qual sintoma está mais ligado aos outros?
> A força soma as ligações de cada sintoma, sem olhar o sinal. Tristeza tem 1,239, a maior.
> A influência esperada faz a mesma soma, mas com o sinal. É útil quando há perguntas ao contrário, como Feliz, que fica perto de zero: −0,035.
> E a previsão mostra quanto da pergunta os vizinhos explicam. Na Tristeza, 59%.

### Cena 9. Cuidado com o primeiro lugar

**Tela:** as três primeiras linhas em negrito e o quadro "O que fazer".

**Fala:**
> Mas repare: três linhas estão em negrito.
> Nas reamostragens, a Tristeza não se separa do Humor deprimido nem da Solidão. Em outra amostra, a ordem entre eles poderia mudar.
> Então não escreva que a tristeza é o sintoma mais importante. Escreva que está entre os mais centrais.

### Cena 10. Dá para confiar nessa ordem?

**Tela:** tabela do coeficiente CS e gráfico da retirada de casos.

**Fala:**
> E a ordem inteira, é firme? A ferramenta faz um teste simples: tira parte das pessoas e refaz a rede.
> Posso tirar até 75% dos casos, e a ordem da força continua parecida com a original.
> Na influência esperada, 59%. O critério pede mais de 25% e, de preferência, mais de 50%. Os dois passam.
> O gráfico conta a mesma história: quanto mais gente sai, mais a linha cai. Aqui, ela cai devagar.

### Cena 11. As comunidades

**Tela:** tabela Comunidades e, depois, o desenho com as cores.

**Fala:**
> As cores do desenho são as comunidades: sintomas mais ligados entre si do que com o resto.
> Aqui são 3. A primeira junta humor, solidão e tristeza.
> A segunda, os sintomas do corpo: esforço, sono, apetite e ânimo.
> E a terceira fala dos outros: pessoas hostis e sentir-se rejeitado.
> A estabilidade diz se esses grupos se repetem. Todas passam de 70%, que é a referência.

### Cena 12. O que a rede não prova

**Tela:** últimos itens do quadro "O que fazer".

**Fala:**
> Volto ao começo do relatório, porque o último aviso é o mais importante.
> Ligação não é causa. As linhas não têm seta: eu não sei se a solidão traz tristeza ou o contrário. As pessoas responderam uma vez só.
> E esta rede ficou densa, com 45 de 55 ligações possíveis. As mais fracas podem ser falsas.
> Se quiser só as seguras, clique em Mudar as escolhas e troque para Só as mais seguras.

### Cena 13. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Cada linha é uma ligação direta, já descontadas as outras perguntas.
> A força mostra os sintomas mais ligados, e o negrito mostra os empates.
> Antes de concluir, olhe a estabilidade. O ideal é passar de 50%.
> E a rede sugere por onde investigar, mas não prova causa.
> Agora repita com o outro exemplo, o das 25 perguntas de personalidade, e veja se as comunidades batem com os cinco traços.

## Como escrever no artigo

> Estimou-se uma rede de correlações parciais regularizadas (EBICglasso) com 11 sintomas e 515 participantes. A rede apresentou 45 de 55 ligações possíveis; a mais forte foi entre solidão e tristeza (peso = 0,402; 95% das reamostragens entre 0,309 e 0,464). Tristeza teve a maior força (1,239), sem se distinguir de humor deprimido e solidão. A ordem da força foi estável (CS = 0,75), assim como a da influência esperada (CS = 0,59).

## Erros comuns

- Dizer que o sintoma mais central causa os outros.
- Destacar o primeiro lugar sem ver se ele empata com o segundo.
- Publicar a centralidade sem o coeficiente CS.
- Colocar na rede duas perguntas quase iguais.
- Interpretar a posição do círculo no desenho: só as linhas contam.

## Exercício para a descrição do vídeo

Abra o exemplo das 25 perguntas de personalidade. Quantas comunidades aparecem? Qual delas junta dois traços?
