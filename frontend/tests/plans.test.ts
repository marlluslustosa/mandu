import { describe, expect, it } from 'vitest'
import './recipes.ts'
import { estimate } from '../src/core/estimate.ts'
import { exampleOf, prefill, recipeFor } from '../src/data/prefill.ts'
import { institutional } from '../src/data/institutional.ts'
import { music } from '../src/data/music.ts'
import { politics } from '../src/data/politics.ts'
import { examples, openExample } from '../src/data/examples.ts'
import { planFor } from '../src/guide/plan.ts'
import { comparePublished } from '../src/guide/Published.tsx'
import { toEngine } from '../src/model/toEngine.ts'

/** Coeficientes do seminr 2.3 (modo A, esquema de caminhos), só com os casos completos. */
const seminr: Record<string, Record<string, number>> = {
  russett: { 'LAND>INSTABILITY': 0.204, 'INDUSTRY>INSTABILITY': -0.705 },
  beliefs: { 'TRADITION>POSITION': 0.464, 'OPENNESS>POSITION': -0.201 },
  candidates: { 'PARTY>GORE': -0.555, 'PARTY>BUSH': 0.509 },
  ukvote: { 'ECONOMY>BLAIR': 0.293, 'EUROPE>BLAIR': -0.235, 'ECONOMY>HAGUE': -0.142, 'EUROPE>HAGUE': 0.258, 'ECONOMY>KENNEDY': 0.071, 'EUROPE>KENNEDY': -0.095 },
  singers: { 'REAPPRAISAL>ANXIETY': -0.126, 'SUPPRESSION>ANXIETY': -0.141, 'ANXIETY>GRIT': -0.347, 'ANXIETY>FLOURISHING': -0.223, 'GRIT>FLOURISHING': 0.432 },
  stage: { 'MINDFULNESS>NEGATIVE': -0.369, 'MINDFULNESS>ANXIETY': -0.205, 'SELF>ANXIETY': 0.385, 'NEGATIVE>ANXIETY': 0.447 },
  reward: { 'EMOTION>ABSORPTION': 0.217, 'MOOD>ABSORPTION': 0.359, 'SOCIAL>ABSORPTION': 0.176, 'BODY>ABSORPTION': -0.006, 'SEEKING>ABSORPTION': 0.087 },
  musicians: { 'ESTEEM>ANXIETY': -0.589, 'ANXIETY>DEPRESSION': 0.45, 'ESTEEM>DEPRESSION': -0.445 },
  sat: { 'SAT>ACT': 0.627 },
  depression: { 'REJECTION>SADNESS': 0.648, 'REJECTION>BODY': 0.161, 'SADNESS>BODY': 0.432 },
  jobs: { 'HARDSHIP>BEFORE': 0.321, 'HARDSHIP>CONFIDENCE': 0.138, 'HARDSHIP>LATER': 0.097, 'BEFORE>CONFIDENCE': -0.206, 'BEFORE>LATER': 0.368, 'CONFIDENCE>LATER': -0.201 },
  protest: { 'RESPONSE>LIKING': 0.312, 'ANGER>LIKING': -0.337, 'SEXISM>LIKING': 0.068 },
  wellbeing: { 'STRESSBEFORE>STRESSAFTER': 0.706, 'SLEEPBEFORE>STRESSAFTER': 0.046, 'STRESSBEFORE>SLEEPAFTER': -0.15, 'SLEEPBEFORE>SLEEPAFTER': 0.355 },
  bosses: { 'BOSSSTRESS>BOSSJOY': -0.551, 'TEAMSTRESS>BOSSJOY': -0.079, 'BOSSSTRESS>TEAMJOY': -0.367, 'TEAMSTRESS>TEAMJOY': -0.452 },
  friends: { 'GIVEN>ONE': 0.507, 'RETURNED>ONE': 0.188, 'GIVEN>TWO': 0.319, 'RETURNED>TWO': 0.428 },
  taste: { 'ROOTS>CONSERVATIVE': 0.437, 'RHYTHM>CONSERVATIVE': -0.277 },
}

describe('exemplos com roteiro', () => {
  it('todo exemplo de avaliação institucional, ciência política e música abre com modelo e tem roteiro', () => {
    for (const e of [...institutional, ...politics, ...music]) {
      expect(e.models.length, e.id).toBeGreaterThan(0)
      expect(e.onData, e.id).toBe(false)
      expect(planFor(e).slice(0, 2), e.id).toEqual(['model:pls', 'model:bootstrap'])
    }
  })
  it.each(examples.map((e) => e.id))('%s: cada passo do roteiro tem pergunta e abre preenchido', async (id) => {
    for (const lang of ['pt', 'en'] as const) {
      const p = await openExample(exampleOf(id)!, lang)
      const plan = planFor(exampleOf(id)!)
      expect(plan.length).toBeGreaterThan(0)
      for (const key of plan) {
        if (!/pls|bootstrap|predict|ipma/.test(key)) expect(recipeFor(key, p), key).toBeDefined()
        if (key.startsWith('data:')) expect(Object.keys(prefill(key, p)), key).toContain('roles')
      }
    }
  })
  it.each(Object.keys(seminr))('%s: os coeficientes são os do seminr', async (id) => {
    const e = exampleOf(id)!
    const p = await openExample(e, 'pt')
    const { spec, data } = toEngine(p.models[0], p.dataset!, p.settings)
    const r = estimate(spec, data)
    // `ids` segue a ordem dos constructos do exemplo; `paths` é [origem][destino].
    const at = (k: string) => e.models[0].constructs.findIndex(([name]) => name === k)
    for (const [path, want] of Object.entries(seminr[id])) {
      const [a, b] = path.split('>')
      expect(Math.abs((r.paths[at(a)][at(b)] ?? 9) - want), `${path}: ${r.paths[at(a)][at(b)]}`).toBeLessThan(0.0015)
    }
  })
  it('avaliação institucional só tem estudos replicados', () => {
    for (const e of institutional) { expect(e.published?.paths.length, e.id).toBeGreaterThan(0); expect(e.drawn, e.id).toBeUndefined() }
  })
  it.each(institutional.map((e) => e.id))('%s: os nomes não se repetem em nenhum idioma', async (id) => {
    const e = exampleOf(id)!
    for (const lang of ['pt', 'en'] as const) {
      const p = await openExample(e, lang)
      for (const list of [p.dataset!.columns.map((c) => c.name), p.models[0].constructs.map((c) => c.name)]) expect(new Set(list).size).toBe(list.length)
      // Toda coluna do arquivo tem rótulo, e todo rótulo é usado.
      const raw = Object.keys(e.labels!)
      const used = new Set([...p.dataset!.columns, ...p.models[0].constructs].map((c) => c.name))
      expect(raw.filter((k) => !used.has(e.labels![k][lang]))).toEqual([])
    }
  })
  it.each(institutional.filter((e) => e.published).map((e) => e.id))('%s: os coeficientes são os do artigo', async (id) => {
    const e = exampleOf(id)!
    for (const lang of ['pt', 'en'] as const) {
      const p = await openExample(e, lang)
      const input = toEngine(p.models[0], p.dataset!, p.settings)
      const list = comparePublished(e, { input, estimate: estimate(input.spec, input.data) }, lang)
      expect(list.length).toBe(e.published!.paths.length)
      expect(list.filter((c) => !c.same)).toEqual([])
    }
  })
})
