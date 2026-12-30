# Vídeo 70. Ver se outro modelo explicaria melhor

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `plausibility` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Cadeia de efeitos (100 casos simulados) e treze testes de inteligência (n = 145) |
| Pré-requisito | Vídeo 43 |
| Autor | Marllus Lustosa |

## Objetivo

Pôr o modelo para disputar com os vizinhos, com uma ligação a mais ou a menos, ler a probabilidade de cada um e saber o que fazer quando um vizinho ganha.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. O suspeito e o irmão

**Tela:** cartão com a pergunta.

**Fala:**
> Um detetive encontra um suspeito. Todas as pistas combinam com ele. Caso resolvido?
> Calma. E se as mesmas pistas combinam também com o irmão dele?
> Com modelos é igual. O seu tem bom ajuste, e você comemora. Mas ninguém perguntou se outro, quase igual, se ajusta melhor.

### Cena 2. Os vizinhos do modelo

**Tela:** cartão: o modelo, um vizinho sem uma seta e outro com uma a mais.

**Fala:**
> A ferramenta pega o seu desenho e cria os vizinhos. Um sem esta seta.
> Outro com uma seta a mais. E assim por diante, sempre uma mudança por vez.
> Depois calcula todos com os mesmos dados e reparte 100% de probabilidade entre eles.
> Quem se ajusta bem com poucas setas leva mais. Seta sobrando custa pontos.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use depois que o ajuste do seu modelo ficou bom. É a pergunta seguinte.
> E quando a teoria deixa dúvida em alguma seta, ou no que uma pergunta mede.
> Atenção: a conta usa o modelo de covariância, o do vídeo 43, e não o PLS.

### Cena 4. Abrir o exemplo

**Tela:** exemplo da cadeia de efeitos; probabilidade desejada.

**Fala:**
> Este exemplo repete o guia do pacote que calcula isso no R. Uma causa age sobre o resultado por dois passos no meio, e também direto.
> Vou comparar o desenho inteiro, com as setas.
> E digo a probabilidade que me deixaria satisfeito: 80%.
> Iniciar.

### Cena 5. Primeiro lugar, por um fio

**Tela:** tabela Os modelos mais plausíveis.

**Fala:**
> Foram 7 modelos na disputa. O meu ficou em primeiro, com 32,3%.
> Mas olhe o segundo, sem a seta direta: 32,0%. É um empate.
> Ou seja, estes dados não sabem dizer se o efeito direto existe. Se eu mostrasse só o meu modelo, ninguém saberia disso.

### Cena 6. De onde vem a probabilidade

**Tela:** coluna do BIC e seção Critério.

**Fala:**
> A probabilidade sai do BIC, uma nota que premia o ajuste e cobra por seta. O meu modelo é o zero, e aqui está quanto cada vizinho fica acima.
> O último, sem a seta do segundo passo para o resultado, fica 9,0 acima. Essa seta faz falta: ele só tem 0,4%.
> Para ler a diferença: até 2, a evidência é fraca. De 6 a 10, forte. Acima de 10, muito forte.

### Cena 7. Quanta confiança eu precisaria ter?

**Tela:** tabela Quanto confiar no seu modelo.

**Fala:**
> Essa conta supõe que, antes dos dados, todos os modelos tinham a mesma chance. Mas você tem uma teoria.
> Então a ferramenta faz a pergunta ao contrário. Para chegar a 80%, eu já precisaria ter 58,3% de confiança no modelo, antes dos dados.
> Os estudos anteriores justificam isso? Se sim, argumente. Se não, diga que ainda há dúvida.

### Cena 8. Bom ajuste, quinto lugar

**Tela:** relatório dos treze testes de inteligência.

**Fala:**
> Segundo exemplo, do artigo que apresentou o método: 145 alunos, treze testes e três habilidades. Agora comparo só o que cada teste mede.
> O CFI do modelo é 0,936. Muita gente aceitaria e seguiria em frente.
> Só que ele ficou em 5º lugar entre 30, com menos de 0,1% de probabilidade.
> O primeiro colocado tem 65,5%. Nele, a habilidade espacial também mede o teste das letras retas e curvas.

### Cena 9. E agora, troco o modelo?

**Tela:** terceiro item de O que fazer e seção Critério.

**Fala:**
> Então troco o meu modelo pelo vencedor? Calma. Primeiro, a teoria. Distinguir letras retas de curvas exige olhar a forma. Faz sentido que seja espacial.
> Mesmo assim, essa ideia nasceu destes dados. Ela vira uma hipótese nova, para testar em outra amostra.
> Mudar o desenho só porque a lista mandou ajusta o modelo a esta amostra, e não ao mundo.

### Cena 10. O que ela não prova

**Tela:** seção Critério, primeiro item.

**Fala:**
> Probabilidade alta não quer dizer modelo verdadeiro. Ela só compara os modelos da lista.
> Se o mundo funciona de um jeito bem diferente, nenhum vizinho vai mostrar isso. Os vizinhos moram na mesma rua.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga quantos modelos foram comparados e em que posição ficou o seu.
> Dê a probabilidade do seu e a do principal concorrente.
> E explique, pela teoria, por que manteve ou por que mudou.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: parar no bom ajuste, como se ele provasse o modelo.
> Outro, grave: trocar pelo vencedor e escrever como se fosse a hipótese desde o começo.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo da cadeia, troque a probabilidade desejada para 60. Quanta confiança prévia ela pede agora?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Bom ajuste não basta: compare com os vizinhos.
> Um empate também é informação. Conte no texto.
> E quem decide se o modelo muda é a teoria, e não a lista.

## Como escrever no artigo

> O modelo proposto foi comparado com seus vizinhos, com um parâmetro a mais ou a menos, pela probabilidade a posteriori baseada no BIC (Pesigan et al., 2026). Entre sete modelos, foi o mais plausível (32,3%), praticamente empatado com o modelo sem o efeito direto (32,0%; diferença de BIC de 0,0). Os dados não permitem separar os dois.

## Erros comuns

- Tratar bom ajuste como prova de que o modelo é o certo.
- Trocar o modelo pelo vencedor sem apoio da teoria.
- Apresentar como hipótese original uma ligação sugerida pelos dados.
- Ler a probabilidade como a chance de o modelo ser verdadeiro.

## Exercício para a descrição do vídeo

No exemplo da cadeia, troque a probabilidade desejada para 60. Quanta confiança prévia ela pede agora?
