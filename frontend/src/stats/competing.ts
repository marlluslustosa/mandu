import { chiSquareUpper } from '../core/distributions.ts'
import { inverse } from '../core/linalg.ts'

/**
 * Riscos competitivos: quem se formou não pode mais evadir. A curva de Kaplan-Meier
 * contaria essa pessoa como alguém que ainda pode, e exageraria a evasão.
 *
 * `c` diz como a observação de cada pessoa terminou: 0, ainda sem nada; 1, o
 * acontecimento; 2, outro que o impede. As contas de `incidence` e `gray` seguem o
 * pacote cmprsk do R, de Robert Gray (GPL).
 */
export interface Share { time: number; risk: number; events: number; f: number; low: number; high: number }
const Z = 1.959963984540054

/** Pessoas por instante, em ordem de tempo. */
const moments = (t: number[]): number[][] => {
  const order = t.map((_, i) => i).sort((a, b) => t[a] - t[b])
  const out: number[][] = []
  for (const i of order) if (out.length && t[out.at(-1)![0]] === t[i]) out.at(-1)!.push(i); else out.push([i])
  return out
}
/** Parte das pessoas que já passou pelo acontecimento `cause` em cada tempo. */
export function incidence(t: number[], c: number[], cause = 1): Share[] {
  const out: Share[] = []
  let [s, f, v1, v2, v3, risk] = [1, 0, 0, 0, 0, t.length]
  for (const own of moments(t)) {
    const n1 = own.filter((i) => c[i] === cause).length
    const n2 = own.filter((i) => c[i] && c[i] !== cause).length
    const next = (s * (risk - n1 - n2)) / risk
    f += (s * n1) / risk
    const tie = (n: number) => (n > 1 ? 1 - (n - 1) / (risk - 1) : 1)
    const add = (n: number, a: number) => {
      const w = (s * s * tie(n) * n) / (risk * risk)
      const b = next > 0 ? 1 / next : 0
      v1 += a * a * w; v2 += a * b * w; v3 += b * b * w
    }
    if (n2 && next > 0) add(n2, f / next)
    if (n1) add(n1, 1 + (next > 0 ? f / next : 0))
    const e = f > 0 && f < 1 ? (Z * Math.sqrt(Math.max(0, v1 + f * f * v3 - 2 * f * v2))) / (f * Math.log(f)) : 0
    // Na escala log-log, a faixa nunca passa de 0 nem de 1.
    out.push({ time: t[own[0]], risk, events: n1, f, low: f ** Math.exp(-e), high: f ** Math.exp(e) })
    s = next
    risk -= own.length
  }
  return out
}
/** Teste de Gray: a parte que chega ao acontecimento muda de um grupo para outro? */
export function gray(t: number[], c: number[], g: number[], k: number): { stat: number; df: number; p: number } | null {
  const q = k - 1
  const zero = (a: number, b: number) => Array.from({ length: a }, () => new Array<number>(b).fill(0))
  const rs = Array.from({ length: k }, (_, j) => g.filter((x) => x === j).length)
  let [f1m, skmm] = [new Array<number>(k).fill(0), new Array<number>(k).fill(1)]
  const [C, v2, V, v3, s] = [zero(k, k), zero(q, k), zero(q, q), new Array<number>(k).fill(0), new Array<number>(q).fill(0)]
  let fm = 0
  for (const own of moments(t)) {
    const count = (kind: number) => Array.from({ length: k }, (_, j) => own.filter((i) => g[i] === j && c[i] === kind).length)
    const [d1, d2] = [count(1), count(2)]
    const [n1, n2] = [d1, d2].map((x) => x.reduce((a, b) => a + b, 0))
    if (n1 + n2) {
      const [skm, f1] = [[...skmm], [...f1m]]
      let [tr, tq] = [0, 0]
      for (let i = 0; i < k; i++) if (rs[i] > 0) {
        skm[i] = (skmm[i] * (rs[i] - d1[i] - d2[i])) / rs[i]
        f1[i] = f1m[i] + (skmm[i] * d1[i]) / rs[i]
        tr += rs[i] / skmm[i]
        tq += (rs[i] * (1 - f1m[i])) / skmm[i]
      }
      const f = fm + n1 / tr
      const h = rs.map((r, i) => (r > 0 ? r / skmm[i] : 0))
      const A = h.map((a, i) => h.map((b, j) => (i === j ? a * (1 - a / tr) : (-a * b) / tr)))
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) C[i][j] += (A[i][j] * n1) / (tr * (1 - fm))
      for (let i = 0; i < q; i++) if (rs[i] > 0) s[i] += d1[i] - (n1 * rs[i] * (1 - f1m[i])) / (skmm[i] * tq)
      const spread = (j: number, w: number, x: (i: number) => number, y: number) => {
        v3[j] += y * y * w
        for (let i = 0; i < q; i++) { v2[i][j] += x(i) * y * w; for (let l = 0; l < q; l++) V[i][l] += x(i) * x(l) * w }
      }
      if (n1) for (let j = 0; j < k; j++) if (rs[j] > 0) {
        const y = skm[j] > 0 ? 1 - (1 - f) / skm[j] : 1
        spread(j, ((n1 > 1 ? 1 - (n1 - 1) / (tr * skmm[j] - 1) : 1) * skmm[j] * n1) / (tr * rs[j]), (i) => A[i][j] - y * C[i][j], y)
      }
      if (n2) for (let j = 0; j < k; j++) if (skm[j] > 0 && d2[j]) {
        const y = (1 - f) / skm[j]
        spread(j, ((d2[j] > 1 ? 1 - (d2[j] - 1) / (rs[j] - 1) : 1) * skmm[j] ** 2 * d2[j]) / rs[j] ** 2, (i) => -y * C[i][j], y)
      }
      fm = f; f1m = f1; skmm = skm
    }
    for (const i of own) rs[g[i]]--
  }
  for (let i = 0; i < q; i++) for (let l = 0; l < q; l++) for (let j = 0; j < k; j++) V[i][l] += C[i][j] * C[l][j] * v3[j] + C[i][j] * v2[l][j] + C[l][j] * v2[i][j]
  const W = inverse(Float64Array.from(V.flat()), q)
  if (!W) return null
  const stat = s.reduce((sum, a, i) => sum + s.reduce((x, b, l) => x + a * W[i * q + l] * b, 0), 0)
  return Number.isFinite(stat) ? { stat, df: q, p: chiSquareUpper(stat, q) } : null
}

