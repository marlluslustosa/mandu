import { dataTopics } from '../dialogs/topics.ts'
import { translator, type Lang } from '../i18n.ts'
import { cards } from './cards.ts'
import type { P } from './types.ts'

interface Group { id: string; title: P; topics: string[] }
const groups: Group[] = [
  { id: 'inicio', title: ['Primeiros passos', 'First steps'], topics: ['guiada', 'qualteste', 'importar', 'exemplos', 'desenhar', 'bloqueado', 'relatorio', 'oquefaz'] },
  { id: 'quali', title: ['Venho da pesquisa qualitativa', 'I come from qualitative research'], topics: ['qualitativo', 'entrevistas', 'analogias', 'codigos', 'misto', 'lerartigo'] },
  { id: 'basico', title: ['O básico de estatística', 'The basics of statistics'], topics: ['estatistica', 'variavel', 'tiposvariavel', 'causaresultado', 'media', 'dispersao', 'populacao', 'erropadrao', 'graus', 'causalidade', 'parametrico'] },
  { id: 'desenhar', title: ['Montar um modelo de pesquisa', 'Build a research model'], topics: ['sem', 'constructo', 'indicador', 'hipotese', 'reflexivo', 'formativo', 'itemunico', 'quantositens', 'ordem', 'pls', 'cbsem', 'plsc'] },
  { id: 'medir', title: ['Ver se as perguntas medem bem', 'See whether the questions measure well'], topics: ['carga', 'peso', 'alfa', 'rhoa', 'rhoc', 'ave', 'convergente', 'htmt', 'discriminante', 'fornell', 'cruzada', 'vies', 'cta', 'redundancia'] },
  { id: 'setas', title: ['Ler as setas e testar hipóteses', 'Read the arrows and test hypotheses'], topics: ['caminho', 'padronizado', 'bootstrap', 'valorp', 'valort', 'ic', 'vif', 'controle', 'indireto', 'total', 'mediacao', 'pcm', 'moderacao'] },
  { id: 'explicar', title: ['Explicar, prever e decidir', 'Explain, predict and decide'], topics: ['r2', 'r2aj', 'f2', 'plspredict', 'q2predict', 'q2', 'cvpat', 'srmr', 'nfi', 'ajusteexato', 'ipma'] },
  { id: 'modelo', title: ['Ir além com o modelo', 'Go further with the model'], topics: ['amostra', 'poder', 'grupos', 'micom', 'invariancia', 'fimix', 'pos', 'arvore', 'aninhado', 'modelos', 'plausibilidade', 'curvas', 'copula', 'nca', 'qca'] },
  { id: 'arrumar', title: ['Arrumar os dados', 'Prepare the data'], topics: ['palavras', 'inverter', 'trocarvalores', 'juntar', 'formula', 'arquivos', 'formato', 'filtrar', 'dividir', 'ponderar', 'editardado', 'substituir', 'escores'] },
  { id: 'desenho', title: ['Mexer no desenho', 'Work on the drawing'], topics: ['montar', 'conectar', 'renomear', 'apagar', 'tirarindicador', 'organizar', 'rotulos', 'figura', 'modelotexto', 'versoes', 'desfazer'] },
  { id: 'guardar', title: ['Calcular, guardar e entregar', 'Calculate, save and deliver'], topics: ['calcular', 'configurar', 'semente', 'demora', 'sumiu', 'sinal', 'relatorioanalise', 'exportar', 'salvar', 'passos', 'refazer', 'replicacao', 'codigor', 'conferir', 'rlocal', 'citar'] },
  { id: 'escrita', title: ['Escrever e responder à banca', 'Write up and answer reviewers'], topics: ['escrever', 'revisor', 'naodeu'] },
  { id: 'ferramenta', title: ['Sobre a ferramenta', 'About the tool'], topics: ['privacidade', 'seminternet', 'instalar', 'celular', 'idioma', 'aparencia', 'atalhos', 'videos', 'spss', 'smartpls', 'stata', 'rstudio', 'sobre', 'mandu', 'contato', 'chat'] },
]
/** Fichas sem análise própria que pertencem a um tema de análise. */
const extra: Record<string, string[]> = { compare: ['efeito'], reliability: ['likert'] }

/** Todos os assuntos, na ordem do menu e com os mesmos temas da janela de análises. */
export function mapOf(lang: Lang): { id: string; title: string; topics: string[] }[] {
  const t = translator(lang)
  const written = groups.map(({ id, title, topics }) => ({ id, title: title[lang === 'pt' ? 0 : 1], topics }))
  const themes = dataTopics(t).map(({ title, ids }, k) => ({
    id: `dados${k}`, title,
    topics: ids.flatMap((id) => [...Object.keys(cards).filter((c) => cards[c].run === `data:${id}` && !groups.some((g) => g.topics.includes(c))), ...(extra[id] ?? [])]),
  }))
  return [...written.slice(0, 8), ...themes, ...written.slice(8)]
}
/** Os assuntos do mesmo grupo, começando pelo seguinte. */
export function groupOf(topic: string): string[] {
  const list = groups.find((g) => g.topics.includes(topic))?.topics ?? []
  const at = list.indexOf(topic)
  return [...list.slice(at + 1), ...list.slice(0, Math.max(0, at))]
}
