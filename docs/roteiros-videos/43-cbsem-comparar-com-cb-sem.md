# Vídeo 43. O mesmo modelo no PLS-SEM e no CB-SEM

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `cbsem` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Habilidades de alunos (n = 301) e democracia em 75 países |
| Pré-requisito | Vídeos 3 e 4 |
| Autor | Marllus Lustosa |

## Objetivo

Entender o que muda entre os dois métodos, ler CFI, TLI, RMSEA e SRMR, comparar os caminhos e usar os índices de modificação com cuidado.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Prever ou explicar?

**Tela:** cartão com a pergunta.

**Fala:**
> PLS-SEM ou CB-SEM? É a pergunta que toda banca faz.
> O PLS-SEM quer prever: quanto do resultado eu consigo explicar?
> O CB-SEM, que é o do AMOS, quer testar: se a minha teoria fosse verdade, os dados sairiam assim?

### Cena 2. A receita e o bolo

**Tela:** cartão: três passos do ajuste.

**Fala:**
> O CB-SEM supõe que cada conceito é a causa única das suas perguntas.
> Com essa receita, ele calcula que correlações deveriam aparecer.
> E compara com as que você tem. Se parecem, dizemos que o modelo se ajusta.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando um revisor pedir CFI e RMSEA, ou para ver se a conclusão depende do método.
> E com conceitos reflexivos, que é o que ele supõe.

### Cena 4. Abrir o exemplo

**Tela:** exemplo das habilidades; Subamostras.

**Fala:**
> Abro o exemplo clássico das habilidades: 301 alunos e 9 testes. O desenho é o mesmo, não preciso refazer nada.
> O bootstrapping aqui é opcional. Deixo em zero.
> Iniciar.

### Cena 5. O modelo recria os dados?

**Tela:** tabela de ajuste e Critério.

**Fala:**
> São quatro medidas. Nas duas primeiras, CFI e TLI, maior é melhor, e o ideal é perto de 0,95. Aqui, 0,930 e 0,895.
> Nas outras, menor é melhor. O RMSEA deu 0,092, e o ideal é perto de 0,06. O SRMR, 0,065, passou.
> Uma de quatro. O modelo recria só em parte o que os alunos fizeram.

### Cena 6. E o qui-quadrado?

**Tela:** linhas do qui-quadrado e do valor-p.

**Fala:**
> O qui-quadrado testa se o modelo é perfeito. O valor-p abaixo de 0,001 diz que não é.
> Repare que aqui o bom seria um valor-p alto. E, com muita gente, ele quase sempre cai. Por isso as quatro medidas vêm primeiro.

### Cena 7. Os caminhos lado a lado

**Tela:** tabela Os caminhos nos dois métodos.

**Fala:**
> Agora os caminhos. De visual para verbal, 0,349 no PLS e 0,459 no CB-SEM.
> O CB-SEM desconta o erro de medida, e o caminho costuma sair maior. Não é que um esteja errado.
> O que importa: a conclusão é a mesma? De verbal para velocidade, 0,119 e 0,085, e o valor-p é 0,296. Fraco nos dois.

### Cena 8. Onde ele erra

**Tela:** abrir "Onde o modelo mais se afasta dos dados".

**Fala:**
> Por que o ajuste não foi bom? Esta lista mostra onde o modelo mais se afasta dos dados.
> O maior índice é 36,41: o teste de letras retas e curvas também pede capacidade visual. Faz todo o sentido, é um teste de olhar figuras.
> Mas não saia ligando tudo. Só mude com motivo teórico, uma ligação por vez, e conte no artigo.

### Cena 9. Depende do jeito de calcular?

**Tela:** abrir "O resultado depende do jeito de calcular?".

**Fala:**
> Há ainda uma prova de resistência: calcular os caminhos de outros dois jeitos.
> De visual para velocidade, 0,431 vira 0,038 no último. Quando muda tanto, a conclusão é frágil.

### Cena 10. Um ajuste melhor

**Tela:** relatório da democracia.

**Fala:**
> Segundo exemplo: a democracia em 75 países. CFI de 0,952 e SRMR de 0,055. Esses passam.
> O RMSEA, 0,102, não passa. Com amostra pequena, ele costuma sair mais alto. Relate os quatro, inclusive o que não agradou.
> E os caminhos contam a mesma história: 0,786 e 0,913. A democracia de antes prevê a de depois.

### Cena 11. Escolher antes, não depois

**Tela:** segundo item de "O que fazer".

**Fala:**
> Então, qual usar? O que combina com o seu objetivo, decidido antes de ver os números.
> Rodar os dois e publicar o que ficou mais bonito não vale. Mostrar os dois, vale.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga por que escolheu o método principal.
> Dê as quatro medidas e o qui-quadrado com os graus de liberdade.
> E diga se as conclusões coincidiram.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: tratar 0,95 como lei. São referências.
> Outro: seguir a lista de modificações até o modelo passar. Aí ele serve só para a sua amostra.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No segundo exemplo, abra a lista de onde o modelo se afasta dos dados. Por que a oposição livre de 1960 e a de 1965 andam juntas?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. PLS para prever, CB-SEM para testar.
> CFI e TLI altos, RMSEA e SRMR baixos.
> E compare a conclusão, não a casa decimal.

## Como escrever no artigo

> O modelo foi estimado também por CB-SEM (n = 301). O ajuste foi parcial: χ² corrigido(24) = 87,13; p < 0,001; CFI = 0,930; TLI = 0,895; RMSEA = 0,092 (IC 90% [0,072; 0,114]); SRMR = 0,065. As conclusões sobre os caminhos foram iguais nos dois métodos.

## Erros comuns

- Escolher o método depois de ver os resultados.
- Relatar somente as medidas de ajuste favoráveis.
- Modificar o modelo sem motivo teórico.
- Usar os limites do CB-SEM para julgar um modelo PLS-SEM.

## Exercício para a descrição do vídeo

No segundo exemplo, abra a lista de onde o modelo se afasta dos dados. Por que a oposição livre de 1960 e a de 1965 andam juntas?
