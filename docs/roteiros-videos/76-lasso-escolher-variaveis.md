# Vídeo 76. Ficar só com o que importa

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `lasso` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Consumo de combustível de carros (n = 32) e diabetes (n = 532) |
| Pré-requisito | Vídeo 23 |
| Autor | Marllus Lustosa |

## Objetivo

Partir de muitas explicações possíveis e ficar com poucas, escolhidas pelo acerto em casos novos.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Explicações demais

**Tela:** cartão com a pergunta.

**Fala:**
> Você mediu muita coisa e não sabe o que importa. Acontece em quase toda pesquisa.
> Um carro tem peso, motor, cilindros, potência, marchas.
> Quais dessas informações bastam para prever o consumo?

### Cena 2. Cada variável paga para entrar

**Tela:** cartão: quatro barras; duas encolhem e duas somem.

**Fala:**
> O lasso funciona como uma mala pequena. Cada variável paga um preço para entrar.
> Quem ajuda muito paga e continua, só que um pouco menor. Quem ajuda pouco não consegue pagar, e sai.
> E qual é o preço justo? A ferramenta testa vários, em casos que ficaram escondidos, e vê qual erra menos.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando há muitas explicações possíveis, às vezes mais do que casos.
> E quando o objetivo é prever, com um modelo enxuto.
> Se você já tem uma hipótese da teoria, fique com a regressão. Lá quem escolhe as variáveis é você.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos carros; explicações possíveis e quantas guardar.

**Fala:**
> Abro o exemplo dos carros. Quero explicar quantos quilômetros eles fazem por litro.
> Marco nove explicações possíveis, sem medo de exagerar.
> E deixo a opção recomendada: o mínimo de variáveis que erra quase tão pouco. Iniciar.

### Cena 5. O que ficou

**Tela:** tabela O que ficou?

**Fala:**
> De nove, ficaram três: peso, cilindros e potência.
> O peso do carro é o que mais conta: -0,864 no peso padronizado. O sinal negativo diz que carro pesado anda menos por litro.
> A potência quase não entrou: -0,098.

### Cena 6. Acerta em casos novos?

**Tela:** segundo item de O que fazer e tabela dos erros.

**Fala:**
> Com só três, o modelo explica 66% da variação em carros que ele não viu.
> O erro cai de 6,875, sem variável nenhuma, para 2,164.
> Neste gráfico, o erro despenca no começo e depois para de cair. Dali em diante, mais variáveis não ajudam.

### Cena 7. Sair não é não importar

**Tela:** avisos de O que fazer.

**Fala:**
> O tamanho do motor ficou de fora. Ele não importa? Importa, sim.
> É que motor, cilindros e peso andam juntos. Quando duas variáveis dizem quase o mesmo, o lasso costuma ficar com uma só.
> Com outra amostra, parecida com esta, ela poderia ficar com o motor e largar os cilindros. Por isso, não se apegue à lista.
> E repare: não há valor-p. É de propósito, porque a escolha já usou estes dados.

### Cena 8. Um segundo exemplo: diabetes

**Tela:** relatório do diabetes.

**Fala:**
> Segundo exemplo: que exames apontam quem tem diabetes? Agora o resultado é sim ou não.
> Ficaram seis de sete. A glicose lidera, com 1,019 no peso padronizado.
> Por ser sim ou não, o relatório traz também a razão de chances de cada exame.
> Nem sempre o lasso corta muito. Aqui quase todas ajudam um pouco, e só a pressão saiu.

### Cena 9. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, liste todas as variáveis que você testou, e não só as que ficaram.
> Diga como o preço foi escolhido, em quantas partes, e qual foi a semente.
> E o acerto em casos novos.

### Cena 10. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> O erro mais comum é pegar as que ficaram, fazer uma regressão nos mesmos dados e relatar o valor-p. Ele sai bom demais.
> Outro é dizer que a variável que saiu não tem efeito.

### Cena 11. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos carros, troque o lasso pela rede elástica, que mantém as variáveis parecidas. Quantas ficam agora?

### Cena 12. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Muitas entram, poucas ficam.
> Quem decide quantas ficam são os casos novos.
> E o lasso serve para prever, e não para testar hipóteses.

## Como escrever no artigo

> Partimos de nove características dos carros e usamos o lasso, com a penalidade escolhida por validação cruzada em dez partes (regra de um erro-padrão, semente 123). Ficaram três: peso, cilindros e potência. Em casos novos, o modelo explicou 66% da variação do consumo.

## Erros comuns

- Fazer uma regressão só com as que ficaram, nos mesmos dados, e relatar o valor-p.
- Dizer que uma variável que saiu não tem efeito.
- Não contar quantas variáveis foram testadas.
- Incluir algo que só se sabe depois do resultado.

## Exercício para a descrição do vídeo

No exemplo dos carros, troque o lasso pela rede elástica, que mantém as variáveis parecidas. Quantas ficam agora?