/**
 * Regressão de Fine e Gray. Quem passou por outro acontecimento continua na conta, com
 * peso cada vez menor. O erro-padrão é o robusto do artigo, com a incerteza dos pesos.
 */
export function fineGray(X: number[][], t: number[], c: number[]): { b: number[]; V: Float64Array; logLik: number; none: number } | null {
  const [n, q] = [X.length, X[0].length]
  const mean = X[0].map((_, j) => X.reduce((s, x) => s + x[j], 0) / n)
  const unit = mean.map((m, j) => Math.sqrt(X.reduce((s, x) => s + (x[j] - m) ** 2, 0) / n))
  if (unit.some((v) => !(v > 0))) return null
  const D = X.map((x) => x.map((v, j) => (v - mean[j]) / unit[j]))
  const at = moments(t)
  // Chance de continuar em observação até logo antes de cada tempo.
  const G: number[] = []
  const left: number[] = []
  const lost = at.map((own) => own.filter((i) => c[i] === 0).length)
  for (let k = 0, [g, r] = [1, n]; k < at.length; k++) { G.push(g); left.push(r); g *= 1 - lost[k] / r; r -= at[k].length }
  const when = new Array<number>(n)
  at.forEach((own, k) => { for (const i of own) when[i] = k })
  const die = at.map((own) => own.filter((i) => c[i] === 1))
  const look = (b: number[]) => {
    const e = D.map((x) => Math.exp(x.reduce((s, v, j) => s + v * b[j], 0)))
    const size = 1 + q + q * q
    const [risk, gone] = [new Float64Array(size), new Float64Array(size)]
    const put = (to: Float64Array, i: number, w: number) => { to[0] += w; for (let a = 0; a < q; a++) { to[1 + a] += w * D[i][a]; for (let d = 0; d < q; d++) to[1 + q + a * q + d] += w * D[i][a] * D[i][d] } }
    for (let i = 0; i < n; i++) put(risk, i, e[i])
    let l = 0
    const [g, H, bars, rate] = [new Float64Array(q), new Float64Array(q * q), [] as Float64Array[], [] as number[]]
    for (let k = 0; k < at.length; k++) {
      const m = die[k].length
      const sum = (j: number) => risk[j] + G[k] * gone[j]
      const s0 = sum(0)
      const bar = Float64Array.from({ length: q }, (_, a) => sum(1 + a) / s0)
      bars.push(bar)
      rate.push(m / s0)
      if (m) {
        for (const i of die[k]) { l += Math.log(e[i]); for (let a = 0; a < q; a++) g[a] += D[i][a] - bar[a] }
        l -= m * Math.log(s0)
        for (let a = 0; a < q; a++) for (let d = 0; d < q; d++) H[a * q + d] += m * (sum(1 + q + a * q + d) / s0 - bar[a] * bar[d])
      }
      for (const i of at[k]) { put(risk, i, -e[i]); if (c[i] === 2) put(gone, i, e[i] / G[k]) }
    }
    return { l, g, H, e, bars, rate }
  }
  let b = new Array<number>(q).fill(0)
  let now = look(b)
  const none = now.l
  for (let turn = 0; ; turn++) {
    const V = inverse(now.H, q)
    if (!V || !Number.isFinite(now.l) || turn > 60) return null
    const step = b.map((_, a) => now.g.reduce((s, v, d) => s + V[a * q + d] * v, 0))
    if (Math.max(...step.map(Math.abs)) < 1e-10) break
    let k = 1
    let next = look(b.map((v, a) => v + step[a]))
    while (!(next.l >= now.l - 1e-9) && k > 1e-6) { k /= 2; next = look(b.map((v, a) => v + k * step[a])) }
    b = b.map((v, a) => v + k * step[a])
    if (b.some((v) => Math.abs(v) > 20)) return null
    now = next
  }
  const { e, bars, rate, H } = now
  // Somas ao longo do tempo: até aqui, e daqui em diante com o peso de quem já saiu por outro motivo.
  const line = () => Array.from({ length: at.length + 1 }, () => new Float64Array(1 + q))
  const [past, tail] = [line(), line()]
  for (let k = 0; k < at.length; k++) for (let a = 0; a <= q; a++) past[k + 1][a] = past[k][a] + rate[k] * (a ? bars[k][a - 1] : 1)
  for (let k = at.length - 1; k >= 0; k--) for (let a = 0; a <= q; a++) tail[k][a] = tail[k + 1][a] + G[k] * rate[k] * (a ? bars[k][a - 1] : 1)
  const U = D.map((x, i) => {
    const k = when[i]
    return x.map((v, a) => (c[i] === 1 ? v - bars[k][a] : 0) - e[i] * (v * past[k + 1][0] - past[k + 1][a + 1]) - (c[i] === 2 ? (e[i] / G[k]) * (v * tail[k + 1][0] - tail[k + 1][a + 1]) : 0))
  })
  // Parte que vem de os pesos também serem estimados.
  const own = new Float64Array(1 + q)
  const run = new Float64Array(q)
  for (let k = 0; k < at.length; k++) {
    const Q = Array.from({ length: q }, (_, a) => (own[1 + a] * tail[k][0] - own[0] * tail[k][a + 1]) / left[k])
    for (let a = 0; a < q; a++) run[a] += (Q[a] * lost[k]) / left[k]
    for (const i of at[k]) {
      for (let a = 0; a < q; a++) U[i][a] += (c[i] === 0 ? Q[a] : 0) - run[a]
      if (c[i] === 2) { own[0] += e[i] / G[k]; for (let a = 0; a < q; a++) own[1 + a] += (e[i] / G[k]) * D[i][a] }
    }
  }
  const W = inverse(H, q)!
  const T = U.map((u) => Float64Array.from({ length: q }, (_, a) => u.reduce((s, v, d) => s + v * W[a * q + d], 0)))
  const V = new Float64Array(q * q)
  for (const u of T) for (let a = 0; a < q; a++) for (let d = 0; d < q; d++) V[a * q + d] += (u[a] * u[d]) / (unit[a] * unit[d])
  return { b: b.map((v, a) => v / unit[a]), V, logLik: now.l, none }
}

