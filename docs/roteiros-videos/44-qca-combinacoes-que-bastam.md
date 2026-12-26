# Vídeo 44. Achar receitas que levam ao resultado

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `qca` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Satisfação de clientes de celular (n = 250) e reputação corporativa (n = 344) |
| Pré-requisito | Vídeo 37 |
| Autor | Marllus Lustosa |

## Objetivo

Pensar em combinações de condições, ler consistência e cobertura, entender a tabela-verdade e completar o PLS-SEM com o fsQCA.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Mais de um caminho

**Tela:** cartão com a pergunta.

**Fala:**
> Só existe um jeito de passar em um concurso? Não. Uma pessoa passou porque teve muito tempo.
> Outra tinha pouco tempo, mas tinha método e uma base boa. São duas receitas para o mesmo bolo.
> O coeficiente do modelo pergunta quanto cada coisa ajuda, na média. O fsQCA pergunta: que combinações bastam?

### Cena 2. Consistência e cobertura

**Tela:** cartão com as duas medidas.

**Fala:**
> Cada receita ganha duas notas. A consistência: de quem segue a receita, quase todos chegam ao resultado?
> E a cobertura: de quem chegou, quantos vieram por ela?
> Uma receita pode funcionar sempre, e quase ninguém usar.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use quando você suspeita que há mais de um perfil que leva ao mesmo resultado.
> Como complemento do PLS-SEM: ele mede e gera os escores, e o fsQCA combina.
> E com poucas condições, porque cada uma dobra o número de combinações.

### Cena 4. Abrir o exemplo

**Tela:** exemplo dos clientes; resultado e limites.

**Fala:**
> Abro o exemplo dos clientes de celular. O resultado que quero explicar é a lealdade, Loyalty.
> Exijo consistência mínima de 80%. É o padrão, e é um bom padrão.
> Iniciar.

### Cena 5. As receitas

**Tela:** tabela Receitas para Loyalty alto.

**Fala:**
> Achamos duas receitas para a lealdade alta. A primeira: satisfação alta. Só isso basta, o resto tanto faz.
> A segunda: imagem alta junto com reclamações bem resolvidas. Aqui nem aparece a satisfação.
> Que informação valiosa! Um cliente não tão satisfeito ainda fica, se admira a marca e foi bem atendido ao reclamar.

### Cena 6. As notas de cada receita

**Tela:** colunas Consistência, Cobertura e Cobertura única.

**Fala:**
> As duas passam na consistência: 0,848 e 0,883.
> A cobertura da primeira é 0,810: é o caminho mais usado. Juntas, cobrem 0,870.
> A cobertura única da segunda é só 0,060. Ela explica poucos casos que a primeira não explica.

### Cena 7. Alguma é indispensável?

**Tela:** tabela Alguma condição é indispensável.

**Fala:**
> Será que alguma condição está em todos os casos? Para isso, a consistência teria de passar de 0,90.
> A maior é 0,810, da satisfação. Então nenhuma é indispensável: ninguém está sem saída.

### Cena 8. De onde vêm as receitas

**Tela:** abrir "Tabela-verdade".

**Fala:**
> As receitas vêm da tabela-verdade. Com 3 condições, são 8 combinações possíveis de alto e baixo.
> Na primeira, tudo alto: 81 clientes, consistência de 0,919. Conta como receita.
> Na sexta, só a imagem é alta. A consistência até passa, mas a PRI, 0,482, não. Ela servia também para a lealdade baixa, e uma receita assim não serve.

### Cena 9. O contrário não é o espelho

**Tela:** abrir "Receitas para Loyalty baixo".

**Fala:**
> E o que leva à lealdade baixa? Não é só inverter. Veja: as duas receitas pedem satisfação baixa.
> Satisfação alta basta para ficar. Mas satisfação baixa, sozinha, não basta para ir embora: precisa de imagem ruim ou de reclamação mal resolvida.

### Cena 10. Outro exemplo

**Tela:** relatório da reputação.

**Fala:**
> No exemplo da reputação, há duas receitas de um ingrediente só: simpatia alta, ou satisfação alta.
> Já para a lealdade baixa, é preciso faltar as duas ao mesmo tempo.
> Uma compensa a outra. Um coeficiente sozinho não contaria isso.

### Cena 11. Alto em relação a quem?

**Tela:** abrir "Como os escores viraram alto e baixo".

**Fala:**
> Um cuidado: alto quer dizer alto dentro desta amostra. A ferramenta usa os percentis 95, 50 e 5 como régua.
> Essa régua muda as receitas. Diga no artigo qual usou.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga como transformou os escores em alto e baixo.
> Dê os limites de consistência, de PRI e de casos.
> E mostre as receitas do resultado alto e também do baixo.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: pôr condições demais. Sobram combinações sem ninguém.
> Outro: escrever que a receita causa o resultado. Ela descreve quem chegou lá.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Suba a consistência mínima para 90% no primeiro exemplo. Quantas receitas sobram?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. O coeficiente diz quanto ajuda. A receita diz o que basta.
> Procure consistência de 0,80 ou mais.
> E olhe também as receitas do resultado baixo.

## Como escrever no artigo

> Os escores do PLS-SEM foram calibrados pelos percentis 95, 50 e 5 e analisados por fsQCA (consistência mínima de 0,80; PRI de 0,50; 3 casos por linha; n = 250). Duas configurações bastaram para a lealdade alta: satisfação alta (consistência = 0,85; cobertura = 0,81) e imagem alta com bom tratamento de reclamações (0,88; 0,71). A solução cobriu 87% do resultado. Nenhuma condição foi necessária.

## Erros comuns

- Usar muitas condições para poucos casos.
- Não informar a calibração.
- Supor que o resultado baixo é o inverso do alto.
- Escrever receita como prova de causa.

## Exercício para a descrição do vídeo

Suba a consistência mínima para 90% no primeiro exemplo. Quantas receitas sobram?
