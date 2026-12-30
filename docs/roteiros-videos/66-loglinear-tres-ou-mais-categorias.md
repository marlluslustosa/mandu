# Vídeo 66. Ligar três ou mais categorias

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `loglinear` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Álcool, cigarro e maconha entre estudantes (n = 2.276) e passageiros do Titanic (n = 1.309) |
| Pré-requisito | Vídeo 21 |
| Autor | Marllus Lustosa |

## Objetivo

Descobrir quais ligações entre várias colunas de categorias continuam quando se descontam as outras, e reconhecer quando a relação de um par muda conforme a terceira.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Uma puxa a outra?

**Tela:** cartão com a pergunta.

**Fala:**
> Entre adolescentes, quem já bebeu álcool também costuma ter fumado cigarro e maconha.
> Mas será que o álcool se liga direto à maconha? Ou os dois só andam juntos por causa do cigarro?
> Com três colunas ao mesmo tempo, a tabela cruzada comum não responde.

### Cena 2. Descontar o terceiro

**Tela:** cartão: tamanho do pé e leitura, ligados pela idade.

**Fala:**
> Pense nas crianças de uma escola. Quem tem o pé maior lê melhor. Estranho, não é?
> É a idade. Os mais velhos têm pé maior e leem melhor. Entre crianças da mesma idade, a ligação some.
> O modelo log-linear faz isso com categorias. Ele testa cada par, descontando as outras colunas.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use com três ou mais colunas de categorias, com poucas respostas cada uma.
> E quando nenhuma delas é o resultado. Você quer entender como todas se ligam.
> Com duas colunas, basta a tabela cruzada. Para prever uma delas, use a regressão.

### Cena 4. Abrir o exemplo

**Tela:** exemplo de álcool, cigarro e maconha; Mais opções.

**Fala:**
> O exemplo tem 2.276 estudantes no fim do ensino médio, de uma tabela publicada por Agresti.
> São três colunas, todas de sim ou não.
> Em Mais opções, deixo os dados dizerem. A ferramenta começa com todas as ligações e vai tirando as que não fazem falta.
> Iniciar.

### Cena 5. Que ligações ficaram?

**Tela:** tabela Que ligações fazem falta?

**Fala:**
> Ficaram as três ligações em pares. Então a resposta é sim: o álcool se liga à maconha, mesmo descontando o cigarro.
> Esta coluna diz quanto o modelo piora sem cada ligação. Sem a de álcool e maconha, piora 91,64.
> Sem a de cigarro e maconha, 497,00. É a que mais faz falta.
> E os valores-p são todos menores que 0,001.

### Cena 6. De que tamanho?

**Tela:** tabela De que tamanho é cada ligação?

**Fala:**
> O tamanho vem na razão de chances. Entre álcool e maconha, 19,81.
> Leia assim. Compare dois estudantes com a mesma resposta sobre o cigarro. A chance de maconha é quase 20 vezes maior em quem já bebeu.
> Chance, aqui, é quantos usaram para cada um que não usou. Não é a porcentagem.
> Entre álcool e cigarro, a ligação é menor: 7,80.

### Cena 7. Aqui, valor-p alto é bom

**Tela:** tabela O modelo reproduz as contagens? e o aviso.

**Fala:**
> Agora, uma pegadinha. Nesta tabela, o valor-p alto é bom: 0,541.
> Ele pergunta se o modelo erra as contagens. Alto quer dizer que não há sinal de erro.
> E leia o aviso: 25% das combinações esperam menos de 5 casos. Quase ninguém fumou maconha sem beber nem fumar cigarro. Os valores-p ficam menos precisos.

### Cena 8. Quando os três se misturam

**Tela:** relatório do Titanic; ligação de três colunas.

**Fala:**
> Segundo exemplo, o Titanic: classe, sexo e quem sobreviveu.
> Aqui apareceu uma ligação das três colunas juntas. Quer dizer que ser mulher ajudou, mas não do mesmo jeito em todas as classes.
> Tirá-la piora o modelo em 47,17, e o valor-p é menor que 0,001.

### Cena 9. Ver nas contagens

**Tela:** abrir Cada combinação.

**Fala:**
> Nesta dobra estão as contagens. Na 1ª classe, 139 mulheres se salvaram, e só 5 morreram.
> Na 3ª classe, 106 se salvaram e 110 morreram. Meio a meio.
> Por isso, não dá para dar um número só para a ligação entre sexo e sobrevivência. É preciso contar classe por classe.

### Cena 10. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga que ligações ficaram no modelo final, e como você chegou nele.
> Dê o ajuste: o G², os graus de liberdade e o valor-p.
> E as razões de chances de cada par, que dão o tamanho.

### Cena 11. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: dizer que beber leva à maconha. O modelo mostra que andam juntos, e não quem veio primeiro.
> Outro: pôr colunas demais. As combinações se multiplicam, e muitas ficam vazias.

### Cena 12. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos estudantes, peça o modelo sem nenhuma ligação. O ajuste continua bom?

### Cena 13. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. O log-linear mostra cada par, descontando as outras colunas.
> No ajuste, valor-p alto é bom.
> E, com ligação de três colunas, não leia os pares sozinhos.

## Como escrever no artigo

> Um modelo log-linear hierárquico, por eliminação a partir do modelo saturado (n = 2.276), manteve as três associações em pares e reproduziu bem as contagens (G²(1) = 0,37, p = 0,541). Descontada a terceira substância, a razão de chances foi de 7,80 entre álcool e cigarro, 19,81 entre álcool e maconha e 17,25 entre cigarro e maconha.

## Erros comuns

- Ler o valor-p alto do ajuste como falta de resultado.
- Interpretar os pares sozinhos quando há ligação de três colunas.
- Trocar razão de chances por porcentagem.
- Usar muitas colunas e deixar combinações quase vazias.

## Exercício para a descrição do vídeo

No exemplo dos estudantes, peça o modelo sem nenhuma ligação. O ajuste continua bom?
