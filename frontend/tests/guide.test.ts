import { describe, expect, it } from 'vitest'
import './recipes.ts'
import { openExample } from '../src/data/examples.ts'
import { exampleOf } from '../src/data/prefill.ts'
import { keys, recipes, type Key, type Recipe } from '../src/data/recipes.ts'
import { keepGuide, keptGuideSchema, storedOf, wakeGuide } from '../src/guide/keep.ts'
import { undo } from '../src/guide/start.ts'
import { guidedRoles, guideSteps, targets, type Guide, type GuideForm, type Scene } from '../src/guide/steps.ts'
import { translator } from '../src/i18n.ts'
import { newProject, type Project } from '../src/state/project.ts'

const guide = (key: Key, recipe?: Recipe): Guide => ({ key, seen: [], before: [], ...(recipe ? { recipe } : {}) })
const scene: Scene = { revision: 'd1', model: null, view: 'data', section: '', dialog: null, selection: [], busy: false, results: [], fits: true }
const pt = translator('pt')
const now = (g: Guide, s: Partial<Scene>, form?: GuideForm) => guideSteps(g, { ...scene, ...s }, pt, form).find((x) => !x.done)?.id

describe('análise guiada', () => {
  it.each(keys)('%s: todos os passos têm texto e lugar na tela, nos dois idiomas', (key) => {
    for (const lang of ['pt', 'en'] as const) for (const recipe of [undefined, ...recipes[key]]) {
      const g = { ...guide(key, recipe), ...(recipe ? {} : { wait: '' }), ...(/formative|moderation|higher/.test(key) && recipe ? { redo: { on: 'x', construct: 'A', parts: ['B', 'C'] } } : {}) }
      const steps = guideSteps(g, { ...scene, fits: false }, translator(lang))
      expect(steps.length).toBeGreaterThan(3)
      expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length)
      for (const s of steps) {
        expect(s.title, s.id).toMatch(/\S/)
        expect(`${s.title} ${s.text}`, s.id).not.toMatch(/undefined|null|NaN|\[object/)
        expect(Object.keys(targets)).toContain(s.target)
        // Só o campo de uma janela que ainda não abriu fica sem explicação.
        if (!s.id.startsWith('field:')) expect(s.text, s.id).toMatch(/\S/)
      }
      expect(steps.filter((s) => s.stuck).length).toBe(key.startsWith('model:') && !/pls|formative|moderation|higher|ipma/.test(key) ? 1 : 0)
    }
  })
  it.each(['sheet', 'diagram', 'command'] as const)('na aparência %s, cada análise aponta um caminho que existe nos menus dela', (look) => {
    for (const key of keys) for (const lang of ['pt', 'en'] as const) for (const recipe of [undefined, ...recipes[key]]) {
      const steps = guideSteps(guide(key, recipe), { ...scene, look }, translator(lang))
      const paths = steps.filter((s) => s.target === 'menu')
      // No diagrama, o PLS-SEM e o que se faz no desenho terminam no botão Calcular, que está à vista.
      expect(paths, key).toHaveLength(look !== 'sheet' && /pls|formative|moderation|higher|ipma/.test(key) ? 0 : 1)
      for (const { path, text } of paths) {
        expect(path!.at).toHaveLength(path!.names.length)
        for (const n of path!.names) expect(text, key).toContain(n.replace(/…$/, ''))
      }
      expect(steps.map((s) => s.target)).not.toContain('more')
      expect(steps.map((s) => s.target)).not.toContain('other')
    }
  })
  it('no exemplo, o guia pede tudo o que a receita preenche: a conta é a mesma', () => {
    for (const key of keys) for (const recipe of recipes[key]) {
      const ids = guideSteps(guide(key, recipe), scene, pt).map((s) => s.id)
      for (const [role, names] of Object.entries(recipe.roles ?? {})) if (names?.length) expect(ids, `${key} ${recipe.example}`).toContain(`field:${role}`)
      if (key.startsWith('model:') && recipe.options) expect(ids, `${key} ${recipe.example}`).toContain('field:choice')
    }
  })
  it('o passo da vez vem da tela: fechar a janela volta, e resultado antigo não conta como novo', () => {
    const g = guide('data:compare', recipes['data:compare'][0])
    const roles = guidedRoles(g, pt).map((r) => `field:${r.key}`)
    expect(roles).toHaveLength(2)
    expect(now(g, {})).toBe('look')
    g.seen = ['look']
    expect(now(g, {})).toBe('open')
    expect(now(g, { dialog: { id: 'data-more' } })).toBe('pick')
    expect(now(g, { dialog: { id: 'data-analysis', analysis: 'compare' } })).toBe(roles[0])
    expect(now(g, { dialog: { id: 'data-analysis', analysis: 'regression' } })).toBe('open')
    g.seen.push(...roles)
    expect(now(g, { dialog: { id: 'data-analysis', analysis: 'compare' } })).toBe('start')
    expect(now(g, { dialog: null })).toBe('open')
    expect(now(g, { busy: true })).toBe('start')
    expect(now({ ...g, before: ['r1'] }, { results: ['r1'] })).toBe('open')
    expect(now({ ...g, before: ['r1'] }, { results: ['r1', 'r2'], view: 'report' })).toBe('advice')
    g.seen.push('advice', 'table', 'criteria')
    expect(now(g, { results: ['r2'], view: 'report' })).toBe('export')
    expect(now(g, { results: ['r2'], view: 'report', dialog: { id: 'analysis-report' } })).toBe('write')
    g.seen.push('write')
    expect(now(g, { results: ['r2'], view: 'report' })).toBeUndefined()
  })
  it('com os dados da pessoa, espera o arquivo e diz o que falta ao modelo', () => {
    const g: Guide = { ...guide('model:pcm'), wait: '' }
    expect(now(g, { revision: undefined })).toBe('import')
    expect(now(g, {})).toBe('look')
    g.seen = ['look']
    expect(now(g, {})).toBe('to-model')
    expect(now(g, { view: 'model' })).toBe('build')
    const c = (id: string) => ({ id, name: id, items: ['x'], mode: 'A' as const, x: 0, y: 0 })
    const model = { id: 'm', name: 'm', constructs: [c('a'), c('b')], paths: [], moderations: [] } as unknown as NonNullable<Scene['model']>
    expect(now(g, { view: 'model', model })).toBe('arrow')
    const linked = { ...model, paths: [{ id: 'p', source: 'a', target: 'b' }] }
    expect(now(g, { view: 'model', model: linked, error: 'B está solto' })).toBe('complete')
    expect(now(g, { view: 'model', model: linked, fits: false })).toBe('lacks')
    expect(now(g, { view: 'model', model: linked })).toBe('menu')
  })
  describe('o exemplo abre com o recurso, e o guia o retira para a pessoa fazer', () => {
    const task = { 'model:formative': 'mode', 'model:moderation': 'moderations', 'model:higher': 'dimensions' } as const
    it.each((Object.keys(task) as (keyof typeof task)[]).flatMap((k) => recipes[k].map((r) => [k, r.example, r] as const)))('%s com %s', async (key, _, recipe) => {
      const project = await openExample(exampleOf(recipe.example)!, 'pt', true, recipe.model)
      const full = project.models.find((m) => m.id === project.activeModel)!
      const has = { mode: full.constructs.some((c) => c.mode === 'B' && c.items.length > 1), moderations: full.moderations.length > 0, dimensions: full.constructs.some((c) => (c.dimensions?.length ?? 0) > 1) }
      expect(has[task[key]]).toBe(true)
      const { model, redo } = undo(key, full)
      expect(redo).toBeDefined()
      expect([...full.constructs, ...full.paths].map((x) => x.id)).toContain(redo!.on)
      const g = { ...guide(key, recipe), seen: ['meet'], redo }
      expect(now(g, { view: 'model', model })).toBe('select')
      expect(now(g, { view: 'model', model, selection: [redo!.on] })).toBe('feature')
      expect(now(g, { view: 'model', model: full })).toBe('calculate')
    })
  })
  it('recarregar a página não encerra o guia nem confunde o resultado antigo com o novo', () => {
    const base = newProject('P', 'M')
    const boot = (n: number) => ({ key: 'k', value: { samples: n } }) as never
    const withBoot = (n: number): Project => ({ ...base, results: { [base.activeModel]: { bootstrap: boot(n) } } })
    /** O que volta do navegador são cópias: nenhum objeto é o mesmo de antes. */
    const reload = (g: Guide, p: Project) => {
      const [kept, back] = [keptGuideSchema.parse(JSON.parse(JSON.stringify(keepGuide(g, p)))), JSON.parse(JSON.stringify(p)) as Project]
      const g2 = wakeGuide(kept, back)
      return { g: g2, step: now(g2, { model: null, results: storedOf(g2.key, back) }) }
    }
    const old = withBoot(500)
    const g: Guide = { key: 'model:bootstrap', seen: ['look'], before: storedOf('model:bootstrap', old) }
    expect(g.before).toHaveLength(1)
    const waiting = now(g, { results: storedOf(g.key, old) })
    expect(reload(g, old).step).toBe(waiting)
    // Calculou de novo e só depois recarregou: segue na leitura do resultado.
    const done = now(g, { results: storedOf(g.key, withBoot(1000)) })
    expect(done).not.toBe(waiting)
    expect(reload(g, withBoot(1000)).step).toBe(done)
    // Nas análises de dados vale o identificador, que não muda.
    const run = (uid: string) => ({ uid, id: 'compare', key: 'k', value: {}, options: { roles: {} } })
    const data: Guide = { key: 'data:compare', recipe: recipes['data:compare'][0], seen: ['look'], before: ['a'] }
    expect(reload(data, { ...base, dataRuns: [run('a')] }).step).toBe('open')
    expect(reload(data, { ...base, dataRuns: [run('a'), run('b')] }).step).toBe(now(data, { results: ['a', 'b'] }))
    // De uma versão em que a análise não existe, ou estragado: o guia não volta, e a página abre.
    expect(keptGuideSchema.safeParse({ ...keepGuide(data, base), key: 'data:nada' }).success).toBe(false)
  })
})