/**
 * A razão de risco muda com o tempo? Teste de escore de Grambsch e Therneau, como o
 * `cox.zph` do R: cada variável ganha um efeito que cresce com a parte das pessoas que já
 * passou pelo acontecimento. `terms` diz a que variável pertence cada coluna.
 */
export function proportional(X: number[][], t: number[], d: number[], b: number[], ties: 'efron' | 'breslow', terms: number[]): { each: { stat: number; df: number; p: number }[]; all: { stat: number; df: number; p: number } } | null {
  const q = b.length
  const mean = X[0].map((_, j) => X.reduce((s, x) => s + x[j], 0) / X.length)
  const unit = mean.map((m, j) => Math.sqrt(X.reduce((s, x) => s + (x[j] - m) ** 2, 0) / X.length))
  const D = X.map((x) => x.map((v, j) => (v - mean[j]) / unit[j]))
  const e = D.map((x) => Math.exp(x.reduce((s, v, j) => s + v * b[j] * unit[j], 0)))
  const size = 1 + q + q * q
  const put = (to: Float64Array, i: number, w: number) => { to[0] += w; for (let a = 0; a < q; a++) { to[1 + a] += w * D[i][a]; for (let c = 0; c < q; c++) to[1 + q + a * q + c] += w * D[i][a] * D[i][c] } }
  const risk = new Float64Array(size)
  for (let i = 0; i < X.length; i++) put(risk, i, e[i])
  const u = new Float64Array(q)
  const I = [0, 1, 2].map(() => new Float64Array(q * q))
  let [s, r] = [1, X.length]
  for (const own of moments(t)) {
    const dead = own.filter((i) => d[i])
    if (dead.length) {
      const w = 1 - s
      const part = new Float64Array(size)
      for (const i of dead) { put(part, i, e[i]); for (let a = 0; a < q; a++) u[a] += w * D[i][a] }
      for (let k = 0; k < dead.length; k++) {
        const f = ties === 'breslow' ? 0 : k / dead.length
        const sum = (j: number) => risk[j] - f * part[j]
        const s0 = sum(0)
        for (let a = 0; a < q; a++) {
          u[a] -= (w * sum(1 + a)) / s0
          for (let c = 0; c < q; c++) { const v = sum(1 + q + a * q + c) / s0 - (sum(1 + a) * sum(1 + c)) / s0 ** 2; for (let z = 0; z < 3; z++) I[z][a * q + c] += v * w ** z }
        }
      }
      s *= 1 - dead.length / r
    }
    for (const i of own) put(risk, i, -e[i])
    r -= own.length
  }
  const test = (cols: number[]) => {
    const n = q + cols.length
    const M = new Float64Array(n * n)
    const block = (i: number) => (i < q ? [0, i] : [1, cols[i - q]])
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [[x, a], [y, c]] = [block(i), block(j)]; M[i * n + j] = I[x + y][a * q + c] }
    const W = inverse(M, n)
    if (!W) return null
    const stat = cols.reduce((sum, a, i) => sum + cols.reduce((z, c, j) => z + u[a] * W[(q + i) * n + q + j] * u[c], 0), 0)
    return Number.isFinite(stat) && stat >= 0 ? { stat, df: cols.length, p: chiSquareUpper(stat, cols.length) } : null
  }
  const each = [...new Set(terms)].map((k) => test(terms.flatMap((x, j) => (x === k ? [j] : []))))
  const all = test(terms.map((_, j) => j))
  return all && each.every((x) => x) ? { each: each as NonNullable<(typeof each)[number]>[], all } : null
}
