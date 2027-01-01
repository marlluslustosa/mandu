import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, Lightbulb, Table2, Undo2, X } from 'lucide-react'
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import type { Doubt } from '../data/scales.ts'
import {
  addPoint, answersIn, asks, detach, keepAnswer, middleOf, moveAnswer, removePoint, shiftPoint, toScale, valuesIn,
  type CategoryFinding, type CodesFinding, type Finding, type ManyFinding, type MergedFinding, type NumberFinding, type OddFinding, type OutFinding, type RepeatedFinding, type ScaleFinding, type ThousandFinding, type Why,
} from '../data/tidy.ts'
import { parseNumber } from '../data/import.ts'
import { formatNumber, useT, type T } from '../i18n.ts'
import type { Column } from '../model/types.ts'
import { brief, LONG_NAME } from '../report/brief.ts'

export interface Tidying { findings: Finding[]; change: (next: Finding[]) => void; undo?: () => void; reset: (all: Finding[]) => void }
/** Os achados e as decisões da pessoa, com volta atrás. */
export function useTidying(first: () => Finding[]): Tidying {
  const [past, setPast] = useState<Finding[][]>(() => [first()])
  return {
    findings: past.at(-1)!,
    change: (next) => setPast([...past, next]),
    ...(past.length > 1 ? { undo: () => setPast(past.slice(0, -1)) } : {}),
    reset: (all) => setPast([all]),
  }
}

const amount = (n: number, lang: 'pt' | 'en') => n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { maximumFractionDigits: 3 })
const quote = (s: string) => `“${brief(s, 60)}”`
const names = (columns: string[], t: T) => (columns.length === 1 ? brief(columns[0], LONG_NAME) : t(`${columns.length} colunas`, `${columns.length} columns`))
/** O aviso aparece mesmo com a janela rolada. */
const reveal = (e: HTMLElement | null) => e?.scrollIntoView({ block: 'nearest' })
/** Nome curto do grupo, para a lista. */
const group = (columns: string[], t: T) => (columns.length === 1 ? brief(columns[0], LONG_NAME) : t(`${brief(columns[0], 40)} e mais ${columns.length - 1}`, `${brief(columns[0], 40)} and ${columns.length - 1} more`))
const points = (f: ScaleFinding) => f.slots.length
const TAG: Record<string, [string, string]> = { ordinal: ['Ordinal', 'Ordinal'], category: ['Categoria', 'Category'], number: ['Número', 'Number'], many: ['Várias respostas', 'Several answers'], out: ['Fora das análises', 'Out of the analyses'], text: ['Texto livre', 'Free text'], constant: ['Resposta única', 'Single answer'], rows: ['Linhas', 'Rows'] }
const tagOf = (f: Finding): keyof typeof TAG =>
  f.kind === 'scale' ? (f.as === 'words' ? 'category' : 'ordinal') : f.kind === 'metric' || f.kind === 'thousand' || f.kind === 'odd' ? 'number' : f.kind === 'merged' || (f.kind === 'codes' && f.on !== false) ? 'category' : f.kind === 'codes' ? 'number' : f.kind === 'number' ? (f.on ? 'number' : 'text')
  : f.kind === 'repeated' ? 'rows' : f.kind === 'out' && f.keep.length === f.columns.length ? 'text' : f.kind

function headline(f: Finding, t: T): [string, string] {
  switch (f.kind) {
    case 'scale': return [group(f.columns, t), f.open.length ? t(`${f.open.length === 1 ? '1 resposta não combina' : `${f.open.length} respostas não combinam`} com a escala`, `${f.open.length === 1 ? '1 answer does' : `${f.open.length} answers do`} not match the scale`) : f.numeric ? t(`Escala de ${f.start} a ${f.start + points(f) - 1}`, `Scale from ${f.start} to ${f.start + points(f) - 1}`) : f.as === 'words' ? t(`${points(f)} respostas em ordem`, `${points(f)} answers in order`) : t(`Escala de ${points(f)} pontos`, `${points(f)}-point scale`)]
    case 'number': return [group(f.columns, t), f.on && f.open.length ? t(`${f.open.length === 1 ? '1 resposta não foi lida' : `${f.open.length} respostas não foram lidas`} como número`, `${f.open.length === 1 ? '1 answer was' : `${f.open.length} answers were`} not read as a number`) : f.sample && f.on ? t(`${quote(f.sample[0])} vira ${amount(f.sample[1], 'pt')}`, `${quote(f.sample[0])} becomes ${f.sample[1]}`) : t('Números com texto no meio', 'Numbers mixed with text')]
    case 'thousand': return [group(f.columns, t), t('O ponto é de milhar ou decimal?', 'Is the dot for thousands or decimals?')]
    case 'category': return [group(f.columns, t), f.open.length ? t('Respostas quase iguais', 'Almost equal answers') : t(`${Object.keys(f.counts).filter((a) => !(a in f.map)).length} respostas, sem ordem entre elas`, `${Object.keys(f.counts).filter((a) => !(a in f.map)).length} answers, with no order among them`)]
    case 'odd': return [group(f.columns, t), f.open.length ? t(`${f.open.length === 1 ? 'Um valor parece' : `${f.open.length} valores parecem`} erro de digitação`, `${f.open.length === 1 ? 'One value looks' : `${f.open.length} values look`} like a typing error`) : t('Valores conferidos', 'Values checked')]
    case 'codes': return [group(f.columns, t), asks(f) ? t('O que quer dizer cada número?', 'What does each number mean?') : f.on === false ? '' : Object.entries(f.names).slice(0, 3).map(([a, x]) => `${a} = ${brief(x, 20)}`).join(', ')]
    case 'merged': return [group(f.columns, t), t('Só a primeira linha de cada grupo tem o nome', 'Only the first row of each group has the name')]
    case 'many': return [group(f.columns, t), t(`Quem respondeu podia marcar várias de ${f.options.length} opções`, `People could check several of ${f.options.length} options`)]
    case 'out': return [f.columns.length === 1 ? group(f.columns, t) : t('Dados pessoais e de envio', 'Personal and submission data'), f.columns.map((c) => brief(c, 24)).slice(0, 3).join(', ')]
    case 'repeated': return [t('Respostas repetidas', 'Repeated answers'), t(`${f.rows.length} ${f.rows.length === 1 ? 'linha' : 'linhas'}`, `${f.rows.length} ${f.rows.length === 1 ? 'row' : 'rows'}`)]
    default: return [group(f.columns, t), f.columns.length > 1 ? f.columns.map((c) => brief(c, 24)).slice(0, 3).join(', ') : '']
  }
}

