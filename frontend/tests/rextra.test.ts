import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { recipes, type Key } from '../src/data/recipes.ts'
import { translator } from '../src/i18n.ts'
import { rData, rObjects, rScript, sourceOf } from '../src/report/rcode.ts'
import type { BootstrapSummary } from '../src/state/project.ts'
import { allData } from '../src/stats/columns.ts'
import { allName, runScript } from '../src/stats/index.ts'
import type { DataOptions } from '../src/stats/types.ts'
import { follow } from './recipes.ts'

/* eslint-disable @typescript-eslint/no-explicit-any -- cada análise tem o seu formato de resultado. */
type Case = [key: Key, packages: string[], expected: (v: any) => number[], near?: number]
/** O print do seminr encurta os números para três ou quatro casas. */
const SHORT = 6e-4
const cases: Case[] = [
  ['model:exactFit', [], (v) => ['saturated', 'estimated'].flatMap((k) => ['srmr', 'dUls', 'dG'].flatMap((m) => [v[k][m].value, v[k][m].hi95]))],
  ['model:groups', [], (v) => [...v.constructs.filter((c: any) => !c.single).flatMap((c: any) => [c.c, c.bound, c.p, c.mean.value, c.mean.p, c.variance.value, c.variance.p]), ...v.paths.map((p: any) => p.a - p.b)], SHORT],
  ['model:redundancy', [], (v) => [v.path.original, v.path.sd], SHORT],
  ['model:tree', ['genpathmox'], (v) => v.segments.flatMap((s: any) => [...s.r2, ...s.paths])],
  ['model:pos', ['seminrExtras'], (v) => v.segments.flatMap((s: any) => [...s.r2, ...s.paths]), SHORT],
  ['model:models', ['seminrExtras'], (v) => v.outcomes.flatMap((o: any) => o.models.flatMap((m: any) => [m.bic, m.aic]))],
  ['model:nested', ['lmerTest'], (v) => v.paths.flatMap((p: any) => [p.b, p.se]), 1e-4],
  ['model:invariance', ['lavaan'], (v) => v.steps.flatMap((s: any) => (s.change ? [s.change.chi2, s.change.p] : [])), 1e-3],
  ['model:simulation', [], () => []],
  ['data:synthetic', ['kernlab', 'Synth'], (v) => [v.effect.mean, v.p], 1e-2],
  // A floresta sorteia de outro jeito: aqui vale o código rodar e as explicações saírem parecidas.
  ['data:forest', ['ranger', 'treeshap'], (v) => [...v.shap.mean].sort((a: number, b: number) => b - a).slice(0, 1), 0.03],
]
const has = (packages: string[]) => spawnSync('Rscript', ['-e', `for (p in c(${['seminr', ...packages].map((p) => `"${p}"`).join(', ')})) library(p, character.only = TRUE)`]).status === 0

/** O script que a janela mostra para a análise de exemplo, com os arquivos que ele lê. */
async function scriptOf(key: Key, lang: 'pt' | 'en') {
  const done = await follow(key, recipes[key][0], lang)
  expect(done.problems).toEqual([])
  const t = translator(lang)
  const project = done.project!
  if (key.startsWith('data:')) {
    const { object, file } = allName(t)
    return { value: done.value, files: { [file]: allData(project.dataset!) }, code: `${object} <- read.csv("${file}", check.names = FALSE, na.strings = "")\n${runScript(key.slice(5) as never, done.value, done.options as unknown as DataOptions, project.dataset!, t)}` }
  }
  const model = project.models.find((m) => m.id === project.activeModel)!
  const code = rScript(done.input!, { modelName: model.name, bootstrap: { samples: 20, seed: 7, alpha: 0.05, tails: 2 } as BootstrapSummary, analyses: { [key.slice(6)]: done.value } as never, source: sourceOf(project, model) }, t)
  return { value: done.value, files: { [rObjects(t).dataFile]: rData(done.input!) }, code }
}

describe('código R das análises que antes ficavam incompletas', () => {
  it.each(cases)('%s: o código muda com a análise, nos dois idiomas', { timeout: 60_000 }, async (key) => {
    const [pt, en] = [await scriptOf(key, 'pt'), await scriptOf(key, 'en')]
    expect(pt.code.length).toBeGreaterThan(300)
    expect(pt.code).not.toBe(en.code)
    for (const { code } of [pt, en]) expect(code).not.toMatch(/\bundefined\b|\[object |complete à mão|by hand/)
  })
  it.each(cases)('%s: roda no R e dá os mesmos números', { timeout: 120_000 }, async (key, packages, expected, near = 1e-6) => {
    if (!has(packages)) return
    const { value, files, code } = await scriptOf(key, 'pt')
    const dir = mkdtempSync(join(tmpdir(), 'mandu-r-'))
    try {
      for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text)
      writeFileSync(join(dir, 'm.R'), `options(digits = 10, width = 200)\n${code}`)
      const r = spawnSync('Rscript', ['m.R'], { cwd: dir, encoding: 'utf8' })
      expect(r.status, r.stderr).toBe(0)
      const seen = [...r.stdout.matchAll(/(?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?(?![\w.])/g)].map((m) => Number(m[0]))
      for (const v of expected(value)) expect(Math.min(...seen.map((x) => Math.abs(x - v) / Math.max(1, Math.abs(v)))), `${v} não apareceu no R`).toBeLessThan(near)
    } finally { rmSync(dir, { recursive: true, force: true }) }
  })
})
