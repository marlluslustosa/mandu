import { describe, expect, it } from 'vitest'
import { buildAnalysis } from '../src/document/analysis.ts'
import { translator } from '../src/i18n.ts'
import { explain } from '../src/state/analysis.ts'
import { dataAnalysisIds } from '../src/stats/compute.ts'
import { dataDefinition } from '../src/stats/index.ts'
import { analysisIds } from '../src/analyses/compute.ts'
import { Dice, drawData, drawOptions, runData, type Explain, type Write } from './fuzz.ts'
import { drawProject, runModel } from './fuzzModel.ts'

/**
 * Tabelas, modelos e pedidos sorteados, com nomes, respostas e buracos difíceis, em todas as análises.
 * Cada caso precisa terminar com um resultado limpo ou com um aviso que diga o que fazer.
 * Para procurar mais: FUZZ=50 FUZZ_FROM=1000 npx vitest run tests/fuzz.test.ts
 */
const [from, count] = [Number(process.env.FUZZ_FROM ?? 1), Number(process.env.FUZZ ?? 2)]
const cover = { title: '', author: '', institution: '', program: '', city: '', year: '2026' } as never
const say: Explain = (e, lang) => explain(e, translator(lang))
const write: Write = (project, results, lang) => buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) })

describe('casos sorteados', () => {
  it.each(dataAnalysisIds)('%s', (id) => {
    for (let seed = from; seed < from + count; seed++) for (let k = 0; k < 40; k++) {
      const d = new Dice(seed * 1000 + id.length * 7 + k * 1e6)
      const data = drawData(d, id === 'types' ? 60 : 200)
      const o = drawOptions(id, data, d)
      if (!o || dataDefinition(id, translator('pt')).plan?.(o, data)?.blocked) continue
      const r = runData(id, data, o, d, say, write)
      expect(r.problems, `semente ${seed}, tentativa ${k}`).toEqual([])
      break
    }
  }, 60_000 + 20_000 * count)
  /** Do desenho ao relatório: aviso, cálculo inteiro e em blocos, guardar e reabrir, textos e código R nos dois idiomas. */
  it.each(analysisIds)('modelo com %s', (id) => {
    for (let seed = from; seed < from + count / 2; seed++) for (let k = 0; k < 60; k++) {
      const d = new Dice(seed * 1000 + id.length * 11 + k * 1e6)
      const r = runModel(drawProject(d, k % 2 === 0), d, say, write, [id])
      expect(r.problems, `semente ${seed}, tentativa ${k}`).toEqual([])
      if (r.done.length) break
    }
  }, 60_000 + 30_000 * count)
})
