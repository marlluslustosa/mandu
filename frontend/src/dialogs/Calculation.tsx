import { useMemo, useRef, useState } from 'react'
import { asName, FormulaError, functions, readDates } from '../data/formula.ts'
import { calculated } from '../data/prepare.ts'
import { formatNumber, useT, type Lang, type T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { valuesOf } from '../stats/columns.ts'

type Way = 'dates' | 'two' | 'one' | 'free'
export interface Sum { text: string; /** Nome sugerido para a coluna. */ name: string }

const twoWays = (t: T): { value: string; label: string }[] => [
  { value: '-', label: t('menos', 'minus') }, { value: '+', label: t('mais', 'plus') }, { value: '/', label: t('dividido por', 'divided by') }, { value: '*', label: t('vezes', 'times') },
]
const oneWays = (t: T): { value: string; label: string; hint: string }[] => [
  { value: 'Z', label: t('Escore z', 'Z score'), hint: t('Zero é a média de todos, e 1 é um desvio-padrão acima dela.', 'Zero is the mean of everyone, and 1 is one standard deviation above it.') },
  { value: 'LN', label: t('Logaritmo natural', 'Natural logarithm'), hint: t('Aproxima valores muito altos, como a renda. Só existe para números maiores que zero.', 'Brings very high values closer, such as income. It only exists for numbers above zero.') },
  { value: 'LOG10', label: t('Logaritmo na base 10', 'Base 10 logarithm'), hint: t('Só existe para números maiores que zero.', 'It only exists for numbers above zero.') },
  { value: t('RAIZ', 'SQRT'), label: t('Raiz quadrada', 'Square root'), hint: t('Não existe para números negativos.', 'It does not exist for negative numbers.') },
  { value: '^2', label: t('Quadrado', 'Square'), hint: '' },
]
const units = (t: T): { value: string; label: string }[] => [
  { value: t('DIAS', 'DAYS'), label: t('dias', 'days') }, { value: t('SEMANAS', 'WEEKS'), label: t('semanas', 'weeks') }, { value: t('MESES', 'MONTHS'), label: t('meses', 'months') },
  { value: t('SEMESTRES', 'SEMESTERS'), label: t('semestres', 'half-years') }, { value: t('ANOS', 'YEARS'), label: t('anos', 'years') },
]

/** Monta a conta por perguntas, ou deixa escrever a fórmula. As duas formas chegam ao mesmo texto. */
export function Calculation({ dataset: d, value, onChange }: { dataset: Dataset; value: Sum; onChange(v: Sum): void }) {
  const { t, lang } = useT()
  const box = useRef<HTMLTextAreaElement>(null)
  const dates = useMemo(() => d.columns.filter((c) => c.kind === 'text' && readDates(valuesOf(d, c), lang)).map((c) => c.name), [d, lang])
  const numbers = d.columns.filter((c) => c.kind === 'number').map((c) => c.name)
  const [way, setWay] = useState<Way>(dates.length > 1 ? 'dates' : numbers.length > 1 ? 'two' : 'free')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [sign, setSign] = useState('-')
  const [f, setF] = useState('Z')
  const [unit, setUnit] = useState(t('DIAS', 'DAYS'))
  /** Refaz o texto quando uma escolha muda. */
  const build = (x: { way?: Way; a?: string; b?: string; sign?: string; f?: string; unit?: string }) => {
    const now = { way, a, b, sign, f, unit, ...x }
    const [p, q] = [now.a && asName(now.a), now.b && asName(now.b)]
    if (now.way === 'free') return onChange(value)
    const text = now.way === 'one' ? (p ? (now.f === '^2' ? `${p}^2` : `${now.f}(${p})`) : '') : !p || !q ? '' : now.way === 'dates' ? `${now.unit}(${p}; ${q})` : `${p} ${now.sign} ${q}`
    const said = now.way === 'dates' ? t(`Tempo em ${units(t).find((u) => u.value === now.unit)!.label}`, `Time in ${units(t).find((u) => u.value === now.unit)!.label}`)
      : now.way === 'one' ? `${now.a} (${now.f === '^2' ? t('quadrado', 'square') : now.f.toLowerCase()})` : `${now.a} ${now.sign} ${now.b}`
    onChange({ text, name: text && said })
  }
  const pick = (label: string, v: string, list: string[], set: (v: string) => void, hint = '') => (
    <label className="field">{label}
      <select value={v} onChange={(e) => set(e.target.value)}>
        <option value="">{t('Escolha a coluna', 'Choose the column')}</option>
        {list.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      {hint ? <span className="hint">{hint}</span> : null}
    </label>
  )
  /** Põe o texto onde está o cursor. */
  const insert = (s: string) => {
    const el = box.current
    const [from, to] = el ? [el.selectionStart, el.selectionEnd] : [value.text.length, value.text.length]
    onChange({ ...value, text: value.text.slice(0, from) + s + value.text.slice(to) })
    setTimeout(() => { el?.focus(); el?.setSelectionRange(from + s.length, from + s.length) }, 0)
  }
  return (
    <>
      <label className="field">{t('O que você quer calcular?', 'What do you want to calculate?')}
        <select value={way} onChange={(e) => { const w = e.target.value as Way; setWay(w); setA(''); setB(''); if (w !== 'free') onChange({ text: '', name: '' }) }}>
          <option value="dates">{t('O tempo entre duas datas', 'The time between two dates')}</option>
          <option value="two">{t('Uma conta com duas colunas', 'A calculation with two columns')}</option>
          <option value="one">{t('Uma mudança em uma coluna: escore z, logaritmo…', 'A change to one column: z score, logarithm…')}</option>
          <option value="free">{t('Escrever a fórmula', 'Write the formula')}</option>
        </select>
      </label>
      {way === 'dates' ? (dates.length > 1 ? (
        <>
          {pick(t('Data de início', 'Start date'), a, dates, (v) => { setA(v); build({ a: v }) })}
          {pick(t('Data de fim', 'End date'), b, dates, (v) => { setB(v); build({ b: v }) })}
          <label className="field">{t('Contar em', 'Count in')}
            <select value={unit} onChange={(e) => { setUnit(e.target.value); build({ unit: e.target.value }) }}>{units(t).map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}</select>
            <span className="hint">{unit === units(t)[0].value ? '' : t('Só os períodos completos contam: 11 meses são 0 anos.', 'Only complete periods count: 11 months are 0 years.')}</span>
          </label>
        </>
      ) : <p className="notice">{t(`${dates.length ? `Só ${dates[0]} tem datas` : 'Nenhuma coluna tem datas'} que eu consiga ler. São aceitas datas como 31/12/2026 e 2026-12-31.`, `${dates.length ? `Only ${dates[0]} has dates` : 'No column has dates'} I can read. Dates such as 12/31/2026 and 2026-12-31 are accepted.`)}</p>) : null}
      {way === 'two' ? (
        <>
          {pick(t('Primeira coluna', 'First column'), a, numbers, (v) => { setA(v); build({ a: v }) })}
          <label className="field">{t('Operação', 'Operation')}
            <select value={sign} onChange={(e) => { setSign(e.target.value); build({ sign: e.target.value }) }}>{twoWays(t).map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          </label>
          {pick(t('Segunda coluna', 'Second column'), b, numbers, (v) => { setB(v); build({ b: v }) })}
        </>
      ) : null}
      {way === 'one' ? (
        <>
          {pick(t('Coluna', 'Column'), a, numbers, (v) => { setA(v); build({ a: v }) })}
          <label className="field">{t('Mudança', 'Change')}
            <select value={f} onChange={(e) => { setF(e.target.value); build({ f: e.target.value }) }}>{oneWays(t).map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            <span className="hint">{oneWays(t).find((s) => s.value === f)?.hint}</span>
          </label>
        </>
      ) : null}
      {way === 'free' ? (
        <>
          <label className="field">{t('Fórmula', 'Formula')}
            <textarea ref={box} className="formula" rows={2} spellCheck={false} autoCapitalize="off" value={value.text} placeholder={t('SE(nota >= 7; 1; 0)', 'IF(grade >= 7; 1; 0)')} onChange={(e) => onChange({ ...value, text: e.target.value })} />
            <span className="hint">{t('Use os nomes das colunas, + − * / ^, comparações e “e”, “ou”. Separe as partes com ponto e vírgula.', 'Use the column names, + − * / ^, comparisons and “and”, “or”. Separate the parts with a semicolon.')}</span>
          </label>
          <span className="pair insert">
            <select aria-label={t('Inserir coluna', 'Insert column')} value="" onChange={(e) => insert(asName(e.target.value))}>
              <option value="">{t('Inserir coluna…', 'Insert column…')}</option>
              {d.columns.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
            <select aria-label={t('Inserir função', 'Insert function')} value="" onChange={(e) => insert(e.target.value)}>
              <option value="">{t('Inserir função…', 'Insert function…')}</option>
              {functions.map((k) => <option key={k.id} value={`${t(...k.names)}(`}>{t(...k.sample)}: {t(...k.does)}</option>)}
            </select>
          </span>
        </>
      ) : value.text ? <p className="notice">{t('Fórmula', 'Formula')}: <code>{value.text}</code></p> : null}
      <Outcome d={d} text={value.text} lang={lang} />
    </>
  )
}

/** O que vai sair, antes de aplicar. */
function Outcome({ d, text, lang }: { d: Dataset; text: string; lang: Lang }) {
  const { t } = useT()
  const r = useMemo(() => (text.trim() ? calculated(d, { text, lang }) : null), [d, text, lang])
  if (!r) return null
  if (r instanceof FormulaError) return <p className="notice warning" aria-live="polite">{r.say(t)}</p>
  const given = r.values.filter((v) => v !== null)
  const say = (v: number | string) => (typeof v === 'number' ? formatNumber(v, lang, Number.isInteger(v) ? 0 : 2) : v)
  const numbers = given.filter((v): v is number => typeof v === 'number')
  const [low, high] = [numbers.reduce((a, b) => Math.min(a, b), Infinity), numbers.reduce((a, b) => Math.max(a, b), -Infinity)]
  const blank = r.values.length - given.length
  const negative = /^\s*(DIAS|SEMANAS|MESES|SEMESTRES|ANOS|DAYS|WEEKS|MONTHS|SEMESTERS|YEARS)\(/i.test(text) ? numbers.filter((v) => v < 0).length : 0
  return (
    <div className="notice" aria-live="polite">
      <p>{t(`Primeiros resultados: ${given.slice(0, 5).map(say).join('; ')}${given.length > 5 ? '…' : '.'}`, `First results: ${given.slice(0, 5).map(say).join('; ')}${given.length > 5 ? '…' : '.'}`)}{numbers.length ? ` ${t(`Vão de ${say(low)} a ${say(high)}.`, `They go from ${say(low)} to ${say(high)}.`)}` : ''}</p>
      {blank ? <p>{t(`${blank} de ${r.values.length} ${blank === 1 ? 'fica' : 'ficam'} em branco${r.lost ? `, ${r.lost} porque a conta não existe para o valor, como dividir por zero` : ''}.`, `${blank} of ${r.values.length} ${blank === 1 ? 'stays' : 'stay'} blank${r.lost ? `, ${r.lost} because the calculation does not exist for the value, such as dividing by zero` : ''}.`)}</p> : null}
      {r.unread ? <p>{t(`${r.unread} ${r.unread === 1 ? 'célula não é uma data' : 'células não são datas'}.`, `${r.unread} ${r.unread === 1 ? 'cell is not a date' : 'cells are not dates'}.`)}</p> : null}
      {negative ? <p>{t(`Em ${negative}, a data de fim vem antes da de início. Confira os dados ou troque a ordem.`, `In ${negative}, the end date comes before the start date. Check the data or swap the order.`)}</p> : null}
    </div>
  )
}
