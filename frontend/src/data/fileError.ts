import type { T } from '../i18n.ts'

/** O que há de errado com o arquivo e o que fazer. Os códigos vêm de `readFile` e `toTable`. */
export function fileError(e: unknown, t: T): string {
  switch (e instanceof Error ? e.message : '') {
    case 'format': return t('Esta versão do formato não é lida aqui. Salve o arquivo como CSV ou XLSX e tente de novo.', 'This version of the format is not supported. Save the file as CSV or XLSX and try again.')
    case 'pdf': return t('Este arquivo é um PDF, e não uma planilha. Peça a planilha original ou copie a tabela para o Excel, confira as colunas e salve como XLSX.', 'This file is a PDF, not a spreadsheet. Ask for the original spreadsheet, or copy the table to Excel, check the columns and save as XLSX.')
    case 'image': return t('Este arquivo é uma imagem, e não uma planilha. Os números precisam estar digitados em células.', 'This file is an image, not a spreadsheet. The numbers must be typed in cells.')
    case 'word': return t('Este arquivo é do Word. Copie a tabela, cole no Excel com o nome das colunas na primeira linha e salve como XLSX.', 'This is a Word file. Copy the table, paste it in Excel with the column names in the first row and save as XLSX.')
    case 'zip': return t('Este arquivo está compactado (zip) ou é de outro programa. Se for um zip, abra-o e escolha a planilha que está dentro.', 'This file is compressed (zip) or belongs to another program. If it is a zip, open it and choose the spreadsheet inside.')
    case 'page': return t('Este arquivo é uma página da internet sem nenhuma tabela. Talvez o download tenha salvado a tela de entrada do site. Baixe a planilha de novo.', 'This file is a web page without any table. The download may have saved the login screen of the site. Download the spreadsheet again.')
    case 'blank': return t('O arquivo está vazio: tem 0 bytes. O download pode ter parado no meio, ou ele ainda está só na nuvem. Baixe de novo.', 'The file is empty: it has 0 bytes. The download may have stopped halfway, or it is still only in the cloud. Download it again.')
    case 'comma': return t('Neste CSV, a vírgula separa as colunas e também as casas decimais, e por isso 7,5 virou duas células. Abra a planilha original e salve como XLSX, ou como CSV separado por ponto e vírgula.', 'In this CSV, the comma separates the columns and also the decimals, so 7,5 became two cells. Open the original spreadsheet and save it as XLSX, or as CSV separated by semicolons.')
    case 'header': return t('Só há uma linha no arquivo. A primeira linha é o nome das colunas; as respostas começam na segunda, uma pessoa por linha.', 'There is only one row in the file. The first row holds the column names; the answers start in the second, one person per row.')
    case 'password': return t('O arquivo tem senha. Abra-o no Excel, retire a senha e tente de novo.', 'The file has a password. Open it in Excel, remove the password and try again.')
    case 'far': return t('Há uma célula preenchida muito longe dos seus dados, quase no fim da planilha. Apague as linhas e colunas que sobram, salve e tente de novo.', 'There is a filled cell very far from your data, near the end of the sheet. Delete the extra rows and columns, save and try again.')
    case 'empty': return t('O arquivo não tem dados.', 'The file has no data.')
    default: return t('O arquivo está danificado ou incompleto, e não foi possível ler. Se ele abre no programa de origem, salve como CSV ou XLSX e tente de novo.', 'The file is damaged or incomplete and could not be read. If it opens in the original program, save it as CSV or XLSX and try again.')
  }
}
