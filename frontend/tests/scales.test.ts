import { expect, it } from 'vitest'
import { toNumbers, wordScales } from '../src/data/scales.ts'
import type { Column } from '../src/model/types.ts'

const col = (name: string, answers: (string | null)[], times = 1): Column => ({ name, kind: 'text', values: Array.from({ length: times }, () => answers).flat() })
/** As respostas na ordem dos seus números, com o primeiro e o último. */
const seen = (...answers: string[][]) => wordScales(answers.map((a, i) => col(`p${i}`, a))).map((s) => s.levels.map(([a, v]) => `${v ?? '–'} ${a}`))
const inOrder = (answers: string[]) => {
  // Embaralhadas: a ordem não pode vir do arquivo.
  const mixed = [...answers].sort((a, b) => (a.length * 7 + a.charCodeAt(1)) % 13 - (b.length * 7 + b.charCodeAt(1)) % 13)
  expect(seen(mixed), answers.join(' | ')).toEqual([answers.map((a, i) => `${i + 1} ${a}`)])
}

it('reconhece as escalas de resposta mais usadas, em português e em inglês, na ordem certa', () => {
  for (const s of `
    Discordo totalmente|Discordo|Nem concordo nem discordo|Concordo|Concordo totalmente
    Discordo totalmente|Discordo parcialmente|Não concordo nem discordo|Concordo parcialmente|Concordo totalmente
    Discordo totalmente|Discordo|Discordo parcialmente|Neutro|Concordo parcialmente|Concordo|Concordo totalmente
    Discordo plenamente|Discordo em parte|Indiferente|Concordo em parte|Concordo plenamente
    Discordo muito|Discordo pouco|Concordo pouco|Concordo muito
    Discordo fortemente|Discordo moderadamente|Discordo levemente|Concordo levemente|Concordo moderadamente|Concordo fortemente
    Não concordo|Concordo parcialmente|Concordo totalmente
    Muito insatisfeito|Insatisfeito|Neutro|Satisfeito|Muito satisfeito
    Muito insatisfeito(a)|Insatisfeito(a)|Nem satisfeito(a) nem insatisfeito(a)|Satisfeito(a)|Muito satisfeito(a)
    Insatisfeito|Pouco satisfeito|Satisfeito|Muito satisfeito
    Nada satisfeito|Pouco satisfeito|Satisfeito|Muito satisfeito|Totalmente satisfeito
    Nunca|Raramente|Às vezes|Frequentemente|Sempre
    Nunca|Quase nunca|Às vezes|Quase sempre|Sempre
    Nunca|Raras vezes|Algumas vezes|Muitas vezes|Sempre
    Péssimo|Ruim|Regular|Bom|Ótimo
    Muito ruim|Ruim|Nem ruim nem bom|Bom|Muito bom
    Péssima|Ruim|Regular|Boa|Excelente
    Nada importante|Pouco importante|Importante|Muito importante|Extremamente importante
    Sem importância|Pouca importância|Muita importância
    Nada|Pouco|Mais ou menos|Muito|Extremamente
    Nem um pouco|Um pouco|Moderadamente|Bastante|Extremamente
    Muito improvável|Improvável|Neutro|Provável|Muito provável
    Nada provável|Pouco provável|Provável|Muito provável
    Muito difícil|Difícil|Neutro|Fácil|Muito fácil
    Muito baixo|Baixo|Médio|Alto|Muito alto
    Piorou muito|Piorou|Ficou igual|Melhorou|Melhorou muito
    Strongly disagree|Disagree|Neither agree nor disagree|Agree|Strongly agree
    Strongly disagree|Disagree|Somewhat disagree|Neutral|Somewhat agree|Agree|Strongly agree
    Completely disagree|Moderately disagree|Slightly disagree|Slightly agree|Moderately agree|Completely agree
    Very dissatisfied|Dissatisfied|Neutral|Satisfied|Very satisfied
    Never|Rarely|Sometimes|Often|Always
    Never|Seldom|Occasionally|Frequently|Almost always
    Very poor|Poor|Fair|Good|Excellent
    Not at all|A little|Somewhat|Quite a bit|Extremely
    Not at all important|Slightly important|Moderately important|Important|Very important
    Very unlikely|Unlikely|Neutral|Likely|Very likely
    None of the time|A little of the time|Some of the time|Most of the time|All of the time
    Totalmente em desacordo|Em desacordo|Nem de acordo nem em desacordo|De acordo|Totalmente de acordo
    Discordo totalmente|Discordo|Neutro (nem concordo, nem discordo)|Concordo|Concordo totalmente
    Nunca ou quase nunca|Às vezes|Sempre ou quase sempre
    Nenhum|Leve|Moderado|Intenso|Muito intenso
    Leve|Moderado|Grave
    Fraco|Regular|Bom|Ótimo
    Não|Sim, parcialmente|Sim, totalmente
    Much worse|Worse|About the same|Better|Much better
  `.trim().split('\n')) inOrder(s.trim().split('|'))
})
it('conta os lugares que ninguém marcou quando a outra metade os revela', () => {
  expect(seen(['Neutro', 'Concordo', 'Concordo totalmente'])).toEqual([['3 Neutro', '4 Concordo', '5 Concordo totalmente']])
  // Uma pergunta em que faltou uma resposta usa os números das outras.
  expect(seen(['Discordo', 'Concordo', 'Concordo totalmente'], ['Discordo totalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo totalmente'])).toHaveLength(1)
  // Sem o par do outro lado, a escala é a que apareceu.
  expect(seen(['Discordo totalmente', 'Discordo', 'Neutro', 'Concordo parcialmente', 'Concordo totalmente'])[0].at(-1)).toBe('5 Concordo totalmente')
})
it('“não sei” e “não se aplica” viram resposta em branco', () => {
  expect(seen(['Discordo', 'Neutro', 'Concordo', 'Não sei', 'Não se aplica'])).toEqual([['1 Discordo', '2 Neutro', '3 Concordo', '– Não sei', '– Não se aplica']])
  const [c] = toNumbers([col('p0', ['Discordo', null, 'Não sei', 'Neutro', 'Concordo'])], wordScales([col('p0', ['Discordo', null, 'Não sei', 'Neutro', 'Concordo'])]))
  expect(c).toEqual({ name: 'p0', kind: 'number', values: [1, null, null, 2, 3] })
})
it('o número que já vem na resposta é respeitado', () => {
  expect(seen(['5 - Concordo totalmente', '2', '3', '1 - Discordo totalmente', '4'])).toEqual([['1 1 - Discordo totalmente', '2 2', '3 3', '4 4', '5 5 - Concordo totalmente']])
  // Quem numerou ao contrário fica com o que escreveu.
  expect(seen(['1. Concordo totalmente', '2. Concordo', '3. Neutro', '4. Discordo'])[0][0]).toBe('1 1. Concordo totalmente')
  expect(seen(['Nunca (0)', 'Às vezes (1)', 'Sempre (2)'])).toEqual([['0 Nunca (0)', '1 Às vezes (1)', '2 Sempre (2)']])
})
it('escalas de 5 e de 7 respostas na mesma base não se misturam', () => {
  const five = ['Discordo totalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo totalmente']
  const seven = ['Discordo totalmente', 'Discordo', 'Discordo parcialmente', 'Neutro', 'Concordo parcialmente', 'Concordo', 'Concordo totalmente']
  const s = wordScales([...['a', 'b', 'c'].map((n) => col(n, five, 20)), ...['d', 'e', 'f'].map((n) => col(n, seven, 20))])
  expect(s.map((x) => [x.columns.join(''), x.levels.length])).toEqual([['def', 7], ['abc', 5]])
  // Com poucas pessoas, a falta de uma resposta é acaso: continua uma escala só.
  expect(wordScales([...['a', 'b', 'c'].map((n) => col(n, ['Discordo', 'Concordo', 'Concordo totalmente'])), col('d', five), col('e', five)])).toHaveLength(1)
})
it('categorias, textos e perguntas de sim ou não ficam como estão', () => {
  for (const s of `
    Sim|Não
    Sim|Não|Talvez
    Masculino|Feminino|Prefiro não dizer
    Solteiro|Casado|Divorciado|Viúvo
    1 - Solteiro|2 - Casado|3 - Divorciado
    Ensino fundamental|Ensino médio|Ensino superior|Pós-graduação
    18 a 25 anos|26 a 35 anos|36 a 45 anos|Mais de 45 anos
    1 a 3 salários|4 a 6 salários|Mais de 6 salários
    1-3 anos|4-6 anos|7-9 anos
    Norte|Nordeste|Sul|Sudeste|Centro-Oeste
    Concordo|Discordo
    Verdadeiro|Falso
    A favor|Contra
    Concordo totalmente|Concordo plenamente|Discordo
    Concordo com a primeira|Concordo com a segunda|Nenhuma das duas
    Muito bom, mas caro|Bom|Não voltaria
    25/12/2026 10:17:11|25/12/2026 10:18:22|26/12/2026 08:00:01
    Totalmente remoto|Parcialmente remoto|Presencial
    Baixa renda|Média renda|Alta renda
    Nenhum|Um|Dois|Três ou mais
  `.trim().split('\n')) expect(seen(s.trim().split('|')), s).toEqual([])
  expect(wordScales([{ name: 'x', kind: 'number', values: [1, 2, 3] }, col('vazia', [null, null])])).toEqual([])
})
