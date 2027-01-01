import { describe, expect, it } from 'vitest'
import { buildAnalysis } from '../src/document/analysis.ts'
import { translator } from '../src/i18n.ts'
import { tidyNew } from '../src/data/prepare.ts'
import { explain } from '../src/state/analysis.ts'
import { dataAnalysisIds } from '../src/stats/compute.ts'
import { dataDefinition } from '../src/stats/index.ts'
import { defects, goodSheet, look, open, toFile, type Format } from './badsheets.ts'
import { Dice, drawOptions, runData, type Explain, type Write } from './fuzz.ts'

/** A rede neural e o log-linear ficam de fora pela demora; tests/fuzz.test.ts já os cobre. Para procurar mais: SHEETS=10 SHEETS_FROM=100 npx vitest run tests/badsheets.run.test.ts */
const [from, count] = [Number(process.env.SHEETS_FROM ?? 1), Number(process.env.SHEETS ?? 1)]
const formats: Format[] = ['csv;', 'csv,', 'tsv', 'xlsx']

describe('analisar o que veio de uma planilha com defeito', () => {
  /** Quem importa sem responder às dúvidas também precisa chegar a um resultado, ou a um aviso que se entenda. */
  const cover = { title: '', author: '', institution: '', program: '', city: '', year: '2026' } as never
  const say: Explain = (e, lang) => explain(e, translator(lang))
  const write: Write = (project, results, lang) => buildAnalysis({ project, results, cover, lang, now: new Date(2026, 11, 25) })
  it.each(Object.keys(defects).filter((k) => k !== 'só o cabeçalho'))('análises depois de: %s', async (name) => {
    for (let seed = from; seed < from + count; seed++) {
      const d = new Dice(seed * 104729 + name.length * 17)
      const tb = await open(toFile(defects[name](goodSheet(d), d), d.one(formats)))
      const { codes, findings } = look(tb)
      const data = tidyNew({ revision: 'd', name: 'x', rows: tb.rows, columns: tb.columns, missingCodes: codes }, findings)
      let done = 0
      for (const id of d.shuffle(dataAnalysisIds.filter((x) => x !== 'neural' && x !== 'loglinear'))) {
        if (done >= 2) break
        const o = drawOptions(id, data, d)
        if (!o || dataDefinition(id, translator('pt')).plan?.(o, data)?.blocked) continue
        done++
        expect(runData(id, data, o, d, say, write).problems, `${id}, semente ${seed}`).toEqual([])
      }
    }
  }, 60_000 + 60_000 * count)
})
