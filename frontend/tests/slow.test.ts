import { describe, expect, it } from 'vitest'
import { slowIn, slowNote } from '../src/report/slow.ts'

const t = ((pt: string) => pt) as never
describe('aviso de demora no navegador', () => {
  it('reconhece o bootstrapping do seminr com muitas reamostras', () => {
    expect(slowIn('b <- bootstrap_model(seminr_model = m, nboot = 5000, cores = 1)', t)).toEqual(['bootstrapping do seminr com 5.000 reamostras'])
    expect(slowIn('b <- seminr::bootstrap_model(m,\n  nboot = 1e4)', t)).toHaveLength(1)
  })
  it('não avisa com poucas reamostras, em comentário, em texto ou em código comum', () => {
    for (const code of ['bootstrap_model(m, nboot = 100)', '# bootstrap_model(m, nboot = 5000)', 'cat("bootnet::bootnet(x)")', 'lm(y ~ x)', '']) expect(slowIn(code, t), code).toEqual([])
    expect(slowNote('lm(y ~ x)', t)).toBe('')
  })
  it('o aviso vai no alto do script e aponta para o R do computador', () => {
    const note = slowNote('b2 <- bootnet::bootnet(rede, nBoots = 50)\nassess_pos(m, 2)', t)
    expect(note).toContain('busca de segmentos (PLS-POS) e estabilidade da rede')
    expect(note).toContain('Usar o R do meu computador')
    expect(note.trim().split('\n').every((l) => l.startsWith('#'))).toBe(true)
  })
})
