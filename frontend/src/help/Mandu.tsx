import { useT } from '../i18n.ts'
import { Modal } from '../ui/Modal.tsx'

/** Só o que as fontes sustentam; onde elas discordam, o texto diz. */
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
      <p>{t('Mandu Ladino foi um líder indígena do início do século XVIII. Comandou uma revolta no Piauí, no Nordeste do Brasil, que alcançou também o Maranhão e o Ceará, contra a tomada das terras, as guerras e o cativeiro impostos pela colonização portuguesa.', 'Mandu Ladino was an Indigenous leader of the early 18th century. He led an uprising in Piauí, in the Northeast of Brazil, that also reached Maranhão and Ceará, against the seizure of land, the wars and the captivity imposed by Portuguese colonization.')}</p>
      <h3>{t('O nome dele', 'His name')}</h3>
      <p>{t('Mandu é uma forma de Manuel, o nome de batismo. “Ladino” era como os colonizadores chamavam indígenas e africanos que falavam português. Ele cresceu em um aldeamento de missionários; as fontes discordam se eram jesuítas ou capuchinhos, e também sobre o povo em que nasceu.', 'Mandu is a form of Manuel, his baptismal name. “Ladino” was what the colonizers called Indigenous and African people who spoke Portuguese. He grew up in a missionary settlement; the sources disagree on whether it was Jesuit or Capuchin, and also on the people he was born into.')}</p>
      <h3>{t('A revolta', 'The uprising')}</h3>
      <p>{t('Em 1712, os indígenas mataram o mestre de campo Antônio da Cunha Souto Maior, que comandava a guerra contra eles, e tomaram as armas da tropa. O episódio ficou conhecido como “levantamento geral dos tapuias do norte”. “Tapuia” não era o nome de um povo: era como os portugueses chamavam muitos povos diferentes do sertão, que ali lutaram juntos. O relato segue documentos da época estudados por Chambouleyron e Melo; em outra versão, a de Chaves, quem morreu foi um cabo da tropa, e Souto Maior estava no acampamento.', 'In 1712, Indigenous fighters killed Antônio da Cunha Souto Maior, the officer who led the war against them, and took the weapons of his troops. The episode became known as the “general uprising of the Tapuias of the north”. “Tapuia” was not the name of a people: it was what the Portuguese called many different peoples of the backlands, who fought together there. This account follows documents of the time studied by Chambouleyron and Melo; in another version, by Chaves, the man killed was a lower officer, and Souto Maior was at the camp.')}</p>
      <p>{t('A guerra durou anos, com várias expedições enviadas pelo governo do Maranhão. Mandu Ladino morreu perseguido, ao tentar atravessar o rio Parnaíba, entre 1717 e 1719, segundo a Universidade Federal Fluminense. A resistência indígena na região continuou depois dele.', 'The war lasted for years, with several expeditions sent by the government of Maranhão. Mandu Ladino died while being pursued, as he tried to cross the Parnaíba River, between 1717 and 1719, according to the Fluminense Federal University. Indigenous resistance in the region went on after him.')}</p>
      <h3>{t('Por que este nome', 'Why this name')}</h3>
      <p>{t('Programas pagos, feitos no norte global, dominam boa parte da análise de dados no mundo. Esta ferramenta é livre, gratuita e feita no Nordeste do Brasil. O nome homenageia quem, desta mesma região, não aceitou que de fora viesse a última palavra.', 'Paid programs made in the global north dominate much of the data analysis done around the world. This tool is free, open and made in the Northeast of Brazil. The name honors someone from this same region who did not accept that the last word should come from outside.')}</p>
      <h3>{t('Fontes', 'Sources')}</h3>
      <ul className="tips">
        {SOURCES.map(([text, link]) => <li key={link}>{text} <a href={link} target="_blank" rel="noreferrer">{t('Abrir', 'Open')}</a></li>)}
      </ul>
    </Modal>
  )
}
