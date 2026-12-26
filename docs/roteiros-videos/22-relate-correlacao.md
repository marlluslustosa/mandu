# Vídeo 22. Ver quais colunas andam juntas

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `relate` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Notas em provas de aptidão (n = 700) e industrialização e democracia em 75 países |
| Pré-requisito | Vídeo 14 |
| Autor | Marllus Lustosa |

## Objetivo

Ler uma matriz de correlação, escolher entre Pearson e Spearman, usar a faixa e o tamanho, e não confundir andar junto com causar.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Sorvete e afogamento

**Tela:** cartão com a pergunta.

**Fala:**
> Nos meses em que se vende mais sorvete, mais gente se afoga. Vamos proibir o sorvete?
> Claro que não. No calor, as pessoas tomam mais sorvete e entram mais no mar.
> As duas coisas andam juntas, e isso é uma correlação. Ela é real e útil, desde que a gente saiba o que ela diz.

### Cena 2. De menos um a um

**Tela:** cartão com três nuvens de pontos: 0,9; 0; −0,9.

**Fala:**
> A correlação é um número de menos 1 a 1. Cada ponto aqui é uma pessoa.
> Perto de 1, quando uma coisa sobe, a outra também sobe.
> Perto de 0, saber uma não ajuda a adivinhar a outra.
> E perto de menos 1, quando uma sobe, a outra desce.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando as colunas são números, ou respostas em ordem, como de 1 a 5.
> Ela serve bem como primeiro olhar, antes de qualquer modelo.
> Se você já tem um resultado para explicar, vá direto para a regressão.

### Cena 4. Abrir o exemplo

**Tela:** exemplo das notas; campo Colunas.

**Fala:**
> Vamos ao exemplo: 700 pessoas que fizeram provas de aptidão. As notas andam juntas?
> Marco as colunas de números: três notas, a escolaridade e a idade.

### Cena 5. Pearson ou Spearman?

**Tela:** Mais opções: Tipo de correlação e Descontar o efeito de.

**Fala:**
> Em Mais opções, escolho o tipo.
> Pearson mede relações em linha reta. É a mais usada.
> Spearman olha só a ordem: quem está em primeiro, em segundo, em terceiro. Use quando as respostas são poucas e em ordem, ou quando há valores muito distantes.
> E em Descontar o efeito de, eu poderia tirar da conta o calor do nosso sorvete. É a correlação parcial.
> Iniciar.

### Cena 6. Ler a matriz

**Tela:** tabela Matriz de correlação.

**Fala:**
> A matriz cruza cada coluna com as outras. Procure o encontro de uma linha com uma coluna.
> Nota quantitativa com nota verbal: 0,64. É a mais forte.
> Idade com nota verbal: −0,04. Nada.
> O negrito marca as que dificilmente são acaso. Só metade da tabela aparece, porque a outra metade seria repetida.

### Cena 7. Força: pequena, média, grande

**Tela:** seção Critério, força.

**Fala:**
> Quanto é forte? A régua mais usada: 0,10 é pequena, 0,30 é média e 0,50 é grande. O sinal não conta.
> Então 0,64 é grande. Mas compare sempre com o que é comum na sua área.

### Cena 8. Cada par, com a faixa

**Tela:** abrir "Cada par, do mais forte ao mais fraco".

**Fala:**
> Os detalhes ficam aqui, com um par em cada linha.
> O par mais forte vai de 0,598 a 0,686. A faixa é estreita, porque há muita gente.
> Agora compare com nota geral e idade: 0,111, com valor-p ajustado de 0,017.
> Não é acaso, mas é pequena. Significativo quer dizer que existe, não quer dizer que importa.

### Cena 9. Evidência de que não há

**Tela:** coluna Fator de Bayes, último par.

**Fala:**
> E a nota quantitativa com a idade? O fator de Bayes é 0,13.
> Abaixo de 0,33, os dados falam a favor de não haver relação. É mais do que dizer que não deu significativo.

### Cena 10. Poucos casos, faixas largas

**Tela:** relatório dos 75 países.

**Fala:**
> Segundo exemplo: 75 países. Os mais industrializados são mais democráticos?
> A renda por habitante com o legislativo efetivo dá 0,469. Mas a faixa vai de 0,270 a 0,629.
> Pode ser quase média, pode ser bem grande. Com poucos casos, a dúvida é essa. Relate a faixa, não só o número.

### Cena 11. O que ela não prova

**Tela:** últimos itens de "O que fazer".

**Fala:**
> Andar junto não quer dizer que uma causa a outra. Pode ser o contrário, ou uma terceira coisa puxando as duas.
> E o Pearson só vê linha reta. Se a relação sobe e depois desce, ele pode dizer zero onde existe um arco perfeito. Faça o gráfico.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga se usou Pearson ou Spearman, e por quê.
> Dê o valor, a faixa de 95% e quantos casos entraram.
> E avise que o valor-p foi ajustado pelo número de pares.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: escrever que uma influencia a outra. Escreva que estão associadas.
> Outro: testar 40 pares e contar só o que deu certo.
> E outro: não ver que um único caso distante criou a correlação. Confira com o Spearman.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Repita o exemplo das notas com Spearman. Alguma conclusão muda?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. De menos 1 a 1, e 0,50 já é grande.
> Significativo não é o mesmo que importante.
> E andar junto não é causar.
> Para separar o efeito de várias coisas ao mesmo tempo, siga para o vídeo de regressão.

## Como escrever no artigo

> As notas verbal e quantitativa tiveram correlação forte (r de Pearson = 0,64; IC 95% [0,60; 0,69]; n = 687; p < 0,001, com ajuste de Holm). A idade não se associou à nota quantitativa (r = −0,03; IC 95% [−0,11; 0,04]; fator de Bayes = 0,13).

## Erros comuns

- Trocar correlação por causa.
- Usar Pearson com poucas respostas em ordem sem conferir com Spearman.
- Relatar só os pares significativos.
- Confiar em um r alto sem ver o gráfico.

## Exercício para a descrição do vídeo

Repita o exemplo das notas com Spearman. Alguma conclusão muda?