/** Lista do que foi reconhecido, à esquerda, e o que se pode mudar, à direita. */
export function TidyEditor({ work, columns, ready }: { work: Tidying; columns: Column[]; /** A tabela como vai ficar. */ ready?: ReactNode }) {
  const { t } = useT()
  const { findings, change, undo } = work
  const [chosen, setChosen] = useState<string | null>(null)
  const asking = findings.filter(asks)
  // Quem acabou de decidir continua vendo o que decidiu; só a abertura escolhe por ele.
  const [first] = useState(() => asking[0]?.id ?? (ready ? 'ready' : findings[0]?.id))
  const at = chosen ?? first
  // Escolhido embaixo na lista, o começo do que se vai mudar pode estar fora da vista.
  const top = useRef<HTMLElement>(null)
  useEffect(() => { if (chosen) top.current?.firstElementChild?.scrollIntoView({ block: window.innerWidth < 700 ? 'start' : 'nearest' }) }, [chosen])
  const now = findings.find((f) => f.id === at)
  const put = (f: Finding) => change(findings.map((x) => (x.id === f.id ? f : x)))
  const next = asking.find((f) => f.id !== at)
  const item = (f: Finding) => {
    const [name, about] = headline(f, t)
    return (
      <li key={f.id}><button aria-current={f.id === at} className={asks(f) ? 'asks' : ''} onClick={() => setChosen(f.id)}>
        {asks(f) ? <CircleAlert /> : <CircleCheck />}<span><b>{name}</b>{about ? <small>{about}</small> : null}<em>{t(...TAG[tagOf(f)])}</em></span>
      </button></li>
    )
  }
  return (
    <div className="tidy">
      <nav aria-label={t('O que foi reconhecido', 'What was recognized')}>
        {ready ? <ul><li><button aria-current={at === 'ready' || !now} onClick={() => setChosen('ready')}><Table2 /><span><b>{t('Como a tabela vai ficar', 'How the table will look')}</b></span></button></li></ul> : null}
        {asking.length ? <><h3>{t(`Precisa de você (${asking.length})`, `Needs you (${asking.length})`)}</h3><ul>{asking.map(item)}</ul></> : null}
        {findings.length > asking.length ? <><h3>{t(`Já entendido, confira se quiser (${findings.length - asking.length})`, `Already understood, check if you like (${findings.length - asking.length})`)}</h3><ul>{findings.filter((f) => !asks(f)).map(item)}</ul></> : null}
      </nav>
      <section ref={top}>
        {now ? <Editor key={now.id} f={now} put={put} columns={columns} split={(c) => change(detach(findings, now as ScaleFinding, c, columns))} /> : ready}
        <p className="tidy-steps">
          {undo ? <button className="link" onClick={undo}><Undo2 />{t('Desfazer a última mudança', 'Undo the last change')}</button> : null}
          {now && !asks(now) && next ? <button className="button" onClick={() => setChosen(next.id)}>{t('Próxima decisão', 'Next decision')}<ArrowRight /></button> : null}
        </p>
      </section>
    </div>
  )
}

function Editor({ f, put, columns, split }: { f: Finding; put: (f: Finding) => void; columns: Column[]; split: (column: string) => void }) {
  const { t } = useT()
  switch (f.kind) {
    case 'scale': return <Scale f={f} put={put} columns={columns} split={split} />
    case 'number': return <Numbers f={f} put={put} columns={columns} />
    case 'odd': return <Odd f={f} put={put} />
    case 'codes': return <Codes f={f} put={put} />
    case 'merged': return <Merged f={f} put={put} />
    case 'thousand': return <Thousands f={f} put={put} />
    case 'category': return <Categories f={f} put={put} />
    case 'many': return <Many f={f} put={put} />
    case 'out': return <Out f={f} put={put} />
    case 'repeated': return <Repeated f={f} put={put} />
    case 'metric': return <Plain f={f} title={t('Números', 'Numbers')} use={t('Médias, correlação, regressão e comparação entre grupos.', 'Means, correlation, regression and comparison between groups.')} />
    case 'text': return <Plain f={f} title={t('Texto livre', 'Free text')} use={t('Cada pessoa escreveu uma coisa. Fica guardado na tabela, mas não entra em contas.', 'Each person wrote something different. It stays in the table, but does not enter calculations.')} />
    case 'constant': return <Plain f={f} title={t('Todos deram a mesma resposta', 'Everyone gave the same answer')} use={t('Sem diferença entre as pessoas, não há o que analisar aqui. Colunas vazias também entram neste grupo.', 'With no difference between people, there is nothing to analyze here. Empty columns are also in this group.')} />
  }
}

