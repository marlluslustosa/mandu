# Vídeo 19. Comparar a média de grupos

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `compare` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Peso de pinguins de três espécies (n = 342) e simpatia por quem protesta (n = 129) |
| Pré-requisito | Vídeo 14 |
| Autor | Marllus Lustosa |

## Objetivo

Testar se dois ou mais grupos têm médias diferentes, ler o valor-p com o tamanho do efeito, ver quais pares diferem e relatar um resultado sem diferença.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Os grupos são mesmo diferentes?

**Tela:** cartão com a pergunta.

**Fala:**
> A turma A tirou 7,2 de média, e a turma B tirou 7,5. A turma B é melhor?
> Talvez. Ou talvez um aluno tenha dormido mal no dia da prova.
> Médias quase nunca saem iguais. A pergunta é se a distância entre elas é maior do que a sorte faria.

### Cena 2. Distância e mistura

**Tela:** cartão com dois pares de curvas: separadas e sobrepostas.

**Fala:**
> Para responder, olhamos duas coisas: a distância entre as médias e o quanto as pessoas variam dentro de cada grupo.
> Se cada grupo é bem parecido por dentro, uma distância pequena já chama atenção.
> Se todo mundo varia muito, a mesma distância se perde na mistura.

### Cena 3. Abrir o exemplo

**Tela:** exemplo dos pinguins; campos O que comparar e Grupos.

**Fala:**
> Exemplo: três espécies de pinguim têm o mesmo peso?
> Em O que comparar, vai o número. Em Grupos, a coluna que separa.
> Com dois grupos, a ferramenta usa o teste t. Com três ou mais, a análise de variância. Você não precisa escolher.
> Iniciar.

### Cena 4. Primeiro, o gráfico

**Tela:** gráfico das médias com faixa de 95%.

**Fala:**
> Comece pelo gráfico. Cada ponto é uma média, e o traço é a faixa onde ela pode estar.
> Duas espécies ficam lado a lado, com faixas que se cruzam. A Gentoo está longe das duas.
> Já dá para adivinhar o resultado. Agora, os números confirmam.

### Cena 5. O teste geral

**Tela:** tabela Os grupos são diferentes.

**Fala:**
> O teste se chama ANOVA de Welch. O valor-p é menor que 0,001: dificilmente a diferença é só acaso.
> Por que Welch? Porque ele não exige que os grupos variem igual, e quase nunca variam.
> E o tamanho do efeito é 0,67. A espécie explica 67% da variação do peso. Acima de 0,14 já seria grande.

### Cena 6. Quais pares diferem

**Tela:** tabela Quais grupos diferem entre si.

**Fala:**
> O teste geral diz que alguém é diferente, mas não diz quem. Para isso, esta tabela compara os pares.
> Chinstrap e Adelie: 32,426 gramas de diferença, com valor-p de 0,588. Não há evidência de que difiram.
> Gentoo e Adelie: 1375,354 gramas. A faixa vai de 1259,525 a 1491,183, bem longe do zero.
> O d de Cohen, 2,87, mede essa distância em desvios-padrão. É enorme.

### Cena 7. Por que o valor-p é ajustado

**Tela:** coluna Valor-p ajustado e nota da tabela.

**Fala:**
> Repare no nome da coluna: valor-p ajustado.
> Quem compra muitos bilhetes tem mais chance de ganhar por sorte. Quem compara muitos pares, também. O ajuste de Holm cobra esse preço.

### Cena 8. Quando não há diferença

**Tela:** relatório da simpatia pela advogada, por tipo de protesto.

**Fala:**
> Agora um resultado que dá medo em quem pesquisa: não deu diferença.
> Mulheres leram sobre uma advogada injustiçada. Em um grupo ela protesta pelas colegas, em outro, por si mesma, e em outro ela se cala. A simpatia por ela muda?
> O valor-p é 0,098. Não há evidência de diferença.

### Cena 9. O que o fator de Bayes acrescenta

**Tela:** linha Fator de Bayes e segundo item de "O que fazer".

**Fala:**
> Isso prova que tanto faz protestar? Não. Para saber, olhe o fator de Bayes: 0,93.
> Acima de 3, os dados falam a favor da diferença. Abaixo de 0,33, a favor de não haver. No meio, eles não decidem.
> Aqui ficou no meio. A frase honesta é: com estas 129 pessoas, não dá para saber.

### Cena 10. Duas opções que ajudam

**Tela:** clicar em Mudar as escolhas; segundo agrupamento e Descontar o efeito de.

**Fala:**
> Voltando à janela, há duas opções úteis.
> Segundo agrupamento cruza dois fatores, como protesto e idade, e mostra se um muda o efeito do outro.
> E Descontar o efeito de compara os grupos como se todos tivessem o mesmo valor em outra coluna, como a mesma idade.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, dê a média, o desvio-padrão e o número de casos de cada grupo.
> Depois o teste, com os graus de liberdade e o valor-p.
> E o que mais importa ao leitor: o tamanho do efeito e a faixa da diferença.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: com três grupos, fazer três testes t separados. A chance de alarme falso cresce.
> Outro: achar que valor-p pequeno quer dizer efeito grande. Com muita gente, até diferença sem importância passa no teste.
> E outro: decidir só olhando se as faixas do gráfico se cruzam. Elas podem se cruzar um pouco e a diferença existir. Leia o teste do par.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Compare a nadadeira das três espécies. Desta vez, todos os pares diferem?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Gráfico primeiro, teste depois.
> Relate sempre o valor-p e o tamanho do efeito.
> Com três grupos ou mais, veja quais pares diferem.
> E não achar diferença não prova igualdade.
> Se as medidas são das mesmas pessoas em dois momentos, este não é o teste certo. Veja o próximo vídeo.

## Como escrever no artigo

> O peso diferiu entre as espécies (ANOVA de Welch: F(2; 189,5) = 317,57; p < 0,001; ω² = 0,67). Pelas comparações com ajuste de Holm, a Gentoo pesou mais que a Adelie (diferença de 1.375 g; IC 95% [1.260; 1.491]; d = 2,87) e que a Chinstrap (1.343 g; d = 2,89). Não houve evidência de diferença entre Chinstrap e Adelie (p = 0,588).

## Erros comuns

- Relatar só o valor-p, sem o tamanho do efeito.
- Fazer vários testes t em vez de um teste geral.
- Usar esta tela para antes e depois das mesmas pessoas.
- Escrever que os grupos são iguais porque o valor-p passou de 0,05.

## Exercício para a descrição do vídeo

Compare a nadadeira das três espécies. Desta vez, todos os pares diferem?
