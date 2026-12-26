# Vídeo 21. Cruzar duas colunas de categorias

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `crosstab` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Passageiros do Titanic (n = 1.309) e um ano depois da prisão (n = 432) |
| Pré-requisito | nenhum |
| Autor | Marllus Lustosa |

## Objetivo

Cruzar duas categorias, ler porcentagens na direção certa, usar o qui-quadrado, o V de Cramér e os resíduos, e decidir quando os testes discordam.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. A passagem comprou a vida?

**Tela:** cartão com a pergunta.

**Fala:**
> Titanic, 1912. A classe da passagem mudou a chance de sobreviver?
> Aqui não há média para comparar. Classe é uma categoria: primeira, segunda ou terceira. Sobreviver também: sim ou não.
> Quando as duas colunas são categorias, a ferramenta certa é a tabela cruzada.

### Cena 2. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando as duas perguntas têm respostas em palavras: sexo, curso, região, sim ou não.
> Se uma delas é número, use Comparar médias.
> E, se as duas são números, use Correlação.

### Cena 3. Abrir o exemplo

**Tela:** exemplo do Titanic; campos Grupos e Respostas.

**Fala:**
> Abro o exemplo com os 1309 passageiros.
> Nas linhas, os grupos que quero comparar: a classe.
> Nas colunas, a resposta: se sobreviveu. Essa ordem importa, porque a porcentagem é calculada em cada linha.
> Iniciar.

### Cena 4. Ler a porcentagem na direção certa

**Tela:** tabela Porcentagem em cada linha.

**Fala:**
> Cada linha soma 100%. Na primeira classe, 61,9% sobreviveram.
> Na segunda, 43,0%. Na terceira, 25,5%.
> Cuidado com os números entre parênteses. Morreram 528 na terceira classe, mas ela também tinha muito mais gente. Compare porcentagens, não contagens.

### Cena 5. O que o acaso esperaria

**Tela:** cartão com a ideia do qui-quadrado: esperado contra observado.

**Fala:**
> Como o teste funciona? Ele imagina um mundo em que a classe não importa.
> No navio inteiro, 38% se salvaram. Então, dos 323 da primeira classe, o acaso esperaria uns 123.
> Foram 200. Muito mais.
> O qui-quadrado junta essas distâncias da tabela inteira em um número só.

### Cena 6. As duas estão ligadas?

**Tela:** tabela As duas estão ligadas.

**Fala:**
> O qui-quadrado deu 127,86, com valor-p menor que 0,001. As duas colunas estão ligadas.
> Mas ele não diz a força, porque cresce com o número de pessoas. Para isso existe o V de Cramér: 0,31.
> Nesta tabela, 0,30 é uma ligação média e 0,50 é grande.

### Cena 7. Onde está a diferença

**Tela:** abrir Resíduos ajustados.

**Fala:**
> E qual célula puxou o resultado? Abro os resíduos ajustados.
> Acima de 2, a combinação aparece mais do que o acaso faria. Abaixo de menos 2, aparece menos.
> Primeira classe e sim: 10,11. Terceira classe e não: 10,25. São os dois extremos.
> A segunda classe ficou em 1,84, perto do que se esperava.

### Cena 8. Quando os testes discordam

**Tela:** relatório da ajuda financeira e nova prisão.

**Fala:**
> Segundo exemplo: 432 homens saíram da prisão. Metade, por sorteio, recebeu ajuda financeira. A ajuda evita a volta?
> Sem ajuda, 30,6% voltaram. Com ajuda, 22,2%. Parece bom.
> Mas veja os testes. O qui-quadrado dá 0,049, por um fio. O exato de Fisher dá 0,063, do outro lado da linha.

### Cena 9. Qual dos dois vale?

**Tela:** nota da tabela e quadro "O que fazer".

**Fala:**
> O qui-quadrado é uma conta aproximada. O de Fisher é exato e vale para qualquer tamanho de amostra. A ferramenta segue o exato.
> Por isso a conclusão: não há evidência de ligação.
> E o que não vale é olhar os dois e escolher o que agrada. Decida o teste antes de ver o resultado.

### Cena 10. Razão de chances

**Tela:** linha Razão de chances.

**Fala:**
> Em tabelas de dois por dois aparece mais uma medida: a razão de chances. Aqui, 0,65.
> Um quer dizer sem diferença. Abaixo de um, quem recebeu ajuda teve menos chance de voltar.
> A faixa vai de 0,42 até 1,00. Encosta no um, e por isso a dúvida continua.

### Cena 11. Ligação não é causa

**Tela:** cartão: classe, sexo e andar do navio.

**Fala:**
> Voltando ao navio: foi a passagem que salvou as pessoas?
> A primeira classe ficava perto dos botes.
> E tinha, em proporção, mais mulheres, que embarcavam antes.
> A tabela cruzada mostra que há ligação. Para separar as razões, use a regressão, que é um dos próximos vídeos.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, mostre as porcentagens e o total de pessoas em cada linha.
> Depois, o qui-quadrado com os graus de liberdade e o valor-p.
> E a força da ligação: o V de Cramér ou, em tabelas de dois por dois, a razão de chances.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: cortar um número em faixas só para caber na tabela. Idade em jovem e velho joga informação fora.
> Outro: muitas categorias com pouca gente em cada uma. Junte as que fazem sentido juntas, e conte que juntou.
> E outro: ler a razão de chances como se fosse porcentagem. 0,65 não quer dizer 65% das pessoas.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Cruze sexo e sobreviveu no exemplo do Titanic. A ligação é mais forte que a da classe?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Grupos nas linhas, e compare porcentagens.
> O qui-quadrado diz se há ligação. O V de Cramér diz quanto.
> Os resíduos mostram onde ela está.
> Em tabela de dois por dois, siga o teste exato.
> Agora cruze duas perguntas do seu questionário.

## Como escrever no artigo

> A sobrevivência esteve associada à classe da passagem (χ²(2) = 127,86; p < 0,001; V de Cramér = 0,31). Sobreviveram 61,9% dos passageiros da primeira classe, 43,0% dos da segunda e 25,5% dos da terceira.

## Erros comuns

- Comparar contagens de grupos com tamanhos diferentes.
- Ler a porcentagem da linha como se fosse da coluna.
- Relatar o qui-quadrado sem a força da ligação.
- Escolher o teste depois de ver qual deu abaixo de 0,05.

## Exercício para a descrição do vídeo

Cruze sexo e sobreviveu no exemplo do Titanic. A ligação é mais forte que a da classe?