const Plain = ({ f, title, use }: { f: Finding; title: string; use: string }) => (
  <><h3>{title}</h3><p>{use}</p><ul className="chips">{f.columns.map((c) => <li key={c}>{brief(c, LONG_NAME)}</li>)}</ul></>
)
/** Por que mexer e o que passa a dar para fazer. */
const Lesson = ({ why, gives }: { why: string; gives: string }) => {
  const { t } = useT()
  return <div className="lesson"><p><b><Lightbulb />{t('Por quê?', 'Why?')}</b>{why}</p><p><b>{t('Para que serve depois', 'What it is good for later')}</b>{gives}</p></div>
}
function Sample({ rows }: { rows: [string, string, string][] }) {
  const { t } = useT()
  return rows.length ? (
    <table className="tidy-sample"><thead><tr><th>{t('Coluna', 'Column')}</th><th>{t('Veio assim', 'Came like this')}</th><th>{t('Fica assim', 'Becomes')}</th></tr></thead>
      <tbody>{rows.map(([c, a, b], i) => <tr key={i}><td>{brief(c, LONG_NAME)}</td><td>{brief(a, 60)}</td><td>{b === '' ? <i>{t('em branco', 'blank')}</i> : brief(b, 60)}</td></tr>)}</tbody></table>
  ) : null
}

const times = (n: number, t: T) => t(`${amount(n, 'pt')} ${n === 1 ? 'resposta' : 'respostas'}`, `${amount(n, 'en')} ${n === 1 ? 'answer' : 'answers'}`)

