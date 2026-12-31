import { useState } from 'react'
import type { Key } from '../data/recipes.ts'
import { useT } from '../i18n.ts'
import { stillOpens } from '../state/trail.ts'
import { useUi } from '../state/ui.ts'
import { dialogOf } from '../ui/commands.ts'
import { Modal } from '../ui/Modal.tsx'
import { allTopics, describe } from './topics.ts'
import { useSearch } from './useSearch.ts'

export interface CatalogItem { id: string; key: Key; question: string; lead: string; name: string; open(): void }
export interface CatalogTheme { title: string; items: CatalogItem[]; /** Aparece já aberto. */ open?: boolean }

function Cards({ items }: { items: CatalogItem[] }) {
  return (
    <ul className="cards">
      {items.map((x) => (
        <li key={x.id}><button data-card={x.id} onClick={x.open}><b>{x.question}</b><span>{x.lead}</span><span className="card-action">{x.name}</span></button></li>
      ))}
    </ul>
  )
}
/** Análises pela pergunta que respondem. `folded` mostra primeiro só os temas, quando são muitas. */
export function CatalogList({ themes, folded }: { themes: CatalogTheme[]; folded?: boolean }) {
  const { t } = useT()
  const [find, setFind] = useState('')
  const search = useSearch()
  const set = useUi((s) => s.set)
  const toast = useUi((s) => s.toast)
  const words = find.trim()
  const shown = themes.filter((x) => x.items.length)
  // As que já estão prontas repetem as dos temas, e a busca mostra cada análise uma vez.
  const inside = shown.filter((x) => !x.open).flatMap((x) => x.items.map((i) => ({ ...i, text: `${x.title} ${i.question} ${i.lead} ${i.name}` })))
  const found = words ? search(find, inside) : []
  // O que a pessoa procura pode morar na outra lista: a do modelo ou a dos dados.
  const others = words && !found.length ? search(find, allTopics(t).flatMap((g) => g.keys.filter((k) => !inside.some((i) => i.key === k)).map((key) => { const d = describe(key, t); return { ...d, key, text: `${g.title} ${d.question} ${d.lead} ${d.name}` } }))) : []
  const open = (key: Key) => {
    const dialog = dialogOf(key)
    if (dialog && stillOpens(dialog)) return set({ dialog })
    set({ view: 'model', dialog: null })
    if (dialog) toast(t('Esta análise parte do modelo: complete o desenho primeiro.', 'This analysis starts from the model: complete the drawing first.'))
  }
  return (
    <>
      <input type="search" className="find" value={find} placeholder={t('Buscar: média, qui-quadrado, Cronbach…', 'Search: mean, chi-square, Cronbach…')} aria-label={t('Buscar análise', 'Search analysis')} onChange={(e) => setFind(e.target.value)} />
      {words ? found.length ? <Cards items={found} /> : others.length ? (
        <>
          <p className="notice">{t('Não está nesta lista, mas a ferramenta tem:', 'It is not in this list, but the tool has it:')}</p>
          <Cards items={others.map((o) => ({ ...o, id: o.key, open: () => open(o.key) }))} />
        </>
      ) : (
        <p className="notice">{t('Nada encontrado. Tente outra palavra ou apague a busca para ver os temas.', 'Nothing found. Try another word or clear the search to see the topics.')}{' '}
          <button className="link" onClick={() => set({ dialog: null, chat: true })}>{t('Perguntar ao Mandu', 'Ask Mandu')}</button>
        </p>
      )
        : shown.map((x) => (folded ? (
          <details key={x.title} className="fold" open={x.open}>
            <summary><b>{x.title}</b><span>{x.items.map((i) => i.name).join(' · ')}</span></summary>
            <Cards items={x.items} />
          </details>
        ) : <section key={x.title} className="theme"><h3>{x.title}</h3><Cards items={x.items} /></section>))}
    </>
  )
}
export function Catalog({ title, lead, ...list }: { title: string; lead: string; themes: CatalogTheme[]; folded?: boolean }) {
  return <Modal wide title={title} lead={lead}><CatalogList {...list} /></Modal>
}
