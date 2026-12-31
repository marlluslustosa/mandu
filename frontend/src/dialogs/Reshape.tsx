import { Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { readFile, toTable, dataSheet, type Sheet, type Table } from '../data/import.ts'
import { appendData, joinData, keys, matching, repeatedColumns, seriesIn, toLong, toWide, type Part, type Shaped } from '../data/reshape.ts'
import { useT } from '../i18n.ts'
import { useProject } from '../state/project.ts'
import { useUi } from '../state/ui.ts'
import { Modal } from '../ui/Modal.tsx'
import { Checks } from './DataAnalysis.tsx'
import { Preview } from './Import.tsx'

/** Rodapé, prévia e aviso comuns: a tabela nova só entra quando a pessoa confere. */
function Shape({ title, lead, result, say, children }: { title: string; lead: string; result: Shaped | null; say: string; children: React.ReactNode }) {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const toast = useUi((s) => s.toast)
  const project = useProject((s) => s.project!)
  const lost = useMemo(() => {
    if (!result) return []
    const now = new Set(result.dataset.columns.map((c) => c.name))
    return [...new Set(project.models.flatMap((m) => m.constructs.flatMap((c) => c.items)))].filter((x) => !now.has(x))
  }, [result, project])
  const apply = () => {
    if (!result) return
    useProject.getState().setDataset(result.dataset)
    set({ dialog: null, view: 'data' })
    toast(t(`Tabela nova: ${result.dataset.rows} linhas e ${result.dataset.columns.length} colunas. Ctrl+Z volta à anterior.`, `New table: ${result.dataset.rows} rows and ${result.dataset.columns.length} columns. Ctrl+Z goes back to the previous one.`), 'ok')
  }
  return (
    <Modal
      wide title={title} lead={lead}
      footer={
        <>
          <button className="button" onClick={() => set({ dialog: { id: 'prepare' } })}>{t('Voltar', 'Back')}</button>
          <button className="button primary" disabled={!result} onClick={apply}>{t('Aplicar', 'Apply')}</button>
        </>
      }
    >
      <div className="fields">
        {children}
        {say ? <p className="notice" aria-live="polite">{say}</p> : null}
        {result ? (
          <>
            {lost.length ? <p className="notice warning">{t(`O modelo usa colunas que deixam de existir: ${lost.slice(0, 8).join(', ')}${lost.length > 8 ? '…' : ''}.`, `The model uses columns that will no longer exist: ${lost.slice(0, 8).join(', ')}${lost.length > 8 ? '…' : ''}.`)}</p> : null}
            <b>{t(`Como vai ficar: ${result.dataset.rows} linhas e ${result.dataset.columns.length} colunas`, `How it will look: ${result.dataset.rows} rows and ${result.dataset.columns.length} columns`)}</b>
            <Preview columns={result.dataset.columns} rows={result.dataset.rows} missing={null} />
          </>
        ) : null}
      </div>
    </Modal>
  )
}

/** Junta um segundo arquivo: mais colunas das mesmas pessoas, ou mais pessoas. */
export function Join() {
  const { t } = useT()
  const d = useProject((s) => s.project!.dataset!)
  const [part, setPart] = useState<Part | null>(null)
  const [sheets, setSheets] = useState<{ name: string; all: Sheet[]; at: number } | null>(null)
  const [kind, setKind] = useState<'join' | 'append'>('join')
  const [on, setOn] = useState<[string, string]>(['', ''])
  const [stay, setStay] = useState<'first' | 'both' | 'all'>('first')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const take = (name: string, table: Table) => {
    const p = { name, columns: table.columns, rows: table.rows }
    const found = keys(d, p)[0]
    const same = p.columns.filter((c) => d.columns.some((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase())).length
    setPart(p)
    setOn(found ?? ['', ''])
    // As mesmas perguntas e nenhuma pessoa em comum: o segundo arquivo traz mais respostas.
    setKind(!found && same > p.columns.length / 2 ? 'append' : 'join')
  }
  const load = async (file?: File) => {
    if (!file) return
    setError('')
    const name = file.name.replace(/\.[^.]+$/, '')
    try {
      const r = await readFile(file)
      if ('table' in r) { setSheets(null); return take(name, r.table) }
      const i = dataSheet(r.sheets)
      setSheets({ name, all: r.sheets, at: i })
      take(name, toTable(r.sheets[i].rows, { encoding: 'XLSX', delimiter: '' }))
    } catch {
      setPart(null)
      setError(t('Não foi possível ler o arquivo. Salve-o como CSV ou XLSX e tente de novo.', 'The file could not be read. Save it as CSV or XLSX and try again.'))
    }
  }
  const ready = !!part && !!on[0] && !!on[1]
  const m = useMemo(() => (part && on[0] && on[1] ? matching(d, part, on) : null), [d, part, on])
  const result = useMemo(() => (!part ? null : kind === 'append' ? appendData(d, part) : ready ? joinData(d, part, on, stay) : null), [d, part, kind, ready, on, stay])
  const say = !part ? ''
    : kind === 'append' ? (result === 'none' ? t('Os dois arquivos não têm nenhuma coluna com o mesmo nome.', 'The two files have no column with the same name.') : t(`As ${part.rows} linhas de ${part.name} entram embaixo das ${d.rows} atuais. Só as colunas com o mesmo nome se juntam; as outras ficam em branco onde faltam.`, `The ${part.rows} rows of ${part.name} go below the current ${d.rows}. Only columns with the same name are joined; the others stay blank where they are missing.`))
      : !ready ? t('Escolha a coluna que identifica cada pessoa em cada arquivo, como a matrícula.', 'Choose the column that identifies each person in each file, such as the student ID.')
        : result === 'none' ? t('Nenhum valor dessas colunas aparece nos dois arquivos. Confira se são a mesma identificação.', 'No value of these columns appears in both files. Check whether they are the same identification.')
          : result === 'repeated' ? t('A mesma identificação aparece várias vezes nos dois arquivos, e não dá para saber que linha combina com qual. Em um deles, passe antes para uma linha por pessoa.', 'The same identification appears several times in both files, and it is not possible to know which row matches which. In one of them, change first to one row per person.')
            : [t(`${m!.both} estão nos dois arquivos; ${m!.onlyFirst} só nos dados atuais; ${m!.onlySecond} só em ${part.name}.`, `${m!.both} are in both files; ${m!.onlyFirst} only in the current data; ${m!.onlySecond} only in ${part.name}.`), m!.repeatedSecond ? t(`Em ${part.name}, ${m!.repeatedSecond} aparecem mais de uma vez: as linhas deles se repetem para receber cada uma.`, `In ${part.name}, ${m!.repeatedSecond} appear more than once: their rows are repeated to receive each one.`) : ''].filter(Boolean).join(' ')
  const pick = (label: string, i: 0 | 1, columns: string[]) => (
    <label className="field">{label}
      <select value={on[i]} onChange={(e) => setOn(i ? [on[0], e.target.value] : [e.target.value, on[1]])}>
        <option value="">{t('Escolha a coluna', 'Choose the column')}</option>
        {columns.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
  )
  return (
    <Shape title={t('Juntar outro arquivo', 'Join another file')} lead={t('Os dados que estão abertos recebem o que está no segundo arquivo.', 'The open data receive what is in the second file.')} result={result && typeof result === 'object' ? result : null} say={say}>
      <input ref={input} type="file" hidden accept=".csv,.txt,.tsv,.xlsx,.xlsm,.xls,.ods,.sav,.zsav,.dta" data-testid="second-file" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = '' }} />
      <button className={`dropzone ${part ? 'has-file' : ''}`} onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void load(e.dataTransfer.files[0]) }}>
        <Upload />{part ? <><b>{part.name}</b> {t('Escolher outro arquivo', 'Choose another file')}</> : t('Escolha o segundo arquivo ou solte-o aqui', 'Choose the second file or drop it here')}
      </button>
      {error ? <p className="notice error" role="alert">{error}</p> : null}
      {sheets && sheets.all.length > 1 ? (
        <label className="field">{t('Aba da planilha', 'Sheet')}
          <select value={sheets.at} onChange={(e) => { const i = Number(e.target.value); setSheets({ ...sheets, at: i }); try { setError(''); take(sheets.name, toTable(sheets.all[i].rows, { encoding: 'XLSX', delimiter: '' })) } catch { setPart(null); setError(t('Esta aba está vazia.', 'This sheet is empty.')) } }}>
            {sheets.all.map((s, i) => <option key={s.name} value={i}>{s.name}</option>)}
          </select>
        </label>
      ) : null}
      {part ? (
        <label className="field">{t('O que o segundo arquivo traz', 'What the second file brings')}
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="join">{t('Mais colunas sobre as mesmas pessoas', 'More columns about the same people')}</option>
            <option value="append">{t('Mais pessoas, com as mesmas perguntas', 'More people, with the same questions')}</option>
          </select>
        </label>
      ) : null}
      {part && kind === 'join' ? (
        <>
          {pick(t('Quem é quem, nos dados atuais', 'Who is who, in the current data'), 0, d.columns.map((c) => c.name))}
          {pick(t(`Quem é quem, em ${part.name}`, `Who is who, in ${part.name}`), 1, part.columns.map((c) => c.name))}
          {m && (m.onlyFirst || m.onlySecond) ? (
            <label className="field">{t('Quem fica', 'Who stays')}
              <select value={stay} onChange={(e) => setStay(e.target.value as typeof stay)}>
                <option value="first">{t('Todos os dados atuais, com vazio onde faltar', 'All the current data, blank where missing')}</option>
                <option value="both">{t('Só quem está nos dois', 'Only those in both')}</option>
                <option value="all">{t('Todos, dos dois arquivos', 'Everyone, from both files')}</option>
              </select>
            </label>
          ) : null}
        </>
      ) : null}
    </Shape>
  )
}

