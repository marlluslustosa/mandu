# Vídeo 77. Muitas árvores acertam mais do que uma

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `forest` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Pinguins de três espécies (n = 333) e escolas da Califórnia (n = 420) |
| Pré-requisito | Vídeo 68 |
| Autor | Marllus Lustosa |

## Objetivo

Prever com centenas de árvores de decisão e entender, caso a caso, o que levou a cada previsão.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Um palpite ou trezentos?

**Tela:** cartão com a pergunta.

**Fala:**
> Imagine um pote de balas e uma turma inteira tentando adivinhar quantas há dentro.
> Quase todo mundo erra. Mas a média dos palpites costuma chegar bem perto.
> A floresta aleatória usa essa ideia com árvores de decisão.

### Cena 2. Cada árvore vê uma parte

**Tela:** cartão: cinco árvores e os votos delas.

**Fala:**
> No vídeo 68, montamos uma árvore. Ela é fácil de ler, mas muda muito se os dados mudam um pouco.
> A floresta monta centenas. Cada uma vê só uma parte dos casos e das variáveis, e por isso erra de um jeito diferente.
> No fim, elas votam. Os erros se cancelam, e o acerto sobra.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando o objetivo é prever bem, um número ou uma categoria.
> E quando as relações podem ser em curva, ou uma coisa depender da outra. Você não precisa dizer isso a ela.
> Se você precisa mostrar regras simples, prefira uma árvore só.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos pinguins; resultado e o que pode ajudar.

**Fala:**
> Abro o exemplo dos pinguins. Pelas medidas do corpo, dá para saber a espécie?
> O que pode ajudar: bico, nadadeira, peso e sexo.
> São 300 árvores. Iniciar.

### Cena 5. Acerta em casos novos?

**Tela:** tabela Acerta em casos novos?

**Fala:**
> Ela acerta 97,3% dos pinguins. Quem dissesse sempre a espécie mais comum acertaria 43,8%.
> E esse acerto é honesto. Cada árvore só é testada em pinguins que ela não viu.

### Cena 6. O que mais pesa

**Tela:** gráfico Quanto cada variável pesa.

**Fala:**
> Mas o que ela olhou para decidir? Para isso existe o SHAP, que reparte cada previsão entre as variáveis.
> O comprimento do bico é o que mais pesa. Em média, muda a previsão em 28,3%.
> A nadadeira vem em segundo, e a altura do bico, em terceiro. O relatório mostra ainda como a previsão muda com cada medida.
> O sexo quase não conta: 0,8%.

### Cena 7. Uma previsão explicada

**Tela:** tabela Duas previsões explicadas.

**Fala:**
> E aqui está o melhor. A ferramenta abre a conta de um caso, parcela por parcela.
> Antes de olhar o pinguim, a chance de ele ser da espécie Adelie é de 44,0%.
> O bico curto, sozinho, soma 32,0%. A nadadeira curta soma mais 14,6%.
> Somando tudo, a previsão chega a 100,0%. Dá para explicar a qualquer pessoa.

### Cena 8. Quando a regressão empata

**Tela:** relatório das escolas.

**Fala:**
> Segundo exemplo: o que pesa na nota de leitura das escolas?
> A floresta explica 82,5% da variação. A regressão comum, 83,2%.
> Empate. Nesse caso, fique com a regressão, que é mais simples de explicar.

### Cena 9. Peso não é causa

**Tela:** último item de O que fazer.

**Fala:**
> O que mais pesou foi a parte de alunos com almoço gratuito. Cortar o almoço melhoraria a nota? Claro que não.
> O almoço só indica onde há mais pobreza. O SHAP explica a previsão, e não a causa das coisas.

### Cena 10. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga o número de árvores e a semente.
> O acerto em casos novos, ao lado de um modelo simples.
> E o gráfico do que mais pesa.

### Cena 11. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> O erro mais comum é ler o que pesa como causa.
> Outro é não comparar com um modelo simples. Às vezes, ele basta.

### Cena 12. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos pinguins, tire o comprimento do bico da lista. Quanto o acerto cai?

### Cena 13. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. São muitas árvores, com um voto cada.
> O SHAP abre a conta de cada previsão.
> E, se empatar com a regressão, fique com o mais simples.

## Como escrever no artigo

> Uma floresta aleatória com 300 árvores (semente 123) previu a espécie do pinguim com 97,3% de acerto nos casos fora da amostra de cada árvore, ante 43,8% da resposta mais comum. Pelos valores SHAP, o comprimento do bico foi o que mais pesou na previsão (28,3% em média), seguido da nadadeira (12,8%).

## Erros comuns

- Ler a variável que mais pesa como se fosse a causa.
- Não comparar com um modelo mais simples.
- Usar para prever algo que só se sabe depois do resultado.
- Explicar uma previsão e generalizar para todos os casos.

## Exercício para a descrição do vídeo

No exemplo dos pinguins, tire o comprimento do bico da lista. Quanto o acerto cai?
