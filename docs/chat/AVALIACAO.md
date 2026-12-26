# Avaliação do chat

Os arquivos de perguntas ficam em `frontend/tests/chat/`.

Cada linha: `rótulo<TAB>pergunta`. O rótulo é `assunto:intenção`; várias respostas aceitáveis se separam por `|`.
Sem intenção, o assunto tem uma resposta só. `nada`: a ferramenta deve dizer que não sabe.
`a >> b`: `b` é feita logo depois de `a`, e só `b` é avaliada.

Intenções: `oque` (o que é, para que serve), `corte` (valor mínimo ou limite), `ler` (como interpretar),
`meu` (os números do projeto aberto), `melhorar` (por que deu errado e o que fazer), `fazer` (onde fica, como rodar),
`relatar` (como escrever no trabalho), `quando` (quando usar, suposições, posso usar), `fonte` (quem propôs, referência).
`dif:a+b`: diferença entre dois assuntos.

Origem, nas linhas que começam com `#`: `real` são títulos de perguntas do Stack Exchange (Cross Validated),
sorteados e, no português, traduzidos; `escrita` são perguntas escritas para este teste.

## Como o acerto foi medido

Uma prova só vale na primeira vez. As perguntas são escritas e rotuladas com o código já registrado, medidas uma vez
e depois viram treino, menos a `guardada`. Acerto é o primeiro resultado com o assunto e a intenção certos. Os rótulos e as perguntas
`escrita` são de uma pessoa só; o acerto com usuários de verdade ainda não foi medido.

| Prova | Tipo | Português | Inglês |
|---|---|---|---|
| `final` | escrita e real | 82,1% de 459 | 76,4% de 220 |
| `prova2` | escrita | 89,0% de 209 | 81,8% de 99 |
| `prova2` | real | 36,0% de 50 | 40,4% de 47 |
| `prova3` | escrita | 85,7% de 168 | 85,6% de 111 |
| `prova3` | real | 70,0% de 40 | 52,5% de 40 |
| `prova4` | escrita | 81,2% de 154 | 81,0% de 116 |
| `prova4` | real | não medida | 55,0% de 40 |
| `prova5` | escrita | 85,1% de 168 | 82,0% de 128 |
| `prova6` | escrita, com jeitos incomuns | 76,6% de 107 | 79,3% de 82 |
| `treino5` | escrita, frases curtas e elípticas | 59,5% de 449 | 54,9% de 455 |
| `prova7` | escrita, assuntos sorteados entre as fichas | 86,0% de 100 | 92,0% de 100 |
| `treino6` | escrita, fichas pouco cobertas, frases curtas | 63,4% de 363 | 58,0% de 333 |
| `guardada` | total | 82,7% de 150 | 76,7% de 150 |
| `guardada` | direta | 93,8% de 80 | 90,0% de 80 |
| `guardada` | elíptica ou só a situação | 50,0% de 40 | 50,0% de 40 |
| `guardada` | fora do assunto | 100% de 15 | 66,7% de 15 |
| `guardada` | continuação da conversa | 93,3% de 15 | 86,7% de 15 |

O código mudou entre uma prova e outra, então as linhas não são repetições do mesmo teste.

A prova `guardada` foi medida uma vez, no commit 625bdd6, e fica fora do treino. É a medida que vale para esta versão:
a meta de 86% foi atingida nas perguntas diretas e não foi atingida no conjunto. Nela, a resposta errada saiu sem aviso
em 8,0% das perguntas em português e em 10,7% em inglês; nas demais respostas erradas, o chat disse como entendeu a
pergunta e ofereceu outros assuntos. Cinco perguntas em português e duas em inglês são iguais a frases do treino.
Quem ajustar o chat olhando os erros desta prova precisa escrever outra para voltar a medir.

## Recalcular

`npx tsx scripts/chat/treina.ts` refaz `src/chat/weights.json` e `src/chat/topics.json`; o resultado é sempre o mesmo.
`npx tsx tests/chat/mede.ts tests/chat/guardada.pt.tsv --erros` mede um arquivo e lista as falhas.
