# Vídeo 50. Quanto tempo leva até acontecer

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `survival` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Pacientes com câncer de pulmão (n = 227) e pessoas que saíram da prisão (n = 432) |
| Pré-requisito | Vídeo 23 |
| Autor | Marllus Lustosa |

## Objetivo

Entender por que quem ainda não chegou lá também conta, ler a curva de Kaplan-Meier, o log-rank e a razão de risco de Cox.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Quem ainda não saiu

**Tela:** cartão com a pergunta.

**Fala:**
> Quanto tempo um cliente fica? Ana cancelou no mês 5, e Beto, no mês 9.
> Mas Caio ainda é cliente. O que fazer com ele?
> Se você tirar o Caio da conta, joga fora justamente os clientes mais fiéis. A média sai baixa demais.

### Cena 2. Contar até onde se viu

**Tela:** cartão: três linhas de tempo.

**Fala:**
> Para Ana e Beto, sabemos o dia em que aconteceu.
> Para o Caio, sabemos só que até hoje não aconteceu. Isso é informação, e das boas. Chama-se dado censurado.
> A análise de sobrevivência usa cada um até onde foi observado. O nome vem da medicina, mas serve para qualquer espera.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando você tem duas colunas: quanto tempo observou e se aconteceu ou não.
> Tempo até cancelar, até desistir do curso, até conseguir emprego.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos pacientes; os campos.

**Fala:**
> O primeiro exemplo é da medicina: pacientes com câncer de pulmão. É um tema duro, e é também onde o método mais ajuda.
> Aqui o tempo, em dias acompanhados. E aqui o acontecimento: morreu ou não.
> Vamos comparar homens e mulheres, e considerar também a idade e a limitação no dia a dia.
> Iniciar.

### Cena 5. Tempo mediano

**Tela:** tabela Quanto tempo leva.

**Fala:**
> O tempo mediano é quando metade do grupo já passou pelo acontecimento. Entre as mulheres, 426 dias. Entre os homens, 270.
> As faixas nem se tocam. A das mulheres começa em 348, e a dos homens termina em 320.

### Cena 6. A curva

**Tela:** gráfico de Kaplan-Meier.

**Fala:**
> O gráfico começa em 100% e desce um degrau a cada acontecimento. Curva mais alta quer dizer que demora mais.
> No fim, há pouca gente em observação, e a curva fica instável. Não leia demais a ponta direita.

### Cena 7. As curvas são diferentes?

**Tela:** tabela do log-rank.

**Fala:**
> O teste log-rank compara as curvas inteiras. Valor-p de 0,002: são diferentes.

### Cena 8. O que apressa ou atrasa

**Tela:** tabela da razão de risco.

**Fala:**
> A última tabela junta tudo. A razão de risco compara a chance de acontecer a cada momento. Acima de 1, acontece mais cedo.
> Nos homens, 1,738: risco 74% maior que o das mulheres, com a mesma idade e a mesma limitação.
> A idade, 1,011, tem valor-p de 0,232. Depois de contar a limitação, ela não acrescenta.

### Cena 9. Quando poucos chegam lá

**Tela:** relatório da reincidência.

**Fala:**
> Segundo exemplo: 432 pessoas que saíram da prisão. Metade recebeu ajuda financeira. Quanto tempo até uma nova prisão?
> O tempo mediano aparece como travessão. Não é erro: menos da metade foi presa de novo, então a mediana ainda não existe.
> Com a ajuda, 22% voltaram. Sem ela, 31%.

### Cena 10. Bem na fronteira

**Tela:** log-rank e linha da ajuda.

**Fala:**
> E o valor-p é 0,050, bem na fronteira. Não brigue com a terceira casa decimal.
> Olhe o tamanho e a faixa: a razão de risco é 0,707, de 0,487 a 1,026. Pode reduzir muito, ou não mudar nada.
> Escreva assim: resultado promissor e incerto.

### Cena 11. A suposição do método

**Tela:** último item de "O que fazer" e Critério.

**Fala:**
> A regressão de Cox supõe que a razão de risco é a mesma o tempo todo. Se as curvas se cruzam no gráfico, essa suposição cai.
> E ela supõe que quem saiu da pesquisa saiu por outro motivo. Se os mais doentes somem, o resultado engana.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, dê o número de casos e o de acontecimentos.
> A mediana com a faixa, e o gráfico das curvas.
> E a razão de risco, com a faixa e as outras variáveis da conta.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: apagar quem ainda não passou pelo acontecimento.
> Outro: ler a razão de risco como porcentagem de pessoas. Ela compara ritmos, e não contagens.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No segundo exemplo, leia a linha da idade. Ser mais velho aumenta ou diminui o risco de uma nova prisão?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Ainda não também é dado.
> Curva mais alta quer dizer que demora mais.
> E razão de risco acima de 1 quer dizer mais cedo.

## Como escrever no artigo

> O tempo até a morte foi analisado em 227 pacientes, com 164 mortes. A mediana foi de 426 dias entre as mulheres (IC 95% [348; 550]) e de 270 entre os homens (IC 95% [218; 320]), com curvas diferentes no log-rank, χ²(1) = 10,01; p = 0,002. Na regressão de Cox, ajustada por idade e limitação, o risco dos homens foi maior (razão de risco = 1,74; IC 95% [1,25; 2,41]).

## Erros comuns

- Excluir os casos sem o acontecimento.
- Calcular a média do tempo como se todos tivessem terminado.
- Não olhar se as curvas se cruzam.
- Tratar 0,050 como diferente de 0,049.

## Exercício para a descrição do vídeo

No segundo exemplo, leia a linha da idade. Ser mais velho aumenta ou diminui o risco de uma nova prisão?
