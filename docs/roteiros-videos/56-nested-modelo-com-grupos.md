# Vídeo 56. O modelo PLS com pessoas dentro de grupos

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `nested` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Alunos em 216 escolas (n = 4.106) e 50 equipes de trabalho (n = 750, dados simulados) |
| Pré-requisito | Vídeos 4 e 55 |
| Autor | Marllus Lustosa |

## Objetivo

Saber quando a estrutura de grupos ameaça as conclusões do PLS-SEM, refazer os caminhos com os grupos na conta e ver se algum muda de um grupo para outro.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. Uma sala, trinta ecos

**Tela:** cartão com a pergunta.

**Fala:**
> Você coletou 750 questionários. Seu n é mesmo 750?
> São 50 equipes. Quem trabalha junto tem o mesmo chefe, a mesma sala e o mesmo clima.
> O PLS-SEM comum trata todos como desconhecidos. Vamos ver se isso muda as suas conclusões.

### Cena 2. O que ela faz

**Tela:** cartão com os três passos.

**Fala:**
> A ferramenta pega os escores que o seu modelo já calculou.
> Refaz cada equação dando a cada grupo o seu próprio ponto de partida.
> E põe lado a lado com o resultado comum. Se nada muda, ótimo: você ganhou uma prova de robustez.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use sempre que a coleta foi feita em escolas, equipes, lojas ou cidades.
> E tenha uma coluna que diga o grupo de cada pessoa. Lembre dela já no questionário.

### Cena 4. Abrir o exemplo

**Tela:** exemplo das escolas; coluna do grupo.

**Fala:**
> O primeiro exemplo tem 4.106 alunos. O modelo vai da família e da inteligência até as notas.
> Só há um campo: a coluna do grupo. Aqui, a escola.
> Iniciar.

### Cena 5. Quanto o grupo pesa

**Tela:** tabela Quanto do conceito depende do grupo.

**Fala:**
> A primeira tabela dá o ICC de cada conceito. Família, 28%: as famílias da mesma escola se parecem.
> Notas depois, 26%. A variância real é 5,77 vezes a calculada sem os grupos.

### Cena 6. Os caminhos mudam?

**Tela:** tabela Os caminhos com os grupos na conta.

**Fala:**
> Agora o que interessa. Da inteligência para as notas de antes, 0,638 no comum e 0,611 com os grupos.
> Das notas de antes para as de depois, 0,455 e 0,438. Mudanças pequenas.
> Nenhuma conclusão muda. Diga isso no artigo, com os dois números.

### Cena 7. Um caminho por escola?

**Tela:** tabela Algum caminho muda de um grupo para outro.

**Fala:**
> A última tabela faz uma pergunta mais fina: a força do caminho é a mesma em toda escola?
> Da inteligência para as notas, o desvio entre escolas é 0,167, com valor-p abaixo de 0,001. Em umas, a inteligência decide muito. Em outras, bem menos.
> Por quê? Talvez o método de ensino. É assim que uma verificação vira uma nova pesquisa.

### Cena 8. Um conceito que é do grupo

**Tela:** relatório das equipes.

**Fala:**
> Segundo exemplo: 50 equipes de trabalho, com 15 pessoas cada. Dados simulados.
> Repare na coesão: 100%. Todos da equipe têm o mesmo valor. É uma característica da equipe, e não da pessoa.
> Então, para a coesão, o que conta são 50 equipes, e não 750 pessoas.

### Cena 9. O efeito com o tamanho certo

**Tela:** linha Coesão → Satisfação.

**Fala:**
> O caminho da coesão continua 0,138, com faixa de 0,038 a 0,238.
> A faixa é larga porque agora a conta sabe que são poucas equipes. É a incerteza honesta.

### Cena 10. Um limite

**Tela:** nota da tabela dos caminhos.

**Fala:**
> Um limite do método: ele trata os escores como certos, sem a incerteza dos pesos. Use como verificação, ao lado do bootstrapping.
> E, com menos de 50 grupos, leia com cautela quanto os grupos variam entre si.

### Cena 11. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, dê o ICC de cada constructo.
> Mostre os caminhos dos dois jeitos.
> E diga se alguma conclusão mudou.

### Cena 12. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro comum: informar 750 pessoas e não contar que são 50 equipes.
> Outro: trocar as pessoas pela média da equipe. Você joga fora a diferença entre elas, que muitas vezes é o que mais interessa.

### Cena 13. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> Pense na sua coleta. As pessoas vieram de quantos lugares? Existe uma coluna que diga isso?

### Cena 14. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Coletou em grupos? Verifique.
> Compare os caminhos dos dois jeitos.
> E, se o conceito é do grupo, conte grupos, e não pessoas.

## Como escrever no artigo

> Como os alunos vinham de 216 escolas, os caminhos foram reestimados com interceptos aleatórios sobre os escores do PLS-SEM (n = 4.106). O ICC variou de 13% (inteligência) a 28% (família). Os coeficientes mudaram pouco (por exemplo, de 0,64 para 0,61 no caminho da inteligência para as notas iniciais), e nenhuma conclusão se alterou.

## Erros comuns

- Não guardar a coluna do grupo na coleta.
- Omitir o número de grupos.
- Tratar uma característica da equipe como se fosse de cada pessoa.
- Usar esta verificação no lugar do bootstrapping.

## Exercício para a descrição do vídeo

Pense na sua coleta. As pessoas vieram de quantos lugares? Existe uma coluna que diga isso?
