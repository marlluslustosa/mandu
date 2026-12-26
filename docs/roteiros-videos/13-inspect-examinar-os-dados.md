# Vídeo 13. Examinar os dados

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `inspect` |
| Duração estimada | cerca de 6 minutos |
| Exemplos usados | 25 perguntas de personalidade (n = 2.800) e a pesquisa de reputação corporativa (n = 344) |
| Pré-requisito | nenhum |
| Autor | Marllus Lustosa |

## Objetivo

Encontrar respostas em branco, distribuições tortas, casos distantes e quem marcou tudo igual, e decidir o que fazer com cada um sem jogar gente fora à toa.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Antes de cozinhar, olhe os ingredientes

**Tela:** cartão com a pergunta.

**Fala:**
> Ninguém começa a cozinhar sem olhar os ingredientes. Com dados é igual.
> O melhor método do mundo não conserta resposta estragada.
> Há quatro coisas para procurar antes de qualquer conta, e a ferramenta olha as quatro de uma vez.

### Cena 2. As quatro coisas

**Tela:** cartão com os quatro problemas, um por linha.

**Fala:**
> Primeira: respostas em branco. A pessoa pulou a pergunta.
> Segunda: distribuição torta. Quase todo mundo marcou o mesmo lado.
> Terceira: casos distantes. Uma combinação de respostas que ninguém mais deu.
> Quarta: quem marcou tudo igual, de cima a baixo, talvez sem ler.

### Cena 3. Abrir o exemplo

**Tela:** página inicial, exemplo das 25 perguntas de personalidade.

**Fala:**
> Abro o exemplo das 25 perguntas de personalidade.
> São 2800 pessoas, com respostas de 1 a 6. Dados assim, grandes, sempre têm alguma coisa estranha.
> Na janela, marco as colunas que vou usar na análise. Só elas, porque o resto não interessa agora.
> Iniciar.

### Cena 4. Respostas em branco

**Tela:** primeiro item de "O que fazer" e coluna Em branco.

**Fala:**
> Começo pelas respostas em branco. 364 pessoas deixaram pelo menos uma, o que dá 13,0%.
> Parece muito. Mas espalhado por 25 perguntas, cada coluna tem poucas. A pior, N4, tem 36.
> O limite que pede atenção é 5% por coluna, e nenhuma chega lá.

### Cena 5. Em branco por acaso?

**Tela:** abrir "Testes do conjunto", linha do teste de Little.

**Fala:**
> Mas a quantidade não é tudo. Importa também o motivo. Foi distração ou a pessoa evitou a pergunta?
> O teste de Little verifica se os brancos parecem cair por acaso. Abaixo de 0,05, há algum padrão. É o caso aqui.
> Com milhares de pessoas, padrões pequenos já aparecem. Então a orientação não é entrar em pânico, e sim ver quem deixou de responder.

### Cena 6. Distribuições tortas

**Tela:** cartão com três curvas: torta à esquerda, equilibrada, torta à direita.

**Fala:**
> Agora, a forma das respostas. A assimetria diz para que lado a distribuição pende.
> Se quase todos concordam muito, ela pende e fica negativa. Se quase todos discordam, positiva.
> A curtose diz se há respostas demais nas pontas. Para as duas, entre menos 2 e 2 é aceitável.

### Cena 7. Ler a tabela das colunas

**Tela:** tabela Cada coluna: assimetria, curtose e Shapiro-Wilk.

**Fala:**
> Na tabela, a mais torta é O4, com −1,218. Ainda dentro do limite.
> A última coluna é o teste de Shapiro-Wilk, e aqui todo mundo se assusta: tudo abaixo de 0,001.
> Calma. Respostas de 1 a 6 nunca formam uma curva perfeita, e com tanta gente o teste sempre acusa. Leia primeiro a assimetria e a curtose.

### Cena 8. Quem marcou tudo igual

**Tela:** terceiro item de "O que fazer".

**Fala:**
> 4 pessoas marcaram a mesma resposta nas 25 perguntas, e a ferramenta diz a linha de cada uma.
> Aqui o sinal é forte, porque há perguntas ao contrário. Quem concorda com tudo se contradiz.
> Volte ao questionário e confira o tempo de resposta, se você tiver.

### Cena 9. Casos distantes

**Tela:** tabela Casos distantes dos outros.

**Fala:**
> E os casos distantes. Cada resposta sozinha pode ser normal, mas a combinação é rara.
> Como alguém de 12 anos, viúvo e aposentado. Cada palavra existe. As três juntas, não.
> A mais distante é a linha 867, com 106,28 na distância de Mahalanobis.
> São 84 casos. E a regra de ouro: diferente não é errado. Só exclua se houver erro de digitação ou se a pessoa não é do seu público.

### Cena 10. Um segundo exemplo

**Tela:** relatório da pesquisa de reputação corporativa.

**Fala:**
> Compare com uma pesquisa menor, a de reputação de empresas, com dez perguntas.
> Só 8 casos têm branco, 2,3%.
> E aqui o teste de Little dá 0,751. Os brancos parecem mesmo obra do acaso.
> 8 pessoas marcaram tudo igual. Mas são só dez perguntas, todas no mesmo sentido: pode ser alguém que gosta muito da empresa.
> O mesmo sinal, duas leituras. É por isso que a ferramenta aponta, e quem decide é você.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, conte quantas respostas ficaram em branco e o que você fez com elas.
> Informe a faixa da assimetria e da curtose. Uma frase basta.
> E, se alguém saiu, diga por qual regra, decidida antes de ver o resultado.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> O erro mais comum é apagar todos os casos distantes, sem olhar um por um.
> Outro é esquecer que 99 era código de resposta em branco. A média dispara, e a culpa parece ser do método.
> E o pior é examinar os dados só depois de rodar o modelo, quando já se sabe quem atrapalha.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo de reputação, veja as linhas marcadas na aba Dados. Você tiraria alguma? Escreva o motivo.

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Em branco, até 5% por coluna, e veja o motivo.
> Assimetria e curtose, entre menos 2 e 2.
> Diferente não é errado. Confira antes de excluir.
> E, se tirar alguém, conte no artigo quantos foram e por quê.
> Agora examine os seus dados antes de rodar o próximo modelo.

## Como escrever no artigo

> Antes da análise, examinaram-se dados ausentes, distribuição e casos atípicos. Nenhuma variável teve mais de 5% de respostas ausentes (teste MCAR de Little: χ² = 35,48; gl = 42; p = 0,751). A assimetria e a curtose ficaram entre −2 e +2. Onze casos tiveram distância de Mahalanobis com p < 0,001 e foram mantidos, por não haver sinal de erro.

## Erros comuns

- Excluir todos os casos distantes de forma automática.
- Tratar 99 ou −99 como resposta, e não como branco. Marque o código na importação.
- Trocar de método só porque o Shapiro-Wilk deu abaixo de 0,05.
- Tirar pessoas e não contar no artigo.

## Exercício para a descrição do vídeo

No exemplo de reputação, veja as linhas marcadas na aba Dados. Você tiraria alguma? Escreva o motivo.
