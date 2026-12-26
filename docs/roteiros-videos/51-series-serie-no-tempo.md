# Vídeo 51. Ler uma série no tempo e prever

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `series` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Passageiros de avião por mês (144 meses) e CO₂ no ar (468 meses) |
| Pré-requisito | nenhum |
| Autor | Marllus Lustosa |

## Objetivo

Separar tendência, estação e ruído, ler a previsão com a sua faixa e julgar se ela é melhor do que o palpite mais simples.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Sorvete em dezembro

**Tela:** cartão com a pergunta.

**Fala:**
> A sorveteria fez uma propaganda, e as vendas subiram. Foi a propaganda?
> Ou é verão, como todo ano?
> Ou a loja já vinha crescendo, mês a mês?
> Quando os dados vêm em ordem de tempo, é preciso separar essas três coisas.

### Cena 2. Tendência, estação e ruído

**Tela:** cartão com as três partes.

**Fala:**
> A tendência é a direção de longo prazo.
> A estação é o que se repete a cada ciclo: todo ano, toda semana.
> E o ruído é o que sobra, sem explicação. A previsão junta as duas primeiras e avisa o tamanho da terceira.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando cada linha da planilha é um momento, em ordem e sem buracos: um dia, um mês, um ano.
> E tenha pelo menos dois ciclos completos. Não dá para aprender o que se repete vendo uma vez só.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos passageiros; três campos.

**Fala:**
> Um exemplo clássico: passageiros de avião, em milhares, mês a mês.
> Um ciclo tem 12 momentos, porque são meses e o padrão é anual. Se fossem dias com padrão semanal, seria 7.
> E peço 12 meses de previsão. Iniciar.

### Cena 5. Sobe ou desce?

**Tela:** tabela Sobe ou desce.

**Fala:**
> Primeiro a tendência. O tau de Kendall é 0,81. Perto de 1, quase sempre subindo.
> E quanto? Cerca de 2,451 mil passageiros a mais por mês.

### Cena 6. A previsão

**Tela:** gráfico e tabela O que esperar adiante.

**Fala:**
> No gráfico, a linha da previsão continua a dança dos dados: sobe no meio do ano e desce no fim.
> Para o momento 151, um julho, 652,61 mil passageiros. A faixa vai de 622,25 a 682,96.
> Uma previsão sem faixa é só um palpite com casas decimais. E ela se abre com a distância: quanto mais longe, menos certeza.

### Cena 7. Ela é boa?

**Tela:** tabela A previsão é boa.

**Fala:**
> Como julgar? Compare com o palpite mais simples do mundo: repetir o mesmo mês do ano passado.
> Esse palpite erra 32,03. A previsão erra 9,77. Ganhou com folga.
> Em porcentagem, o erro médio é de 3,4%.

### Cena 8. Sobrou padrão?

**Tela:** linha Ljung-Box e "O que fazer".

**Fala:**
> O último teste pergunta se nos erros ainda há algum padrão. O valor-p ficou abaixo de 0,001: há.
> Na prática, a faixa de 95% é estreita demais. A incerteza real é maior do que parece.

### Cena 9. Um caso mais limpo

**Tela:** relatório do CO₂.

**Fala:**
> Segundo exemplo: o gás carbônico no ar, 468 meses medidos no alto de uma montanha do Havaí.
> A tendência é 0,90, e o erro médio, 0,25, contra 1,27 do palpite simples.
> E o Ljung-Box, 0,228, passou. Não sobrou padrão. Aqui a faixa merece mais confiança.

### Cena 10. O futuro pode mudar

**Tela:** último item de "O que fazer".

**Fala:**
> E o limite de toda previsão: ela supõe que o futuro repete o passado recente.
> Uma pandemia, uma lei nova, um concorrente, nada disso está nos dados. Prever 12 meses é razoável. Prever dez anos não é.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga o período e o tamanho do ciclo.
> O método, o erro médio e o erro do palpite simples.
> E nunca mostre a previsão sem a faixa.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: tratar meses seguidos como pessoas independentes. Janeiro se parece com fevereiro.
> Outro: ver duas séries subindo juntas e achar que uma causa a outra.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No segundo exemplo, mude o ciclo para 1, como se não houvesse estação. O erro médio aumenta?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Separe tendência, estação e ruído.
> Compare a previsão com o palpite mais simples.
> E previsão sem faixa não serve.

## Como escrever no artigo

> A série mensal de passageiros (144 meses) teve tendência de alta (tau de Kendall = 0,81; p < 0,001; inclinação de Sen = 2,45 mil por mês). A previsão por Holt-Winters com ciclo de 12 meses teve erro médio de 9,77 mil (3,4%), contra 32,03 ao repetir o mesmo mês do ano anterior. O teste de Ljung-Box (p < 0,001) indicou padrão restante, e as faixas de 95% devem ser lidas como estreitas demais.

## Erros comuns

- Dizer o tamanho errado do ciclo.
- Deixar momentos faltando ou fora de ordem.
- Mostrar a previsão sem a faixa.
- Prever muito além do que os dados cobrem.

## Exercício para a descrição do vídeo

No segundo exemplo, mude o ciclo para 1, como se não houvesse estação. O erro médio aumenta?
