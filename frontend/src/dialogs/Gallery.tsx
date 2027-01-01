import { useState } from 'react'
import { exampleOf } from '../data/prefill.ts'
import { recipes, type Key } from '../data/recipes.ts'
import { samples } from '../data/samples.ts'
import { useT } from '../i18n.ts'
import { startRecipe } from '../ui/recipes.ts'
import { ExampleList } from './InfoDialogs.tsx'
import { allTopics, describe } from './topics.ts'
import { useSearch } from './useSearch.ts'

/** Uma análise com os seus exemplos: cada botão abre os dados com a janela preenchida. */
function Ready({ id }: { id: Key }) {
  const { t, x } = useT()
  const d = describe(id, t)
  return (
    <li>
      <h4>{d.question}</h4>
      <p>{d.name}</p>
      {recipes[id].map((r, i, all) => (
        <button key={r.ask.pt} data-recipe={`${id} ${r.example}${all.slice(0, i).some((y) => y.example === r.example) ? ` ${i}` : ''}`} onClick={() => void startRecipe(id, r)}>
          <b>{x(r.ask)}</b><small>{x(exampleOf(r.example)!.title)}</small>
        </button>
      ))}
    </li>
  )
}

/** Exemplos prontos para cada análise da ferramenta, por tema. */
export function Gallery() {
  const { t, x } = useT()
  const [find, setFind] = useState('')
  const search = useSearch()
  const words = find.trim()
  const topics = allTopics(t)
  const text = (k: Key, title: string) => { const d = describe(k, t); return [title, d.question, d.lead, d.name, ...recipes[k].flatMap((r) => [x(r.ask), x(exampleOf(r.example)!.title)])].join(' ') }
  const found = words ? search(find, topics.flatMap((g) => g.keys.map((key) => ({ key, text: text(key, g.title) })))) : []
  return (
    <div className="gallery">
      <input type="search" className="find" value={find} placeholder={t('Buscar: média, qui-quadrado, Cronbach…', 'Search: mean, chi-square, Cronbach…')} aria-label={t('Buscar exemplo', 'Search example')} onChange={(e) => setFind(e.target.value)} />
      {words ? found.length ? <ul className="ready">{found.map(({ key }) => <Ready key={key} id={key} />)}</ul> : <p className="notice">{t('Nada encontrado. Tente outra palavra ou apague a busca para ver os temas.', 'Nothing found. Try another word or clear the search to see the topics.')}</p>
        : topics.map((g) => (
          <details key={g.title} className="fold">
            <summary><b>{g.title}</b><span>{g.keys.map((k) => describe(k, t).name).join(' · ')}</span></summary>
            <ul className="ready">{g.keys.map((k) => <Ready key={k} id={k} />)}</ul>
          </details>
        ))}
      {words ? null : (
        <details className="fold">
          <summary><b>{t('Só abrir os dados e explorar', 'Just open the data and explore')}</b><span>{t(`${samples.length} conjuntos de dados`, `${samples.length} data sets`)}</span></summary>
          <ExampleList of={samples} />
        </details>
      )}
    </div>
  )
}
