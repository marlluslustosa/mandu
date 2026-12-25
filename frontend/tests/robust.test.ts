import { afterEach, describe, expect, it, vi } from 'vitest'
import { EngineError } from '../src/engines/types.ts'
import { LiveEstimator } from '../src/engines/core.ts'
import { localStore, sessionStore } from '../src/state/browserStore.ts'
import { validate } from '../src/model/validate.ts'
import type { Dataset, Model } from '../src/model/types.ts'
import type { EngineInput } from '../src/model/toEngine.ts'

afterEach(() => { vi.unstubAllGlobals() })
const pt = (a: string) => a

describe('armazenamento do navegador', () => {
  it('segue sem guardar quando o navegador bloqueia', () => {
    const denied = { get() { throw new DOMException('negado', 'SecurityError') }, configurable: true }
    Object.defineProperty(globalThis, 'localStorage', denied)
    Object.defineProperty(globalThis, 'sessionStorage', denied)
    try {
      for (const s of [localStore, sessionStore]) {
        expect(s.set('a', '1')).toBe(false)
        expect(s.get('a')).toBeNull()
        expect(s.keys()).toEqual([])
        expect(() => s.drop('a')).not.toThrow()
      }
    } finally {
      Reflect.deleteProperty(globalThis, 'localStorage')
      Reflect.deleteProperty(globalThis, 'sessionStorage')
    }
  })
  it('segue sem guardar quando o espaço acabou', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'velho', setItem() { throw new DOMException('cheio', 'QuotaExceededError') }, removeItem() {} })
    expect(localStore.set('a', '1')).toBe(false)
    expect(localStore.get('a')).toBe('velho')
  })
})

describe('estimativa ao vivo', () => {
  /** Worker de mentira: `answers` diz se este responde ou se falha ao carregar. */
  const fake = (answers: boolean[]) => class {
    onmessage: ((e: { data: unknown }) => void) | null = null
    onerror: ((e: unknown) => void) | null = null
    ok = answers.shift() ?? true
    postMessage(q: { id: number; action: string }) {
      queueMicrotask(() => (this.ok ? this.onmessage?.({ data: { id: q.id, ok: true, result: q.action === 'estimate' ? 'pronto' : null } }) : this.onerror?.({})))
    }
    terminate() { this.ok = false }
  }
  it('volta a funcionar depois de um worker que não carregou', async () => {
    vi.stubGlobal('Worker', fake([false, true]))
    const live = new LiveEstimator()
    const ask = () => new Promise((done) => { live.run({} as EngineInput['spec'], [], done) })
    const first = await ask()
    expect(first).toBeInstanceOf(EngineError)
    expect((first as EngineError).code).toBe('worker')
    expect(await ask()).toBe('pronto')
  })
})

describe('validação', () => {
  const dataset = (values: (number | null)[], extra: Dataset['columns'] = []): Dataset => ({
    revision: 'd', name: 'x', rows: values.length, missingCodes: [-99],
    columns: [{ name: 'a', kind: 'number', values }, { name: 'b', kind: 'number', values: values.map((v) => (v === null || v === -99 ? 1 : v + 1)) }, ...extra],
  })
  const model: Model = {
    id: 'm', name: 'M', moderations: [], notes: [], paths: [{ id: 'r', source: 'c1', target: 'c2' }],
    constructs: [{ id: 'c1', name: 'A', mode: 'A', items: ['a'], x: 0, y: 0, side: 'left' }, { id: 'c2', name: 'B', mode: 'A', items: ['b'], x: 0, y: 0, side: 'left' }],
  }
  const eleven = [...Array.from({ length: 40 }, (_, i) => i % 11), null, -99]
  it('uma escala de 0 a 10 com respostas em branco ainda é ordinal', () => {
    expect(validate(model, dataset(eleven), pt, { estimation: 'ordinal' }).filter((i) => i.level === 'error')).toEqual([])
  })
  it('avisa quando a coluna de pesos amostrais não está nos dados', () => {
    const weight = { name: 'peso', kind: 'number' as const, values: eleven.map(() => 1.5) }
    const errors = (d: Dataset) => validate(model, d, pt, { estimation: 'pls', weights: 'peso' }).filter((i) => i.level === 'error').map((i) => i.message)
    expect(errors(dataset(eleven, [weight]))).toEqual([])
    expect(errors(dataset(eleven))).toHaveLength(1)
    expect(errors(dataset(eleven))[0]).toContain('pesos amostrais peso')
    expect(errors(dataset(eleven, [{ name: 'peso', kind: 'text', values: eleven.map(() => 'x') }]))).toHaveLength(1)
  })
})

describe('motor escolhido', () => {
  it('um resultado que chega depois de o desenho mudar não apaga os números do desenho novo', async () => {
    const { engines, runEstimate, useAnalysis } = await import('../src/state/analysis.ts')
    const input = (key: string) => ({ key, spec: { indicators: [] }, data: [[]] }) as unknown as EngineInput
    let finish: (v: unknown) => void = () => {}
    const slow = vi.spyOn(engines.webr, 'estimate').mockImplementation(() => new Promise((r) => { finish = r as typeof finish }))
    const own = vi.spyOn(engines.core, 'estimate').mockRejectedValue(new Error('sem worker'))
    useAnalysis.setState({ engine: 'webr', input: input('velho'), estimate: null, job: null })
    const asked = runEstimate()
    const fresh = { key: 'novo', value: 'novo' } as never
    useAnalysis.setState({ input: input('novo'), estimate: fresh })
    finish({ engine: 'webr' })
    expect(await asked).toBe(false)
    expect(useAnalysis.getState().estimate).toBe(fresh)
    useAnalysis.setState({ engine: 'core', input: null, estimate: null })
    slow.mockRestore(); own.mockRestore()
  })
})
