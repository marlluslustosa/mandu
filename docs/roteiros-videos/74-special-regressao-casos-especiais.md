# Vídeo 74. Quando a regressão comum não serve

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `special` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Artigos publicados no doutorado (n = 915), eleições para o Senado americano (n = 1.297) e bactéria no ouvido de crianças (n = 220) |
| Pré-requisito | Vídeo 23 |
| Autor | Marllus Lustosa |

## Objetivo

Reconhecer o que os dados têm de particular e deixar a ferramenta escolher a regressão certa para cada caso.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. A régua comum não serve

**Tela:** cartão com três situações.

**Fala:**
> A regressão comum supõe dados bem-comportados. Muitas vezes, eles não são.
> Há zeros demais, como artigos publicados.
> Há uma regra que decide quem recebe, como uma nota de corte.
> Ou a mesma pessoa aparece várias vezes.

### Cena 2. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Esta janela junta essas situações. Serve para contagens com zeros demais e para respostas travadas no mínimo ou no máximo.
> Para pessoas que se repetem, turmas, ou casos que vêm em pares.
> E para quando um corte decide quem recebe, ou quando a pessoa escolhe entre opções, como ônibus e carro.

### Cena 3. Primeiro exemplo: zeros demais

**Tela:** exemplo dos artigos; o que os dados têm de especial.

**Fala:**
> Primeiro exemplo: quantos artigos cada pessoa publicou no doutorado. Muita gente não publicou nenhum.
> A janela começa com uma pergunta simples: o que os seus dados têm de especial? Você não precisa saber o nome do método.
> Conforme a resposta, ela pede só as colunas necessárias. Iniciar.

### Cena 4. Dois tipos de zero

**Tela:** tabelas Quanto e Sempre zero.

**Fala:**
> O modelo separa dois tipos de zero. Quem nunca publicaria, e quem só não publicou ainda.
> Por isso há duas tabelas. A primeira explica a quantidade. Cada filho pequeno multiplica a contagem por 0,859, ou seja, diminui.
> A segunda explica quem nunca publica. Um orientador que publica mais reduz essa chance: razão de 0,414.

### Cena 5. Valeu a pena?

**Tela:** tabela Que modelo explica melhor os zeros?

**Fala:**
> Havia 275 pessoas sem nenhum artigo. O modelo mais simples, o de Poisson, esperava só 191.
> A ferramenta compara quatro modelos pelo AIC, e o menor ganha. Aqui, 3126,0.

### Cena 6. A ideia do corte

**Tela:** cartão: pontos dos dois lados de um corte, com um salto.

**Fala:**
> Agora, outra situação. Uma regra com corte: quem passa recebe, e quem não passa não recebe.
> Quem passou raspando e quem quase passou são muito parecidos. Foi quase sorte.
> Então, se o resultado dá um salto bem no corte, esse salto é o efeito de ter passado.

### Cena 7. Ganhar por pouco

**Tela:** relatório das eleições para o Senado.

**Fala:**
> No Senado americano, ganhar hoje ajuda a ganhar depois? O corte é zero de vantagem: acima dele, o partido venceu.
> O salto é de 7,415 pontos na eleição seguinte, com faixa de 4,095 a 10,919.
> A ferramenta também confere o que não deveria saltar, e se alguém escolheu o lado. Os dois testes passaram.
> Mas atenção. O efeito vale para quem está perto do corte, e não para todos.

### Cena 8. A mesma criança várias vezes

**Tela:** relatório da bactéria no ouvido.

**Fala:**
> Terceiro exemplo: 50 crianças, examinadas em várias semanas. O remédio diminui a bactéria?
> Se cada exame contasse como uma criança nova, o valor-p do remédio seria 0,019. Parece um achado.
> Levando em conta que é a mesma criança, ele passa a 0,063. A evidência some.

### Cena 9. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga primeiro o que os dados têm de especial. É isso que justifica o método.
> Depois, o nome do modelo, que está no relatório.
> E as conferências, como o que não deveria saltar no corte.

### Cena 10. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> O erro mais perigoso é testar vários modelos e ficar com o de menor valor-p. Escolha pela forma dos dados.
> Outro é contar cada medida como se fosse outra pessoa.

### Cena 11. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos artigos, tire os filhos pequenos da lista. O modelo com zeros em excesso ainda ganha?

### Cena 12. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Comece pela forma dos dados, e não pelo nome do método.
> Quando há um corte, compare quem está dos dois lados dele.
> E quem se repete não é gente nova.

## Como escrever no artigo

> Como 275 das 915 pessoas não haviam publicado, usamos um modelo binomial negativo com zeros em excesso, que teve o menor AIC (3126,0 contra 3135,9 do binomial negativo comum). Cada filho pequeno reduziu a contagem esperada de artigos (razão = 0,859; IC 95%: 0,773 a 0,956), e mais artigos do orientador reduziram a chance de nunca publicar (razão de chances = 0,414; IC 95%: 0,223 a 0,769).

## Erros comuns

- Testar vários modelos e relatar só o de menor valor-p.
- Tratar medidas repetidas da mesma pessoa como pessoas diferentes.
- Estender o efeito no corte a quem está longe dele.
- Não conferir se alguém pôde escolher de que lado do corte ficar.

## Exercício para a descrição do vídeo

No exemplo dos artigos, tire os filhos pequenos da lista. O modelo com zeros em excesso ainda ganha?
