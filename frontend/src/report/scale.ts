/** Marcas redondas de um eixo. */
export function ticks([lo, hi]: [number, number]): number[] {
  const raw = (hi - lo) / 5
  const unit = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((k) => k * unit).find((s) => s >= raw * 0.999)!
  const out: number[] = []
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v)
  return out
}
/** Casas que mostram o passo inteiro: 2,5 precisa de uma, 0,25 de duas. */
export const digits = (v: number[]) => (v.length < 2 ? 1 : [0, 1, 2].find((d) => { const s = (v[1] - v[0]) * 10 ** d; return s > 0.5 && Math.abs(s - Math.round(s)) < 1e-6 }) ?? 3)
