import { describe, expect, it } from 'vitest'
import { compare } from '../src/stats/compare.ts'
import { exactBinomial, reference } from '../src/stats/reference.ts'
import { tukeyCritical, tukeyTail } from '../src/stats/tukey.ts'

const near = (a: number, b: number, e = 1e-6) => expect(Math.abs(a - b), `${a} e ${b}`).toBeLessThan(e)
// Referências calculadas com scipy.stats e statsmodels.
describe('amplitude studentizada', () => {
  it.each([[3.5, 3, 20, 0.055891849081749934], [1.2, 4, 7.5, 0.8303152462163377], [5.1, 10, 60, 0.02066770955841024], [4.2, 6, 5000, 0.03545127123277958], [8, 3, 2.3, 0.04056481668952139], [0.3, 3, 12, 0.9755479953093311]])('cauda em q=%s, k=%s, gl=%s', (q, k, v, p) => near(tukeyTail(q, k, v), p))
  it.each([[3, 20, 3.577934725220134], [5, 37.4, 4.052148717978389], [12, 300, 4.658592620443535]])('valor crítico para k=%s, gl=%s', (k, v, q) => near(tukeyCritical(0.05, k, v), q, 1e-5))
})
const g = {"g": [[8.7, 9.65, 13.33, 11.32, 6.72, 9.99, 8.75, 10.3, 6.78, 10.48, 10.47, 13.15], [13.27, 14.04, 6.03, 21.01, 4.34, 16.41, 10.68, 8.48, 9.37, 9.31, 13.52, 11.56, 17.93, 4.68, 11.99, 8.43, 15.1, 3.53, 10.63, 12.84], [9.05, 16.46, 14.04, 16.52, 16.38, 10.56, 11.11, 12.89, 15.74], [11.35, 9.79, 9.89, 9.7, 9.92, 10.26, 10.37, 12.56, 9.99, 10.21, 10.96, 9.55, 10.13, 10.51, 11.27]], "F": 2.6433297424114643, "p": 0.05885463467285591, "within": 525.3763572222223, "between": 80.11978563492055, "tukey": [[0.736728684596063, -1.8929917378749295, 4.2679917378749295], [0.05454442421517891, -0.05115830586690029, 7.3889360836446745], [0.22232352239499897, -0.9048175127398554, 5.867595290517629], [0.9819338857294837, -2.8066882291940765, 3.7280215625274096], [0.9081184706120031, -3.60836949981229, 2.154702833145623], [0.09087719753258894, -6.765267690419238, 0.34882324597479686]], "games": [[0.7529257847233964, -2.064913315346242, 4.439913315346242], [0.02655854610087771, 0.3847794659539976, 6.952998311823777], [0.3137710918980009, -1.3968806649750771, 6.359658442752851], [0.8858729712469144, -1.3955843655960818, 2.316917698929415], [0.8989128540953815, -3.6594951886739095, 2.2058285220072427], [0.040670026767144485, -6.280011178357084, -0.13643326608735684]], "bonferroni": [[1, -1.9961198068205759, 4.371119806820576], [0.06942130747279596, -0.17569728088343028, 7.513475058661204], [0.34321962656858507, -1.0181802343332143, 5.980958012110988], [1, -2.9160720645172873, 3.8374053978506204], [1, -3.704836975050842, 2.251170308384175], [0.12189707433714637, -6.884349727152788, 0.4679052827083474]], "student": [-0.8392001216298696, 0.40799475343568525, -4.07739298184034, 1.7023929818403403], "one": [1.6121574392849924, 0.13522452452268352, -0.3542848082106449, 2.294284808210646], "binom": [[3, 20, 0.5, 0.0025768280029296875], [17, 20, 0.5, 0.0025768280029296875], [7, 50, 0.25, 0.07398900632569533], [0, 10, 0.1, 0.6125795109999999], [10, 10, 0.6, 0.007724339200000001], [40, 900, 0.05, 0.49131289106597886], [12, 48, 0.25, 1.0], [5, 8, 0.99, 5.3933321197900146e-05], [300, 1000, 0.27, 0.03554292133957594]]}
const wide = (groups: number[][]) => [groups.flat(), groups.flatMap((v, i) => v.map(() => i))]
const run = (groups: number[][], o: object) => compare.finish(null as never, wide(groups), { roles: {}, ...o, variables: [{ name: 'y', role: 'outcomes' }, { name: 'g', role: 'group' }] }).outcomes[0]
describe('ANOVA tradicional e comparações entre pares', () => {
  it('soma dos quadrados, F e valor-p', () => {
    const r = run(g.g, { test: 'classic' })
    near(r.anova!.within, g.within); near(r.anova!.between, g.between); near(r.main!.stat, g.F); near(r.main!.p, g.p, 1e-9)
    expect(r.main!.classic).toBe(true)
    const welch = run(g.g, {})
    near(welch.other!.p, g.p, 1e-9); near(r.other!.p, welch.main!.p, 1e-12)
    expect(welch.post).toBeUndefined()
  })
  it.each(['tukey', 'games', 'bonferroni'] as const)('%s', (post) => {
    const r = run(g.g, { post })
    expect(r.post).toBe(post)
    r.pairs.forEach((x, i) => { near(x.holm, g[post][i][0], 1e-5); near(x.low, g[post][i][1], 1e-4); near(x.high, g[post][i][2], 1e-4) })
  })
  it('com dois grupos, o tradicional é o t de Student', () => {
    const r = run(g.g.slice(0, 2), { test: 'classic' })
    near(r.main!.stat, g.student[0]); near(r.main!.p, g.student[1], 1e-9)
    near(-r.pairs[0].high, g.student[2]); near(-r.pairs[0].low, g.student[3])
  })
  it('um grupo sem variação não quebra nenhum ajuste', () => {
    for (const post of ['tukey', 'games', 'bonferroni', 'holm']) for (const x of run([[1, 1, 1], [1, 1, 1], [2, 4, 5]], { post }).pairs) expect(x.holm === null || Number.isNaN(x.holm) || (x.holm >= 0 && x.holm <= 1)).toBe(true)
  })
})
describe('uma média ou uma proporção', () => {
  it('t de uma amostra', () => {
    const [m] = reference.finish(null as never, [[...g.g[0], null]], { roles: {}, measure: 'mean', value: 9, variables: [{ name: 'y', role: 'columns' }] }).means!
    near(m.stat, g.one[0]); near(m.p, g.one[1], 1e-9); near(m.low, g.one[2]); near(m.high, g.one[3])
    expect(m.excluded).toBe(1)
  })
  it.each(g.binom)('binomial exato: %s de %s contra %s', (x, n, q, p) => near(exactBinomial(x, n, q), p, 1e-8))
  it('a proporção é a da resposta escolhida', () => {
    const go = (target: 'last' | 'first') => reference.finish(null as never, [[1, 1, 2, 2, 2]], { roles: {}, measure: 'share', value: 50, target, variables: [{ name: 'y', role: 'columns', names: { 1: 'não', 2: 'sim' } }] }).shares![0]
    expect(go('last')).toMatchObject({ level: 'sim', count: 3, share: 0.6 })
    expect(go('first')).toMatchObject({ level: 'não', count: 2, share: 0.4 })
  })
})