function Scale({ f, put, columns, split }: { f: ScaleFinding; put: (f: Finding) => void; columns: Column[]; split: (column: string) => void }) {
  const { t } = useT()
  const [held, setHeld] = useState<string | null>(null)
  const [leaving, setLeaving] = useState<number | null>(null)
  const words = f.as === 'words'
  const map = valuesIn(f)
  const used = (s: string[]) => s.filter((a) => f.counts[a])
  const total = answersIn(f.counts, Object.keys(f.counts).filter((a) => !f.first?.blank.includes(a)))
  const middle = middleOf(f)
  const move = (answer: string, to: number | null) => { put(moveAnswer(f, answer, to)); setHeld(null) }
  const take = (at: number) => { put(removePoint(f, at)); setLeaving(null); setHeld(null) }
  const drop = (to: number | null) => ({
    onDragOver: (e: DragEvent) => { if (held !== null) e.preventDefault() },
    onDrop: (e: DragEvent) => { e.preventDefault(); if (held !== null) move(held, to) },
  })
  const card = (a: string) => (
    <button key={a} className="answer" draggable aria-pressed={held === a} onClick={() => setHeld(held === a ? null : a)} onDragStart={(e) => { e.dataTransfer.setData('text/plain', a); setHeld(a) }} onDragEnd={() => setHeld(null)}>
      {brief(a, 60)}<small>{times(f.counts[a] ?? 0, t)}</small>
    </button>
  )
  const lost = leaving === null ? 0 : answersIn(f.counts, f.slots[leaving])
  const gone = answersIn(f.counts, f.removed)
  const changed = f.first && JSON.stringify([f.slots, f.blank, f.as, f.open, f.start]) !== JSON.stringify([f.first.slots, f.first.blank, f.first.as, f.first.open, f.first.start])
  const sample = f.columns.slice(0, 40).flatMap((n): [string, string, string][] => {
    const c = columns.find((x) => x.name === n)
    const v = (c?.values as (string | number | null)[] | undefined)?.find((x) => x !== null && (!f.numeric || map.get(String(x)) !== x))
    return v === undefined || v === null ? [] : [[n, String(v), String(map.get(String(v)) ?? '')]]
  }).slice(0, 3)
  return (
    <>
      <h3>{words ? t(`Respostas com ordem em ${names(f.columns, t)}`, `Answers with an order in ${names(f.columns, t)}`) : t(`Reconheci uma escala de ${points(f)} pontos em ${names(f.columns, t)}`, `I recognized a ${points(f)}-point scale in ${names(f.columns, t)}`)}</h3>
      {f.numeric ? null : (
        <fieldset className="segmented"><legend className="sr-only">{t('Guardar como', 'Keep as')}</legend>
          <label><input type="radio" checked={!words} onChange={() => put({ ...f, as: 'numbers' })} />{t('Números em ordem', 'Numbers in order')}</label>
          <label><input type="radio" checked={words} onChange={() => put({ ...f, as: 'words' })} />{t('Palavras, como categorias', 'Words, as categories')}</label>
        </fieldset>
      )}
      {f.open.length && !words ? (
        <div className="doubts"><b>{t('Isto não combina com a escala', 'This does not match the scale')}</b>
          {f.open.map((d) => <ScaleDoubt key={d.answer} d={d} f={f} move={move} keep={() => put(keepAnswer(f, d.answer))} />)}
        </div>
      ) : null}
      <p className="hint">{words ? t('Assim as respostas servem para comparar grupos. Em números, servem também para correlação.', 'Like this, the answers are for comparing groups. As numbers, they also work for correlation.') : t('Confira a ordem. Para mudar, arraste a resposta para outro número, ou clique nela e escolha.', 'Check the order. To change it, drag the answer to another number, or click it and choose.')}</p>
      {words ? <ol className="chips">{f.slots.map((s, i) => <li key={i}>{s.map((a) => brief(a, 60)).join(', ')}</li>)}</ol> : (
        <>
          <ol className="points">
            {f.slots.map((s, i) => (
              <li key={i} className={held !== null ? 'open' : ''} {...drop(i)}>
                <strong>{f.start + i}</strong>
                {used(s).map(card)}
                {used(s).length ? null : <span className="hint">{t('Ninguém marcou. O questionário tinha este ponto?', 'Nobody checked it. Did the questionnaire have this point?')}</span>}
                <span className="point-tools">
                  {!f.loose ? null : <button className="tool icon" disabled={i === 0} aria-label={t(`Passar o ponto ${f.start + i} para antes`, `Move point ${f.start + i} earlier`)} onClick={() => put(shiftPoint(f, i, -1))}><ArrowLeft /></button>}
                  <button className="link" disabled={points(f) < 3} aria-label={t(`Tirar o ponto ${f.start + i}`, `Remove point ${f.start + i}`)} onClick={() => (used(s).length ? setLeaving(i) : take(i))}>{t('Tirar este ponto', 'Remove this point')}</button>
                  {!f.loose ? null : <button className="tool icon" disabled={i === points(f) - 1} aria-label={t(`Passar o ponto ${f.start + i} para depois`, `Move point ${f.start + i} later`)} onClick={() => put(shiftPoint(f, i, 1))}><ArrowRight /></button>}
                </span>
              </li>
            ))}
          </ol>
          {held !== null ? (
            <div className="moving"><span>{t(`Passar ${quote(held)} para:`, `Move ${quote(held)} to:`)}</span>
              {f.slots.map((_, i) => <button key={i} className="button" onClick={() => move(held, i)}>{f.start + i}</button>)}
              <button className="button" onClick={() => move(held, null)}>{t('Em branco', 'Blank')}</button>
              <button className="tool icon" aria-label={t('Cancelar', 'Cancel')} onClick={() => setHeld(null)}><X /></button>
            </div>
          ) : null}
          {leaving !== null ? (
            <div className="doubts" role="alert" ref={reveal}>
              <b>{t(`${amount(lost, 'pt')} de ${amount(total, 'pt')} respostas ficam em branco (${Math.round((lost / total) * 100)}%)`, `${amount(lost, 'en')} of ${amount(total, 'en')} answers become blank (${Math.round((lost / total) * 100)}%)`)}</b>
              {leaving === middle ? <p>{t('Ficar no meio é uma opinião de verdade, e o mais indicado é manter este ponto. Tirar agora não é o mesmo que ter perguntado sem ele: não dá para saber que lado essas pessoas escolheriam, e a ferramenta não inventa essa resposta.', 'Being in the middle is a real opinion, and the best choice is to keep this point. Removing it now is not the same as having asked without it: there is no way to know which side these people would choose, and the tool does not make up that answer.')}</p>
                : <p>{t('Os outros pontos se numeram de novo. Se este ponto quer dizer quase o mesmo que o vizinho, é melhor juntar os dois: arraste a resposta para o número do outro.', 'The other points are renumbered. If this point means almost the same as its neighbor, it is better to merge them: drag the answer to the other number.')}</p>}
              <p><button className="button primary" onClick={() => setLeaving(null)}>{t('Manter o ponto', 'Keep the point')}</button> <button className="button" onClick={() => take(leaving)}>{t(`Tirar e ficar com ${points(f) - 1} pontos`, `Remove and keep ${points(f) - 1} points`)}</button></p>
            </div>
          ) : null}
          <div className={`blank-zone ${held !== null ? 'open' : ''}`} {...drop(null)}><span>{t('Fica em branco:', 'Left blank:')}</span>{used(f.blank).length ? used(f.blank).map(card) : <span className="hint">{t('nada. Arraste para cá o que não é resposta, como “não se aplica”.', 'nothing. Drag here what is not an answer, such as “does not apply”.')}</span>}</div>
          {gone && total ? <p className="notice">{t(`Você tirou um ponto da escala: ${amount(gone, 'pt')} respostas ficam em branco (${Math.round((gone / total) * 100)}%). Isso vai para o relatório.`, `You removed a point from the scale: ${amount(gone, 'en')} answers become blank (${Math.round((gone / total) * 100)}%). This goes into the report.`)}</p> : null}
          <p className="tidy-links">
            <span>{t('Falta um ponto que ninguém marcou? Acrescentar', 'Is a point that nobody checked missing? Add it')}</span>
            <button className="link" onClick={() => put(addPoint(f, 0))}>{t('no começo', 'at the beginning')}</button>
            {points(f) % 2 === 0 ? <button className="link" onClick={() => put(addPoint(f, points(f) / 2))}>{t('no meio', 'in the middle')}</button> : null}
            <button className="link" onClick={() => put(addPoint(f, points(f)))}>{t('no fim', 'at the end')}</button>
            {f.given || f.numeric ? null : <label>{t('Começar em', 'Start at')} <select value={f.start} onChange={(e) => put({ ...f, start: Number(e.target.value) })}><option>0</option><option>1</option></select></label>}
          </p>
        </>
      )}
      {changed ? <p><button className="link" onClick={() => put({ ...f.first!, first: f.first })}>{t('Voltar ao que a ferramenta reconheceu', 'Go back to what the tool recognized')}</button></p> : null}
      <Lesson
        why={words ? t('Estas respostas têm uma ordem, mas a distância entre elas não é igual. Por isso ficam como categorias, a não ser que você prefira números.', 'These answers have an order, but the distance between them is not the same. So they stay as categories, unless you prefer numbers.')
          : f.numeric ? t('Os números já vieram prontos. Você só precisa mexer se quiser tirar ou juntar pontos.', 'The numbers came ready. You only need to change something if you want to remove or merge points.')
          : t('O programa não sabe que “concordo” vem depois de “discordo”. O número guarda essa ordem, e com ele dá para calcular.', 'The program does not know that “agree” comes after “disagree”. The number keeps this order, and with it you can calculate.')}
        gives={words ? t('Contagem, cruzamento de respostas e comparação entre grupos. Para correlação (Spearman), escolha números em ordem.', 'Counts, cross-tabulation and comparison between groups. For correlation (Spearman), choose numbers in order.')
          : t('Modelo PLS-SEM, alfa de Cronbach, análise fatorial e média da escala. Pergunta por pergunta, prefira o que só usa a ordem: Spearman, Mann-Whitney ou Kruskal-Wallis.', 'PLS-SEM model, Cronbach’s alpha, factor analysis and mean of the scale. Question by question, prefer what only uses the order: Spearman, Mann-Whitney or Kruskal-Wallis.')} />
      {words ? null : <Sample rows={sample} />}
      {f.columns.length > 1 ? (
        <details className="more"><summary>{t(`Ver as ${f.columns.length} colunas`, `See the ${f.columns.length} columns`)}</summary>
          <ul className="split-list">{f.columns.map((c) => <li key={c}><span>{brief(c, LONG_NAME)}</span><button className="link" onClick={() => split(c)}>{t('Tratar à parte', 'Treat separately')}</button></li>)}</ul></details>
      ) : null}
    </>
  )
}
function ScaleDoubt({ d, f, move, keep }: { d: Doubt; f: ScaleFinding; move: (a: string, to: number | null) => void; keep: () => void }) {
  const { t } = useT()
  const place = (a: string) => f.slots.findIndex((s) => s.includes(a))
  const like = d.like === undefined ? -1 : place(d.like)
  const near = (d.near ?? []).map(place).filter((i) => i >= 0)
  return (
    <div className="doubt"><span>{quote(d.answer)} <small>{times(d.count, t)}</small></span>
      <span>
        {like >= 0 ? <button className="button primary" onClick={() => move(d.answer, like)}>{t(`É ${quote(d.like!)} (${f.start + like})`, `It is ${quote(d.like!)} (${f.start + like})`)}</button> : null}
        {near.map((i) => <button key={i} className="button" onClick={() => move(d.answer, i)}>{t(`É ${quote(f.slots[i][0])} (${f.start + i})`, `It is ${quote(f.slots[i][0])} (${f.start + i})`)}</button>)}
        <button className="button" onClick={() => move(d.answer, null)}>{t('Deixar em branco', 'Leave blank')}</button>
        {f.numeric ? <button className="button" onClick={keep}>{t(`Manter ${d.answer}`, `Keep ${d.answer}`)}</button> : null}
        <select aria-label={t(`Outro ponto para ${d.answer}`, `Another point for ${d.answer}`)} value="" onChange={(e) => move(d.answer, Number(e.target.value))}>
          <option value="">{t('Outro ponto…', 'Another point…')}</option>{f.slots.map((s, i) => <option key={i} value={i}>{f.start + i}{s[0] && s[0] !== String(f.start + i) ? `: ${brief(s[0], 40)}` : ''}</option>)}
        </select>
      </span>
    </div>
  )
}

