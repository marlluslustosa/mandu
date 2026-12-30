# Vídeo 71. Refazer o estudo de outra pessoa

| Campo | Valor |
|---|---|
| Chave em `videos.json` | `replica` |
| Duração estimada | cerca de 5 minutos |
| Exemplos usados | Reputação corporativa, modelo simples (n = 344) |
| Pré-requisito | Vídeo 5 |
| Autor | Marllus Lustosa |

## Objetivo

Salvar um arquivo com os dados, o modelo e os cálculos do seu estudo, e refazer o estudo de outra pessoa conferindo cada número.

## Preparação da gravação

Página inicial aberta, sem projeto.

## Cenas

### Cena 1. Você confia nesse número?

**Tela:** cartão com a pergunta.

**Fala:**
> Você lê um artigo e quer conferir um resultado. Escreve para o autor e pede os dados.
> Depois tenta descobrir que opções foram usadas.
> E a semente dos sorteios? Ninguém anotou. O seu número sai parecido, mas nunca igual.

### Cena 2. A receita com a foto do bolo

**Tela:** cartão: o que vai no arquivo.

**Fala:**
> O arquivo de replicação resolve isso. Pense em uma receita. Ele leva os ingredientes: os dados e o modelo.
> Leva o modo de fazer: cada cálculo, com as opções e as sementes.
> E leva a foto do bolo: os números que o autor encontrou. Quem refaz compara com eles.

### Cena 3. Quando usar

**Tela:** cartão com as situações de uso.

**Fala:**
> Use ao entregar a tese ou o artigo, para a banca ou o revisor conferir.
> Use em aula: o professor manda o arquivo, e a turma refaz o estudo passo a passo.
> Mas só se os dados podem ser mostrados. Eles vão dentro do arquivo.

### Cena 4. Do lado de quem fez o estudo

**Tela:** modelo simples, Calcular e Bootstrapping.

**Fala:**
> Primeiro, sou o autor. Abro o modelo simples da reputação e calculo.
> Depois faço o bootstrapping, para saber o que é significativo.
> Pronto, o meu estudo tem dois cálculos.

### Cena 5. Criar o arquivo

**Tela:** Exportar, Arquivo de replicação; preencher e salvar.

**Fala:**
> Em Exportar, escolho Arquivo de replicação.
> Leia este aviso com calma. Os dados vão junto. Nome, CPF, e-mail: nada disso pode estar nas colunas.
> Escrevo quem assina o estudo.
> Aqui embaixo estão os cálculos que eu fiz. Em cada um, posso deixar um recado. Neste, peço para olhar qual caminho não é significativo.
> E salvo o arquivo.

### Cena 6. Do lado de quem recebe

**Tela:** página inicial, Importar projeto; janela Refazer um estudo.

**Fala:**
> Agora troco de cadeira. Sou outra pessoa, em outro computador, e recebi esse arquivo. Clico em Importar projeto.
> A janela conta de quem é o estudo, e que ele tem 344 casos.
> E mostra os dois passos, ainda por fazer.
> Posso executar tudo de uma vez, ou seguir passo a passo. Vou passo a passo.

### Cena 7. Passo a passo

**Tela:** roteiro da replicação no pé da tela; Bootstrapping.

**Fala:**
> O primeiro passo já foi: o modelo deu os mesmos números da autora. E aqui está o recado dela.
> Clico em Fazer o próximo. A janela já vem preenchida, com os mesmos 10.000 sorteios e a mesma semente, 123.
> Iniciar.

### Cena 8. A conferência

**Tela:** Ver a conferência; janela Replicação concluída.

**Fala:**
> Pronto. Peço para ver a conferência.
> Foram comparados 189 números no modelo, e 503 no bootstrapping.
> A maior diferença? 0. Todos iguais aos da autora.

### Cena 9. E se eu mudar alguma coisa?

**Tela:** refazer o Bootstrapping com outra semente; opções mudadas.

**Fala:**
> E se eu mudar alguma coisa? Refaço o bootstrapping com outra semente: 999.
> A ferramenta não deixa passar. Ela avisa que as opções foram mudadas.
> Isso não é erro. É até um bom teste: com outra semente, a conclusão deve continuar a mesma.

### Cena 10. Fica no relatório

**Tela:** Ver no relatório; Conferência da replicação.

**Fala:**
> Em Ver no relatório, a conferência vira uma seção, com a tabela pronta para copiar.
> É a prova de que alguém refez as contas. Dá para anexar ao parecer, ou ao trabalho da disciplina.

### Cena 11. O que ela não prova

**Tela:** cartão: refazer a conta e repetir a pesquisa.

**Fala:**
> Números iguais mostram que a conta pode ser refeita. Ninguém digitou errado, ninguém escondeu uma opção.
> Mas os dados são os mesmos. Para saber se a conclusão vale para outras pessoas, é preciso coletar dados novos.

### Cena 12. Como contar no artigo

**Tela:** cartão com o que não pode faltar no texto.

**Fala:**
> No artigo, diga onde está o arquivo. Um repositório público, com endereço fixo, é o ideal.
> Diga a versão da ferramenta.
> E as sementes, que também estão no arquivo.

### Cena 13. Erros comuns

**Tela:** cartão com os erros mais frequentes.

**Fala:**
> Erro grave: publicar dados que identificam pessoas. Confira coluna por coluna antes de salvar.
> Outro: mudar os dados ou o modelo e esquecer de salvar o arquivo de novo.

### Cena 14. Agora é com você

**Tela:** cartão com o exercício.

**Fala:**
> Agora é com você. Pause o vídeo e experimente, com um estudo seu ou com o mesmo exemplo.
> Salve o arquivo de um estudo seu, abra em outro computador e execute tudo de uma vez. Todos os passos saem iguais?

### Cena 15. Resumo

**Tela:** cartão com os pontos principais.

**Fala:**
> Para guardar. Dados, modelo, opções e números vão em um arquivo só.
> Quem recebe refaz tudo, e a ferramenta compara cada número.
> E lembre: conta certa ainda não é conclusão certa.

## Como escrever no artigo

> Os dados, o modelo e os cálculos deste estudo, com as opções e as sementes, estão em um arquivo de replicação disponível em [endereço]. O arquivo pode ser aberto na ferramenta, que refaz cada cálculo e compara os números com os relatados aqui.

## Erros comuns

- Publicar o arquivo com colunas que identificam pessoas.
- Salvar o arquivo antes da última mudança no modelo.
- Tratar números iguais como prova de que a conclusão vale para outras amostras.
- Chamar de erro uma diferença que vem de uma opção mudada.

## Exercício para a descrição do vídeo

Salve o arquivo de um estudo seu, abra em outro computador e execute tudo de uma vez. Todos os passos saem iguais?
