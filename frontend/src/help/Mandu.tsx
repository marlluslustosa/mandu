import { useT } from '../i18n.ts'
import { Modal } from '../ui/Modal.tsx'

/** Só o que as fontes sustentam. O número entre colchetes no texto é a posição da fonte nesta lista. */
const SOURCES: [string, string][] = [
  ['Chambouleyron, R., & Melo, V. S. de (2013). Governadores e índios, guerras e terras entre o Maranhão e o Piauí (primeira metade do século XVIII). Revista de História, 168, 167–200.', 'https://doi.org/10.11606/issn.2316-9141.v0i168p167-200'],
  ['Vitório, M. C., & Lopes, S. A. T. (2021). Mandu Ladino, de Castelo Branco: resistência indígena no Sertão de Dentro. Humana Res, 1(4), 5–20.', 'https://revistahumanares.uespi.br/index.php/HumanaRes/article/download/92/58/'],
  ['Universidade Federal Fluminense (2022). Revolta de Mandu Ladino. Impressões Rebeldes.', 'https://www.historia.uff.br/impressoesrebeldes/revolta/revolta-de-mandu-ladino/'],
  ['Encyclopedia.com. Mandu Ladino (?–1719).', 'https://www.encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/mandu-ladino-1719'],
  ['Benedito, M. (2019). Quem foi Mandu Ladino? Brasil de Fato.', 'https://www.brasildefato.com.br/2019/02/27/quem-foi-mandu-ladino/'],
]

export function Mandu() {
  const { t } = useT()
  return (
    <Modal title={t('Quem foi Mandu Ladino', 'Who was Mandu Ladino')}>
      <img className="portrait" src="mandu.svg" alt={t('Desenho de Mandu Ladino de perfil, com cabelo comprido e faixa na testa', 'Drawing of Mandu Ladino in profile, with long hair and a headband')} />
      <p>{t('Mandu Ladino foi um líder indígena do início do século XVIII. Comandou uma revolta no Piauí, no Nordeste do Brasil, que alcançou também o Maranhão e o Ceará, contra a tomada das terras, as guerras e o cativeiro impostos pela colonização portuguesa [1, 4].', 'Mandu Ladino was an Indigenous leader of the early 18th century. He led an uprising in Piauí, in the Northeast of Brazil, that also reached Maranhão and Ceará, against the seizure of land, the wars and the captivity imposed by Portuguese colonization [1, 4].')}</p>
      <h3>{t('O nome dele', 'His name')}</h3>
      <p>{t('Mandu é uma forma de Manuel, o nome de batismo. “Ladino” era como os colonizadores chamavam indígenas e africanos que falavam português [5]. Ele cresceu em um aldeamento de missionários, jesuítas em alguns relatos [3, 4] e capuchinhos em outros [2, 5]. Também não há certeza sobre o povo em que nasceu.', 'Mandu is a form of Manuel, his baptismal name. “Ladino” was what the colonizers called Indigenous and African people who spoke Portuguese [5]. He grew up in a missionary settlement, Jesuit in some accounts [3, 4] and Capuchin in others [2, 5]. The people he was born into is also uncertain.')}</p>
      <h3>{t('A revolta', 'The uprising')}</h3>
      <p>{t('Em 1712, os indígenas mataram o mestre de campo Antônio da Cunha Souto Maior, que comandava a guerra contra eles, e tomaram as armas da tropa. O episódio ficou conhecido como “levantamento geral dos tapuias do norte” [1]. “Tapuia” não era o nome de um povo: era como os portugueses chamavam muitos povos diferentes do sertão, que ali lutaram juntos.', 'In 1712, Indigenous fighters killed Antônio da Cunha Souto Maior, the officer who led the war against them, and took the weapons of his troops. The episode became known as the “general uprising of the Tapuias of the north” [1]. “Tapuia” was not the name of a people: it was what the Portuguese called many different peoples of the backlands, who fought together there.')}</p>
      <p>{t('A guerra durou anos, com várias expedições enviadas pelo governo do Maranhão. Mandu Ladino morreu perseguido, ao tentar atravessar o rio Parnaíba, entre 1717 e 1719 [3]. A resistência indígena na região continuou depois dele.', 'The war lasted for years, with several expeditions sent by the government of Maranhão. Mandu Ladino died while being pursued, as he tried to cross the Parnaíba River, between 1717 and 1719 [3]. Indigenous resistance in the region went on after him.')}</p>
      <h3>{t('Por que este nome', 'Why this name')}</h3>
      <p>{t('Programas pagos, feitos no norte global, dominam boa parte da análise de dados no mundo. Esta ferramenta é livre, gratuita e feita no Nordeste do Brasil. O nome homenageia quem, desta mesma região, não aceitou que de fora viesse a última palavra.', 'Paid programs made in the global north dominate much of the data analysis done around the world. This tool is free, open and made in the Northeast of Brazil. The name honors someone from this same region who did not accept that the last word should come from outside.')}</p>
      <p className="hint">{t('O desenho é uma representação, inspirada na estátua dele na Central de Artesanato de Teresina.', 'The drawing is a representation, inspired by his statue at the Handicraft Center in Teresina.')}</p>
      <h3>{t('Fontes', 'Sources')}</h3>
      <ul className="tips">
        {SOURCES.map(([text, link], i) => <li key={link}>[{i + 1}] {text} <a href={link} target="_blank" rel="noreferrer">{t('Abrir', 'Open')}</a></li>)}
      </ul>
    </Modal>
  )
}
