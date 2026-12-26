# Vídeo 30. Escolher um ponto de corte

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `roc` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Peso da mãe e baixo peso ao nascer (n = 189) e retorno à prisão (n = 432) |
| Pré-requisito | Vídeo 23 |
| Autor | Marllus Lustosa |

## Objetivo

Avaliar se uma pontuação separa dois grupos, ler área, sensibilidade e especificidade, entender que todo corte troca um erro por outro e saber quando não usar corte nenhum.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. A partir de quanto é febre?

**Tela:** cartão com a pergunta.

**Fala:**
> A partir de que temperatura você diz que é febre? Se o corte for baixo demais, muita gente saudável toma remédio à toa.
> Se for alto demais, gente doente volta para casa sem cuidado.
> Todo corte tem esse dilema. A curva ROC mostra todos os cortes de uma vez.

### Cena 2. Dois acertos, dois erros

**Tela:** cartão: duas curvas sobrepostas com uma linha de corte.

**Fala:**
> Quase sempre os dois grupos se misturam no meio. Onde quer que você corte, alguém fica do lado errado.
> Sensibilidade é, de quem tem o problema, quantos o corte acha.
> Especificidade é, de quem não tem, quantos ele deixa em paz.
> Mova o corte para um lado, e uma sobe enquanto a outra desce.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando existe uma resposta de sim ou não conhecida: teve a doença, voltou, comprou.
> E um número que talvez a denuncie: uma pontuação, uma idade, um exame.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos nascimentos; três campos.

**Fala:**
> O exemplo tem 189 nascimentos. O que se quer descobrir: quais bebês nasceram com baixo peso.
> Os números que podem apontar: a idade e o peso da mãe, em libras.
> Aqui, qual das respostas é a procurada. No caso, sim.
> Iniciar.

### Cena 5. Primeiro: separa mesmo?

**Tela:** tabela Separa bem os grupos e seção Critério.

**Fala:**
> Antes de escolher um corte, veja se o número serve. A área sob a curva do peso da mãe é 0,613.
> Imagine sortear uma mãe de cada grupo. A área é a chance de o peso apontar a certa.
> Com 0,50 é o mesmo que sortear. A partir de 0,70 é aceitável, e de 0,80, excelente.
> Então 0,613 é pouco. O valor-p de 0,012 diz que não é puro acaso, mas não diz que é bom.

### Cena 6. Ler a curva

**Tela:** gráfico da curva ROC.

**Fala:**
> Cada ponto da curva é um corte possível. Subir é achar mais casos. Ir para a direita é dar mais alarme à toa.
> A curva perfeita encosta no canto de cima, à esquerda. A diagonal é o sorteio. As duas aqui andam perto da diagonal.

### Cena 7. O corte sugerido

**Tela:** tabela Onde cortar.

**Fala:**
> O corte sugerido para o peso da mãe é até 111,00 libras. São mães leves, uns 50 quilos.
> Ele acha 42,4% dos bebês com baixo peso e deixa em paz 78,5% dos outros. Mais da metade dos casos escapa.
> A idade faz o contrário: com 27,50 anos, acha 88,1%, mas só deixa em paz 27,7%. Quase todo mundo vira alarme.

### Cena 8. Quando o corte acusa, acerta?

**Tela:** coluna Acerto se passar.

**Fala:**
> Outra pergunta, a de quem recebe o resultado: se o corte me acusou, tenho mesmo o problema? Aqui, 47,2%.
> Esse número depende de quantos casos há na amostra. Em um lugar onde o problema é raro, ele cai muito.

### Cena 9. Qual erro custa mais?

**Tela:** terceiro item de "O que fazer" e corte de Youden.

**Fala:**
> O corte sugerido trata os dois erros como iguais. Na vida, raramente são.
> Para uma doença grave e com tratamento simples, prefira errar por alarme. Para uma cirurgia arriscada, prefira ter certeza.
> E ele foi escolhido nestes mesmos dados, então parece melhor do que é. Confira em outra amostra.

### Cena 10. Um corte que mexe com gente

**Tela:** relatório do retorno à prisão.

**Fala:**
> Segundo exemplo: 432 homens que saíram da prisão. A idade ou as condenações anteriores apontam quem volta?
> A idade chega a 0,640 de área, e as condenações, a 0,596. Pouco, nos dois casos.
> Significativo, e mesmo assim a ferramenta diz para não usar o corte. Decidir a vida de alguém com isso seria quase um sorteio.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, dê a área sob a curva com a faixa de 95%.
> Diga o corte e como ele foi escolhido.
> E dê a sensibilidade e a especificidade, sempre as duas juntas.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: mostrar só a sensibilidade alta e esconder os alarmes à toa.
> Outro: copiar o corte de outro país ou de outra idade sem conferir.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Se o seu objetivo fosse não perder nenhum bebê com baixo peso, qual das duas medidas você usaria? A que custo?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Primeiro veja a área, depois pense no corte.
> Todo corte troca um erro por outro.
> E quem escolhe o corte é o custo de cada erro.

## Como escrever no artigo

> O peso da mãe discriminou pouco os nascimentos com baixo peso (área sob a curva ROC = 0,61; IC 95% [0,52; 0,70]; n = 189). No corte de Youden (≤ 111 libras), a sensibilidade foi de 42,4% e a especificidade, de 78,5%, valores insuficientes para uso individual.

## Erros comuns

- Escolher o corte sem olhar a área.
- Relatar só a sensibilidade.
- Não testar o corte em outra amostra.
- Confundir sensibilidade com a chance de ter o problema.

## Exercício para a descrição do vídeo

Se o seu objetivo fosse não perder nenhum bebê com baixo peso, qual das duas medidas você usaria? A que custo?
