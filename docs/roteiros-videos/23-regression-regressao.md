# Vídeo 23. Fazer uma regressão, sem modelo

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `regression` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Notas em provas de aptidão (n = 687) e passageiros do Titanic (n = 1.046) |
| Pré-requisito | Vídeo 22 |
| Autor | Marllus Lustosa |

## Objetivo

Separar o efeito de várias variáveis, ler coeficiente, padronizado e R², usar controles, conferir as suposições e ler a razão de chances quando o resultado é sim ou não.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. O que explica a nota?

**Tela:** cartão com a pergunta.

**Fala:**
> O que explica uma nota boa? Saber ler bem, saber matemática, a idade, os anos de estudo?
> O problema é que tudo se mistura. Quem lê bem costuma ir bem em matemática.
> A regressão separa: mostra o efeito de cada coisa com as outras paradas.

### Cena 2. Com as outras paradas

**Tela:** cartão: duas pessoas iguais em tudo, menos em uma coisa.

**Fala:**
> Imagine duas pessoas com a mesma nota em matemática e a mesma idade.
> Só a leitura é diferente. O que mudar na nota final vem dela.
> É essa comparação que a regressão faz, com todo mundo ao mesmo tempo.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando há um resultado e várias explicações possíveis.
> Tenha pelo menos de dez a vinte pessoas para cada explicação que colocar.

### Cena 4. Abrir o exemplo

**Tela:** exemplo das notas; resultado e explicações.

**Fala:**
> No exemplo, quero explicar a nota geral. Ela vai no primeiro campo.
> Aqui, o que pode explicá-la: as notas verbal e quantitativa.
> Quando usar isto, e não o PLS-SEM? Quando cada ideia cabe em uma coluna só. Se ela tem várias perguntas, desenhe o modelo.

### Cena 5. Controles e tipo

**Tela:** Mais opções: Como ler o resultado e Controles.

**Fala:**
> Em Mais opções, ponho a idade e a escolaridade como controles.
> Controle é algo que não é a sua hipótese, mas pode atrapalhar. Você desconta antes.
> O tipo de regressão, a ferramenta decide pelos dados: linear para números, logística para sim ou não.
> Iniciar.

### Cena 6. O efeito de cada variável

**Tela:** tabela Efeito de cada variável.

**Fala:**
> O coeficiente da nota quantitativa é 0,016. Um ponto a mais em matemática dá 0,016 a mais na nota geral.
> Parece nada, mas aquela prova vai até 800 pontos. O número depende da unidade.
> Para comparar forças, use o padronizado: 0,387 na quantitativa e 0,311 na verbal.
> E a faixa do coeficiente, de 0,013 a 0,020, não passa pelo zero.

### Cena 7. Quanto o modelo explica

**Tela:** R² e tabela do que as variáveis acrescentam.

**Fala:**
> O R² é 0,425: o conjunto explica 42,5% das diferenças na nota geral.
> Só com os controles seria 0,027. As duas notas acrescentam 0,398. Essa é a contribuição da sua hipótese.
> E esta tabela reparte o R² entre as variáveis: 50,7% da nota quantitativa e 43,5% da verbal.

### Cena 8. Conferir as suposições

**Tela:** abrir "Conferência das suposições" e "Colinearidade".

**Fala:**
> Toda regressão supõe algumas coisas, e a ferramenta confere.
> A variação dos erros não é igual, então ela já trocou os erros-padrão pelos robustos. Você não precisa fazer nada, só contar no artigo.
> Nenhum caso manda sozinho no resultado: a maior distância de Cook é 0,136, longe de 1.
> E o VIF, que mostra se duas explicações são quase a mesma, está baixo: o maior é 1,72.

### Cena 9. Quando a resposta é sim ou não

**Tela:** relatório do Titanic, tabela de efeitos.

**Fala:**
> Segundo exemplo: quem sobreviveu ao Titanic? A resposta é sim ou não, e a ferramenta troca para a regressão logística.
> Aqui se lê a razão de chances. Um é sem efeito, acima de um aumenta, abaixo diminui.
> Ser homem: 0,082. A chance de um homem era cerca de doze vezes menor que a de uma mulher da mesma idade e classe.
> E a terceira classe, comparada com a primeira, 0,101. Mesmo descontando sexo e idade, a passagem pesou.

### Cena 10. Ele separa bem?

**Tela:** área sob a curva ROC e tabela de acertos.

**Fala:**
> Na logística, o R² não é a parte explicada. Prefira a área sob a curva ROC: 0,840.
> Meio seria jogar uma moeda, e a partir de 0,70 o modelo separa bem.
> Nos acertos, ele adivinha 84,0% de quem morreu e 70,5% de quem se salvou.

### Cena 11. O que ela não prova

**Tela:** último item de "O que fazer".

**Fala:**
> A regressão desconta o que você colocou nela. O que ficou de fora continua misturado.
> Por isso ela fala em associação. Para falar em causa, você precisa da teoria e do desenho da pesquisa.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, dê o coeficiente, a faixa de 95% e o valor-p de cada variável.
> Mostre o R² com e sem os controles.
> E diga que usou erros-padrão robustos, quando for o caso.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: comparar coeficientes em unidades diferentes. Para isso existe o padronizado.
> Outro: jogar vinte variáveis dentro e ficar com as que deram certo. Escolha pela teoria.
> E outro: usar como controle algo que é consequência da causa. Você apaga o próprio efeito que procura.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No Titanic, tire o sexo e rode de novo. O que acontece com o efeito da classe?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Cada efeito é medido com as outras variáveis paradas.
> O padronizado serve para comparar forças.
> Quando a resposta é sim ou não, leia a razão de chances.
> E se o efeito passar por um caminho? Isso é mediação, o próximo vídeo.

## Como escrever no artigo

> Em regressão linear com erros-padrão robustos (HC3; n = 687), as notas quantitativa (b = 0,016; IC 95% [0,013; 0,020]; β = 0,39) e verbal (b = 0,013; IC 95% [0,009; 0,017]; β = 0,31) associaram-se à nota geral, descontadas idade e escolaridade. O R² passou de 0,03, só com os controles, para 0,43.

## Erros comuns

- Comparar coeficientes em unidades diferentes.
- Ler a razão de chances como porcentagem de pessoas.
- Escolher as variáveis pelo valor-p.
- Usar regressão com notas de várias perguntas somadas sem conferir a confiabilidade.

## Exercício para a descrição do vídeo

No Titanic, tire o sexo e rode de novo. O que acontece com o efeito da classe?
