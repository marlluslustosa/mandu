# Vídeo 33. Ver se uma relação é curva

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `curves` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Reputação corporativa (n = 344) e satisfação de clientes de celular (n = 250) |
| Pré-requisito | Vídeo 4 |
| Autor | Marllus Lustosa |

## Objetivo

Testar se um caminho do modelo faz curva, ler o termo ao quadrado e o gráfico, e usar o resultado como verificação de robustez.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. O quinto café

**Tela:** cartão com a pergunta.

**Fala:**
> O primeiro café do dia salva a manhã. O segundo ajuda. O quinto só tira o sono.
> Mais café nem sempre dá mais disposição na mesma medida. A relação faz curva.
> O PLS-SEM comum só desenha retas. Aqui a gente testa se a reta basta.

### Cena 2. Três formas

**Tela:** cartão: reta, perde força, muda de direção.

**Fala:**
> Na reta, cada ponto a mais vale sempre o mesmo.
> Aqui, o efeito perde força: no começo ajuda muito, depois quase nada. É o caso mais comum em satisfação.
> E aqui, passa do ponto e vira. É a história do café.

### Cena 3. Como o teste funciona

**Tela:** cartão com a ideia do quadrado.

**Fala:**
> O truque é colocar no modelo a variável e também o quadrado dela.
> O quadrado só ajuda a explicar se houver curva. Sinal negativo: a curva se dobra para baixo. Positivo: para cima.

### Cena 4. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use como verificação de robustez, depois do modelo pronto. Muitas revistas pedem.
> E quando a sua teoria fala em ponto ideal, em saturação ou em exagero.

### Cena 5. Abrir o exemplo

**Tela:** exemplo da reputação corporativa; Subamostras.

**Fala:**
> Abro o exemplo da reputação. Não há o que escolher: a ferramenta testa todos os caminhos.
> Aqui ficam as subamostras do bootstrapping, para saber se cada curva é mais que acaso.
> Iniciar.

### Cena 6. Cada caminho é mesmo uma reta?

**Tela:** tabela principal.

**Fala:**
> São cinco caminhos. Em quatro, a leitura é que a reta basta. Por exemplo, o primeiro, com valor-p de 0,269.
> Em um, há curva: da simpatia para a lealdade, o efeito do quadrado é −0,056, com valor-p de 0,040.
> O sinal é negativo: o efeito perde força.

### Cena 7. Ver a curva

**Tela:** gráfico da curva com a reta.

**Fala:**
> No gráfico, a reta e a curva juntas, sobre os clientes. Para quem gosta pouco da empresa, cada ponto a mais de simpatia rende bastante.
> Para quem já gosta muito, ela rende menos. As duas ficam próximas no meio, onde está a maioria.

### Cena 8. Cuidado com a sorte

**Tela:** segundo item de "O que fazer" e abrir os detalhes.

**Fala:**
> Foram cinco testes de uma vez, e só um passou, raspando. Pode ser acaso, e a ferramenta avisa.
> Nos detalhes, a faixa vai de −0,106 a 0,002. Ela encosta no zero.
> E o tamanho, o f ao quadrado, é 0,009. Minúsculo. Eu manteria o modelo reto e contaria isso no artigo.

### Cena 9. Uma curva mais convincente

**Tela:** relatório da satisfação de clientes.

**Fala:**
> Segundo exemplo: clientes de celular, com 12 caminhos.
> Da satisfação para a lealdade, −0,100, com valor-p de 0,013.
> Agora a faixa, de −0,180 a −0,023, fica toda abaixo de zero. E faz sentido: sair do insatisfeito para o satisfeito segura o cliente. Do satisfeito para o encantado, nem tanto.

### Cena 10. O que fazer com isso

**Tela:** primeiro item de "O que fazer" e Critério.

**Fala:**
> Achar curva não derruba o seu modelo. O coeficiente continua sendo o efeito médio.
> E, se nenhuma aparecer, melhor ainda: você pode escrever que o modelo em reta está bem sustentado.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga que testou todos os caminhos, e não só o que deu curva.
> Dê o termo ao quadrado, a faixa e o tamanho.
> E mostre o gráfico, se houver curva.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: ver a curva e inventar a teoria depois. Se não esperava, chame de achado a confirmar.
> Outro: ler perde força como prejudica. A linha pode continuar subindo, só mais devagar.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo dos celulares, compare a coluna Reta sozinha com a Parte reta, com o quadrado. O efeito médio mudou muito?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Quadrado significativo quer dizer curva.
> Em um efeito que sobe, negativo perde força e positivo ganha.
> E olhe sempre o tamanho e o gráfico.

## Como escrever no artigo

> Como verificação de robustez, testaram-se termos quadráticos em todos os caminhos (dois estágios; 1.000 subamostras). Somente o efeito da satisfação sobre a lealdade mostrou curvatura (β do quadrado = −0,10; IC 95% [−0,18; −0,02]; p = 0,013; f² = 0,04): o efeito perde força nos níveis altos de satisfação.

## Erros comuns

- Relatar só o caminho em que a curva apareceu.
- Inventar a teoria depois do resultado.
- Ignorar que muitos testes geram falsos achados.
- Confundir perder força com mudar de direção.

## Exercício para a descrição do vídeo

No exemplo dos celulares, compare a coluna Reta sozinha com a Parte reta, com o quadrado. O efeito médio mudou muito?