function Numbers({ f, put, columns }: { f: NumberFinding; put: (f: Finding) => void; columns: Column[] }) {
  const { t, lang } = useT()
  const [typed, setTyped] = useState<Record<string, string>>({})
  const set = (d: Doubt, v: number | null) => put({ ...f, map: { ...f.map, [d.answer]: v }, open: f.open.filter((x) => x !== d) })
  const values = (columns.find((c) => c.name === f.columns[0])?.values ?? []) as (string | number | null)[]
  const seen = [...new Set(values.filter((v) => v !== null).map(String))]
  const show = (v: number | null | undefined) => (v === null || v === undefined ? '' : amount(v, lang))
  return (
    <>
      <h3>{t(`Números com texto em ${names(f.columns, t)}`, `Numbers with text in ${names(f.columns, t)}`)}</h3>
      <fieldset className="segmented"><legend className="sr-only">{t('Guardar como', 'Keep as')}</legend>
        <label><input type="radio" checked={f.on} onChange={() => put({ ...f, on: true })} />{t('Ficar só com o número', 'Keep only the number')}</label>
        <label><input type="radio" checked={!f.on} onChange={() => put({ ...f, on: false })} />{t('Deixar como texto', 'Leave as text')}</label>
      </fieldset>
      {f.on && f.open.length ? <div className="doubts"><b>{t('Não consegui ler estas como número', 'I could not read these as numbers')}</b>
        {f.open.map((d) => {
          const own = parseNumber(typed[d.answer] ?? '')
          return (
            <div key={d.answer} className="doubt"><span>{quote(d.answer)} <small>{times(d.count, t)}</small></span><span>
              {d.like ? <button className="button primary" onClick={() => set(d, Number(d.like))}>{t(`É ${show(Number(d.like))}`, `It is ${show(Number(d.like))}`)}</button> : null}
              <button className="button" onClick={() => set(d, null)}>{t('Deixar em branco', 'Leave blank')}</button>
              <input inputMode="decimal" aria-label={t(`Outro número para ${d.answer}`, `Another number for ${d.answer}`)} placeholder={t('Outro número', 'Another number')} value={typed[d.answer] ?? ''} onChange={(e) => setTyped({ ...typed, [d.answer]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && own !== null) set(d, own) }} />
              {own !== null ? <button className="button" onClick={() => set(d, own)}>{t('Usar', 'Use')}</button> : null}
            </span></div>
          )
        })}</div> : null}
      {f.on ? <Sample rows={[...seen.filter((s) => s in f.map && String(f.map[s]) !== s), ...f.open.map((d) => d.answer)].slice(0, 5).map((s) => [f.columns[0], s, show(f.map[s])])} /> : null}
      <Lesson why={t('Com “anos” ou “R$” dentro da célula, ela é um texto, e texto não entra em conta.', 'With “years” or “$” inside the cell, it is a text, and text does not enter calculations.')} gives={t('Média, correlação, regressão e comparação entre grupos.', 'Mean, correlation, regression and comparison between groups.')} />
    </>
  )
}

