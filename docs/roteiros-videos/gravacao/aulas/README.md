# Aulas do 10 em diante

Cada `NN-chave.mjs` tem, juntos, o texto em português, o texto em inglês e os cliques.

- Uma cena tem `nome`, `tela`, `falas` e, se for cartão, `cartao`. `segue: true` quer dizer que a cena continua na mesma tela da anterior.
- Uma fala é `[português, inglês, ação]`. A ação começa junto com a fala. Se ela demora, um quarto valor dá o adianto em segundos.
- As ações usam as funções de `t`, em `gravar.mjs`. As do relatório vão pela posição (`t.ve([tabela, linha, coluna])`, `t.fig(k)`, `t.dobra(k)`, `t.conselho(k)`, `t.campo(k)`), que é igual nos dois idiomas.

`BASE=<relatórios colhidos> node ../roteiro.mjs NN` escreve os roteiros `NN-*.md` e `en/NN-*.md` a partir daqui e recusa número que não esteja no relatório do exemplo. Para mudar uma fala, mude aqui e rode de novo; não edite o `.md`.

## Padrão de uma aula

Pelo menos dez cenas e cerca de 700 a 1.000 palavras faladas em português:

1. Pergunta do dia a dia, em cartão.
2. A ideia, com desenho ou tabela pequena, sem fórmula. O nome técnico vem depois da explicação.
3. Quando usar e quando não usar.
4. Abrir o exemplo pronto pela página inicial e dizer o que são os dados.
5. A janela: cada escolha e o porquê dela.
6. A leitura do relatório, um número por vez. O número aparece circulado quando é dito.
7. O que o resultado não prova, com o aviso do próprio relatório.
8. Um contraste, sempre que houver: o segundo exemplo, que costuma dar outro resultado.
9. "Para guardar", com três a cinco pontos, e um exercício.

Os limites e as interpretações vêm da seção Critério do relatório. Frases curtas, sem parênteses, sem ponto e vírgula. Número com casas decimais sempre como está na tela.

Nas aulas sem exemplo pronto na página inicial, `receitas` usa `tela:nome`, que é o texto colhido das telas percorridas na aula (`tela_nome.pt.txt` e `tela_nome.en.txt` na mesma pasta `BASE`).

`BASE=<pasta> node ../colher.mjs 'data:types verbal'` colhe o relatório de um exemplo nos dois idiomas, com a posição de cada tabela, conselho e campo.
