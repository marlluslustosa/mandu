/**
 * Banco de situações: jeitos de perguntar sem dizer o nome técnico. Consultado
 * quando a regra não reconhece o assunto. Cada linha: `assunto:intenção | frase | frase…`.
 */
export const situations: Record<'pt' | 'en', string> = {
  pt: `
qualitativo:oque | sou pesquisador qualitativo | sou pesquisadora qualitativa isso serve para mim | faço pesquisa qualitativa | trabalho com pesquisa qualitativa | qual a diferença entre pesquisa qualitativa e quantitativa | diferença entre quali e quanti | minha pesquisa é qualitativa | esse site é só para pesquisa quantitativa | nunca fiz pesquisa quantitativa sempre qualitativa
qualitativo:quando | quando usar pesquisa qualitativa ou quantitativa | minha pesquisa deve ser qualitativa ou quantitativa
entrevistas:oque | posso analisar entrevistas aqui | dá para analisar entrevista aqui | analisa entrevistas | ele transcreve entrevistas | o mandu transcreve entrevistas | transcreve áudio | dá para fazer análise de conteúdo aqui | dá para fazer análise temática | isso substitui o nvivo | é igual ao atlas ti | como analiso um grupo focal | fiz entrevistas e não sei como analisar | tenho textos para analisar | o mandu codifica textos | funciona como o iramuteq | tenho respostas abertas para analisar
codigos:oque | já codifiquei minhas entrevistas e agora | tenho os códigos das entrevistas o que faço com eles | como conto os temas das entrevistas | contar em quantas entrevistas o tema apareceu | passar os códigos do nvivo para cá | já tenho as categorias da análise de conteúdo | transformar os códigos em planilha | como uso aqui as entrevistas que codifiquei
analogias:oque | o que é saturação teórica | o que é triangulação | o que na estatística parece com a análise temática | isso equivale a quê na pesquisa qualitativa | explica a estatística para quem é de qualitativa | o que é teoria fundamentada
misto:oque | quero juntar entrevista e questionário | o que são métodos mistos | fiz entrevistas e também um questionário | combinar dados qualitativos e quantitativos | pesquisa quali quanti
misto:oque | como transformo as falas em perguntas de questionário | como crio um questionário a partir das entrevistas
lerartigo:oque | como ler um artigo com números | não entendo os números dos artigos | como leio um artigo quantitativo | não entendo a parte de resultados dos artigos | o que significam as letras nos artigos
estatistica:oque | não entendo nada de estatística | sou leigo em estatística me ajuda | sou iniciante em estatística me ajuda | não sei nada de estatística | sou de humanas e tenho medo de estatística | nunca estudei estatística | quero aprender estatística do zero | estatística para quem não sabe nada | sou péssimo em matemática consigo usar | não entendo esses números | odeio estatística
variavel:oque | o que é uma variável | não sei o que é variável | o que quer dizer variável | o que é um caso | diferença entre pergunta e variável
tiposvariavel:oque | quais são os tipos de variável | como sei o tipo da minha variável | o que é variável categórica | diferença entre nominal e ordinal
causaresultado:oque | o que é variável independente e dependente | qual é a minha variável dependente | como sei qual é a dependente | diferença entre variável dependente e independente
media:oque | diferença entre média e mediana | o que é média mediana e moda | o que é moda em estatística | o que é média em estatística
media:quando | quando uso mediana em vez de média | é melhor usar média ou mediana | uso média ou mediana | a média pode enganar
dispersao:oque | o que é desvio padrão | me explica variância | para que serve o desvio padrão | o que são quartis
populacao:oque | qual a diferença entre população e amostra | minha amostra é por conveniência posso generalizar | posso generalizar meus resultados | preciso ouvir todo mundo | minha amostra não é aleatória | posso falar em nome de todos
erropadrao:oque | diferença entre erro padrão e desvio padrão | o que é margem de erro da pesquisa | para mais ou para menos o que é
causalidade:oque | correlação é causa | correlação não é causalidade | posso dizer que uma coisa causa a outra | como provo que é causa | uma variável pode causar a outra
graus:oque | o que é esse gl na tabela | o que são graus de liberdade | o que é esse f na tabela
parametrico:oque | o que é teste não paramétrico | diferença entre teste paramétrico e não paramétrico
parametrico:quando | quando usar teste não paramétrico | devo usar teste paramétrico ou não paramétrico
sobrevivencia:ler | o que é tempo mediano | tempo mediano até acontecer
importar:oque | como a planilha deve estar | como organizo a minha planilha | como monto a planilha para usar aqui | que formato a planilha precisa ter
palavras:oque | devo tirar o ponto do meio | tiro o ponto neutro da escala | tiro o nem concordo nem discordo | concordo totalmente vale quanto | como passo as respostas de texto para número
inverter:oque | como sei quais perguntas inverter | esqueci de inverter uma pergunta | o que é uma pergunta negativa no questionário | por que inverter uma pergunta
ausentes:melhorar | posso colocar a média onde falta resposta | trocar resposta vazia pela média | apago quem não respondeu tudo | tiro quem deixou pergunta sem resposta
ausentes:corte | quantas respostas em branco é demais | quanto pode faltar de resposta
atipicos:melhorar | tem um valor absurdo nos meus dados | tem um número impossível na planilha | uma pessoa com idade de 3 anos | alguém muito diferente dos outros posso tirar
desatencao:oque | gente que respondeu sem ler | gente que marcou tudo igual | pessoas que marcaram 3 em tudo | respondeu qualquer coisa só para terminar | respostas no automático | respondente que marcou tudo igual
juntar:oque | faço a soma ou a média das perguntas | uso soma ou média para juntar perguntas
trocarvalores:oque | como crio faixas de idade | agrupar idade em faixas | separar por faixa etária
formato:oque | tenho a mesma pergunta em três meses como organizo a planilha | uma linha por pessoa ou por momento | a pessoa aparece em várias linhas | formato longo ou largo
arquivos:oque | tenho duas planilhas dos mesmos alunos | as notas estão em outra planilha | juntar planilhas pela matrícula
descritivas:relatar | que números coloco para descrever a amostra | como descrevo minha amostra no trabalho
graficoavulso:quando | que gráfico escolho | qual gráfico usar | que gráfico combina com meus dados | gráfico de barras ou de pizza
likert:quando | posso fazer média de escala likert | cinco ou sete pontos na escala
omega:oque | o que é confiabilidade | o que quer dizer uma escala confiável
fatorial:oque | o que é um fator | o que é um fator na análise fatorial
fatorial:ler | como dou nome ao fator | como escolho o nome dos fatores
dif_item:oque | essa pergunta é injusta com as mulheres | a prova favorece os homens | pergunta injusta para um grupo
testet:quando | os grupos têm tamanhos diferentes tem problema | um grupo tem mais gente que o outro | posso comparar grupos de tamanho desigual
anova:quando | por que não fazer vários testes t | posso fazer vários testes t em vez de anova
anova:ler | o que é soma dos quadrados | o que é quadrado médio | o que é a estatística f da anova
ancova:oque | o que é descontar o efeito de outra variável | o que é covariável na ancova | descontar a nota inicial
manova:ler | o que é o traço de pillai | o que é lambda de wilks
umaamostra:quando | comparar com a média nacional | minha média é maior que a nota de corte | de onde tiro o valor de referência
quiquadrado:ler | leio a linha ou a coluna da tabela | leio a porcentagem da linha ou da coluna | o que é valor esperado na tabela | o que são os casos esperados
loglinear:quando | tenho três categorias como vejo junto | cruzar três perguntas de categoria ao mesmo tempo
loglinear:ler | o que é g² | o que é g ao quadrado
bayes:quando | posso provar que não há diferença | quero mostrar que os grupos são iguais | como provo que os grupos são iguais
comparar:fazer | quero comparar a nota de meninos e meninas | comparar homens e mulheres | comparar dois grupos | ver se a média é diferente entre homens e mulheres | saber se um grupo é maior que o outro | comparar escolas públicas e privadas | comparar turma a com turma b | ver diferença entre grupos | existe diferença entre os cursos | comparar satisfação por gênero | comparar as médias dos grupos
testet:quando | comparar a média de dois grupos que teste usar | tenho dois grupos qual teste uso | dois grupos independentes qual teste | que teste para comparar duas turmas
anova:quando | tenho três grupos qual teste uso | tenho 3 turmas qual teste uso | tenho quatro grupos para comparar | comparar mais de dois grupos que teste | comparar cinco regiões que teste faço
antesdepois:quando | medi os mesmos alunos duas vezes que teste faço | mesma pessoa respondeu duas vezes | apliquei o questionário antes e depois do curso | pré teste e pós teste mesmo grupo | medi a mesma turma no começo e no fim | ver se os alunos melhoraram depois da aula | os mesmos participantes responderam em dois momentos | saber se o treinamento funcionou medindo antes e depois
quiquadrado:fazer | quero ver se sexo tem relação com escolha do curso | relação entre duas perguntas de categoria | ver se gênero influencia a escolha | cruzar sexo com opinião | relação entre escolaridade e sim ou não | duas variáveis categóricas qual teste | minhas duas variáveis são categorias
correlacao:fazer | ver se duas variáveis andam juntas | relação entre idade e renda | ver se quem estuda mais tira nota maior | relação entre duas notas | quais variáveis estão mais correlacionadas | saber se uma coisa está ligada a outra
regressao:quando | saber o que influencia a nota | o que explica o gasto das pessoas | prever a nota a partir de várias variáveis | várias variáveis explicando uma só | ver o peso de cada variável no resultado
logistica:quando | minha variável dependente é passou ou não passou | prever se a pessoa compra ou não compra | resultado é sim ou não | variável resposta zero ou um | desfecho binário | saber o que aumenta a chance de evasão
contagem:quando | minha variável é número de faltas | variável é quantidade de visitas | resultado é número de vezes que aconteceu | contar quantas compras fez
fatorial:fazer | descobrir quais perguntas medem a mesma coisa | agrupar as perguntas do questionário | ver quais perguntas andam juntas | descobrir as dimensões do questionário | saber quantos conceitos tem meu questionário
nfatores:melhorar | deram dois fatores e eu esperava três | saiu um fator só e a teoria diz quatro | apareceram mais fatores do que eu esperava | a análise achou menos fatores que a teoria
escala:melhorar | qual pergunta está estragando minha escala | qual pergunta atrapalha a escala | que item devo tirar da escala para melhorar | uma pergunta não combina com as outras
escala:fazer | posso somar essas perguntas | dá para juntar as perguntas em uma nota | validar meu questionário | saber se meu questionário é confiável | testar a confiabilidade do questionário | meu questionário é bom
cruzada:melhorar | pergunta carregando em dois fatores | item carregando em dois constructos | item com carga alta em outro constructo | indicador pesa mais no constructo errado
classes:fazer | separar as pessoas em tipos | descobrir perfis de alunos | dividir os clientes em grupos parecidos | descobrir que tipos de respondentes existem | segmentar os clientes
rede:fazer | ver como os sintomas se ligam | como as perguntas se influenciam | desenhar as ligações entre as perguntas | mapa de sintomas
rede:ler | o que é a linha vermelha na rede | o que quer dizer a linha grossa na rede | o que são as cores da rede | por que alguns pontos não têm linha
centralidade:ler | qual nó é mais importante | qual sintoma é o mais central | qual pergunta puxa as outras
concordancia:fazer | ver se dois juízes deram a mesma nota | dois professores corrigiram as mesmas provas | saber se os avaliadores concordam | três especialistas avaliaram os mesmos itens | validade por juízes
sobrevivencia:fazer | ver quanto tempo os clientes demoram para cancelar | tempo até o aluno desistir | quanto tempo leva até a pessoa ter alta | tempo até o paciente recair | tempo até conseguir emprego
roc:fazer | escolher a nota de corte de um teste | a partir de que nota a pessoa é considerada doente | melhor ponto de corte do teste | ver se o teste separa doentes de saudáveis
meta:fazer | juntar resultados de vários artigos | combinar vários estudos em um só | resumir a literatura com números | média dos efeitos de vários trabalhos
serie:fazer | prever as vendas dos próximos meses | saber como vai ser o ano que vem | ver se as vendas estão crescendo ao longo do tempo | prever a demanda | dados por mês quero prever
did:fazer | ver se o programa funcionou comparando com quem não participou | um grupo recebeu o curso e outro não medi antes e depois | efeito de uma política pública | grupo tratado e grupo controle antes e depois
propensao:fazer | comparar quem participou com pessoas parecidas que não participaram | não houve sorteio quero saber o efeito do programa | grupos muito diferentes entre si quero equilibrar
multinivel:quando | alunos dentro de escolas | alunos em turmas | funcionários dentro de empresas | pacientes por hospital | pessoas agrupadas em equipes | meus dados têm alunos de várias escolas
aninhado:quando | modelo com alunos de várias turmas | alunos em turmas no pls | meu modelo pls tem pessoas de várias empresas
crescimento:fazer | acompanhar a evolução dos alunos em quatro provas | ver como cada pessoa muda ao longo do tempo | medi a mesma pessoa cinco vezes
painel:oque | o que vem primeiro estresse ou insônia | saber qual causa qual ao longo do tempo | uma coisa leva à outra ou o contrário
diades:fazer | respostas de casais | marido e mulher responderam | chefe e funcionário responderam sobre o outro | pai e filho responderam
grupos:fazer | saber se o modelo muda entre escola pública e privada | ver se os caminhos são diferentes para homens e mulheres | meu modelo é igual nos dois países | comparar o modelo entre jovens e idosos | rodar o modelo separado por grupo
grupos:corte | quantas pessoas em cada grupo para multigrupo | tamanho de cada grupo para comparar o modelo | grupos de tamanhos diferentes no multigrupo
mediacao:quando | uma variável fica no meio das outras duas | o efeito passa por outra variável | uma coisa afeta a outra por meio de uma terceira
mediacao:ler | o indireto é significativo e o direto não que mediação é | direto e indireto significativos | só o efeito direto deu significativo | os dois efeitos deram significativos que tipo de mediação
moderacao:quando | o efeito é mais forte para quem é mais velho | uma variável muda a força da relação | o efeito depende da idade
nca:quando | sem isso o resultado não acontece | condição obrigatória para o resultado | o mínimo que precisa ter para dar certo
modelos:fazer | qual dos meus modelos é melhor | comparar meus dois modelos | escolher entre os modelos que fiz
ausentes:fazer | tem um monte de célula vazia na planilha | muita gente não respondeu algumas perguntas | gente que pulou perguntas | o que fazer com quem não respondeu tudo | o 99 é sem resposta como aviso a ferramenta | código de não resposta | respostas incompletas
atipicos:fazer | achar respostas estranhas | tem uma pessoa com 150 anos nos dados | valores absurdos nos dados
descritivas:fazer | quero ver a porcentagem de cada resposta | gráfico das respostas | resumo do perfil dos respondentes | tabela com o perfil da amostra | caracterizar a amostra | quantos homens e mulheres tenho
amostra:corte | 80 respostas dá | 100 questionários é suficiente | consegui 120 respostas está bom | quantos questionários preciso aplicar | quanta gente preciso entrevistar | número mínimo de respondentes | quantas pessoas preciso | é pouca gente | 200 casos bastam | minha amostra é suficiente
quantositens | dá para ter constructo com 2 itens | constructo com duas perguntas | quantas perguntas em cada constructo | três perguntas por constructo é pouco | posso ter só dois indicadores
itemunico:quando | constructo com uma pergunta só | posso usar idade como constructo | variável com um único item no modelo
caminho:meu | qual constructo influencia mais a lealdade | o que mais afeta o resultado no meu modelo | qual seta é a mais forte | o que pesa mais na satisfação | qual fator tem mais impacto
relatorio:meu | meu modelo está bom | está tudo certo com meu modelo | tem algo errado nos meus resultados | o que deu errado | o que preciso corrigir | resume meu resultado | vê se está tudo certo | analisa meu modelo | meus resultados estão bons | posso publicar esses resultados | o modelo passou em tudo
relatorio:ler | não entendo nada dessas tabelas por onde começo | por onde começo a ler o relatório | o que olho primeiro | qual a ordem para ler os resultados | como entendo esse monte de tabela
hipotese:meu | minhas hipóteses foram confirmadas | quais hipóteses passaram | o que foi confirmado e o que não foi
ic:ler | o intervalo passa pelo zero | intervalo de num a num é significativo | intervalo vai de negativo a positivo | o intervalo contém o zero
valorp:melhorar | nada deu significativo | não deu nada | tudo deu maior que 0,05 | nenhum resultado significativo
importar | colocar meus dados aqui | tenho os dados no google forms | como coloco minha planilha do excel aqui | aceita spss | que arquivo vocês aceitam | abrir meu arquivo | subir minha planilha | trazer os dados do excel | baixei do google forms e agora | meu arquivo não abre | carregar meu questionário | onde coloco os dados
palavras | as respostas vieram escritas | respostas por extenso | a planilha tem texto em vez de número | os alunos marcaram concordo e a planilha veio com palavras | converter concordo em número | ferramenta não reconhece minhas respostas em texto
desenhar | colocar as perguntas dentro da bolinha | criar uma bolinha | montar o desenho | fazer a caixinha do constructo | começar a desenhar | colocar as variáveis na tela | jogar os indicadores na tela | fazer o modelo na tela
conectar | a seta não sai como puxo | puxar a seta de um para o outro | ligar uma bolinha na outra | ligar satisfação com lealdade | fazer a linha entre os constructos | criar a relação entre dois constructos | desenhar a hipótese
apagar | tirar uma seta errada | eliminar uma bolinha do desenho | remover uma ligação | apagar o modelo inteiro | limpar a tela
tirarindicador | tirar uma pergunta de dentro da bolinha | remover um item do constructo | como excluo um indicador | tirar o item com carga baixa do modelo
desfazer | apaguei sem querer | fiz errado quero voltar | voltar o que eu tinha antes | cancelar o que fiz | tem ctrl z
renomear | trocar o nome da bolinha | mudar o título do constructo | escrever outro nome no constructo
montar | criar os constructos de uma vez pelos nomes | a ferramenta desenha sozinha | montar o modelo sozinho
organizar | o desenho ficou uma bagunça | as setas estão se cruzando | arrumar as bolinhas na tela | alinhar os constructos | bolinhas uma em cima da outra
rotulos | mostrar o valor p nas setas | que número é esse na seta | que número é esse dentro da bolinha | o que é o número dentro do círculo | mudar o número que aparece na seta | colocar asterisco nas setas | esconder os números do desenho
figura | baixar o desenho do modelo | colocar a figura do modelo no word | imagem com boa qualidade para a revista | salvar o gráfico como imagem | copiar o desenho para o artigo | tirar print do modelo
calcular | onde aperto para ver o resultado | já desenhei e agora | terminei o desenho o que faço | começar a análise | como vejo o resultado do modelo | botão para rodar
bloqueado | clico em calcular e nada acontece | está dizendo que o constructo está solto | diz que falta resolver algo | aparece um erro quando calculo | não deixa eu calcular | não consigo rodar meu modelo | o botão não funciona | deu erro na hora de calcular | diz que o indicador tem sempre o mesmo valor | diz que tem um ciclo
sumiu | cadê o resultado que eu tinha | os resultados desapareceram | meu bootstrap sumiu | mudei o modelo e sumiu tudo | o relatório ficou vazio
exportar | quero as tabelas no word | baixar tudo em pdf | mandar o resultado para o excel | copiar as tabelas para o artigo | imprimir o relatório | tirar as tabelas daqui | levar os resultados para o word
relatorioanalise | escrever a seção de resultados para mim | fazer o texto da análise | ele escreve o capítulo de resultados | gerar o texto pronto | texto automático dos resultados | interpreta os resultados para mim em texto
passos | ver tudo o que eu fiz | documento com o passo a passo da minha análise | registrar o que foi feito | provar para a banca o que fiz
salvar | fechei o navegador perdi tudo | mandar o projeto para meu orientador | continuar amanhã | abrir em outro computador | guardar o que fiz | salva sozinho | onde fica salvo meu projeto | voltar a um projeto antigo | passar o projeto para um colega
privacidade | vocês guardam as respostas dos meus participantes | alguém vê meus dados | os dados ficam onde | isso vai para a internet | meus dados são enviados | é seguro usar com dados sigilosos | vocês têm acesso à minha pesquisa | posso usar dados confidenciais aqui
seminternet | funciona sem internet | usar no avião | caiu a internet e agora | usar offline
instalar | preciso baixar alguma coisa | tem versão para computador | roda no mac | funciona no windows | colocar um ícone na área de trabalho | tem aplicativo
celular | abre no iphone | funciona no android | usar no tablet | dá para usar pelo celular
idioma | mudar para inglês | está em inglês quero português | relatório em inglês | trocar a língua
videos | tem vídeo ensinando | tem aula em vídeo | onde assisto
guiada | nunca usei isso | por onde eu começo | me ensina a usar | estou perdido | me mostra como faz | sou iniciante | não sei mexer aqui | é minha primeira vez
exemplos | tem um exemplo pronto | dados para eu treinar | quero ver funcionando antes | mostrar um modelo de exemplo
smartpls | diferença daqui para o smartpls | uso smartpls vale trocar | abre meu projeto do smartpls | substitui o smartpls | sou usuário do smartpls
codigor | exportar o script para o r | pegar o código da análise | continuar a análise no r | repetir isso no rstudio | ver o comando do r
conferir | posso confiar nesses números | o cálculo está certo | isso é confiável | foi validado | dá o mesmo resultado de outros programas | banca aceita essa ferramenta
citar | como referencio esse software em abnt | colocar a ferramenta na referência | como cito o programa no artigo | referência deste site
sobre | precisa pagar alguma coisa | tem versão paga | quem fez isso | é gratuito mesmo | de que universidade é | tem limite de uso
contato | encontrei um erro no site | falar com quem fez | quero dar uma sugestão | tem suporte | mandar mensagem para o desenvolvedor
inverter | a pergunta 5 é negativa preciso fazer algo | pergunta com sentido contrário | a pergunta foi feita ao contrário | concordar é ruim nessa pergunta | item com escala trocada
juntar | criar uma coluna com a média | fazer a média de cada aluno | somar as respostas de cada pessoa | criar uma nota total | criar uma variável nova
filtrar | analisar só quem tem mais de 18 anos | usar só as mulheres | só os alunos do primeiro ano | como excluo um respondente | tirar uma pessoa da análise | deixar de fora quem não respondeu | tirar os menores de idade | excluir a linha 45 | analisar só uma parte
trocarvalores | transformar idade em faixas | juntar duas categorias em uma | trocar 1 e 2 por homem e mulher | dividir a renda em grupos
editardado | tem um número errado na planilha | digitei uma resposta errada | corrigir a idade de uma pessoa | mudar um valor na tabela
versoes | posso ter dois modelos no mesmo projeto | fazer uma cópia do modelo | voltar ao modelo de ontem | testar outro desenho sem perder esse | guardar mais de uma versão
substituir | recebi mais respostas e quero atualizar | trocar a planilha sem perder o desenho | usar o mesmo modelo com outros dados | atualizar com novos respondentes
semente | rodei duas vezes e deu diferente | os números mudam toda vez | o resultado mudou sem eu mexer | por que não dá sempre igual | colega rodou e deu outro valor
demora | não acaba nunca | a tela congelou | está travado | está rodando faz tempo | por que é tão lento | está carregando há minutos | o bootstrap não termina | posso cancelar
sinal | o que é esse vermelho | o que quer dizer a cor amarela | bolinha verde do lado do número | por que está marcado de vermelho | o que é atenção na tabela
configurar | mudar as opções do cálculo | trocar o algoritmo | onde ficam as configurações
modelotexto | digitar o modelo em vez de desenhar | escrever o modelo com código | colar sintaxe do lavaan
oquefaz | o que é isso aqui | para que serve este site | o que dá para fazer aqui | quais análises vocês têm | o que você sabe responder | o que posso te perguntar
chat | você é uma inteligência artificial | você é uma pessoa | estou falando com um robô | quem está respondendo | você é o chatgpt | posso confiar no que você diz
qualteste | tenho um questionário e não sei como analisar | que análise faço com meus dados | que teste devo usar | não sei que estatística usar | qual o melhor método para minha pesquisa | me ajuda a escolher a análise | coletei os dados e agora
filtrar | remover casos | tirar linhas | excluir participantes | remover respondentes da base | não quero usar todos os casos | selecionar uma parte da amostra | rodar só com um grupo | eliminar respostas ruins | descartar questionários incompletos
versoes | duplicar o modelo | duplicar o desenho | clonar o modelo | fazer outra versão do modelo | salvar versões diferentes | comparar a versão antiga com a nova
rotulos | tirar os números das setas | colocar o r2 no desenho | aparecer as cargas no desenho | mudar o que aparece no modelo | mostrar os coeficientes nas setas | por que tem três asteriscos | números do diagrama
salvar | posso continuar em outro pc | levar o projeto para outro computador | abrir amanhã de onde parei | tenho que salvar | baixar o projeto | meu trabalho fica gravado | voltei hoje e meu projeto não está aqui | perdi meu projeto | recuperar meu projeto | reabrir o projeto
importar | minha planilha está no google sheets | abrir arquivo sav | importar do google planilhas | de que jeito a planilha tem que estar | como a planilha deve estar organizada | arquivo com ponto e vírgula | preciso pôr nome nas colunas | meus dados estão em pdf | copiar e colar os dados
bloqueado | diz que um constructo não tem indicador | constructo sem pergunta dentro | por que não consigo calcular | aviso antes de calcular | não calcula | não roda | aparece pendência | tem um aviso amarelo no calcular | coluna com valor constante | diz que faltam casos
guiada | me mostra o caminho | me guia | quero aprender a usar | como uso a ferramenta | tutorial | me ajuda a começar | como começo | primeiros passos | o que faço primeiro | passo a passo do começo ao fim
qualteste | que análise eu uso | qual análise combina com meus dados | não sei qual análise escolher | como escolher o teste | que estatística serve para mim | qual o teste certo para meu caso | me diz qual análise fazer | qual método estatístico usar
serie:fazer | prever o faturamento do ano que vem | prever valores futuros | estimar a venda do mês seguinte | dados mensais | dados por ano
sobrevivencia:quando | parte dos clientes ainda não cancelou | alguns pacientes não chegaram ao fim | nem todo mundo passou pelo acontecimento | pessoas que saíram do estudo antes
normalidade:fazer | testar se os dados são normais | ver se minha distribuição é normal | ver se os dados seguem a curva normal | rodar shapiro
normalidade:melhorar | meus dados não são normais | dados não normais o que faço | distribuição torta | dados assimétricos
mann:quando | dados não normais e dois grupos | dois grupos com amostra pequena e dados tortos | alternativa ao teste t sem normalidade | dois grupos com resposta ordinal
kruskal:quando | três grupos e dados não normais | alternativa à anova sem normalidade | vários grupos com resposta ordinal
grupos:melhorar | os grupos não tiveram diferença | nenhuma diferença entre os grupos no modelo
amostra:corte | modelo com 6 setas chegando quantos casos | quantos casos para dez setas | quantas respostas para esse modelo | qual o n mínimo | n mínimo | tamanho mínimo da amostra | 90 casos | 60 pessoas é pouco | consigo rodar com 50 pessoas
amostra:relatar | justificar ter só 90 respondentes | defender minha amostra pequena na banca | explicar o tamanho da amostra no método
caminho:relatar | escrever que satisfação influencia lealdade | escrever que um constructo influencia outro | escrever o resultado da hipótese um | redigir o efeito de um constructo no outro
caminho:ler | uma variável aumenta quando a outra aumenta | o número da seta é 0,3 | quanto maior um maior o outro | seta com número negativo
caminho:meu | qual o efeito de um constructo no outro | quanto um constructo influencia o outro | quem influencia quem no meu modelo
r2:melhorar | meu modelo explica pouco | explica só dez por cento | explicação baixa
r2:meu | quanto meu modelo explica | quanto do resultado é explicado
descritivas:quando | média ou mediana | quando usar mediana | qual medida resume melhor
descritivas:fazer | calcular a média | ver a média das respostas | desvio padrão das perguntas | tabela de frequência | gráfico de barras | histograma da idade | porcentagem de homens e mulheres
vies:quando | todas as respostas vieram do mesmo questionário | perguntei tudo para a mesma pessoa | mesma fonte para causa e efeito
comparar:fazer | ver se homens gastam mais que mulheres | quem tem nota maior | comparar o antes de um grupo com outro | diferença de salário entre os sexos | comparar cidades | satisfação muda por faixa de idade
correlacao:fazer | ver se uma coisa tem a ver com a outra | cruzar duas variáveis numéricas | relação entre satisfação e renda
exportar | baixar em word | baixar os resultados | exportar para pdf | salvar o relatório | tabela no formato apa | passar para o excel | copiar uma tabela
figura | figura em alta resolução | imagem em 300 dpi | exportar em svg | figura para a tese | salvar em png
apagar | deletar uma seta | excluir um constructo | tirar uma bolinha | remover constructo
conferir | os números batem com o smartpls | o resultado é o mesmo do r | por que o valor é um pouco diferente do smartpls | foi testado
citar | citação do mandu | bibtex | referência da ferramenta
idioma | colocar em inglês | mudar o idioma | versão em inglês | trocar para português
relatorioanalise | texto pronto para a tese | escrever os resultados em formato acadêmico | relatório para o orientador | redação automática | laudo da análise
exemplos | dados de exemplo para testar | base de exemplo | exemplo de cada análise | modelo já montado
inverter | inverter um item | recodificar item invertido | inverter a escala | item reverso
bootstrap:quando | preciso rodar algo além do calcular | falta a coluna de significância | meu relatório não traz o valor p | por que não tem asterisco
celular | usar no telefone | tela pequena | dá para montar no celular
privacidade | o que acontece com meus dados | os dados saem do computador | comitê de ética | lgpd
contato | falar com o suporte | reportar erro | sugerir recurso | e-mail do autor
importar | meu csv abriu tudo numa coluna só | os dados ficaram todos em uma coluna | a primeira linha tem que ter os nomes | acentos saíram errados no arquivo | separador do csv
calcular | terminei como rodo tudo | roda pra mim | executar o modelo | rodar a análise
sinal | o que significa o vermelho no relatório | sinal vermelho no relatório | o que são essas cores
semente | por que o p muda quando rodo de novo | o bootstrap dá diferente toda vez | valores mudam a cada rodada
moderacao:ler | gráfico das inclinações | linhas cruzadas no gráfico de interação
tri:ler | curva característica do item | curva de informação do teste
carga:meu | quais itens carregam mal | qual item está ruim no meu modelo | quais perguntas estão fracas
htmt:meu | quais constructos estão muito parecidos no meu modelo | meus constructos se confundem
antesdepois:fazer | mesmas pessoas medidas três vezes | comparar três momentos | medidas repetidas
relatorio:ler | não entendi nada do relatório | explica o relatório para mim
valorp:melhorar | nada deu significativo no meu modelo socorro | minhas setas não deram significativas
nfatores:melhorar | deram 2 fatores e eu esperava 3
conferir | esses cálculos são confiáveis | posso acreditar no resultado
propensao:corte | diferença média padronizada aceitável | smd aceitável
bootstrap:fazer | como gero os valores de p | como faço aparecer a significância | como obtenho valor p
bloqueado | mensagem vermelha dizendo que falta coisa | falta algo para calcular
filtrar | excluir quem respondeu errado | tirar quem não prestou atenção
relatorioanalise | gera um relatório para eu mandar ao orientador
dif_item:oque | a pergunta favorece um grupo
mandu | por que esse nome | de onde vem o nome | quem é o índio do nome | o que quer dizer mandu
carga:meu | quais dos meus itens estão com carga ruim | quais perguntas estão atrapalhando o constructo | algum item meu está abaixo do limite
juntar | média de três colunas | média de várias perguntas em uma coluna só | somar duas colunas | calcular a média por linha
calcular | rodar o modelo | fazer o cálculo do modelo | clicar para calcular | como executo tudo
celular | abre no iphone | abre no android | funciona no tablet | usar no ipad
conectar | quero que um aponte para o outro | fazer x apontar para y | ligar dois círculos com a seta
rede:oque | psychological network analysis | network analysis
filtrar | excluir alguns respondentes | tirar algumas pessoas da análise | retirar um grupo da amostra
importar | baixei as respostas do google forms | tenho uma planilha do google | meu arquivo é csv | abrir arquivo do excel aqui
discriminante:oque | saber se meus constructos são diferentes um do outro | ver se dois constructos medem coisas diferentes
modelos:fazer | comparar dois modelos e ver qual é melhor | tenho dois modelos concorrentes | decidir entre dois modelos meus
alfa:melhorar | as perguntas não combinam entre si | as perguntas do questionário não conversam entre si
descritivas:fazer | tabela com a frequência de cada resposta | perfil da amostra | quantos homens e mulheres responderam | porcentagem de cada resposta
grupos:fazer | ver se o modelo é diferente para homens e mulheres | rodar o modelo separado por grupo e comparar | comparar os caminhos entre dois países
sinal | bolinha vermelha na tabela | o que é o ponto de exclamação amarelo
salvar | abrir meu projeto em outro notebook | perco tudo se fechar o navegador | baixar o arquivo do projeto
contato | mandar uma sugestão | reportar um bug | a ferramenta tem um defeito
versoes | guardar uma cópia do modelo antes de mexer | testar outra versão do modelo sem perder esta
sumiu | fechei a página e perdi tudo | meu trabalho não está mais aqui | cadê o que eu fiz ontem
exportar | copiar a tabela para o meu artigo | colocar a tabela no meu texto | passar os números para o word
estabilidade:oque | saber se a escala mede igual ao longo do tempo | a escala mede a mesma coisa nos dois momentos
ausentes:melhorar | muita gente não respondeu tudo | gente que deixou pergunta em branco | faltam respostas em algumas perguntas
fatorial:melhorar | um item carregou em dois fatores | item em mais de um fator | item não carregou em nenhum fator
qualteste | qual análise é melhor para o meu trabalho | qual análise combina com minha pesquisa | o que uso no meu tcc
chat | quem escreveu suas respostas | de onde você tira as respostas | suas respostas são confiáveis | você inventa resposta | você aprende comigo
diades:quando | entrevistei mães e filhas e quero analisar os pares | pares de irmãos | dados de casal
bootstrap:corte | usar 500 subamostras | 1000 reamostragens bastam | quantas subamostras
quiquadrado:melhorar | célula com menos de 5 casos | poucas pessoas em uma casa da tabela
rhoc:meu | a confiabilidade dos meus constructos está boa | meus constructos são confiáveis
posthoc:quando | depois da anova preciso fazer mais algum teste | a anova deu diferença mas entre quais grupos | saber quais grupos diferem
srmr:meu | meu modelo se ajusta bem | o ajuste do meu modelo está bom
relatorio:meu | meu modelo está bom | posso confiar no meu modelo | meu modelo passou em tudo | o que falta no meu modelo | tem algo errado nos meus resultados
r2:meu | quanto o meu modelo explica | quanto da satisfação é explicado no meu modelo
sumiu | meu modelo não aparece mais | o desenho sumiu da tela
rlocal | rodar no meu próprio R | usar o R do meu computador
contato | quero sugerir uma melhoria | tenho uma ideia para a ferramenta | falar com quem fez
conectar | desenhar as hipóteses no modelo | fazer a ligação entre os constructos
escala:oque | o que é um escore somado | nota total da escala
likert:fazer | analisar perguntas de 1 a 5 | respostas de 1 a 7 como analiso
efeito:ler | d de 0,8 significa o quê | d de 0,3 quer dizer o quê
desfazer | fiz besteira como volto | fiz bobagem no desenho | estraguei o modelo quero voltar | cometi um erro
filtrar | usar somente os respondentes de uma cidade | só quem respondeu tudo | separar uma parte da amostra | quero só os casados
semente | o resultado muda um pouquinho toda vez | rodei de novo e deu número diferente | o valor p muda cada vez que rodo
celular | abre no iphone | abre no ipad | tem aplicativo para android | funciona no smartphone
inverter | uma questão está ao contrário das outras | item reverso | pergunta com sentido oposto | escala invertida
importar | meu arquivo não abre | o csv veio tudo em uma coluna só | os acentos saíram errados | quais formatos aceita | trazer dados do formulário | importar base do survey monkey
exportar | baixar relatório em pdf | mandar para o orientador | gerar um documento | planilha com os resultados
privacidade | os dados ficam no meu computador | vocês guardam minha planilha | é confidencial | respeita a lgpd
instalar | funciona direto no navegador | roda no windows e no mac | precisa de licença ou instalação
salvar | onde fica gravado | salva automático | backup do projeto | mudar de computador
videos | tem vídeo ensinando | aula gravada | assistir uma demonstração
sobre | quem é o autor da ferramenta | é gratuito | tem versão paga | qual universidade fez
importar | fazer upload dos dados | subir minha base | carregar o arquivo | anexar a planilha
instalar | preciso baixar ou é online | é um site ou um programa | tem que fazer download
escala:fazer | juntar os itens em um escore só | transformar várias perguntas em uma nota
calcular | mandar calcular | fazer o programa calcular
bloqueado | aparece que falta alguma coisa para calcular | diz que tem algo a corrigir
vif:melhorar | duas variáveis muito correlacionadas entre si o que faço | variáveis repetidas no modelo
bootstrap:fazer | saber se os caminhos são significativos aqui na ferramenta | como testo a significância
nfatores:corte | com quantos fatores eu fico
ipma:ler | quadrante de alta importância e baixo desempenho
exemplos | ver um modelo pronto | exemplo já montado
meta:ler | gráfico de floresta | losango no fim do gráfico
sumiu | meu projeto não está na lista | abri e estava vazio | perdi meu modelo
passos | registro de tudo que rodei | histórico do que fiz na análise
rotulos | quero que o r2 apareça no desenho | tirar os números do desenho | mostrar só os coeficientes nas setas
sinal | triângulo amarelo na tabela | marca verde na tabela
montar | separa as perguntas em constructos para mim | descobre sozinho quais perguntas vão juntas
privacidade | quem consegue ver minha planilha | alguém tem acesso aos meus dados
amostra:melhorar | coletei menos do que devia | só consegui metade da amostra | pouca gente respondeu
nca:oque | condição necessária mas não suficiente | sem isso o resultado não acontece
curvas:oque | relação que faz curva | efeito que sobe e depois desce
normalidade:oque | curva em forma de sino
bootstrap:oque | sortear a amostra milhares de vezes
atipicos:melhorar | respondente marcou tudo igual | caso muito fora dos outros
ordem:oque | constructo feito de outros constructos | constructo com dimensões
neural:oque | me explica rede neural | como funciona uma rede neural | vale a pena usar rede neural | rede neural ou regressão logística
neural:oque | uma rede neural acerta mais que a regressão | rede neural é inteligência artificial
decisao:oque | como leio as regras da árvore | árvore de decisão é inteligência artificial
redeestavel:oque | posso confiar na minha rede | a minha rede é estável | se eu tirar gente a rede muda
redes:oque | comparar duas redes | comparar a rede de dois grupos | a rede dos homens é diferente da rede das mulheres | testar se as redes são diferentes
did:oque | tendências paralelas | suposição de tendências paralelas | os grupos vinham na mesma tendência antes | para que serve o grupo que não participou
plausibilidade:oque | outro modelo explicaria os meus dados | existe outro modelo tão bom quanto o meu | modelos equivalentes | outro desenho serviria para os mesmos dados
nca:oque | diferença entre condição necessária e condição suficiente | necessário ou suficiente | o que é necessário e o que é suficiente
superficie:oque | diferença entre o esperado e o recebido | comparar a expectativa com a experiência | combinação entre o que a pessoa queria e o que recebeu | acordo entre duas notas da mesma pessoa
imputacao:oque | preencher respostas em branco com valores prováveis | posso preencher os brancos com a média | preencher as lacunas sem inventar dados
grupos:fazer | comparar o modelo entre dois grupos | o meu modelo muda de um grupo para outro | os caminhos mudam entre os grupos
odds:ler | odds ratio abaixo de 1 | a razão de chances deu menor que 1 | chance é a mesma coisa que probabilidade
regressao:ler | o que é o coeficiente da regressão | leio o b ou o beta | o que é resíduo | o que são resíduos da regressão
agrupamentos:oque | diferença entre k médias e hierárquico | os grupos que achei existem mesmo
classes:oque | diferença entre k médias e classes latentes | como dou nome aos tipos de pessoa
processo:oque | diferença entre mediação e moderação na regressão | mediação sem desenhar o modelo
serie:ler | por que a faixa da previsão vai abrindo | quanto a previsão erra
sobrevivencia:ler | o que são os degraus da curva | o que é um caso censurado | quem ainda não passou pelo acontecimento entra na conta
competitivos:oque | a pessoa pode morrer de outra causa antes | e se outra coisa acontecer antes
mcnemar:quando | sim ou não antes e depois com as mesmas pessoas | quantas pessoas mudaram de opinião | a mesma pessoa aprovava e agora não aprova
copula:oque | variável que ficou de fora do modelo | esqueci uma variável importante no modelo | o revisor falou em endogeneidade
funil:oque | estudos que não foram publicados | os estudos que não deram certo ficam na gaveta
escrever:oque | como escrevo os resultados | o que é obrigatório informar no artigo | que tabelas vão no artigo | quantas tabelas eu uso | posso copiar o texto do mandu | o que vai em resultados e o que vai em discussão | como redijo o capítulo de resultados | não sei escrever os resultados | o que tenho que relatar no artigo
revisor:oque | como respondo ao revisor | o revisor pediu para justificar o método | o revisor questionou a minha amostra | o revisor reclamou do limite que usei | como me preparo para a banca | o que a banca costuma perguntar | recebi o parecer e agora | o revisor pediu outra análise | o avaliador do artigo perguntou | como justifico o método para a banca
naodeu:oque | o resultado não deu certo | minha hipótese não se confirmou | nada deu significativo | posso esconder a hipótese que falhou | troco de método até dar certo | deu o contrário do que eu esperava | nenhuma hipótese deu certo | não deu significativo e agora | como escrevo que a hipótese não foi confirmada | tenho vergonha do meu resultado | o resultado veio ao contrário
spss:oque | eu usava o spss | vim do spss | estou acostumado com o spss | onde fica o menu analisar do spss | o que muda do spss para cá | como faço aqui o que fazia no spss
smartpls:oque | eu usava o smartpls | vim do smartpls | estou acostumado com o smartpls | o que muda do smartpls para cá
rstudio:oque | eu usava o r | onde escrevo código em r | meu script roda aqui
conferir:oque | posso confiar nos números | os números estão certos | como sei que a conta está certa
semente:oque | o que é a semente | que número uso na semente | para que serve a semente aleatória
sumiu:oque | o resultado sumiu | cadê o meu resultado | o relatório sumiu
salvar:oque | onde está o meu projeto | fechei a aba perdi tudo | perdi o que eu fiz | como guardo o meu projeto
efeitosfixos:quando | tenho as mesmas empresas em vários anos | acompanhei quarenta escolas durante cinco anos | segui os mesmos clientes por vários meses | dados das mesmas cidades ao longo de dez anos | cada país aparece uma vez por ano | acompanhei as mesmas pessoas por vários anos e quero explicar o salário
efeitosfixos:ler | o teste de hausman deu 0,03 | hausman não significativo | fixo ou aleatório
errosgrupo:quando | alunos da mesma escola se parecem | várias pessoas de cada empresa responderam e elas se parecem | meus casos não são independentes porque vêm das mesmas turmas | pacientes do mesmo hospital na regressão
instrumento:quando | a causa e o efeito podem estar misturados | tenho endogeneidade no modelo | quem estuda mais ganharia mais de qualquer jeito
probit:ler | quero o efeito em pontos percentuais | quanto aumenta a probabilidade de sim | o que é efeito marginal
tobit:quando | quase metade das pessoas marcou zero no gasto | muitos gastaram zero, a regressão linear serve | muita gente tirou a nota máxima | a maioria parou no limite da escala
quantilica:quando | quero explicar a mediana e não a média | o efeito só em quem tem as notas mais baixas | o efeito é diferente para quem ganha pouco e quem ganha muito | efeito nos mais pobres e nos mais ricos
heckman:quando | só tenho salário de quem trabalha | só vejo o resultado de quem compareceu | o resultado só existe para uma parte das pessoas | quem entrou na amostra é diferente de quem ficou de fora
componentes:quando | quero montar um índice com várias colunas | juntar vários indicadores em um índice | reduzir muitas colunas a poucas | resumir várias variáveis em uma
stata:oque | uso stata | sei usar o stata e quero fazer aqui | digitar comandos como no stata | abrir arquivo dta do stata
planoamostral:fazer | usar os microdados de uma pesquisa do governo | a planilha tem coluna de peso estrato e conglomerado | a amostra foi sorteada por bairros e domicílios | quero falar da população do país inteiro
risco:fazer | quem foi exposto teve mais casos | fumantes adoecem mais | quantas vezes mais chance de adoecer | quantas pessoas preciso tratar para evitar um caso
lasso:fazer | tenho variáveis demais e não sei quais deixar | mais variáveis do que pessoas | o computador escolher as variáveis para mim
floresta:fazer | prever bem sem me preocupar com o formato da relação | juntar muitas árvores de decisão
correspondencia:fazer | ver em um mapa que respostas se parecem | desenhar gostos e perfis em um mapa
escalonamento:fazer | desenhar um mapa a partir de distâncias | ver quem se parece com quem em um mapa
redecausas:fazer | descobrir a ordem das causas sem ter um modelo | deixar os dados dizerem o que influencia o quê
datasdiferentes:fazer | a lei começou em cada cidade em um ano | os lugares entraram no programa aos poucos
vec:fazer | duas séries se afastam e depois voltam | quero saber se dois preços andam juntos por muitos anos | quero ver se as séries são cointegradas | o preço na bomba acompanha o preço do petróleo a longo prazo
controlesintetico:fazer | a lei mudou em um estado só | aconteceu em uma cidade só e quero saber o efeito | só um país passou pela crise | quero comparar um município com uma mistura de outros
curvadecisao:fazer | compensa usar este teste para tratar as pessoas | o teste ajuda mesmo a decidir
`,
  en: `
importar:oque | what should my spreadsheet look like | how do I organize my spreadsheet | what format does the spreadsheet need
palavras:oque | should I remove the neutral option | should I remove the midpoint | remove neither agree nor disagree | how do I turn text answers into numbers
inverter:oque | how do I know which questions to reverse | I forgot to reverse a question | what is a negatively worded question | why reverse a question
ausentes:melhorar | can I put the mean where an answer is missing | replace empty answers with the mean | do I delete people who did not answer everything
ausentes:corte | how many blank answers are too many | how much can be missing
atipicos:melhorar | there is an absurd value in my data | there is an impossible number in the spreadsheet | a person aged 3 in my data | someone very different from the others can I remove them
desatencao:oque | people who answered without reading | people who marked the same answer everywhere | answered anything just to finish | respondent who ticked the same for everything
juntar:oque | sum or mean of the questions | do I use sum or mean to combine questions
trocarvalores:oque | how do I create age groups | group age into ranges
formato:oque | I asked the same question in three months how do I organize the sheet | one row per person or per moment | the person appears in several rows | long or wide format
arquivos:oque | I have two spreadsheets of the same students | the grades are in another spreadsheet | join spreadsheets by student id
descritivas:relatar | which numbers describe my sample | how do I describe my sample in the paper
graficoavulso:quando | which chart should I choose | which chart to use | what chart suits my data | bar chart or pie chart
likert:quando | can I take the mean of a likert scale | five or seven points on the scale
omega:oque | what is reliability | what does a reliable scale mean
fatorial:oque | what is a factor | what is a factor in factor analysis
fatorial:ler | how do I name the factor | how do I choose the names of the factors
dif_item:oque | is this question unfair to women | the test favors men | question unfair to a group
testet:quando | the groups have different sizes is that a problem | one group has more people than the other | can I compare groups of unequal size
anova:quando | why not run several t tests | can I run several t tests instead of anova
anova:ler | what is the sum of squares | what is the mean square | what is the f statistic in anova
ancova:oque | what is discounting the effect of another variable | what is a covariate in ancova | adjust for the initial score
manova:ler | what is pillai's trace | what is wilks lambda
umaamostra:quando | compare with the national average | is my mean above the cutoff score | where do I get the reference value
quiquadrado:ler | do I read the row or the column of the table | do I read the row percentage or the column percentage | what is an expected value in the table
loglinear:quando | how do I look at three categorical variables together | cross three categorical questions at the same time
loglinear:ler | what is g squared in the log linear model
bayes:quando | can I prove there is no difference | I want to show that the groups are equal | how do I prove the groups are equal
qualitativo:oque | I am a qualitative researcher | I do qualitative research | what is the difference between qualitative and quantitative research | is this only for quantitative research | my research is qualitative | qualitative versus quantitative
qualitativo:quando | should my research be qualitative or quantitative | when to use qualitative research
entrevistas:oque | can I analyze interviews here | does it transcribe interviews | does it code texts | can I do thematic analysis here | can I do content analysis here | does this replace nvivo | how do I analyze a focus group | I have interviews and do not know how to analyze them | I have open ended answers to analyze
codigos:oque | I already coded my interviews what now | what do I do with my interview codes | how do I count the themes of my interviews | count how many interviews mention a theme | bring my codes from nvivo | turn codes into a spreadsheet
analogias:oque | what is theoretical saturation | what is triangulation | what in statistics is like thematic analysis | explain statistics to a qualitative researcher | what is grounded theory
misto:oque | what are mixed methods | I want to combine interviews and a questionnaire | combine qualitative and quantitative data | I did interviews and also a survey
misto:oque | how do I turn statements into survey questions | how do I build a questionnaire from interviews
lerartigo:oque | how do I read a paper with numbers | I do not understand the numbers in papers | how to read a quantitative paper | what do the letters in papers mean
estatistica:oque | I know nothing about statistics | I do not understand statistics | I am new to statistics | I am afraid of statistics | I never studied statistics | I want to learn statistics from scratch | I am bad at math can I use this
variavel:oque | what is a variable | what does variable mean | what is a case | difference between question and variable
tiposvariavel:oque | what are the types of variable | how do I know the type of my variable | what is a categorical variable | difference between nominal and ordinal
causaresultado:oque | what are independent and dependent variables | which is my dependent variable | difference between dependent and independent variable
media:oque | difference between mean and median | what are mean median and mode
media:quando | when do I use the median instead of the mean | should I use mean or median | can the mean mislead
dispersao:oque | what is standard deviation | explain variance | what are quartiles
populacao:oque | difference between population and sample | my sample is a convenience sample can I generalize | can I generalize my results | do I need to hear everyone | my sample is not random
erropadrao:oque | difference between standard error and standard deviation | what is the margin of error of a survey | what does plus or minus mean
causalidade:oque | does correlation mean causation | correlation is not causation | can I say one thing causes the other | how do I prove causation
graus:oque | what is this df in the table | what are degrees of freedom | what is this f in the table
parametrico:oque | what is a nonparametric test | difference between parametric and nonparametric tests
parametrico:quando | when to use a nonparametric test | should I use a parametric or nonparametric test
sobrevivencia:ler | what is median time | median time until it happens
comparar:fazer | compare the scores of boys and girls | compare men and women | compare two groups | is the average different between men and women | see if one group is higher than another | differences in subscales by gender | compare public and private schools | do groups differ
testet:quando | which test to compare two groups | I have two groups which test | test for two independent groups
anova:quando | I have three groups which test | compare more than two groups which test | I have four groups to compare
antesdepois:quando | the same people answered twice | I measured the same students twice | pre and post test same group | compare changes over time in the same people | did the students improve after the course | before and after scores | compare changes in group means over time
quiquadrado:fazer | is sex related to the choice of course | relationship between two categorical variables | both variables are categories | association between gender and preference
correlacao:fazer | do two variables move together | relationship between age and income | is one thing related to another | which variables are most correlated
regressao:quando | what explains spending | predict grades from several variables | several predictors one outcome | what influences the score
logistica:quando | my outcome is yes or no | predict whether someone buys | the dependent variable is pass or fail | dependent variable is binary
contagem:quando | my outcome is the number of absences | outcome is a count of visits
fatorial:fazer | find out which questions measure the same thing | group my questions | how many concepts are in my questionnaire
nfatores:melhorar | I got two factors but expected three | only one factor emerges but theory says five | wrong number of factors
escala:melhorar | which question is hurting my scale | which item should I remove from the scale
escala:fazer | validate my questionnaire | is my questionnaire reliable | can I combine these questions into one score
cruzada:melhorar | item loading on two factors | item loads on another construct
classes:fazer | split people into types | find profiles of students | segment customers
rede:fazer | how symptoms are linked | map of symptoms | how questions influence each other
rede:ler | what does the red line mean in the network | what does a thick line mean
centralidade:ler | which node is the most important | which symptom is most central
concordancia:fazer | do two judges give the same score | two teachers graded the same exams | do the raters agree | experts rated the same items
sobrevivencia:fazer | how long until customers cancel | time until students drop out | time until relapse
roc:fazer | choose the cutoff score of a test | best cut point | does the test separate sick from healthy
meta:fazer | combine results of several papers | pool several studies | summarize the literature with numbers
serie:fazer | predict sales for the next months | forecast demand | are sales growing over time
did:fazer | did the program work compared with those who did not take part | treated and control group before and after | effect of a policy
propensao:fazer | compare participants with similar non participants | no random assignment effect of the program
multinivel:quando | students within schools | employees within companies | patients by hospital | data from several schools
aninhado:quando | pls model with students in classes
crescimento:fazer | how each person changes over time | I measured the same person five times
painel:oque | which comes first stress or insomnia | which causes which over time
diades:fazer | answers from couples | husband and wife answered | boss and employee answered
grupos:fazer | compare public and private schools in the model | does the model differ between men and women | is my model the same in both countries
mediacao:quando | the effect goes through another variable | one variable is in the middle
mediacao:ler | indirect effect significant but direct is not | both direct and indirect are significant | only c path and b path are significant
moderacao:quando | the effect is stronger for older people | the effect depends on age
modelos:fazer | which of my models is better | compare my two models
ausentes:fazer | many empty cells in the spreadsheet | people skipped questions | incomplete answers | 99 means no answer how do I tell the tool
atipicos:fazer | find strange answers | someone aged 150 in the data
descritivas:fazer | percentage of each answer | chart of the answers | profile of the respondents | describe my sample
amostra:corte | is 80 responses enough | is 100 questionnaires enough | I got 120 answers is that ok | how many people do I need to survey | minimum number of respondents | is my sample big enough
quantositens | can a construct have two items | construct with two questions | how many questions per construct
itemunico:quando | construct with a single question | can I use age as a construct
caminho:meu | which construct influences loyalty the most | what affects the outcome most in my model | which arrow is the strongest
relatorio:meu | is my model good | is everything ok with my model | is something wrong with my results | what went wrong | what do I need to fix | summarize my results | are my results good
relatorio:ler | I do not understand these tables where do I start | what should I look at first | in what order do I read the results
hipotese:meu | were my hypotheses confirmed | which hypotheses passed
ic:ler | the interval crosses zero | interval goes from negative to positive
valorp:melhorar | nothing is significant | nothing came out significant
importar | my data is in google forms | how do I put my excel sheet here | do you accept spss | which files do you accept | open my file | bring in my data | my file does not open
palavras | the answers came as words | my spreadsheet has text instead of numbers | convert agree to a number
desenhar | put questions inside the circle | make a circle | start drawing | put the variables on the canvas
conectar | how do I pull the arrow | link one circle to another | draw the hypothesis | make a line between constructs
apagar | remove a wrong arrow | remove a circle from the drawing | clear the canvas
tirarindicador | take a question out of the circle | remove an item from the construct
desfazer | I deleted it by accident | go back to what I had | cancel what I did
renomear | change the title of the construct | give the circle another name
montar | create the constructs all at once from the names | does it draw by itself
organizar | the drawing is a mess | the arrows are crossing | circles on top of each other | line up the constructs
rotulos | show p values on the arrows | what is this number on the arrow | what is the number inside the circle | change the number shown on the arrow
figura | download the drawing of the model | put the model figure in word | good quality image for the journal | save the chart as an image
calcular | what do I press to see the result | I finished drawing now what | start the analysis
bloqueado | nothing happens when I click calculate | it says a construct is not connected | it says something needs fixing | I get an error when I calculate | it will not let me calculate | the button does not work
sumiu | where did my results go | the results disappeared | I changed the model and everything vanished
exportar | I need the tables in word | download everything as pdf | copy the tables to my paper | print the report
relatorioanalise | can it write the results section for me | write the text of the analysis | automatic results text
passos | see everything I did | document with every step of my analysis
salvar | I closed the browser did I lose everything | send the project to my advisor | share the project with my advisor | continue tomorrow | open on another computer | where is my project saved
privacidade | do you store my participants' answers | can anyone see my data | where does the data go | do you have access to my research | is it safe for confidential data
seminternet | does it work without internet | use on a plane
instalar | do I need to download anything | is there a desktop version | does it run on mac
celular | does it open on iphone | does it work on android | use on a tablet
idioma | switch to portuguese | report in english
videos | is there a video tutorial | video lessons
guiada | I have never used this | where do I begin | teach me how to use it | I am lost | this is my first time
exemplos | is there a ready example | data to practice with
smartpls | difference between this and smartpls | open my smartpls project | does it replace smartpls
codigor | export an r script | get the code of the analysis | continue in rstudio
conferir | can I trust these numbers | is the calculation right | has it been validated | does it give the same results as other programs
citar | how do I reference this software | put the tool in my references
sobre | do I have to pay | is there a paid version | who made this | which university
contato | I found a bug | talk to the developer | I have a suggestion | is there support
inverter | question 5 is negatively worded | agreeing is bad in this question | question worded the opposite way
juntar | create a column with the average | average score of each student | create a total score
filtrar | analyze only people over 18 | use only the women | how do I exclude a respondent | remove a person from the analysis | leave out those who did not answer | delete row 45
trocarvalores | turn age into ranges | merge two categories | replace 1 and 2 with man and woman
editardado | there is a wrong number in the data | I typed an answer wrong | fix one person's age
versoes | can I have more than one model in a project | make a copy of the model | go back to yesterday's model
substituir | I got more answers and want to update | change the spreadsheet without losing the drawing | same model with other data
semente | I ran it twice and got different numbers | the numbers change every time | why is it not always the same
demora | it never finishes | the screen froze | it has been running for ages | why is it so slow | bootstrapping never finishes
sinal | what is this red mark | what does the yellow color mean
configurar | change the calculation options | where are the settings
modelotexto | type the model instead of drawing | paste lavaan syntax
oquefaz | what is this | what can I do here | which analyses do you have | what can I ask you
chat | are you an AI | are you a person | am I talking to a robot | who is answering
qualteste | I have a survey and do not know how to analyze it | what analysis should I do with my data | which test should I use | I collected the data now what
filtrar | remove cases | delete rows | exclude participants | use only part of the sample | do not want to use all cases | discard incomplete questionnaires
versoes | duplicate the model | clone the drawing | keep several versions
rotulos | hide the numbers on the arrows | show r2 on the drawing | show loadings on the drawing | what do the asterisks mean
salvar | continue on another computer | open tomorrow where I left off | download the project | my project is not here | recover my project
importar | my spreadsheet is in google sheets | import a csv | open a sav file | how should the spreadsheet be organized | copy and paste the data
bloqueado | why can't I calculate | cannot calculate | it says a construct has no indicators | does not run | there is a warning before calculating | column with constant value
guiada | show me the way | I want to learn how to use it | tutorial | how do I get started | first steps | what do I do first
qualteste | which analysis should I use | how do I choose the test | which statistic fits my data | which method is right for me
serie:fazer | forecast next year's revenue | predict future values | monthly data
sobrevivencia:quando | some customers have not canceled yet | some people left the study early
normalidade:fazer | test whether my data are normal | is my distribution normal
normalidade:melhorar | my data are not normal | data are not normal what do I do | skewed data
mann:quando | non normal data and two groups | alternative to the t test without normality | two groups with ordinal outcome
kruskal:quando | three groups and non normal data | alternative to anova without normality
grupos:melhorar | the groups did not differ in the model
amostra:corte | how many cases for this model | minimum n | model with six arrows how many cases | is 60 people too few
amostra:relatar | justify having only 90 respondents | defend my small sample
caminho:relatar | write that satisfaction affects loyalty | write that one construct influences another
caminho:meu | effect of one construct on another | how much does one construct influence the other
r2:melhorar | my model explains little
r2:meu | how much does my model explain
descritivas:quando | mean or median | when to use the median
descritivas:fazer | calculate the mean | frequency table | bar chart | histogram of age
vies:quando | all answers came from the same questionnaire | same person answered everything
comparar:fazer | do men spend more than women | which group has the higher score | difference in salary between sexes
exportar | download as word | export to pdf | apa table | copy a table
figura | high resolution figure | image at 300 dpi | export as svg
conferir | do the numbers match smartpls | why is the value slightly different from smartpls
bootstrap:quando | my report has no p value column | significance column is missing
privacidade | what happens to my data | does the data leave my computer | gdpr
contato | report an error | contact support
semente | why does p change when I run again | bootstrap gives different values each time
bootstrap:fazer | how do I get p values | how do I get the significance
relatorio:ler | explain the report to me
sinal | what does the red mark mean | what are these colors
privacidade | is my data uploaded anywhere | is my data uploaded
versoes | can I have two models | two models in the same project
valorp:melhorar | nothing is significant help | my path is not significant now what
carga:melhorar | one item loads at 0.38 | item with a low loading
antesdepois:fazer | same people before and after the course | same people measured three times | repeated measures
htmt:meu | which constructs are too similar in my model
demora | bootstrapping takes forever | it takes too long
calcular | how do I run it | run the model for me
mandu | why this name | where does the name come from
carga:meu | which of my items load poorly | which items are weak in my model | are any of my items below the limit | which questions hurt the construct
juntar | average of three columns | mean of several questions in one column | add two columns together | calculate a mean per row
calcular | run the model | how do I calculate everything | get the results of the model | press to calculate
celular | does it open on iphone | does it open on android | use it on a tablet | mobile version
conectar | make x point to y | join two circles with an arrow | how do I link them
filtrar | leave some respondents out | remove some people from the analysis | analyze part of the sample | keep only one group
importar | I downloaded my google forms answers | my file is a csv | open an excel file here | bring my data in | load my dataset | which file formats are accepted
discriminante:oque | are my constructs different from each other | do two constructs measure different things
modelos:fazer | compare two models and see which is better | I have two competing models | decide between two models
alfa:melhorar | my questions do not go together | my questions do not hang together
descritivas:fazer | table with the frequency of each answer | sample profile | how many men and women answered | percentage of each answer | mean and standard deviation of my columns
grupos:fazer | is the model different for men and women | run the model by group and compare | compare paths between two countries | compare two countries in the model | compare men and women in the model
sinal | red mark in the table | what is the yellow exclamation point | what do the colors mean
salvar | open my project on another laptop | do I lose everything if I close the browser | download the project file | where are my projects kept | does it save by itself
contato | send a suggestion | report a bug | something is broken | contact the author
versoes | keep a copy of the model before changing it | try another version of the model
bloqueado | the calculate button does nothing | it will not let me calculate | the button is grey | why is calculate disabled
sumiu | my project is gone | I lost my model | where did my project go
instalar | do I need to install anything | do I need to download a program | is there an installer
idioma | change the language | is there a portuguese version | switch to portuguese
videos | is there a video tutorial | do you have videos | watch a demonstration
exemplos | I want to try with sample data | is there an example dataset | open a ready made example
smartpls | I come from smartpls | import a smartpls file | same results as smartpls
codigor | get the r script | export the r code | reproduce in r
citar | what is the citation for this software | how should I reference mandu | reference for the methods section
sobre | who built this | how much does it cost | is there a paid version | is it open source
mandu | why is it called mandu | who is mandu ladino | where does the name come from
privacidade | is my data sent to a server | can someone else see my data | is it confidential
seminternet | can I use it offline | does it need internet | works on a plane
demora | it is taking forever | why is it so slow | is it frozen
figura | save the diagram as an image | picture of the model for my thesis | export the figure in high resolution
organizar | tidy the drawing | align the constructs | the drawing is a mess | line things up
renomear | change the name of a construct | rename a variable
apagar | remove an arrow | delete a construct | get rid of an arrow
desfazer | I deleted it by accident | go back one step | revert the last change
inverter | negatively worded question | reverse coded item | flip the scale of an item
palavras | my answers are text not numbers | answers like agree and disagree | convert words to numbers
escores | download the construct scores | get a score per person | save latent scores
guiada | where should I begin | I am new to this | walk me through it | guide me step by step
qualteste | help me choose an analysis | what kind of analysis fits my study | no idea which statistic to use | I am not sure which test is right
chat | are you a robot | am I talking to a person | are you chatgpt | who writes your answers
correlacao:corte | is r of 0.4 strong | how strong is a correlation of 0.3
sumiu | I closed the page and lost everything | my work is not here anymore | where is what I did yesterday
palavras | my file says always sometimes never | text answers instead of numbers | yes and no as words
ausentes:melhorar | many people skipped questions | some questions were left blank | people did not answer everything
fatorial:melhorar | an item loaded on two factors | an item loads on no factor
qualteste | the best analysis for my study | which analysis fits my thesis | what should I use for my research
chat | where do your answers come from | can I trust your answers | do you make things up | do you learn from me
diades:quando | I interviewed mothers and daughters | pairs of siblings | couple data
bootstrap:corte | are 500 subsamples enough | how many resamples
quiquadrado:melhorar | cells with fewer than 5 cases | few people in one cell of the table
rhoc:meu | are my constructs reliable | is the reliability of my constructs good
posthoc:quando | do I need another test after the anova | the anova is significant but between which groups | which groups differ
srmr:meu | does my model fit well | is my model fit good
relatorio:meu | is my model good | can I trust my model | did my model pass | what is wrong with my results
r2:meu | how much does my model explain
amostra:corte | how many people should answer my survey | how many responses should I collect | how many participants are enough
sumiu | my model does not show up anymore | the drawing is gone from the screen
rlocal | run it in my own R | use the R on my computer
contato | I want to suggest an improvement | I have an idea for the tool | talk to the developer
conectar | draw the hypotheses in the model | connect the constructs
escala:oque | what is a sum score | total score of a scale
likert:fazer | analyze 1 to 5 questions | answers from 1 to 7 how do I analyze them
exemplos | is there a sample dataset | example data to practice
apagar | delete a construct I made by mistake | erase something from the drawing
amostra:fazer | estimate the sample size from a previous study | calculate how many people I need
desfazer | I did something wrong how do I go back | I broke the model | I made a mistake
filtrar | use only respondents from one city | only those who answered everything | split off part of the sample
semente | the result changes a little every time | I ran it again and got a different number | p value changes each run
celular | is there an android app | does it work on a smartphone | works on ipad
inverter | one question goes the opposite way | item worded in the opposite direction | inverted scale
importar | my file does not open | the csv came in as one column | accents look wrong | bring data from a survey
exportar | download the report as pdf | send it to my advisor | generate a document | spreadsheet with the results
privacidade | do the data stay on my computer | do you keep my spreadsheet | is it gdpr compliant
instalar | does it run in the browser | works on windows and mac
salvar | where is it stored | autosave | back up the project | switch computers
videos | is there a video lesson | watch a demo
sobre | who is the author of the tool | is it free of charge | which university made it
importar | upload my data | load the file | attach the spreadsheet
instalar | do I need to download it or is it online | is it a website or a program
escala:fazer | combine the items into one score | turn several questions into one score
calcular | make it calculate | get it to calculate
bloqueado | it says something is missing before I can calculate | it says there is something to fix
vif:melhorar | two of my variables are highly correlated what do I do
bootstrap:fazer | find out if the paths are significant here | test the significance
nfatores:corte | how many factors do I keep
ipma:ler | quadrant of high importance and low performance
exemplos | see a ready made model | a model that is already built
conferir | do the results match R | are the calculations the same as in R
palavras | the answers came as partly agree
meta:ler | forest plot | diamond at the end of the plot
sumiu | my project is not in the list | I opened it and it was empty
passos | record of everything I ran | analysis history
rotulos | I want the r2 to show up in the drawing | take the numbers off the drawing | show only the coefficients on the arrows
sinal | yellow triangle in the table | green mark in the table
montar | group my questions into constructs for me | find out by itself which questions go together
privacidade | who can see my spreadsheet | does anyone have access to my data
bloqueado | I clicked calculate and nothing happened | the calculate button does not respond
amostra:melhorar | I collected less than I should | I only got half my sample | few people answered
nca:oque | necessary but not sufficient condition | without it the outcome does not happen
curvas:oque | a relationship that bends | an effect that goes up and then down
normalidade:oque | bell shaped curve
bootstrap:oque | redraw the sample thousands of times
atipicos:melhorar | respondent marked everything the same | a case far away from the others
ordem:oque | construct made of other constructs | construct with dimensions
neural:oque | how does a neural network work | is a neural network worth it | neural network or logistic regression | what is a neural net
neural:oque | is a neural network better than regression | is a neural network artificial intelligence
decisao:oque | how do I read the rules of the tree | is a decision tree artificial intelligence
redeestavel:oque | can I trust my network | is my network stable | does the network change if I remove people
redes:oque | compare two networks | compare the network of two groups | is the network of men different from that of women | test whether networks differ
did:oque | parallel trends | parallel trends assumption | were the groups on the same trend before | why do I need a group that did not take part
plausibilidade:oque | would another model explain my data | is there another model as good as mine | equivalent models | would another drawing fit the same data
nca:oque | difference between a necessary condition and a sufficient condition | necessary or sufficient | what is necessary and what is sufficient
superficie:oque | difference between expected and received | compare expectation with experience | match between what people wanted and what they received | agreement between two scores of the same person
imputacao:oque | fill blank answers with likely values | can I fill blanks with the mean | fill the gaps without inventing data
grupos:fazer | compare the model between two groups | does my model change from one group to another | do the paths change between groups
odds:ler | odds ratio below 1 | the odds ratio is less than 1 | are odds the same as probability
regressao:ler | what is the regression coefficient | do I read b or beta | what is a residual | what are regression residuals
agrupamentos:oque | difference between k means and hierarchical | do the groups I found really exist
classes:oque | difference between k means and latent classes | how do I name the types of people
processo:oque | difference between mediation and moderation in regression | mediation without drawing the model
serie:ler | why does the forecast band widen | how wrong is the forecast
sobrevivencia:ler | what are the steps of the curve | what is a censored case | do those who have not gone through the event count
competitivos:oque | the person may die of another cause first | what if something else happens first
mcnemar:quando | yes or no before and after with the same people | how many people changed their mind
copula:oque | a variable left out of the model | omitted variable | I forgot an important variable in the model | the reviewer mentioned endogeneity
fimix:fazer | find hidden groups of people in the data | find hidden segments
curvas:fazer | is the relationship a line or a curve | check whether the relationship is straight
amostra:corte | ten times rule | is the ten times rule still valid
logistica:quando | what makes a person quit or not | what makes a student drop out
contagem:quando | regression for the number of times something happened | regression for number of absences
funil:oque | studies that were never published | studies that did not work stay in the drawer
escrever:oque | how do I write the results | what is mandatory to report | which tables go in the paper | how many tables do I use | can I copy the text from mandu | what goes in results and what goes in discussion | I do not know how to write the results | what do I have to report in the paper
revisor:oque | how do I answer the reviewer | the reviewer asked me to justify the method | the reviewer questioned my sample | the reviewer complained about the cutoff | how do I prepare for the committee | what does the committee usually ask | I got the reviews what now | the reviewer asked for another analysis
naodeu:oque | the result did not work out | my hypothesis was not supported | nothing came out significant | can I hide the hypothesis that failed | do I change the method until it works | it came out the opposite of what I expected | no hypothesis worked | it is not significant what now | how do I write that the hypothesis was not supported | I am ashamed of my result
spss:oque | I used to use spss | I come from spss | I am used to spss | where is the analyze menu from spss | what changes from spss to here | how do I do here what I did in spss
smartpls:oque | I used to use smartpls | I came from smartpls | I am used to smartpls | what changes from smartpls to here
rstudio:oque | I used to use r | where do I write r code | does my script run here
conferir:oque | can I trust the numbers | are the numbers right | how do I know the calculation is right
semente:oque | what is the seed | what number do I use for the seed | what is the random seed for
sumiu:oque | the result vanished | where did my result go | the report is gone
salvar:oque | where is my project | I closed the tab did I lose everything | I lost what I did | how do I keep my project
efeitosfixos:quando | I have the same companies over several years | I followed forty schools for five years | data on the same cities over ten years | each country appears once a year | I followed the same people for years and want to explain wages
efeitosfixos:ler | the hausman test gave 0.03 | hausman not significant | fixed or random
errosgrupo:quando | students in the same school are alike | several people from each company answered and they are alike | my cases are not independent because they come from the same classes | patients of the same hospital in the regression
instrumento:quando | cause and effect may be mixed | I have endogeneity in the model | those who study more would earn more anyway
probit:ler | I want the effect in percentage points | how much the probability of yes goes up | what is a marginal effect
tobit:quando | almost half of the people have zero spending | many spent zero, does linear regression work | many people got the top score | most stopped at the limit of the scale
quantilica:quando | I want to explain the median and not the mean | the effect only for those with the lowest scores | the effect differs for low and high earners | effect on the poorest and the richest
heckman:quando | I only have wages for those who work | the outcome only exists for some people | those in the sample differ from those left out
componentes:quando | I want to build an index from several columns | reduce many columns to a few | sum up several variables in one
stata:oque | I use stata | I know stata and want to do it here | type commands like in stata | open a stata dta file
planoamostral:fazer | use microdata from a government survey | the spreadsheet has weight stratum and cluster columns | the sample was drawn by neighborhoods and households | i want to talk about the population of the whole country
risco:fazer | those exposed had more cases | do smokers get sicker | how many times more likely to fall ill | how many people do i need to treat to avoid one case
lasso:fazer | too many variables and do not know which to keep | more variables than people | let the computer choose the variables for me
floresta:fazer | predict well without worrying about the shape of the relation | put together many decision trees
correspondencia:fazer | see on a map which answers are alike | draw tastes and profiles on a map
escalonamento:fazer | draw a map from distances | see who resembles whom on a map
redecausas:fazer | find the order of causes without having a model | let the data say what influences what
datasdiferentes:fazer | the law started in each city in a different year | the places entered the program little by little
vec:fazer | two series part and then come back | i want to know whether two prices move together for many years | i want to see whether the series are cointegrated | does the pump price follow the oil price in the long run
controlesintetico:fazer | the law changed in only one state | it happened in a single city and i want the effect | only one country went through the crisis | compare one town with a mixture of others
curvadecisao:fazer | does it pay to use this test to treat people | does the test really help to decide
`,
}