function Odd({ f, put }: { f: OddFinding; put: (f: Finding) => void }) {
  const { t, lang } = useT()
  const [typed, setTyped] = useState<Record<string, string>>({})
  const set = (d: Doubt, v: number | null) => put({ ...f, map: { ...f.map, [d.answer]: v }, open: f.open.filter((x) => x !== d) })
  const [low, high] = f.range.map((v) => amount(v, lang))
  const show = (v: number | null) => (v === null ? t('em branco', 'blank') : amount(v, lang))
  return (
    <>
      <h3>{f.why === 'age' ? t(`Valor impossível em ${names(f.columns, t)}`, `Impossible value in ${names(f.columns, t)}`) : t(`Valor muito longe dos outros em ${names(f.columns, t)}`, `Value very far from the others in ${names(f.columns, t)}`)}</h3>
      <p>{t(`Os outros valores vão de ${low} a ${high}. Confira no questionário ou na planilha original.`, `The other values go from ${low} to ${high}. Check the questionnaire or the original spreadsheet.`)}</p>
      {f.open.length ? <div className="doubts"><b>{t('O que fazer com este valor?', 'What to do with this value?')}</b>
        {f.open.map((d) => {
          const own = parseNumber(typed[d.answer] ?? '')
          const value = amount(Number(d.answer), lang)
          return (
            <div key={d.answer} className="doubt"><span>{quote(value)} <small>{times(d.count, t)}</small></span><span>
              {d.like ? <button className="button primary" onClick={() => set(d, Number(d.like))}>{t(`Era ${show(Number(d.like))}`, `It was ${show(Number(d.like))}`)}</button> : null}
              <button className="button" onClick={() => set(d, null)}>{t('Deixar em branco', 'Leave blank')}</button>
              <button className="button" onClick={() => set(d, Number(d.answer))}>{t(`Está certo: ${value}`, `It is right: ${value}`)}</button>
              <input inputMode="decimal" aria-label={t(`Outro número para ${value}`, `Another number for ${value}`)} placeholder={t('Outro número', 'Another number')} value={typed[d.answer] ?? ''} onChange={(e) => setTyped({ ...typed, [d.answer]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && own !== null) set(d, own) }} />
              {own !== null ? <button className="button" onClick={() => set(d, own)}>{t('Usar', 'Use')}</button> : null}
            </span></div>
          )
        })}</div> : null}
      {Object.keys(f.map).length ? <ul className="split-list">{Object.entries(f.map).map(([a, v]) => <li key={a}><span>{quote(amount(Number(a), lang))} → {show(v)}</span></li>)}</ul> : null}
      <Lesson why={t('Um só valor errado muda a média e pode criar ou esconder uma diferença entre grupos.', 'A single wrong value changes the mean and can create or hide a difference between groups.')} gives={t('Média, correlação e regressão que descrevem as pessoas, e não o erro de digitação.', 'Mean, correlation and regression that describe the people, not the typing error.')} />
    </>
  )
}

function Codes({ f, put }: { f: CodesFinding; put: (f: Finding) => void }) {
  const { t } = useT()
  const [typed, setTyped] = useState(f.names)
  // Desfazer também volta o que está escrito.
  const [from, setFrom] = useState(f.names)
  if (from !== f.names) { setFrom(f.names); setTyped(f.names) }
  const keep = () => { if (Object.keys(f.counts).some((a) => (typed[a] ?? '').trim() !== (f.names[a] ?? ''))) put({ ...f, names: Object.fromEntries(Object.entries(typed).map(([a, x]) => [a, x.trim()]).filter(([, x]) => x)) }) }
  return (
    <>
      <h3>{t(`O que quer dizer cada número em ${names(f.columns, t)}?`, `What does each number in ${names(f.columns, t)} mean?`)}</h3>
      <fieldset className="segmented"><legend className="sr-only">{t('O que são', 'What they are')}</legend>
        <label><input type="radio" checked={f.on !== false} onChange={() => put({ ...f, on: null })} />{t('São categorias', 'They are categories')}</label>
        <label><input type="radio" checked={f.on === false} onChange={() => put({ ...f, on: false })} />{t('São quantidades', 'They are quantities')}</label>
      </fieldset>
      {f.on === false ? null : <div className="code-names">
        {Object.entries(f.counts).map(([a, n]) => <label key={a}><span><b>{a}</b> <small>{times(n, t)}</small></span>
          <input value={typed[a] ?? ''} aria-label={t(`Nome da resposta ${a}`, `Name of answer ${a}`)} placeholder={t('Nome da resposta', 'Name of the answer')} onChange={(e) => setTyped({ ...typed, [a]: e.target.value })} onBlur={keep} onKeyDown={(e) => { if (e.key === 'Enter') keep() }} />
        </label>)}
      </div>}
      <Lesson why={t('O número aqui é só um apelido da resposta. Se 1 é Masculino e 2 é Feminino, uma média de 1,5 não quer dizer nada.', 'The number here is only a nickname for the answer. If 1 is Male and 2 is Female, a mean of 1.5 means nothing.')} gives={t('Tabelas e gráficos com os nomes no lugar dos números, e comparação entre os grupos.', 'Tables and charts with the names instead of the numbers, and comparison between groups.')} />
    </>
  )
}

