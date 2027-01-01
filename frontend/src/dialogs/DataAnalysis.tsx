import { Lightbulb } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { prefill, readyFor } from '../data/prefill.ts'
import { useT, type T } from '../i18n.ts'
import type { Dataset } from '../model/types.ts'
import { useModel, useProject } from '../state/project.ts'
import { runData } from '../state/dataRuns.ts'
import { draftKey, keepDraft, useDraft } from '../state/drafts.ts'
import { useUi } from '../state/ui.ts'
import { advise } from '../stats/advice.ts'
import { levelsOf } from '../stats/columns.ts'
import { sentence } from '../stats/sentence.ts'
import { groupsOf, scopeText, splitColumns, weightFor } from '../stats/scope.ts'
import { cancels } from '../state/analysis.ts'
import type { DataAnalysisId } from '../stats/compute.ts'
import { dataDefinition, fits, runSection, type Choice, type NumberField, type Role } from '../stats/index.ts'
import type { DataOptions } from '../stats/types.ts'
import { Modal } from '../ui/Modal.tsx'
import { NumberInput } from '../ui/NumberInput.tsx'
import { goTo } from '../ui/recipes.ts'
import { ChartPreview, Colors } from './ChartPreview.tsx'
import { Catalog } from './Catalog.tsx'
import { dataTopics, describe } from './topics.ts'
import { refill } from '../guide/start.ts'
import { guidedRoles, type GuideForm } from '../guide/steps.ts'

const noColumn = (t: T): string => t('Os dados abertos não têm coluna que sirva aqui.', 'The open data have no column that suits this place.')

/** Escolha de várias colunas, com busca quando a lista é longa. */
export function Checks({ role, columns, chosen, onChange, names }: { role: Role; columns: string[]; /** Nome de cada opção, quando ela é um código. */ names?: Record<string, string>; chosen: string[]; onChange(v: string[]): void }) {
  const { t } = useT()
  const [find, setFind] = useState('')
  const last = useRef<string | null>(null)
  const shown = columns.filter((c) => c.toLowerCase().includes(find.trim().toLowerCase()))
  const room = role.max - chosen.length
  const free = shown.filter((c) => !chosen.includes(c))
  const marked = shown.filter((c) => chosen.includes(c))
  /** Com Shift, vale para todas entre o último clique e este. */
  const toggle = (c: string, on: boolean, shift: boolean) => {
    const [from, to] = [shift && last.current ? shown.indexOf(last.current) : -1, shown.indexOf(c)]
    const range = from < 0 ? [c] : shown.slice(Math.min(from, to), Math.max(from, to) + 1)
    last.current = c
    onChange(on ? [...chosen, ...range.filter((x) => !chosen.includes(x)).slice(0, room)] : chosen.filter((x) => !range.includes(x)))
  }
  return (
    <fieldset className="field" data-field={role.key}>
      <legend>{role.label}{chosen.length ? ` (${chosen.length})` : ''}</legend>
      {role.hint ? <span className="hint">{role.hint}</span> : null}
      {columns.length > 12 ? <input type="search" value={find} placeholder={t('Buscar coluna', 'Find column')} aria-label={t(`Buscar em ${role.label}`, `Find in ${role.label}`)} onChange={(e) => setFind(e.target.value)} /> : null}
      {columns.length > 3 && shown.length > 1 ? (
        <span className="check-all">
          {free.length && room >= free.length ? <button type="button" className="link" onClick={() => onChange([...chosen, ...free])}>{find.trim() ? t(`Marcar as ${shown.length} que aparecem`, `Check the ${shown.length} shown`) : t(`Marcar todas (${shown.length})`, `Check all (${shown.length})`)}</button> : null}
          {marked.length ? <button type="button" className="link" onClick={() => onChange(chosen.filter((c) => !shown.includes(c)))}>{find.trim() ? t(`Desmarcar as que aparecem (${marked.length})`, `Uncheck the ones shown (${marked.length})`) : t('Desmarcar todas', 'Uncheck all')}</button> : null}
          <span className="hint">{t('Com Shift, o clique marca de uma até a outra.', 'With Shift, the click checks from one to the other.')}</span>
        </span>
      ) : null}
      <div className="checks">
        {shown.map((c) => (
          // Sem isto, Shift+clique também selecionaria o texto da página.
          <label key={c} onMouseDown={(e) => { if (e.shiftKey) e.preventDefault() }}><input type="checkbox" checked={chosen.includes(c)} disabled={!chosen.includes(c) && chosen.length >= role.max} onChange={(e) => toggle(c, e.target.checked, (e.nativeEvent as MouseEvent).shiftKey === true)} />{names?.[c] ? `${c} (${names[c]})` : c}</label>
        ))}
        {shown.length ? null : <span className="hint">{columns.length ? t('Nenhuma coluna encontrada.', 'No column found.') : noColumn(t)}</span>}
      </div>
    </fieldset>
  )
}

