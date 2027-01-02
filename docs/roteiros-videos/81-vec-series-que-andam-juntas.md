# Vídeo 81. Séries que andam juntas

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `vec` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Juros de 1 e de 10 anos dos Estados Unidos (186 trimestres) e bolsas da Alemanha e da França (900 dias) |
| Pré-requisito | Vídeo 51 |
| Autor | Marllus Lustosa |

## Objetivo

Descobrir se duas séries dividem um caminho a longo prazo e qual delas volta quando se afastam.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Subiram juntas. E daí?

**Tela:** cartão com a pergunta.

**Fala:**
> Você põe duas linhas no mesmo gráfico, e elas sobem juntas.
> Será que uma está ligada à outra?
> Ou é coincidência? Quase tudo que cresce com o tempo parece andar junto.

### Cena 2. A pessoa e o cachorro

**Tela:** cartão: duas linhas que se afastam e voltam, com a guia entre elas.

**Fala:**
> Pense em uma pessoa que passeia com o cachorro. Os dois andam sem rumo certo.
> Às vezes se afastam. Mas a guia não deixa que se separem de vez, e um deles é puxado de volta.
> Em estatística, essa guia se chama cointegração. E o modelo que mede a volta é o modelo de correção de erros.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use com séries que mudam de nível ao longo do tempo, como preços, juros ou renda.
> Elas precisam ser medidas nos mesmos momentos: uma linha por dia, mês ou trimestre, em ordem.
> E tenha ao menos 50 momentos. Em séries curtas, o teste vê ligação onde não há.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos juros; pergunta e séries.

**Fala:**
> O exemplo são os juros dos Estados Unidos, por 186 trimestres. Os de prazo curto, de 1 ano, e os de prazo longo, de 10 anos.
> Na primeira pergunta, já está marcado: se as séries andam juntas a longo prazo.
> Depois, a primeira série, e a outra que vai com ela.

### Cena 5. Duas perguntas simples

**Tela:** se as séries crescem e se usam o logaritmo.

**Fala:**
> As séries crescem ao longo do tempo? Preços e renda, sim. Juros, não: eles sobem e descem.
> E o sobe e desce fica maior quando o valor é maior? Em dinheiro, costuma ficar. Aqui, usamos os valores como estão. Iniciar.

### Cena 6. Existe a guia?

**Tela:** tabela Elas dividem um caminho?

**Fala:**
> Comece pela primeira tabela, de cima para baixo. A primeira linha supõe que não há nenhuma ligação.
> O valor-p é menor que 0,001. Então essa ideia cai: há ao menos uma ligação.
> Na linha de baixo, o valor-p é 0,461. Paramos aqui. Há uma ligação, e só uma: a guia existe.

### Cena 7. Como elas se acompanham

**Tela:** tabela Como elas se acompanham? e gráfico do caminho.

**Fala:**
> Quando os juros longos sobem 1 ponto, os curtos sobem 0,980 no caminho comum. Quase um para um.
> No gráfico, uma linha são os juros curtos. A outra mostra onde os longos dizem que eles deveriam estar.
> Elas se separam por um tempo, e depois se encontram de novo.

### Cena 8. A distância entre elas

**Tela:** gráfico da distância até o caminho comum.

**Fala:**
> O segundo gráfico mostra só a distância. Ela sobe, desce, e sempre volta para perto do zero.
> Se não houvesse ligação, essa linha poderia ir embora e não voltar.

### Cena 9. Quem volta?

**Tela:** tabela Quem volta quando elas se afastam?

**Fala:**
> Agora a parte mais interessante: quando elas se afastam, quem é puxado de volta?
> Os juros curtos não dão sinal de volta. O valor-p é 0,838.
> Quem volta são os longos, com valor-p de 0,021. A cada trimestre, eles desfazem 13,0% da distância.

### Cena 10. O que esperar adiante

**Tela:** tabela de previsão e tabela de conferência.

**Fala:**
> O modelo também prevê. No próximo trimestre, os juros de 1 ano ficariam em 5,60, com uma faixa de 4,18 a 7,03.
> Dois anos à frente, a faixa vai de 0,42 a 9,49. Larga demais para apostar nela.
> E confira se sobrou padrão. Aqui, 0,487 e 0,351. Passou: não sobrou.

### Cena 11. Quando não há guia

**Tela:** relatório das bolsas da Alemanha e da França.

**Fala:**
> Segundo exemplo: as bolsas da Alemanha e da França, por 900 dias.
> Olhe o gráfico. As duas sobem e descem quase nos mesmos dias. Parece óbvio que estão presas.
> Mas o valor-p da primeira linha é 0,168. O teste não viu nada que as traga de volta quando se afastam.
> O relatório então sugere outra análise, que olha só as mudanças de um dia para o outro.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga o período, e quantos momentos o modelo olhou para trás.
> Dê o teste de Johansen, e quantas ligações ele achou.
> Depois, o caminho comum, quem volta a ele, e com que velocidade.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> O erro mais comum é ver duas linhas subindo juntas e dizer que estão ligadas, sem o teste.
> Outro é ler a ligação como causa. Outra coisa pode mover as duas.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos juros, troque os de 10 anos pelos de 3 anos. Ainda há uma ligação? E fica claro quem volta?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Subir junto não basta.
> Duas séries estão ligadas quando a distância entre elas sempre volta.
> E o modelo mostra quem é puxado de volta, e com que força.

## Como escrever no artigo

> Analisamos 186 trimestres dos juros de 1 e de 10 anos dos Estados Unidos com um modelo de correção de erros (VEC) de 8 defasagens, escolhidas pelo AIC, com a constante restrita à relação de longo prazo. O teste do traço de Johansen indicou uma relação de cointegração (traço = 31,66; p < 0,001; para no máximo uma relação, traço = 3,76; p = 0,461). No longo prazo, um aumento de 1 ponto nos juros de 10 anos acompanha um aumento de 0,980 nos de 1 ano (EP = 0,044). Só os juros de 10 anos se ajustaram ao desvio (0,133; EP = 0,057; p = 0,021), o que corresponde a fechar 13,0% da distância por trimestre; o ajuste dos juros de 1 ano não foi significativo (p = 0,838).

## Erros comuns

- Dizer que duas séries estão ligadas só porque sobem juntas no gráfico.
- Usar com séries que já têm um nível estável, ou com poucos momentos.
- Interpretar o caminho comum quando o teste não achou ligação.
- Chamar de causa o que é só andar junto.

## Exercício para a descrição do vídeo

No exemplo dos juros, troque os de 10 anos pelos de 3 anos. Ainda há uma ligação? E fica claro quem volta?
