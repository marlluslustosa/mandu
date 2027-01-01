import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const kept = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) })
const { copied, startBackup } = await import('../src/state/backup.ts')
const { newProject, useProject } = await import('../src/state/project.ts')
const { useUi } = await import('../src/state/ui.ts')

let stop = () => {}
const save = vi.fn()
const notices = () => useUi.getState().toasts.filter((x) => x.stay)
/** Uma mudança por minuto. */
const work = (minutes: number, gap = 60_000) => { for (let i = 0; i < minutes; i++) { vi.advanceTimersByTime(gap); useProject.setState((s) => ({ project: { ...s.project!, models: [...s.project!.models] } })) } }
beforeEach(() => { vi.useFakeTimers(); kept.clear(); save.mockClear(); useUi.setState({ toasts: [], dialog: null }); useProject.setState({ project: newProject('Tese', 'M') }); stop = startBackup(save) })
afterEach(() => { stop(); vi.useRealTimers() })

it('avisa uma vez depois de 20 minutos de trabalho, e o aviso espera a pessoa', () => {
  work(19)
  expect(notices()).toHaveLength(0)
  work(1)
  expect(notices()[0].text).toContain('“Tese” está guardado só neste navegador')
  for (let i = 0; i < 4; i++) useUi.getState().toast('outro')
  vi.advanceTimersByTime(600_000)
  expect(notices()).toHaveLength(1)
  useUi.getState().dismiss(notices()[0].id)
  work(60)
  expect(notices()).toHaveLength(0)
})
it('a cópia tira o aviso e recomeça a contagem', () => {
  work(20)
  notices()[0].action!.run()
  expect(save).toHaveBeenCalledOnce()
  copied(useProject.getState().project!.id)
  expect(notices()).toHaveLength(0)
  work(19)
  expect(notices()).toHaveLength(0)
  work(1)
  expect(notices()).toHaveLength(1)
})
it('pausa, clique e exemplo pronto não contam', () => {
  work(30, 300_000)
  for (let i = 0; i < 30; i++) { vi.advanceTimersByTime(60_000); useProject.setState((s) => ({ project: { ...s.project!, updatedAt: i } })) }
  useProject.setState({ project: { ...newProject('Exemplo', 'M'), example: 'corp' } })
  work(60)
  expect(notices()).toHaveLength(0)
})
it('espera a janela fechar, e some ao trocar de projeto', () => {
  useUi.setState({ dialog: { id: 'about' } })
  work(25)
  expect(notices()).toHaveLength(0)
  useUi.setState({ dialog: null })
  expect(notices()).toHaveLength(1)
  useProject.setState({ project: newProject('Outro', 'M') })
  expect(notices()).toHaveLength(0)
})
