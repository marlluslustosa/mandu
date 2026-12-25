import { useState } from 'react'
import { exampleOf } from '../data/prefill.ts'
import { recipes, type Key } from '../data/recipes.ts'
import { samples } from '../data/samples.ts'
import { useT } from '../i18n.ts'
import { startRecipe } from '../ui/recipes.ts'
import { plain } from './Catalog.tsx'
import { ExampleList } from './InfoDialogs.tsx'
import { allTopics, describe } from './topics.ts'

/** Uma análise com os seus exemplos: cada botão abre os dados com a janela preenchida. */
function Ready({ id }: { id: Key }) {
  const { t, x } = useT()
  const d = describe(id, t)
  return (
    <li>
      <h4>{d.question}</h4>
      <p>{d.name}</p>
      {recipes[id].map((r) => (
        <button key={r.example} data-recipe={`${id} ${r.example}`} onClick={() => void startRecipe(id, r)}>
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
  const words = plain(find).split(/\s+/).filter(Boolean)
  const topics = allTopics(t)
  const text = (k: Key, title: string) => { const d = describe(k, t); return plain([title, d.question, d.lead, d.name, ...recipes[k].flatMap((r) => [x(r.ask), x(exampleOf(r.example)!.title)])].join(' ')) }
  const found = words.length ? topics.flatMap((g) => g.keys.filter((k) => { const all = text(k, g.title); return words.every((w) => all.includes(w)) })) : []
  return (
    <div className="gallery">
      <input type="search" className="find" value={find} placeholder={t('Buscar: média, grupo, rede, tempo…', 'Search: mean, group, network, time…')} aria-label={t('Buscar exemplo', 'Search example')} onChange={(e) => setFind(e.target.value)} />
      {words.length ? found.length ? <ul className="ready">{found.map((k) => <Ready key={k} id={k} />)}</ul> : <p className="notice">{t('Nada encontrado. Tente outra palavra ou apague a busca para ver os temas.', 'Nothing found. Try another word or clear the search to see the topics.')}</p>
        : topics.map((g) => (
          <details key={g.title} className="fold">
            <summary><b>{g.title}</b><span>{g.keys.map((k) => describe(k, t).name).join(' · ')}</span></summary>
            <ul className="ready">{g.keys.map((k) => <Ready key={k} id={k} />)}</ul>
          </details>
        ))}
      {words.length ? null : (
        <details className="fold">
          <summary><b>{t('Só abrir os dados e explorar', 'Just open the data and explore')}</b><span>{t(`${samples.length} conjuntos de dados`, `${samples.length} data sets`)}</span></summary>
          <ExampleList of={samples} />
        </details>
      )}
    </div>
  )
}