function useColumns(dataset: Dataset) {
  return useMemo(() => dataset.columns.map((c) => ({ c, levels: levelsOf(dataset, c).length })), [dataset])
}

/** Janela única das análises só com os dados: o que cada uma pede vem da definição dela. */
export function DataAnalysisDialog({ id, run }: { id: DataAnalysisId; run?: string }) {
  const { t } = useT()
  const set = useUi((s) => s.set)
  const toast = useUi((s) => s.toast)
  const dataset = useProject((s) => s.project!.dataset!)
  const before = useProject((s) => s.project!.dataRuns?.find((r) => r.uid === run))
  const constructs = useModel()?.constructs ?? []
  const items = constructs.flatMap((c) => c.items)
  const d = dataDefinition(id, t)
  const guide = useUi((s) => (s.guide?.key === `data:${id}` ? s.guide : null))
  // Na análise guiada com exemplo, quem preenche é a pessoa; a receita serve de gabarito.
  const [answer] = useState(() => (guide?.recipe ? (prefill(`data:${id}`, useProject.getState().project).roles as DataOptions['roles'] | undefined) : undefined))
  const columns = useColumns(dataset)
  // Na análise guiada, a janela começa sempre do ponto em que o passo a passo a espera.
  const [draft] = useState(() => (guide ? null : draftKey(`data:${id}`, run)))
  const [o, setO, restart] = useDraft<DataOptions>(draft, (kept) => {
    const start = kept ? { ...d.defaults, ...kept } : before?.options ?? { ...d.defaults, roles: d.start?.(items) ?? d.defaults.roles, ...prefill(`data:${id}`, useProject.getState().project), ...(answer ? { roles: d.defaults.roles } : {}) }
    // Uma coluna pode ter saído dos dados, ou deixado de servir, desde a última vez.
    return { ...start, roles: Object.fromEntries(d.roles.map((r) => [r.key, (start.roles[r.key] ?? []).filter((n) => columns.some(({ c, levels }) => c.name === n && fits(r, c, levels)))])) }
  })
  const pick = (key: string, names: string[]) =>
    // Uma coluna só ocupa um lugar.
    setO({ ...o, roles: Object.fromEntries(Object.entries(o.roles).map(([k, v]) => [k, k === key ? names : v.filter((n) => !names.includes(n))])) })
  // Nos tipos de pessoas, sim ou não em 0 e 1 é categoria: como número, a curva normal não serve e nenhum tipo aparece.
  const binary = id === 'types' && !o.categorical && (o.roles.items ?? []).length > 2 && o.roles.items.every((n) => columns.some(({ c, levels }) => c.name === n && c.kind === 'number' && levels === 2)) ? o.roles.items : undefined
  const categorical = o.categorical ?? binary
  const blocks = d.blocks ? Object.fromEntries(constructs.flatMap((c) => c.items.map((i) => [i, c.name]))) : undefined
  const plan = d.plan?.({ ...o, categorical, ...(blocks ? { blocks } : {}) } as DataOptions, dataset) ?? null
  const ready = d.roles.every((r) => o.roles[r.key].length >= r.min) && !plan?.blocked
  const used = (d.categories ?? []).flatMap((k) => o.roles[k])
  const codes = d.categories ? columns.filter(({ c, levels }) => c.kind === 'number' && levels > (id === 'types' ? 1 : 2) && levels <= 12 && used.includes(c.name)).map(({ c }) => c.name) : []
  const field = (role: Role) => {
    // O resultado já escolhido não aparece entre as explicações.
    const single = d.roles.filter((r) => r.max === 1 && r.key !== role.key).flatMap((r) => o.roles[r.key])
    const all = columns.filter(({ c, levels }) => fits(role, c, levels)).map(({ c }) => c.name)
    const list = all.filter((n) => !single.includes(n))
    if (role.max > 1) return <Checks key={role.key} role={role} columns={list} chosen={o.roles[role.key]} onChange={(v) => pick(role.key, v)} />
    return (
      <label key={role.key} className="field" data-field={role.key}>{role.label}
        <select value={o.roles[role.key][0] ?? ''} onChange={(e) => pick(role.key, e.target.value ? [e.target.value] : [])}>
          <option value="">{t('Escolha a coluna', 'Choose the column')}</option>
          {all.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        {all.length ? null : <span className="hint">{noColumn(t)}</span>}
        {role.hint ? <span className="hint">{role.hint}</span> : null}
      </label>
    )
  }
  useEffect(refill, [])
  // Repetir em cada grupo só vale para uma análise nova: refazer troca um resultado, e não vários.
  const kept = before?.options.only
  const splits = run || guide ? [] : splitColumns(dataset, id).filter((c) => !Object.values(o.roles).flat().includes(c))
  const asked = typeof o.split === 'string' ? o.split : dataset.split ?? ''
  const split = splits.includes(asked) ? asked : ''
  const weight = before ? before.options.weight : guide ? undefined : weightFor(dataset, id)
  const splitter = splits.length ? (
    <label className="field">{t('Repetir em cada grupo de', 'Repeat in each group of')}
      <select value={split} onChange={(e) => setO({ ...o, split: e.target.value })}>
        <option value="">{t('Não repetir', 'Do not repeat')}</option>
        {splits.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      <span className="hint">{split ? t(`Sai um resultado para cada um: ${groupsOf(dataset, split).map((g) => g.label).join(', ')}.`, `One result comes out for each: ${groupsOf(dataset, split).map((g) => g.label).join(', ')}.`) : t('Faz a mesma análise separada em cada grupo, como homens e mulheres.', 'Does the same analysis separately in each group, such as men and women.')}</span>
    </label>
  ) : null
  const form: GuideForm | undefined = guide ? {
    ready, ...(plan?.blocked ? { problem: plan.text } : {}), also: d.choices?.filter((c) => c.when?.(o, dataset)).map((c) => c.label),
    fields: guidedRoles(guide, t).map((role) => {
      const [names, want] = [o.roles[role.key], answer?.[role.key]]
      const free = columns.filter(({ c, levels }) => fits(role, c, levels)).map(({ c }) => c.name)
      const short = !want && free.length < role.min
      // Na ordem da lista da janela; só se diz “de uma a outra” quando não há nenhuma de fora no meio.
      const list = want && free.filter((n) => want.includes(n))
      const run = !!list && list.length > 6 && free.indexOf(list.at(-1)!) - free.indexOf(list[0]) === list.length - 1
      return {
        key: role.key, title: role.label, ok: names.length >= Math.max(role.min, want ? 1 : 0), none: short,
        text: [
          list ? (list.length === 1 ? t(`Escolha ${list[0]}.`, `Choose ${list[0]}.`) : run ? t(`Marque as ${list.length} colunas, de ${list[0]} a ${list.at(-1)}, ou aperte Marcar por mim.`, `Check the ${list.length} columns, from ${list[0]} to ${list.at(-1)}, or press Do it for me.`) : t(`Marque ${list.join(', ')}.`, `Check ${list.join(', ')}.`))
            : short ? noColumn(t)
              : role.max === 1 ? t('Escolha a coluna.', 'Choose the column.') : role.min > 1 ? t(`Marque ${role.min} colunas ou mais.`, `Check ${role.min} or more columns.`) : t('Marque as colunas.', 'Check the columns.'),
          role.more ? t('Fica em Mais opções.', 'It is under More options.') : '', role.hint, !want && !role.min ? t('Este lugar é opcional: se não precisar, continue.', 'This place is optional: if you do not need it, continue.') : '',
        ].filter(Boolean).join(' '),
        ...(want ? { right: want.length === names.length && want.every((n) => names.includes(n)), fill: () => pick(role.key, want) } : {}),
      }
    }),
  } : undefined
  const choice = (c: Choice) => (
    <label key={c.key} className="field">{c.label}
      <select value={c.value ? c.value(o, dataset) : !c.allowed || c.allowed(o, dataset).includes(String(o[c.key])) ? String(o[c.key]) : 'auto'} onChange={(e) => setO({ ...o, [c.key]: e.target.value })}>
        {(c.list?.(o, dataset) ?? c.options).filter((x) => !c.allowed || c.allowed(o, dataset).includes(x.value)).map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
      </select>
      {c.hint ? <span className="hint">{c.hint}</span> : null}
    </label>
  )
  const number = (f: NumberField) => (
    <label key={f.key} className="field">{f.label}
      <NumberInput value={Number(o[f.key])} min={f.min} max={f.max} step={f.decimal ? 'any' : f.step} decimal={f.decimal} onChange={(v) => setO((x) => ({ ...x, [f.key]: v }))} />
      <span className="hint">{f.hint}</span>
    </label>
  )
  const start = async () => {
    set({ dialog: null })
    const numbers = Object.fromEntries(d.fields.map((f) => [f.key, Math.min(f.max, Math.max(f.min, f.decimal ? Number(o[f.key]) || 0 : Math.round(Number(o[f.key]) || f.min)))]))
    const { split: _split, only: _only, weight: _weight, ...own } = o
    const clean = { ...own, ...numbers, ...(kept ? { only: kept } : {}), ...(weight ? { weight } : {}), ...(categorical ? { categorical: categorical.filter((c) => codes.includes(c)) } : {}) }
    // A análise refeita passa a ser a referência: não sobra rascunho dela.
    if (run && draft) keepDraft(draft, undefined)
    const whole = { ...clean, ...(blocks ? { blocks } : {}) }
    if (split) {
      const [made, out]: [string[], string[]] = [[], []]
      const { count } = cancels
      for (const only of groupsOf(dataset, split)) {
        const at = await runData(id, { ...whole, only }, undefined, (why) => out.push(`${only.label}: ${why}`))
        if (cancels.count > count) break
        if (at) made.push(at)
      }
      if (made.length) {
        set({ view: 'report', section: runSection(made[0]) })
        toast(t(`${d.name}: ${made.length} ${made.length === 1 ? 'grupo concluído' : 'grupos concluídos'}.`, `${d.name}: ${made.length} ${made.length === 1 ? 'group' : 'groups'} finished.`), 'ok')
      }
      if (out.length) toast(t(`Sem resultado em: ${out.join(' ')}`, `No result in: ${out.join(' ')}`), 'error')
      return
    }
    const at = await runData(id, whole, run)
    if (at) {
      set({ view: 'report', section: runSection(at) })
      toast(t(`${d.name}: concluído.`, `${d.name}: finished.`), 'ok')
    }
  }
  return (
    <Modal
      title={d.name} lead={d.lead} form={form}
      footer={
        <>
          {restart ? <button className="link restart" onClick={restart}>{t('Recomeçar as escolhas', 'Start the choices over')}</button> : null}
          <button className="button" onClick={() => set({ dialog: null })}>{t('Cancelar', 'Cancel')}</button>
          <button className="button primary" data-tour="start" disabled={!ready} onClick={() => void start()}>{id === 'chart' ? t('Pôr no relatório', 'Put in the report') : t('Iniciar', 'Start')}</button>
        </>
      }
    >
      <div className="fields">
        {d.roles.filter((r) => !r.more).map(field)}
        {d.choices?.filter((c) => c.when?.(o, dataset)).map(choice)}
        {d.fields.filter((f) => f.always).map(number)}
        {split && split === dataset.split ? splitter : null}
        {id === 'chart' && ready ? <><ChartPreview dataset={dataset} options={{ ...o, ...(kept ? { only: kept } : {}), ...(weight ? { weight } : {}) }} /><Colors options={o} onChange={setO} /></> : null}
        {d.roles.every((r) => o.roles[r.key].length >= r.min) && sentence(id, o, t) ? <p className="in-words" aria-live="polite"><b>{t('Você quer saber', 'You want to know')}</b> {sentence(id, o, t)}</p> : null}
        {plan ? <p className="notice" aria-live="polite">{plan.text}</p> : null}
        {kept || weight ? <p className="notice">{scopeText({ roles: {}, only: kept, weight }, t).join(' ')}</p> : null}
        {advise(id, d.roles, o, dataset, t).map((a) => (
          <p key={a.id} className="advice-type" aria-live="polite"><Lightbulb />
            <span>{a.text}{' '}
              {a.act === 'tidy' ? <button className="link" onClick={() => set({ dialog: { id: 'tidy' } })}>{t('Arrumar os dados', 'Tidy the data')}</button>
                : a.act === 'spearman' ? <button className="link" onClick={() => setO({ ...o, method: 'spearman' })}>{t('Usar Spearman', 'Use Spearman')}</button> : null}
            </span>
          </p>
        ))}
        {d.fields.some((f) => !f.always) || d.choices?.some((c) => !c.when && !c.hidden?.(o, dataset)) || codes.length || splits.length || d.roles.some((r) => r.more) ? <details className="more"><summary>{t('Mais opções', 'More options')}</summary>
          {d.choices?.filter((c) => !c.when && !c.hidden?.(o, dataset)).map(choice)}
          {d.roles.filter((r) => r.more).map(field)}
          {codes.length ? (
            <Checks
              role={{ key: 'categorical', label: t('Números que são códigos de categorias', 'Numbers that are category codes'), hint: t('Marque se 1, 2, 3… são só rótulos, como região ou curso.', 'Check if 1, 2, 3… are only labels, such as region or course.'), kind: 'any', min: 0, max: 99 }}
              columns={codes} chosen={(categorical ?? []).filter((c) => codes.includes(c))} onChange={(categorical) => setO({ ...o, categorical })}
            />
          ) : null}
          {d.fields.filter((f) => !f.always).map(number)}
          {split && split === dataset.split ? null : splitter}
        </details> : null}
      </div>
    </Modal>
  )
}

/** Todas as análises que só precisam dos dados, cada uma pela pergunta que responde. */
export function OtherAnalyses() {
  const { t, x } = useT()
  const set = useUi((s) => s.set)
  const project = useProject((s) => s.project)
  // Com um exemplo aberto, as análises já preenchidas para aqueles dados vêm primeiro.
  // Na análise guiada, a pessoa aprende onde cada uma mora: só os temas aparecem.
  const guided = useUi((s) => !!s.guide)
  const ready = useMemo(() => (project && !guided ? readyFor(project).filter((r) => r.key.startsWith('data:')) : []), [project, guided])
  return (
    <Catalog
      folded title={t('Outras análises', 'Other analyses')} lead={t('Só com as colunas dos seus dados, sem desenhar um modelo. O que você quer saber?', 'With the columns of your data only, without drawing a model. What do you want to know?')}
      themes={[{ title: t('Prontas para estes dados', 'Ready for these data'), open: true, items: ready.map(({ key, recipe }) => { const d = describe(key, t); return { id: key, key, question: x(recipe.ask), lead: d.question, name: d.name, open: () => goTo(key) } }) }, ...dataTopics(t).map(({ title, ids }) => ({ title, items: ids.map((id) => ({ id, key: `data:${id}` as const, ...describe(`data:${id}`, t), open: () => set({ dialog: { id: 'data-analysis', analysis: id } }) })) }))]}
    />
  )
}