/** De uma linha por pessoa para uma por momento, e o contrário. */
export function Reshape() {
  const { t } = useT()
  const d = useProject((s) => s.project!.dataset!)
  const repeated = useMemo(() => {
    // Uma identificação que se repete indica que cada linha já é um momento.
    const c = d.columns.find((x) => { const v = x.values.filter((y) => y !== null); const k = new Set(v).size; return /^(id|caso|case|matr|aluno|pessoa|person|student|suj|subj|respond)/i.test(x.name) && k >= 3 && k < d.rows * 0.75 && v.length === d.rows })
    return c?.name
  }, [d])
  const guess = useMemo(() => repeatedColumns(d), [d])
  const [to, setTo] = useState<'long' | 'wide'>(repeated ? 'wide' : 'long')
  const [chosen, setChosen] = useState<string[]>(() => (seriesIn(guess) ? guess : []))
  const [value, setValue] = useState('')
  const [id, setId] = useState(repeated ?? '')
  const [moment, setMoment] = useState(() => d.columns.find((c) => /^(momento|onda|tempo|semestre|ano|m[êe]s|wave|time|year|month|semester|moment)/i.test(c.name))?.name ?? '')
  const found = seriesIn(chosen)
  const result = useMemo(() => (to === 'long' ? toLong(d, chosen, { value: value.trim() || t('valor', 'value'), moment: t('momento', 'moment'), id: t('caso', 'case') }) : id && id !== moment ? toWide(d, id, moment || undefined) : null), [d, to, chosen, value, id, moment, t])
  const say = to === 'long'
    ? found ? t(`${found.series.map((s) => `${s.name}: ${s.columns.join(', ')}`).join('. ')}. O momento vem do número no nome.`, `${found.series.map((s) => `${s.name}: ${s.columns.join(', ')}`).join('. ')}. The moment comes from the number in the name.`)
      : chosen.length > 1 ? t('Estas colunas viram uma só, e o nome de cada uma diz o momento.', 'These columns become a single one, and the name of each one tells the moment.') : t('Marque as colunas da mesma pergunta em momentos diferentes, como nota_1, nota_2 e nota_3.', 'Check the columns of the same question at different moments, such as grade_1, grade_2 and grade_3.')
    : result === null ? t('Escolha a coluna que diz de quem é cada linha.', 'Choose the column that tells whose row it is.')
      : result === 'none' ? t('Cada pessoa já aparece em uma linha só, ou nada muda de um momento para outro.', 'Each person already appears in a single row, or nothing changes from one moment to another.')
        : result === 'many' ? t('Há momentos demais para virar colunas: mais de 60.', 'There are too many moments to become columns: more than 60.')
          : 'repeated' in result ? t(`${result.repeated} linhas repetem a mesma pessoa no mesmo momento. Corrija-as antes, ou escolha outra coluna de momento.`, `${result.repeated} rows repeat the same person at the same moment. Fix them first, or choose another moment column.`)
            : [t('O que não muda para a mesma pessoa continua em uma coluna só.', 'What does not change for the same person stays in a single column.'), d.excluded ? t('Os casos que estão fora do cálculo não entram.', 'The cases that are out of the calculation do not enter.') : ''].filter(Boolean).join(' ')
  const pick = (label: string, now: string, change: (v: string) => void, none: string) => (
    <label className="field">{label}
      <select value={now} onChange={(e) => change(e.target.value)}><option value="">{none}</option>{d.columns.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}</select>
    </label>
  )
  return (
    <Shape title={t('Mudar o formato da tabela', 'Change the table format')} lead={t('Algumas análises pedem uma linha por pessoa; outras, uma linha para cada momento.', 'Some analyses ask for one row per person; others, one row for each moment.')} result={result && typeof result === 'object' && 'dataset' in result ? result : null} say={say}>
      <label className="field">{t('Como a tabela deve ficar', 'How the table should be')}
        <select value={to} onChange={(e) => setTo(e.target.value as typeof to)}>
          <option value="long">{t('Uma linha por momento (formato longo)', 'One row per moment (long format)')}</option>
          <option value="wide">{t('Uma linha por pessoa (formato largo)', 'One row per person (wide format)')}</option>
        </select>
        <span className="hint">{to === 'long' ? t('Serve para o modelo multinível.', 'It suits the multilevel model.') : t('Serve para comparar antes e depois, curva de crescimento e painel.', 'It suits comparing before and after, growth curve and panel.')}</span>
      </label>
      {to === 'long' ? (
        <>
          <Checks role={{ key: 'c', label: t('Colunas que se repetem no tempo', 'Columns that repeat over time'), hint: '', kind: 'any', min: 2, max: 500 }} columns={d.columns.map((c) => c.name)} chosen={chosen} onChange={setChosen} />
          {chosen.length > 1 && !found ? <label className="field">{t('Nome da nova coluna', 'Name of the new column')}<input value={value} placeholder={t('valor', 'value')} onChange={(e) => setValue(e.target.value)} /></label> : null}
        </>
      ) : (
        <>
          {pick(t('De quem é cada linha', 'Whose row it is'), id, setId, t('Escolha a coluna', 'Choose the column'))}
          {pick(t('Qual é o momento', 'Which moment it is'), moment, setMoment, t('Pela ordem das linhas', 'By the order of the rows'))}
        </>
      )}
    </Shape>
  )
}