function Merged({ f, put }: { f: MergedFinding; put: (f: Finding) => void }) {
  const { t, lang } = useT()
  return (
    <>
      <h3>{t(`Células mescladas em ${names(f.columns, t)}?`, `Merged cells in ${names(f.columns, t)}?`)}</h3>
      <p>{t(`${quote(f.sample)} está só na primeira linha, e as de baixo vieram vazias: ${amount(f.blanks, lang)} células ao todo. No Excel isso acontece com células mescladas, em que o nome do grupo vale para várias linhas.`, `${quote(f.sample)} is only in the first row, and the ones below came empty: ${amount(f.blanks, lang)} cells in total. In Excel this happens with merged cells, where the group name applies to several rows.`)}</p>
      <fieldset className="segmented"><legend className="sr-only">{t('O que fazer', 'What to do')}</legend>
        <label><input type="radio" checked={f.on === true} onChange={() => put({ ...f, on: true })} />{t('Repetir o nome nas linhas de baixo', 'Repeat the name in the rows below')}</label>
        <label><input type="radio" checked={f.on === false} onChange={() => put({ ...f, on: false })} />{t('São respostas em branco', 'They are blank answers')}</label>
      </fieldset>
      <Lesson why={t('Sem o nome em cada linha, a ferramenta não sabe de que grupo é cada pessoa, e quase todas ficam fora da comparação.', 'Without the name in each row, the tool does not know the group of each person, and almost all are left out of the comparison.')} gives={t('Comparar os grupos com todas as pessoas.', 'Comparing the groups with everyone in them.')} />
    </>
  )
}

function Thousands({ f, put }: { f: ThousandFinding; put: (f: Finding) => void }) {
  const { t, lang } = useT()
  const big = Math.round(f.sample * 1000)
  const shown = big.toLocaleString('pt-BR')
  return (
    <>
      <h3>{t(`Como ler ${quote(shown)} em ${names(f.columns, t)}?`, `How to read ${quote(shown)} in ${names(f.columns, t)}?`)}</h3>
      <p>{t('No Brasil o ponto separa os milhares; em inglês, separa as casas decimais. O arquivo não diz qual dos dois é.', 'In Brazil the dot separates thousands; in English, it separates decimals. The file does not say which one it is.')}</p>
      <fieldset className="segmented"><legend className="sr-only">{t('Leitura', 'Reading')}</legend>
        <label><input type="radio" checked={f.on === true} onChange={() => put({ ...f, on: true })} />{t(`Mil: o valor é ${amount(big, lang)}`, `Thousands: the value is ${amount(big, lang)}`)}</label>
        <label><input type="radio" checked={f.on === false} onChange={() => put({ ...f, on: false })} />{t(`Decimal: o valor é ${formatNumber(f.sample, lang, 3)}`, `Decimal: the value is ${formatNumber(f.sample, lang, 3)}`)}</label>
      </fieldset>
      <ul className="chips">{f.columns.map((c) => <li key={c}>{brief(c, LONG_NAME)}</li>)}</ul>
    </>
  )
}

function Categories({ f, put }: { f: CategoryFinding; put: (f: Finding) => void }) {
  const { t } = useT()
  const [held, setHeld] = useState<string | null>(null)
  const main = Object.keys(f.counts).filter((a) => !(a in f.map))
  const alike = (a: string) => Object.keys(f.map).filter((x) => f.map[x] === a)
  const sum = (a: string) => answersIn(f.counts, [a, ...alike(a)])
  const join = (from: string, to: string) => {
    const map = { ...f.map, ...Object.fromEntries([from, ...alike(from)].map((x) => [x, to])) }
    put({ ...f, map, open: f.open.flatMap((d) => (d.answer === from ? [] : d.like === from ? [{ ...d, like: to }] : [d])) })
    setHeld(null)
  }
  const apart = (a: string) => put({ ...f, map: Object.fromEntries(Object.entries(f.map).filter(([x]) => x !== a)) })
  return (
    <>
      <h3>{t(`Categorias em ${names(f.columns, t)}`, `Categories in ${names(f.columns, t)}`)}</h3>
      {f.open.length ? <div className="doubts"><b>{f.open.some((d) => d.like) ? t('Parece a mesma resposta, escrita de outro jeito', 'It looks like the same answer, written in another way') : t('Um número no meio de palavras', 'A number among words')}</b>
        {f.open.map((d) => <div key={d.answer} className="doubt"><span>{quote(d.answer)} <small>{times(d.count, t)}</small></span><span>
          {d.like ? <button className="button primary" onClick={() => join(d.answer, d.like!)}>{t(`É ${quote(d.like)}`, `It is ${quote(d.like)}`)}</button>
            : <select aria-label={t(`Qual é a resposta de ${d.answer}`, `Which answer is ${d.answer}`)} value="" onChange={(e) => join(d.answer, e.target.value)}><option value="">{t('É a mesma que…', 'It is the same as…')}</option>{main.filter((a) => a !== d.answer).map((a) => <option key={a} value={a}>{brief(a, 40)}</option>)}</select>}
          <button className="button" onClick={() => put({ ...f, open: f.open.filter((x) => x !== d) })}>{t('É outra resposta', 'It is another answer')}</button>
        </span></div>)}</div> : null}
      <p className="hint">{t('Se duas são a mesma, clique em uma e escolha a outra.', 'If two are the same, click one and choose the other.')}</p>
      <div className="answers">{main.sort((a, b) => sum(b) - sum(a)).map((a) => <button key={a} className="answer" aria-pressed={held === a} onClick={() => (held === null ? setHeld(a) : held === a ? setHeld(null) : join(held, a))}>{brief(a, 60)}<small>{times(sum(a), t)}</small></button>)}</div>
      {held !== null ? <p className="moving">{t(`${quote(held)} é a mesma que… clique na outra.`, `${quote(held)} is the same as… click the other one.`)} <button className="link" onClick={() => setHeld(null)}>{t('Cancelar', 'Cancel')}</button></p> : null}
      {Object.keys(f.map).length ? <ul className="split-list">{Object.entries(f.map).map(([a, b]) => <li key={a}><span>{quote(a)} → {quote(b)}</span><button className="link" onClick={() => apart(a)}>{t('Separar', 'Separate')}</button></li>)}</ul> : null}
      {main.length > 2 ? <p><button className="button" onClick={() => put(toScale(f))}>{t('Estas respostas têm ordem', 'These answers have an order')}</button> <span className="hint">{t('Como “pouco”, “médio” e “muito”. Você põe na ordem e elas viram números.', 'Such as “little”, “medium” and “a lot”. You put them in order and they become numbers.')}</span></p> : null}
      <Lesson why={t('Entre estas respostas não há maior nem menor, e por isso não existe média delas. Trocar por 1, 2, 3 não mudaria isso.', 'There is no larger or smaller among these answers, so they have no mean. Changing them to 1, 2, 3 would not change that.')} gives={t('Comparar grupos: por exemplo, a satisfação média de cada um. Também contagem e qui-quadrado.', 'Comparing groups: for example, the mean satisfaction of each one. Also counts and chi-square.')} />
    </>
  )
}

