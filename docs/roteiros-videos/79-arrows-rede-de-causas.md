# Vídeo 79. Deixar os dados sugerirem as setas

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `arrows` |
| Duração estimada | cerca de 4 minutos |
| Exemplos usados | Passageiros do Titanic (n = 1.046) e provas de cinco matérias (n = 88) |
| Pré-requisito | Vídeo 22 |
| Autor | Marllus Lustosa |

## Objetivo

Procurar nos dados um esquema de setas entre as variáveis, ver que ligações são firmes e usar o desenho como hipótese, não como prova.

## Preparação da gravação

Página inicial aberta, sem projeto. As opções da janela ficam como vêm, com a semente mostrada nela: assim os números saem iguais aos do roteiro.

## Cenas

### Cena 1. E se você ainda não tem um modelo?

**Tela:** cartão com a pergunta.

**Fala:**
> Nos primeiros vídeos, você desenhava as setas, e a ferramenta fazia a conta.
> Mas e se você ainda não sabe que desenho fazer? Tome o Titanic: sexo, idade, classe e sobrevivência.
> O que leva a quê? A rede bayesiana tenta descobrir sozinha.

### Cena 2. Ligação direta ou por meio de outra

**Tela:** cartão: chuva, chão molhado e tombo.

**Fala:**
> A ideia é simples. Quando chove, o chão molha, e há mais tombos.
> Chuva e tombo andam juntos. Mas, se você já sabe que o chão está molhado, saber da chuva não ajuda mais.
> A rede procura isso: o que se liga direto, e o que só se liga por meio de outra coisa.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use para levantar hipóteses, antes de desenhar o seu modelo.
> Funciona melhor com notas de escalas do que com perguntas soltas.
> Se você já tem uma teoria, desenhe o modelo e teste.

### Cena 4. Abrir o exemplo

**Tela:** exemplo do Titanic; o que vem antes e o que vem depois.

**Fala:**
> Abro o exemplo do Titanic. Aqui você pode ajudar com o que já sabe.
> O sexo vem antes de tudo. Nada no navio muda o sexo de alguém.
> E sobreviver vem depois de tudo. Com isso, a busca não perde tempo com setas absurdas. Iniciar.

### Cena 5. A rede

**Tela:** o desenho da rede.

**Fala:**
> Este é o desenho que a ferramenta achou. Do sexo e da classe saem setas para a sobrevivência.
> A idade só se liga à classe. Gente mais velha viajava mais na primeira.
> Cuidado: isso não quer dizer que a idade não importou. A ferramenta juntou as idades em três faixas, e as crianças pequenas se misturaram com os jovens.

### Cena 6. As setas são firmes?

**Tela:** tabela Que ligações apareceram?

**Fala:**
> Dá para confiar? A ferramenta refaz a busca 200 vezes, cada vez com outros casos, e conta quantas vezes a seta volta.
> Da classe para a sobrevivência, ela voltou em 100%. É firme.
> Do sexo para a classe, em 88%. Ainda é firme. Abaixo de 50%, não interprete.

### Cena 7. Abrir uma seta

**Tela:** tabela Sobreviveu, conforme Classe e Sexo.

**Fala:**
> Você pode abrir cada círculo e ver as porcentagens. Abro a sobrevivência.
> Mulher da 1ª classe: 96% sobreviveram.
> Homem da 3ª classe: 17%.
> Por isso a rede precisa das duas setas. Uma só não contaria essa história.

### Cena 8. Quando o sentido fica em aberto

**Tela:** relatório das provas de cinco matérias.

**Fala:**
> Segundo exemplo: as notas de 88 alunos em cinco matérias. Desta vez, não dei nenhuma pista.
> A álgebra fica no centro, ligada às outras quatro.
> Mas veja a ligação entre álgebra e análise. Ela é firme, só que aparece em um sentido em 52% das vezes. É cara ou coroa.
> Os dados mostram que há ligação, mas não dizem quem vem antes. Isso, só você e a teoria podem dizer.

### Cena 9. Seta não é prova

**Tela:** último item de O que fazer.

**Fala:**
> E o aviso mais importante. O nome é rede de causas, mas ela não prova causa.
> Algo que não está na planilha pode ligar duas variáveis. Leve o desenho para a próxima pesquisa, como hipótese.

### Cena 10. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga que a busca foi exploratória, e qual nota guiou a escolha, o BIC.
> Conte o que você impôs, como o que vem antes e o que vem depois.
> E a força de cada ligação.

### Cena 11. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> O erro mais grave é escrever que a rede provou a causa.
> Outro é achar o modelo aqui e testar nos mesmos dados. Ele vai passar sempre.

### Cena 12. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.
> No exemplo das provas, diga que a mecânica vem antes de todas. Quantas setas ganham sentido?

### Cena 13. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. A rede sugere, e você decide.
> Ligação firme é a que volta em quase todas as repetições.
> E o sentido da seta pode ficar em aberto.

## Como escrever no artigo

> De modo exploratório, buscamos a estrutura de uma rede bayesiana por subida de encosta com o critério BIC (n = 1.046), com o sexo antes das demais variáveis e a sobrevivência depois. Em 200 reamostragens, as setas da classe e do sexo para a sobrevivência apareceram em 100% das vezes. A rede serve para gerar hipóteses, e não para provar causas.

## Erros comuns

- Escrever que a rede provou que uma coisa causa a outra.
- Interpretar o sentido de uma ligação que ficou em aberto.
- Testar o modelo nos mesmos dados que sugeriram o desenho.
- Não contar o que foi imposto antes da busca.

## Exercício para a descrição do vídeo

No exemplo das provas, diga que a mecânica vem antes de todas. Quantas setas ganham sentido?
