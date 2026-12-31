import { guessKind, weightColumns } from '../stats/scope.ts'
import { ClipboardPaste, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { recordOpen } from '../audit/record.ts'
import { dataSheet, guessMissingCodes, parseCodes, readFile, toTable, type Sheet, type Table } from '../data/import.ts'
import { casesFrom, readMatrix } from '../data/matrix.ts'
import { tidyNew } from '../data/prepare.ts'
import { asks, inspect, tidy } from '../data/tidy.ts'
import { formatNumber, useT } from '../i18n.ts'
import { uid, type Column, type Dataset } from '../model/types.ts'
import { newProject, useProject } from '../state/project.ts'
import { brief } from '../report/brief.ts'
import { useUi } from '../state/ui.ts'
import { useLook } from '../ui/look.ts'
import { Modal } from '../ui/Modal.tsx'
import { Name } from '../ui/Name.tsx'
import { TidyEditor, useTidying } from './TidyEditor.tsx'

export function Import() {
  const { t } = useT()
  const { project, open, setDataset } = useProject()
  const { set, toast } = useUi()
  const input = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [sheets, setSheets] = useState<Sheet[]>([])
  const [table, setTable] = useState<Table | null>(null)
  const [codes, setCodes] = useState('')
  const work = useTidying(() => [])
  /** Muda a cada tabela lida, para a tela de arrumar recomeçar. */
  const [turn, setTurn] = useState(0)
  const [cases, setCases] = useState('')
  const [kind, setKind] = useState<'correlation' | 'covariance'>('correlation')
  const [sheet, setSheet] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)

  const accept = (tb: Table) => {
    const matrix = readMatrix(tb)
    const absent = guessMissingCodes(tb.columns)
    setTable(tb)
    work.reset(matrix ? [] : inspect(tb.columns, absent, tb.thousands))
    setTurn(turn + 1)
    setCases(String(matrix?.n ?? ''))
    setCodes(absent.join(' '))
  }
  const pick = (all: Sheet[], i: number) => {
    setSheet(i)
    try {
      accept(toTable(all[i].rows, { encoding: 'XLSX', delimiter: '' }))
      setError('')
    } catch {
      setTable(null)
      setError(t('Esta aba está vazia.', 'This sheet is empty.'))
    }
  }
  const load = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError('')
    setTable(null)
    setSheets([])
    setName(file.name.replace(/\.[^.]+$/, ''))
    try {
      const r = await readFile(file)
      if ('sheets' in r) {
        setSheets(r.sheets)
        pick(r.sheets, dataSheet(r.sheets))
      } else accept(r.table)
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      setError(
        code === 'format'
          ? t('Esta versão do formato não é lida aqui. Salve o arquivo como CSV ou XLSX e tente de novo.', 'This version of the format is not supported. Save the file as CSV or XLSX and try again.')
          : code === 'password' ? t('O arquivo tem senha. Abra-o no Excel, retire a senha e tente de novo.', 'The file has a password. Open it in Excel, remove the password and try again.')
          : code === 'far' ? t('Há uma célula preenchida muito longe dos seus dados, quase no fim da planilha. Apague as linhas e colunas que sobram, salve e tente de novo.', 'There is a filled cell very far from your data, near the end of the sheet. Delete the extra rows and columns, save and try again.')
          : code === 'empty'
            ? t('O arquivo não tem dados.', 'The file has no data.')
            : t('Não foi possível ler o arquivo. Se ele abre no programa de origem, salve como CSV ou XLSX e tente de novo.', 'The file could not be read. If it opens in the original program, save it as CSV or XLSX and try again.'),
      )
    }
    setBusy(false)
  }
  const missing = useMemo(() => parseCodes(codes), [codes])
  const replaced = useMemo(() => {
    if (!table || !project?.dataset) return []
    const names = new Set(table.columns.map((c) => c.name))
    return [...new Set(project.models.flatMap((m) => m.constructs.flatMap((c) => c.items)))].filter((i) => !names.has(i))
  }, [table, project])
  const matrix = useMemo(() => (table ? readMatrix(table, kind) : null), [table, kind])
  const size = Number(cases)
  const enough = !matrix || (!matrix.impossible && Number.isInteger(size) && size > matrix.names.length && size <= 20000)
  // Um número que a pessoa declarou como ausente deixa de ser dúvida.
  const findings = useMemo(() => (matrix ? [] : work.findings.map((f) => (f.kind === 'scale' && f.numeric ? { ...f, open: f.open.filter((d) => !missing.includes(Number(d.answer))) } : f))), [work.findings, missing, matrix])
  const columns = useMemo(() => tidy(table?.columns ?? [], findings).columns, [table, findings])
  const waiting = findings.filter(asks).length
  const own = new Set(table?.columns.map((c) => c.name))
  const numeric = columns.filter((c) => c.kind === 'number' && own.has(c.name)).length

  const withNames = table?.columns.filter((c) => c.answers) ?? []
  const named = withNames.length
  const [code, first] = Object.entries(withNames[0]?.answers ?? {})[0] ?? ['', '']
  const example = `${code} = ${first}`
  const declared = (list: NonNullable<Table['absent']>) => list.slice(0, 8).map((x) => `${x.column}: ${x.codes}, ${x.count} ${x.count === 1 ? t('caso', 'case') : t('casos', 'cases')}`).join('; ') + (list.length > 8 ? '…' : '')
  const aside = [
    ...(table?.frame?.above ?? []).filter(Boolean).map((x) => brief(x, 60)),
    ...(table?.frame?.labels ? [t('texto das perguntas, que virou o rótulo das colunas', 'text of the questions, which became the label of the columns')] : []),
    ...(table?.frame?.below ?? []).map((x) => brief(x, 60)),
  ]
  const paste = (text: string) => {
    if (/[\t\n]/.test(text.trim())) void load(new File([text], `${t('Dados colados', 'Pasted data')}.csv`))
    else setError(t('Não há uma tabela copiada. No Excel, selecione as células com o nome das colunas, copie e volte aqui.', 'There is no copied table. In Excel, select the cells with the column names, copy and come back here.'))
  }
  // Colar em qualquer lugar da janela, menos dentro de um campo.
  const latest = useRef({ paste, load })
  useEffect(() => { latest.current = { paste, load } })
  useEffect(() => {
    const on = (e: ClipboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input:not([type=checkbox], [type=radio], [type=file]), textarea')) return
      const text = e.clipboardData?.getData('text/plain') ?? ''
      const file = e.clipboardData?.files[0]
      if (!text && !file) return
      e.preventDefault()
      if (text) latest.current.paste(text)
      else void latest.current.load(file)
    }
    document.addEventListener('paste', on)
    return () => document.removeEventListener('paste', on)
  }, [])

  const confirm = () => {
    if (!table) return
    if (!project) {
      open(newProject(name || t('Meu projeto', 'My project'), t('Modelo 1', 'Model 1')))
      recordOpen('new')
    }
    const base: Dataset = matrix ? { revision: uid('d'), name, rows: size, columns: casesFrom(matrix, size), missingCodes: [], matrix: true } : tidyNew({ revision: uid('d'), name, rows: table.rows, columns: table.columns, missingCodes: missing }, findings)
    if (!matrix && table.frame) base.prepared = [{ id: uid('p'), kind: 'frame', made: [], count: aside.length, from: [], how: aside.join('; ') }, ...(base.prepared ?? [])]
    if (!matrix && table.absent?.length) base.prepared = [{ id: uid('p'), kind: 'absent', made: [], count: table.absent.reduce((s, x) => s + x.count, 0), from: table.absent.map((x) => x.column), how: declared(table.absent) }, ...(base.prepared ?? [])]
    if (!matrix && table.weight && weightColumns(base).includes(table.weight)) base.weight = { column: table.weight, kind: guessKind(base, table.weight) }
    setDataset(base)
    set({ dialog: null, view: 'data', ...(useLook.getState().look === 'rstudio' ? { studio: true } : {}) })
    toast(matrix ? t(`Matriz de ${matrix.names.length} variáveis importada.`, `Matrix of ${matrix.names.length} variables imported.`) : t(`${base.rows} casos e ${base.columns.length} colunas importados.`, `${base.rows} cases and ${base.columns.length} columns imported.`), 'ok')
  }
  const sep: Record<string, string> = { ';': t('ponto e vírgula', 'semicolon'), ',': t('vírgula', 'comma'), '\t': t('tabulação', 'tab'), '|': '|' }
  return (
    <Modal
      wide={table && !matrix ? 'full' : true} title={t('Importar dados', 'Import data')}
      lead={t('Arquivo do Excel, LibreOffice, SPSS, Stata ou CSV, com um caso por linha e um indicador por coluna. Os dados ficam no seu computador.', 'Excel, LibreOffice, SPSS, Stata or CSV file, with one case per row and one indicator per column. The data stay on your computer.')}
      footer={
        <>
          {waiting ? <p className="hint footer-note">{t(`${waiting === 1 ? 'Falta 1 decisão' : `Faltam ${waiting} decisões`}. Dá para importar assim: palavras em dúvida ficam em branco, e números ficam como estão.`, `${waiting === 1 ? '1 decision is' : `${waiting} decisions are`} missing. You can import like this: words in doubt become blank, and numbers stay as they are.`)}</p> : null}
          <button className="button" onClick={() => set({ dialog: null })}>{t('Cancelar', 'Cancel')}</button>
          <button className="button primary" disabled={!table || !enough} onClick={confirm}>{t('Importar', 'Import')}</button>
        </>
      }
    >
      <input ref={input} type="file" hidden accept=".csv,.txt,.tsv,.xlsx,.xlsm,.xls,.ods,.sav,.zsav,.dta" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = '' }} data-testid="data-file" />
      <button
        className={`dropzone ${table ? 'has-file' : ''} ${over ? 'is-over' : ''}`} onClick={() => input.current?.click()} disabled={busy}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void load(e.dataTransfer.files[0]) }}
      >
        <Upload />
        {busy ? t('Lendo…', 'Reading…') : table ? <><b>{name}</b> {t('Escolher outro arquivo', 'Choose another file')}</> : t('Escolha um arquivo ou solte-o aqui', 'Choose a file or drop it here')}
      </button>
      {table ? null : <p className="hint paste-line"><button className="link" onClick={() => {
        const how = t('Copie as células no Excel, volte aqui e aperte Ctrl+V.', 'Copy the cells in Excel, come back here and press Ctrl+V.')
        if (navigator.clipboard?.readText) navigator.clipboard.readText().then(paste, () => toast(how))
        else toast(how)
      }}><ClipboardPaste />{t('Colar direto do Excel', 'Paste directly from Excel')}</button> {t('Copie as células com o nome das colunas e aperte Ctrl+V aqui.', 'Copy the cells with the column names and press Ctrl+V here.')}</p>}
      {error ? <p className="notice error" role="alert">{error}</p> : null}
      {sheets.length > 1 ? (
        <label className="field">{t('Aba da planilha', 'Sheet')}
          <select value={sheet} onChange={(e) => pick(sheets, Number(e.target.value))}>{sheets.map((s, i) => <option key={s.name} value={i}>{s.name}</option>)}</select>
        </label>
      ) : null}
      {table ? (
        <>
          {matrix ? null : <p>
            <b>{table.rows}</b> {t('casos', 'cases')}, <b>{table.columns.length}</b> {t('colunas', 'columns')} ({numeric} {numeric === 1 ? t('numérica', 'numeric') : t('numéricas', 'numeric')}).{' '}
            {table.delimiter ? t(`Separador: ${sep[table.delimiter] ?? table.delimiter}. Codificação: ${table.encoding}.`, `Delimiter: ${sep[table.delimiter] ?? table.delimiter}. Encoding: ${table.encoding}.`) : null}
            {table.decimalComma ? ` ${t('Vírgula decimal reconhecida.', 'Decimal comma recognized.')}` : null}
          </p>}
          {table.absent?.length && !matrix ? <p className="notice">{t(`O arquivo declara códigos de “sem resposta”. Eles ficaram em branco, cada um só na sua coluna: ${declared(table.absent)}.`, `The file declares “no answer” codes. They were left blank, each one only in its own column: ${declared(table.absent)}.`)}</p> : null}
          {named && !matrix ? <p className="notice">{t(`${named === 1 ? 'Uma coluna tem' : `${named} colunas têm`} nome para as respostas, como “${example}”. Os nomes aparecem nas tabelas e nos gráficos.`, `${named === 1 ? 'One column has' : `${named} columns have`} names for the answers, such as “${example}”. The names appear in the tables and charts.`)}</p> : null}
          {table.weight && !matrix ? <p className="notice">{guessKind({ rows: table.rows, columns: table.columns, missingCodes: [], name: '', revision: '' }, table.weight) === 'count'
            ? t(`No SPSS, este arquivo pondera os casos por ${table.weight}. As Outras análises que aceitam peso farão o mesmo. Para mudar: Preparar os dados, Ponderar os casos.`, `In SPSS, this file weights the cases by ${table.weight}. The Other analyses that accept weights will do the same. To change it: Prepare the data, Weight the cases.`)
            : t(`No SPSS, este arquivo pondera os casos por ${table.weight}, um peso com casas decimais. Aqui ele entra como correção da amostra: as médias e as porcentagens saem iguais às do SPSS, e os valores-p, um pouco mais cautelosos. Para a mesma conta do SPSS: Preparar os dados, Ponderar os casos.`, `In SPSS, this file weights the cases by ${table.weight}, a weight with decimals. Here it enters as a sample correction: the means and percentages come out the same as in SPSS, and the p-values, a little more cautious. For the same calculation as SPSS: Prepare the data, Weight the cases.`)}</p> : null}
          {table.generatedHeader ? <p className="notice warning">{t('A primeira linha tem só números, então as colunas foram chamadas de V1, V2… Se havia cabeçalho, confira o arquivo.', 'The first row contains only numbers, so columns were named V1, V2… If there was a header, check the file.')}</p> : null}
          {table.renamed.length ? <p className="notice warning">{t(`Colunas repetidas renomeadas: ${table.renamed.join(', ')}.`, `Repeated columns renamed: ${table.renamed.join(', ')}.`)}</p> : null}
          {table.frame && !matrix ? <p className="notice">{t('Estas linhas não são respostas e ficaram de fora:', 'These rows are not answers and were left out:')} {aside.map((x) => `“${x}”`).join(', ')}. <button className="link" onClick={() => accept(toTable(table.source!.raw, table.source!.meta, true))}>{t('Usar todas as linhas', 'Use all rows')}</button></p> : null}
          {replaced.length ? <p className="notice warning">{t(`Estes indicadores do modelo não estão no arquivo novo: ${replaced.join(', ')}.`, `These model indicators are not in the new file: ${replaced.join(', ')}.`)}</p> : null}
          {findings.length ? <TidyEditor key={turn} work={{ ...work, findings }} columns={table.columns} ready={<Preview columns={columns} rows={table.rows} missing={missing} />} /> : null}
          {!matrix && !numeric ? <p className="notice warning">{t('Nenhuma coluna tem números. Dá para comparar categorias em Outras análises, mas o modelo precisa de respostas em números.', 'No column has numbers. You can compare categories in Other analyses, but the model needs numeric answers.')}</p> : null}
          {matrix ? (
            <>
              <p className={`notice ${matrix.impossible ? 'error' : ''}`} role={matrix.impossible ? 'alert' : undefined}>
                {matrix.impossible
                  ? t('Esta matriz não pode ser usada: algumas correlações não combinam entre si, ou uma variável é a soma de outras. Confira se os valores foram digitados com casas decimais suficientes.', 'This matrix cannot be used: some correlations do not match each other, or a variable is the sum of others. Check whether the values were typed with enough decimals.')
                  : t(`Isto é uma matriz de ${matrix.kind === 'correlation' ? 'correlações' : 'covariâncias'} de ${matrix.names.length} variáveis, e não uma lista de casos. A ferramenta vai criar casos fictícios que reproduzem exatamente essa matriz.`, `This is a ${matrix.kind} matrix of ${matrix.names.length} variables, not a list of cases. The tool will create fictitious cases that reproduce that matrix exactly.`)}
              </p>
              {matrix.unsure ? (
                <label className="field">{t('O que há na diagonal?', 'What is on the diagonal?')}
                  <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
                    <option value="correlation">{t('Raiz da AVE ou alfa: a tabela é de correlações', 'Square root of AVE or alpha: it is a correlation table')}</option>
                    <option value="covariance">{t('Variâncias: a tabela é de covariâncias', 'Variances: it is a covariance table')}</option>
                  </select>
                  <span className="hint">{t('Artigos costumam pôr a raiz da AVE na diagonal das correlações (critério de Fornell-Larcker).', 'Articles usually put the square root of AVE on the diagonal of the correlations (Fornell-Larcker criterion).')}</span>
                </label>
              ) : null}
              {matrix.upper ? <p className="notice">{t('Os números acima da diagonal são diferentes dos de baixo, como quando o artigo traz ali o HTMT. A ferramenta usa os de baixo.', 'The numbers above the diagonal differ from those below, as when the article shows HTMT there. The tool uses the ones below.')}</p> : null}
              <label className="field">{t('Quantos casos tinha o estudo?', 'How many cases did the study have?')}
                <input type="number" min={matrix.names.length + 1} max={20000} value={cases} onChange={(e) => setCases(e.target.value)} />
                <span className="hint">{t(`Está no artigo, como n ou amostra. Precisa passar de ${matrix.names.length}.`, `It is in the article, as n or sample. It must be above ${matrix.names.length}.`)}</span>
              </label>
            </>
          ) : <label className="field">{t('Códigos de valor ausente', 'Missing value codes')}
            <input value={codes} onChange={(e) => setCodes(e.target.value)} placeholder="-99" />
            <span className="hint">{t('Números que significam “sem resposta”, separados por espaço. Células vazias já contam como ausentes.', 'Numbers that mean “no answer”, separated by spaces. Empty cells already count as missing.')}</span>
          </label>}
          {findings.length ? null : <Preview columns={columns} rows={table.rows} missing={matrix ? null : missing} />}
        </>
      ) : null}
    </Modal>
  )
}

/** As primeiras linhas, como vão ficar. Sem `missing`, a tabela é uma matriz, com vazios esperados. */
export function Preview({ columns, rows, missing }: { columns: Column[]; rows: number; missing: number[] | null }) {
  const { lang } = useT()
  return (
    <div className="table-scroll short">
      <table className="data compact">
        <thead><tr>{columns.map((c) => <th key={c.name}><Name text={c.name} /></th>)}</tr></thead>
        <tbody>
          {Array.from({ length: Math.min(6, rows) }, (_, r) => (
            <tr key={r}>
              {columns.map((c) => {
                const v = c.values[r]
                return (
                  <td key={c.name} className={missing && (v === null || (typeof v === 'number' && missing.includes(v))) ? 'is-missing' : ''}>
                    {v === null ? '' : typeof v === 'number' ? formatNumber(v, lang, Number.isInteger(v) ? 0 : 2) : v}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