function Many({ f, put }: { f: ManyFinding; put: (f: Finding) => void }) {
  const { t } = useT()
  return (
    <>
      <h3>{t(`Várias respostas na mesma célula em ${names(f.columns, t)}`, `Several answers in the same cell in ${names(f.columns, t)}`)}</h3>
      <fieldset className="segmented"><legend className="sr-only">{t('Guardar como', 'Keep as')}</legend>
        <label><input type="radio" checked={f.on} onChange={() => put({ ...f, on: true })} />{t(`Criar ${f.options.length} colunas, uma por opção`, `Create ${f.options.length} columns, one per option`)}</label>
        <label><input type="radio" checked={!f.on} onChange={() => put({ ...f, on: false })} />{t('Deixar junto', 'Leave together')}</label>
      </fieldset>
      <ul className="split-list">{f.options.map(([o, n]) => <li key={o}><span>{o}</span><small>{times(n, t)}</small></li>)}</ul>
      <Lesson why={t('Com tudo junto, “Instagram, Facebook” seria uma resposta diferente de “Instagram”. Separadas, cada opção tem 1 para quem marcou e 0 para quem não marcou. A coluna original continua na tabela.', 'All together, “Instagram, Facebook” would be a different answer from “Instagram”. Separated, each option has 1 for those who checked it and 0 for those who did not. The original column stays in the table.')} gives={t('Contar cada opção e comparar quem marcou com quem não marcou.', 'Counting each option and comparing who checked it with who did not.')} />
    </>
  )
}

function Out({ f, put }: { f: OutFinding; put: (f: Finding) => void }) {
  const { t } = useT()
  const why: Record<Why, string> = { email: t('e-mail', 'e-mail'), phone: t('telefone', 'phone'), document: t('documento', 'ID document'), name: t('nome da pessoa', 'name of the person'), stamp: t('data e hora de envio', 'submission date and time'), ip: t('endereço do computador', 'computer address') }
  return (
    <>
      <h3>{t('Dados pessoais e de envio', 'Personal and submission data')}</h3>
      <p>{t('Marque só o que você quer guardar na tabela. O que ficar desmarcado não entra no projeto.', 'Check only what you want to keep in the table. What is left unchecked does not enter the project.')}</p>
      {f.columns.map((c) => <label key={c} className="check"><input type="checkbox" checked={f.keep.includes(c)} onChange={(e) => put({ ...f, keep: e.target.checked ? [...f.keep, c] : f.keep.filter((x) => x !== c) })} />{brief(c, LONG_NAME)} <span className="hint">({why[f.why[c]!]})</span></label>)}
      <Lesson why={t('Nome, e-mail e telefone identificam quem respondeu, e nenhuma análise precisa deles. Sem eles, dá para compartilhar o projeto com mais segurança.', 'Name, e-mail and phone identify who answered, and no analysis needs them. Without them, the project can be shared more safely.')} gives={t('Nada se perde: o arquivo original continua no seu computador.', 'Nothing is lost: the original file stays on your computer.')} />
    </>
  )
}

function Repeated({ f, put }: { f: RepeatedFinding; put: (f: Finding) => void }) {
  const { t } = useT()
  const n = f.rows.length
  return (
    <>
      <h3>{f.by === 'email' ? t('O mesmo e-mail respondeu mais de uma vez', 'The same e-mail answered more than once') : t('Há linhas com todas as respostas iguais', 'There are rows with all answers equal')}</h3>
      <p>{t(`${n === 1 ? 'Linha repetida' : 'Linhas repetidas'}: ${f.rows.slice(0, 20).map((i) => i + 1).join(', ')}${n > 20 ? '…' : ''}.`, `Repeated ${n === 1 ? 'row' : 'rows'}: ${f.rows.slice(0, 20).map((i) => i + 1).join(', ')}${n > 20 ? '…' : ''}.`)}</p>
      <fieldset className="segmented"><legend className="sr-only">{t('O que fazer', 'What to do')}</legend>
        <label><input type="radio" checked={f.on === true} onChange={() => put({ ...f, on: true })} />{t('Usar só a primeira de cada', 'Use only the first of each')}</label>
        <label><input type="radio" checked={f.on === false} onChange={() => put({ ...f, on: false })} />{t('Manter todas', 'Keep all')}</label>
      </fieldset>
      {f.by === 'row' ? <p className="hint">{t('Pode ser o mesmo questionário enviado duas vezes, ou só pessoas que pensam igual. Quanto mais perguntas, menor a chance de ser coincidência.', 'It may be the same questionnaire sent twice, or just people who think alike. The more questions, the smaller the chance of coincidence.')}</p> : null}
      <Lesson why={t('Se a mesma pessoa conta duas vezes, a amostra parece maior do que é, e os testes ficam otimistas demais.', 'If the same person counts twice, the sample looks larger than it is, and the tests become too optimistic.')} gives={t('As linhas saem das contas, mas não são apagadas. Você pode trazê-las de volta na aba Dados.', 'The rows leave the calculations but are not deleted. You can bring them back in the Data tab.')} />
    </>
  )
}
